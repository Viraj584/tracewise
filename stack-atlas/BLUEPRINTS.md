# Stack Atlas Blueprints: Starter Layouts, Commands & Scaling Paths

This guide turns the architecture recipes in [CATALOG.md](CATALOG.md) into concrete, copy-paste-ready engineering blueprints across the six core build targets.

Every blueprint answers four practical questions:
1. **Where do the files live?** — a clean, idiomatic starter folder tree.
2. **How do I bootstrap it in five minutes?** — copyable CLI commands.
3. **Where does one write actually go?** — an ASCII *"Follow One Write"* lifecycle trace showing ownership, validation, and durability boundaries.
4. **How does it evolve without a rewrite?** — a 3-stage scaling table (*Stage 1: Solo MVP → Stage 2: Startup → Stage 3: High-Throughput Production*).

When you want runnable, zero-cost local code instead of a blueprint, jump to the seven labs in [README.md](README.md).

---

## Table of contents

1. [Static & Content Websites](#1-static--content-websites) (`W01`, `W02`)
2. [Full-Stack Web Apps](#2-full-stack-web-apps) (`A01`, `A02`, `A03`)
3. [Android & Cross-Platform Mobile](#3-android--cross-platform-mobile) (`M01`, `M03`, `M04`)
4. [Backend Servers & APIs](#4-backend-servers--apis) (`B01`, `B03`, `B04`, `B02`)
5. [Databases & Data Layers](#5-databases--data-layers) (`D01`, `D02`, `D03`)
6. [Production Servers & Deployment](#6-production-servers--deployment) (`I01`, `I04`, `I02`)

---

## 1. Static & Content Websites

**Stacks covered:** Astro + MDX + Tailwind (`W02`), Plain Static HTML/CSS/JS (`W01`).
**Runnable lab:** [`site/`](site/README.md).

### Starter folder trees

#### Astro + MDX + Tailwind (`W02`)
```text
my-docs-site/
├── astro.config.mjs          # Output: 'static', MDX & sitemap integrations
├── package.json
├── public/
│   ├── favicon.svg
│   └── robots.txt
└── src/
    ├── content.config.ts     # Zod-validated content collection schemas
    ├── content/
    │   └── guides/
    │       └── getting-started.mdx
    ├── layouts/
    │   └── BaseLayout.astro  # HTML shell, meta tags, global CSS
    ├── components/
    │   ├── Header.astro      # Zero client JS
    │   └── SearchIsland.tsx  # Opt-in interactive island (client:idle)
    ├── pages/
    │   ├── index.astro
    │   └── guides/[slug].astro
    └── styles/
        └── global.css        # @import "tailwindcss";
```

#### Plain Static HTML (`W01`)
```text
my-static-site/
├── index.html                # Semantic HTML, no build step
├── about.html
├── styles/
│   └── main.css
├── scripts/
│   └── app.js                # Progressive enhancement + localStorage only
└── assets/
    └── hero.webp
```

### Bootstrap CLI commands

```bash
# Astro + MDX + Tailwind (W02)
npm create astro@latest my-docs-site -- --template basics --typescript strict
cd my-docs-site
npx astro add mdx tailwind sitemap
npm run dev
npm run build                 # Emits immutable files to dist/

# Plain Static HTML (W01) — zero build tools required
mkdir -p my-static-site/{styles,scripts,assets}
cd my-static-site
python3 -m http.server 8080 --bind 127.0.0.1
```

### Follow One Write (publishing a guide or saving a browser bookmark)

```text
  [Author publishes content — build-time write]
  Author edits src/content/guides/sql.mdx -> git push origin main
        │
        ▼
  CI / Pages Build (astro build)
    • Validates frontmatter against Zod schema (fails fast on bad metadata)
    • Compiles MDX -> plain HTML + hashed CSS/JS assets in dist/
        │
        ▼
  Global CDN Edge Cache (Cloudflare Pages / Netlify / S3 + CloudFront)
    • Immutable cache headers on /_astro/*; atomic cutover of HTML routes
        │
        ▼
  Visitor Browser -> GET /guides/sql -> 200 OK (same bytes for every visitor)

  [Visitor saves a bookmark — client-only write]
  Click "Bookmark" -> JS writes localStorage['bookmarks.v1']
    • Scoped strictly to browser origin (scheme + host + port)
    • Server never sees the write; clearing site data erases it
```

### 3-stage scaling evolution

| Dimension | Stage 1: Solo MVP | Stage 2: Startup | Stage 3: High-Throughput Production |
|---|---|---|---|
| **Authoring** | Markdown/MDX files committed directly in Git | Git PR previews + headless CMS (Sanity / Keystatic / Decap) with webhook rebuilds | Multi-locale CMS with editorial workflows, scheduled publishing, and incremental rebuilds |
| **Hosting & CDN** | Cloudflare Pages or GitHub Pages (free tier) | Custom domain, edge redirects, build cache, preview URLs per PR | Multi-region CDN + WAF, edge image transforms, stale-while-revalidate caching |
| **Dynamic needs** | Browser `localStorage` or third-party form endpoint | Tiny edge functions for contact forms, newsletter signup, or search index (Pagefind) | Dedicated API/search service (`B04` / `D05`) behind the same domain via edge routing |
| **Observability** | Lighthouse + broken-link check in CI | Privacy-friendly web analytics + synthetic uptime pings | Real-user Core Web Vitals telemetry, CDN cache-hit-ratio alerts, automated visual regression |

---

## 2. Full-Stack Web Apps

**Stacks covered:** Next.js App Router + Drizzle + Postgres (`A01`), React (Vite) + Hono + Postgres (`A02`), Django + HTMX + Postgres (`A03`).
**Runnable lab:** [`web-app/`](web-app/README.md).

### Starter folder trees

#### Next.js App Router + Drizzle + PostgreSQL (`A01`)
```text
my-next-app/
├── drizzle.config.ts
├── next.config.ts
├── .env.example
├── drizzle/                  # Generated SQL migrations (committed to Git)
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx          # Server Component reads DB directly
    │   ├── notes/
    │   │   ├── page.tsx
    │   │   └── actions.ts    # Server Actions ('use server') validate + mutate
    │   └── api/
    │       └── health/route.ts
    ├── components/
    │   └── NoteForm.tsx      # Client Component ('use client')
    ├── db/
    │   ├── index.ts          # Drizzle + pg pool singleton
    │   └── schema.ts         # Tables, foreign keys, indexes
    └── lib/
        ├── auth.ts           # Better Auth / session verification
        └── validation.ts     # Shared Zod schemas
```

#### React (Vite) + Hono + PostgreSQL (`A02`)
```text
my-fullstack-monorepo/
├── package.json              # npm/pnpm workspaces
├── packages/
│   └── shared/
│       └── src/contracts.ts  # Shared Zod request/response types
├── apps/
│   ├── web/                  # React + Vite SPA
│   │   ├── vite.config.ts    # Dev proxy /api -> http://127.0.0.1:3000
│   │   └── src/
│   │       ├── main.tsx
│   │       ├── lib/api.ts    # Typed fetch wrapper (cookies/Bearer)
│   │       └── features/notes/
│   └── api/                  # Hono HTTP server (holds DB credentials)
│       └── src/
│           ├── index.ts
│           ├── routes/notes.ts
│           └── db/
│               ├── client.ts
│               └── schema.ts
└── docker-compose.yml        # Local Postgres for dev
```

#### Django + HTMX + PostgreSQL (`A03`)
```text
my-django-app/
├── manage.py
├── pyproject.toml
├── config/
│   ├── settings.py           # Reads DATABASE_URL, SECRET_KEY from env
│   ├── urls.py
│   └── wsgi.py
├── apps/
│   └── notes/
│       ├── models.py         # ORM tables + DB constraints
│       ├── migrations/       # Versioned Django migrations
│       ├── forms.py          # Server-side validation
│       ├── views.py          # Full-page & HTMX partial views
│       ├── urls.py
│       ├── admin.py
│       └── tests.py
├── templates/
│   ├── base.html             # Loads HTMX + CSRF header wiring
│   └── notes/
│       ├── list.html
│       └── _note_row.html    # Partial HTML fragment swapped by HTMX
└── static/
```

### Bootstrap CLI commands

```bash
# 1) Next.js App Router + Drizzle + Postgres (A01)
npx create-next-app@latest my-next-app --ts --tailwind --eslint --app --src-dir
cd my-next-app
npm install drizzle-orm pg zod better-auth
npm install -D drizzle-kit @types/pg
npx drizzle-kit generate && npx drizzle-kit migrate

# 2) React (Vite) + Hono + Postgres (A02)
npm create vite@latest web -- --template react-ts
npm create hono@latest api -- --template nodejs
cd api && npm install zod @hono/zod-validator drizzle-orm pg && npm install -D drizzle-kit @types/pg

# 3) Django + HTMX + Postgres (A03)
python3 -m venv .venv && source .venv/bin/activate
pip install django psycopg[binary] django-htmx gunicorn
django-admin startproject config .
python manage.py startapp notes
python manage.py migrate && python manage.py runserver 127.0.0.1:8000
```

### Follow One Write (authenticated user creates a note)

```text
  Browser (Next.js Form / React fetch / HTMX hx-post)
        │  HTTPS POST /notes (JSON or form-encoded + HttpOnly session cookie + CSRF)
        ▼
  Reverse Proxy / Edge (TLS termination, body-size cap, rate limit)
        │
        ▼
  App Server Process (Next.js Server Action / Hono Route / Django View)
    1. Verify session & authorization (derive user_id from server session, NEVER client body)
    2. Validate payload (Zod / Django Form) -> reject invalid input with 400/422
    3. Execute parameterized INSERT ... RETURNING inside a transaction
        │  Private network TCP (connection pool; app holds PGPASSWORD)
        ▼
  PostgreSQL Primary
    • Checks NOT NULL, FK, UNIQUE constraints
    • Appends WAL record and fsyncs commit -> returns canonical row + id
        │
        ▼
  App Server Response
    • Next.js: revalidatePath('/notes') + return updated state
    • Hono SPA: 201 Created + Location + JSON -> TanStack Query updates cache
    • Django+HTMX: 200 OK with rendered _note_row.html -> HTMX swaps DOM fragment
```

### 3-stage scaling evolution

| Dimension | Stage 1: Solo MVP | Stage 2: Startup | Stage 3: High-Throughput Production |
|---|---|---|---|
| **App compute** | 1 server process (VPS or PaaS) running Next.js / Hono / Gunicorn | 2–4 stateless replicas behind a load balancer; zero-downtime rolling deploys | Auto-scaled regional containers, CDN caching for public reads, isolated API & web deploys |
| **Database** | Single PostgreSQL instance + automated nightly `pg_dump` | Managed Postgres with automated PITR backups + PgBouncer connection pooling | Primary + read replicas for heavy reads, partitioning on hot tables, zero-downtime migrations |
| **Background work** | Synchronous inside request (if < 500 ms) | Redis + worker queue (BullMQ / Celery) for email, PDFs, webhooks | Dedicated worker autoscaling pools, transactional outbox table, dead-letter queues & retries |
| **Caching & Auth** | DB-backed sessions; no separate cache needed | Redis for rate limiting, hot query caches, and pub/sub | Edge cache + Redis cluster, RBAC/SSO/OIDC, audit log table, OpenTelemetry tracing |

---

## 3. Android & Cross-Platform Mobile

**Stacks covered:** Kotlin + Jetpack Compose + Room + Hilt (`M01`/`M02`), Flutter + Riverpod + Drift (`M04`), React Native + Expo (`M03`).
**Runnable lab:** [`android/`](android/README.md).

### Starter folder trees

#### Kotlin + Jetpack Compose + Room + Hilt (`M01` / `M02`)
```text
android-app/
├── settings.gradle.kts
├── build.gradle.kts
└── app/
    ├── build.gradle.kts      # Compose, Room, Hilt, Ktor, WorkManager deps
    └── src/main/
        ├── AndroidManifest.xml
        └── java/com/example/notebook/
            ├── NotebookApp.kt          # @HiltAndroidApp
            ├── MainActivity.kt         # Single Activity hosting NavHost
            ├── di/
            │   └── AppModule.kt        # Provides Room DB, DAOs, Ktor HttpClient
            ├── data/
            │   ├── local/
            │   │   ├── AppDatabase.kt  # @Database(entities = [NoteEntity::class])
            │   │   ├── NoteEntity.kt   # Includes syncState + clientOpId for offline sync
            │   │   └── NoteDao.kt      # Flow<List<NoteEntity>> reactive queries
            │   ├── remote/
            │   │   └── NotesApi.kt     # Ktor HTTP client (holds user token, NEVER DB creds)
            │   ├── sync/
            │   │   └── SyncWorker.kt   # WorkManager periodic/connected upload worker
            │   └── NoteRepository.kt   # Offline-first source of truth
            └── ui/
                └── notes/
                    ├── NotesScreen.kt  # Stateless @Composable UI
                    └── NotesViewModel.kt # @HiltViewModel exposing StateFlow<UiState>
```

#### Flutter + Riverpod + Drift (`M04`)
```text
flutter-app/
├── pubspec.yaml              # flutter_riverpod, drift, drift_flutter, dio, go_router
└── lib/
    ├── main.dart             # ProviderScope root
    ├── app/router.dart
    ├── data/
    │   ├── local/
    │   │   ├── app_database.dart   # Drift @DriftDatabase + tables + schemaVersion
    │   │   └── app_database.g.dart # Generated via build_runner
    │   ├── remote/
    │   │   └── api_client.dart     # Dio client with auth interceptor
    │   └── note_repository.dart
    └── features/
        └── notes/
            ├── notes_controller.dart # AsyncNotifier / StreamProvider
            └── notes_screen.dart
```

#### React Native + Expo (`M03`)
```text
expo-app/
├── app.json                  # Bundle ID, permissions, plugins
├── package.json              # expo, expo-router, @tanstack/react-query, expo-sqlite
└── src/
    ├── app/                  # File-based routes (Expo Router)
    │   ├── _layout.tsx       # QueryClientProvider + auth gate
    │   └── (tabs)/
    │       └── notes.tsx
    ├── lib/
    │   ├── api.ts            # Fetch client + SecureStore token refresh
    │   └── db.ts             # Local expo-sqlite cache/queue when offline
    └── features/
        └── notes/
            ├── useNotes.ts   # TanStack Query + optimistic mutation hooks
            └── NoteCard.tsx
```

### Bootstrap CLI commands

```bash
# 1) Kotlin + Jetpack Compose + Room + Hilt (M01)
# Create project in Android Studio ("Empty Activity" Compose template), or check Gradle:
./gradlew :app:assembleDebug
./gradlew :app:testDebugUnitTest
./gradlew :app:connectedDebugAndroidTest

# 2) Flutter + Riverpod + Drift (M04)
flutter create --org com.example flutter_notebook
cd flutter_notebook
flutter pub add flutter_riverpod drift drift_flutter dio go_router
flutter pub add --dev drift_dev build_runner
dart run build_runner build --delete-conflicting-outputs
flutter run

# 3) React Native + Expo (M03)
npx create-expo-app@latest expo-notebook --template tabs
cd expo-notebook
npx expo install expo-sqlite expo-secure-store @tanstack/react-query
npx expo start
```

### Follow One Write (offline-first phone note with background sync)

```text
  User taps "Save" in Compose / Flutter / Expo UI
        │
        ▼
  ViewModel / Riverpod Notifier / Mutation Hook
    • Generates UUID client_op_id on device
    • Calls NoteRepository.save(draft)
        │
        ▼
  On-Device SQLite (Room / Drift / expo-sqlite)  ◄── Local durability FIRST (works on airplane!)
    • INSERT into notes (local_id, title, body, sync_status = 'PENDING', client_op_id)
    • Reactive query (Flow / Stream) immediately updates UI (< 10 ms)
        │
        ▼  (When network is available — WorkManager / background sync / online mutation)
  HTTP Client (Ktor / Dio / fetch)
    • Sends HTTPS POST /api/notes + Authorization: Bearer <user_token>
    • Includes Idempotency-Key: <client_op_id> (retries never create duplicates!)
    • NEVER holds Postgres credentials or connects to port 5432
        │
        ▼
  Backend HTTP API -> PostgreSQL
    • Validates user token, deduplicates on client_op_id, commits canonical server_id
    • Returns 200/201 { server_id, updated_at, version }
        │
        ▼
  On-Device SQLite
    • Marks row sync_status = 'SYNCED', stores server_id & server version
```

### 3-stage scaling evolution

| Dimension | Stage 1: Solo MVP | Stage 2: Startup | Stage 3: High-Throughput Production |
|---|---|---|---|
| **Storage & Sync** | Local-only SQLite (Room/Drift) or online-only REST + TanStack Query | Offline queue with idempotent writes (`client_op_id`) + delta pull (`?since=cursor`) | Versioned conflict resolution (LWW or CRDT/OT), incremental sync engine, encrypted local DB |
| **Auth & Security** | Platform Keystore / SecureStore for OAuth/JWT tokens | Short-lived access tokens + refresh rotation, biometric lock, certificate pinning | App attestation (Play Integrity / DeviceCheck), zero-trust API gateway, remote wipe |
| **Releases & QA** | Manual APK/TestFlight + unit tests on repository/SQL | GitHub Actions / Fastlane / EAS Build, staged Play/App Store rollouts (5% → 100%) | Automated device-farm UI tests, feature flags, server-driven kill switches, crash-free gates |
| **Observability** | Crashlytics / Sentry crash reporting | Breadcrumbs, ANR & cold-start latency tracking, network error rate dashboards | Release-health SLOs, per-screen frame-drop telemetry, structured client-to-API trace IDs |

---

## 4. Backend Servers & APIs

**Stacks covered:** Go Chi + `sqlc` (`B01`), FastAPI + SQLAlchemy (`B03`), Node / Hono + Drizzle (`B04`), Rust + Axum + SQLx (`B02`).
**Runnable labs:** [`api/`](api/README.md) (Python stdlib), [`node-api/`](node-api/README.md) (Node ESM).

### Starter folder trees

#### Go `net/http` + Chi + `sqlc` + PostgreSQL (`B01`)
```text
go-api/
├── go.mod
├── sqlc.yaml                 # Generates type-safe Go from raw SQL files
├── cmd/api/main.go           # Config load, pgxpool init, graceful SIGTERM shutdown
├── db/
│   ├── migrations/           # 0001_init.sql (goose or golang-migrate)
│   └── queries/notes.sql     # -- name: CreateNote :one
└── internal/
    ├── db/                   # Generated by sqlc (never hand-edited)
    ├── httpapi/
    │   ├── router.go         # Chi middleware: RequestID, RealIP, Timeout, Recoverer
    │   └── notes_handler.go  # Decode JSON, validate, call store, write JSON
    └── domain/note.go
```

#### FastAPI + Pydantic + SQLAlchemy + PostgreSQL (`B03`)
```text
fastapi-service/
├── pyproject.toml
├── alembic.ini
├── alembic/versions/         # SQLAlchemy migrations
├── app/
│   ├── main.py               # FastAPI app, lifespan hook, /health & /ready
│   ├── config.py             # pydantic-settings (DATABASE_URL, etc.)
│   ├── db.py                 # Async engine & session dependency
│   ├── models/note.py        # SQLAlchemy 2.0 mapped classes
│   ├── schemas/note.py       # Pydantic v2 request/response DTOs
│   └── routers/notes.py      # Route handlers + dependency injection
└── tests/
    └── test_notes.py         # pytest + httpx.AsyncClient
```

#### Node.js + Hono + Zod + Drizzle + PostgreSQL (`B04`)
```text
hono-api/
├── package.json
├── tsconfig.json
├── drizzle.config.ts
├── drizzle/                  # Generated SQL migrations
└── src/
    ├── index.ts              # @hono/node-server + SIGTERM graceful close
    ├── app.ts                # Hono instance, security/logging middleware, error handler
    ├── db/
    │   ├── index.ts          # pg Pool + drizzle(pool)
    │   └── schema.ts
    ├── routes/
    │   ├── health.ts         # GET /health, GET /ready
    │   └── notes.ts          # zValidator('json', ...) + Drizzle queries
    └── app.test.ts           # node:test or vitest using app.request()
```

#### Rust + Axum + SQLx + Tokio + PostgreSQL (`B02`)
```text
axum-api/
├── Cargo.toml                # axum, tokio, sqlx (postgres, runtime-tokio), tower-http, serde
├── migrations/               # 20260101000000_create_notes.sql
└── src/
    ├── main.rs               # Tokio runtime, PgPoolOptions, tracing, graceful shutdown
    ├── state.rs              # Cloneable AppState { db: PgPool }
    ├── error.rs              # AppError implementing IntoResponse
    └── routes/
        ├── mod.rs            # Router::new().route(...).layer(TraceLayer)
        └── notes.rs          # State(pool), Json<CreateNote> -> Result<Json<Note>, AppError>
```

### Bootstrap CLI commands

```bash
# 1) Go Chi + sqlc (B01)
mkdir go-api && cd go-api && go mod init example.com/go-api
go get github.com/go-chi/chi/v5 github.com/jackc/pgx/v5
sqlc generate && go test ./... && go run ./cmd/api

# 2) FastAPI + SQLAlchemy (B03)
python3 -m venv .venv && source .venv/bin/activate
pip install fastapi "uvicorn[standard]" sqlalchemy "psycopg[binary]" alembic pydantic-settings pytest httpx
alembic init alembic
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

# 3) Node + Hono + Zod + Drizzle (B04)
npm create hono@latest hono-api -- --template nodejs
cd hono-api
npm install zod @hono/zod-validator drizzle-orm pg
npm install -D drizzle-kit @types/pg tsx
npm run dev

# 4) Rust + Axum + SQLx (B02)
cargo new axum-api && cd axum-api
cargo add axum tokio -F tokio/full
cargo add sqlx -F sqlx/runtime-tokio,sqlx/postgres,sqlx/uuid,sqlx/chrono
cargo add serde -F serde/derive
cargo add tower-http -F tower-http/trace,tower-http/limit
cargo run
```

### Follow One Write (`POST /v1/notes` through a backend API)

```text
  API Client (Web SPA / Mobile App / Partner Service)
        │  HTTPS POST /v1/notes
        │  Headers: Authorization: Bearer <token>, Content-Type: application/json, Idempotency-Key
        ▼
  Reverse Proxy (Caddy / Nginx) -> TLS termination, max body size, X-Request-ID
        │
        ▼
  Middleware Pipeline (Chi / FastAPI / Hono / Tower)
    1. Attach request_id & structured access log
    2. Enforce body-size cap (413) & Content-Type (415)
    3. Verify token & rate limit (401 / 429)
        │
        ▼
  Route Handler & Validator (Zod / Pydantic / Serde / Go struct)
    • Reject unknown or out-of-range fields with 400/422 before touching DB
    • Never trust user_id or timestamps supplied by the client
        │
        ▼
  Data Layer (sqlc / SQLAlchemy / Drizzle / SQLx)
    • Parameterized SQL (zero string interpolation) inside a DB transaction
    • Checks idempotency key or unique constraint -> commits to PostgreSQL
        │
        ▼
  HTTP Response -> 201 Created, Location: /v1/notes/<id>, Cache-Control: no-store
    • Emits structured JSON log { request_id, route, status, latency_ms }
```

### 3-stage scaling evolution

| Dimension | Stage 1: Solo MVP | Stage 2: Startup | Stage 3: High-Throughput Production |
|---|---|---|---|
| **Architecture** | Single modular monolith binary/process + PostgreSQL | Stateless API fleet (2–6 instances) + async job worker process | Domain-bounded services only where scaling/team ownership demands it; API gateway + gRPC/HTTP |
| **Data & Perf** | Indexed SQL queries + default connection pool (10–20 conns) | PgBouncer transaction pooling, Redis cache for hot reads, keyset pagination | Read replicas, query-budget CI checks, backpressure & circuit breakers, load shedding |
| **Reliability** | `/health` + `/ready`, graceful `SIGTERM` drain, unit + HTTP tests | OpenAPI contract tests, idempotency keys on all mutations, automated DB migrations in CI | Canary deploys, chaos/failover drills, multi-AZ stateless pools, strict p99 latency SLOs |
| **Observability** | Structured JSON logs to stdout/journald | Centralized logs + Prometheus metrics (RED: Rate, Errors, Duration) | Full OpenTelemetry distributed traces (API → DB → Queue) + automated anomaly paging |

---

## 5. Databases & Data Layers

**Stacks covered:** PostgreSQL + Redis + PgBouncer (`D01`), SQLite WAL + Litestream (`D02`), DuckDB + Parquet (`D03`).
**Runnable lab:** [`data/`](data/README.md).

### Starter folder trees

#### PostgreSQL + PgBouncer + Redis (`D01`)
```text
data-platform-pg/
├── docker-compose.yml        # postgres:16-alpine, pgbouncer, redis:7-alpine
├── pgbouncer/
│   └── pgbouncer.ini         # pool_mode = transaction, max_client_conn, default_pool_size
├── migrations/
│   ├── 0001_init.sql         # Tables, PKs, FKs, CHECK constraints
│   └── 0002_indexes.sql      # CONCURRENTLY indexes for production safety
├── scripts/
│   ├── backup-postgres.sh    # Logical pg_dump + gzip -t + sha256sum (see Lab 7)
│   └── restore-drill.sh      # Automated restore into scratch DB + row-count check
└── queries/
    └── explain-hot-paths.sql # EXPLAIN (ANALYZE, BUFFERS) checks
```

#### SQLite WAL + Litestream (`D02`)
```text
sqlite-single-host/
├── app.db                    # Primary SQLite file (PRAGMA journal_mode=WAL)
├── app.db-wal                # Write-ahead log (shipped continuously by Litestream)
├── app.db-shm                # Shared-memory index
├── schema.sql                # PRAGMA foreign_keys = ON; STRICT tables
├── litestream.yml            # Replicates WAL frames every 1s to S3 / R2
└── scripts/
    └── restore.sh            # litestream restore -o /data/app.db s3://bucket/app.db
```

#### DuckDB + Parquet Analytics (`D03`)
```text
analytics-duckdb/
├── data/
│   └── events/
│       └── dt=2026-12-01/
│           └── part-000.parquet  # Hive-partitioned columnar snapshots exported from OLTP
├── sql/
│   ├── 01_export_parquet.sql     # COPY (...) TO 'data/events/...' (FORMAT PARQUET)
│   └── 02_daily_rollups.sql      # Columnar aggregations over globbed Parquet files
└── scripts/
    └── run_report.py             # Embedded DuckDB read-only scan -> CSV/JSON/BI output
```

### Bootstrap CLI commands

```bash
# 1) PostgreSQL + Redis + PgBouncer (D01)
# Local dev stack via Lab 7 Compose (see stack-atlas/infra/README.md):
psql "$DATABASE_URL" -c "EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM notes ORDER BY created_at DESC LIMIT 20;"
redis-cli -u "$REDIS_URL" PING

# 2) SQLite WAL + Litestream (D02)
sqlite3 app.db "PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;"
litestream replicate -config litestream.yml
# Disaster recovery drill into a brand-new file:
litestream restore -config litestream.yml -o /tmp/restored.db app.db

# 3) DuckDB + Parquet (D03)
duckdb -c "SELECT dt, count(*) AS events FROM read_parquet('data/events/dt=*/part-*.parquet', hive_partitioning=true) GROUP BY dt ORDER BY dt;"
```

### Follow One Write (OLTP commit + cache/analytics propagation)

```text
  [OLTP Write — PostgreSQL + PgBouncer + Redis (D01)]
  App Server -> PgBouncer (transaction pool multiplexes 500 app conns -> 30 PG backends)
        │
        ▼
  PostgreSQL Primary
    1. Acquire row lock & check constraints (PK, FK, UNIQUE, CHECK)
    2. Write change to WAL -> fsync to persistent volume (pgdata) -> COMMIT
        │
        ├──▶ App invalidates or updates ephemeral key in Redis (never the system of record)
        │
        └──▶ Async batch / CDC export -> Hive-partitioned Parquet in S3/R2
                                               │
                                               ▼
                                         DuckDB scans Parquet columns (zero load on OLTP!)

  [Single-Host Write — SQLite WAL + Litestream (D02)]
  Single App Process -> BEGIN IMMEDIATE -> append page frames to app.db-wal -> fsync COMMIT
        │
        └──▶ Litestream watches app.db-wal -> streams compressed WAL segments to S3/R2
             (Concurrent readers keep reading consistent snapshots while writer commits)
```

### 3-stage scaling evolution

| Dimension | Stage 1: Solo MVP | Stage 2: Startup | Stage 3: High-Throughput Production |
|---|---|---|---|
| **Primary store** | SQLite WAL + Litestream (`D02`) or single PostgreSQL instance (`D01`) | Managed PostgreSQL + PgBouncer + automated PITR backups | HA PostgreSQL (primary + synchronous standby + read replicas), table partitioning |
| **Caching & Search** | None — let Postgres B-tree indexes & `tsvector` do the work | Redis for sessions/rate-limits/hot reads; Meilisearch/Typesense (`D05`) if typo search needed | Tiered caching with stampede protection; rebuildable search & vector indexes fed via outbox |
| **Analytics** | Ad-hoc SQL queries on a replica or nightly DuckDB scan over exports | Scheduled Postgres → Parquet export to R2/S3, queried via DuckDB (`D03`) | Streaming CDC (Debezium/Iceberg) into ClickHouse / warehouse; strict OLTP/OLAP isolation |
| **Backup & Ops** | Nightly `backup-postgres.sh` + monthly manual restore drill | Continuous WAL archiving (pgBackRest / managed PITR) + automated weekly restore test | Cross-region encrypted backups, RPO < 1 min / RTO < 15 min, slow-query & bloat alerts |

---

## 6. Production Servers & Deployment

**Stacks covered:** Single VPS + Caddy + systemd/Compose + Backups (`I01`) → Managed PaaS (`I04`) → Containers / Kubernetes + Terraform + OpenTelemetry (`I02`).
**Runnable lab:** [`infra/`](infra/README.md).

### Starter folder trees

#### Stage 1: Single VPS (`I01` — matches Lab 7 `stack-atlas/infra/`)
```text
deploy-vps/
├── Dockerfile.node           # Multi-stage, non-root UID 10001, HEALTHCHECK
├── Dockerfile.python         # Multi-stage venv, non-root UID 10001, HEALTHCHECK
├── docker-compose.yml        # app + db + cache + proxy, internal network, named volumes
├── .env.example              # Committed template (POSTGRES_PASSWORD= left blank)
├── Caddyfile                 # Auto-HTTPS, zstd/gzip, HSTS/security headers, /health check
├── nginx.conf                # Alternative reverse proxy with WebSocket Upgrade + TLS 1.3
├── tracewise-api.service     # Hardened systemd unit (ProtectSystem=strict, PrivateTmp=true)
├── backup-postgres.sh        # set -euo pipefail, pg_dump | gzip -9, gzip -t, sha256sum
└── .github/workflows/ci.yml  # Lint -> Typecheck -> Tests -> Multi-stage container build
```

#### Stage 2: Managed PaaS (`I04` — Fly.io / Railway / Render)
```text
deploy-paas/
├── Dockerfile                # Same hardened multi-stage image from Stage 1
├── fly.toml                  # App name, region, HTTP healthcheck, release_command migrations
└── .github/workflows/
    └── deploy.yml            # Tests -> flyctl deploy --remote-only (using OIDC / deploy token)
```

#### Stage 3: Containers / Kubernetes + Terraform + OpenTelemetry (`I02`)
```text
platform-infra/
├── terraform/
│   ├── main.tf               # VPC, private subnets, managed Postgres, container registry, DNS
│   ├── variables.tf
│   └── environments/
│       ├── staging.tfvars
│       └── prod.tfvars
├── k8s/
│   ├── base/
│   │   ├── deployment.yaml   # Replicas, readinessProbe (/ready), livenessProbe (/health), non-root
│   │   ├── service.yaml
│   │   ├── hpa.yaml          # HorizontalPodAutoscaler
│   │   └── pdb.yaml          # PodDisruptionBudget
│   └── overlays/
│       ├── staging/kustomization.yaml
│       └── prod/kustomization.yaml
└── observability/
    └── otel-collector.yaml   # Receives OTLP traces/metrics/logs -> Grafana / Tempo / Prometheus
```

### Bootstrap CLI commands

```bash
# Stage 1: Single VPS with Lab 7 Compose + Caddy + Backups (I01)
cd stack-atlas/infra
cp .env.example .env
# Generate a strong password and paste into POSTGRES_PASSWORD in .env:
openssl rand -base64 32
docker compose config --quiet
docker compose up --build -d
# Schedule nightly backup in cron or a systemd timer:
# 0 3 * * * /usr/local/bin/backup-postgres.sh >> /var/log/tracewise-backup.log 2>&1

# Stage 2: Managed PaaS (Fly.io example — I04)
fly launch --no-deploy        # Generates fly.toml from your existing Dockerfile
fly secrets set DATABASE_URL="postgres://..." REDIS_URL="redis://..."
fly deploy

# Stage 3: Terraform + Kubernetes + OpenTelemetry (I02)
terraform -chdir=terraform init
terraform -chdir=terraform plan -var-file=environments/staging.tfvars
kubectl apply -k k8s/overlays/staging
kubectl rollout status deployment/tracewise-api
```

### Follow One Write (from `git push` to live HTTPS traffic & recovery)

```text
  [Deploy pipeline]
  Developer git push -> GitHub Actions (ci.yml)
    1. Lint + Typecheck + Unit/Contract Tests + bash -n + compose config
    2. Build immutable multi-stage container image (non-root UID 10001)
    3. Run DB migrations once (release_command / migration job) -> rolling cutover
        │
        ▼
  [Live request path]
  User -> DNS (A/AAAA) -> TLS 1.3 at Edge / Caddy / Ingress
        │
        ▼
  Reverse Proxy / Load Balancer
    • Strips Server header, adds HSTS/nosniff/X-Frame-Options
    • Routes only to instances passing /ready
        │
        ▼
  App Container / systemd Service (read-only rootfs, no host DB exposure)
    • Executes write against Postgres over private/internal network
    • Emits structured log + OpenTelemetry trace span
        │
        ▼
  PostgreSQL Named Volume / Managed Storage
    • Durable across container rebuilds & host reboots
    • Nightly pg_dump (or continuous WAL) -> encrypted off-host object storage
    • Verified by periodic restore into an empty scratch database
```

### 3-stage scaling evolution

| Dimension | Stage 1: Solo MVP (`I01`) | Stage 2: Startup (`I04`) | Stage 3: High-Throughput Production (`I02`) |
|---|---|---|---|
| **Compute & Proxy** | 1 Linux VPS ($5–$20/mo): Caddy + systemd or Docker Compose | Managed PaaS (Fly.io / Railway / Render) with 2+ instances and preview envs | Kubernetes (EKS/GKE) or ECS with Terraform IaC, multi-AZ autoscaling & PDBs |
| **Secrets & Network** | Root-readable `.env` / `EnvironmentFile`, UFW firewall (ports 22/80/443 only), `internal: true` DB network | Platform secret store, private service mesh, managed TLS | KMS / Vault / External Secrets Operator, private VPC subnets, workload OIDC (no static keys) |
| **Deployments** | CI builds/tests → SSH or Compose pull & restart | Automated `main` → staging → prod deploys with pre-release migration hooks | Immutable signed container images (digest-pinned), GitOps (ArgoCD/Flux), canary rollouts |
| **Observability & DR** | Docker `HEALTHCHECK`, `journalctl`, external uptime ping, nightly `pg_dump` to S3/R2 | Centralized logs + error tracking + managed Postgres PITR backups | OpenTelemetry collector (traces, metrics, logs), SLO burn-rate alerts, rehearsed multi-region DR |

---

## How to choose your starting point

- **Never start at Stage 3.** Every Stage 1 blueprint above preserves clean boundaries (HTTP contract, parameterized SQL, non-root runtime, env-injected secrets, verified backups) so you can graduate to Stage 2 and Stage 3 by swapping infrastructure—not rewriting business logic.
- **Practice the fundamentals locally first:** work through Labs 1–7 in [README.md](README.md) and cross-check compatibility traps in [CATALOG.md](CATALOG.md).
