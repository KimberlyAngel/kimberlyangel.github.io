const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "photos.db"));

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

// Seed with the 6 default photos if empty
const count = db.prepare("SELECT COUNT(*) AS n FROM photos").get().n;
if (count === 0) {
  const insert = db.prepare(`
    INSERT INTO photos (id, title, category, image, caption, likes, comments, date, igUrl)
    VALUES (@id, @title, @category, @image, @caption, @likes, @comments, @date, @igUrl)
  `);
  const defaults = [
    { id: "1", title: "whispering dusk", category: "dusk", image: "https://i.imgur.com/UWv68g3.jpeg", caption: "Quiet twilight hues catching soft light across ordinary landscapes.", likes: 342, comments: 28, date: "2 days ago", igUrl: "https://www.instagram.com/kimberlyangelx" },
    { id: "2", title: "feather & light", category: "ethereal", image: "https://i.imgur.com/YGYEXhe.jpeg", caption: "Soft sun rays breaking through delicate textures. Magic in simplicity.", likes: 512, comments: 45, date: "4 days ago", igUrl: "https://www.instagram.com/kimberlyangelx" },
    { id: "3", title: "the hidden key", category: "moody", image: "https://i.imgur.com/w1BMJt6.jpeg", caption: "Finding unexpected geometry and ethereal radiance in dark spaces.", likes: 289, comments: 19, date: "1 week ago", igUrl: "https://www.instagram.com/kimberlyangelx" },
    { id: "4", title: "quiet observer", category: "whispers", image: "https://i.imgur.com/TXmbG8q.jpeg", caption: "Mist rolling over serene violet mountains at early dawn.", likes: 620, comments: 54, date: "1 week ago", igUrl: "https://www.instagram.com/kimberlyangelx" },
    { id: "5", title: "stillness in time", category: "ethereal", image: "https://i.imgur.com/ZmPpxIW.jpeg", caption: "Frozen moments suspended between moonlight and memory.", likes: 418, comments: 31, date: "2 weeks ago", igUrl: "https://www.instagram.com/kimberlyangelx" },
    { id: "6", title: "everyday bloom", category: "floral", image: "https://i.imgur.com/UWv68g3.jpeg", caption: "Delicate coastal petals catching dark twilight warmth.", likes: 730, comments: 62, date: "2 weeks ago", igUrl: "https://www.instagram.com/kimberlyangelx" }
  ];
  const tx = db.transaction((rows) => { for (const r of rows) insert.run(r); });
  tx(defaults);
}

module.exports = db;
