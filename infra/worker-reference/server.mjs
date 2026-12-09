import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";

const PORT = Number(process.env.PORT || 8787);
const MAX_BODY = 64 * 1024;
const MAX_SKEW_SECONDS = 300;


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

export function createWorkerServer({ execute = async (task) => ({
  status: "accepted_for_demo",
  task_id: task.task_id,
  note: "Reference worker is in dry-run mode; no model or external side effects were executed."
}) } = {}) {
  const token = process.env.WORKER_SHARED_SECRET;
  if (!token || token.length < 32) {
    throw new Error("WORKER_SHARED_SECRET must be set to a random secret of at least 32 characters");
  }
  const seen = new Map();
  return createServer(async (req, res) => {
    if (req.method === "GET" && req.url === "/health") {
      return json(res, 200, { status: "ok", mode: "dry-run" });
    }
    if (req.method !== "POST" || req.url !== "/tasks") {
      return json(res, 404, { error: "not_found" });
    }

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

      const prior = seen.get(task.task_id);
      if (prior) return json(res, 200, { ...prior, duplicate: true });

      // This reference implementation deliberately runs in dry-run mode.
      // Replace execute only after durable idempotency and capability checks exist.
      const result = await execute(task);
      const response = { task_id: task.task_id, result };
      seen.set(task.task_id, response);
      if (typeof task.callback_url === "string" && task.callback_url.startsWith("https://") &&
          typeof task.worker_id === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(task.worker_id)) {
        const callbackBody = JSON.stringify({ task_id: task.task_id, status: "succeeded", result });
        const callbackTimestamp = String(Math.floor(Date.now() / 1000));
        const callbackSignature = createHmac("sha256", token).update(callbackTimestamp + "." + callbackBody).digest("hex");
        const callback = await fetch(task.callback_url, {
          method: "POST",
          headers: { "content-type": "application/json", "x-task-timestamp": callbackTimestamp, "x-task-signature": callbackSignature },
          body: callbackBody,
          signal: AbortSignal.timeout(5000)
        });
        if (!callback.ok) throw new Error("CALLBACK_REJECTED");
      }
      return json(res, 202, response);
    } catch (error) {
      if (error.message === "BODY_TOO_LARGE") return json(res, 413, { error: "body_too_large" });
      return json(res, 400, { error: "invalid_request" });
    }
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  createWorkerServer().listen(PORT, "0.0.0.0", () => {
    console.log(`Reference worker listening on ${PORT} (dry-run)`);
  });
}
