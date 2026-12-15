// SQLite database: creates the tables on first run and seeds the trustees and announcement once.
const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");

const DB_PATH = process.env.DB_PATH || path.join(__dirname, "data", "shalom.sqlite");
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

const NOW = "(strftime('%Y-%m-%dT%H:%M:%fZ','now'))";

db.exec(`
CREATE TABLE IF NOT EXISTS admins (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT ${NOW}
);
CREATE TABLE IF NOT EXISTS leaders (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  sort INTEGER NOT NULL DEFAULT 100,
  created_at TEXT NOT NULL DEFAULT ${NOW}
);
CREATE TABLE IF NOT EXISTS gallery_items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Events',
  image_path TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT ${NOW}
);
CREATE TABLE IF NOT EXISTS inquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  type TEXT NOT NULL DEFAULT 'General inquiry',
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT ${NOW}
);
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT ${NOW}
);
CREATE TABLE IF NOT EXISTS volunteer_submissions (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  city TEXT NOT NULL,
  interest TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT ${NOW}
);
CREATE INDEX IF NOT EXISTS volunteer_submissions_created_at_idx ON volunteer_submissions (created_at DESC);
CREATE INDEX IF NOT EXISTS inquiries_created_at_idx ON inquiries (created_at DESC);
`);

// Seed once (tracked by user_version) so rows an admin deletes never come back on restart.
if (db.pragma("user_version", { simple: true }) === 0) {
  const { randomUUID } = require("node:crypto");
  const addLeader = db.prepare("INSERT INTO leaders (id, name, role, sort) VALUES (?, ?, ?, ?)");
  db.transaction(() => {
    [
      ["JOHN MARK.C", "Director", 1],
      ["ANANDAKUMAR.Y", "Secretary", 2],
      ["SELVARANI.J", "Treasurer", 3],
      ["JAMES DURAIRAJ.M", "Trustee", 10],
      ["JEYAKRISHNAN.M", "Trustee", 11],
      ["PETER PAUL", "Trustee", 12],
      ["DEKSHINA MOORTHY.P", "Trustee", 13],
    ].forEach(([name, role, sort]) => addLeader.run(randomUUID(), name, role, sort));
    db.prepare("INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)").run(
      "announcement",
      "Volunteers welcome — join our weekend education & meal programs. Call +91 87542 03832.",
    );
    db.pragma("user_version = 1");
  })();
}

module.exports = db;
