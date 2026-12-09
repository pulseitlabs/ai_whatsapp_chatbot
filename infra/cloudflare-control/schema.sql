PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS workers (
 worker_id TEXT PRIMARY KEY,
 endpoint TEXT NOT NULL,
 capabilities_json TEXT NOT NULL DEFAULT '[]',
 enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0,1)),
 last_health_status TEXT NOT NULL DEFAULT 'unknown' CHECK (last_health_status IN ('unknown','healthy','unhealthy')),
 last_health_at TEXT,
 last_assigned_at TEXT,
 last_seen_at TEXT,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS tasks (
 task_id TEXT PRIMARY KEY,
 idempotency_key TEXT NOT NULL UNIQUE,
 company_id TEXT NOT NULL,
 business_id TEXT NOT NULL,
 agent_id TEXT NOT NULL,
 payload_json TEXT NOT NULL,
 required_capabilities_json TEXT NOT NULL DEFAULT '[]',
 status TEXT NOT NULL CHECK (status IN ('queued','running','succeeded','failed')),
 assigned_worker_id TEXT,
 attempts INTEGER NOT NULL DEFAULT 0,
 expires_at INTEGER NOT NULL,
 result_json TEXT,
 error_text TEXT,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 FOREIGN KEY (assigned_worker_id) REFERENCES workers(worker_id)
);
CREATE INDEX IF NOT EXISTS tasks_status_created ON tasks(status, created_at);
CREATE INDEX IF NOT EXISTS tasks_expiry ON tasks(status, expires_at);
CREATE INDEX IF NOT EXISTS workers_health_capacity ON workers(enabled, last_health_status, last_health_at, last_assigned_at);
