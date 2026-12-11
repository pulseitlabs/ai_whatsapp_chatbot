import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const ID = /^[a-z0-9][a-z0-9-]{2,47}$/;
const CAPABILITY = /^[a-z][a-z0-9_-]{1,39}$/;
const SECRET_REF = /^secret:\/\/[a-zA-Z0-9._/-]{8,160}$/;
const RESERVED_HOST = /(^|\.)example\.(invalid|com|net|org)$/i;

export function validateFleet(doc) {
  const errors = [];
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) return ["fleet must be an object"];
  if (doc.schema_version !== 1) errors.push("schema_version must equal 1");
  if (doc.company !== "CentralFirm") errors.push("company must be CentralFirm");
  if (!["planned", "active"].includes(doc.status)) errors.push("status must be planned or active");
  if (!Array.isArray(doc.nodes) || doc.nodes.length < 1) return [...errors, "nodes must contain at least one node"];

  const ids = new Set();
  const urls = new Set();
  for (const [index, node] of doc.nodes.entries()) {
    const at = `nodes[${index}]`;
    if (!node || typeof node !== "object" || Array.isArray(node)) {
      errors.push(`${at} must be an object`);
      continue;
    }
    if (!ID.test(node.id || "")) errors.push(`${at}.id is invalid`);
    else if (ids.has(node.id)) errors.push(`${at}.id is duplicated`);
    else ids.add(node.id);

    if (typeof node.paperclip_agent_name !== "string" || node.paperclip_agent_name.trim().length < 3)
      errors.push(`${at}.paperclip_agent_name is required`);
    if (typeof node.business_unit !== "string" || !node.business_unit.trim())
      errors.push(`${at}.business_unit is required`);

    let parsed;
    try { parsed = new URL(node.gateway_url); } catch {}
    if (!parsed || !["wss:", "ws:"].includes(parsed.protocol))
      errors.push(`${at}.gateway_url must be a ws:// or wss:// URL`);
    else {
      if (parsed.username || parsed.password) errors.push(`${at}.gateway_url must not contain credentials`);
      if (parsed.protocol !== "wss:" && !["localhost", "127.0.0.1", "::1"].includes(parsed.hostname))
        errors.push(`${at}.gateway_url must use wss:// outside loopback`);
      if (urls.has(parsed.href)) errors.push(`${at}.gateway_url is duplicated`);
      urls.add(parsed.href);
      if (node.status === "active" && RESERVED_HOST.test(parsed.hostname))
        errors.push(`${at}.active gateway cannot use a placeholder/example hostname`);
    }

    if (!SECRET_REF.test(node.secret_ref || "")) errors.push(`${at}.secret_ref must be a secret:// reference, never a raw token`);
    if (!SECRET_REF.test(node.device_key_ref || "")) errors.push(`${at}.device_key_ref must be a secret:// reference`);
    if (!["planned", "active", "paused"].includes(node.status)) errors.push(`${at}.status is invalid`);
    if (doc.status === "active" && node.status !== "active") errors.push(`${at} must be active when fleet is active`);
    if (!Array.isArray(node.capabilities) || node.capabilities.length === 0 ||
        node.capabilities.some(value => typeof value !== "string" || !CAPABILITY.test(value)))
      errors.push(`${at}.capabilities must be a non-empty list of valid capability labels`);
  }
  if (doc.status === "active" && doc.nodes.some(node => node?.status !== "active"))
    errors.push("all nodes must be active before the fleet can be marked active");
  return errors;
}

async function main() {
  const file = process.argv[2] || new URL("./fleet.example.json", import.meta.url);
  const raw = await readFile(file, "utf8");
  let doc;
  try { doc = JSON.parse(raw); } catch { throw new Error("fleet file is not valid JSON"); }
  const errors = validateFleet(doc);
  if (errors.length) {
    for (const error of errors) console.error("ERROR:", error);
    process.exitCode = 1;
    return;
  }
  console.log(`Fleet config valid: ${doc.nodes.length} node(s), status=${doc.status}`);
  if (doc.status !== "active") console.log("Deployment gate: planned only; no gateway is being contacted.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
