import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { mkdir, open, readFile, rename, unlink } from "node:fs/promises";
import path from "node:path";

const PORT = Number(process.env.PORT || 8787);
const MAX_BODY = 64 * 1024;
const MAX_SKEW_SECONDS = 300;
const DEFAULT_STATE_DIR = "/var/lib/centralfirm-worker/tasks";

function json(res, status, body) {
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(body));
}

function safeEqual(a, b) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw new Error("BODY_TOO_LARGE");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

function validateTask(task) {
  return task && typeof task === "object"
    && /^[a-zA-Z0-9_-]{8,100}$/.test(task.task_id || "")
    && typeof task.company_id === "string"
    && typeof task.business_id === "string"
    && typeof task.agent_id === "string"
    && typeof task.issued_at === "number"
    && typeof task.expires_at === "number"
    && task.expires_at > task.issued_at
    && task.expires_at - task.issued_at <= 3600
    && task.payload && typeof task.payload === "object"
    && !Array.isArray(task.payload);
}

async function syncDirectory(directory) {
  const handle = await open(directory, "r");
  try { await handle.sync(); } finally { await handle.close(); }
}

async function writeStateAtomic(file, state) {
  const temp = file + "." + randomUUID() + ".tmp";
  const handle = await open(temp, "wx", 0o600);
  try {
    await handle.writeFile(JSON.stringify(state));
    await handle.sync();
  } finally {
    await handle.close();
  }
  await rename(temp, file);
  await syncDirectory(path.dirname(file));
}

async function claimTask(stateDir, taskId) {
  await mkdir(stateDir, { recursive: true, mode: 0o700 });
  const file = path.join(stateDir, taskId + ".json");
  const initial = { task_id: taskId, status: "running", started_at: new Date().toISOString() };
  try {
    const handle = await open(file, "wx", 0o600);
    try {
      await handle.writeFile(JSON.stringify(initial));
      await handle.sync();
    } finally {
      await handle.close();
    }
    await syncDirectory(stateDir);
    return { claimed: true, file, state: initial };
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    try {
      return { claimed: false, file, state: JSON.parse(await readFile(file, "utf8")) };
    } catch {
      throw new Error("TASK_STATE_UNREADABLE");
    }
  }
}

export function createWorkerServer({
  execute = async (task) => ({
    status: "accepted_for_demo",
    task_id: task.task_id,
    note: "Reference worker is in dry-run mode; no model or external side effects were executed."
  }),
  stateDir = process.env.WORKER_STATE_DIR || DEFAULT_STATE_DIR
} = {}) {
  const token = process.env.WORKER_SHARED_SECRET;
  if (!token || token.length < 32) {
    throw new Error("WORKER_SHARED_SECRET must be set to a random secret of at least 32 characters");
  }
  return createServer(async (req, res) => {
    if (req.method === "GET" && req.url === "/health") {
      return json(res, 200, { status: "ok", mode: "dry-run", idempotency: "filesystem-durable" });
    }
    if (req.method !== "POST" || req.url !== "/tasks") {
      return json(res, 404, { error: "not_found" });
    }

    let claimed;
    try {
      const raw = await readBody(req);
      const timestamp = Number(req.headers["x-task-timestamp"]);
      const signature = String(req.headers["x-task-signature"] || "");
      const now = Math.floor(Date.now() / 1000);
      if (!Number.isFinite(timestamp) || Math.abs(now - timestamp) > MAX_SKEW_SECONDS) {
        return json(res, 401, { error: "stale_timestamp" });
      }
      const expected = createHmac("sha256", token).update(String(timestamp) + "." + raw).digest("hex");
      if (!safeEqual(signature, expected)) {
        return json(res, 401, { error: "invalid_signature" });
      }

      const task = JSON.parse(raw);
      if (!validateTask(task)) return json(res, 400, { error: "invalid_task_envelope" });
      if (task.expires_at < now) return json(res, 410, { error: "task_expired" });

      claimed = await claimTask(stateDir, task.task_id);
      if (!claimed.claimed) {
        if (claimed.state.status === "succeeded") {
          return json(res, 200, { task_id: task.task_id, result: claimed.state.result, duplicate: true });
        }
        if (claimed.state.status === "running") {
          return json(res, 202, { task_id: task.task_id, status: "already_running", duplicate: true });
        }
        return json(res, 409, { task_id: task.task_id, status: claimed.state.status || "unknown", duplicate: true });
      }

      // The durable claim is written before execution. A crash leaves a visible
      // running record; duplicates fail closed rather than re-running side effects.
      try {
        const result = await execute(task);
        const completed = {
          task_id: task.task_id,
          status: "succeeded",
          started_at: claimed.state.started_at,
          completed_at: new Date().toISOString(),
          result
        };
        await writeStateAtomic(claimed.file, completed);
        return json(res, 202, { task_id: task.task_id, result });
      } catch {
        await writeStateAtomic(claimed.file, {
          task_id: task.task_id,
          status: "failed",
          started_at: claimed.state.started_at,
          failed_at: new Date().toISOString(),
          error: "execution_failed"
        });
        return json(res, 500, { error: "execution_failed", task_id: task.task_id });
      }
    } catch (error) {
      if (error.message === "BODY_TOO_LARGE") return json(res, 413, { error: "body_too_large" });
      if (error.message === "TASK_STATE_UNREADABLE") return json(res, 503, { error: "task_state_unreadable" });
      return json(res, 400, { error: "invalid_request" });
    }
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  createWorkerServer().listen(PORT, "0.0.0.0", () => {
    console.log(`Reference worker listening on ${PORT} (dry-run; filesystem idempotency)`);
  });
}
