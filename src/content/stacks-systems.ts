import type {
  CompatibilityRule,
  LayerConcept,
  StackBlueprint,
  StackCategoryMeta,
  StackLearningStage,
} from './stacks.types'

export const STACK_CATEGORIES: StackCategoryMeta[] = [
  {
    id: 'website',
    refCode: 'C01',
    label: 'Websites & Static/3D',
    shortLabel: 'Websites',
    description:
      'Content sites, documentation hubs, marketing pages, and interactive WebGL/3D showcases served straight from a global CDN.',
    mentalModel:
      'Pre-render HTML, CSS, and assets at build time so the CDN edge answers requests in milliseconds with zero origin database hits.',
  },
  {
    id: 'webapp',
    refCode: 'C02',
    label: 'Full-Stack Web Apps & SaaS',
    shortLabel: 'Web Apps',
    description:
      'Authenticated multi-user products, dashboards, collaborative editors, and subscription SaaS platforms with rich browser state.',
    mentalModel:
      'Browser UI talks to an authenticated server boundary that enforces authorization, validates inputs, and persists state to an OLTP database.',
  },
  {
    id: 'mobile',
    refCode: 'C03',
    label: 'Android & Mobile Apps',
    shortLabel: 'Android & Mobile',
    description:
      'Native Android, iOS, and cross-platform mobile clients engineered for flaky networks, local storage, battery budgets, and push notifications.',
    mentalModel:
      'Treat the device database as the immediate UI source of truth and synchronize mutations asynchronously with a remote API.',
  },
  {
    id: 'backend',
    refCode: 'C04',
    label: 'Backend Servers & APIs',
    shortLabel: 'Backends & APIs',
    description:
      'HTTP, gRPC, and GraphQL services owning business invariants, authentication, rate limiting, webhooks, and external integrations.',
    mentalModel:
      'Stateless request handlers sit behind a reverse proxy, validate every boundary contract, and coordinate durable writes to databases and queues.',
  },
  {
    id: 'database',
    refCode: 'C05',
    label: 'Databases & Data Layers',
    shortLabel: 'Databases',
    description:
      'Transactional OLTP engines, embedded WAL databases, columnar OLAP analytics, time-series stores, and dedicated full-text search indexes.',
    mentalModel:
      'Pick one durable system of record first, then project specialized read models (cache, search, analytics) only when query physics demand it.',
  },
  {
    id: 'devops',
    refCode: 'C06',
    label: 'Servers, DevOps & Hosting',
    shortLabel: 'Servers & Infra',
    description:
      'Linux VPS topologies, container orchestration, edge runtimes, managed PaaS platforms, CI/CD pipelines, backups, and telemetry.',
    mentalModel:
      'Automate reproducible builds, TLS termination, health checks, and verified restores so deployments are boring and recoveries are practiced.',
  },
  {
    id: 'realtime-ai',
    refCode: 'C07',
    label: 'Realtime, Queues & AI',
    shortLabel: 'Realtime & AI',
    description:
      'Bidirectional WebSockets, durable background job pipelines, event streams, and retrieval-augmented LLM systems with token streaming.',
    mentalModel:
      'Decouple slow or bursty work from the HTTP request-response cycle using queues, pub/sub brokers, and streaming protocols.',
  },
  {
    id: 'desktop-iot',
    refCode: 'C08',
    label: 'Desktop & Hardware/IoT',
    shortLabel: 'Desktop & IoT',
    description:
      'Native local-first desktop utilities and constrained embedded microcontrollers publishing telemetry over lightweight binary protocols.',
    mentalModel:
      'Keep hardware/OS boundaries tight—compile small native runtimes, buffer locally against disconnects, and ingest telemetry through an explicit broker.',
  },
]

export const SYSTEMS_STACK_BLUEPRINTS: StackBlueprint[] = [
  // =========================================================================
  // DATABASE & DATA LAYERS (5)
  // =========================================================================
  {
    id: 'postgres-pgvector-redis',
    refCode: 'D01',
    name: 'PostgreSQL + PgBouncer + pgvector + Redis',
    tagline: 'The default production OLTP + cache + vector data tier for modern web backends.',
    category: 'database',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'online-only',
    cost: 'low-vps',
    primaryLanguages: ['SQL', 'PL/pgSQL'],
    pipeline: 'App Workers -> PgBouncer (tx pool) -> PostgreSQL 17 + pgvector | Redis (cache/rate-limit/locks)',
    summary:
      'A single battle-tested PostgreSQL primary handles relational integrity, JSONB documents, full-text search, and HNSW vector embeddings via pgvector. PgBouncer multiplexes thousands of short-lived app connections into a few dozen backend processes, while Redis absorbs hot read caching, sliding-window rate limits, and ephemeral coordination.',
    bestFor: [
      'SaaS backends needing strict ACID transactions alongside semantic search',
      'Multi-tenant APIs with spiky concurrency or serverless function fan-out',
      'Teams wanting one durable source of truth instead of five fragmented databases',
    ],
    chooseBecause:
      'PostgreSQL covers 95% of relational, JSON, geospatial, and vector workloads with unmatched reliability, and pairing it with PgBouncer + Redis removes the two earliest scaling bottlenecks: connection exhaustion and hot read latency.',
    switchWhen:
      'Analytical scans over billions of historical rows start starving OLTP buffer pools—offload reporting to ClickHouse or DuckDB over Parquet.',
    avoidIf:
      'You are building a single-node local utility or edge-local app where an embedded SQLite file eliminates all network hops and ops overhead.',
    layers: [
      {
        role: 'Routing / Edge',
        tech: 'PgBouncer (transaction pooling)',
        why: 'Multiplexes hundreds or thousands of client sockets onto a bounded pool of PostgreSQL backends to avoid fork/RAM exhaustion.',
      },
      {
        role: 'ORM / Driver',
        tech: 'psycopg3 / pgx / Drizzle / Prisma',
        why: 'Uses parameterized queries and prepared-statement-safe settings compatible with transaction pooling.',
      },
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL 17 + pgvector (HNSW)',
        why: 'Provides MVCC transactions, foreign keys, row-level security, JSONB, and approximate nearest-neighbor vector search in one ACID engine.',
      },
      {
        role: 'Cache / Queue',
        tech: 'Redis 7 / Valkey',
        why: 'Delivers sub-millisecond TTL caching, token-bucket rate limiting, distributed leases, and lightweight pub/sub.',
      },
      {
        role: 'Observability',
        tech: 'pg_stat_statements + pgBackRest / WAL-G',
        why: 'Exposes slow query digests, cache hit ratios, and continuous WAL archiving for point-in-time recovery (PITR).',
      },
    ],
    requestTrace: [
      'API handler checks Redis for cached authorization/read payload (`GET tenant:42:profile`).',
      'On cache miss, the driver borrows a virtual connection from PgBouncer in transaction mode.',
      'PgBouncer assigns a warm PostgreSQL backend for the duration of the SQL transaction.',
      'PostgreSQL executes an indexed relational + pgvector hybrid query inside MVCC snapshot isolation.',
      'On write, PostgreSQL appends to the WAL, fsyncs to disk, commits, and returns the row; the API invalidates or updates the Redis key.',
    ],
    starterCommands: [
      'docker compose up -d postgres pgbouncer redis',
      'psql "$DATABASE_URL" -c "CREATE EXTENSION IF NOT EXISTS vector; CREATE EXTENSION IF NOT EXISTS pg_stat_statements;"',
      'psql "$DATABASE_URL" -f migrations/0001_init.sql',
      'redis-cli -u "$REDIS_URL" ping',
    ],
    folderTree: `data-layer/
├── compose.yaml            # Postgres (pgvector image), PgBouncer, Redis
├── pgbouncer/
│   └── pgbouncer.ini       # pool_mode = transaction, max_client_conn
├── migrations/
│   ├── 0001_extensions.sql # pgvector, pg_stat_statements
│   └── 0002_core_schema.sql
├── scripts/
│   ├── backup-wal.sh       # pg_basebackup / pgBackRest snapshot
│   └── explain-audit.sql   # Top slow queries via pg_stat_statements
└── README.md`,
    localLabPath: 'stack-atlas/data',
    docs: [
      { label: 'PostgreSQL 17 Documentation', url: 'https://www.postgresql.org/docs/current/' },
      { label: 'PgBouncer Configuration', url: 'https://www.pgbouncer.org/config.html' },
      { label: 'pgvector Extension Guide', url: 'https://github.com/pgvector/pgvector' },
      { label: 'Redis Official Docs', url: 'https://redis.io/docs/latest/' },
    ],
    tags: ['postgresql', 'pgbouncer', 'pgvector', 'redis', 'oltp', 'acid', 'caching', 'vectors'],
    scores: { dx: 5, performance: 5, scalability: 5, opsSimplicity: 4, ecosystem: 5 },
  },
  {
    id: 'sqlite-wal-litestream',
    refCode: 'D02',
    name: 'SQLite (WAL Mode) + Litestream / Turso libSQL',
    tagline: 'Zero-latency embedded SQL with continuous S3 WAL replication or distributed edge replicas.',
    category: 'database',
    scale: ['solo', 'startup'],
    difficulty: 'beginner',
    offline: 'full',
    cost: 'low-vps',
    primaryLanguages: ['SQL'],
    pipeline: 'App Process (in-process SQLite WAL) -> Local NVMe SSD -> Litestream continuous WAL stream -> S3/R2',
    summary:
      'Running SQLite in Write-Ahead Logging (WAL) mode inside the same host as your API eliminates network round-trips completely—reads take microseconds and handle thousands of queries per second on a $5 VPS. Litestream continuously ships WAL frames to S3/R2 for point-in-time disaster recovery, or Turso libSQL adds multi-region embedded read replicas.',
    bestFor: [
      'Read-heavy SaaS apps, internal tools, and indie products on a single VPS',
      'Multi-tenant database-per-tenant architectures using libSQL/Turso',
      'Local-first or edge-replicated apps where sub-millisecond reads matter',
    ],
    chooseBecause:
      'Eliminating the database network hop makes N+1 queries nearly free, removes a separate DB server to patch, and gives you trivial file-level backups plus continuous WAL streaming.',
    switchWhen:
      'Sustained concurrent write throughput from multiple independent web servers exceeds single-writer lock budgets and requires multi-writer horizontal scaling.',
    avoidIf:
      'You run ephemeral stateless containers without persistent volumes and cannot use hosted libSQL/Turso.',
    layers: [
      {
        role: 'ORM / Driver',
        tech: 'better-sqlite3 / rusqlite / sqlite3 / Drizzle libSQL',
        why: 'Executes synchronous or pooled C-API calls directly in process memory with zero TCP serialization overhead.',
      },
      {
        role: 'Database / Storage',
        tech: 'SQLite 3 (PRAGMA journal_mode=WAL, synchronous=NORMAL)',
        why: 'Allows concurrent readers alongside a single writer while enforcing foreign keys and strict schemas.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Litestream daemon or Turso libSQL',
        why: 'Streams incremental WAL pages every second to S3/R2 object storage or syncs embedded replicas globally.',
      },
      {
        role: 'Observability',
        tech: 'PRAGMA wal_checkpoint + Litestream metrics',
        why: 'Monitors WAL file growth, busy timeout contention, and replication lag to object storage.',
      },
    ],
    requestTrace: [
      'Application boots and applies critical pragmas: `journal_mode=WAL`, `busy_timeout=5000`, `foreign_keys=ON`, `synchronous=NORMAL`.',
      'Concurrent HTTP read handlers query the local NVMe file directly without blocking each other.',
      'A write transaction acquires the brief `BEGIN IMMEDIATE` write lock and appends pages to `app.db-wal`.',
      'Litestream tails new WAL frames in the background and uploads compressed LTX segments to S3/R2.',
      'On fresh host bootstrap, `litestream restore` reconstructs the exact database file in seconds before systemd starts the app.',
    ],
    starterCommands: [
      'sqlite3 app.db "PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;"',
      'litestream replicate -config /etc/litestream.yml',
      'litestream restore -if-replica-exists -o /var/lib/app/app.db s3://my-bucket/app.db',
    ],
    folderTree: `sqlite-litestream/
├── litestream.yml          # Replica S3/R2 bucket, sync-interval, retention
├── schema/
│   ├── pragmas.sql         # WAL, busy_timeout, foreign_keys, cache_size
│   └── 0001_tables.sql     # STRICT tables & covering indexes
├── scripts/
│   ├── restore.sh          # Automated cold-start restore check
│   └── verify-integrity.sh # PRAGMA quick_check & restore drill
└── app.db                  # Local NVMe file (+ -wal and -shm sidecars)`,
    localLabPath: 'stack-atlas/data',
    docs: [
      { label: 'SQLite Write-Ahead Logging', url: 'https://www.sqlite.org/wal.html' },
      { label: 'Litestream Getting Started', url: 'https://litestream.io/getting-started/' },
      { label: 'Turso & libSQL Docs', url: 'https://docs.turso.tech/introduction' },
    ],
    tags: ['sqlite', 'wal', 'litestream', 'turso', 'libsql', 'embedded', 's3', 'vps'],
    scores: { dx: 5, performance: 5, scalability: 3, opsSimplicity: 5, ecosystem: 4 },
  },
  {
    id: 'duckdb-parquet-clickhouse',
    refCode: 'D03',
    name: 'DuckDB + Parquet / ClickHouse OLAP Analytics',
    tagline: 'Columnar vectorized analytics over S3 Parquet lakes and real-time event streams.',
    category: 'database',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'partial',
    cost: 'managed-usage',
    primaryLanguages: ['SQL', 'Python'],
    pipeline: 'App Events / CDC -> Partitioned Parquet on S3/R2 -> DuckDB (in-process OLAP) or ClickHouse (real-time dashboards)',
    summary:
      'Row-oriented OLTP databases choke when scanning 500M rows to compute funnel aggregations. Storing immutable analytical data as Zstandard-compressed Parquet files on S3/R2 lets DuckDB run vectorized SQL in-process for notebooks, exports, and BI jobs, while ClickHouse powers sub-second user-facing analytics dashboards at high concurrency.',
    bestFor: [
      'Product analytics, billing rollups, log exploration, and user-facing metrics dashboards',
      'ETL/ELT pipelines transforming gigabytes of CSV/JSON into queryable Parquet',
      'Decoupling heavy analytical queries from your production PostgreSQL primary',
    ],
    chooseBecause:
      'Columnar compression shrinks storage by 5-15x and vectorized execution scans only the columns a query touches, turning 45-second Postgres timeouts into 120ms responses.',
    switchWhen:
      'You need single-row transactional updates, unique constraints, or foreign-key integrity—never replace your OLTP source of truth with an OLAP store.',
    avoidIf:
      'Your total dataset fits comfortably under a few million rows and indexed PostgreSQL materialized views already finish in under 50ms.',
    layers: [
      {
        role: 'ORM / Driver',
        tech: 'DuckDB Python/Node SDK or ClickHouse HTTP/Native client',
        why: 'Streams Arrow record batches or parameterized SQL directly into dataframes, APIs, or BI tools.',
      },
      {
        role: 'Database / Storage',
        tech: 'Apache Parquet on S3/R2 + DuckDB / ClickHouse MergeTree',
        why: 'Stores data in compressed column chunks with min/max zone maps for aggressive partition and row-group pruning.',
      },
      {
        role: 'Cache / Queue',
        tech: 'Kafka / NATS / S3 Micro-batch Sink',
        why: 'Batches high-volume events into large chunks because columnar engines thrive on bulk inserts rather than single-row writes.',
      },
      {
        role: 'Observability',
        tech: 'ClickHouse system.query_log / DuckDB EXPLAIN ANALYZE',
        why: 'Measures bytes read, granules pruned, and memory spikes per analytical query.',
      },
    ],
    requestTrace: [
      'Ingestion worker buffers incoming events for 5-15 seconds or 50,000 rows instead of writing row-by-row.',
      'Worker flushes a Zstd-compressed Parquet file partitioned by `event_date=YYYY-MM-DD/` to S3/R2 (or batch-inserts into ClickHouse).',
      'Dashboard API issues a parameterized aggregation query filtered on partition keys and ordering columns.',
      'DuckDB/ClickHouse reads Parquet footer metadata, skips irrelevant row groups via min/max statistics, and scans only 3 needed columns.',
      'Vectorized SIMD execution aggregates millions of rows in milliseconds and returns compact JSON buckets to the chart UI.',
    ],
    starterCommands: [
      'duckdb analytics.duckdb -c "INSTALL httpfs; LOAD httpfs; SELECT count(*) FROM read_parquet(\'s3://bucket/events/dt=2026-*/*.parquet\');"',
      'docker run -d --name clickhouse -p 8123:8123 -p 9000:9000 clickhouse/clickhouse-server',
      'curl "http://localhost:8123/?query=SELECT+version()"',
    ],
    folderTree: `olap-analytics/
├── ingest/
│   └── flush_parquet.py    # Batches events into partitioned Parquet on S3/R2
├── sql/
│   ├── clickhouse_ddl.sql  # ReplacingMergeTree / SummingMergeTree + ORDER BY
│   └── duckdb_rollups.sql  # Daily cohorts & funnel aggregations
├── dbt/                    # Optional SQL transformation models
└── compose.yaml            # Local ClickHouse + MinIO S3 emulator`,
    docs: [
      { label: 'DuckDB Documentation', url: 'https://duckdb.org/docs/stable/' },
      { label: 'Apache Parquet Docs', url: 'https://parquet.apache.org/docs/' },
      { label: 'ClickHouse Documentation', url: 'https://clickhouse.com/docs' },
    ],
    tags: ['duckdb', 'parquet', 'clickhouse', 'olap', 'analytics', 'columnar', 'arrow', 's3'],
    scores: { dx: 4, performance: 5, scalability: 5, opsSimplicity: 4, ecosystem: 4 },
  },
  {
    id: 'timescaledb-grafana',
    refCode: 'D04',
    name: 'TimescaleDB + PostgreSQL + Grafana Time-Series',
    tagline: 'Hypertables, automatic compression, and continuous aggregates inside real PostgreSQL.',
    category: 'database',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'online-only',
    cost: 'low-vps',
    primaryLanguages: ['SQL'],
    pipeline: 'Metrics / Sensor Writers -> TimescaleDB Hypertables (time chunks + columnar compression) -> Continuous Aggregates -> Grafana',
    summary:
      'TimescaleDB extends standard PostgreSQL with automatic time-partitioned hypertables, 90%+ columnar compression on older chunks, retention policies, and incremental materialized rollups (continuous aggregates). Because it is still PostgreSQL, you can JOIN telemetry directly with relational metadata tables and visualize everything in Grafana.',
    bestFor: [
      'IoT telemetry, server infrastructure metrics, financial tick data, and energy monitoring',
      'Teams that already know SQL/PostgreSQL and want to avoid bespoke query languages',
      'Workloads combining high-rate timestamped measurements with relational device/customer tables',
    ],
    chooseBecause:
      'You keep full PostgreSQL SQL, JOINs, backups, and tooling while gaining automatic chunk partitioning, compression, and downsampling that vanilla tables cannot sustain.',
    switchWhen:
      'You ingest tens of millions of ephemeral infrastructure metric series per second where a specialized TSDB like VictoriaMetrics or Prometheus remote-write is cheaper per series.',
    avoidIf:
      'Your data is not naturally append-mostly along a time axis or has heavy random updates across historical chunks.',
    layers: [
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL + TimescaleDB Extension',
        why: 'Automatically splits time-series tables into time chunks, compresses cold chunks, and drops expired chunks cleanly without VACUUM bloat.',
      },
      {
        role: 'ORM / Driver',
        tech: 'PostgreSQL COPY / batched INSERT (pgx, psycopg3)',
        why: 'High-throughput binary COPY or multi-row inserts saturate ingestion without per-row round-trip overhead.',
      },
      {
        role: 'Client / UI',
        tech: 'Grafana Dashboards & Alerting',
        why: 'Native PostgreSQL/TimescaleDB data source supports `$__timeFilter()`, time-bucket macros, and threshold alerts.',
      },
      {
        role: 'Observability',
        tech: 'timescaledb_information.chunks + compression stats',
        why: 'Tracks chunk size, compression ratios, continuous aggregate refresh lag, and disk retention budgets.',
      },
    ],
    requestTrace: [
      'Collector batches 1,000 sensor readings and executes a single `COPY readings (ts, device_id, temp_c) FROM STDIN`.',
      'TimescaleDB routes rows automatically into the active 1-day hypertable chunk based on `ts`.',
      'Background policy refreshes the 5-minute continuous aggregate (`time_bucket(\'5 min\', ts)`) incrementally.',
      'Nightly compression job converts chunks older than 7 days into compressed columnar segments, cutting storage ~10x.',
      'Grafana queries the continuous aggregate joined with the relational `devices` table and renders live panels in <40ms.',
    ],
    starterCommands: [
      'docker run -d --name timescaledb -p 5432:5432 -e POSTGRES_PASSWORD=dev timescale/timescaledb:latest-pg17',
      'psql postgresql://postgres:dev@localhost:5432/postgres -c "CREATE EXTENSION IF NOT EXISTS timescaledb;"',
      'docker run -d --name grafana -p 3000:3000 grafana/grafana-oss',
    ],
    folderTree: `timeseries-stack/
├── compose.yaml            # TimescaleDB + Grafana with provisioned datasources
├── sql/
│   ├── 001_hypertables.sql # create_hypertable(), indexes on (device_id, ts DESC)
│   ├── 002_caggs.sql       # Continuous aggregates (5m, 1h rollups)
│   └── 003_policies.sql    # Compression (7d) & retention (365d) jobs
└── grafana/
    ├── datasources/pg.yaml
    └── dashboards/telemetry.json`,
    docs: [
      { label: 'TimescaleDB Documentation', url: 'https://docs.timescale.com/' },
      { label: 'Grafana Documentation', url: 'https://grafana.com/docs/grafana/latest/' },
      { label: 'PostgreSQL COPY Reference', url: 'https://www.postgresql.org/docs/current/sql-copy.html' },
    ],
    tags: ['timescaledb', 'postgresql', 'grafana', 'time-series', 'telemetry', 'hypertables', 'metrics'],
    scores: { dx: 4, performance: 5, scalability: 4, opsSimplicity: 4, ecosystem: 5 },
  },
  {
    id: 'meilisearch-postgres-sync',
    refCode: 'D05',
    name: 'Meilisearch / Typesense + PostgreSQL Source-of-Truth',
    tagline: 'Typo-tolerant, faceted sub-50ms search projected safely from a relational primary.',
    category: 'database',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'online-only',
    cost: 'low-vps',
    primaryLanguages: ['SQL', 'TypeScript', 'Rust'],
    pipeline: 'App Write -> PostgreSQL (TX + outbox) -> Sync Worker -> Meilisearch / Typesense -> Instant Search UI',
    summary:
      'PostgreSQL remains the authoritative system of record for inventory, permissions, and transactions, while Meilisearch or Typesense maintains a rebuildable inverted index tuned for prefix-as-you-type search, typo tolerance, synonyms, and faceted filtering. Writes flow through a transactional outbox so search never drifts silently from the database.',
    bestFor: [
      'E-commerce catalogs, documentation portals, marketplaces, and command palettes',
      'Apps needing typo tolerance, instant highlighting, and dynamic facet counts',
      'Teams wanting Elasticsearch-class UX without JVM cluster tuning overhead',
    ],
    chooseBecause:
      'Dedicated search engines deliver instant typo-tolerant ranking out of the box, and treating the index as a disposable projection of PostgreSQL keeps data integrity rock-solid.',
    switchWhen:
      'You need multi-petabyte log analytics, complex nested aggregations, or custom Lucene plugins—move to OpenSearch or Elasticsearch.',
    avoidIf:
      'Simple PostgreSQL `tsvector` + `pg_trgm` indexes already meet your latency and relevance needs without adding a second moving part.',
    layers: [
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL (System of Record) + Outbox Table',
        why: 'Guarantees ACID writes and atomically records search sync jobs in the exact same transaction.',
      },
      {
        role: 'Cache / Queue',
        tech: 'Outbox Sync Worker (polling / LISTEN-NOTIFY / queue)',
        why: 'Batches document upserts and deletes asynchronously so slow search indexing never blocks user writes.',
      },
      {
        role: 'Server / API',
        tech: 'Meilisearch or Typesense',
        why: 'Provides sub-50ms prefix search, typo tolerance, custom ranking rules, and scoped tenant API keys.',
      },
      {
        role: 'Auth / Security',
        tech: 'Scoped Search Tenant Tokens (JWT)',
        why: 'Enforces per-tenant filter predicates inside signed search tokens so browsers never see another workspace’s documents.',
      },
    ],
    requestTrace: [
      'User updates a product title; API commits the row update AND inserts a `search_outbox` record in one PostgreSQL transaction.',
      'Background sync worker claims a batch of outbox events and upserts denormalized JSON documents into Meilisearch/Typesense.',
      'Worker marks outbox rows processed; a nightly or on-demand reindex script can rebuild the entire index from PostgreSQL at any time.',
      'Browser receives a short-lived tenant-scoped search token from the API.',
      'As the user types, search queries hit Meilisearch/Typesense directly with typo tolerance and facet counts returning in <25ms.',
    ],
    starterCommands: [
      'docker run -d --name meilisearch -p 7700:7700 -e MEILI_MASTER_KEY=devMasterKey123 getmeili/meilisearch:latest',
      'curl -X POST http://localhost:7700/indexes/catalog/documents -H "Authorization: Bearer devMasterKey123" -H "Content-Type: application/json" --data-binary @seed.json',
      'curl -X POST http://localhost:7700/indexes/catalog/search -H "Authorization: Bearer devMasterKey123" -H "Content-Type: application/json" -d \'{"q":"postgrs"}\'',
    ],
    folderTree: `search-projection/
├── db/
│   └── 001_outbox.sql      # Transactional search_outbox table
├── worker/
│   ├── sync.ts             # Batched outbox consumer -> Meilisearch/Typesense
│   └── full-reindex.ts     # Zero-downtime swap-index rebuild from Postgres
├── config/
│   └── index-settings.json # searchableAttributes, filterableAttributes, synonyms
└── compose.yaml`,
    docs: [
      { label: 'Meilisearch Documentation', url: 'https://www.meilisearch.com/docs' },
      { label: 'Typesense Documentation', url: 'https://typesense.org/docs/' },
      { label: 'PostgreSQL Full Text Search', url: 'https://www.postgresql.org/docs/current/textsearch.html' },
    ],
    tags: ['meilisearch', 'typesense', 'search', 'postgresql', 'outbox', 'facets', 'typo-tolerance'],
    scores: { dx: 5, performance: 5, scalability: 4, opsSimplicity: 4, ecosystem: 4 },
  },

  // =========================================================================
  // SERVERS, DEVOPS & HOSTING (4)
  // =========================================================================
  {
    id: 'vps-caddy-systemd-compose',
    refCode: 'I01',
    name: 'Single VPS: Linux + Caddy + systemd + Docker Compose + Backups',
    tagline: 'Predictable flat-rate Linux hosting with automatic HTTPS, zero vendor lock-in, and verified restores.',
    category: 'devops',
    scale: ['solo', 'startup'],
    difficulty: 'beginner',
    offline: 'online-only',
    cost: 'low-vps',
    primaryLanguages: ['Bash', 'YAML', 'Dockerfile'],
    pipeline: 'DNS -> Linux Firewall (UFW) -> Caddy (auto TLS/HTTP3) -> Docker Compose / systemd App + DB -> Restic off-box Backups',
    summary:
      'A single well-configured Ubuntu/Debian VPS (4-16 GB RAM) can comfortably serve tens of thousands of daily users at a fraction of managed cloud prices. Caddy handles automatic Let’s Encrypt TLS and reverse proxying in 10 lines, Docker Compose or systemd manages process restarts, and scheduled Restic/Litestream backups ship encrypted snapshots off-box.',
    bestFor: [
      'Bootstrapped SaaS apps, side projects, APIs, and internal tools with predictable bills',
      'Engineers who want full root control, local NVMe speed, and zero surprise egress charges',
      'Teams avoiding Kubernetes complexity while keeping reproducible container deploys',
    ],
    chooseBecause:
      'One hardened Linux box with Caddy, Compose, and automated off-box backups takes an afternoon to master, costs $6-$40/month flat, and has almost zero hidden cloud failure modes.',
    switchWhen:
      'You require multi-region active-active failover, zero-downtime autoscaling across 10+ nodes, or strict compliance isolation per microservice.',
    avoidIf:
      'Nobody on the team is willing to own OS security updates, firewall rules, and periodic backup restore drills.',
    layers: [
      {
        role: 'Routing / Edge',
        tech: 'Caddy v2 Reverse Proxy',
        why: 'Provisions and renews Let’s Encrypt TLS certificates automatically, serves HTTP/3, and compresses static assets with minimal config.',
      },
      {
        role: 'Auth / Security',
        tech: 'UFW Firewall + SSH Key-Only + Fail2ban + unattended-upgrades',
        why: 'Closes every port except 80/443/SSH, blocks password brute force, and applies kernel/OS security patches automatically.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Docker Compose v2 + systemd timers/units',
        why: 'Isolates application and database containers with restart policies, resource caps, and clean log rotation.',
      },
      {
        role: 'Database / Storage',
        tech: 'Local NVMe Volume + Restic encrypted backups to S3/B2',
        why: 'Gives fast local disk I/O while ensuring hardware failure never causes permanent data loss.',
      },
      {
        role: 'Observability',
        tech: 'journalctl + Uptime Kuma / Healthchecks.io + node_exporter',
        why: 'Alerts immediately if disk fills up, a container restarts in a loop, or a nightly backup misses its dead-man switch.',
      },
    ],
    requestTrace: [
      'Client resolves DNS A/AAAA record to the VPS public IP and initiates a TLS 1.3 handshake.',
      'UFW permits TCP 443 and forwards packets to Caddy listening on the host network.',
      'Caddy terminates TLS using its auto-renewed Let’s Encrypt cert, strips untrusted forwarding headers, and proxies to `127.0.0.1:8080`.',
      'App container processes the request, writes to the local database volume, and logs structured JSON to stdout/journald.',
      'A systemd timer runs nightly `pg_dump`/snapshot -> `restic backup` to off-site object storage and pings a dead-man monitoring URL.',
    ],
    starterCommands: [
      'sudo ufw default deny incoming && sudo ufw allow 22/tcp && sudo ufw allow 80,443/tcp && sudo ufw enable',
      'docker compose -f compose.prod.yaml pull && docker compose -f compose.prod.yaml up -d --remove-orphans',
      'sudo systemctl enable --now app-backup.timer',
      'restic -r s3:s3.amazonaws.com/my-backups check',
    ],
    folderTree: `vps-infra/
├── Caddyfile               # Auto HTTPS, security headers, reverse_proxy
├── compose.prod.yaml       # App, DB, Redis bound to 127.0.0.1 only
├── systemd/
│   ├── app-backup.service  # pg_dump + restic encrypted upload
│   └── app-backup.timer    # OnCalendar=*-*-* 03:00:00
├── scripts/
│   ├── bootstrap-vps.sh    # Non-root user, UFW, Docker, unattended-upgrades
│   └── restore-drill.sh    # Verifies backup can actually restore cleanly
└── .env.example`,
    localLabPath: 'stack-atlas/infra',
    docs: [
      { label: 'Caddy Documentation', url: 'https://caddyserver.com/docs/' },
      { label: 'Docker Compose Docs', url: 'https://docs.docker.com/compose/' },
      { label: 'systemd.service Manual', url: 'https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html' },
      { label: 'Restic Backup Docs', url: 'https://restic.readthedocs.io/en/stable/' },
    ],
    tags: ['vps', 'linux', 'caddy', 'systemd', 'docker-compose', 'restic', 'backups', 'self-hosted'],
    scores: { dx: 4, performance: 5, scalability: 3, opsSimplicity: 4, ecosystem: 5 },
  },
  {
    id: 'docker-k8s-terraform-otel',
    refCode: 'I02',
    name: 'Cloud Containers: Docker + Kubernetes + Terraform + GitHub Actions + OpenTelemetry',
    tagline: 'Declarative multi-node container orchestration with IaC, CI/CD, and distributed tracing.',
    category: 'devops',
    scale: ['startup', 'enterprise'],
    difficulty: 'advanced',
    offline: 'online-only',
    cost: 'enterprise-cloud',
    primaryLanguages: ['HCL', 'YAML', 'Dockerfile'],
    pipeline: 'GitHub Actions (build/sign image) -> Managed K8s (EKS/GKE) via Terraform -> Ingress -> Pods -> OpenTelemetry Collector',
    summary:
      'The industry-standard enterprise platform stack. Terraform provisions VPCs, managed Kubernetes clusters, IAM roles, and managed databases reproducibly; GitHub Actions builds minimal multi-stage container images; Kubernetes orchestrates rolling deployments, autoscaling, and pod disruption budgets; and OpenTelemetry correlates traces, metrics, and logs across services.',
    bestFor: [
      'Growing engineering orgs (15+ engineers) operating multiple services across staging and prod',
      'Workloads requiring horizontal pod autoscaling, multi-AZ resilience, and zero-downtime rollouts',
      'Regulated environments needing auditable Infrastructure-as-Code and RBAC boundaries',
    ],
    chooseBecause:
      'Declarative infrastructure and standardized Kubernetes APIs let multiple squads deploy independently with strong reliability guardrails, autoscaling, and end-to-end observability.',
    switchWhen:
      'Platform maintenance consumes more engineering hours than product work—downgrade to a managed PaaS or single VPS until org scale justifies K8s.',
    avoidIf:
      'You are a solo founder or 3-person team shipping an early-stage CRUD app; Kubernetes adds weeks of operational tax you do not yet need.',
    layers: [
      {
        role: 'Routing / Edge',
        tech: 'Cloud Load Balancer + Kubernetes Gateway API / Ingress',
        why: 'Distributes TLS traffic across availability zones and routes paths/hosts dynamically as pods scale.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Multi-stage Docker + Managed Kubernetes (GKE / EKS)',
        why: 'Schedules immutable containers with liveness/readiness probes, HPA autoscaling, and rolling updates.',
      },
      {
        role: 'Auth / Security',
        tech: 'Terraform IAM + Workload Identity + External Secrets',
        why: 'Eliminates static long-lived cloud keys by binding short-lived OIDC identities directly to Kubernetes service accounts.',
      },
      {
        role: 'Observability',
        tech: 'OpenTelemetry Collector + Prometheus + Grafana Tempo/Loki',
        why: 'Propagates W3C `traceparent` headers across services so slow requests can be debugged from edge to SQL query.',
      },
    ],
    requestTrace: [
      'Developer merges PR; GitHub Actions runs tests, builds a distroless Docker image, scans CVEs, and pushes by immutable digest.',
      'CD workflow updates the Kustomize/Helm manifest and triggers a rolling Kubernetes Deployment across multiple zones.',
      'Cloud Load Balancer routes HTTPS traffic to healthy pods passing `/readyz` checks.',
      'Application emits OpenTelemetry spans and structured logs containing `trace_id` to the cluster OTel Collector.',
      'HorizontalPodAutoscaler adds replicas when CPU or request queue depth crosses configured SLO thresholds.',
    ],
    starterCommands: [
      'terraform -chdir=infra/envs/prod init && terraform -chdir=infra/envs/prod plan',
      'docker buildx build --platform linux/amd64 -t ghcr.io/org/api:sha-abc123 --push .',
      'kubectl apply -k k8s/overlays/prod && kubectl rollout status deploy/api -n prod',
    ],
    folderTree: `cloud-platform/
├── .github/workflows/
│   └── ci-cd.yaml          # Test, multi-stage build, Trivy scan, deploy
├── infra/
│   ├── modules/            # Reusable VPC, EKS/GKE, RDS Terraform modules
│   └── envs/prod/main.tf   # Remote state + locked provider versions
├── k8s/
│   ├── base/               # Deployment, Service, HPA, PDB manifests
│   └── overlays/prod/      # Env-specific patches & ExternalSecrets
└── otel/
    └── collector.yaml      # Traces, metrics & logs export pipeline`,
    localLabPath: 'stack-atlas/infra',
    docs: [
      { label: 'Kubernetes Documentation', url: 'https://kubernetes.io/docs/home/' },
      { label: 'Terraform Documentation', url: 'https://developer.hashicorp.com/terraform/docs' },
      { label: 'GitHub Actions Docs', url: 'https://docs.github.com/en/actions' },
      { label: 'OpenTelemetry Docs', url: 'https://opentelemetry.io/docs/' },
    ],
    tags: ['kubernetes', 'docker', 'terraform', 'github-actions', 'opentelemetry', 'cloud', 'iac', 'devops'],
    scores: { dx: 3, performance: 5, scalability: 5, opsSimplicity: 2, ecosystem: 5 },
  },
  {
    id: 'cloudflare-workers-d1-r2',
    refCode: 'I03',
    name: 'Edge & Serverless: Cloudflare Workers/Pages + D1 + R2 + Queues',
    tagline: 'Globally distributed V8 isolates with zero cold starts, SQLite at the edge, and zero-egress object storage.',
    category: 'devops',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'online-only',
    cost: 'free-tier',
    primaryLanguages: ['TypeScript', 'SQL'],
    pipeline: 'Global Edge PoP -> Cloudflare Workers (Hono) -> D1 (SQLite) + R2 (S3-compat blobs) + Queues (async consumers)',
    summary:
      'Instead of booting containers in one region, Cloudflare Workers execute lightweight V8 isolates across 300+ edge locations with near-zero cold start latency. Bound natively to D1 (managed SQLite), R2 (zero-egress object storage), KV, and Queues, you get an entire globally routed serverless backend with no servers to patch and generous free/usage tiers.',
    bestFor: [
      'API gateways, webhooks, auth proxies, public media pipelines, and globally accessed SaaS tools',
      'Spiky or bursty workloads that sit idle overnight and scale instantly during traffic spikes',
      'Asset-heavy products where S3 egress fees would otherwise dominate the cloud bill',
    ],
    chooseBecause:
      'Zero idle server cost, instant global TLS/DDoS protection, zero R2 bandwidth egress fees, and native bindings make deployment a single `wrangler deploy` command.',
    switchWhen:
      'You need heavy CPU/GPU processing, native Linux binaries (FFmpeg, headless Chrome, Python ML wheels), or long-running stateful sockets beyond isolate CPU/memory limits.',
    avoidIf:
      'Your backend depends on complex relational write concurrency across regions or non-JS/Wasm native libraries.',
    layers: [
      {
        role: 'Routing / Edge',
        tech: 'Cloudflare Edge Network + Pages',
        why: 'Terminates TLS, blocks DDoS, caches static assets, and invokes Workers in the PoP closest to the user.',
      },
      {
        role: 'Server / API',
        tech: 'Cloudflare Workers + Hono',
        why: 'Runs Web-standard Fetch API handlers in V8 isolates with sub-millisecond startup and typed RPC routes.',
      },
      {
        role: 'Database / Storage',
        tech: 'Cloudflare D1 (SQLite) + R2 Object Storage',
        why: 'Pairs relational SQL storage with S3-compatible blob storage charging $0 for outbound bandwidth.',
      },
      {
        role: 'Cache / Queue',
        tech: 'Cloudflare Queues + Workers KV / Durable Objects',
        why: 'Buffers async background jobs with automatic retries and gives strongly consistent coordination via Durable Objects.',
      },
      {
        role: 'Observability',
        tech: 'Wrangler Tail + Workers Logs & Analytics Engine',
        why: 'Streams live edge invocations, error rates, and CPU timing metrics directly from edge PoPs.',
      },
    ],
    requestTrace: [
      'User sends an HTTPS request; Anycast BGP routes it to the nearest Cloudflare edge PoP.',
      'Worker isolate executes Hono middleware, validates JWT/session, and queries D1 via its bound `env.DB` handle.',
      'For file uploads, the Worker streams the body directly to R2 (`env.BUCKET.put`) or issues a presigned URL.',
      'Slow follow-up work (email, webhook delivery) is enqueued onto `env.JOBS.send(payload)` before returning HTTP 202.',
      'A dedicated Queue consumer Worker drains batches with exponential backoff and dead-letter routing.',
    ],
    starterCommands: [
      'npm create cloudflare@latest my-edge-app -- --framework=hono',
      'npx wrangler d1 create app-db && npx wrangler r2 bucket create app-media',
      'npx wrangler d1 migrations apply app-db --local && npx wrangler dev',
      'npx wrangler deploy',
    ],
    folderTree: `edge-stack/
├── wrangler.toml           # D1, R2, Queue & KV bindings per environment
├── migrations/
│   └── 0001_initial.sql    # D1 SQLite migrations
├── src/
│   ├── index.ts            # Hono fetch handler + queue consumer export
│   ├── routes/             # Typed API routes
│   └── consumers/jobs.ts   # Async queue batch processor
└── package.json`,
    docs: [
      { label: 'Cloudflare Workers Docs', url: 'https://developers.cloudflare.com/workers/' },
      { label: 'Cloudflare D1 Docs', url: 'https://developers.cloudflare.com/d1/' },
      { label: 'Cloudflare R2 Docs', url: 'https://developers.cloudflare.com/r2/' },
      { label: 'Cloudflare Queues Docs', url: 'https://developers.cloudflare.com/queues/' },
    ],
    tags: ['cloudflare', 'workers', 'd1', 'r2', 'queues', 'serverless', 'edge', 'hono'],
    scores: { dx: 5, performance: 5, scalability: 5, opsSimplicity: 5, ecosystem: 4 },
  },
  {
    id: 'paas-fly-railway-neon',
    refCode: 'I04',
    name: 'Managed PaaS: Fly.io / Railway / Vercel + Managed Postgres + Upstash',
    tagline: 'Git-push production deployments combining managed runtimes, serverless Postgres, and HTTP Redis.',
    category: 'devops',
    scale: ['solo', 'startup'],
    difficulty: 'beginner',
    offline: 'online-only',
    cost: 'managed-usage',
    primaryLanguages: ['TypeScript', 'Python', 'Go', 'Dockerfile'],
    pipeline: 'Git Push -> Vercel (web) + Fly.io / Railway (containers & workers) -> Neon / Supabase Postgres + Upstash Redis',
    summary:
      'Modern managed PaaS platforms eliminate Linux sysadmin work without locking you into heavyweight Kubernetes. Ship frontends on Vercel or Cloudflare Pages, run long-lived Dockerized APIs and workers on Fly.io or Railway, and attach managed PostgreSQL (Neon/Supabase/RDS) with automated PITR backups plus Upstash Redis.',
    bestFor: [
      'Product-focused startups shipping fast without a dedicated DevOps/SRE hire',
      'Full-stack apps needing preview environments per pull request and instant rollbacks',
      'Teams running both web apps and long-lived background workers from standard Dockerfiles',
    ],
    chooseBecause:
      'Every piece stays portable via standard Dockerfiles and PostgreSQL connection strings while offloading TLS, zero-downtime deploys, PR database branches, and automated backups.',
    switchWhen:
      'Monthly PaaS seat/compute markups exceed $2,000-$5,000/month and migrating steady workloads to bare VPS or cloud VMs yields substantial savings.',
    avoidIf:
      'You require strict private VPC peering, custom kernel modules, or air-gapped on-premise hosting.',
    layers: [
      {
        role: 'Routing / Edge',
        tech: 'Vercel Edge / Fly Proxy',
        why: 'Provides automatic HTTPS, preview URLs per PR, and smart regional routing with zero reverse-proxy config.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Fly.io Machines or Railway Services (Dockerfile)',
        why: 'Runs any language or background worker continuously without serverless timeout limits.',
      },
      {
        role: 'Database / Storage',
        tech: 'Neon / Managed PostgreSQL (built-in pooler + branching)',
        why: 'Handles automated backups, read replicas, connection pooling, and copy-on-write staging branches.',
      },
      {
        role: 'Cache / Queue',
        tech: 'Upstash Redis & QStash',
        why: 'Offers per-request serverless pricing and REST/TLS Redis access from both edge and container runtimes.',
      },
      {
        role: 'Observability',
        tech: 'Platform Log Drains + Sentry + Better Stack',
        why: 'Captures uncaught exceptions, HTTP latency percentiles, and uptime alerts with minimal setup.',
      },
    ],
    requestTrace: [
      'Pushing to `main` triggers automatic CI checks, container build, and blue-green/rolling deployment on Fly.io or Railway.',
      'Platform health check verifies `/healthz` returns HTTP 200 before shifting live traffic to the new release.',
      'API connects over TLS to Neon’s pooled PostgreSQL endpoint (`-pooler`) and caches hot reads in Upstash Redis.',
      'Structured stdout logs stream automatically into the platform dashboard and external log drain.',
      'If error rates spike, a single CLI command or UI click rolls traffic back to the previous immutable release.',
    ],
    starterCommands: [
      'fly launch --no-deploy && fly secrets set DATABASE_URL=... UPSTASH_REDIS_REST_URL=...',
      'fly deploy --ha=false',
      'railway init && railway up',
    ],
    folderTree: `paas-app/
├── Dockerfile              # Standard portable multi-stage build
├── fly.toml                # HTTP checks, regions, concurrency limits
├── railway.json            # Optional Railway build/deploy schema
├── src/
│   ├── server.ts           # HTTP server exposing /healthz
│   └── worker.ts           # Separate process group for background jobs
└── .env.example`,
    docs: [
      { label: 'Fly.io Documentation', url: 'https://fly.io/docs/' },
      { label: 'Railway Documentation', url: 'https://docs.railway.com/' },
      { label: 'Neon Postgres Docs', url: 'https://neon.tech/docs/introduction' },
      { label: 'Upstash Redis Docs', url: 'https://upstash.com/docs/redis/overall/getstarted' },
    ],
    tags: ['paas', 'fly.io', 'railway', 'vercel', 'neon', 'upstash', 'managed-postgres', 'docker'],
    scores: { dx: 5, performance: 4, scalability: 4, opsSimplicity: 5, ecosystem: 5 },
  },

  // =========================================================================
  // REALTIME, QUEUES & AI (3)
  // =========================================================================
  {
    id: 'websockets-redis-postgres',
    refCode: 'R01',
    name: 'Realtime Chat & Presence: WebSockets + Redis Pub/Sub + PostgreSQL',
    tagline: 'Horizontally scalable bidirectional messaging backed by durable relational history.',
    category: 'realtime-ai',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'partial',
    cost: 'low-vps',
    primaryLanguages: ['TypeScript', 'Go', 'SQL'],
    pipeline: 'Clients (WS) -> Stateless WS Gateways -> Redis Pub/Sub & Streams (fan-out/presence) + PostgreSQL (durable history)',
    summary:
      'WebSocket servers hold persistent TCP connections, so scaling beyond one instance breaks naive in-memory room maps. This pattern separates durable state (PostgreSQL stores ordered messages with idempotency keys) from cross-node fan-out and ephemeral presence (Redis Pub/Sub + TTL heartbeats), allowing any node to broadcast cleanly to every connected client.',
    bestFor: [
      'Team chat, live customer support widgets, collaborative notifications, and multiplayer lobbies',
      'Live order-book, auction, or dispatch tracking screens needing sub-100ms updates',
      'Apps that must recover missed messages cleanly after mobile network drops',
    ],
    chooseBecause:
      'Separating persistence (PostgreSQL) from fan-out (Redis) keeps WebSocket gateways stateless enough to scale horizontally and survive rolling deploys without losing chat history.',
    switchWhen:
      'You need rich conflict-free document co-editing (CRDTs like Yjs/Automerge) or sub-frame binary game networking over WebRTC/UDP.',
    avoidIf:
      'Updates are strictly one-way from server to browser (notifications, AI token streams)—use Server-Sent Events (SSE) instead of WebSockets for simpler HTTP proxying.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'WebSocket Client with Exponential Backoff + Cursor Sync',
        why: 'Reconnects automatically with jitter and requests missed messages since `last_seq_id` so drops never leave silent gaps.',
      },
      {
        role: 'Server / API',
        tech: 'Node (ws / Socket.IO) or Go (gorilla/coder websocket)',
        why: 'Handles TLS upgrade, JWT authentication at handshake, ping/pong liveness, and backpressure limits per socket.',
      },
      {
        role: 'Cache / Queue',
        tech: 'Redis Pub/Sub + Presence Hash/TTL Keys',
        why: 'Fans out room events across all gateway replicas in milliseconds and expires stale online indicators automatically.',
      },
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL (messages with monotonic ID + client_msg_id)',
        why: 'Guarantees ordered durable message history and prevents duplicates when flaky mobile clients retry sends.',
      },
    ],
    requestTrace: [
      'Client connects over `wss://`, authenticates via short-lived token, and joins `room:general`; gateway subscribes to Redis channel `room:general`.',
      'User sends a message containing a client-generated UUID (`client_msg_id`) for idempotency.',
      'Gateway validates room membership and inserts the message into PostgreSQL (`ON CONFLICT DO NOTHING`), receiving an authoritative sequence ID.',
      'Gateway publishes the committed event payload to Redis Pub/Sub `room:general`.',
      'Every WS gateway replica receives the Redis broadcast and pushes the frame to its locally connected room sockets; disconnected clients catch up via `GET /rooms/:id/messages?after=seq`.',
    ],
    starterCommands: [
      'docker compose up -d postgres redis',
      'npm install ws ioredis pg zod',
      'npx tsx src/ws-gateway.ts',
    ],
    folderTree: `realtime-chat/
├── src/
│   ├── ws-gateway.ts       # Upgrade auth, heartbeat, backpressure guards
│   ├── pubsub.ts           # Redis publisher + dedicated subscriber client
│   ├── presence.ts         # Heartbeat TTL keys for online/typing state
│   └── routes/history.ts   # Cursor-based catch-up REST endpoint
├── migrations/
│   └── 001_messages.sql    # (room_id, seq) index + unique client_msg_id
└── compose.yaml`,
    docs: [
      { label: 'MDN WebSockets API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API' },
      { label: 'Redis Pub/Sub Docs', url: 'https://redis.io/docs/latest/develop/pubsub/' },
      { label: 'Socket.IO Redis Adapter', url: 'https://socket.io/docs/v4/redis-adapter/' },
      { label: 'PostgreSQL Indexing Docs', url: 'https://www.postgresql.org/docs/current/indexes.html' },
    ],
    tags: ['websockets', 'redis', 'pubsub', 'realtime', 'chat', 'presence', 'postgresql'],
    scores: { dx: 4, performance: 5, scalability: 5, opsSimplicity: 3, ecosystem: 5 },
  },
  {
    id: 'event-queue-workers-r2',
    refCode: 'R02',
    name: 'Async Media & Job Pipelines: HTTP API + BullMQ/NATS/Kafka + Workers + S3/R2',
    tagline: 'Resilient background processing for heavy media, webhooks, emails, and billing jobs.',
    category: 'realtime-ai',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'online-only',
    cost: 'low-vps',
    primaryLanguages: ['TypeScript', 'Python', 'Go'],
    pipeline: 'Client -> Direct Presigned Upload to S3/R2 -> API enqueues Job -> BullMQ / NATS JetStream / Kafka -> Idempotent Workers -> DB + S3/R2',
    summary:
      'Never transcode video, render PDFs, call flaky third-party webhooks, or import 100k CSV rows inside an HTTP request handler. The API validates the request, uploads large binary payloads directly to S3/R2 via presigned URLs, enqueues a lightweight job reference onto BullMQ (Redis), NATS JetStream, or Kafka, and returns immediately while dedicated workers process jobs with retries, backoff, and dead-letter queues.',
    bestFor: [
      'Video/image transcoding, thumbnail generation, OCR, and PDF/export pipelines',
      'Outbound webhook delivery, transactional emails, and third-party API syncs',
      'Bulk imports, billing invoice runs, and scheduled recurring jobs',
    ],
    chooseBecause:
      'Decoupling ingestion from execution protects API p99 latency, lets you scale CPU/memory-heavy workers independently, and makes transient failures automatically recoverable.',
    switchWhen:
      'Simple Postgres-backed queues (pg-boss / River) are sufficient at lower throughput and save you from running Redis or Kafka; upgrade to Kafka only when multiple independent consumer groups need replayable high-throughput event logs.',
    avoidIf:
      'The operation completes reliably in under 50ms in-process—unnecessary async indirection complicates UX and debugging.',
    layers: [
      {
        role: 'Server / API',
        tech: 'Stateless HTTP API (Presigned URLs + Job Producer)',
        why: 'Keeps large binary uploads off API RAM and returns `202 Accepted` with a trackable job ID in milliseconds.',
      },
      {
        role: 'Cache / Queue',
        tech: 'BullMQ (Redis) / NATS JetStream / Apache Kafka',
        why: 'Provides durable job queues, visibility timeouts, exponential retry backoff, rate limiting, and dead-letter queues.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Dedicated Worker Pool (Docker / Autoscaled Containers)',
        why: 'Isolates CPU-heavy tasks (FFmpeg, Sharp, PDF rendering) so worker spikes never starve web traffic.',
      },
      {
        role: 'Database / Storage',
        tech: 'S3 / Cloudflare R2 + PostgreSQL Job State Table',
        why: 'Stores large immutable media artifacts cheaply while tracking user-visible job progress and idempotency keys in SQL.',
      },
      {
        role: 'Observability',
        tech: 'Queue Depth Metrics + Dead-Letter Queue (DLQ) Alerts',
        why: 'Catches stuck consumers, poison-pill payloads, and growing backlog lag before users notice delays.',
      },
    ],
    requestTrace: [
      'Client requests an upload slot; API authenticates the user and returns a short-lived S3/R2 presigned `PUT` URL.',
      'Client uploads the raw 400MB video directly to object storage without touching API server bandwidth.',
      'Client notifies `/jobs/transcode`; API records a `queued` job in PostgreSQL and pushes `{ jobId, objectKey }` to BullMQ/NATS.',
      'A worker pulls the job, streams the source object from R2, runs FFmpeg/processing, uploads outputs, and updates PostgreSQL atomically.',
      'If the worker crashes mid-run, the queue visibility timeout expires and another worker safely retries using idempotent output keys.',
    ],
    starterCommands: [
      'docker compose up -d redis minio postgres',
      'npm install bullmq ioredis @aws-sdk/client-s3 @aws-sdk/s3-request-presigner',
      'npx tsx src/worker.ts',
    ],
    folderTree: `async-pipeline/
├── src/
│   ├── api/uploads.ts      # Presigned S3/R2 PUT URLs + job creation
│   ├── queues/media.ts     # Queue config, retry backoff & DLQ rules
│   ├── workers/
│   │   └── transcode.ts    # Idempotent consumer with concurrency cap
│   └── lib/storage.ts      # S3/R2 client helpers
└── compose.yaml`,
    docs: [
      { label: 'BullMQ Documentation', url: 'https://docs.bullmq.io/' },
      { label: 'NATS JetStream Docs', url: 'https://docs.nats.io/nats-concepts/jetstream' },
      { label: 'Apache Kafka Documentation', url: 'https://kafka.apache.org/documentation/' },
      { label: 'Cloudflare R2 Presigned URLs', url: 'https://developers.cloudflare.com/r2/api/s3/presigned-urls/' },
    ],
    tags: ['bullmq', 'nats', 'kafka', 'queues', 'workers', 's3', 'r2', 'async', 'media'],
    scores: { dx: 4, performance: 5, scalability: 5, opsSimplicity: 3, ecosystem: 5 },
  },
  {
    id: 'ai-rag-pgvector-sse',
    refCode: 'R03',
    name: 'Production AI & RAG App: FastAPI/Next.js + Postgres pgvector + Streaming SSE',
    tagline: 'Grounded hybrid retrieval, citation-backed LLM streaming, and automated evaluation harnesses.',
    category: 'realtime-ai',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'online-only',
    cost: 'managed-usage',
    primaryLanguages: ['Python', 'TypeScript', 'SQL'],
    pipeline: 'Ingestion Worker (chunk/embed) -> PostgreSQL (pgvector + tsvector) -> FastAPI / Next.js Route -> LLM API -> SSE Token Stream',
    summary:
      'Production AI apps succeed or fail on retrieval quality, latency-to-first-token, and tenant data isolation—not prompt tricks alone. Documents are chunked and indexed offline into PostgreSQL using both pgvector (semantic similarity) and `tsvector` (exact keyword match) with Reciprocal Rank Fusion (RRF), scoped strictly by `tenant_id`, and streamed to the browser over Server-Sent Events (SSE) with verifiable source citations.',
    bestFor: [
      'Enterprise knowledge assistants, docs copilots, legal/support search, and grounded chat UIs',
      'Structured extraction and classification workflows with audit trails and citations',
      'Teams wanting RAG inside their existing PostgreSQL permissions model instead of a separate vector vendor',
    ],
    chooseBecause:
      'Hybrid SQL + pgvector enforces row-level tenant permissions at query time, SSE works effortlessly through every CDN/proxy, and storing prompts, retrieved chunks, and token usage enables real regression evals.',
    switchWhen:
      'You index hundreds of millions of high-dimensional vectors requiring distributed sharded ANN clusters (e.g., Qdrant, Vespa, or Turbopuffer).',
    avoidIf:
      'A deterministic search query, rule engine, or simple SQL filter solves the user problem faster, cheaper, and without hallucination risk.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'Next.js / React Streaming Chat + Citation Drawer',
        why: 'Consumes `text/event-stream` incrementally so users see the first token in <500ms and can click inline source snippets.',
      },
      {
        role: 'Server / API',
        tech: 'FastAPI (Python) or Next.js Route Handlers (SSE)',
        why: 'Orchestrates query rewriting, hybrid retrieval, prompt assembly, token budget caps, and structured SSE streaming.',
      },
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL + pgvector (HNSW) + tsvector',
        why: 'Combines semantic vector search, exact lexical BM25/tsvector matching, and strict `WHERE tenant_id = $1` ACL filtering in one query.',
      },
      {
        role: 'Cache / Queue',
        tech: 'Async Ingestion Worker + Embedding Cache',
        why: 'Parses PDFs/Markdown, chunks with overlap, and re-embeds only changed documents via content hashes.',
      },
      {
        role: 'Observability',
        tech: 'Golden Eval Dataset + Latency/Token/Cost Telemetry',
        why: 'Tracks retrieval recall@k, citation faithfulness, time-to-first-token (TTFT), and per-tenant LLM spend.',
      },
    ],
    requestTrace: [
      'Ingestion pipeline parses uploaded docs, splits them into 400-800 token chunks with metadata, computes embeddings, and upserts into PostgreSQL.',
      'User submits a question; API verifies auth, applies per-user token/rate limits, and embeds the query.',
      'PostgreSQL runs hybrid search (pgvector cosine distance + `tsvector` full-text rank fused via RRF) filtered strictly by user ACLs.',
      'Server builds a grounded prompt with numbered chunk citations and opens an upstream streaming request to the LLM provider.',
      'Tokens stream back to the browser via Server-Sent Events (`Content-Type: text/event-stream`) while final usage metrics and retrieved chunk IDs are logged for evals.',
    ],
    starterCommands: [
      'docker compose up -d postgres',
      'uv add fastapi uvicorn psycopg pgvector httpx openai',
      'uvicorn app.main:app --reload --port 8000',
    ],
    folderTree: `ai-rag-app/
├── app/
│   ├── main.py             # FastAPI SSE /chat/stream endpoint
│   ├── ingest/chunker.py   # Document parser, overlap chunker & hash dedupe
│   ├── retrieval/hybrid.py # pgvector + tsvector RRF query with tenant ACL
│   └── evals/run_evals.py  # Golden Q&A retrieval recall & faithfulness suite
├── sql/
│   └── 001_chunks.sql      # vector(1536), HNSW index & GIN tsvector index
└── web/                    # Next.js / React SSE consumer UI`,
    docs: [
      { label: 'FastAPI Documentation', url: 'https://fastapi.tiangolo.com/' },
      { label: 'Next.js Documentation', url: 'https://nextjs.org/docs' },
      { label: 'pgvector Extension Guide', url: 'https://github.com/pgvector/pgvector' },
      { label: 'MDN Server-Sent Events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events' },
    ],
    tags: ['ai', 'rag', 'pgvector', 'sse', 'fastapi', 'nextjs', 'llm', 'hybrid-search'],
    scores: { dx: 4, performance: 4, scalability: 4, opsSimplicity: 4, ecosystem: 5 },
  },

  // =========================================================================
  // DESKTOP & HARDWARE / IoT (2)
  // =========================================================================
  {
    id: 'tauri-rust-react-sqlite',
    refCode: 'X01',
    name: 'Local-First Desktop: Tauri v2 + Rust + React/TypeScript + SQLite',
    tagline: 'Tiny native installers, Rust system safety, web UI velocity, and instant local SQLite storage.',
    category: 'desktop-iot',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'full',
    cost: 'free-tier',
    primaryLanguages: ['Rust', 'TypeScript', 'SQL'],
    pipeline: 'React/TS WebView UI -> Typed Tauri IPC Commands -> Rust Core (filesystem/crypto/OS APIs) -> Local SQLite (WAL)',
    summary:
      'Tauri v2 pairs your OS’s native WebView with a compiled Rust backend, producing 5-15 MB installers and ~40 MB RAM footprints instead of bundling a 150 MB Chromium binary per app. React + TypeScript owns the interactive UI while Rust handles typed IPC commands, SQLite persistence, OS keychain secrets, file watching, and signed auto-updates.',
    bestFor: [
      'Developer tools, local-first notes/PKM apps, database GUIs, and offline productivity suites',
      'Utilities needing native filesystem access, system trays, global shortcuts, and low memory usage',
      'Teams wanting cross-platform macOS, Windows, and Linux binaries from one codebase',
    ],
    chooseBecause:
      'You keep modern React/CSS UI ergonomics while getting Rust’s memory efficiency, small download sizes, native OS capabilities, and zero-latency offline SQLite storage.',
    switchWhen:
      'Identical pixel-for-pixel WebView rendering across older Linux/Windows WebViews becomes a blocker and bundling a pinned Chromium engine (Electron) is worth the RAM/size trade-off.',
    avoidIf:
      'Your app is a simple browser SaaS that does not need offline files, local processes, or OS-level integrations—ship a PWA instead.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'React + TypeScript + Vite (OS Native WebView)',
        why: 'Renders crisp local interfaces rapidly with zero bundled browser overhead.',
      },
      {
        role: 'Server / API',
        tech: 'Rust Tauri v2 IPC Commands + Capability Permissions',
        why: 'Exposes strictly scoped, strongly typed native functions from Rust to the WebView sandbox.',
      },
      {
        role: 'Database / Storage',
        tech: 'Embedded SQLite (rusqlite / sqlx) in OS AppData',
        why: 'Keeps all user documents and indexes 100% local, private, and instant even with Wi-Fi disabled.',
      },
      {
        role: 'Auth / Security',
        tech: 'Tauri Capabilities + OS Keychain + Signed Auto-Updater',
        why: 'Restricts IPC surface by capability manifests, stores tokens in OS keyrings, and verifies update signatures.',
      },
    ],
    requestTrace: [
      'User edits a note or triggers a local search inside the React WebView.',
      'Frontend calls `invoke("save_document", { id, body })` over Tauri’s typed IPC bridge.',
      'Tauri checks the window’s capability manifest before dispatching into the compiled Rust handler.',
      'Rust executes a parameterized SQLite WAL write via `rusqlite`/`sqlx` directly on the user’s SSD in <1ms.',
      'Rust emits a Tauri event back to subscribed windows (and optionally queues an encrypted background sync when online).',
    ],
    starterCommands: [
      'npm create tauri-app@latest my-desktop-app -- --template react-ts',
      'cd my-desktop-app && npm install && npm run tauri dev',
      'npm run tauri build',
    ],
    folderTree: `local-first-desktop/
├── src/                    # React + TypeScript UI
│   ├── App.tsx
│   └── lib/ipc.ts          # Typed wrappers around invoke()
├── src-tauri/
│   ├── Cargo.toml          # tauri, rusqlite/sqlx, serde
│   ├── tauri.conf.json     # Bundle targets, updater & CSP
│   ├── capabilities/       # Least-privilege IPC permissions
│   └── src/
│       ├── main.rs
│       ├── commands.rs     # #[tauri::command] handlers
│       └── db.rs           # Local SQLite migrations & WAL setup
└── package.json`,
    docs: [
      { label: 'Tauri v2 Documentation', url: 'https://v2.tauri.app/start/' },
      { label: 'The Rust Programming Language', url: 'https://doc.rust-lang.org/book/' },
      { label: 'React Documentation', url: 'https://react.dev/learn' },
      { label: 'SQLite Documentation', url: 'https://www.sqlite.org/docs.html' },
    ],
    tags: ['tauri', 'rust', 'react', 'desktop', 'local-first', 'sqlite', 'offline', 'ipc'],
    scores: { dx: 4, performance: 5, scalability: 4, opsSimplicity: 4, ecosystem: 4 },
  },
  {
    id: 'esp32-mqtt-timescaledb',
    refCode: 'X02',
    name: 'Embedded & IoT Telemetry: ESP32/MQTT + Ingestion Worker + TimescaleDB + Grafana',
    tagline: 'Low-power microcontroller telemetry over TLS MQTT into durable time-series storage.',
    category: 'desktop-iot',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'advanced',
    offline: 'partial',
    cost: 'low-vps',
    primaryLanguages: ['C++', 'C', 'Rust', 'Go', 'SQL'],
    pipeline: 'ESP32 Firmware (local ring buffer) -> MQTT over TLS (Mosquitto/EMQX) -> Ingestion Worker -> TimescaleDB -> Grafana Alerts',
    summary:
      'Hardware nodes run on tight RAM, battery, and intermittent Wi-Fi/cellular links, so they should never open raw SQL connections to a cloud database. ESP32 devices buffer readings locally and publish compact JSON/CBOR payloads over MQTT with TLS client certificates to a broker (Mosquitto/EMQX); a stateless ingestion worker validates schemas, batches writes into TimescaleDB, and feeds live Grafana dashboards and alerts.',
    bestFor: [
      'Environmental sensors, smart agriculture, lab instrumentation, industrial monitoring, and home automation',
      'Battery-powered fleets experiencing intermittent connectivity and sleep/wake duty cycles',
      'Hardware products requiring device provisioning, remote OTA updates, and fleet health alerting',
    ],
    chooseBecause:
      'MQTT’s tiny 2-byte framing, QoS 1 delivery guarantees, Last Will & Testament (LWT) disconnect detection, and broker fan-out match embedded hardware constraints far better than REST polling.',
    switchWhen:
      'Devices transmit high-bitrate video/audio streams (use WebRTC/RTSP) or need sub-millisecond closed-loop local control without cloud round-trips (process locally on an edge gateway/PLC).',
    avoidIf:
      'You are collecting simple browser or server metrics where standard HTTP OpenTelemetry/Prometheus exporters already work out of the box.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'ESP32 (ESP-IDF / Rust esp-rs) + Local Flash Ring Buffer',
        why: 'Samples hardware sensors on timers, stores unsent readings during Wi-Fi outages, and publishes compact telemetry payloads.',
      },
      {
        role: 'Auth / Security',
        tech: 'mTLS Per-Device X.509 Certs + MQTT Topic ACLs',
        why: 'Prevents a compromised physical device from publishing to or reading another device’s topic namespace.',
      },
      {
        role: 'Cache / Queue',
        tech: 'Eclipse Mosquitto / EMQX MQTT Broker',
        why: 'Maintains lightweight persistent sessions, QoS 1 acknowledgments, and Last Will offline presence events.',
      },
      {
        role: 'Server / API',
        tech: 'Go / Rust MQTT-to-SQL Ingestion Worker',
        why: 'Subscribes to wildcard telemetry topics, validates ranges/schemas, and flushes batched COPY inserts every second.',
      },
      {
        role: 'Database / Storage',
        tech: 'TimescaleDB + Grafana Dashboards & Alerting',
        why: 'Stores years of compressed sensor time-series efficiently and fires alerts when devices go silent or cross thresholds.',
      },
    ],
    requestTrace: [
      'ESP32 wakes from deep sleep, reads temperature/voltage over I2C/SPI, and timestamps/buffers the reading.',
      'Device establishes a TLS 1.3 MQTT connection using its per-device certificate and publishes to `fleet/v1/{device_id}/telemetry` with QoS 1.',
      'Mosquitto/EMQX enforces topic ACLs, acknowledges PUBACK to the device (allowing it to clear its buffer), and routes the message to the ingestion worker.',
      'Ingestion worker validates the payload schema, accumulates a 500-row batch, and writes it via `COPY` into a TimescaleDB hypertable.',
      'Grafana queries compressed continuous aggregates for real-time fleet health charts and fires webhook alerts if LWT marks a node offline.',
    ],
    starterCommands: [
      'docker compose up -d mosquitto timescaledb grafana',
      'mosquitto_pub -h localhost -p 1883 -t "fleet/v1/esp32-01/telemetry" -m \'{"temp_c":23.4,"battery_mv":3890}\'',
      'idf.py set-target esp32 && idf.py build flash monitor',
    ],
    folderTree: `iot-telemetry/
├── firmware/
│   ├── CMakeLists.txt      # ESP-IDF project config
│   └── main/
│       ├── sensors.c       # I2C/ADC sampling + ring buffer
│       └── mqtt_client.c   # mTLS MQTT publish + LWT setup
├── broker/
│   ├── mosquitto.conf      # TLS listener, cert auth & ACL file
│   └── acl.conf            # pattern write fleet/v1/%u/#
├── ingestor/
│   └── main.go             # Batched MQTT consumer -> TimescaleDB COPY
└── compose.yaml            # Mosquitto + TimescaleDB + Grafana`,
    docs: [
      { label: 'ESP-IDF Documentation', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32/' },
      { label: 'MQTT Specification & Docs', url: 'https://mqtt.org/' },
      { label: 'Eclipse Mosquitto Docs', url: 'https://mosquitto.org/documentation/' },
      { label: 'TimescaleDB Documentation', url: 'https://docs.timescale.com/' },
    ],
    tags: ['esp32', 'mqtt', 'iot', 'embedded', 'timescaledb', 'grafana', 'mtls', 'telemetry'],
    scores: { dx: 3, performance: 5, scalability: 5, opsSimplicity: 3, ecosystem: 4 },
  },
]

export const COMPATIBILITY_RULES: CompatibilityRule[] = [
  // =========================================================================
  // GOLDEN COMBINATIONS (5)
  // =========================================================================
  {
    id: 'golden-postgres-redis',
    verdict: 'golden',
    combination: 'PostgreSQL Primary + Redis Cache & Job Queues',
    title: 'Durable relational truth paired with sub-millisecond ephemeral speed',
    explanation:
      'PostgreSQL enforces ACID invariants, foreign keys, and durable WAL storage while Redis absorbs hot read caching, sliding-window rate limits, distributed locks, and fast job queues (BullMQ). Each engine plays strictly to its strengths.',
    betterAlternative:
      'Keep Redis data strictly reconstructible or queue-backed with explicit eviction policies (`allkeys-lru` for cache vs `noeviction` for queues).',
  },
  {
    id: 'golden-android-compose-room-workmanager',
    verdict: 'golden',
    combination: 'Android Jetpack Compose + Room (SQLite) + WorkManager',
    title: 'Offline-first mobile architecture that survives flaky networks and process death',
    explanation:
      'Compose observes Room `Flow` streams so screens render instantaneously from local SQLite, while WorkManager guarantees durable background uploads once connectivity and battery constraints are met.',
    betterAlternative:
      'Pair every queued WorkManager mutation with a client-generated UUID idempotency key so network retries never duplicate server records.',
  },
  {
    id: 'golden-vps-caddy-sqlite-litestream',
    verdict: 'golden',
    combination: 'Single VPS + Caddy + SQLite (WAL) + Litestream',
    title: 'Ultra-simple, sub-millisecond production hosting on a flat $10-$20/month bill',
    explanation:
      'Caddy eliminates TLS cert management, in-process SQLite WAL delivers microsecond reads with zero DB network hop, and Litestream streams continuous WAL backups to S3/R2 for point-in-time recovery.',
    betterAlternative:
      'Set `PRAGMA busy_timeout=5000`, `PRAGMA foreign_keys=ON`, and run a monthly restore drill from S3/R2 to verify backups actually work.',
  },
  {
    id: 'golden-web-typed-api-postgres',
    verdict: 'golden',
    combination: 'Next.js / React + Typed API (Hono / FastAPI / tRPC) + PostgreSQL',
    title: 'End-to-end contract safety from database schema to browser UI',
    explanation:
      'Sharing OpenAPI, Zod, or Drizzle types across the HTTP boundary catches breaking field renames at compile time while keeping authorization and SQL persistence firmly behind an authenticated server boundary.',
    betterAlternative:
      'Keep validation schemas at the boundary (Zod/Pydantic) and avoid leaking raw database models directly into public API responses.',
  },
  {
    id: 'golden-postgres-meilisearch-projection',
    verdict: 'golden',
    combination: 'PostgreSQL Source-of-Truth + Meilisearch / Typesense Rebuildable Index',
    title: 'Instant typo-tolerant search without risking data loss or split-brain writes',
    explanation:
      'PostgreSQL owns transactional integrity and permissions while an outbox worker projects denormalized documents into Meilisearch/Typesense. If the search index ever corrupts or schema ranking changes, you rebuild it cleanly from SQL.',
    betterAlternative:
      'Use a transactional outbox table for sync and enforce tenant isolation via signed, scoped search API tokens.',
  },

  // =========================================================================
  // CAUTION COMBINATIONS (4)
  // =========================================================================
  {
    id: 'caution-serverless-unpooled-postgres',
    verdict: 'caution',
    combination: 'Serverless Functions + Direct Unpooled PostgreSQL Connections',
    title: 'Traffic bursts will exhaust `max_connections` and take down your database',
    explanation:
      'Each serverless isolate opens its own TCP + TLS PostgreSQL session; a sudden spike to 400 concurrent invocations quickly breaches default PostgreSQL connection limits and wastes RAM on idle backend processes.',
    betterAlternative:
      'Route serverless traffic through PgBouncer in transaction pooling mode, RDS Proxy, or Neon/Supabase’s pooled HTTP/WebSocket driver.',
  },
  {
    id: 'caution-offline-sync-without-idempotency',
    verdict: 'caution',
    combination: 'Dual-Database Offline Sync without Idempotency Keys & Conflict Policy',
    title: 'Silent data overwrites and duplicate writes when clients reconnect',
    explanation:
      'Syncing local Room/SQLite state with a remote PostgreSQL server fails subtly whenever a request succeeds on the server but times out before the client receives the HTTP 200—or when two devices edit the same record offline.',
    betterAlternative:
      'Attach client-generated idempotency keys to every write, track monotonic version vectors/timestamps, and define an explicit per-entity conflict rule (LWW, field merge, or CRDT).',
  },
  {
    id: 'caution-mongodb-relational-ledgers',
    verdict: 'caution',
    combination: 'MongoDB Document Store for Heavily Relational Financial Ledgers',
    title: 'Fighting missing foreign keys and cross-collection double-entry invariants',
    explanation:
      'While MongoDB supports multi-document transactions, modeling deeply normalized double-entry ledgers, strict foreign-key cascades, and complex ad-hoc audit joins in a document store pushes relational integrity checks into fragile application code.',
    betterAlternative:
      'Use PostgreSQL with `CHECK` constraints, `NUMERIC` exact decimals, serializable/row-locked ledger transactions, and append-only journal tables.',
  },
  {
    id: 'caution-horizontal-websockets-memory-state',
    verdict: 'caution',
    combination: 'Horizontally Scaled WebSocket Servers with In-Memory Room State',
    title: 'Users on Replica A never receive messages sent by users on Replica B',
    explanation:
      'Keeping connected room lists or presence maps in a local process variable works on a laptop and a single VPS, but immediately fractures once a load balancer distributes sockets across two or more instances.',
    betterAlternative:
      'Bridge replicas with Redis Pub/Sub, Redis Streams, or NATS so every gateway broadcasts room events across the entire fleet, and persist history in PostgreSQL.',
  },

  // =========================================================================
  // ANTI-PATTERNS (5)
  // =========================================================================
  {
    id: 'antipattern-browser-direct-server-sqlite',
    verdict: 'anti-pattern',
    combination: 'Browser JavaScript Trying to Open a Server SQLite File Directly',
    title: 'Browsers cannot safely lock or query a server’s filesystem SQLite file over HTTP',
    explanation:
      'SQLite requires POSIX/OS file locks on a local filesystem. Exposing the raw `.db` file publicly leaks every user’s private rows and makes concurrent writes impossible; browser WASM SQLite runs purely inside the user’s own tab, not on your server.',
    betterAlternative:
      'Put a lightweight HTTP API (Hono, FastAPI, Go) in front of server-side SQLite WAL—or use WASM SQLite strictly for client-local data synced through an API.',
  },
  {
    id: 'antipattern-mobile-embedded-db-creds',
    verdict: 'anti-pattern',
    combination: 'Mobile / Desktop Client Embedding Database Root Credentials',
    title: 'Any shipped binary can be decompiled in minutes to dump or wipe your database',
    explanation:
      'Putting PostgreSQL/MySQL connection strings, AWS root keys, or admin service tokens inside an APK, IPA, or JS bundle hands attackers full database access—client code runs on untrusted user hardware.',
    betterAlternative:
      'Authenticate users against a backend API that issues short-lived scoped tokens (JWT/sessions) and enforces per-user authorization server-side (or strict RLS).',
  },
  {
    id: 'antipattern-static-host-django-fastapi',
    verdict: 'anti-pattern',
    combination: 'Static CDN Host (GitHub Pages / Static S3) Trying to Run Django or FastAPI',
    title: 'Static file hosts have no persistent Python/ASGI process or runtime environment',
    explanation:
      'Static hosting services serve pre-built HTML, CSS, JS, and images directly from disk/CDN. They cannot execute long-running Python WSGI/ASGI servers, open database TCP sockets, or run background Celery workers.',
    betterAlternative:
      'Host static frontend bundles on Cloudflare Pages/Netlify/GitHub Pages and deploy Django/FastAPI on a VPS, Fly.io, Railway, or Cloud Run.',
  },
  {
    id: 'antipattern-solo-mvp-k8s-microservices',
    verdict: 'anti-pattern',
    combination: 'Microservices + Kubernetes + Service Mesh for a Solo CRUD MVP',
    title: 'Paying enterprise distributed-systems tax before validating a single customer',
    explanation:
      'Splitting an early product into 8 microservices across Kubernetes introduces network partitions, distributed tracing, Helm drift, IAM debugging, and multi-repo deploys that slow feature velocity by 5-10x with zero user benefit.',
    betterAlternative:
      'Start with a well-structured modular monolith + PostgreSQL on a single VPS or PaaS; extract separate services only when team size or scaling bottlenecks prove it necessary.',
  },
  {
    id: 'antipattern-postgres-huge-blobs',
    verdict: 'anti-pattern',
    combination: 'Storing Large Videos, Audio, or Multi-MB Blobs Inside PostgreSQL `BYTEA` Rows',
    title: 'Bloats WAL, slows backups/restores, and evicts hot indexes from shared buffers',
    explanation:
      'Streaming 200MB video files through database connections inflates TOAST tables, multiplies WAL replication traffic, makes `pg_dump` painfully slow, and forces your API server to proxy every media byte instead of offloading to a CDN.',
    betterAlternative:
      'Upload binaries directly to S3 or Cloudflare R2 via presigned URLs, serve them via CDN, and store only the lightweight object key, MIME type, size, and SHA-256 checksum in PostgreSQL.',
  },
]

export const LAYER_CONCEPTS: LayerConcept[] = [
  {
    id: 'layer-client-ui',
    layer: 'Client / UI',
    question: 'Where does the user interact, and how much local state or offline responsiveness is needed?',
    options: [
      'Static HTML/Astro (content & docs)',
      'React / Next.js SPA & SSR (interactive web apps)',
      'Jetpack Compose / SwiftUI / React Native (mobile)',
      'Tauri v2 + Rust (local-first desktop)',
    ],
    ruleOfThumb:
      'Ship the least JavaScript that satisfies interactivity; on mobile and desktop, always render from local state first instead of blocking on spinners.',
  },
  {
    id: 'layer-routing-edge',
    layer: 'Routing / Edge & CDN',
    question: 'How do DNS, TLS, caching, and global traffic enter your system safely?',
    options: [
      'Cloudflare CDN + Edge Workers',
      'Caddy v2 / Nginx reverse proxy on VPS',
      'Cloud Load Balancer + Kubernetes Gateway API',
      'Managed PaaS Edge Proxy (Vercel / Fly)',
    ],
    ruleOfThumb:
      'Terminate TLS, compress assets, cache public GET responses, and enforce baseline rate limits at the edge before traffic ever touches your application runtime.',
  },
  {
    id: 'layer-server-api',
    layer: 'Server / API',
    question: 'Where do business invariants, input validation, and external integrations execute?',
    options: [
      'TypeScript (Hono / Next.js Route Handlers)',
      'Python (FastAPI / Django)',
      'Go / Rust high-throughput HTTP & gRPC services',
      'Edge Workers for lightweight stateless APIs',
    ],
    ruleOfThumb:
      'Never trust client inputs—validate every payload at the boundary with a strict schema (Zod/Pydantic) and keep controllers thin around domain services.',
  },
  {
    id: 'layer-auth-security',
    layer: 'Auth & Security',
    question: 'How do you prove identity, scope tenant access, and protect secrets end-to-end?',
    options: [
      'HttpOnly secure session cookies (web apps)',
      'Short-lived JWTs + rotating refresh tokens (mobile/API)',
      'OAuth 2.1 / OIDC + Passkeys (SSO & consumer)',
      'mTLS client certificates + ACLs (IoT & service-to-service)',
    ],
    ruleOfThumb:
      'Enforce authorization on every query by `tenant_id`/`user_id` at the server or database RLS layer, and never embed privileged secrets in client code.',
  },
  {
    id: 'layer-orm-query',
    layer: 'ORM / Query Layer',
    question: 'How does application code translate safely into parameterized SQL and migrations?',
    options: [
      'SQL-first typed query builders (Drizzle, Kysely, sqlc)',
      'Full ORMs with schema migrations (SQLAlchemy, Prisma, Room)',
      'Raw parameterized drivers (pgx, psycopg3, rusqlite)',
    ],
    ruleOfThumb:
      'Always use parameterized queries and version-controlled migrations; know the exact SQL your ORM emits so N+1 queries and missing indexes never sneak into prod.',
  },
  {
    id: 'layer-database-storage',
    layer: 'Database & Storage',
    question: 'Which durable engine owns your source of truth, and where do binary blobs live?',
    options: [
      'PostgreSQL (+ pgvector / TimescaleDB extensions)',
      'SQLite WAL + Litestream / Turso libSQL',
      'DuckDB + Parquet / ClickHouse (OLAP analytics)',
      'S3 / Cloudflare R2 (images, videos, exports, backups)',
    ],
    ruleOfThumb:
      'Default to PostgreSQL (or SQLite WAL for single-node/embedded apps) for structured state, and always store large files in S3/R2 object storage—never inside SQL rows.',
  },
  {
    id: 'layer-cache-queues',
    layer: 'Cache & Async Queues',
    question: 'How do you shed hot read load and decouple slow or flaky background tasks?',
    options: [
      'Redis / Valkey (TTL cache, rate limits, Pub/Sub)',
      'BullMQ / pg-boss / Cloudflare Queues (background jobs)',
      'NATS JetStream / Apache Kafka (high-throughput event streams)',
    ],
    ruleOfThumb:
      'Return HTTP responses immediately after durable enqueueing; make every background worker idempotent with retries, exponential backoff, and a dead-letter queue.',
  },
  {
    id: 'layer-runtime-hosting',
    layer: 'Runtime & Server Hosting',
    question: 'Where do your processes run, restart on failure, and scale as demand grows?',
    options: [
      'Single Linux VPS + Docker Compose + systemd',
      'Managed PaaS (Fly.io, Railway, Vercel)',
      'Serverless Isolates (Cloudflare Workers)',
      'Managed Kubernetes + Terraform (multi-service orgs)',
    ],
    ruleOfThumb:
      'Choose the simplest hosting model that meets your uptime and team-size needs—containerize cleanly with a standard Dockerfile so you can move hosts without rewriting code.',
  },
  {
    id: 'layer-observability-backups',
    layer: 'Observability & Backups',
    question: 'How do you know the system is healthy right now and prove you can recover from disaster?',
    options: [
      'Structured JSON logs + Request/Trace IDs (OpenTelemetry)',
      'Metrics & Dashboards (Prometheus + Grafana)',
      'Automated off-box backups (pgBackRest, Litestream, Restic)',
      'External uptime checks & dead-man backup alerts',
    ],
    ruleOfThumb:
      'An untested backup is not a backup—automate off-box encrypted snapshots and run periodic restore drills alongside p95 latency and error-rate alerts.',
  },
]

export const STACK_LEARNING_STAGES: StackLearningStage[] = [
  {
    id: 'stage-1-static-web',
    step: 1,
    title: 'Static Web & Edge Delivery',
    goal: 'Master semantic HTML, CSS layout, build-time Markdown/Astro generation, caching headers, and instant CDN deployment without touching a backend server.',
    recommendedStackIds: ['static-html-cdn', 'astro-mdx-pages'],
    localLabPath: 'stack-atlas/site',
    milestone: 'Ship a multi-page content site with Lighthouse 95+ scores, clean URLs, and automated CDN deploys.',
  },
  {
    id: 'stage-2-data-layers',
    step: 2,
    title: 'Relational Schemas, SQL & WAL Persistence',
    goal: 'Model normalized tables, indexes, foreign keys, and migrations first in SQLite WAL mode, then scale into PostgreSQL + PgBouncer + pgvector and Redis caching.',
    recommendedStackIds: ['sqlite-wal-litestream', 'postgres-pgvector-redis'],
    localLabPath: 'stack-atlas/data',
    milestone: 'Write idempotent migrations, inspect `EXPLAIN ANALYZE` plans, and restore a database cleanly from a backup.',
  },
  {
    id: 'stage-3-backend-apis',
    step: 3,
    title: 'Typed Backend Servers & API Contracts',
    goal: 'Build stateless HTTP APIs with strict boundary validation, auth middleware, structured logging, and database transactions (Python FastAPI in `stack-atlas/api` or TypeScript Hono in `stack-atlas/node-api`).',
    recommendedStackIds: ['python-fastapi-postgres', 'node-hono-drizzle-postgres'],
    localLabPath: 'stack-atlas/api',
    milestone: 'Expose a tested CRUD + auth API with OpenAPI docs, health checks, and zero raw SQL injection surfaces (try `stack-atlas/node-api` for the TypeScript path).',
  },
  {
    id: 'stage-4-fullstack-web',
    step: 4,
    title: 'Full-Stack Web Apps & SaaS State',
    goal: 'Connect a rich React/Next.js frontend to your typed API with server/client state separation, optimistic UI updates, authentication sessions, and role-based access control.',
    recommendedStackIds: ['react-vite-hono-postgres', 'nextjs-drizzle-postgres'],
    localLabPath: 'stack-atlas/web-app',
    milestone: 'Build an authenticated multi-user dashboard with end-to-end typed mutations and clean error/loading boundaries.',
  },
  {
    id: 'stage-5-offline-mobile',
    step: 5,
    title: 'Offline-First Android & Mobile Sync',
    goal: 'Shift mental models from always-online browsers to local-first mobile apps using Jetpack Compose, Room SQLite, WorkManager queues, and idempotent API sync.',
    recommendedStackIds: ['android-kotlin-compose-room'],
    localLabPath: 'stack-atlas/android',
    milestone: 'Create an Android screen that reads/writes offline in airplane mode and reconciles cleanly when connectivity returns.',
  },
  {
    id: 'stage-6-production-systems',
    step: 6,
    title: 'Production Hosting, Realtime & AI Pipelines',
    goal: 'Operate real services on Linux with Caddy TLS, Docker Compose, off-box backups, Redis-backed WebSockets, and hybrid pgvector RAG with streaming SSE.',
    recommendedStackIds: [
      'vps-caddy-systemd-compose',
      'websockets-redis-postgres',
      'ai-rag-pgvector-sse',
    ],
    localLabPath: 'stack-atlas/infra',
    milestone: 'Deploy a live HTTPS service with automated backups, live streaming updates, and observable latency/error telemetry.',
  },
]
