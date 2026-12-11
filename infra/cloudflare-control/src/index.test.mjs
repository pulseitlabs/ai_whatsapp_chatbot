import test from "node:test";
import assert from "node:assert/strict";
import control from "./index.mjs";

const token = "control-token-for-unit-tests-only";
const secret = "worker-secret-for-unit-tests-longer-than-32";
const workers = [
  { worker_id: "worker-browser", endpoint: "https://browser.example", capabilities_json: '["browser"]' },
  { worker_id: "worker-code", endpoint: "https://code.example", capabilities_json: '["code","node"]' }
];

function makeEnv(rows = workers) {
  const calls = [];
  const DB = {
    prepare(sql) {
      let args = [];
      return {
        bind(...values) { args = values; return this; },
        async first() { calls.push({ sql, args }); return null; },
        async all() { calls.push({ sql, args }); return { results: rows }; },
        async run() { calls.push({ sql, args }); return { success: true }; }
      };
    }
  };
  return { env: { CONTROL_API_TOKEN: token, WORKER_SECRETS_JSON: JSON.stringify({
    "worker-browser": secret, "worker-code": secret
  }), DB }, calls };
}

const auth = { authorization: "Bearer " + token };

test("worker registration requires auth and rejects non-HTTPS endpoints", async () => {
  const { env } = makeEnv();
  const denied = await control.fetch(new Request("https://control.test/v1/workers", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ worker_id: "w1", endpoint: "https://w1.example", capabilities: [] })
  }), env);
  assert.equal(denied.status, 401);

  const invalid = await control.fetch(new Request("https://control.test/v1/workers", {
    method: "POST", headers: { ...auth, "content-type": "application/json" },
    body: JSON.stringify({ worker_id: "w1", endpoint: "http://w1.example", capabilities: [] })
  }), env);
  assert.equal(invalid.status, 400);
});

test("worker registration stores deduplicated capabilities", async () => {
  const { env, calls } = makeEnv();
  const response = await control.fetch(new Request("https://control.test/v1/workers", {
    method: "POST", headers: { ...auth, "content-type": "application/json" },
    body: JSON.stringify({ worker_id: "w1", endpoint: "https://w1.example/tasks", capabilities: ["browser", "browser"] })
  }), env);
  assert.equal(response.status, 201);
  assert.deepEqual(calls[0].args, ["w1", "https://w1.example", '["browser"]']);
});

test("worker inventory is protected and parses capabilities", async () => {
  const { env } = makeEnv();
  const response = await control.fetch(new Request("https://control.test/v1/workers", {
    headers: auth
  }), env);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.deepEqual(body.workers[0].capabilities, ["browser"]);
});

test("queue dispatch selects a worker matching every required capability", async () => {
  const { env, calls } = makeEnv();
  const originalFetch = globalThis.fetch;
  let target;
  globalThis.fetch = async (url, options) => {
    target = String(url);
    assert.equal(options.headers["x-task-signature"].length, 64);
    return new Response(JSON.stringify({ result: { accepted: true } }), { status: 202 });
  };
  let acked = false;
  let retry;
  const message = {
    body: {
      task_id: "123e4567-e89b-42d3-a456-426614174000",
      expires_at: Math.floor(Date.now() / 1000) + 120,
      required_capabilities: ["code", "node"],
      payload: { test: true }
    },
    attempts: 1,
    ack() { acked = true; },
    retry(value) { retry = value; }
  };
  try {
    await control.queue({ messages: [message] }, env);
  } finally {
    globalThis.fetch = originalFetch;
  }
  assert.equal(target, "https://code.example/tasks");
  assert.equal(acked, true);
  assert.equal(retry, undefined);
  assert.ok(calls.some(call => call.sql.includes("assigned_worker_id")));
});

test("queue dispatch retries when no worker has all requested capabilities", async () => {
  const { env } = makeEnv([workers[0]]);
  let retry;
  const message = {
    body: {
      task_id: "123e4567-e89b-42d3-a456-426614174001",
      expires_at: Math.floor(Date.now() / 1000) + 120,
      required_capabilities: ["code", "node"]
    },
    attempts: 0,
    ack() {},
    retry(value) { retry = value; }
  };
  await control.queue({ messages: [message] }, env);
  assert.equal(retry.delaySeconds, 60);
});
