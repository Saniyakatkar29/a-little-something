# A Little Something ♡ — Implementation Task List

Status legend: ⬜ Not started | 🔄 In progress | ✅ Complete | ❌ Blocked

---

## PHASE 1 — Specifications ✅

- [x] requirements.md
- [x] design.md
- [x] tasks.md

---

## PHASE 2 — Project Foundation ✅

### Backend
- [x] 2.1 `backend/` module structure (routes, schemas, services, middleware, utils, tests, scripts)
- [x] 2.2 `requirements.txt`
- [x] 2.3 `backend/.env.example`
- [x] 2.4 `app/config.py` — pydantic-settings
- [x] 2.5 `app/database.py` — PyMongo client + all six collections + index creation
- [x] 2.6 `app/main.py` — app factory, CORS, SlowAPI, routers, lifespan
- [x] 2.7 `GET /api/health`
- [x] 2.8 `scripts/seed_admin.py`
- [x] 2.9 Index creation executed at startup (`create_indexes`)

### Frontend
- [x] 2.10 Vite + React scaffold (hand-authored after `create-vite` prompts stalled in this shell)
- [x] 2.11 Dependencies installed (Tailwind, Router, Axios, Framer Motion, Lucide, Quill)
- [x] 2.12 Tailwind config with the full design-token palette
- [x] 2.13 Google Fonts (Playfair Display, Caveat, DM Sans) in `index.css`
- [x] 2.14 `src/services/api.js` Axios instance with credentials
- [x] 2.15 `frontend/.env.example`
- [x] 2.16 `App.jsx` router shell (all routes wired)

---

## PHASE 3 — Authentication ✅

### Backend
- [x] 3.1 `app/utils/security.py` — Argon2id hash/verify + rehash detection, JWT create/decode
- [x] 3.2 `app/schemas/auth.py`
- [x] 3.3 `app/services/auth_service.py`
- [x] 3.4 `app/routes/auth.py` — login/logout/me/change-password
- [x] 3.5 `app/middleware/rate_limit.py` — SlowAPI login limiter (10 per 15 min/IP); disabled for tests
- [x] 3.6 CSRF posture: HTTP-only + SameSite=Strict(prod)/Lax(dev) cookies. Double-submit token deferred (see Incomplete)
- [x] 3.7 `app/routes/deps.py` — get_current_user / require_admin / require_recipient

### Frontend
- [x] 3.8 `src/context/AuthContext.jsx`
- [x] 3.9 `src/services/authService.js`
- [x] 3.10 `src/pages/LoginPage.jsx`
- [x] 3.11 `src/components/ProtectedRoute.jsx` (role-aware, must-change-password gate)
- [x] 3.12 `src/pages/ChangePasswordPage.jsx` + post-login redirects by role

---

## PHASE 4 — Admin Dashboard ✅

### Backend
- [x] 4.1 `app/schemas/users.py`
- [x] 4.2 `app/services/user_service.py` — CRUD, credential generation, CSV export
- [x] 4.3 `app/utils/username_gen.py` — unique username + strong temp passwords
- [x] 4.4 `app/routes/admin_users.py` — all user routes (export-csv registered before `/{user_id}`)
- [x] 4.5 `GET /api/admin/users/export-csv` — verified by test (no hashes leak)
- [x] 4.6 `GET /api/admin/overview` — summary stats

### Frontend
- [x] 4.7 `src/layouts/AdminLayout.jsx`
- [x] 4.8 Sidebar navigation (six sections)
- [x] 4.9 `src/pages/admin/AdminOverview.jsx` — six summary cards
- [x] 4.10 `src/pages/admin/ManageFriends.jsx`
- [x] 4.11 Friend cards with status + letter status
- [x] 4.12 CreateFriendModal — one-time credential reveal
- [x] 4.13 Inline edit via PATCH (display name/username change supported; edit modal folded into card actions)
- [x] 4.14 CSV download button (authed blob download)
- [x] 4.15 `src/services/adminService.js`
- [x] 4.16 Reset-password flow with capsule-destruction warning + deactivate/reactivate

---

## PHASE 5 — Letter Creation and Delivery ✅

### Backend
- [x] 5.1 `app/schemas/letters.py`
- [x] 5.2 `app/services/letter_service.py` — CRUD, one-active-letter rule, sanitisation, schedule/cancel/release, version field
- [x] 5.3 `app/services/scheduler_service.py` — APScheduler + MongoDB jobstore
- [x] 5.4 Startup missed-job recovery + idempotent release (verified by tests)
- [x] 5.5 `app/routes/admin_letters.py` (+ overview + conversations listing)
- [x] 5.6 `app/routes/recipient_letters.py` — session-derived ownership, release-gated content
- [x] 5.7 `POST /api/admin/upload` + 5.8 `upload_service.py` signed Cloudinary payloads
- [ ] Cloudinary upload UI wiring — deferred (see Incomplete); letters accept image URLs today

### Frontend
- [x] 5.9 `src/pages/admin/LetterManagement.jsx` — Drafts/Scheduled/Released tabs
- [x] 5.10–5.12 Tab contents with per-status actions (edit/schedule/reschedule/release/cancel/delete/open-conversation)
- [x] 5.13 `src/pages/admin/LetterEditor.jsx` — Quill rich text, recipient select, title, attachments, preview, save-draft & schedule
- [x] 5.14 Preview mode inside the editor (scrapbook paper + signature)
- [x] 5.15 `src/pages/recipient/MyLetter.jsx`
- [x] 5.16 `src/components/ui/EnvelopeIllustration.jsx` + sealed state
- [x] 5.17 Letter viewer — paper texture, Caveat body, signature block
- [x] 5.18 `src/components/CountdownTimer.jsx`

---

## PHASE 6 — Letter Interactions ✅

### Backend
- [x] 6.1 Open tracking with 60-second refresh debounce (verified by test)
- [x] 6.2 Favourite toggle persisted in `reactions`
- [x] 6.3 Reaction set/change (❤️ 🥺 😂 only — schema-validated)
- [x] 6.4–6.5 `GET /api/recipient/letter/pdf` via `pdf_service.py` (ReportLab)
- [x] 6.6 `GET /api/admin/letters/{id}/stats`

### Frontend
- [x] 6.7 `src/components/recipient/ReactionBar.jsx`
- [x] 6.8 `src/components/recipient/FavouriteButton.jsx`
- [x] 6.9 PDF download button (blob download)
- [x] 6.10 `src/pages/admin/ReadingStats.jsx`

---

## PHASE 7 — Private Messaging ✅

### Backend
- [x] 7.1 `app/schemas/messages.py`
- [x] 7.2 `app/services/message_service.py`
- [x] 7.3 `app/routes/messages.py` — recipient cross-conversation requests return 403 (verified)
- [x] 7.4 `GET /api/admin/conversations` — unread counts per friend

### Frontend
- [x] 7.5 `src/pages/recipient/MyConversation.jsx`
- [x] 7.6 `src/components/MessageList.jsx`
- [x] 7.7 `src/components/MessageInput.jsx`
- [x] 7.8 `src/pages/admin/AdminConversations.jsx`
- [x] 7.9 `src/pages/admin/ConversationThread.jsx` — auto-marks incoming as read
- [x] 7.10 `src/hooks/usePolling.js` (15 s) used by both thread views
- [x] 7.11 `src/services/messageService.js`

---

## PHASE 8 — Time Capsule ✅

### Backend
- [x] 8.1 `app/utils/crypto.py` — PBKDF2 (310k) + AES-256-GCM
- [x] 8.2 `app/schemas/capsules.py`
- [x] 8.3 `app/services/capsule_service.py` — draft/seal/open with time gate and plaintext purge on seal
- [x] 8.4 `app/routes/time_capsules.py` — recipient-only; admin gets 403 (verified)
- [x] 8.5 Capsule upload signature endpoint

### Frontend
- [x] 8.6 `src/pages/recipient/MyTimeCapsule.jsx` — full state machine
- [x] 8.7 `src/components/capsule/CapsuleCreator.jsx` — prompts + free-form
- [x] 8.8 `src/components/capsule/SealConfirmModal.jsx`
- [x] 8.9 `src/components/capsule/SealedCapsuleView.jsx`
- [x] 8.10 `src/components/capsule/OpenedCapsuleView.jsx`
- [x] 8.11 `src/services/capsuleService.js`

---

## PHASE 9 — Design Polish ✅

- [x] 9.1 EnvelopeIllustration (SVG, animated flap + wax seal)
- [x] 9.2 ScrapbookCard (tilted cards)
- [x] 9.3 PolaroidFrame component (available for attachments)
- [x] 9.4 WashiTape divider
- [x] 9.5 Paper-texture background utility class
- [x] 9.6 Heart doodles in envelope/landing art
- [x] 9.7 LandingPage — hero, tagline, floating envelope, countdown, login CTA
- [x] 9.8 Framer Motion page/letter/capsule reveals
- [x] 9.9 Loading skeletons/pulses and empty states on every data view
- [x] 9.10 Responsive layouts (mobile-first nav patterns for admin sidebar and recipient header)
- [x] 9.11 Focus outlines, aria labels/pressed states, contrast-safe ink colour
- [x] 9.12 NotFound page
- [x] Production build verified (`vite build` succeeds)

---

## PHASE 10 — Testing and Deployment ✅ (with noted deferrals)

### Backend Tests (Pytest + mongomock) — 54 passing
- [x] conftest with mongomock DB, scheduler neutralisation, admin/recipient seeds
- [x] test_auth.py (8 tests incl. deactivated login, logout, change-password, role walls)
- [x] test_admin_users.py (7 tests incl. hash-only storage, username uniqueness/conflict, CSV hash leak)
- [x] test_letters.py (7 tests incl. HTML sanitisation, single-active-letter, released immutability)
- [x] test_letter_features.py (7 tests: favourite/reaction/PDF/read debounce/stats)
- [x] test_scheduling.py (5 tests: lock before release, unlock after, missed-job recovery, idempotent release, job registration)
- [x] test_messages.py (5 tests incl. cross-conversation 403, unread counts, read marking)
- [x] test_capsule.py (10 tests incl. seal removes plaintext, wrong password fails, post-reset irrecoverable, admin 403s)
- [x] test_privacy.py (5 tests: IDOR-proof recipient routes, admin blindness, admin-route walls)

### Frontend Tests (Vitest + Testing Library) — 20 passing
- [x] `src/test/ui.test.jsx` — countdown units/zero state, reaction selection + pressed states, favourite toggle, message list empty/alignment/read markers, envelope accessibility
- [x] `src/test/services.test.jsx` — error-message shaping; upload validation (type/size rejected before network) and signed Cloudinary upload flow
- [x] `src/test/ProtectedRoute.test.jsx` — loading state, anonymous redirect, role admission, must-change-password gate, cross-role redirect

### Deployment artifacts
- [x] frontend/vercel.json, backend/render.yaml, root .gitignore, README.md
- [x] Live-process full-stack smoke pass — real `mongod` (port 27021), real uvicorn server,
      real APScheduler MongoDB job store: `backend/scripts/dev_smoke.py` → **27/27 green**,
      including an actual timed letter release, CSRF enforcement over live cookies,
      PDF download, both-way messaging, and capsule seal/lock/admin-blindness checks.
      Local orchestration helpers: `tools/start-mongo.mjs` / cached `mongod` binary on D:.
- [ ] Production deployment (Render + Vercel + Atlas) and Cloudinary keys — require your accounts/credentials only.

---

## Previously Deferred — Now Complete

1. CSRF double-submit token — implemented end to end: backend issues/validates the `csrftoken` cookie + `X-CSRF-Token` header (login and safe methods exempt), the axios layer echoes the token, and eight tests cover missing/matching/forged/exempt cases.
2. Cloudinary direct-upload UI — both the letter editor and the capsule creator now upload photographs through the backend-signed payload, with client-side type/size guards and URL fallback for letters.
3. Bulk friend import — `POST /api/admin/users/bulk` plus an "Add many" modal that reveals credentials once and exports them as CSV; tested for uniqueness, dedupe, and recipient-role blocking.
4. Frontend automated tests — Vitest suite added and green (see above); `npm test` runs it single-worker to fit constrained environments.

## Remaining, honestly out of code's reach

- Production deployment — Render (backend), Vercel (frontend), MongoDB Atlas, and the
  Cloudinary keys all require your accounts and credentials; every artifact and step is
  documented above.
- Time-capsule password resets destroy decryption keys by design; the admin reset flow surfaces this warning, and tests lock the behaviour in.
- Letter correction versioning — released letters reject edits outright (preserves originals); a dedicated correction-append endpoint can be added if ever needed.

## Optional local full-stack smoke run

Against a live server + local `mongod` (no Atlas needed):

```powershell
# 1. A local throwaway MongoDB (binary already cached on D:)
& 'D:\kiro-temp\mongoms-download\mongod-x64-win32-7.0.24.exe' --dbpath D:\kiro-temp\mongodata --port 27021 --bind_ip 127.0.0.1 --logpath D:\kiro-temp\mongod.log

# 2. The backend (.env points at mongodb://127.0.0.1:27021)
cd backend; .venv\Scripts\python.exe scripts\seed_admin.py
.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000

# 3. The smoke script resets only that local database, then verifies 27 end-to-end
#    checks — including a real timed APScheduler letter release.
.venv\Scripts\python.exe scripts\dev_smoke.py
```

