import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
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

async function withServer(fn, options = {}) {
  process.env.WORKER_SHARED_SECRET = secret;
  const stateDir = options.stateDir || await mkdtemp(path.join(os.tmpdir(), "centralfirm-worker-"));
  const server = createWorkerServer({ stateDir, execute: options.execute });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  try { await fn(url, stateDir); }
  finally {
    await new Promise(resolve => server.close(resolve));
    if (!options.keepState) await rm(stateDir, { recursive: true, force: true });
  }
}

function signedHeaders(raw, timestamp = Math.floor(Date.now() / 1000), key = secret) {
  return {
    "content-type": "application/json",
    "x-task-timestamp": String(timestamp),
    "x-task-signature": createHmac("sha256", key).update(String(timestamp) + "." + raw).digest("hex")
  };
}

async function sendTask(url, payload = task()) {
  const raw = JSON.stringify(payload);
  return fetch(url + "/tasks", { method: "POST", headers: signedHeaders(raw), body: raw });
}

test("health endpoint reports durable idempotency mode", async () => withServer(async url => {
  const response = await fetch(url + "/health");
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.mode, "dry-run");
  assert.equal(body.idempotency, "filesystem-durable");
}));

test("accepts a correctly signed synthetic task", async () => withServer(async url => {
  const response = await sendTask(url);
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
  const response = await sendTask(url, payload);
  assert.equal(response.status, 410);
}));

test("persists successful task results across worker restarts", async () => {
  const stateDir = await mkdtemp(path.join(os.tmpdir(), "centralfirm-worker-persist-"));
  let executions = 0;
  try {
    await withServer(async url => {
      const first = await sendTask(url);
      assert.equal(first.status, 202);
    }, { stateDir, keepState: true, execute: async () => ({ value: "persisted" }) });
    await withServer(async url => {
      const duplicate = await sendTask(url);
      assert.equal(duplicate.status, 200);
      const body = await duplicate.json();
      assert.equal(body.duplicate, true);
      assert.deepEqual(body.result, { value: "persisted" });
    }, { stateDir, keepState: true, execute: async () => { executions++; return { value: "should-not-run" }; } });
    assert.equal(executions, 0);
  } finally {
    await rm(stateDir, { recursive: true, force: true });
  }
});

test("a concurrent duplicate cannot execute a task twice", async () => {
  let release;
  let markStarted;
  let executions = 0;
  const gate = new Promise(resolve => { release = resolve; });
  const started = new Promise(resolve => { markStarted = resolve; });
  const payload = task();
  const raw = JSON.stringify(payload);
  await withServer(async url => {
    const first = fetch(url + "/tasks", {
      method: "POST", headers: signedHeaders(raw), body: raw
    });
    await started;
    const second = await fetch(url + "/tasks", {
      method: "POST", headers: signedHeaders(raw), body: raw
    });
    assert.equal(second.status, 202);
    assert.equal((await second.json()).status, "already_running");
    release();
    const firstResponse = await first;
    assert.equal(firstResponse.status, 202);
    assert.equal(executions, 1);
  }, { execute: async () => { executions++; markStarted(); await gate; return { ok: true }; } });
});

test("failed tasks remain failed and are not silently re-executed", async () => withServer(async url => {
  const first = await sendTask(url);
  assert.equal(first.status, 500);
  const second = await sendTask(url);
  assert.equal(second.status, 409);
  assert.equal((await second.json()).status, "failed");
}, { execute: async () => { throw new Error("synthetic failure"); } }));
