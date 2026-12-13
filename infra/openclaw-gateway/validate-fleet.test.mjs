import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateFleet } from "./validate-fleet.mjs";

const sample = JSON.parse(await readFile(new URL("./fleet.example.json", import.meta.url), "utf8"));

test("planned three-node fleet example is valid", () => {
  assert.deepEqual(validateFleet(sample), []);
});

test("rejects insecure remote ws transport", () => {
  const doc = structuredClone(sample);
  doc.nodes[0].gateway_url = "ws://openclaw-a.example.com";
  assert.ok(validateFleet(doc).some(error => error.includes("must use wss://")));
});

test("rejects credentials embedded in gateway URL", () => {
  const doc = structuredClone(sample);
  doc.nodes[0].gateway_url = "wss://user:password@openclaw-a.example.com";
  assert.ok(validateFleet(doc).some(error => error.includes("must not contain credentials")));
});

test("rejects raw gateway token instead of secret reference", () => {
  const doc = structuredClone(sample);
  doc.nodes[0].secret_ref = "super-secret-token-value";
  assert.ok(validateFleet(doc).some(error => error.includes("secret_ref")));
});

test("rejects duplicate node IDs and gateway URLs", () => {
  const doc = structuredClone(sample);
  doc.nodes[1].id = doc.nodes[0].id;
  doc.nodes[1].gateway_url = doc.nodes[0].gateway_url;
  const errors = validateFleet(doc);
  assert.ok(errors.some(error => error.includes("id is duplicated")));
  assert.ok(errors.some(error => error.includes("gateway_url is duplicated")));
});

test("rejects active fleet with example placeholder host", () => {
  const doc = structuredClone(sample);
  doc.status = "active";
  doc.nodes = doc.nodes.map(node => ({...node,status:"active"}));
  assert.ok(validateFleet(doc).some(error => error.includes("placeholder/example hostname")));
});

test("rejects mixed planned and active fleet state", () => {
  const doc = structuredClone(sample);
  doc.status = "active";
  doc.nodes[0].status = "active";
  assert.ok(validateFleet(doc).some(error => error.includes("must be active")));
});
