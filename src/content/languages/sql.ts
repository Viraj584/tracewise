import type { Language } from '../schema'

export const language: Language = {
  id: 'sql',
  name: 'SQL',
  family: 'query',
  year: 1974,
  creators: 'Donald D. Chamberlin and Raymond F. Boyce',
  paradigms: ['declarative', 'relational', 'set-based'],
  typing: 'static, schema-based, dialect-dependent',
  usedFor: ['transactional OLTP backends', 'analytical warehouses and BI', 'embedded storage (SQLite, DuckDB)', 'time-series and full-text search'],
  tagline: 'State what data and invariants you want, and let the database optimizer plan how to retrieve it.',
  hello: {
    lang: 'sql',
    code: "SELECT 'Hello from SQL' AS greeting;",
  },
  visual: 'sql-join',
  related: ['python', 'go', 'rust', 'java', 'r'],
  stages: [
    {
      level: 'foundation',
      title: 'Relational thinking, three-valued NULLs, grouping, and constraints',
      goal: 'Write deterministic standard/PostgreSQL queries, handle NULL logic accurately, aggregate cleanly, and enforce schema constraints.',
      lessons: [
        {
          id: 'relational-model-and-logical-order',
          title: 'Set-based thinking and SQL\'s logical execution order',
          summary:
            'SQL is declarative: you describe the target relation rather than writing loops. Although you write SELECT first, the engine evaluates clauses logically in the order FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT. Understanding this order immediately explains why a column alias created in SELECT cannot be referenced in WHERE, and why an unordered table scan can return rows in any order across runs.',
          topics: ['tables as unordered sets/multisets', 'logical order (FROM -> WHERE -> GROUP BY -> SELECT -> ORDER BY)', 'inline test relations via VALUES', 'psql / sqlite3 interactive workflow', 'why SELECT aliases fail inside WHERE'],
          snippet: {
            lang: 'sql',
            code: 'SELECT sensor_id, round(volts * 1000) AS millivolts\nFROM (VALUES (1, 3.30), (2, 1.80), (3, 0.00)) AS readings(sensor_id, volts)\nWHERE volts > 0.5\nORDER BY millivolts DESC, sensor_id ASC;',
            caption: 'WHERE filters on base columns before SELECT computes millivolts; ORDER BY can reference the alias.',
          },
          practice:
            'Run a VALUES query in PostgreSQL or SQLite that computes a derived expression in SELECT, intentionally try filtering on its alias in WHERE to see the error, then fix it cleanly.',
        },
        {
          id: 'null-and-three-valued-logic',
          title: 'NULL, three-valued logic, COALESCE, and the NOT IN trap',
          summary:
            'In SQL, NULL represents an unknown or missing value—not zero or an empty string—and comparisons with NULL evaluate to UNKNOWN rather than TRUE or FALSE. Writing WHERE deleted_at = NULL matches zero rows; always use IS NULL, IS NOT NULL, or IS DISTINCT FROM. Use COALESCE(a, 0) for fallbacks and NULLIF(denom, 0) to prevent division-by-zero crashes, and beware WHERE id NOT IN (subquery): if the subquery returns even a single NULL, the entire predicate evaluates to UNKNOWN and drops every row!',
          topics: ['three-valued logic (TRUE, FALSE, UNKNOWN)', 'IS NULL, IS NOT NULL, IS DISTINCT FROM', 'COALESCE fallbacks and NULLIF(x, 0)', 'why NOT IN fails silently when a subquery has NULL', 'NULL ordering (ORDER BY col NULLS LAST)'],
          snippet: {
            lang: 'sql',
            code: 'SELECT\n  id,\n  COALESCE(nickname, username) AS display_name,\n  total_cents / NULLIF(item_count, 0) AS avg_cents\nFROM orders\nWHERE cancelled_at IS NULL;',
            caption: 'NULLIF(item_count, 0) returns NULL instead of throwing a division-by-zero error.',
          },
          practice:
            'Build a 5-row fixture containing NULLs and compare x <> 1, x IS DISTINCT FROM 1, and NOT IN (1, NULL) to verify SQL three-valued logic firsthand.',
        },
        {
          id: 'ordering-pagination-and-case',
          title: 'Deterministic ORDER BY, keyset pagination, and CASE',
          summary:
            'Without ORDER BY, a database is free to return rows in arbitrary physical or parallel-scan order; whenever sort keys can tie (such as timestamps), append a unique primary key (ORDER BY created_at DESC, id DESC) so paging never duplicates or skips rows. Avoid deep OFFSET 100000 pagination on large tables because the engine must still scan and discard 100,000 rows—use keyset (seek) pagination comparing the last seen tuple (WHERE (created_at, id) < ($1, $2)). Classify values cleanly inside queries with CASE WHEN expressions.',
          topics: ['ORDER BY with unique tie-breakers', 'why deep OFFSET pagination scales poorly', 'keyset (seek) tuple pagination', 'CASE WHEN classification expressions', 'FETCH FIRST N ROWS ONLY / LIMIT'],
          snippet: {
            lang: 'sql',
            code: 'SELECT id, created_at, amount_cents,\n  CASE\n    WHEN amount_cents >= 10000 THEN \'large\'\n    WHEN amount_cents >= 1000  THEN \'medium\'\n    ELSE \'small\'\n  END AS tier\nFROM invoices\nWHERE (created_at, id) < (\'2026-05-01T00:00:00Z\', 4820)\nORDER BY created_at DESC, id DESC\nLIMIT 25;',
            caption: 'Tuple comparison (created_at, id) < (...) jumps straight to the next page via an index.',
          },
          practice:
            'Write a keyset-paginated query over a fixture with tied timestamps, confirming that stepping page by page returns every row exactly once without gaps or duplicates.',
        },
        {
          id: 'aggregation-group-by-and-having',
          title: 'GROUP BY grain, HAVING, and conditional FILTER aggregation',
          summary:
            'Aggregate functions collapse sets of rows into summaries: COUNT(*) counts all rows including NULLs, whereas COUNT(col) and AVG(col) skip NULLs (so AVG over [10, NULL] is 10, not 5!). Every non-aggregated column in SELECT must belong to GROUP BY (or be functionally dependent on its primary key), and WHERE filters rows BEFORE grouping while HAVING filters groups AFTER aggregation. In PostgreSQL and SQLite, use the clean SQL-standard FILTER (WHERE ...) clause to compute multiple conditional counts in a single table scan.',
          topics: ['COUNT(*) vs COUNT(col) vs COUNT(DISTINCT col)', 'GROUP BY grain discipline', 'WHERE (pre-group) vs HAVING (post-group)', 'FILTER (WHERE ...) conditional aggregates', 'GROUPING SETS, ROLLUP, and CUBE subtotals'],
          snippet: {
            lang: 'sql',
            code: 'SELECT\n  date_trunc(\'day\', recorded_at) AS day,\n  COUNT(*) AS total_rows,\n  COUNT(*) FILTER (WHERE volts IS NULL) AS missing_volts,\n  ROUND(AVG(volts)::numeric, 3) AS avg_volts\nFROM sensor_readings\nGROUP BY 1\nHAVING COUNT(*) >= 10\nORDER BY 1;',
            caption: 'FILTER (WHERE ...) avoids awkward CASE WHEN boilerplate and computes multiple metrics in one scan.',
          },
          practice:
            'Summarize a daily telemetry table with total rows, missing readings, and error-rate percentages using GROUP BY, FILTER (WHERE ...), and HAVING.',
        },
        {
          id: 'data-types-and-schema-constraints',
          title: 'Choosing types and enforcing invariants with DDL constraints',
          summary:
            'Your database schema is the last line of defense for data integrity: store money in exact NUMERIC(12, 2) or integer cents (never binary float/double precision), store timestamps in TIMESTAMPTZ (always UTC-aware, never bare TIMESTAMP), use TEXT instead of arbitrary VARCHAR(255) in PostgreSQL, and prefer standard GENERATED ALWAYS AS IDENTITY over legacy SERIAL. Encode business invariants directly with PRIMARY KEY, NOT NULL, UNIQUE, and CHECK constraints so bad data cannot enter from any script, migration, or buggy service.',
          topics: ['NUMERIC / integer cents vs floating-point drift', 'TIMESTAMPTZ (UTC) vs bare TIMESTAMP', 'GENERATED ALWAYS AS IDENTITY keys', 'PRIMARY KEY, UNIQUE, NOT NULL, CHECK constraints', 'PostgreSQL TEXT vs VARCHAR'],
          snippet: {
            lang: 'sql',
            code: 'CREATE TABLE accounts (\n  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  email         text NOT NULL UNIQUE,\n  balance_cents bigint NOT NULL DEFAULT 0 CHECK (balance_cents >= 0),\n  created_at    timestamptz NOT NULL DEFAULT now()\n);',
            caption: 'Database CHECK and UNIQUE constraints remain enforced even across concurrent writers.',
          },
          practice:
            'Design a DDL table for invoices with identity primary keys, timestamptz columns, non-negative CHECK constraints, and UNIQUE invoice numbers, verifying invalid inserts fail.',
        },
        {
          id: 'dml-mutations-and-returning',
          title: 'Safe INSERT, UPDATE, DELETE, RETURNING, and ON CONFLICT upserts',
          summary:
            'Mutating data safely starts with discipline: always preview a destructive UPDATE or DELETE\'s WHERE predicate with SELECT first (and wrap ad-hoc fixes inside BEGIN ... ROLLBACK until verified). Use PostgreSQL/SQLite RETURNING to fetch generated IDs or updated columns atomically in the same round-trip, and prefer INSERT ... ON CONFLICT (...) DO UPDATE SET ... (or SQL-standard MERGE) for idempotent upserts instead of race-prone check-then-insert application loops.',
          topics: ['INSERT, UPDATE, DELETE safety workflow', 'RETURNING clause avoiding extra SELECTs', 'idempotent upserts via ON CONFLICT DO UPDATE / DO NOTHING', 'SQL-standard MERGE statement', 'EXCLUDED pseudo-row in conflict updates'],
          snippet: {
            lang: 'sql',
            code: 'INSERT INTO daily_metrics (day, metric, total)\nVALUES (\'2026-05-01\', \'signups\', 1)\nON CONFLICT (day, metric)\nDO UPDATE SET total = daily_metrics.total + EXCLUDED.total\nRETURNING day, metric, total;',
            caption: 'ON CONFLICT DO UPDATE makes concurrent counter increments atomic and race-free.',
          },
          practice:
            'Write an idempotent upsert script using INSERT ... ON CONFLICT DO UPDATE ... RETURNING that safely replays a batch of daily metric rows twice without duplicating keys.',
        },
      ],
      checkpoint:
        'Design a PostgreSQL or SQLite schema with strict DDL constraints, load a fixture containing NULLs and tied timestamps, and write deterministic keyset-paginated and FILTER-aggregated summary queries.',
    },
    {
      level: 'core',
      title: 'Joins, normalization, grain discipline, CTEs, and security',
      goal: 'Combine multi-table schemas cleanly without fan-out bugs, design normalized foreign-key models, compose CTEs, and prevent SQL injection.',
      lessons: [
        {
          id: 'joins-and-left-join-filter-trap',
          title: 'Join types and the LEFT JOIN WHERE-clause trap',
          summary:
            'Relational databases shine at combining normalized tables via INNER JOIN (only matches), LEFT JOIN (all left rows, NULLs on right when unmatched), FULL OUTER JOIN, and CROSS JOIN. The single most frequent SQL bug is placing a predicate on the right-hand table (AND payments.status = \'paid\') inside the WHERE clause after a LEFT JOIN: unmatched rows have payments.status IS NULL, so WHERE filters them out and silently turns your LEFT JOIN into an INNER JOIN! Keep optional right-side filters inside the ON clause.',
          topics: ['INNER, LEFT, FULL OUTER, and CROSS JOIN', 'ON clause vs WHERE clause in LEFT JOIN', 'finding missing rows (anti-join via LEFT JOIN ... IS NULL)', 'self-joins for hierarchical or pair comparisons', 'explicit JOIN syntax vs obsolete comma joins'],
          snippet: {
            lang: 'sql',
            code: '-- Keeps customers with zero paid orders (filter lives in ON, not WHERE):\nSELECT c.id, c.name, COUNT(o.id) AS paid_orders\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.id AND o.status = \'paid\'\nGROUP BY c.id, c.name;',
            caption: 'Moving o.status = \'paid\' into WHERE would silently drop customers who have no paid orders.',
          },
          practice:
            'Compare placing a right-table filter in ON versus WHERE on a two-table customer/order fixture, confirming which customers disappear under WHERE.',
        },
        {
          id: 'foreign-keys-and-normalization',
          title: 'Normalization (1NF–3NF), foreign keys, and FK indexing',
          summary:
            'Third Normal Form (3NF) stores every fact in exactly one place ("the key, the whole key, and nothing but the key"), preventing contradictory updates across duplicated rows. Enforce relationships across tables with FOREIGN KEY constraints choosing deliberate delete actions (ON DELETE RESTRICT by default, CASCADE for dependent child lines, SET NULL for optional links). Crucial PostgreSQL gotcha: unlike PRIMARY KEY and UNIQUE constraints, PostgreSQL does NOT automatically create an index on referencing foreign-key columns—add one explicitly or deleting a parent row triggers a full sequential scan of the child table!',
          topics: ['1NF, 2NF, 3NF and update anomalies', 'FOREIGN KEY constraints (RESTRICT, CASCADE, SET NULL)', 'explicitly indexing referencing FK columns', 'composite primary keys and junction tables (M:N)', 'when controlled denormalization makes sense'],
          snippet: {
            lang: 'sql',
            code: 'CREATE TABLE loans (\n  id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  copy_id  bigint NOT NULL REFERENCES book_copies(id) ON DELETE RESTRICT,\n  user_id  bigint NOT NULL REFERENCES members(id) ON DELETE RESTRICT,\n  loaned_at timestamptz NOT NULL DEFAULT now()\n);\nCREATE INDEX idx_loans_copy_id ON loans(copy_id);',
            caption: 'Explicitly indexing FK columns speeds up both joins and parent-row delete integrity checks.',
          },
          practice:
            'Design a 3NF library circulation schema (books, copies, members, loans) with FK delete policies, indexed FK columns, and a partial unique index ensuring a copy cannot have two active loans.',
        },
        {
          id: 'join-multiplication-and-grain-discipline',
          title: 'Preventing join multiplication (fan-out) when aggregating',
          summary:
            'Joining a parent table (invoices) simultaneously to two separate one-to-many child tables (invoice_lines with 3 rows and payments with 2 rows) produces a 3 × 2 = 6-row Cartesian fan-out per invoice—quietly doubling invoice line totals and tripling payment totals! Never mask a fan-out bug by slapping DISTINCT onto a broken query; instead pre-aggregate each child table to the parent grain (one row per invoice_id) inside separate CTEs or subqueries before joining them to the parent.',
          topics: ['Cartesian fan-out (join multiplication) bugs', 'identifying exact row grain at every step', 'pre-aggregating child tables in CTEs before joining', 'why SELECT DISTINCT often hides broken joins', 'reconciling totals against raw table sums'],
          snippet: {
            lang: 'sql',
            code: 'WITH line_totals AS (\n  SELECT invoice_id, SUM(amount_cents) AS billed FROM invoice_lines GROUP BY 1\n), pay_totals AS (\n  SELECT invoice_id, SUM(amount_cents) AS paid FROM payments GROUP BY 1\n)\nSELECT i.id, COALESCE(l.billed, 0) AS billed, COALESCE(p.paid, 0) AS paid\nFROM invoices i\nLEFT JOIN line_totals l ON l.invoice_id = i.id\nLEFT JOIN pay_totals  p ON p.invoice_id = i.id;',
            caption: 'Aggregating each child to 1 row per invoice_id before joining makes fan-out impossible.',
          },
          practice:
            'Create an invoice with 3 line items and 2 partial payments, observe the inflated SUM produced by a naive 3-way join, and fix it with pre-aggregated CTEs.',
        },
        {
          id: 'subqueries-exists-and-lateral',
          title: 'EXISTS semi-joins, set operators, and LATERAL joins',
          summary:
            'Use EXISTS and NOT EXISTS rather than IN / NOT IN when checking whether related rows exist in another table: EXISTS short-circuits on the first matching row, avoids duplicate-row multiplication from joins, and is completely immune to NULL traps. Prefer UNION ALL over UNION whenever duplicates are impossible or acceptable to skip an expensive deduplication sort. For tricky "latest 3 orders per customer" queries, PostgreSQL\'s LEFT JOIN LATERAL (...) ON true evaluates a correlated inner LIMIT cleanly via an index.',
          topics: ['EXISTS / NOT EXISTS semi-joins and anti-joins', 'UNION ALL vs UNION, INTERSECT, EXCEPT', 'scalar vs correlated subqueries', 'CROSS/LEFT JOIN LATERAL for top-N per group', 'comparing LATERAL vs window ROW_NUMBER()'],
          snippet: {
            lang: 'sql',
            code: 'SELECT c.id, latest.order_id, latest.created_at\nFROM customers c\nLEFT JOIN LATERAL (\n  SELECT o.id AS order_id, o.created_at\n  FROM orders o\n  WHERE o.customer_id = c.id\n  ORDER BY o.created_at DESC\n  LIMIT 2\n) AS latest ON true;',
            caption: 'LEFT JOIN LATERAL fetches the top-2 most recent orders per customer cleanly using an index.',
          },
          practice:
            'Write an anti-join finding customers with no orders in the last 90 days using NOT EXISTS, and fetch the 3 most recent readings per sensor with LEFT JOIN LATERAL.',
        },
        {
          id: 'ctes-and-readable-sql',
          title: 'Composable CTEs, materialization hints, and avoiding SELECT *',
          summary:
            'Common Table Expressions (WITH step1 AS (...), step2 AS (...)) break complex multi-stage queries into named, linear pipelines that read top-to-bottom instead of inside-out nested subqueries. Since PostgreSQL 12, non-recursive CTEs referenced once are automatically inlined by the planner so outer WHERE filters push down into indexes—and you can explicitly request WITH x AS MATERIALIZED (...) or NOT MATERIALIZED when optimizing. Avoid SELECT * in application code so schema additions never break positional column parsers or waste network I/O.',
          topics: ['multi-step WITH CTE pipelines', 'PostgreSQL 12+ CTE inlining vs MATERIALIZED fence', 'writable data-modifying CTEs (WITH moved AS (DELETE ... RETURNING *))', 'explicit column lists vs SELECT * hazards', 'documenting query grain in comments'],
          practice:
            'Refactor a 3-level nested subquery into a readable 3-step CTE pipeline and inspect EXPLAIN to verify PostgreSQL pushes outer WHERE predicates through the CTE.',
        },
        {
          id: 'sql-injection-and-parameterized-queries',
          title: 'Preventing SQL injection with bound parameters and allowlists',
          summary:
            'Concatenating or string-interpolating untrusted values into SQL ("WHERE email = \'" + input + "\'") lets attackers rewrite your query\'s parse tree—even naive quote-escaping fails under encoding edge cases. Always transmit data separately from SQL structure using parameterized queries ($1 in PostgreSQL, ? in SQLite/MySQL), where the database parses the query plan before binding literal values. Because SQL identifiers (table names, sort columns) cannot be bound as parameters, validate dynamic ORDER BY or column choices strictly against a hardcoded allowlist.',
          topics: ['how SQL injection alters the SQL parse tree', 'parameterized queries ($1 / ?) and prepared statements', 'why string escaping is never sufficient', 'allowlisting dynamic ORDER BY / table identifiers', 'least-privilege DB roles for application connections'],
          practice:
            'Audit a small Python/Node/Go query builder for string interpolation bugs, rewrite value filters using bound parameters, and protect dynamic sort columns with an explicit allowlist map.',
        },
      ],
      checkpoint:
        'Build a normalized 3NF library circulation and invoice-reconciliation SQL suite covering multi-child grain-safe CTEs, LEFT JOIN ON filters, NOT EXISTS anti-joins, and LATERAL top-N queries.',
    },
    {
      level: 'advanced',
      title: 'Window functions, recursive CTEs, MVCC, isolation, and JSONB',
      goal: 'Express complex time-series and graph analytics in pure SQL, reason accurately about MVCC isolation anomalies, and leverage PostgreSQL extensions.',
      lessons: [
        {
          id: 'window-functions-and-frame-clauses',
          title: 'Window functions, ranking, LAG/LEAD, and ROWS vs RANGE frames',
          summary:
            'Window functions compute aggregates, running totals, rankings, and cross-row deltas across a PARTITION BY group WITHOUT collapsing individual rows like GROUP BY does. Master ROW_NUMBER(), RANK(), DENSE_RANK(), LAG()/LEAD(), and explicit frame clauses—and know the notorious default-frame gotcha: whenever ORDER BY appears inside OVER (...), SQL defaults to RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW (which lumps equal ORDER BY peers together!), whereas ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW sums strictly row by row.',
          topics: ['OVER (PARTITION BY ... ORDER BY ...)', 'ROW_NUMBER vs RANK vs DENSE_RANK', 'LAG, LEAD, FIRST_VALUE, NTH_VALUE', 'ROWS vs RANGE vs GROUPS frame trap', 'rolling 7-day moving averages and named WINDOW clauses'],
          snippet: {
            lang: 'sql',
            code: 'SELECT\n  route_id, departed_at,\n  departed_at - LAG(departed_at) OVER w AS headway,\n  AVG(passengers) OVER (w ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS rolling_3\nFROM departures\nWINDOW w AS (PARTITION BY route_id ORDER BY departed_at);',
            caption: 'Named WINDOW clauses eliminate repetition and explicit ROWS frames prevent tie-lumping bugs.',
          },
          practice:
            'Compare SUM(x) OVER (ORDER BY day) (default RANGE frame) against ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW on a dataset containing duplicate dates, then compute transit headways with LAG.',
        },
        {
          id: 'recursive-ctes-graphs-and-hierarchies',
          title: 'Recursive CTEs for trees, DAGs, cycle guards, and gap filling',
          summary:
            'WITH RECURSIVE traverses arbitrary-depth org charts, category trees, bill-of-materials hierarchies, and dependency graphs directly in SQL by combining a non-recursive seed query with a recursive step joined via UNION ALL (or UNION to deduplicate visited nodes). Always guard graph traversals against infinite loops using PostgreSQL 14+ CYCLE clauses (or tracking an integer[] path array with NOT (next_id = ANY(path))) and a hard depth limit. Pair generate_series() with LEFT JOIN to fill missing calendar days or hourly buckets with zero instead of leaving gaps in charts.',
          topics: ['WITH RECURSIVE anchor + recursive term', 'UNION ALL vs UNION visited-set dedup', 'cycle prevention (CYCLE clause / path arrays) and max depth', 'bill-of-materials quantity rollups', 'generate_series() for time-series gap filling'],
          snippet: {
            lang: 'sql',
            code: 'WITH RECURSIVE tree(id, parent_id, depth, path) AS (\n  SELECT id, parent_id, 0, ARRAY[id]\n  FROM categories WHERE parent_id IS NULL\n  UNION ALL\n  SELECT c.id, c.parent_id, t.depth + 1, t.path || c.id\n  FROM categories c JOIN tree t ON c.parent_id = t.id\n  WHERE NOT (c.id = ANY(t.path)) AND t.depth < 20\n)\nSELECT id, depth, path FROM tree ORDER BY path;',
            caption: 'Tracking path as an array prevents infinite cycles and sorts hierarchical output cleanly.',
          },
          practice:
            'Insert a cyclic edge into a sample dependency graph, verify your recursive CTE detects and stops on the cycle cleanly, and fill missing dates in a sales series using generate_series.',
        },
        {
          id: 'acid-transactions-and-locking',
          title: 'ACID transactions, row locks, SKIP LOCKED queues, and deadlocks',
          summary:
            'Transactions (BEGIN / COMMIT / ROLLBACK) group multiple statements into an atomic all-or-nothing unit, with SAVEPOINT enabling partial rollbacks inside a transaction. When updating contended rows (inventory, account balances), acquire explicit row locks via SELECT ... FOR UPDATE in a consistent primary-key order across all code paths to prevent deadlocks—and use PostgreSQL\'s FOR UPDATE SKIP LOCKED to build rock-solid, zero-contention transactional job queues right inside Postgres. Keep transactions brief: never hold an open DB transaction across external HTTP calls.',
          topics: ['BEGIN, COMMIT, ROLLBACK, SAVEPOINT', 'SELECT ... FOR UPDATE and FOR NO KEY UPDATE', 'FOR UPDATE SKIP LOCKED job-queue pattern', 'consistent lock ordering to avoid deadlocks', 'why long transactions hurt concurrency and VACUUM'],
          snippet: {
            lang: 'sql',
            code: 'BEGIN;\nWITH next_job AS (\n  SELECT id FROM jobs\n  WHERE status = \'queued\'\n  ORDER BY created_at\n  FOR UPDATE SKIP LOCKED\n  LIMIT 1\n)\nUPDATE jobs SET status = \'running\', started_at = now()\nFROM next_job WHERE jobs.id = next_job.id\nRETURNING jobs.*;\nCOMMIT;',
            caption: 'FOR UPDATE SKIP LOCKED lets dozens of workers claim distinct jobs concurrently without blocking.',
          },
          practice:
            'Open two concurrent psql sessions and test SELECT ... FOR UPDATE versus FOR UPDATE SKIP LOCKED on a 5-row jobs table, observing lock waits and immediate skipping.',
        },
        {
          id: 'mvcc-and-isolation-anomalies',
          title: 'MVCC snapshots, isolation levels, and write skew anomalies',
          summary:
            'Under Multi-Version Concurrency Control (MVCC), writers create new row versions rather than overwriting live rows, so readers never block writers and writers never block readers. Isolation levels control which snapshot transactions observe: READ COMMITTED (PostgreSQL default) takes a fresh snapshot per statement (permitting non-repeatable reads and lost updates), REPEATABLE READ freezes one snapshot per transaction (blocking lost updates via serialization errors, yet still vulnerable to write skew across two different rows!), and SERIALIZABLE uses Serializable Snapshot Isolation (SSI) to guarantee true serial equivalence provided your app retries SQLSTATE 40001.',
          topics: ['MVCC row versions (xmin/xmax) and snapshots', 'READ COMMITTED vs REPEATABLE READ vs SERIALIZABLE', 'lost updates, phantom reads, and write skew', 'retrying SQLSTATE 40001 serialization failures', 'optimistic locking with version columns'],
          practice:
            'In two paired psql terminals, reproduce a write-skew anomaly (two doctors going off-call simultaneously) under REPEATABLE READ, then rerun under BEGIN ISOLATION LEVEL SERIALIZABLE to watch Postgres abort the second commit with 40001.',
        },
        {
          id: 'postgresql-jsonb-arrays-and-fts',
          title: 'PostgreSQL JSONB, native arrays, and full-text search',
          summary:
            'PostgreSQL extends relational SQL with binary-decomposed JSONB (supporting indexed containment @>, path queries, and partial updates via jsonb_set), native typed arrays (text[]), and built-in stemmed full-text search (to_tsvector / websearch_to_tsquery / ts_rank) that often removes the need for a separate search cluster on small-to-medium apps. Keep core relational fields, foreign keys, and constraints as real typed columns—reserve JSONB for genuinely sparse, user-defined metadata.',
          topics: ['jsonb operators (->, ->>, @>, ?)', 'jsonb_set and jsonb_array_elements', 'native typed arrays and ANY()', 'full-text search (tsvector, websearch_to_tsquery, @@)', 'relational columns vs JSONB schema discipline'],
          snippet: {
            lang: 'sql',
            code: 'SELECT id, title, ts_rank(search_vec, q) AS score\nFROM articles, websearch_to_tsquery(\'english\', \'"query planner" -nosql\') AS q\nWHERE search_vec @@ q\nORDER BY score DESC\nLIMIT 10;',
            caption: 'Stored generated tsvector columns indexed with GIN deliver fast stemmed search right inside Postgres.',
          },
          practice:
            'Add a GENERATED ALWAYS AS (to_tsvector(\'english\', title || \' \' || body)) STORED column with a GIN index to a sample docs table and rank searches with websearch_to_tsquery.',
        },
        {
          id: 'views-materialized-views-and-triggers',
          title: 'Views, materialized views, EXCLUSION constraints, and triggers',
          summary:
            'Views encapsulate reusable read projections without storing data, whereas MATERIALIZED VIEW caches expensive aggregate snapshots on disk—create a UNIQUE index on a materialized view so REFRESH MATERIALIZED VIEW CONCURRENTLY updates it without blocking readers. For interval invariants like preventing double-booked rooms or overlapping schedules, PostgreSQL\'s EXCLUDE USING gist constraint enforces non-overlapping ranges atomically at the storage engine level. Reserve triggers for narrow, cross-cutting audit trails or updated_at timestamps rather than hiding complex business logic.',
          topics: ['regular views vs MATERIALIZED VIEW', 'REFRESH MATERIALIZED VIEW CONCURRENTLY', 'range types (tstzrange) and EXCLUDE USING gist', 'BEFORE/AFTER triggers for audit logs', 'keeping business logic visible vs hidden triggers'],
          practice:
            'Create a room_bookings table using tstzrange and EXCLUDE USING gist (room_id WITH =, during WITH &&) (with btree_gist) and verify overlapping bookings fail even under concurrent sessions.',
        },
      ],
      checkpoint:
        'Build a transit-headway window analytics suite, cycle-safe recursive BOM query, and two-session concurrency harness exercising FOR UPDATE SKIP LOCKED, SERIALIZABLE write-skew protection, and EXCLUDE USING gist.',
    },
    {
      level: 'expert',
      title: 'Query planners, index internals, VACUUM, migrations, and ops',
      goal: 'Diagnose query plans with EXPLAIN (ANALYZE, BUFFERS), design optimal B-tree/GIN/BRIN indexes, tune autovacuum, and ship zero-downtime migrations.',
      lessons: [
        {
          id: 'reading-explain-analyze-buffers',
          title: 'Reading EXPLAIN (ANALYZE, BUFFERS) and planner estimates',
          summary:
            'Never tune SQL blind—run EXPLAIN (ANALYZE, BUFFERS) to compare planner estimates against actual rows, execution time, and actual 8 KB page hits/reads (shared hit vs shared read). Remember EXPLAIN ANALYZE actually executes the statement, so wrap DML in BEGIN; EXPLAIN (ANALYZE, BUFFERS) ...; ROLLBACK;. When estimated rows diverge from actual rows by orders of magnitude (causing the planner to pick a catastrophic Nested Loop over a Hash Join), inspect stale statistics, correlated columns (CREATE STATISTICS), or non-sargable predicates.',
          topics: ['EXPLAIN (ANALYZE, BUFFERS) shared hit vs read', 'Seq Scan, Index Scan, Index-Only Scan, Bitmap Heap Scan', 'Nested Loop vs Hash Join vs Merge Join', 'spotting row-estimate miscalculations', 'extended statistics (CREATE STATISTICS) for correlated columns'],
          snippet: {
            lang: 'sql',
            code: 'EXPLAIN (ANALYZE, BUFFERS)\nSELECT o.id, o.total_cents\nFROM orders o\nWHERE o.customer_id = 42 AND o.created_at >= now() - interval \'30 days\'\nORDER BY o.created_at DESC\nLIMIT 20;',
            caption: 'Focus on shared buffer touches and estimate-vs-actual row ratios, not just wall-clock ms.',
          },
          practice:
            'Generate 1 million skewed rows with generate_series(), run EXPLAIN (ANALYZE, BUFFERS) before and after ANALYZE and indexing, and compare shared buffer reads and join strategies.',
        },
        {
          id: 'b-tree-composite-partial-and-covering-indexes',
          title: 'B-tree internals: column order, partial, covering, and sargability',
          summary:
            'A composite B-tree index on (a, b, c) is sorted by a, then b, then c—so put equality predicates (=) BEFORE range predicates (<, >, BETWEEN) or the trailing columns cannot narrow the tree traversal! Shrink huge indexes dramatically with partial indexes (CREATE INDEX ... ON jobs(created_at) WHERE status = \'queued\'), unlock ultra-fast Index-Only Scans (zero heap fetches) with covering INCLUDE (col) columns, and keep queries "sargable": writing WHERE date_trunc(\'day\', created_at) = ... prevents B-tree use—rewrite as created_at >= ... AND created_at < ... (or add an expression index).',
          topics: ['composite B-tree leftmost-prefix and equality-before-range rule', 'partial indexes (WHERE predicate) slashing size', 'covering INCLUDE indexes and Index-Only Scans', 'sargable predicates vs function-wrapped columns', 'write amplification and unused index cleanup'],
          snippet: {
            lang: 'sql',
            code: '-- Equality (customer_id) first, range (created_at) second, payload in INCLUDE:\nCREATE INDEX CONCURRENTLY idx_orders_cust_recent\n  ON orders (customer_id, created_at DESC)\n  INCLUDE (total_cents)\n  WHERE status <> \'cancelled\';',
            caption: 'One targeted partial covering index satisfies filtered customer feeds with an Index-Only Scan.',
          },
          practice:
            'Test a composite index (a, b) against queries filtering (a = 1 AND b > 5) vs (b = 5) vs (LOWER(code) = \'abc\') using EXPLAIN (ANALYZE, BUFFERS) to verify leftmost-prefix and sargability.',
        },
        {
          id: 'specialized-indexes-gin-gist-brin',
          title: 'Beyond B-tree: GIN, GiST, and BRIN index architectures',
          summary:
            'B-tree excels at scalar equality and ordering, but specialized PostgreSQL access methods solve workloads B-tree cannot touch. GIN (Generalized Inverted Index) indexes composite elements inside JSONB (@>), arrays, and tsvector full-text search with fast reads and heavier write updates. GiST indexes bounding boxes for PostGIS geometry, nearest-neighbor (<->), and range EXCLUSION constraints, while BRIN (Block Range Index) stores min/max summaries per 128-page block—occupying kilobytes instead of gigabytes on append-only time-series tables.',
          topics: ['GIN indexes for JSONB (jsonb_path_ops), arrays, tsvector', 'GiST indexes for ranges, PostGIS, and KNN (<->)', 'BRIN min/max block indexes for append-only logs', 'index size (pg_relation_size) vs write-cost tradeoffs', 'pg_trgm GIN indexes for fast ILIKE \'%term%\' search'],
          practice:
            'Compare index disk size (pg_size_pretty(pg_relation_size(...))) and EXPLAIN (ANALYZE, BUFFERS) latency between a B-tree and a BRIN index on a 5-million-row append-only timestamp table.',
        },
        {
          id: 'vacuum-bloat-and-storage-internals',
          title: 'MVCC storage internals, HOT updates, VACUUM, and bloat',
          summary:
            'Every PostgreSQL UPDATE leaves behind a dead tuple version until autovacuum reclaims its space, updates the Visibility Map (without a fresh Visibility Map, Index-Only Scans still fall back to slow heap fetches!), refreshes planner stats, and freezes old transaction IDs before XID wraparound. When an UPDATE changes no indexed columns and free space remains on the same 8 KB page (tunable via fillfactor), PostgreSQL performs a Heap-Only Tuple (HOT) update that skips updating indexes altogether. Monitor dead tuples in pg_stat_user_tables and long-running idle-in-transaction sessions that block vacuum cleanup.',
          topics: ['8 KB heap pages, dead tuples, and table bloat', 'autovacuum, Visibility Map, and XID freeze wraparound', 'HOT (Heap-Only Tuple) updates and fillfactor', 'pg_stat_user_tables dead-tuple monitoring', 'why idle-in-transaction sessions stall VACUUM'],
          practice:
            'Inspect n_live_tup, n_dead_tup, and n_tup_hot_upd in pg_stat_user_tables while running bulk updates on indexed vs non-indexed columns, then run VACUUM (VERBOSE, ANALYZE).',
        },
        {
          id: 'zero-downtime-schema-migrations',
          title: 'Zero-downtime migrations: expand-and-contract and lock_timeout',
          summary:
            'A careless migration can take down a busy production database in two seconds: DDL needing an ACCESS EXCLUSIVE lock queues behind a slow analytical query, and then EVERY subsequent app SELECT queues behind the waiting DDL! Always set SET lock_timeout = \'2s\' in migrations (retrying on lock timeout rather than stalling traffic), build indexes with CREATE INDEX CONCURRENTLY, add constraints in two phases (ADD CONSTRAINT ... CHECK (...) NOT VALID followed by VALIDATE CONSTRAINT, which takes only a lightweight lock), and evolve breaking schema changes via expand -> backfill in small batches -> switch code -> contract.',
          topics: ['expand-and-contract zero-downtime pattern', 'SET lock_timeout = \'2s\' preventing lock-queue pileups', 'CREATE INDEX CONCURRENTLY (non-blocking)', 'two-step NOT VALID + VALIDATE CONSTRAINT', 'batched backfills avoiding table-wide locks and bloat'],
          snippet: {
            lang: 'sql',
            code: 'SET lock_timeout = \'2s\';\n-- Phase 1: instantaneous metadata lock; enforces for new rows only\nALTER TABLE orders ADD CONSTRAINT chk_pos_total\n  CHECK (total_cents >= 0) NOT VALID;\n-- Phase 2: scans existing rows under SHARE UPDATE EXCLUSIVE (reads/writes proceed)\nALTER TABLE orders VALIDATE CONSTRAINT chk_pos_total;',
            caption: 'Two-step constraint validation avoids blocking production reads and writes on huge tables.',
          },
          practice:
            'Rehearse a full expand-backfill-validate-contract column migration on a live 1-million-row table with SET lock_timeout and CREATE INDEX CONCURRENTLY while a script runs concurrent reads/writes.',
        },
        {
          id: 'partitioning-pooling-and-pg-stat-statements',
          title: 'Partitioning, connection pooling, and pg_stat_statements ops',
          summary:
            'When an append-only event table reaches hundreds of gigabytes, declarative range partitioning (PARTITION BY RANGE (created_at)) lets you drop expired months instantaneously via DROP TABLE instead of generating massive DELETE vacuum bloat, while partition pruning skips irrelevant child tables automatically. Place a connection pooler like PgBouncer (transaction pooling mode) in front of PostgreSQL because hundreds of active backend processes thrash CPU caches and lock contention. Diagnose production slowness systematically via pg_stat_statements (top total_exec_time and shared_blks_read) and pg_stat_activity / pg_locks.',
          topics: ['declarative PARTITION BY RANGE and partition pruning', 'instant retention via DROP TABLE / DETACH CONCURRENTLY', 'PgBouncer transaction pooling vs connection limits', 'pg_stat_statements top-query triage', 'inspecting active lock chains in pg_stat_activity / pg_locks'],
          practice:
            'Enable pg_stat_statements on a local PostgreSQL instance, run a mixed workload, and write an ops query returning the top 5 statements by total_exec_time and average shared_blks_hit/read.',
        },
      ],
      checkpoint:
        'Publish a reproducible query-plan casebook on a 5-million-row skewed PostgreSQL dataset comparing B-tree, partial, covering INCLUDE, GIN, and BRIN indexes with EXPLAIN (ANALYZE, BUFFERS), VACUUM stats, and safe zero-downtime migration scripts.',
    },
  ],
  projects: [
    {
      id: 'three-valued-grade-lab',
      title: 'Three-valued NULL logic and deterministic grade-band analyzer',
      level: 'foundation',
      pitch:
        'Build a self-contained SQL script over inline VALUES fixtures containing missing scores and tied values. Classify grade bands via CASE, compute exact averages with COALESCE/NULLIF, and demonstrate NULL pitfalls such as NOT IN versus NOT EXISTS.',
      skills: ['three-valued NULL logic', 'CASE and COALESCE/NULLIF', 'deterministic ORDER BY'],
      milestones: [
        'Construct fixtures covering normal scores, zeroes, NULLs, and tied boundary cutoffs',
        'Verify AVG(score) vs AVG(COALESCE(score, 0)) and demonstrate the NOT IN NULL trap',
        'Order output deterministically with unique tie-breakers and assert expected counts',
      ],
    },
    {
      id: 'daily-telemetry-rollup',
      title: 'Daily sensor telemetry rollup with FILTER aggregation',
      level: 'foundation',
      pitch:
        'Aggregate raw timestamped hardware readings into daily health sheets reporting sample counts, missing-value counts, out-of-range anomalies, and min/avg/max metrics using GROUP BY, FILTER (WHERE ...), and HAVING. Enforce table constraints so corrupt timestamps or negative IDs cannot load.',
      skills: ['GROUP BY and HAVING', 'FILTER (WHERE ...) aggregates', 'DDL CHECK and TIMESTAMPTZ'],
      milestones: [
        'Create a constrained sensor_readings table using TIMESTAMPTZ and GENERATED ALWAYS AS IDENTITY',
        'Compute total, missing, and anomaly percentages in a single scan with FILTER (WHERE ...)',
        'Verify empty-day and all-NULL-day edge cases cleanly in PostgreSQL or SQLite',
      ],
    },
    {
      id: 'library-circulation-schema',
      title: 'Normalized 3NF library circulation and loan schema',
      level: 'core',
      pitch:
        'Model books, physical copies, patrons, reservations, and loans in clean Third Normal Form with explicit foreign-key delete policies and indexed FK columns. Add a partial unique index preventing any physical copy from having two active unreturned loans.',
      skills: ['3NF schema design', 'FOREIGN KEY policies and indexing', 'partial unique constraints'],
      milestones: [
        'Separate bibliographic titles from physical copy identities with proper FK constraints',
        'Enforce single-active-loan integrity via a partial UNIQUE index (WHERE returned_at IS NULL)',
        'Write availability, overdue-patron, and anti-join (NOT EXISTS) never-borrowed reports',
      ],
    },
    {
      id: 'invoice-payment-reconciler',
      title: 'Grain-safe invoice, line-item, and partial-payment reconciler',
      level: 'core',
      pitch:
        'Reconcile billing systems where each invoice has multiple line items, tax adjustments, and multiple partial or refunded payments without falling into Cartesian join multiplication. Flag underpaid, overpaid, and orphaned invoices cleanly using CTE pipelines.',
      skills: ['grain-safe CTE pre-aggregation', 'LEFT JOIN ON filtering', 'NUMERIC exact currency math'],
      milestones: [
        'Seed realistic fixtures with multi-line invoices, split payments, credit notes, and unpaid invoices',
        'Pre-aggregate lines and payments to 1 row per invoice_id before joining to invoices',
        'Reconcile total billed and paid against direct child table sums to prove zero fan-out drift',
      ],
    },
    {
      id: 'keyset-catalog-search',
      title: 'Keyset-paginated catalog search with LATERAL top-N queries',
      level: 'core',
      pitch:
        'Build a catalog query suite supporting keyset seek pagination over (updated_at, id), LEFT JOIN LATERAL to attach the latest price and top 2 reviews per item, and safe parameterized + allowlisted sort dispatch. Benchmark page 1 vs page 5,000 against naive OFFSET.',
      skills: ['keyset tuple pagination', 'LEFT JOIN LATERAL', 'parameterized query safety'],
      milestones: [
        'Implement forward/backward keyset pagination handling tied timestamps deterministically',
        'Attach latest pricing and top-2 reviews per product cleanly via LEFT JOIN LATERAL',
        'Compare EXPLAIN (ANALYZE, BUFFERS) cost of OFFSET 50000 against keyset seek pagination',
      ],
    },
    {
      id: 'transit-headway-analytics',
      title: 'Transit headway and rolling-delay window analytics suite',
      level: 'advanced',
      pitch:
        'Analyze public-transit departure logs across routes using window functions (LAG, LEAD, DENSE_RANK, and explicit ROWS vs RANGE frames). Detect bus bunching, compute rolling 5-trip headways, and flag routes exceeding headway SLAs.',
      skills: ['window functions (LAG/LEAD)', 'ROWS vs RANGE frame clauses', 'named WINDOW clauses'],
      milestones: [
        'Partition departures by route and direction to compute exact inter-vehicle headways with LAG',
        'Calculate rolling 5-departure average headways using explicit ROWS BETWEEN frames',
        'Detect bunching clusters (< 2 min gap) and longest service gaps per route per day',
      ],
    },
    {
      id: 'recursive-bom-and-calendar',
      title: 'Cycle-safe recursive BOM cost rollup and gap-filled calendar',
      level: 'advanced',
      pitch:
        'Model nested hardware assemblies (sub-assemblies containing parts and sub-assemblies) and roll up total required quantities and unit costs across arbitrary depth using WITH RECURSIVE with cycle detection. Pair with generate_series() to produce gap-free daily production timelines.',
      skills: ['WITH RECURSIVE trees/DAGs', 'cycle detection (CYCLE / path arrays)', 'generate_series gap filling'],
      milestones: [
        'Traverse multi-level assembly graphs multiplying edge quantities down to leaf parts',
        'Verify cycle protection rejects or terminates safely when an accidental cycle is inserted',
        'Join daily output counts against generate_series() so zero-output days render explicitly as 0',
      ],
    },
    {
      id: 'concurrent-booking-and-queue-lab',
      title: 'Concurrent seat reservation and SKIP LOCKED worker harness',
      level: 'advanced',
      pitch:
        'Write a reproducible two-session concurrency harness testing seat reservations and background job claiming under READ COMMITTED, REPEATABLE READ, and SERIALIZABLE isolation. Enforce zero overlapping time bookings with EXCLUDE USING gist and race-free job claiming with FOR UPDATE SKIP LOCKED.',
      skills: ['MVCC isolation levels', 'FOR UPDATE SKIP LOCKED', 'EXCLUDE USING gist ranges'],
      milestones: [
        'Prove concurrent workers claim disjoint jobs without waiting via FOR UPDATE SKIP LOCKED',
        'Reproduce write skew under REPEATABLE READ and eliminate it via SERIALIZABLE + retry loop',
        'Prevent overlapping room/seat intervals atomically with tstzrange and EXCLUDE USING gist',
      ],
      stretch: 'Add a dead-letter lease-reaper query reclaiming stalled running jobs past a timeout.',
    },
    {
      id: 'idempotent-partitioned-warehouse',
      title: 'Idempotent incremental daily warehouse with declarative partitioning',
      level: 'expert',
      pitch:
        'Design a repeatable ETL warehouse pipeline that stages raw event batches, merges idempotently via ON CONFLICT / MERGE into monthly range-partitioned fact tables, and refreshes concurrent materialized summary views. Re-run overlapping batches to prove exact reconciliation.',
      skills: ['declarative RANGE partitioning', 'idempotent ON CONFLICT / MERGE', 'MATERIALIZED VIEW CONCURRENTLY'],
      milestones: [
        'Partition fact tables by month and verify partition pruning in EXPLAIN (ANALYZE, BUFFERS)',
        'Load duplicate and late-arriving batches idempotently with MERGE / ON CONFLICT DO UPDATE',
        'Refresh summary materialized views CONCURRENTLY and reconcile totals against raw staging',
      ],
    },
    {
      id: 'skewed-query-plan-casebook',
      title: '5-million-row skewed query-plan and zero-downtime migration casebook',
      level: 'expert',
      pitch:
        'Generate a realistically skewed 5-million-row PostgreSQL dataset covering orders, events, JSONB metadata, and full-text docs. Document EXPLAIN (ANALYZE, BUFFERS) case studies comparing B-tree, composite, partial, covering INCLUDE, GIN, and BRIN indexes plus HOT updates and lock-safe migrations.',
      skills: ['EXPLAIN (ANALYZE, BUFFERS)', 'B-tree / partial / INCLUDE / GIN / BRIN', 'zero-downtime NOT VALID / CONCURRENTLY'],
      milestones: [
        'Synthesize skewed, correlated data and capture baseline Seq Scan buffer counts and timings',
        'Compare composite, partial, covering INCLUDE, GIN (JSONB/FTS), and BRIN index sizes and plans',
        'Execute and document a zero-downtime expand/backfill/VALIDATE/CONCURRENTLY migration with lock_timeout',
      ],
    },
  ],
  books: [
    {
      title: 'SQL Performance Explained',
      author: 'Markus Winand',
      kind: 'book',
      free: true,
      note: 'Crystal-clear, vendor-neutral explanation of B-tree index internals, composite column order, joins, and pagination.',
    },
    {
      title: 'SQL Antipatterns, Volume 1',
      author: 'Bill Karwin',
      kind: 'book',
      note: 'Catalogs the real-world schema, query, and NULL/join mistakes engineers make and shows the clean relational fix.',
    },
    {
      title: 'The Art of PostgreSQL',
      author: 'Dimitri Fontaine',
      kind: 'book',
      note: 'Deep practical guide to writing expressive business logic in SQL with CTEs, windows, JSONB, and indexing.',
    },
    {
      title: 'PostgreSQL 14 Internals',
      author: 'Egor Rogov',
      kind: 'book',
      free: true,
      note: 'In-depth look at MVCC tuple versions, VACUUM, buffer cache, WAL, locks, and the query planner.',
    },
  ],
  resources: [
    {
      title: 'PostgreSQL Official Documentation',
      kind: 'docs',
      url: 'https://www.postgresql.org/docs/current/',
      free: true,
      note: 'One of the finest technical manuals in software: SQL syntax, MVCC, indexes, EXPLAIN, and VACUUM.',
    },
    {
      title: 'Use The Index, Luke!',
      kind: 'docs',
      url: 'https://use-the-index-luke.com/',
      free: true,
      note: 'Free online companion to SQL Performance Explained focusing on index design and execution plans.',
    },
    {
      title: 'PostgreSQL Exercises (pgexercises)',
      kind: 'practice',
      url: 'https://pgexercises.com/',
      free: true,
      note: 'Interactive browser exercises progressing from joins and aggregates through window functions and recursive CTEs.',
    },
    {
      title: 'SQLite Documentation',
      kind: 'docs',
      url: 'https://www.sqlite.org/docs.html',
      free: true,
      note: 'Clear reference for embedded SQL, WAL mode, query planner behavior, and strict tables.',
    },
    {
      title: 'Modern SQL',
      kind: 'article',
      url: 'https://modern-sql.com/',
      free: true,
      note: 'Up-to-date reference on modern SQL standard features (FILTER, LATERAL, MERGE, window frames, JSON).',
    },
  ],
}
