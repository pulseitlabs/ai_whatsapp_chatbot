-- Apply once to an existing CentralFirm D1 database.
ALTER TABLE tasks ADD COLUMN required_capabilities_json TEXT NOT NULL DEFAULT '[]';
