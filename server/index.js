// Shalom Life Center — local backend (Express + SQLite + Multer + JWT).
// Run:  npm install  &&  npm start     →  http://localhost:5000
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("./db");

const PORT = Number(process.env.PORT) || 5000;
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// The signing secret comes from JWT_SECRET, or is generated once and kept in a local file.
function loadSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  const file = path.join(__dirname, ".jwt-secret");
  if (fs.existsSync(file)) return fs.readFileSync(file, "utf8").trim();
  const secret = crypto.randomBytes(48).toString("hex");
  fs.writeFileSync(file, secret, { mode: 0o600 });
  return secret;
}
const JWT_SECRET = loadSecret();

// Comma-separated list of allowed website addresses, e.g. "http://localhost:8080". Empty = any.
const ORIGINS = (process.env.CORS_ORIGIN || "").split(",").map((s) => s.trim()).filter(Boolean);

const app = express();
app.disable("x-powered-by");
app.use(cors(ORIGINS.length ? { origin: ORIGINS } : {}));
app.use(express.json({ limit: "300kb" }));
app.use(
  "/uploads",
  express.static(UPLOAD_DIR, {
    maxAge: "1h",
    setHeaders: (res) => {
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    },
  }),
);

// ---------- helpers ----------
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const fail = (status, message) => { throw new HttpError(status, message); };
const str = (v) => (typeof v === "string" ? v.trim() : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const IMAGE_TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}.${IMAGE_TYPES[file.mimetype]}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) =>
    IMAGE_TYPES[file.mimetype] ? cb(null, true) : cb(new HttpError(400, "Only JPG, PNG, WebP or GIF images are allowed.")),
});
function deleteUpload(name) {
  if (typeof name !== "string" || !name) return;
  // basename() keeps deletes inside the uploads folder.
  fs.rm(path.join(UPLOAD_DIR, path.basename(name)), { force: true }, () => {});
}

function adminFromRequest(req) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) return null;
  try {
    const payload = jwt.verify(header.slice(7), JWT_SECRET, { algorithms: ["HS256"] });
    return db.prepare("SELECT id, email FROM admins WHERE id = ?").get(payload.sub) || null;
  } catch {
    return null;
  }
}
function requireAdmin(req, _res, next) {
  const admin = adminFromRequest(req);
  if (!admin) return next(new HttpError(401, "Please sign in again."));
  req.admin = admin;
  next();
}
const sign = (admin) => jwt.sign({ sub: admin.id, email: admin.email }, JWT_SECRET, { algorithm: "HS256", expiresIn: "7d" });

// ---------- auth ----------
app.post("/api/auth/signup", async (req, res) => {
  const email = str(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!EMAIL.test(email) || email.length > 255) fail(400, "Enter a valid email address.");
  if (password.length < 6 || password.length > 200) fail(400, "Password must be at least 6 characters.");
  // The first account becomes the admin. After that only a signed-in admin can add another.
  const count = db.prepare("SELECT COUNT(*) AS n FROM admins").get().n;
  if (count > 0 && !adminFromRequest(req)) fail(403, "An admin account already exists. Please sign in instead.");
  if (db.prepare("SELECT 1 FROM admins WHERE email = ?").get(email)) fail(409, "This email is already registered.");
  const admin = { id: crypto.randomUUID(), email };
  db.prepare("INSERT INTO admins (id, email, password_hash) VALUES (?, ?, ?)").run(admin.id, email, await bcrypt.hash(password, 10));
  res.status(201).json({ token: sign(admin), admin });
});

app.post("/api/auth/login", async (req, res) => {
  const email = str(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const row = db.prepare("SELECT id, email, password_hash FROM admins WHERE email = ?").get(email);
  if (!row || !(await bcrypt.compare(password, row.password_hash))) fail(401, "Incorrect email or password");
  const admin = { id: row.id, email: row.email };
  res.json({ token: sign(admin), admin });
});

app.get("/api/auth/me", requireAdmin, (req, res) => res.json({ admin: req.admin }));

// ---------- leaders ----------
function leaderInput(body) {
  const name = str(body?.name);
  const role = str(body?.role);
  const sort = Number.isFinite(Number(body?.sort)) ? Math.trunc(Number(body.sort)) : 100;
  if (!name || name.length > 100) fail(400, "Enter a name (up to 100 characters).");
  if (!role || role.length > 60) fail(400, "Enter a role (up to 60 characters).");
  return { name, role, sort };
}
app.get("/api/leaders", (_req, res) => res.json(db.prepare("SELECT * FROM leaders ORDER BY sort, created_at").all()));
app.post("/api/leaders", requireAdmin, (req, res) => {
  const row = leaderInput(req.body);
  const id = crypto.randomUUID();
  db.prepare("INSERT INTO leaders (id, name, role, sort) VALUES (?, ?, ?, ?)").run(id, row.name, row.role, row.sort);
  res.status(201).json(db.prepare("SELECT * FROM leaders WHERE id = ?").get(id));
});
app.put("/api/leaders/:id", requireAdmin, (req, res) => {
  const row = leaderInput(req.body);
  const done = db.prepare("UPDATE leaders SET name = ?, role = ?, sort = ? WHERE id = ?").run(row.name, row.role, row.sort, req.params.id);
  if (!done.changes) fail(404, "Member not found.");
  res.json(db.prepare("SELECT * FROM leaders WHERE id = ?").get(req.params.id));
});
app.delete("/api/leaders/:id", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM leaders WHERE id = ?").run(req.params.id);
  res.status(204).end();
});

// ---------- gallery ----------
app.get("/api/gallery", (_req, res) => res.json(db.prepare("SELECT * FROM gallery_items ORDER BY created_at DESC").all()));
app.post("/api/gallery", requireAdmin, upload.single("file"), (req, res) => {
  const title = str(req.body?.title);
  const category = str(req.body?.category) || "Events";
  if (!req.file) fail(400, "Choose a photo.");
  if (!title || title.length > 120 || category.length > 60) {
    deleteUpload(req.file.filename);
    fail(400, "Enter a photo title (up to 120 characters).");
  }
  const id = crypto.randomUUID();
  db.prepare("INSERT INTO gallery_items (id, title, category, image_path) VALUES (?, ?, ?, ?)").run(id, title, category, req.file.filename);
  res.status(201).json(db.prepare("SELECT * FROM gallery_items WHERE id = ?").get(id));
});
app.delete("/api/gallery/:id", requireAdmin, (req, res) => {
  const row = db.prepare("SELECT image_path FROM gallery_items WHERE id = ?").get(req.params.id);
  if (row) {
    db.prepare("DELETE FROM gallery_items WHERE id = ?").run(req.params.id);
    deleteUpload(row.image_path);
  }
  res.status(204).end();
});

// ---------- inquiries ----------
app.get("/api/inquiries", requireAdmin, (_req, res) => res.json(db.prepare("SELECT * FROM inquiries ORDER BY created_at DESC").all()));
app.post("/api/inquiries", (req, res) => {
  const name = str(req.body?.name);
  const phone = str(req.body?.phone);
  const email = str(req.body?.email) || null;
  const type = str(req.body?.type) || "General inquiry";
  const message = str(req.body?.message);
  if (!name || name.length > 100) fail(400, "Enter your name.");
  if (!phone || phone.length > 20) fail(400, "Enter a valid phone number.");
  if (email && (!EMAIL.test(email) || email.length > 255)) fail(400, "Enter a valid email address.");
  if (type.length > 100) fail(400, "Choose an inquiry type.");
  if (!message || message.length > 1000) fail(400, "Enter a message (up to 1000 characters).");
  const id = crypto.randomUUID();
  db.prepare("INSERT INTO inquiries (id, name, phone, email, type, message) VALUES (?, ?, ?, ?, ?, ?)").run(id, name, phone, email, type, message);
  res.status(201).json({ id });
});
app.delete("/api/inquiries/:id", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM inquiries WHERE id = ?").run(req.params.id);
  res.status(204).end();
});

// ---------- volunteers ----------
const INTERESTS = ["Teaching", "Healthcare Support", "Event Organizing", "Elder Care"];
app.get("/api/volunteers", requireAdmin, (_req, res) => res.json(db.prepare("SELECT * FROM volunteer_submissions ORDER BY created_at DESC").all()));
app.post("/api/volunteers", (req, res) => {
  const full_name = str(req.body?.full_name);
  const phone = str(req.body?.phone);
  const email = str(req.body?.email);
  const city = str(req.body?.city);
  const interest = str(req.body?.interest);
  if (!full_name || full_name.length > 100) fail(400, "Please enter your full name.");
  if (phone.length < 7 || phone.length > 20 || !/^[+0-9 ()-]+$/.test(phone)) fail(400, "Please enter a valid phone number.");
  if (!EMAIL.test(email) || email.length > 255) fail(400, "Please enter a valid email address.");
  if (!city || city.length > 100) fail(400, "Please enter your city or location.");
  if (!INTERESTS.includes(interest)) fail(400, "Please choose an area of interest.");
  const id = crypto.randomUUID();
  db.prepare("INSERT INTO volunteer_submissions (id, full_name, phone, email, city, interest) VALUES (?, ?, ?, ?, ?, ?)").run(id, full_name, phone, email, city, interest);
  res.status(201).json({ id });
});
app.delete("/api/volunteers/:id", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM volunteer_submissions WHERE id = ?").run(req.params.id);
  res.status(204).end();
});

// ---------- site settings ----------
// Keys: announcement (plain text), mission / causes / donation (JSON documents).
// PUT is multipart/form-data with fields:
//   key     which setting to save
//   value   the text or JSON document
//   file    (optional) one image; every "__UPLOAD__.png" inside value is replaced by its saved file name
//   remove  (optional) JSON array of old upload file names to delete after a successful save
const SETTING_KEYS = ["announcement", "mission", "causes", "donation"];
const UPLOAD_TOKEN = "__UPLOAD__.png";
app.get("/api/settings", (_req, res) => {
  const out = {};
  for (const row of db.prepare("SELECT key, value FROM site_settings").all()) out[row.key] = row.value;
  res.json(out);
});
app.put("/api/settings", requireAdmin, upload.single("file"), (req, res) => {
  const saved = req.file ? req.file.filename : null;
  try {
    const key = str(req.body?.key);
    let value = typeof req.body?.value === "string" ? req.body.value : "";
    if (!SETTING_KEYS.includes(key)) fail(400, "Unknown setting.");
    if (!value.trim() || value.length > 200_000) fail(400, "The setting is empty or too long.");
    if (key === "announcement") {
      value = value.trim();
      if (value.length > 300) fail(400, "The announcement can be up to 300 characters.");
    } else {
      try { JSON.parse(value); } catch { fail(400, "The setting is not valid."); }
      if (saved) value = value.split(UPLOAD_TOKEN).join(saved);
    }
    let remove = [];
    if (req.body?.remove) {
      try { remove = JSON.parse(req.body.remove); } catch { fail(400, "The list of files to remove is not valid."); }
      if (!Array.isArray(remove)) fail(400, "The list of files to remove is not valid.");
    }
    db.prepare(
      "INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now')) " +
        "ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
    ).run(key, value);
    remove.forEach(deleteUpload);
    res.json({ key, value, file: saved });
  } catch (error) {
    if (saved) deleteUpload(saved);
    throw error;
  }
});

// ---------- fallbacks ----------
app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api", (_req, _res, next) => next(new HttpError(404, "Not found.")));
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, _next) => {
  if (req.file) deleteUpload(req.file.filename);
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ error: error.code === "LIMIT_FILE_SIZE" ? "Choose a photo smaller than 10 MB." : "The upload could not be read." });
  }
  const status = error.status >= 400 && error.status < 600 ? error.status : 500;
  if (status === 500) console.error(error);
  res.status(status).json({ error: status === 500 ? "Something went wrong on the server." : error.message });
});

app.listen(PORT, () => {
  console.log(`Shalom Life Center backend running at http://localhost:${PORT}`);
  console.log(`API: http://localhost:${PORT}/api   Uploads: http://localhost:${PORT}/uploads`);
});
