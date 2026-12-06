# Pick a stack by what must work

Start with one sentence: **Who writes the data, who reads it, and must either work offline?** A portfolio, a private phone notebook, and a shared notebook might look identical, but only the third needs identity, a network service and cross-device conflict rules.

The combinations below are **design recipes**, not installed templates or a ranking. The [lab index](README.md) identifies the actual code. Avoid mixing every column permutation: a browser cannot open a server's SQLite file, a static host cannot execute Django, and a device cannot safely keep a privileged database credential.

| What you want to ship | Client → service → storage → runtime | Choose it because… | Switch when… |
|---|---|---|---|
| Portfolio or one-page event site | HTML/CSS → files → Pages or any static host | A URL can serve the entire site without an app process. | Authors need templates; use a generator. |
| Documentation with a few interactive diagrams | Astro + Markdown → static HTML + optional JS islands → CDN | Most articles need zero client JS. | A reader needs personalized server responses. |
| Editor-managed publication | WordPress → PHP-FPM → MariaDB behind nginx | Nondevelopers can schedule and edit stories. | A publication rarely changes and plugin maintenance costs more than rebuilding files. |
| Offline field reference | TypeScript + IndexedDB + service worker → HTTPS static host | The browser can keep records offline after installation. | Sharing is required; add identity, a sync API and conflict handling. |
| Forms and staff administration | Django templates + Django ORM → PostgreSQL → WSGI process | Constraints, migrations, forms and admin live together. | Native clients need the same operations; expose an API rather than rewrite the domain. |
| Small business booking service | Laravel + Blade → MySQL → PHP-FPM | Server validation and transactions protect reservations. | Availability changes live during checkout; add a push channel, not a new primary store. |
| Product dashboard for a TypeScript team | React + Vite → Fastify REST → PostgreSQL → container | Independent clients can consume one explicit API. | Only a few forms need interaction; server templates are cheaper. |
| Search-visible product catalog | Next.js → server-rendered routes → PostgreSQL → Node host | Pages can return searchable HTML and fresh inventory. | Inventory is static; prebuild and drop the database connection. |
| Reactive collaboration | Phoenix LiveView → Elixir process → PostgreSQL → long-lived host | Connected clients receive UI updates over a socket. | Offline editing matters more than live updates. |
| Android-only instrument or scanner | Kotlin + Compose → Room/SQLite → device | Native lifecycle, permissions and hardware integrations matter. | A shared iOS UI is a stronger requirement. |
| Android + iOS, React team | React Native + Expo → HTTPS API → PostgreSQL | Share screen logic while retaining native modules. | Required hardware has no suitable module; budget native work. |
| Android + iOS, custom visual interface | Flutter + Dart → local SQLite + sync API → server DB | Consistent rendering across platforms and offline drafts. | Deep OS-specific workflows dominate shared screens. |
| Mobile prototype with managed sync | Native SDK → Firebase Auth + Firestore → managed service | User sessions and reactive document reads need little server plumbing. | Joins, relational reporting or read-based charges become limiting. Test access rules per user. |
| Public API for mobile and partners | FastAPI + Pydantic → PostgreSQL → ASGI container | Typed payloads and OpenAPI make the contract inspectable. | CPU-heavy processing slows requests; enqueue a job and return its ID. |
| Small self-hosted service | Go net/http → SQLite on durable volume → systemd | One binary and a local file suit a single writer host. | Multiple independent hosts need writes; move the database off the host. |
| Enterprise transaction service | Spring Boot + JDBC → PostgreSQL → JVM container | Explicit transaction boundaries and mature integration tooling. | The team only needs a static page and a contact address. |
| Microsoft-oriented internal API | ASP.NET Core + EF Core → SQL Server → managed app host | Identity integration and existing operational skills reduce setup. | Licensing, hosting or team expertise favors another database. |
| Bursty event ingestion | API Gateway → Lambda → DynamoDB | Short stateless invocations scale without idle app processes. | Hot partition keys or relational queries undermine the data model. |
| Image conversion jobs | HTTP API → durable queue → worker → object storage | Slow jobs retry independently; large binaries stay out of the DB. | Volume is tiny and latency bounded; do it synchronously first. |
| Local analytics notebook | Python + DuckDB → Parquet files → laptop or scheduled batch | Scan columns without running an always-on warehouse. | Concurrent writers or multi-tenant query isolation become necessary. |
| Sensor history and alarms | MQTT broker → ingestion worker → TimescaleDB → Grafana | Time windows, retention and aggregation fit the queries. | You only need the latest value; use a simple keyed table. |
| Product search with typo tolerance | Web app → PostgreSQL source → indexing job → search index | Rebuildable indexes optimize search without owning transactions. | Exact matches or basic full-text already meet measured needs. |
| Multi-user chat | WebSocket client → persistent server → PostgreSQL; Redis pub/sub across instances | A durable message log survives missed pushes. | A feed polled every minute satisfies users; skip the socket tier. |
| Local desktop utility | Tauri + web UI → native commands → SQLite → desktop installer | Files and OS integration stay local. | Browser-only features suffice; avoid packaging and signing. |

## What to build first

1. **One reader, no writes:** serve a page. Inspect its network requests. Can a static host deliver every byte?
2. **One writer, one device:** save a record. Close the app and reopen it. Compare a bookmark in the web lab with a row in the Android lab: what happens if you clear site or app data?
3. **Two clients, shared records:** use two terminals against the API. Create a note in one, list it in the other, restart the server, and list again. Explain which process owns persistence.
4. **Make one deliberate swap:** replace SQLite in the API with PostgreSQL without changing the HTTP examples. Write a migration, test two concurrent inserts and restore a backup into an empty DB. Don't connect a phone directly to the database.
5. **Only then deploy:** identify how TLS terminates, where data survives a redeploy, how migrations run exactly once, and how you inspect a failed request. Add authentication and per-record authorization before storing anyone else's notes. Set a spending limit or alert on managed services.

## Worked decision: a college study-group notebook

If only one student keeps notes during lectures without Wi-Fi, choose a device database: no account, no server bill, no sync failures. If three students share notes, give the server canonical IDs; return the ID after an insert; fetch updates after reconnecting. If they must *all edit offline*, persist pending edits locally, assign a client operation ID for idempotent retries, and define what happens when two edits touch the same note. Adding a second database is not itself a sync strategy.

## Primary references

[MDN web platform](https://developer.mozilla.org/en-US/docs/Web) · [Android data layer](https://developer.android.com/topic/architecture/data-layer) · [SQLite: when to use it](https://sqlite.org/whentouse.html) · [PostgreSQL tutorial](https://www.postgresql.org/docs/current/tutorial.html) · [Django tutorial](https://docs.djangoproject.com/en/stable/intro/tutorial01/) · [Flutter](https://docs.flutter.dev/) · [FastAPI](https://fastapi.tiangolo.com/) · [DuckDB](https://duckdb.org/docs/)
