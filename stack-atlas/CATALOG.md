# Pick a stack by what must work

Start with one sentence: **who writes the data, who reads it, and must either of them work offline?** A portfolio, a private phone notebook, and a shared notebook can look identical on screen. Only the third needs identity, a network service, and a rule for conflicting edits.

The 36 combinations below are **design recipes**, grouped into the eight domains the `/stacks` board uses. They are not installed templates and not a ranking. Reference codes (`W01`, `A02`, `M01`, …) match the board. The [lab index](README.md) is the code you can run. [BLUEPRINTS.md](BLUEPRINTS.md) holds folder trees, bootstrap commands, and scaling stages.

Avoid treating every column as mix-and-match. A browser cannot open a server’s SQLite file. A static host cannot execute Django. A phone should not carry a privileged database password. Costs mentioned anywhere in this catalog are approximate list prices or free tiers, not a quote.

## Five-question decision tree

Answer in order. Stop at the first domain that fits, then pick a row inside it. The same five questions drive the Decision Wizard on `/stacks`.

### 1. Where does the person use it?

- **A public page or a document they read.** Domain: Websites (`W01`–`W05`). If the bytes are the same for every visitor, ship files.
- **A signed-in product in a desktop browser.** Domain: Full-stack web apps (`A01`–`A06`).
- **A phone or tablet, especially with camera, sensors, or offline use.** Domain: Android and mobile (`M01`–`M05`).
- **A window on macOS, Windows, or Linux that touches local files.** Domain: Desktop and IoT, `X01`.
- **A device that is not a phone** (sensor, badge reader, instrument). Domain: Desktop and IoT, `X02`, plus a database row for the history (`D04`).

If the “product” is only an HTTP contract for other people’s clients, skip to question 3 and use a backend row (`B01`–`B06`).

### 2. What happens with no network?

- **Nothing is saved, or the page is the whole product.** Stay on a website row. Do not add a database to a brochure.
- **This device must keep working offline, and nobody else reads the data.** `M01` or `M04` with on-device SQLite, or `X01` on the desktop. Lab 5 is this case.
- **This device drafts offline and later merges with other people.** `M02`. You need a queue of local operations, server IDs, and a conflict rule. A second database is not that rule.
- **Always online is acceptable.** Web-app and backend rows. Live updates are a separate choice (question 5 and `R01`).

### 3. What language does the team already ship in?

- **TypeScript in the browser and on the server.** `A01`, `A02`, `A06`, `B04`, `W02`, `W03`, `W05`.
- **Python.** `A03`, `B03`, Lab 3. Analytics scans: `D03`.
- **PHP.** `A04`.
- **Elixir.** `A05` when the UI is a live server-rendered session.
- **Kotlin or Java on Android.** `M01`, `M02`. Shared logic with iOS later: `M05`.
- **Dart, one UI toolkit on both stores.** `M04`.
- **Go, Rust, Java/Kotlin services, or C#.** `B01`, `B02`, `B05`, `B06`.

Do not pick a language because a diagram listed it. Pick it because the people maintaining the process already debug it.

### 4. How many writers, and how bursty?

- **One writer, one machine, a file you can copy.** SQLite (`D02`, Labs 2–5) or the atomic JSON file in Lab 6.
- **Many app servers, one system of record.** PostgreSQL (`D01`) behind the app, never behind the phone.
- **Bursts of slow work** (images, mail, exports). Accept the HTTP request, enqueue `R02`, return an id.
- **Column scans over files, not a customer-facing transaction.** `D03`. Do not make DuckDB or ClickHouse the only copy of an order.
- **You are still one person and have not measured a limit.** Stay on the solo column in [BLUEPRINTS.md](BLUEPRINTS.md). Queues, replicas, and Kubernetes are not the first week.

### 5. Who terminates TLS and restarts the process?

- **A static host or Git host** (Pages, a CDN). Website rows only.
- **One VPS you SSH to.** `I01` and Lab 7: Caddy or Nginx, systemd or Compose, a volume, a backup you have restored once.
- **A platform that runs your container or function.** `I04` or `I03`. You still own migrations, backups, and auth.
- **More than one region or a fleet of services.** `I02`. Only after `I01` is boring.
- **The phone or the desktop installs the runtime.** Mobile and `X01`. Hosting is an app store or an installer, not a reverse proxy.

If two people must see each other’s writes within a second, add `R01` beside the web or backend row. If they can refresh, do not add it.

## Websites

The server sends files. Interaction that must survive a reload stays in the browser or moves you into the web-app domain.

| Ref | Combination | Choose it because | Switch when |
|---|---|---|---|
| W01 | HTML, CSS, and JS files on a CDN or any static host. Lab: [site/](site/README.md). | One URL can serve the whole site with no app process. | Authors need templates, or two visitors must share a write. |
| W02 | Astro, MDX, Tailwind, Cloudflare Pages. | Most of the page is static HTML; islands opt into client JS. | Every request needs the signed-in user’s data. |
| W03 | Next.js SSG/ISR on Vercel. | A React team wants prebuilt pages plus a few routes that revalidate. | The site is a brochure and the Next server is the only moving part. |
| W04 | Hugo or Eleventy on GitHub Pages. | The site is a pile of Markdown and the build is a single binary or a small Node script. | Editors who do not use Git must publish on a schedule. |
| W05 | Vite, React, React Three Fiber, GSAP. | The page is an interactive 3D or motion piece and ships as static assets. | The 3D view must read private, per-user records on each request. |

Official docs: [MDN](https://developer.mozilla.org/en-US/docs/Web), [Astro](https://docs.astro.build/), [MDX](https://mdxjs.com/docs/), [Tailwind](https://tailwindcss.com/docs), [Cloudflare Pages](https://developers.cloudflare.com/pages/), [Next.js](https://nextjs.org/docs), [Vercel](https://vercel.com/docs), [Hugo](https://gohugo.io/documentation/), [Eleventy](https://www.11ty.dev/docs/), [GitHub Pages](https://docs.github.com/en/pages), [Vite](https://vite.dev/guide/), [React Three Fiber](https://r3f.docs.pmnd.rs/getting-started/introduction), [GSAP](https://gsap.com/docs/v3/), [Three.js](https://threejs.org/docs/).

## Full-stack web apps

A browser talks to a process you run. That process is the only component that should open the database.

| Ref | Combination | Choose it because | Switch when |
|---|---|---|---|
| A01 | Next.js App Router, TypeScript, Drizzle, PostgreSQL, Better Auth. | One TypeScript repo can render HTML, handle mutations, and own the schema. | A native app needs the same operations; keep Drizzle and expose an HTTP API. |
| A02 | React (Vite) SPA, Fastify or Hono, PostgreSQL. Lab: [web-app/](web-app/README.md) (the lab uses Python and SQLite so you can trace one write). | The client and the API deploy on different cadences. | The product is a handful of forms; server-rendered HTML is less code. |
| A03 | Django, HTMX, PostgreSQL, Celery, Redis. | Forms, admin, migrations, and constraints live in one Python process; slow work goes to Celery. | You need a public API for partners more than HTML. |
| A04 | Laravel, Livewire or Inertia, PostgreSQL or MySQL. | A PHP team wants server validation and transactions around bookings and staff tools. | Availability must change on the screen without a refresh; add a push channel, do not add a second primary store. |
| A05 | Phoenix LiveView, Elixir, PostgreSQL. | Connected browsers receive UI updates over one long-lived BEAM process. | Offline editing matters more than live updates. |
| A06 | SvelteKit, Drizzle, PostgreSQL. | You want server load functions and a small client in one Svelte project. | The team’s shared components are already React. |

Official docs: [Next.js App Router](https://nextjs.org/docs/app), [Drizzle](https://orm.drizzle.team/docs/overview), [PostgreSQL](https://www.postgresql.org/docs/current/tutorial.html), [Better Auth](https://www.better-auth.com/docs), [React](https://react.dev/learn), [Fastify](https://fastify.dev/docs/latest/), [Hono](https://hono.dev/docs/), [Django](https://docs.djangoproject.com/en/stable/intro/tutorial01/), [HTMX](https://htmx.org/docs/), [Celery](https://docs.celeryq.dev/en/stable/), [Redis](https://redis.io/docs/latest/), [Laravel](https://laravel.com/docs), [Livewire](https://livewire.laravel.com/docs), [Inertia](https://inertiajs.com/), [Phoenix](https://hexdocs.pm/phoenix/overview.html), [LiveView](https://hexdocs.pm/phoenix_live_view/welcome.html), [SvelteKit](https://svelte.dev/docs/kit/introduction).

## Android and mobile

The phone is a computer with its own disk. Treat the device database as a cache or as the only copy, and say which one you mean.

| Ref | Combination | Choose it because | Switch when |
|---|---|---|---|
| M01 | Kotlin, Jetpack Compose, Room, Hilt, Ktor client. Lab: [android/](android/README.md) (Java, Views, and `SQLiteOpenHelper`, so a write is visible without a framework). | Lifecycle, permissions, and hardware sit behind platform APIs, and Room keeps the SQLite file private to the app. | The same screens must ship on iOS from one UI codebase. |
| M02 | Compose, Room, WorkManager, a REST API. | Notes or scans must exist offline and upload when the radio returns. WorkManager survives process death. | The data is only useful while the radio is up; a plain REST screen is enough. |
| M03 | React Native, Expo, TypeScript, TanStack Query, NativeWind. | A React team can share screen logic and still call native modules. | The hardware feature has no module you trust; budget a native screen. |
| M04 | Flutter, Dart, Riverpod, Drift (SQLite). | One rendering toolkit covers Android and iOS, including offline drafts. | The product is a thin shell over deeply different OS workflows. |
| M05 | Kotlin Multiplatform, Compose Multiplatform, SQLDelight. | Shared Kotlin for domain and SQL, with a path to native UI where it matters. | The team does not already work in Kotlin. |

Official docs: [Android app architecture](https://developer.android.com/topic/architecture), [Compose](https://developer.android.com/develop/ui/compose), [Room](https://developer.android.com/training/data-storage/room), [Hilt](https://developer.android.com/training/dependency-injection/hilt-android), [Ktor client](https://ktor.io/docs/client-create-new-application.html), [WorkManager](https://developer.android.com/develop/background-work/background-tasks/persistent), [React Native](https://reactnative.dev/docs/getting-started), [Expo](https://docs.expo.dev/), [TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview), [Flutter](https://docs.flutter.dev/), [Riverpod](https://riverpod.dev/docs/introduction/getting_started), [Drift](https://drift.simonbinder.eu/docs/getting-started/), [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform.html), [Compose Multiplatform](https://www.jetbrains.com/compose-multiplatform/), [SQLDelight](https://sqldelight.github.io/sqldelight/).

## Backend servers and APIs

The process speaks HTTP (or a queue) and holds the database credential. Pick the runtime your on-call engineer can read at midnight.

| Ref | Combination | Choose it because | Switch when |
|---|---|---|---|
| B01 | Go `net/http`, Chi, sqlc, PostgreSQL. | One static binary, generated SQL, and a small handler surface. | You need a huge plugin ecosystem more than a single binary. |
| B02 | Rust, Axum, SQLx, Tokio, PostgreSQL. | You want the compiler to hold the line on a long-running service. | The team is still learning the language while the product shape is changing weekly. |
| B03 | FastAPI, Pydantic, SQLAlchemy, PostgreSQL. Lab: [api/](api/README.md) uses the Python standard library and SQLite on purpose. | Typed bodies and OpenAPI fall out of the function signatures. | A request does heavy CPU work; enqueue it and return a job id (`R02`). |
| B04 | Node.js or Bun, Hono, TypeScript, Zod, Drizzle. Lab: [node-api/](node-api/README.md) is `node:http` plus an atomic JSON file, with no framework. | The same language validates JSON on the edge or in a small container. | You need a long-lived multi-threaded CPU pool; measure before leaving Node. |
| B05 | Spring Boot 3, JPA or jOOQ, PostgreSQL. | Transaction boundaries, migrations, and company integration libraries are already Spring. | The deliverable is a static page and a contact address. |
| B06 | ASP.NET Core, EF Core, PostgreSQL or SQL Server. | The organization already runs .NET identity and Windows or Azure operations. | Licensing or hosting pushes you to another runtime; the HTTP contract can stay. |

Official docs: [Go](https://go.dev/doc/), [Chi](https://go-chi.io/), [sqlc](https://docs.sqlc.dev/), [Axum](https://docs.rs/axum/latest/axum/), [SQLx](https://docs.rs/sqlx/latest/sqlx/), [Tokio](https://docs.rs/tokio/latest/tokio/), [FastAPI](https://fastapi.tiangolo.com/), [Pydantic](https://docs.pydantic.dev/latest/), [SQLAlchemy](https://docs.sqlalchemy.org/en/20/), [Node.js HTTP](https://nodejs.org/api/http.html), [Bun](https://bun.sh/docs), [Hono](https://hono.dev/docs/), [Zod](https://zod.dev/), [Spring Boot](https://docs.spring.io/spring-boot/index.html), [ASP.NET Core](https://learn.microsoft.com/aspnet/core/), [EF Core](https://learn.microsoft.com/ef/core/).

## Databases and data layers

The database is the system of record for facts you cannot recompute. Caches, search indexes, and analytics files are copies.

| Ref | Combination | Choose it because | Switch when |
|---|---|---|---|
| D01 | PostgreSQL, PgBouncer, pgvector, Redis. Lab pointer: [data/](data/README.md) teaches the relational shape on SQLite first. | Many app processes need transactions, and a pooler keeps connection counts honest. pgvector is for embeddings beside the rows, not a second catalog. Redis holds ephemeral data. | You have one writer on one disk; SQLite is less machinery (`D02`). |
| D02 | SQLite in WAL mode, with Litestream or Turso libSQL when you need a replica. Labs: [data/](data/README.md), [api/](api/README.md), [android/](android/README.md). | One file, one writer, backups by copying or shipping the WAL. | Several independent servers must commit writes. Move the file’s job to Postgres. |
| D03 | DuckDB over Parquet, or ClickHouse when the scan is a service. | You read columns of events on a laptop or a batch host without standing up a warehouse. | Customers require concurrent transactional updates and row-level isolation. |
| D04 | TimescaleDB and Grafana. | Queries are time windows, retention, and rollups. | You only need the latest value per key; use an ordinary table. |
| D05 | Meilisearch or Typesense, fed from PostgreSQL. | Typo-tolerant search is a rebuildable index. The order or the note still commits in Postgres. | `LIKE` or Postgres full text already matches what you measured. |

Official docs: [PostgreSQL](https://www.postgresql.org/docs/current/), [PgBouncer](https://www.pgbouncer.org/usage.html), [pgvector](https://github.com/pgvector/pgvector), [Redis](https://redis.io/docs/latest/), [SQLite](https://sqlite.org/docs.html), [SQLite WAL](https://sqlite.org/wal.html), [Litestream](https://litestream.io/docs/), [Turso](https://docs.turso.tech/), [DuckDB](https://duckdb.org/docs/), [ClickHouse](https://clickhouse.com/docs), [TimescaleDB](https://docs.timescale.com/), [Grafana](https://grafana.com/docs/grafana/latest/), [Meilisearch](https://www.meilisearch.com/docs), [Typesense](https://typesense.org/docs/).

## Servers, DevOps, and infra

Hosting is where TLS ends and where the disk survives a redeploy. Lab: [infra/](infra/README.md).

| Ref | Combination | Choose it because | Switch when |
|---|---|---|---|
| I01 | One Linux VPS: Caddy, systemd, Docker Compose, backups. | You can draw the whole path on one machine and restore a backup into an empty directory. | You need more than one host writing, or you no longer want to patch the OS. |
| I02 | Docker, Kubernetes, Terraform, GitHub Actions, OpenTelemetry. | Several services, several replicas, and a pipeline that builds the image you run. | You have one container and a domain name. `I01` or `I04` is enough. |
| I03 | Cloudflare Workers or Pages, D1, R2, Queues. | The work is short, stateless, and close to the HTTP edge. Objects go in R2, not in D1. | You need a long-lived TCP session, a heavy native binary, or unrestricted SQL. |
| I04 | Fly.io, Railway, or Vercel, plus managed Postgres and Upstash. | The platform restarts the process and offers a managed database sooner than you can operate Kubernetes. | Spend, region control, or a data-residency rule forces a VPS or a cloud account you administer. |

Official docs: [Docker](https://docs.docker.com/), [Compose](https://docs.docker.com/compose/), [Caddy](https://caddyserver.com/docs/), [Nginx](https://nginx.org/en/docs/), [systemd service](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html), [Kubernetes](https://kubernetes.io/docs/home/), [Terraform](https://developer.hashicorp.com/terraform/docs), [GitHub Actions](https://docs.github.com/en/actions), [OpenTelemetry](https://opentelemetry.io/docs/), [Cloudflare Workers](https://developers.cloudflare.com/workers/), [D1](https://developers.cloudflare.com/d1/), [R2](https://developers.cloudflare.com/r2/), [Cloudflare Queues](https://developers.cloudflare.com/queues/), [Fly.io](https://fly.io/docs/), [Railway](https://docs.railway.com/), [Upstash](https://upstash.com/docs/introduction).

## Realtime, messaging, and AI

These are added **beside** a system of record. They do not replace it.

| Ref | Combination | Choose it because | Switch when |
|---|---|---|---|
| R01 | WebSocket client, a persistent server, PostgreSQL, Redis pub/sub across instances. | People must see another person’s write without refreshing, and a missed socket still leaves a row to fetch. | A refresh or a one-minute poll is enough. |
| R02 | HTTP API, BullMQ or NATS or Kafka, workers, S3 or R2. | The slow or retryable part (image, mail, export) must not hold the request open. | Volume is tiny and the work finishes inside your HTTP timeout. Do it inline. |
| R03 | FastAPI or Next.js, Postgres with pgvector, streaming SSE. | You store source documents as rows, retrieve them, and stream a model response to the browser. | You have no corpus and no need to cite your own data; a single request to a model API is enough. |

Official docs: [WebSockets](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API), [Redis pub/sub](https://redis.io/docs/latest/develop/interact/pubsub/), [BullMQ](https://docs.bullmq.io/), [NATS](https://docs.nats.io/), [Kafka](https://kafka.apache.org/documentation/), [Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html), [Server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events), [pgvector](https://github.com/pgvector/pgvector).

## Desktop and IoT

| Ref | Combination | Choose it because | Switch when |
|---|---|---|---|
| X01 | Tauri 2, Rust commands, a React or TypeScript UI, local SQLite. | The tool reads local files and should install as a desktop app, with a small web UI. | A browser tab is enough; skip signing and auto-update. |
| X02 | ESP32, MQTT, an ingestion worker, TimescaleDB, Grafana. | Devices publish samples; a worker on your network writes them. The broker is not the archive. | You only need the latest reading; store one row per device. |

Official docs: [Tauri 2](https://v2.tauri.app/start/), [ESP-IDF](https://docs.espressif.com/projects/esp-idf/en/stable/esp32/get-started/index.html), [MQTT 5.0](https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html).

## Compatibility matrix

**Golden** means the two pieces are doing different jobs that fit. **Caution** means it works until a limit you should name in advance. **Anti-pattern** means the combination breaks a boundary (who may open the database, who may hold a secret, or what a static host can execute).

| Verdict | Combination | What goes wrong, or why it holds | Do this instead |
|---|---|---|---|
| Golden | App server + PostgreSQL + SQL migrations | The process that validates the write is the process that commits it. | Keep using this for any multi-user system of record (`A01`–`A06`, `B01`–`B06`, `D01`). |
| Golden | SQLite WAL + one writer + Litestream | Readers can run beside a single writer; the WAL is the replication stream. | `D02`, Labs 2–5. Add a second app server only after you move off a single writer. |
| Golden | PostgreSQL source of truth + Meilisearch or Typesense | Search can be rebuilt. Orders and notes cannot. | `D05`. Commit in Postgres, index asynchronously. |
| Golden | Caddy or Nginx + systemd or Compose + a backup you have restored | TLS, restart policy, disk, and restore are four separate decisions. | `I01`, Lab 7. |
| Golden | Room or Drift + WorkManager + an idempotent REST write | The phone keeps the draft; the server keeps the canonical id. | `M02`. Send a client operation id so retries do not duplicate the row. |
| Golden | WebSocket fan-out + Redis pub/sub + PostgreSQL log | The socket is ephemeral. The message row is not. | `R01`. On reconnect, fetch rows newer than the last id. |
| Caution | Next.js server + a page that is fully static | You pay for a Node process to send bytes a CDN could send. | `W01` or `W04` until a route actually needs the request. |
| Caution | SQLite opened by two app servers | Writers block or corrupt the file once locking crosses hosts. | One writer (`D02`) or Postgres (`D01`). |
| Caution | LiveView or any live socket + a user who works offline | The UI assumes the process is connected. | Persist the edit locally (`M02` or `X01`) and sync later. |
| Caution | Firestore or a document sync product + relational reports | You will reimplement joins in the client or in export jobs. | Postgres for the report path. Use a document sync only when the access rules match the product. |
| Caution | pgvector as the only store | Nearest-neighbor search does not give you constraints, migrations, or a ledger. | Keep the rows in Postgres (`D01`, `R03`) and treat the vector index as an index. |
| Caution | Kubernetes for a single container | The cluster becomes the product. | `I01` or `I04` until you have more than one service to schedule. |
| Anti-pattern | Browser `fetch` of a server SQLite file, or `sql.js` pointed at the server’s database path | The browser cannot open the server’s file descriptor. Downloading the whole file publishes every row. | HTTP to an API (Labs 3, 4, and 6). |
| Anti-pattern | Static host (Pages, S3 website, Nginx `root`) asked to run Django, Laravel, or Phoenix | Those hosts send files. They do not run your WSGI, PHP, or BEAM process. | `W01`–`W04` for files, or a real app host for `A03`–`A05`. |
| Anti-pattern | Android or iOS app shipped with the production database password | The binary is the user’s device. The secret will leak. | The app holds a user token. The API holds the database credential (`M02`, `M03`). |
| Anti-pattern | Phone or SPA connected to Postgres port 5432 | You bypass authorization and you cannot rotate a password that shipped in the client. | Loopback or a private network from the API only. Lab 7’s database is not a public endpoint. |
| Anti-pattern | Kafka (or any log cluster) in front of a single small form | You operate a cluster to insert one row. | Insert in the request. Add `R02` when retries and slow work show up. |
| Anti-pattern | Two primary databases written by both clients | Neither is canonical, so conflicts have no owner. | One system of record. The other store is a cache, an index, or an outbox. |

## Worked decision: a college study-group notebook

If one student keeps notes in lectures without Wi-Fi, choose a device database (`M01`, Lab 5): no account, no server bill, no sync failure. If three students share notes and can reach a network, give the server the canonical id (`A02` or `B03`, Labs 3 and 4): return the id after insert, and fetch updates after reconnect. If they must all edit the same note offline, persist pending operations on the device (`M02`), send a client operation id so a retry is idempotent, and define what happens when two edits touch one row. Adding Redis or a second Postgres does not answer that question.

Lab 6 is the same shared-notebook shape with a different durability mechanism: one JSON file replaced by rename. Use it to see an atomic file write. Use Postgres (`D01`, Lab 7) when more than one server process must commit.

## Primary references

[MDN](https://developer.mozilla.org/en-US/docs/Web) · [Android data layer](https://developer.android.com/topic/architecture/data-layer) · [SQLite: when to use](https://sqlite.org/whentouse.html) · [PostgreSQL tutorial](https://www.postgresql.org/docs/current/tutorial.html) · [Django tutorial](https://docs.djangoproject.com/en/stable/intro/tutorial01/) · [Flutter](https://docs.flutter.dev/) · [FastAPI](https://fastapi.tiangolo.com/) · [DuckDB](https://duckdb.org/docs/) · [Docker Compose](https://docs.docker.com/compose/) · [Caddy](https://caddyserver.com/docs/)
