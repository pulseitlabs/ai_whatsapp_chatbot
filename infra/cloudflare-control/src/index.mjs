const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json", "cache-control": "no-store" }
});

function equal(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hmac(secret, value) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
  return [...bytes].map(x => x.toString(16).padStart(2, "0")).join("");
}

async function authorized(request, env) {
  return !!env.CONTROL_API_TOKEN && equal(request.headers.get("authorization") || "", "Bearer " + env.CONTROL_API_TOKEN);
}

function validInput(body) {
  return body && typeof body === "object" && !Array.isArray(body)
    && /^[a-zA-Z0-9_-]{1,80}$/.test(body.business_id || "")
    && /^[a-zA-Z0-9_-]{1,80}$/.test(body.agent_id || "")
    && body.payload && typeof body.payload === "object" && !Array.isArray(body.payload)
    && JSON.stringify(body.payload).length <= 48_000;
}

async function submit(request, env) {
  if (!await authorized(request, env)) return json({ error: "unauthorized" }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "invalid_json" }, 400); }
  if (!validInput(body)) return json({ error: "invalid_task_input" }, 400);
  const key = request.headers.get("idempotency-key");
  if (!key || !/^[a-zA-Z0-9._:-]{8,120}$/.test(key)) return json({ error: "valid_idempotency_key_required" }, 400);

  const existing = await env.DB.prepare("SELECT task_id,status FROM tasks WHERE idempotency_key=?").bind(key).first();
  if (existing) return json({ ...existing, duplicate: true });
  const taskId = crypto.randomUUID();
  const now = Math.floor(Date.now() / 1000);
  const ttl = Math.min(Math.max(Number(env.MAX_TASK_TTL_SECONDS || 3600), 60), 3600);
  const task = { task_id: taskId, company_id: env.COMPANY_ID || "centralfirm",
    business_id: body.business_id, agent_id: body.agent_id, issued_at: now,
    expires_at: now + ttl, required_capabilities: Array.isArray(body.required_capabilities) ? body.required_capabilities.slice(0, 20) : [],
    payload: body.payload };
  try {
    await env.DB.prepare("INSERT INTO tasks (task_id,idempotency_key,company_id,business_id,agent_id,payload_json,required_capabilities_json,status,expires_at) VALUES (?,?,?,?,?,?,?,'queued',?)")
      .bind(taskId,key,task.company_id,task.business_id,task.agent_id,JSON.stringify(task.payload),JSON.stringify(task.required_capabilities),task.expires_at).run();
  } catch {
    const raced = await env.DB.prepare("SELECT task_id,status FROM tasks WHERE idempotency_key=?").bind(key).first();
    if (raced) return json({ ...raced, duplicate: true });
    throw new Error("task_ledger_insert_failed");
  }
  try { await env.TASK_QUEUE.send(task); }
  catch {
    await env.DB.prepare("UPDATE tasks SET status='failed',error_text='queue_send_failed',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE task_id=?").bind(taskId).run();
    return json({ error: "queue_unavailable", task_id: taskId }, 503);
  }
  return json({ task_id: taskId, status: "queued" }, 202);
}

async function taskStatus(request, env, id) {
  if (!await authorized(request, env)) return json({ error: "unauthorized" }, 401);
  const row = await env.DB.prepare("SELECT task_id,business_id,agent_id,status,assigned_worker_id,attempts,result_json,error_text,created_at,updated_at FROM tasks WHERE task_id=?").bind(id).first();
  if (!row) return json({ error: "not_found" }, 404);
  if (row.result_json) row.result = JSON.parse(row.result_json);
  delete row.result_json;
  return json(row);
}

async function complete(request, env, workerId) {
  const secrets = JSON.parse(env.WORKER_SECRETS_JSON || "{}");
  const secret = secrets[workerId];
  if (!secret || secret.length < 32) return json({ error: "unknown_worker" }, 401);
  const raw = await request.text();
  const timestamp = request.headers.get("x-task-timestamp") || "";
  const signature = request.headers.get("x-task-signature") || "";
  if (!/^\d{10}$/.test(timestamp) || Math.abs(Math.floor(Date.now()/1000)-Number(timestamp)) > 300 ||
      !equal(signature, await hmac(secret, timestamp + "." + raw))) return json({ error: "invalid_signature" }, 401);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: "invalid_json" }, 400); }
  if (!body || !/^[a-f0-9-]{36}$/i.test(body.task_id || "")) return json({ error: "invalid_completion" }, 400);
  const row = await env.DB.prepare("SELECT assigned_worker_id,status FROM tasks WHERE task_id=?").bind(body.task_id).first();
  if (!row || row.assigned_worker_id !== workerId) return json({ error: "task_worker_mismatch" }, 409);
  if (row.status === "succeeded" || row.status === "failed") return json({ status: row.status, duplicate: true });
  const status = body.status === "succeeded" ? "succeeded" : "failed";
  await env.DB.prepare("UPDATE tasks SET status=?,result_json=?,error_text=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE task_id=?")
    .bind(status, body.result === undefined ? null : JSON.stringify(body.result), status === "failed" ? String(body.error || "worker_failed").slice(0,300) : null, body.task_id).run();
  await env.DB.prepare("UPDATE workers SET last_seen_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE worker_id=?").bind(workerId).run();
  return json({ task_id: body.task_id, status });
}

async function dispatch(message, env) {
  const task = message.body, now = Math.floor(Date.now()/1000);
  if (!task || !task.task_id || task.expires_at < now) {
    if (task?.task_id) await env.DB.prepare("UPDATE tasks SET status='failed',error_text='task_expired' WHERE task_id=?").bind(task.task_id).run();
    message.ack(); return;
  }
  const workers = await env.DB.prepare("SELECT worker_id,endpoint,capabilities_json FROM workers WHERE enabled=1 AND last_health_status='healthy' AND last_health_at >= datetime('now','-2 minutes') ORDER BY COALESCE(last_assigned_at,'') ASC").all();
  const required = new Set(task.required_capabilities || []);
  const worker = (workers.results || []).find(w => {
    let caps=[]; try { caps=JSON.parse(w.capabilities_json || "[]"); } catch {}
    return [...required].every(c => caps.includes(c));
  });
  if (!worker) throw new Error("no_healthy_capable_workers");
  const secrets = JSON.parse(env.WORKER_SECRETS_JSON || "{}"), secret = secrets[worker.worker_id];
  if (!secret || secret.length < 32 || !worker.endpoint.startsWith("https://")) throw new Error("worker_config_invalid");
  const envelope = { ...task, worker_id: worker.worker_id, callback_url: new URL("/v1/workers/"+encodeURIComponent(worker.worker_id)+"/complete", env.PUBLIC_CONTROL_URL).toString() };
  const raw=JSON.stringify(envelope), timestamp=String(now);
  await env.DB.prepare("UPDATE tasks SET status='running',assigned_worker_id=?,attempts=attempts+1,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE task_id=? AND status='queued'")
    .bind(worker.worker_id,task.task_id).run();
  await env.DB.prepare("UPDATE workers SET last_assigned_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE worker_id=?").bind(worker.worker_id).run();
  const response=await fetch(new URL("/tasks",worker.endpoint),{method:"POST",headers:{"content-type":"application/json","x-task-timestamp":timestamp,"x-task-signature":await hmac(secret,timestamp+"."+raw)},body:raw,signal:AbortSignal.timeout(20000)});
  if (!response.ok) throw new Error("worker_http_"+response.status);
  // Worker acknowledges receipt; completion is recorded only by its signed callback.
  message.ack();
}

export default {
  async fetch(request, env) {
    const url=new URL(request.url);
    if (request.method==="GET" && url.pathname==="/health") return json({status:"ok",component:"centralfirm-edge-control"});
    if (request.method==="POST" && url.pathname==="/v1/tasks") return submit(request,env);
    const statusMatch=url.pathname.match(/^\/v1\/tasks\/([a-f0-9-]{36})$/i);
    if (request.method==="GET" && statusMatch) return taskStatus(request,env,statusMatch[1]);
    const callbackMatch=url.pathname.match(/^\/v1\/workers\/([a-zA-Z0-9_-]{1,80})\/complete$/);
    if (request.method==="POST" && callbackMatch) return complete(request,env,callbackMatch[1]);
    return json({error:"not_found"},404);
  },
  async queue(batch,env) {
    for (const message of batch.messages) {
      try { await dispatch(message,env); }
      catch(error) {
        const id=message.body?.task_id;
        if (id) await env.DB.prepare("UPDATE tasks SET status='queued',assigned_worker_id=NULL,error_text=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE task_id=? AND status='running'")
          .bind(String(error.message||"dispatch_failed").slice(0,300),id).run();
        message.retry({delaySeconds:Math.min(60*(2**Math.min(message.attempts,5)),900)});
      }
    }
  },
  async scheduled(_event,env) {
    const workers = await env.DB.prepare("SELECT worker_id,endpoint FROM workers WHERE enabled=1").all();
    for (const worker of workers.results || []) {
      let status = "unhealthy";
      try {
        if (worker.endpoint.startsWith("https://")) {
          const response = await fetch(new URL("/health",worker.endpoint),{signal:AbortSignal.timeout(5000)});
          if (response.ok) status = "healthy";
        }
      } catch {}
      await env.DB.prepare("UPDATE workers SET last_health_status=?,last_health_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE worker_id=?")
        .bind(status,worker.worker_id).run();
    }
    await env.DB.prepare("UPDATE tasks SET status='failed',error_text='task_timeout',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE status='running' AND expires_at < ?")
      .bind(Math.floor(Date.now()/1000)).run();
  }
};
