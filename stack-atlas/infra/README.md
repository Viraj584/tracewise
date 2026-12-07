# Lab 7 · `infra/`: Production Deployment, Containers, Proxies, Backups & CI

Everything before this lab ran on `127.0.0.1` with no TLS, no process supervisor, no database volume, and no restore drill. This folder is the reference deployment kit for everything that happens **after** an application leaves your laptop.

Nothing here deploys a paid service or commits a secret. Every file is readable, locally verifiable without Docker, and ready to adapt onto a real Linux VPS (`I01` in [CATALOG.md](../CATALOG.md)) or a container CI/CD pipeline (`I02`, `I04`).

## The production request & operations path

Follow a single user request in, and follow operations around it:

```text
  Browser / Mobile Client
            │
            ▼  1. DNS (A / AAAA record -> public server IP)
            │
            ▼  2. TLS termination (port 443; port 80 -> ACME HTTP-01 + 301 redirect)
  ┌─────────────────────────────────────────────────────────────────────┐
  │  3. Reverse Proxy — Caddy (Caddyfile) or Nginx (nginx.conf)         │
  │     • Automatic HTTPS / TLS 1.2+1.3 • Compression (zstd/gzip)       │
  │     • Security headers (HSTS, nosniff, X-Frame-Options)             │
  │     • WebSocket Upgrade & active /health checks                     │
  └───────────────────────────────┬─────────────────────────────────────┘
                                  │  edge network (plain HTTP inside host)
                                  ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │  4. Process Manager — systemd (tracewise-api.service)               │
  │     OR Container Runtime (Dockerfile.node / Dockerfile.python)      │
  │     • Non-root user (UID 10001) • Read-only rootfs / ProtectSystem  │
  │     • Auto-restart on crash • Graceful SIGTERM shutdown             │
  └───────────────────────────────┬─────────────────────────────────────┘
                                  │
                                  ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │  5. Application (app/server.mjs or app/main.py)                     │
  │     • Only component holding DB credentials                         │
  │     • /health (liveness) vs /ready (dependency reachability)        │
  └───────────────┬──────────────────────────────────┬──────────────────┘
                  │ internal: true network           │ (no host ports!)
                  ▼                                  ▼
  ┌──────────────────────────────┐     ┌────────────────────────────────┐
  │  6. PostgreSQL 16 + Volume   │     │  Redis 7 + Volume              │
  │     named volume: pgdata     │     │  named volume: redisdata       │
  └───────────────┬──────────────┘     └────────────────────────────────┘
                  │
                  ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │  7. Automated Backups (backup-postgres.sh)                          │
  │     • set -euo pipefail • pg_dump | gzip -9 • gzip -t • sha256sum   │
  │     • Age retention + off-host copy + periodic scratch restore      │
  └─────────────────────────────────────────────────────────────────────┘
                                  ▲
  ┌───────────────────────────────┴─────────────────────────────────────┐
  │  8. CI/CD & Observability (ci.yml + healthchecks + logs)            │
  │     • Lint -> Typecheck -> Contract Tests -> Multi-stage Image      │
  │     • Container HEALTHCHECK, systemd journal, proxy access logs     │
  └─────────────────────────────────────────────────────────────────────┘
```

### Boundaries this layout enforces

1. **TLS ends at the reverse proxy.** Your app process listens on a private port (`3000` or `8000`) and never needs `CAP_NET_BIND_SERVICE` or private TLS keys.
2. **Only the app holds database credentials.** `db` (PostgreSQL) and `cache` (Redis) sit on Compose's `internal: true` network with **zero host-published ports**. A phone or browser never connects to port `5432`.
3. **Containers are disposable; volumes are not.** Redeploying or rebuilding `app` or `db` replaces the container filesystem, while named volumes (`pgdata`, `redisdata`, `caddy_data`, `caddy_config`) persist across restarts.
4. **Liveness and readiness are different questions.** `/health` answers *"is the process alive?"* (used by Docker `HEALTHCHECK` and proxy rotation). `/ready` answers *"can this process reach Postgres and Redis?"* (returns `503` if a dependency is down, so an orchestrator stops sending traffic without needlessly kill-looping the app container).
5. **A backup you have never restored is not a backup.** `backup-postgres.sh` writes to a `.partial` file, verifies archive integrity with `gzip -t`, writes a `.sha256` checksum, and includes a scratch-database restore command at the top of the file.

## File inventory

| File | Role | Key practices demonstrated |
|---|---|---|
| [`Dockerfile.node`](Dockerfile.node) | Multi-stage Node 22 Alpine image | Separate `build` and `runtime` stages, `npm ci --omit=dev --ignore-scripts`, syntax check (`node --check`), fixed non-root UID `10001`, HTTP `HEALTHCHECK` |
| [`Dockerfile.python`](Dockerfile.python) | Multi-stage Python 3.12 slim image | Isolated `/opt/venv` copied into slim runtime, `PYTHONUNBUFFERED=1`, fixed non-root UID `10001`, stdlib `urllib` `HEALTHCHECK` |
| [`docker-compose.yml`](docker-compose.yml) | Four-service production-shaped stack (`app`, `db`, `cache`, `proxy`) | `${VAR:?...}` fail-closed secret interpolation, `depends_on: condition: service_healthy`, `read_only: true`, `cap_drop: [ALL]`, named volumes, split `edge` + `internal` networks |
| [`.env.example`](.env.example) | Committed configuration template | Documents every variable; intentionally leaves `POSTGRES_PASSWORD=` blank so Compose refuses to start without a generated secret |
| [`Caddyfile`](Caddyfile) | Default TLS reverse proxy | Automatic ACME HTTPS (or local CA for `localhost`), `encode zstd gzip`, HSTS/nosniff/DENY/Referrer/Permissions headers, `-Server`, active `/health` checks |
| [`nginx.conf`](nginx.conf) | Alternative Nginx 1.25+ reverse proxy | Manual TLS cert paths (e.g., certbot), TLS 1.2/1.3, HTTP→HTTPS 301 + ACME challenge path, `map`-based WebSocket `Upgrade`/`Connection` headers, tuned timeouts for `/health`, `/ws`, and `/` |
| [`tracewise-api.service`](tracewise-api.service) | Hardened `systemd` unit for bare-VPS deploys | Non-root `User=tracewise`, `EnvironmentFile=`, `Restart=on-failure`, `NoNewPrivileges=true`, `ProtectSystem=strict`, `PrivateTmp=true`, `CapabilityBoundingSet=` (empty), explicit note on why `MemoryDenyWriteExecute` is omitted for V8 JIT |
| [`backup-postgres.sh`](backup-postgres.sh) | Logical Postgres backup script | `set -euo pipefail`, `umask 077`, atomic `.partial` → `gzip -t` → `mv`, `sha256sum`, `RETENTION_DAYS` pruning, scratch-DB restore instructions, zero password CLI arguments |
| [`ci.yml`](ci.yml) | GitHub Actions CI reference | Read-only `permissions`, `concurrency` cancellation, `lint` + `typecheck` + `test` (`unittest`, `bash -n`, ephemeral-secret `docker compose config`) → matrix `container-build` for both Dockerfiles |
| [`test_infra.py`](test_infra.py) | Stdlib `unittest` contract suite | Verifies every file, multi-stage non-root Dockerfiles, Compose services/volumes/secrets, Caddy/Nginx headers & WebSocket config, systemd hardening, `bash -n` on backup script, and CI jobs |
| [`.gitignore`](.gitignore) | Local secret and artifact guard | Keeps `.env`, `backups/`, `certs/`, `*.sql.gz`, and `*.sha256` out of version control |
| [`app/server.mjs`](app/server.mjs) | Dependency-free Node HTTP fixture | Exposes `/`, `/health`, and `/ready` (TCP probes to `PGHOST:PGPORT` and `REDIS_URL`), graceful `SIGTERM`/`SIGINT` shutdown |
| [`app/main.py`](app/main.py) | Dependency-free Python HTTP fixture | Same `/`, `/health`, and `/ready` contract using `ThreadingHTTPServer`, ready to swap with FastAPI/Uvicorn |
| [`app/package.json`](app/package.json) & [`app/requirements.txt`](app/requirements.txt) | Runtime manifests | Pinned engine/dependency entrypoints for the two Dockerfiles |

## Local validation (no Docker required)

Run the Python standard-library contract suite from the repository root:

```bash
python3 -m unittest discover -s stack-atlas/infra -v
```

Validate the backup script's shell syntax directly:

```bash
bash -n stack-atlas/infra/backup-postgres.sh
```

Validate `docker-compose.yml` interpolation and schema without starting containers (requires Docker Compose v2). Because `.env.example` intentionally leaves `POSTGRES_PASSWORD` blank, pass a disposable value on the command line:

```bash
cd stack-atlas/infra
POSTGRES_PASSWORD=local-validation-only docker compose --env-file .env.example config
```

Notice what happens if you omit `POSTGRES_PASSWORD` — Compose exits immediately with `set POSTGRES_PASSWORD in .env`. That fail-closed check prevents accidentally booting a database with an empty or default password.

Optional syntax checks when the corresponding binaries are installed locally:

```bash
# Build both multi-stage images
docker build -f stack-atlas/infra/Dockerfile.node -t tracewise-api:node stack-atlas/infra
docker build -f stack-atlas/infra/Dockerfile.python -t tracewise-api:python stack-atlas/infra

# Validate Caddyfile (inside the Caddy image if caddy is not installed on host)
docker run --rm -e DOMAIN=localhost -e ACME_EMAIL=dev@example.com \
  -v "$(pwd)/stack-atlas/infra/Caddyfile:/etc/caddy/Caddyfile:ro" \
  caddy:2-alpine caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
```

### Booting the full stack locally

```bash
cd stack-atlas/infra
cp .env.example .env
# Generate a local password and set POSTGRES_PASSWORD in .env (never commit .env):
openssl rand -base64 32
```

If ports `80` and `443` are already in use on your laptop, change `HTTP_PORT=8080` and `HTTPS_PORT=8443` in your local `.env`, then start the stack:

```bash
docker compose up --build
```

In a second terminal, inspect the health and readiness endpoints (`-k` accepts Caddy's local internal CA certificate on `localhost`):

```bash
curl -ksS https://localhost/health
curl -ksS https://localhost/ready
```

Tear down containers while **keeping** the database volume (`pgdata`), or wipe volumes too with `-v`:

```bash
docker compose down        # keeps pgdata and redisdata volumes
docker compose down -v     # deletes named volumes (destructive!)
```

## Learning exercises

### Exercise 1: Swap the app container from Node to Python and observe `/health` vs `/ready`

Both `app/server.mjs` and `app/main.py` implement the exact same HTTP contract. Prove that infrastructure stays stable when you swap runtimes behind the reverse proxy.

1. In a temporary copy of `docker-compose.yml` (or using a `docker-compose.override.yml` file you discard afterward), switch `app.build.dockerfile` from `Dockerfile.node` to `Dockerfile.python`, keep `PORT: "3000"` so Caddy's `reverse_proxy app:3000` needs no change, and update the `app` healthcheck to use `python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:3000/health', timeout=3)"`.
2. Validate the merged Compose config with `docker compose config` and start the stack with `docker compose up --build -d`.
3. Verify both endpoints return `200`:
   ```bash
   curl -ksS -i https://localhost/health
   curl -ksS -i https://localhost/ready
   ```
4. Stop Redis alone (`docker compose stop cache`) and re-run both requests. Confirm:
   - `/health` still returns `200` (the Python process itself is alive).
   - `/ready` returns `503` with `"checks": {"postgres": true, "cache": false}`.
5. Start Redis again (`docker compose start cache`) and confirm `/ready` recovers to `200` without restarting `app`.

### Exercise 2: Execute a backup and scratch-database restore drill

A backup pipeline only counts once you have restored from it into an empty database and verified the rows came back.

1. With the stack running (`docker compose up -d db`), create a sample table and insert a row inside Postgres:
   ```bash
   docker compose exec db psql -U tracewise -d tracewise \
     -c "CREATE TABLE IF NOT EXISTS drill (id serial PRIMARY KEY, note text NOT NULL);" \
     -c "INSERT INTO drill (note) VALUES ('survived backup and restore');"
   ```
2. Run `backup-postgres.sh` against the container (or run it inside a temporary `postgres:16-alpine` client container attached to the `internal` network with `BACKUP_DIR=/tmp/backups`), and verify both the `.sql.gz` file and its `.sha256` checksum exist and pass `sha256sum -c`.
3. Follow the restore steps at the top of [`backup-postgres.sh`](backup-postgres.sh) to create a separate scratch database named `tracewise_restore`, pipe `gunzip -c <dump>.sql.gz` into `psql -d tracewise_restore`, and query `SELECT * FROM drill;`. Confirm the row is present while the live `tracewise` database was never touched.
4. Test fail-closed error handling: run `PGUSER=tracewise bash stack-atlas/infra/backup-postgres.sh` with `PGDATABASE` unset and verify the script exits non-zero immediately without creating a partial file.

## Where to go next

- [../README.md](../README.md) — index of all seven runnable Stack Atlas labs.
- [../CATALOG.md](../CATALOG.md) — full 36-stack catalog, compatibility matrix, and five-question decision tree.
- [../BLUEPRINTS.md](../BLUEPRINTS.md) — copy-paste folder trees, bootstrap CLI commands, and Solo → Startup → High-Throughput scaling paths for every platform.
