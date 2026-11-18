CREATE TABLE IF NOT EXISTS flow.workflow (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, graph_json TEXT NOT NULL,
 active INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS flow.run (
 id TEXT PRIMARY KEY, workflow_id TEXT, workflow_name TEXT, trigger TEXT,
 status TEXT, started_at TEXT, finished_at TEXT, node_count INTEGER
);
CREATE TABLE IF NOT EXISTS flow.run_log (
 run_id TEXT NOT NULL, seq INTEGER NOT NULL, node_id TEXT, level TEXT,
 message TEXT, time TEXT, PRIMARY KEY(run_id, seq)
);
CREATE TABLE IF NOT EXISTS flow.meta (key TEXT PRIMARY KEY, value TEXT);
INSERT OR IGNORE INTO flow.meta VALUES ('schema_version','1');
CREATE TABLE IF NOT EXISTS flow.schedule (id TEXT PRIMARY KEY, json TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS flow.setting (key TEXT PRIMARY KEY, value TEXT NOT NULL);
