```markdown
# Kimberly Angel · Magic in the Everyday

A personal photo portfolio and admin editor for [@kimberlyangelx](https://www.instagram.com/kimberlyangelx). The live gallery is powered by a small Node.js + SQLite backend, with a browser-based admin panel for adding, editing, and deleting photos.

---

## Live site

- Portfolio: [https://kimberlyangel.github.io/home.html](https://kimberlyangel.github.io/home.html)
- Admin editor: `admin.html` (runs against the Node API, not GitHub Pages — see below)

> **Important:** GitHub Pages serves static files only. The `admin.html` page and the `/api/photos` endpoints require the Node.js server. On GitHub Pages, only the static frontend (`home.html`) will render, and it will show "could not load photos" unless the API is reachable.

---

## Project structure

```
kimberly-portfolio/
├── package.json
├── server.js
├── db.js
├── routes/
│   └── photos.js
├── photos.db              # created automatically on first run
└── public/
    ├── home.html          # live portfolio gallery
    └── admin.html         # admin editor
```

---

## Tech stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Backend    | Node.js, Express 4                  |
| Database   | SQLite via `better-sqlite3`         |
| Frontend   | Vanilla HTML/CSS/JS                 |
| Styling    | Tailwind (admin), custom CSS (home) |
| Fonts      | Inter, Playfair Display             |
| Icons      | Font Awesome 6                      |

---

## Getting started

### Prerequisites

- Node.js 18 or newer
- npm

### Install

```bash
git clone https://github.com/KimberlyAngel/kimberlyangel.github.io.git
cd kimberlyangel.github.io
npm install
```

### Run

```bash
npm start
```

Then open:

- `http://localhost:3000/home.html` — live portfolio
- `http://localhost:3000/admin.html` — admin editor
- `http://localhost:3000/api/photos` — raw JSON API

For development with auto-restart:

```bash
npm run dev
```

---

## API reference

Base path: `/api/photos`

| Method | Endpoint        | Description                  |
|--------|-----------------|------------------------------|
| GET    | `/api/photos`   | List all photos (newest first) |
| POST   | `/api/photos`   | Create a new photo           |
| PUT    | `/api/photos/:id` | Update an existing photo   |
| DELETE | `/api/photos/:id` | Delete a photo             |

### Photo object

```json
{
  "id": "1732800001000",
  "title": "whispering dusk",
  "category": "dusk",
  "image": "https://i.imgur.com/UWv68g3.jpeg",
  "caption": "Quiet twilight hues catching soft light across ordinary landscapes.",
  "likes": 342,
  "comments": 28,
  "date": "2 days ago",
  "igUrl": "https://www.instagram.com/kimberlyangelx"
}
```

### Example requests

```bash
# List
curl http://localhost:3000/api/photos

# Create
curl -X POST http://localhost:3000/api/photos \
  -H "Content-Type: application/json" \
  -d '{"title":"new light","category":"ethereal","image":"https://i.imgur.com/example.jpeg","likes":10,"comments":2}'

# Update
curl -X PUT http://localhost:3000/api/photos/1732800001000 \
  -H "Content-Type: application/json" \
  -d '{"title":"whispering dusk ii","category":"dusk","image":"https://i.imgur.com/UWv68g3.jpeg","likes":400}'

# Delete
curl -X DELETE http://localhost:3000/api/photos/1732800001000
```

---

## Database

SQLite file `photos.db` is created automatically on first startup and seeded with six default photos. Schema:

```sql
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
```

To reset the database, stop the server and delete `photos.db`. It will be recreated with defaults on next start.

### Categories

The default category set is:

- `ethereal`
- `dusk`
- `floral`
- `moody`
- `whispers`

---

## Admin editor

`admin.html` provides:

- **Stats** — total photos, categories, total likes
- **Add photo** — via URL or local file upload (stored as a Data URL)
- **Table view** — edit and delete individual photos
- **Live preview** — mirrors the home gallery layout
- **Category filter** — narrow the list
- **Reset to defaults** — wipe the DB back to the six seed photos

All changes are written to the SQLite database via the API and reflected immediately on `home.html`.

> **Note on uploads:** local file uploads are stored as base64 Data URLs inside SQLite. This is fine for a handful of small images but will bloat the database with many large files. For production, switch to storing uploads on disk (e.g. `public/uploads/`) and saving only the path.

---

## Deployment

### Option A — GitHub Pages (static only)

GitHub Pages can serve `home.html`, but the gallery needs the API. To keep it on Pages, you'd need to:

1. Host the Node + SQLite API elsewhere (Render, Railway, Fly.io, a VPS)
2. Change the `fetch("/api/photos")` URL in `home.html` to point at that host
3. Enable CORS on the API (already enabled via the `cors` middleware)

### Option B — Full-stack host (recommended)

Deploy the entire repo to a platform that runs Node:

- **Render** — free tier, persistent disk available for `photos.db`
- **Railway** — simple Node deploy
- **Fly.io** — good for SQLite with a volume
- **VPS** — full control, use `pm2` or `systemd` to keep `server.js` running

Set `PORT` via environment variable if the host requires it (already supported in `server.js`).

### Option C — Vercel / Netlify

These are serverless and do **not** support a persistent SQLite file. You would need to swap SQLite for a hosted database (Postgres, Turso, etc.). Not recommended for this setup without changes.

---

## Cross-tab sync

The admin page uses `fetch` against the API. Opening `home.html` in another tab and refreshing will show the latest data. There is no real-time push (no WebSocket or SSE); a manual refresh is required after making changes.

---

## Scripts

| Command       | Description                       |
|---------------|-----------------------------------|
| `npm start`   | Start the server on port 3000     |
| `npm run dev` | Start with Node `--watch` (auto-reload) |

---

## Environment variables

| Variable | Default | Description        |
|----------|---------|--------------------|
| `PORT`   | `3000`  | HTTP port to bind  |

---

## License

All photos and personal branding © Kimberly Angel. Code is provided for personal portfolio use.

---

## Contact

- Instagram: [@kimberlyangelx](https://www.instagram.com/kimberlyangelx)
- Facebook: [kimberlyangelx](https://www.facebook.com/kimberlyangelx)
```
