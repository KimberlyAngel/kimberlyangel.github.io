// server.js — run with: node server.js
const express = require("express");
const Database = require("better-sqlite3");
const cors = require("cors");

const db = new Database("photos.db");
db.exec(`
  CREATE TABLE IF NOT EXISTS photos (
    id        TEXT PRIMARY KEY,
    title     TEXT NOT NULL,
    category  TEXT NOT NULL,
    image     TEXT NOT NULL,
    caption   TEXT,
    likes     INTEGER DEFAULT 0,
    comments  INTEGER DEFAULT 0,
    date      TEXT,
    igUrl     TEXT
  );
`);

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" })); // allow base64 uploads

// GET all photos
app.get("/api/photos", (req, res) => {
  const rows = db.prepare("SELECT * FROM photos ORDER BY rowid DESC").all();
  res.json(rows);
});

// POST new photo
app.post("/api/photos", (req, res) => {
  const p = req.body;
  if (!p.title || !p.image) {
    return res.status(400).json({ error: "title and image are required" });
  }
  db.prepare(`
    INSERT INTO photos (id, title, category, image, caption, likes, comments, date, igUrl)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    p.id || Date.now().toString(),
    p.title.toLowerCase(),
    p.category || "ethereal",
    p.image,
    p.caption || "",
    p.likes || 0,
    p.comments || 0,
    p.date || "Just now",
    p.igUrl || "https://www.instagram.com/kimberlyangelx"
  );
  res.status(201).json({ ok: true });
});

// PUT update photo
app.put("/api/photos/:id", (req, res) => {
  const p = req.body;
  const info = db.prepare(`
    UPDATE photos SET
      title = ?, category = ?, image = ?, caption = ?,
      likes = ?, comments = ?, date = ?, igUrl = ?
    WHERE id = ?
  `).run(
    p.title.toLowerCase(), p.category, p.image, p.caption,
    p.likes || 0, p.comments || 0, p.date || "", p.igUrl || "",
    req.params.id
  );
  if (info.changes === 0) return res.status(404).json({ error: "not found" });
  res.json({ ok: true });
});

// DELETE photo
app.delete("/api/photos/:id", (req, res) => {
  const info = db.prepare("DELETE FROM photos WHERE id = ?").run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: "not found" });
  res.json({ ok: true });
});

// Seed with defaults if table is empty
const count = db.prepare("SELECT COUNT(*) AS n FROM photos").get().n;
if (count === 0) {
  const seed = db.prepare(`
    INSERT INTO photos (id, title, category, image, caption, likes, comments, date, igUrl)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const defaults = [
    ["1","whispering dusk","dusk","https://i.imgur.com/UWv68g3.jpeg","Quiet twilight hues.",342,28,"2 days ago","https://www.instagram.com/kimberlyangelx"],
    ["2","feather & light","ethereal","https://i.imgur.com/YGYEXhe.jpeg","Soft sun rays.",512,45,"4 days ago","https://www.instagram.com/kimberlyangelx"],
    ["3","the hidden key","moody","https://i.imgur.com/w1BMJt6.jpeg","Unexpected geometry.",289,19,"1 week ago","https://www.instagram.com/kimberlyangelx"],
    ["4","quiet observer","whispers","https://i.imgur.com/TXmbG8q.jpeg","Mist rolling over mountains.",620,54,"1 week ago","https://www.instagram.com/kimberlyangelx"],
    ["5","stillness in time","ethereal","https://i.imgur.com/ZmPpxIW.jpeg","Frozen moments.",418,31,"2 weeks ago","https://www.instagram.com/kimberlyangelx"],
    ["6","everyday bloom","floral","https://i.imgur.com/UWv68g3.jpeg","Delicate petals.",730,62,"2 weeks ago","https://www.instagram.com/kimberlyangelx"]
  ];
  const tx = db.transaction((rows) => { for (const r of rows) seed.run(...r); });
  tx(defaults);
}

app.listen(3000, () => console.log("API on http://localhost:3000"));


const express = require("express");
const cors = require("cors");
const path = require("path");
const photosRouter = require("./routes/photos");

const app = express();
app.use(cors());
app.use(express.json({ limit: "15mb" })); // base64 uploads

// API
app.use("/api/photos", photosRouter);

// Static frontend
app.use(express.static(path.join(__dirname, "public")));

// SPA fallback (admin + index)
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
