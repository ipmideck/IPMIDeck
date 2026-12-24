-- Which command moves which fan of a server, and the groups its fans are divided into.
-- host and vendor: the machine the fans were recognised on. Another one needs a new recognition.
-- probing: 1 while the recognition holds the fans, so a crash in the middle is repaired at startup.
CREATE TABLE IF NOT EXISTS fan_layouts (
    server_id TEXT PRIMARY KEY REFERENCES servers(id) ON DELETE CASCADE,
    host TEXT,
    vendor TEXT,
    controls TEXT,
    fan_groups TEXT,
    probing INTEGER NOT NULL DEFAULT 0
);
