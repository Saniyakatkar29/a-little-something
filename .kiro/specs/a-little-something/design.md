# A Little Something ♡ — System Design

## 1. Architecture Overview

```
Browser
  │  HTTPS
  ▼
Vercel CDN  ──→  React SPA (Vite)
                    │  REST / JSON over HTTPS
                    ▼
              Render Web Service  ──→  FastAPI (Python 3.11)
                    │                      │
                    │              APScheduler (MongoDB jobstore)
                    │                      │
                    ▼                      ▼
              MongoDB Atlas          Cloudinary (image storage)
```

The frontend is a pure SPA; all data access goes through the FastAPI backend. No direct database access from the browser. Cloudinary upload tokens are issued by the backend — the browser never holds a permanent Cloudinary API secret.

---

## 2. Frontend Architecture

### Pages

| Route | Component | Auth |
|-------|-----------|------|
| `/` | LandingPage | Public |
| `/login` | LoginPage | Public (redirect if authed) |
| `/admin/*` | AdminLayout + nested | Admin only |
| `/admin/dashboard` | AdminOverview | Admin |
| `/admin/friends` | ManageFriends | Admin |
| `/admin/letters` | LetterManagement | Admin |
| `/admin/letters/new` | LetterEditor | Admin |
| `/admin/letters/:id/edit` | LetterEditor | Admin |
| `/admin/letters/:id/preview` | LetterPreview | Admin |
| `/admin/conversations` | AdminConversations | Admin |
| `/admin/conversations/:recipientId` | ConversationThread | Admin |
| `/admin/stats` | ReadingStats | Admin |
| `/admin/settings` | AdminSettings | Admin |
| `/dashboard` | RecipientLayout + nested | Recipient |
| `/dashboard/letter` | MyLetter | Recipient |
| `/dashboard/messages` | MyConversation | Recipient |
| `/dashboard/capsule` | MyTimeCapsule | Recipient |
| `*` | NotFound | — |

### Component Hierarchy

```
App
├── AuthContext (global auth state)
├── PublicRoute
│   ├── LandingPage
│   └── LoginPage
├── ProtectedRoute (role=admin)
│   └── AdminLayout
│       ├── AdminSidebar
│       ├── AdminOverview
│       ├── ManageFriends
│       │   ├── FriendCard
│       │   ├── CreateFriendModal
│       │   └── EditFriendModal
│       ├── LetterManagement
│       │   ├── DraftsTab
│       │   ├── ScheduledTab
│       │   ├── ReleasedTab
│       │   └── LetterEditor
│       ├── AdminConversations
│       └── ReadingStats
└── ProtectedRoute (role=recipient)
    └── RecipientLayout
        ├── RecipientNav
        ├── MyLetter
        │   ├── SealedEnvelope
        │   ├── LetterViewer
        │   ├── ReactionBar
        │   └── FavouriteButton
        ├── MyConversation
        │   ├── MessageList
        │   └── MessageInput
        └── MyTimeCapsule
            ├── CapsuleCreator
            ├── SealedCapsuleView
            └── OpenedCapsuleView
```

### State Management

- Global: `AuthContext` holds user identity and role (populated from `/api/auth/me` on app load).
- Server state: direct Axios calls per component, no Redux. Custom hooks (`useLetter`, `useMessages`, `useCapsule`) wrap the API calls and manage loading/error state.
- Forms: React Hook Form.
- Animations: Framer Motion.

### API Service Layer (`src/services/`)

```
api.js          — Axios instance, base URL, withCredentials: true, interceptors
authService.js  — login, logout, me, changePassword
adminService.js — user CRUD, letter CRUD, schedule, release, stats
letterService.js — recipient letter fetch, pdf, favourite, reaction, open
messageService.js — fetch conversation, send, markRead
capsuleService.js — create, status, open
```

---

## 3. Backend Architecture

### Module Structure

```
backend/
└── app/
    ├── main.py              # FastAPI app factory, middleware, router registration
    ├── config.py            # Settings (pydantic-settings, reads .env)
    ├── database.py          # PyMongo client, collection accessors
    ├── scheduler.py         # APScheduler setup with MongoDBJobStore
    ├── routes/
    │   ├── auth.py
    │   ├── admin_users.py
    │   ├── admin_letters.py
    │   ├── recipient_letters.py
    │   ├── messages.py
    │   └── time_capsules.py
    ├── models/              # Pure Python dataclasses (domain objects)
    │   ├── user.py
    │   ├── letter.py
    │   ├── message.py
    │   ├── reaction.py
    │   ├── reading_activity.py
    │   └── time_capsule.py
    ├── schemas/             # Pydantic request/response models
    │   ├── auth.py
    │   ├── users.py
    │   ├── letters.py
    │   ├── messages.py
    │   └── capsules.py
    ├── services/            # Business logic (no HTTP objects)
    │   ├── auth_service.py
    │   ├── user_service.py
    │   ├── letter_service.py
    │   ├── message_service.py
    │   ├── capsule_service.py
    │   ├── pdf_service.py
    │   ├── scheduler_service.py
    │   └── upload_service.py
    ├── middleware/
    │   ├── rate_limit.py    # SlowAPI integration
    │   └── csrf.py          # Double-submit cookie CSRF
    └── utils/
        ├── security.py      # Argon2, JWT helpers
        ├── crypto.py        # AES-GCM capsule encrypt/decrypt
        ├── username_gen.py  # Unique username generator
        └── timezone.py      # IST / UTC converters
```

### Authentication Flow

```
POST /api/auth/login
  → rate_limit check (SlowAPI)
  → verify username + argon2 hash
  → create signed JWT (sub=user_id, role=role, exp=+7d)
  → Set-Cookie: session=<jwt>; HttpOnly; Secure; SameSite=Strict; Path=/
  → return { display_name, role }

Every protected request:
  → middleware reads cookie → decode JWT → attach user to request.state
  → route dependency checks role → 403 if mismatch

POST /api/auth/logout
  → Set-Cookie: session=; Max-Age=0 (clear cookie)
```

### Scheduling Architecture

APScheduler is configured with `MongoDBJobStore` so scheduled jobs survive restarts.

Two job types:
1. **letter_release_job(letter_id)** — fired at `scheduled_at`. Sets `status = released` and `released_at = utcnow()`. Idempotent (checks current status before writing).
2. **capsule_unlock_job** — a single job fires at 2028-01-01 00:00 IST (UTC equivalent). No-op — the backend enforces the gate on every API request by comparing `utcnow()` to `unlock_at`; the job simply sets a global flag for efficiency.

On startup, APScheduler rescans all jobs from MongoDB. Any letter still in `scheduled` status whose `scheduled_at` is in the past is immediately released (missed-job recovery).

Manual recovery: `POST /api/admin/letters/{letter_id}/release` allows the admin to force-release a letter regardless of time.

---

## 4. Database Schema

### Collection: `users`

```json
{
  "_id": ObjectId,
  "display_name": "string",
  "username": "string (unique, indexed)",
  "password_hash": "string (argon2id)",
  "role": "admin | recipient",
  "is_active": true,
  "must_change_password": false,
  "created_at": ISODate (UTC),
  "updated_at": ISODate (UTC)
}
```

Indexes: `username` (unique).

### Collection: `letters`

```json
{
  "_id": ObjectId,
  "recipient_id": ObjectId (ref users, indexed),
  "created_by": ObjectId (ref users),
  "title": "string",
  "content": "string (sanitized HTML)",
  "attachments": ["cloudinary_public_id"],
  "status": "draft | scheduled | released | cancelled",
  "created_at": ISODate,
  "updated_at": ISODate,
  "scheduled_at": ISODate (UTC, nullable),
  "released_at": ISODate (UTC, nullable),
  "version": 1
}
```

Indexes: `recipient_id`, `status`, `scheduled_at`.
Constraint: at most one document per `recipient_id` with status not in `["cancelled"]` enforced at service layer.

### Collection: `messages`

```json
{
  "_id": ObjectId,
  "conversation_id": "string (sorted user IDs joined)",
  "sender_id": ObjectId,
  "content": "string",
  "created_at": ISODate,
  "read_at": ISODate (nullable)
}
```

Indexes: `conversation_id` + `created_at` (compound).

### Collection: `reactions`

```json
{
  "_id": ObjectId,
  "letter_id": ObjectId,
  "user_id": ObjectId,
  "reaction": "❤️ | 🥺 | 😂",
  "created_at": ISODate,
  "updated_at": ISODate
}
```

Indexes: `letter_id` + `user_id` (unique compound).

### Collection: `reading_activity`

```json
{
  "_id": ObjectId,
  "letter_id": ObjectId,
  "user_id": ObjectId,
  "first_opened_at": ISODate,
  "last_opened_at": ISODate,
  "read_count": 1,
  "last_session_at": ISODate
}
```

Indexes: `letter_id` + `user_id` (unique compound).

### Collection: `time_capsules`

```json
{
  "_id": ObjectId,
  "user_id": ObjectId (unique index),
  "title": "string",
  "encrypted_content": "base64 string (AES-256-GCM ciphertext + nonce)",
  "attachment_urls": ["signed cloudinary URL"],
  "created_at": ISODate,
  "unlock_at": ISODate (2028-01-01T18:30:00Z — midnight IST),
  "status": "draft | sealed | opened",
  "opened_at": ISODate (nullable)
}
```

Indexes: `user_id` (unique).

---

## 5. API Contract

### Auth

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/login | — | Login, set session cookie |
| POST | /api/auth/logout | Any | Clear session cookie |
| GET | /api/auth/me | Any authed | Return display_name, role |
| POST | /api/auth/change-password | Any authed | Change own password |

### Admin — Users

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/admin/users | Admin | Create recipient |
| GET | /api/admin/users | Admin | List all recipients |
| GET | /api/admin/users/{id} | Admin | Get one recipient |
| PATCH | /api/admin/users/{id} | Admin | Edit display_name / username |
| POST | /api/admin/users/{id}/reset-password | Admin | Reset + set must_change_password |
| POST | /api/admin/users/{id}/deactivate | Admin | Toggle is_active |
| GET | /api/admin/users/export-csv | Admin | Download credentials CSV |

### Admin — Letters

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/admin/letters | Admin | Create draft |
| GET | /api/admin/letters | Admin | List all letters (filter by status) |
| GET | /api/admin/letters/{id} | Admin | Get one letter |
| PATCH | /api/admin/letters/{id} | Admin | Update draft/scheduled |
| DELETE | /api/admin/letters/{id} | Admin | Delete draft only |
| POST | /api/admin/letters/{id}/schedule | Admin | Schedule for release |
| POST | /api/admin/letters/{id}/cancel | Admin | Cancel scheduled |
| POST | /api/admin/letters/{id}/release | Admin | Manual release |
| GET | /api/admin/letters/{id}/stats | Admin | Reading stats + reaction |

### Recipient — Letters

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /api/recipient/letter | Recipient | Get own letter (content gated by release time) |
| GET | /api/recipient/letter/pdf | Recipient | Download PDF (released only) |
| POST | /api/recipient/letter/favourite | Recipient | Toggle favourite |
| POST | /api/recipient/letter/reaction | Recipient | Set / change reaction |
| POST | /api/recipient/letter/open | Recipient | Record open event |

### Messages

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /api/messages | Any authed | Get own conversation |
| POST | /api/messages | Any authed | Send message |
| PATCH | /api/messages/{id}/read | Any authed | Mark message as read |
| GET | /api/admin/conversations | Admin | List all conversations with unread counts |

### Time Capsule

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/capsule | Recipient | Create / save draft capsule |
| GET | /api/capsule/status | Recipient | Status + metadata (no content) |
| POST | /api/capsule/seal | Recipient | Seal capsule (encrypt + lock) |
| GET | /api/capsule | Recipient | Read capsule (only after unlock_at) |
| POST | /api/capsule/open | Recipient | Record first open |

### Utility

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /api/health | — | Health check |
| POST | /api/admin/upload | Admin | Get signed Cloudinary upload token |
| POST | /api/capsule/upload | Recipient | Get signed Cloudinary upload token (capsule) |

---

## 6. Security Architecture

| Control | Implementation |
|---------|---------------|
| Password hashing | argon2-cffi (argon2id, t=2, m=65536, p=2) |
| Session token | JWT (HS256), secret from env, 7-day absolute expiry |
| Cookie flags | HttpOnly, Secure, SameSite=Strict |
| CSRF protection | Double-submit cookie (csrftoken cookie + X-CSRF-Token header) for state-changing requests |
| Rate limiting | SlowAPI: 10 login attempts / 15 min / IP |
| CORS | Origins whitelist from env (frontend URL only) |
| Input validation | Pydantic v2 strict models on all request bodies |
| HTML sanitization | bleach (allowlist: p, br, strong, em, h2, h3, ul, ol, li) |
| File validation | python-magic checks actual file header; extension + MIME whitelist |
| IDOR protection | Every data fetch verifies authenticated user owns the resource |
| Capsule privacy | AES-256-GCM; admin route excluded from decrypt path at service layer |
| Secrets | All in .env; never in source code or logs |
| Error responses | Generic messages to client; details logged server-side only |

---

## 7. Design System

### Colour Tokens

```css
--paper-cream:   #F3E9DD;
--vintage-rose:  #8D555B;
--soft-beige:    #D9BFAE;
--sage-green:    #465747;
--dark-brown:    #583D3C;
--ink:           #2C1810;   /* body text — high contrast on cream */
--white-card:    #FFFDF9;
```

### Typography

```
Playfair Display  — headings, letter titles (serif)
Caveat            — letter body, signature (handwriting)
DM Sans           — UI chrome, navigation, dashboard (sans-serif)
```

Loaded from Google Fonts via `@import` in `index.css`.

### Key Visual Components

- `EnvelopeIllustration` — SVG wax-sealed envelope, animates open on letter reveal.
- `ScrapbookCard` — cream card with soft shadow, slight rotation, torn-paper bottom edge.
- `PolaroidFrame` — white frame with shadow, slight tilt, caption area.
- `WashiTape` — decorative horizontal divider, translucent coloured strip.
- `CountdownTimer` — large serif digits showing days / hours / minutes / seconds.
- `PageTexture` — subtle noise overlay applied to main backgrounds.
- `HeartSticker`, `StarSticker` — small SVG decorations positioned absolutely.

### Animation Guidelines

- Envelope opening: Framer Motion `AnimatePresence`, max 800 ms, ease-out.
- Page transitions: fade + slight upward translate, 300 ms.
- Card hover: scale(1.02), shadow deepen, 150 ms.
- Countdown digits: subtle flip on change, 200 ms.
- Loading states: soft pulsing skeleton in `--soft-beige`.
- No looping animations except the landing-page floating envelope (slow, 3 s, low amplitude).

---

## 8. Deployment Configuration

### Frontend (Vercel)

- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_BASE_URL=https://your-render-service.onrender.com`
- `vercel.json` rewrites all non-asset paths to `index.html` for SPA routing.

### Backend (Render)

- Runtime: Python 3.11
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Environment variables: `MONGODB_URI`, `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `CLOUDINARY_URL`, `FRONTEND_URL`, `ENVIRONMENT=production`
- Health-check path: `/api/health`

### MongoDB Atlas

- Free M0 cluster (sufficient for this scale).
- IP allow-list: Render outbound IPs (or allow all and rely on auth).
- Database user: least-privilege read/write on the application database only.
