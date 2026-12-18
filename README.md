# Arifget Marketplace Demo

A freelancer marketplace demo inspired by Arifget. Clients can browse service categories, search for Ethiopian freelancers, view their profiles and save or review them. Freelancers can manage their own profile, and admins can moderate the catalogue.

**Live preview:** https://arifget-assessment.vercel.app · API health: https://arifget-api.onrender.com/api/v1/health

| Demo account | Email | Password |
| --- | --- | --- |
| Client | `client@demo.example.com` | `Demo@12345` |
| Freelancer | `freelancer@demo.example.com` | `Demo@12345` |
| Admin | `admin@demo.example.com` | `Demo@12345` |

The login page has a button for each account, so you don't need to type them.

> The API runs on Render's free plan, which sleeps after 15 minutes idle. The first request after a pause can take 30–50 seconds. The app shows a "waking up the server" notice while it waits.

## What's in it

- **Homepage:** a welcome hero with search and live marketplace numbers, top-rated freelancers, recent client reviews, category cards with real insights (freelancers, average rating, starting rate, top skills) , how it works and an FAQ.
- **Freelancer listing:** full-text search with a category filter and sorting by relevance, rating or price. Filters live in the URL, so any search can be shared or bookmarked. Results are paginated.
- **Freelancer profile:** bio, skills, services with prices, reviews, and a contact dialog.
- **Accounts:** register as a client or a freelancer, log in, and stay logged in across reloads.
- **Clients** can save freelancers and leave one review per freelancer.
- **Freelancers** can edit their profile, skills and services from a dashboard.
- **Admins** can create, rename and delete categories, hide or restore freelancers, and remove reviews.
- **Responsive** layout from 360 px phones to desktop, keyboard-accessible dialogs and visible focus states.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, Redux Toolkit (session and UI state), TanStack Query (server state), React Router 7, React Hook Form + Zod |
| Backend | Node.js 22, Express 5, TypeScript, Knex, Zod, Pino, Argon2id, JSON Web Tokens |
| Database | PostgreSQL 16 with weighted full-text search (tsvector + GIN index) |
| Tests | Jest + Supertest against a real Postgres (server); Vitest + Testing Library (client) |
| Delivery | Docker / Docker Compose, GitHub Actions CI, Vercel (client), Render (API + Postgres) |

## Architecture

```
client/  (Vercel)                         server/  (Render)
pages  ─► hooks (TanStack Query) ─► services (axios)  ──/api/v1──►  routes ─► middleware ─► controllers ─► services ─► repositories ─► Postgres
            store (Redux: auth, ui)                                          (auth, RBAC, validation, rate limits)
```

**Server (`server/src`)**

| Folder | Responsibility |
| --- | --- |
| `routes/` | URL → middleware chain → controller. Nothing else. |
| `middleware/` | Authentication, permission checks, Zod validation, rate limits, origin check, cache headers, errors. |
| `controllers/` | Translate HTTP to service calls and back. No SQL, no business rules. |
| `services/` | Business rules: ownership, hidden profiles, review rules, token rotation. |
| `repositories/` | All SQL, written with Knex. Return plain DTOs. |
| `auth/` | Password hashing, token helpers, the role → permission map. |
| `validators/` | Zod schemas for every request body and query. |
| `db/` | Migrations, seed data and the migration runner. |
| `container.ts` | Wires repositories into services (simple dependency injection, easy to test). |

**Client (`client/src`)**

| Folder | Responsibility |
| --- | --- |
| `pages/` | One lazy-loaded component per route. |
| `components/` | `ui/` primitives, then feature folders (`freelancer/`, `category/`, `dashboard/`, `admin/` …). |
| `hooks/` | TanStack Query hooks: caching, prefetching and optimistic updates. |
| `services/` | Typed API calls and the axios client with refresh-on-401. |
| `store/` | Redux slices for the session and UI (toasts). Server data never goes into Redux. |
| `auth/` | Route guards, the permission map mirror, session restore. |
| `validators/`, `utils/`, `types/` | Form schemas, helpers, shared types. |

## Roles and permissions

Access rules live in one place, [server/src/auth/permissions.ts](server/src/auth/permissions.ts). The client mirrors the map to decide what to show, and a test fails if the two copies differ. The server always enforces the rules on its own.

| Capability | Guest | Client | Freelancer | Admin |
| --- | :-: | :-: | :-: | :-: |
| Browse, search, view profiles | ✓ | ✓ | ✓ | ✓ |
| Save freelancers | | ✓ | | |
| Write reviews | | ✓ | | |
| Edit own profile, skills and services | | | ✓ | |
| Manage categories | | | | ✓ |
| Hide or restore freelancers | | | | ✓ |
| Delete reviews | | | | ✓ |

An integration test runs every protected endpoint against every role (68 cases).

## Security

- Passwords are hashed with **Argon2id**. Login takes the same time for unknown emails, so attackers can't tell which emails exist.
- **Short-lived access tokens** (15 min) are kept in memory only, never in localStorage.
- **Refresh tokens** sit in an `httpOnly`, `Secure`, `SameSite=Strict` cookie scoped to `/api/v1/auth`. Only their SHA-256 hash is stored. They rotate on every use; replaying an old one revokes the whole session family.
- **CSRF:** the refresh and logout endpoints check the `Origin` header against an allowlist.
- **Rate limits:** a global limit per IP, a stricter login/register limit per IP + email, and a write limit per user.
- **Input** is validated with Zod at every boundary. Bodies are capped at 10 KB, and SQL is always parameterised.
- **Headers:** Helmet on the API, plus a strict Content-Security-Policy and related headers on the client (`vercel.json` and `client/security-headers.conf`).
- **No ID leaks:** another user's resources and hidden profiles return 404, not 403.
- **Logs** redact passwords, tokens and cookies. Production error responses never include stack traces.
- **No secrets in the repository.** Production's `JWT_SECRET` and database URL are generated by Render. In development, tests and local Docker, the server makes a random JWT secret for each run. Production refuses to start without one. The only credentials in the code are the public demo password and the throwaway local Postgres password; both are listed in [.gitguardian.yaml](.gitguardian.yaml).
- **Containers** run as a non-root user. CI runs `npm audit` on both apps.

## Performance

- Search uses a weighted Postgres `tsvector` (name and title > skills > bio), kept current by triggers and backed by a GIN index. Ratings come from a single lateral join, which avoids an N+1 query per freelancer.
- Public GET responses send `Cache-Control` headers. Responses vary for signed-in viewers so private data is never cached publicly. The API is gzip-compressed.
- Each route is a separate code-split bundle. Hashed assets are cached for a year.
- TanStack Query caches results, keeps the previous page visible while the next one loads, and prefetches a profile when you hover its card.
- Search input is debounced. Saving a freelancer updates the UI immediately and rolls back if the request fails.

## Run it locally

### Option 1: Docker (everything in one command)

```bash
docker compose up --build
```

Open http://localhost:8080. The server runs migrations and seeds the demo data on start-up. If port 8080 is taken, run `CLIENT_PORT=8081 docker compose up --build` instead.

### Option 2: Development mode (hot reload)

Requirements: Node.js 22+ and Docker (only for Postgres).

```bash
docker compose up -d postgres         # Postgres on localhost:5433 (creates arifget and arifget_test)

cd server
cp .env.example .env
npm ci
npm run db:migrate && npm run db:seed
npm run dev                           # API on http://localhost:4000

cd ../client                          # in a second terminal
npm ci
npm run dev                           # app on http://localhost:5173 (proxies /api to :4000)
```

## Tests and checks

```bash
cd server && npm run lint && npm run typecheck && npm test    # 212 tests: unit + integration on arifget_test
cd client && npm run lint && npm run typecheck && npm test    # 101 component and page tests
```

GitHub Actions runs the same checks, plus production builds and `npm audit`, on every push and pull request ([.github/workflows/ci.yml](.github/workflows/ci.yml)).

## Deploy

The client and API are served from the **same origin**: Vercel forwards `/api/*` to Render. Because of that, the refresh cookie can stay `SameSite=Strict` and the browser never makes a cross-site request.

1. **Render (API + database):** New → Blueprint → choose this repository. [render.yaml](render.yaml) creates the Docker web service `arifget-api` and the Postgres database `arifget-db`, and generates `JWT_SECRET`. The container migrates and seeds on start.
2. **Point the client at the API:** if your Render URL differs from `https://arifget-api.onrender.com`, update the `/api` rewrite in [client/vercel.json](client/vercel.json).
3. **Vercel (client):** Add New → Project → import this repository and set **Root Directory** to `client`. The Vite preset is detected automatically.
4. **Allow the client's origin:** in Render, set `CORS_ORIGINS` to your Vercel URL (for example `https://arifget-demo.vercel.app`) and redeploy.
5. **Check it works:** open `<vercel-url>/api/v1/health`, which should return `{"data":{"status":"ok","db":"up"}}`. Then log in with a demo account.

## Limitations

- Free hosting: the API sleeps when idle (slow first request), and Render's free Postgres expires after 30 days.
- There's no email verification, password reset or real messaging. The contact dialog explains that messaging is out of scope for the demo.
- Profile pictures are image URLs; there are no file uploads.
- All names, photos and reviews are sample data.
