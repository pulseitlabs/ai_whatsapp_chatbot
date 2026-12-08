import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { createWorkerServer } from "./server.mjs";

const secret = "test-secret-that-is-long-enough-for-unit-tests-123";
const task = () => {
  const now = Math.floor(Date.now() / 1000);
  return {
    task_id: "task_test_0001",
    company_id: "centralfirm",
    business_id: "demo",
    agent_id: "worker-a",
    issued_at: now,
    expires_at: now + 120,
    payload: { instruction: "synthetic test only" }
  };
};

async function withServer(fn) {
  process.env.WORKER_SHARED_SECRET = secret;
  const server = createWorkerServer();
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  try { await fn(url); } finally { await new Promise(resolve => server.close(resolve)); }
}

function signedHeaders(raw, timestamp = Math.floor(Date.now() / 1000), key = secret) {
  return {
    "content-type": "application/json",
    "x-task-timestamp": String(timestamp),
    "x-task-signature": createHmac("sha256", key).update(String(timestamp) + "." + raw).digest("hex")
  };
}

test("health endpoint is available", async () => withServer(async url => {
  const response = await fetch(url + "/health");
  assert.equal(response.status, 200);
  assert.equal((await response.json()).mode, "dry-run");
}));

test("accepts a correctly signed synthetic task", async () => withServer(async url => {
  const raw = JSON.stringify(task());
  const response = await fetch(url + "/tasks", { method: "POST", headers: signedHeaders(raw), body: raw });
  assert.equal(response.status, 202);
  assert.equal((await response.json()).task_id, "task_test_0001");
}));

test("rejects an invalid signature", async () => withServer(async url => {
  const raw = JSON.stringify(task());
  const response = await fetch(url + "/tasks", { method: "POST", headers: signedHeaders(raw, undefined, "wrong-secret"), body: raw });
  assert.equal(response.status, 401);
}));

test("does not execute an expired task", async () => withServer(async url => {
  const payload = task(); payload.expires_at = Math.floor(Date.now() / 1000) - 10; payload.issued_at = payload.expires_at - 120;
  const raw = JSON.stringify(payload);
  const response = await fetch(url + "/tasks", { method: "POST", headers: signedHeaders(raw), body: raw });
  assert.equal(response.status, 410);
}));

test("returns the cached result for a duplicate task id", async () => withServer(async url => {
  const raw = JSON.stringify(task());
  const first = await fetch(url + "/tasks", { method: "POST", headers: signedHeaders(raw), body: raw });
  const second = await fetch(url + "/tasks", { method: "POST", headers: signedHeaders(raw), body: raw });
  assert.equal(first.status, 202);
  assert.equal(second.status, 200);
  assert.equal((await second.json()).duplicate, true);
}));
