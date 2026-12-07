# Stack Atlas: choose, build, compare

A **stack** is the set of pieces that turn one user action into a stored result. Follow a single write and name who receives it: the browser, a file on the phone, or an HTTP handler that owns a database. That boundary matters more than which framework is popular this year.

This folder is the runnable half of the atlas. The interactive half lives in the Tracewise study app.

## Open the interactive atlas

From the repository root (the Tracewise app, not a lab folder):

```bash
npm install
npm run dev
```

Open the URL Vite prints and go to **`/stacks`**. Four workspaces share one catalog:

| Workspace | What you do there |
|---|---|
| Explore Matrix | Filter by domain, team scale, difficulty, offline support, and cost. Pin a stack or mark it studied. |
| Decision Wizard | Answer five questions (platform, offline or sync, language, scale, hosting) and read the ranked matches. |
| Side-by-side comparator | Compare up to three stacks layer by layer: client, server, database, auth, hosting, and the reason to switch. |
| Compatibility and learning path | Read golden pairs, cautions, and broken combinations, then jump into a lab. |

Progress on that board is stored in the browser, the same way the rest of Tracewise stores study progress. The labs below do not share that progress file. Nothing in this folder deploys a paid service. The existing study app still starts from the repository root.

When you want a written decision record instead of the board, use the [stack comparison](CATALOG.md) and the [starter blueprints](BLUEPRINTS.md). Catalog entries are architecture recipes. Only the seven labs ship code you can run.

## The seven labs

Run each lab on its own. You do not start them together. Commands below assume the repository root unless the block says to `cd` first. Costs in the catalog are approximate; these labs cost nothing to run locally.

| Lab | You build | Run | Test |
|---|---|---|---|
| [1 · site/](#lab-1--site-static-website--browser-app) | Static files and a browser bookmark | `python3 -m http.server` | Second origin on port 8090 (no unit test) |
| [2 · data/](#lab-2--data-relational-sqlite-schema-and-joins) | SQLite study ledger, seed, and report | `sqlite3 :memory:` plus the three SQL files | `python3 -m unittest -v` |
| [3 · api/](#lab-3--api-python-stdlib-http-json-api--sqlite) | Loopback JSON API over SQLite | `python app.py` | `python -m unittest -v` |
| [4 · web-app/](#lab-4--web-app-browser--http-api--sqlite) | Browser form joined to that API | `python3 serve.py` | `python3 -m unittest -v` |
| [5 · android/](#lab-5--android-native-android--device-sqlite) | Java notebook on device SQLite | `gradle :app:installDebug` | `python3 -m unittest -v` and `gradle :app:connectedDebugAndroidTest` |
| [6 · node-api/](#lab-6--node-api-nodejs-esm-http-rest-api--atomic-store) | Node.js ESM REST API with an atomic JSON store | `node server.mjs` | `node --test stack-atlas/node-api/server.test.mjs` |
| [7 · infra/](#lab-7--infra-docker-compose-caddy-nginx-systemd-postgres-backup-and-ci) | Compose, Caddy, Nginx, systemd, Postgres backup, CI | `docker compose config` | `python3 -m unittest discover -s stack-atlas/infra -v` |

### Lab 1 · site/: Static Website → Browser App

The host sends the same `index.html` to every browser. Bookmarks live in that browser’s `localStorage` (`stack-atlas.site.bookmarks.v1`), not on the server. Requires Python 3 only. The page has no build step and no external requests.

```bash
cd stack-atlas/site
python3 -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0.1:8080/`. There is no automated test in this lab. Verify origin isolation with a second server:

```bash
cd stack-atlas/site
python3 -m http.server 8090 --bind 127.0.0.1
```

Bookmarks saved on port 8080 do not appear on port 8090. A second tab on the **same** origin updates through the browser `storage` event. Opening `index.html` as `file://` is the comparison case: storage and origin behave differently than they do over HTTP. Details and the two exercises are in [site/README.md](site/README.md).

### Lab 2 · data/: Relational SQLite Schema & Joins

One topic row, many session rows, and a report that still lists a topic with zero minutes. Python 3 standard library only.

```bash
cd stack-atlas/data
python3 -m unittest -v
```

Interactive exploration (the in-memory database resets when you quit):

```bash
cd stack-atlas/data
sqlite3 :memory:
```

```sql
.read schema.sql
.read seed.sql
.read report.sql
```

Expect SQL joins (45 minutes), HTTP (15), and Device storage (0). Change `LEFT JOIN` to `INNER JOIN` and the unstudied topic disappears. Enable foreign keys on every writer connection. See [data/README.md](data/README.md).

### Lab 3 · api/: Python Stdlib HTTP JSON API + SQLite

`http.server` plus SQLite, bound to loopback only. Parameterized SQL, a 4096-byte JSON body cap, and at most 100 notes on `GET /notes`. No third-party packages.

```bash
cd stack-atlas/api
python app.py --host 127.0.0.1 --port 8000 --db ./notes.db
```

Stop with `Ctrl+C`. In a second terminal:

```bash
curl -i -X POST http://127.0.0.1:8000/notes \
  -H 'Content-Type: application/json' \
  -d '{"title":"Cell cycle","body":"Mitosis phases: prophase, metaphase, anaphase, telophase."}'

curl -i http://127.0.0.1:8000/notes
```

Create a note from one terminal, list it from another, restart the process, and list again. The rows are in `notes.db`. The tests start a real loopback server and a temporary database:

```bash
cd stack-atlas/api
python -m unittest -v
```

See [api/README.md](api/README.md).

### Lab 4 · web-app/: Full-Stack Browser → HTTP API → SQLite

One Python process serves the page and the JSON API on the same origin, using the sibling `api/` package. Requires Python 3. No accounts and no extra packages.

```bash
cd stack-atlas/web-app
python3 serve.py
```

That listens on `http://127.0.0.1:8081/` (`--port` overrides it, database file `notebook.db`). Save a note in one tab and press **Reload notes** in another. Restart the process and fetch again: the note is in `notebook.db`. Delete that file only while the server is stopped.

```bash
cd stack-atlas/web-app
python3 -m unittest -v
```

The test performs a real HTTP round trip against a temporary database. See [web-app/README.md](web-app/README.md).

### Lab 5 · android/: Native Android + Device SQLite

A Java notebook writes to an app-private `study.db` through `SQLiteOpenHelper`. No `INTERNET` permission, account, or cloud credential. Clearing app data or uninstalling deletes the notebook.

Open `stack-atlas/android` (not the Tracewise root) as the Android project. Use Gradle **8.9**, Android Gradle Plugin **8.7.3**, JDK **17**, Android SDK **35**, and Build Tools **34.0.0**. With Gradle 8.9 on `PATH` and `ANDROID_HOME` set:

```bash
cd stack-atlas/android
gradle :app:assembleDebug
gradle :app:installDebug
adb shell am start -n dev.tracewise.notebook/.Notebook
gradle :app:connectedDebugAndroidTest
```

`installDebug` and `connectedDebugAndroidTest` need an Android 6+ emulator or a development phone. The schema check does not need a device:

```bash
cd stack-atlas/android
python3 -m unittest -v
```

That test checks the bundled SQL file, not the UI. The instrumentation test saves a note, closes the store, reopens it, and reads the value back. The debug APK is under `app/build/outputs/apk/debug/`. This tree does not bundle Gradle or a signing key. See [android/README.md](android/README.md).

### Lab 6 · node-api/: Node.js ESM HTTP REST API + Atomic Store

A zero-dependency Node.js server (`node:http`) stores stack notes in a JSON file. Writes go to a temporary file and then `rename` onto the data path so a crash mid-write does not leave a half-written document. Loopback only (`127.0.0.1`, `localhost`, `::1`). Routes: `GET /health`, `GET /stacks`, `GET /stacks/:id`, `POST /stacks`, `PATCH /stacks/:id`, `DELETE /stacks/:id`. Bodies are JSON, at most 4096 bytes, with `Cache-Control: no-store`. Fields: `title` (1–120), `stack` (1–80), `notes` (1–1000); unknown fields are rejected. At most 200 items.

Requires Node.js 22 (the same major the infra lab’s Node image uses). No `npm install`.

```bash
cd stack-atlas/node-api
node server.mjs --host 127.0.0.1 --port 8787 --data ./stacks.json
```

```bash
curl -i -X POST http://127.0.0.1:8787/stacks \
  -H 'Content-Type: application/json' \
  -d '{"title":"Study notebook","stack":"node:http + atomic JSON","notes":"One file, one writer, rename into place."}'

curl -i http://127.0.0.1:8787/stacks
curl -i http://127.0.0.1:8787/health
```

From the repository root, the integration test covers CRUD, a restart that still sees the file, 400/404/405/413/415, and rejection of a non-loopback bind:

```bash
node --test stack-atlas/node-api/server.test.mjs
```

Compare this process with Lab 3: both are loopback JSON APIs. Lab 3’s source of truth is SQLite. Lab 6’s source of truth is one JSON document replaced atomically. Neither is a multi-host database. See [node-api/README.md](node-api/README.md).

### Lab 7 · infra/: Docker, Compose, Caddy, Nginx, systemd, Postgres Backup & CI

Reference files for the path a request takes after it leaves your laptop: DNS, TLS, reverse proxy, process or container, volume, backup, and a CI workflow that builds the container. No secrets are hardcoded; compose reads variables from `.env.example`.

The lab test checks the files themselves (non-root multi-stage Dockerfiles, compose healthchecks and a named Postgres volume, Caddy and Nginx proxy and security headers, systemd hardening, and `bash -n` on the backup script). From the repository root:

```bash
python3 -m unittest discover -s stack-atlas/infra -v
```

Inspect the Compose project without starting it (placeholders only):

```bash
cd stack-atlas/infra
docker compose --env-file .env.example config
```

To boot the reference stack locally, copy the example env, set the placeholder values on your machine, and do not commit the copy:

```bash
cd stack-atlas/infra
cp .env.example .env
docker compose up --build
```

What each file is for:

| File | Role |
|---|---|
| `Dockerfile.node` | Multi-stage Node 22 Alpine image, non-root user, `HEALTHCHECK` |
| `Dockerfile.python` | Multi-stage Python 3.12 slim image, non-root user, `HEALTHCHECK` |
| `docker-compose.yml` | App, `postgres:16-alpine` with a healthcheck and named volume, `redis:7-alpine`, `caddy:2-alpine` |
| `Caddyfile` | TLS reverse proxy, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, zstd and gzip |
| `nginx.conf` | Reverse proxy, WebSocket `Upgrade`, proxy timeouts, security headers |
| `tracewise-api.service` | systemd unit: `Restart=on-failure`, `NoNewPrivileges=true`, `ProtectSystem=strict`, `PrivateTmp=true` |
| `backup-postgres.sh` | `set -euo pipefail`, `pg_dump` piped to gzip, retention, restore notes |
| `ci.yml` | GitHub Actions reference: lint, typecheck, test, container build |

See [infra/README.md](infra/README.md). Putting a phone or a browser on the Postgres port is not a deployment; the app process is the only client that should hold the database credential.

## What to practice, in order

1. **One reader, no writes.** Serve Lab 1. In the browser network panel, confirm a static host could have sent every byte.
2. **One writer, one device.** Bookmark in Lab 1, then save a note in Lab 5. Clear site data, then clear app data. Which store disappeared?
3. **Two clients, one server file.** Use two terminals against Lab 3 or two tabs against Lab 4. Restart the process and list again.
4. **A second server implementation.** Run Lab 6 and compare an atomic JSON rename with Lab 3’s SQLite transaction.
5. **One deliberate swap, still on one host.** Keep the HTTP shape and move the database to Postgres using Lab 7’s compose file, backup script, and restore notes. Do not point the phone at the database port.
6. **Only then share it.** Terminate TLS, put the data on a volume that survives a redeploy, run migrations once, and add authentication before storing anyone else’s notes. Set a spending alert before using a managed service.

## Where to go next

- [CATALOG.md](CATALOG.md) — eight domains, 36 combinations, a compatibility matrix, and a five-question decision tree.
- [BLUEPRINTS.md](BLUEPRINTS.md) — folder trees, bootstrap commands, a follow-one-write trace, and a solo → startup → high-scale path for each platform.
- Lab write-ups: [site](site/README.md), [data](data/README.md), [api](api/README.md), [web-app](web-app/README.md), [android](android/README.md), [node-api](node-api/README.md), [infra](infra/README.md).
