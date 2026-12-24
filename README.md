# A Little Something ♡

A private digital scrapbook where one administrator (Saniya) writes personal
year-end letters for her friends, talks with each of them privately, and where
every friend can seal a letter to their future self that unlocks on
1 January 2028.

## Stack

| Layer     | Technology |
|-----------|------------|
| Frontend  | React 18 + Vite, Tailwind CSS, React Router, Axios, Framer Motion, Lucide icons, Quill editor |
| Backend   | Python FastAPI, Pydantic v2 |
| Database  | MongoDB Atlas (PyMongo) |
| Scheduling| APScheduler with a MongoDB job store |
| Security  | Argon2id password hashing, JWT session cookies, SlowAPI rate limiting, bleach sanitisation |
| PDFs      | ReportLab |
| Images    | Cloudinary (signed uploads) |
| Tests     | Pytest + mongomock + httpx/TestClient |
| Hosting   | Frontend on Vercel, backend on Render |

## Project layout

```
a-little-something/
├── frontend/            React SPA (Vite + Tailwind)
│   ├── src/components/ shared + role-specific components
│   ├── src/pages/      landing, login, admin pages, recipient pages
│   ├── src/layouts/    admin and recipient shells
│   ├── src/services/   one Axios service file per API group
│   └── src/context/   AuthContext
├── backend/
│   ├── app/
│   │   ├── routes/     FastAPI routers (auth, admin users/letters, recipient letters, messages, capsules)
│   │   ├── schemas/    Pydantic request/response models
│   │   ├── services/   business logic (auth, users, letters, scheduler, messages, capsules, PDF, uploads)
│   │   ├── middleware/ rate limiting
│   │   ├── utils/      argon2/JWT helpers, AES-GCM capsule crypto, IST/UTC helpers, credential generators
│   │   ├── config.py   environment settings
│   │   ├── database.py PyMongo access + index creation
│   │   └── main.py     app factory, CORS, routers, lifespan hooks
│   ├── scripts/seed_admin.py
│   └── tests/          pytest suite (auth, users, letters, scheduling, features, privacy, messages, capsules)
└── .kiro/specs/a-little-something/   requirements.md, design.md, tasks.md
```

## Local development

### 1. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env       # then fill in real values
python scripts\seed_admin.py
uvicorn app.main:app --reload --port 8000
```

Health check: `http://localhost:8000/api/health`

CSRF note: the backend issues a readable `csrftoken` cookie and requires it to
be echoed in the `X-CSRF-Token` header on every mutating request (login is
exempt). The axios layer does this automatically.

Run the tests (no MongoDB required — mongomock is used):

```powershell
pytest
```

### 3. Frontend tests

```powershell
cd frontend
npm test
```

The Vitest suite runs single-worker/low-memory by default so it also fits
constrained CI machines.

### 2. Frontend

```powershell
cd frontend
npm install
copy .env.example .env       # VITE_API_BASE_URL=http://localhost:8000
npm run dev
```

Open `http://localhost:5173`.

## Environment variables

Backend (`.env`):

| Variable | Purpose |
|----------|---------|
| `MONGODB_URI` / `MONGODB_DB_NAME` | Atlas connection |
| `JWT_SECRET` | signing key for session cookies |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | used once by `scripts/seed_admin.py` |
| `CLOUDINARY_*` | signed image uploads (optional) |
| `FRONTEND_URL` | CORS allow-list origin |
| `ENVIRONMENT` | `development` or `production` |

Frontend: `VITE_API_BASE_URL` pointing at the backend.

## Deployment

1. **MongoDB Atlas** — create a cluster, a least-privilege app user, and copy
   the connection string.
2. **Render** — create a web service from `backend/render.yaml` (or manually:
   build `pip install -r requirements.txt`, start
   `uvicorn app.main:app --host 0.0.0.0 --port $PORT`). Add the environment
   variables above, then run `python scripts/seed_admin.py` once against
   production, e.g. from a one-off Render shell.
3. **Vercel** — import the `frontend/` directory; the build is
   `npm run build` with output `dist`, and `vercel.json` handles SPA routing.
   Set `VITE_API_BASE_URL` to the Render URL.

Never commit `.env` files.

## Time capsule privacy model

Capsule contents are encrypted with AES-256-GCM using a key derived from the
owner's password (PBKDF2-HMAC-SHA256, 310k iterations). The key is never
stored, and no admin endpoint can decrypt or display capsule content.

Consequence: if Saniya resets a friend's password after that friend has sealed
a capsule, the capsule becomes permanently unreadable. The admin UI shows this
warning before every reset.

## Key datetimes (stored in UTC)

| Event | IST | UTC |
|-------|-----|-----|
| Year-end letter release | 31 Dec 2026 00:00 | 2026-12-30T18:30:00Z |
| Time capsule unlock | 1 Jan 2028 00:00 | 2027-12-31T18:30:00Z |
