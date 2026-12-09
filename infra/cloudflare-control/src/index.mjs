const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json", "cache-control": "no-store" }
});

function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function authorized(request, env) {
  const supplied = request.headers.get("authorization") || "";
  return !!env.CONTROL_API_TOKEN && constantTimeEqual(supplied, "Bearer " + env.CONTROL_API_TOKEN);
}

function validInput(body) {
  return body && typeof body === "object"
    && /^[a-zA-Z0-9_-]{1,80}$/.test(body.business_id || "")
    && /^[a-zA-Z0-9_-]{1,80}$/.test(body.agent_id || "")
    && body.payload && typeof body.payload === "object"
    && !Array.isArray(body.payload)
    && JSON.stringify(body.payload).length <= 48_000
    && (body.required_capabilities === undefined || (Array.isArray(body.required_capabilities) && body.required_capabilities.length <= 20 && body.required_capabilities.every(x => typeof x === "string" && /^[a-z0-9:_-]{1,60}$/i.test(x))));
}

async function submit(request, env) {
  if (!await authorized(request, env)) return json({ error: "unauthorized" }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "invalid_json" }, 400); }
  if (!validInput(body)) return json({ error: "invalid_task_input" }, 400);
  const key = request.headers.get("idempotency-key");
  if (!key || !/^[a-zA-Z0-9._:-]{8,120}$/.test(key)) return json({ error: "valid_idempotency_key_required" }, 400);

  const existing = await env.DB.prepare("SELECT task_id,status FROM tasks WHERE idempotency_key = ?").bind(key).first();
  if (existing) return json({ ...existing, duplicate: true });

  const taskId = crypto.randomUUID();
  const now = Math.floor(Date.now() / 1000);
  const ttl = Math.min(Math.max(Number(env.MAX_TASK_TTL_SECONDS || 3600), 60), 3600);
  const task = {
    task_id: taskId, company_id: env.COMPANY_ID || "centralfirm",
    business_id: body.business_id, agent_id: body.agent_id,
    required_capabilities: body.required_capabilities || [],
    issued_at: now, expires_at: now + ttl, payload: body.payload
  };
  await env.DB.prepare(
    "INSERT INTO tasks (task_id,idempotency_key,company_id,business_id,agent_id,payload_json,required_capabilities_json,status) VALUES (?,?,?,?,?,?,?, 'queued')"
  ).bind(taskId, key, task.company_id, task.business_id, task.agent_id, JSON.stringify(task.payload), JSON.stringify(task.required_capabilities)).run();
  try {
    await env.TASK_QUEUE.send(task);
  } catch {
    await env.DB.prepare("UPDATE tasks SET status='failed',error_text='queue_send_failed',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE task_id=?").bind(taskId).run();
    return json({ error: "queue_unavailable", task_id: taskId }, 503);
  }
  return json({ task_id: taskId, status: "queued" }, 202);
}

async function registerWorker(request, env) {
  if (!await authorized(request, env)) return json({ error: "unauthorized" }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "invalid_json" }, 400); }
  let endpoint;
  try { endpoint = new URL(body?.endpoint); } catch { return json({ error: "invalid_worker_registration" }, 400); }
  if (!body || !/^[a-zA-Z0-9_-]{1,80}$/.test(body.worker_id || "")
      || endpoint.protocol !== "https:" || endpoint.username || endpoint.password
      || !Array.isArray(body.capabilities) || body.capabilities.length > 50
      || !body.capabilities.every(x => typeof x === "string" && /^[a-z0-9:_-]{1,60}$/i.test(x))) {
    return json({ error: "invalid_worker_registration" }, 400);
  }
  await env.DB.prepare(
    "INSERT INTO workers (worker_id,endpoint,capabilities_json,enabled) VALUES (?,?,?,1) ON CONFLICT(worker_id) DO UPDATE SET endpoint=excluded.endpoint,capabilities_json=excluded.capabilities_json,enabled=1"
  ).bind(body.worker_id, endpoint.origin, JSON.stringify([...new Set(body.capabilities)])).run();
  return json({ worker_id: body.worker_id, status: "registered" }, 201);
}

async function listWorkers(request, env) {
  if (!await authorized(request, env)) return json({ error: "unauthorized" }, 401);
  const result = await env.DB.prepare(
    "SELECT worker_id,endpoint,capabilities_json,enabled,last_assigned_at,last_seen_at FROM workers ORDER BY worker_id"
  ).all();
  return json({ workers: (result.results || []).map(row => ({
    ...row, capabilities: JSON.parse(row.capabilities_json || "[]")
  })) });
}

async function taskStatus(request, env, taskId) {
  if (!await authorized(request, env)) return json({ error: "unauthorized" }, 401);
  const row = await env.DB.prepare(
    "SELECT task_id,business_id,agent_id,status,assigned_worker_id,attempts,result_json,error_text,created_at,updated_at FROM tasks WHERE task_id=?"
  ).bind(taskId).first();
  if (!row) return json({ error: "not_found" }, 404);
  if (row.result_json) row.result = JSON.parse(row.result_json);
  delete row.result_json;
  return json(row);
}

async function sign(secret, timestamp, raw) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(timestamp + "." + raw)));
  return [...bytes].map(x => x.toString(16).padStart(2, "0")).join("");
}

async function dispatch(message, env) {
  const task = message.body;
  const now = Math.floor(Date.now() / 1000);
  if (!task || !task.task_id || task.expires_at < now) { message.ack(); return; }
  const workers = await env.DB.prepare(
    "SELECT worker_id,endpoint,capabilities_json,last_assigned_at FROM workers WHERE enabled=1 ORDER BY COALESCE(last_assigned_at,'') ASC"
  ).all();
  const required = task.required_capabilities || [];
  const selectedWorker = (workers.results || []).find(candidate => {
    let available = [];
    try { available = JSON.parse(candidate.capabilities_json || "[]"); } catch {}
    return required.every(capability => available.includes(capability));
  });
  if (!selectedWorker) throw new Error(required.length ? "no_worker_matches_required_capabilities" : "no_enabled_workers");
  const secrets = JSON.parse(env.WORKER_SECRETS_JSON || "{}");
  const secret = secrets[selectedWorker.worker_id];
  if (!secret || secret.length < 32) throw new Error("worker_secret_missing_or_too_short");
  if (!selectedWorker.endpoint.startsWith("https://")) throw new Error("worker_endpoint_must_use_https");

  await env.DB.prepare(
    "UPDATE tasks SET status='running',assigned_worker_id=?,attempts=attempts+1,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE task_id=? AND status IN ('queued','running')"
  ).bind(selectedWorker.worker_id, task.task_id).run();
  await env.DB.prepare(
    "UPDATE workers SET last_assigned_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'),last_seen_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE worker_id=?"
  ).bind(selectedWorker.worker_id).run();

  const raw = JSON.stringify(task);
  const timestamp = String(now);
  const response = await fetch(new URL("/tasks", selectedWorker.endpoint), {
    method: "POST",
    headers: { "content-type": "application/json", "x-task-timestamp": timestamp, "x-task-signature": await sign(secret, timestamp, raw) },
    body: raw,
    signal: AbortSignal.timeout(20_000)
  });
  const result = await response.json().catch(() => ({ error: "worker_non_json_response" }));
  if (!response.ok) throw new Error("worker_http_" + response.status);
  await env.DB.prepare(
    "UPDATE tasks SET status='succeeded',result_json=?,error_text=NULL,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE task_id=?"
  ).bind(JSON.stringify(result.result ?? result), task.task_id).run();
  message.ack();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/health") return json({ status: "ok", component: "centralfirm-edge-control", deployment: "not_attested" });
    if (request.method === "POST" && url.pathname === "/v1/tasks") return submit(request, env);
    if (request.method === "POST" && url.pathname === "/v1/workers") return registerWorker(request, env);
    if (request.method === "GET" && url.pathname === "/v1/workers") return listWorkers(request, env);
    const match = url.pathname.match(/^\/v1\/tasks\/([a-f0-9-]{36})$/i);
    if (request.method === "GET" && match) return taskStatus(request, env, match[1]);
    return json({ error: "not_found" }, 404);
  },
  async queue(batch, env) {
    for (const message of batch.messages) {
      try { await dispatch(message, env); }
      catch (error) {
        const taskId = message.body && message.body.task_id;
        if (taskId) await env.DB.prepare(
          "UPDATE tasks SET error_text=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE task_id=?"
        ).bind(String(error.message || "dispatch_failed").slice(0, 300), taskId).run();
        message.retry({ delaySeconds: Math.min(60 * (2 ** Math.min(message.attempts, 5)), 900) });
      }
    }
  }
};
