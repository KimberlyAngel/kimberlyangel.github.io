const express = require("express");
const db = require("../db");
const router = express.Router();

// GET all
router.get("/", (req, res) => {
  res.json(db.prepare("SELECT * FROM photos ORDER BY rowid DESC").all());
});

// POST new
router.post("/", (req, res) => {
  const p = req.body || {};
  if (!p.title || !p.image) {
    return res.status(400).json({ error: "title and image are required" });
  }
  const photo = {
    id: p.id || Date.now().toString(),
    title: String(p.title).toLowerCase(),
    category: p.category || "ethereal",
    image: p.image,
    caption: p.caption || "",
    likes: Number(p.likes) || 0,
    comments: Number(p.comments) || 0,
    date: p.date || "Just now",
    igUrl: p.igUrl || "https://www.instagram.com/kimberlyangelx"
  };
  db.prepare(`
    INSERT INTO photos (id, title, category, image, caption, likes, comments, date, igUrl)
    VALUES (@id, @title, @category, @image, @caption, @likes, @comments, @date, @igUrl)
  `).run(photo);
  res.status(201).json(photo);
});

// PUT update
router.put("/:id", (req, res) => {
  const p = req.body || {};
  const info = db.prepare(`
    UPDATE photos SET
      title = @title, category = @category, image = @image,
      caption = @caption, likes = @likes, comments = @comments,
      date = @date, igUrl = @igUrl
    WHERE id = @id
  `).run({
    id: req.params.id,
    title: String(p.title || "").toLowerCase(),
    category: p.category || "ethereal",
    image: p.image || "",
    caption: p.caption || "",
    likes: Number(p.likes) || 0,
    comments: Number(p.comments) || 0,
    date: p.date || "",
    igUrl: p.igUrl || ""
  });
  if (info.changes === 0) return res.status(404).json({ error: "not found" });
  res.json({ ok: true });
});

// DELETE
router.delete("/:id", (req, res) => {
  const info = db.prepare("DELETE FROM photos WHERE id = ?").run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: "not found" });
  res.json({ ok: true });
});

module.exports = router;
