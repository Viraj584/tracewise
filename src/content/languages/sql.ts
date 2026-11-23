import type { Language } from '../schema';

export const language: Language = {
  id: "sql",
  name: "SQL",
  family: "query",
  year: 1974,
  creators: "Donald D. Chamberlin and Raymond F. Boyce",
  paradigms: [
    "declarative",
    "relational"
  ],
  typing: "schema-based, dialect-dependent",
  usedFor: [
    "relational databases",
    "analytics",
    "transactional systems"
  ],
  tagline: "Describe relationships and let a database plan how to retrieve the result.",
  hello: {
    lang: "sql",
    code: "SELECT 'Hello' AS greeting;"
  },
  visual: "sql-join",
  stages: [
    {
      level: "foundation",
      title: "Rows and predicates",
      goal: "Write deterministic PostgreSQL queries over small relations.",
      lessons: [
        {
          id: "produce-a-relation",
          title: "Produce a relation",
          summary: "A query returns rows with named columns. VALUES supplies a small relation directly in PostgreSQL.",
          topics: [
            "SELECT",
            "VALUES"
          ],
          snippet: {
            lang: "sql",
            code: "SELECT pin FROM (VALUES (2), (5)) AS pins(pin);"
          }
        },
        {
          id: "filter-rows",
          title: "Filter rows",
          summary: "WHERE keeps rows whose predicate is true. A comparison involving NULL usually yields unknown.",
          topics: [
            "WHERE",
            "predicates"
          ],
          snippet: {
            lang: "sql",
            code: "SELECT x FROM (VALUES (1), (NULL)) AS t(x) WHERE x IS NOT NULL;"
          }
        },
        {
          id: "guarantee-ordering",
          title: "Guarantee ordering",
          summary: "Results have no promised order without ORDER BY. Include a unique tie breaker when paging through equal sort keys.",
          topics: [
            "ORDER BY",
            "tie breakers"
          ],
          snippet: {
            lang: "sql",
            code: "SELECT x FROM (VALUES (3), (1)) AS t(x) ORDER BY x;"
          }
        },
        {
          id: "summarize-a-group",
          title: "Summarize a group",
          summary: "COUNT(*) counts rows while COUNT(column) skips null values. Group keys determine the grain of each output row.",
          topics: [
            "COUNT",
            "GROUP BY"
          ]
        }
      ],
      checkpoint: "Complete the daily sample summary project. Verify null handling."
    },
    {
      level: "core",
      title: "Relations with integrity",
      goal: "Combine tables without losing the meaning of keys or missing data.",
      lessons: [
        {
          id: "declare-identity",
          title: "Declare identity",
          summary: "A primary key identifies a row and disallows nulls. Use a separate unique constraint for another candidate key.",
          topics: [
            "PRIMARY KEY",
            "UNIQUE"
          ],
          snippet: {
            lang: "sql",
            code: "CREATE TABLE probe (id integer PRIMARY KEY, label text UNIQUE);"
          }
        },
        {
          id: "keep-unmatched-rows",
          title: "Keep unmatched rows",
          summary: "A left join keeps left rows even without a match. Moving a right-side filter into WHERE can remove those preserved rows.",
          topics: [
            "LEFT JOIN",
            "ON"
          ],
          snippet: {
            lang: "sql",
            code: "SELECT a.id, b.v FROM (VALUES (1),(2)) a(id) LEFT JOIN (VALUES (1,9)) b(id,v) ON a.id = b.id;"
          }
        },
        {
          id: "constrain-references",
          title: "Constrain references",
          summary: "A foreign key enforces a relationship across tables. Choose deletion behavior that fits the record lifecycle.",
          topics: [
            "FOREIGN KEY",
            "delete actions"
          ]
        },
        {
          id: "aggregate-at-the-right-grain",
          title: "Aggregate at the right grain",
          summary: "Joining two child tables can multiply rows before a sum. Aggregate each child at the desired grain before joining totals.",
          topics: [
            "join multiplication",
            "subqueries"
          ]
        }
      ],
      checkpoint: "Complete the invoice reconciliation project. Verify multiple payments per invoice."
    },
    {
      level: "advanced",
      title: "Queries across time",
      goal: "Express ordered analytics and maintain transactional consistency.",
      lessons: [
        {
          id: "compute-a-running-sum",
          title: "Compute a running sum",
          summary: "Window functions preserve individual rows. Supply an ordering and an explicit frame for a running total.",
          topics: [
            "window frames",
            "OVER"
          ],
          snippet: {
            lang: "sql",
            code: "SELECT i, sum(i) OVER (ORDER BY i ROWS UNBOUNDED PRECEDING) FROM (VALUES (1),(2)) t(i);"
          }
        },
        {
          id: "traverse-a-hierarchy",
          title: "Traverse a hierarchy",
          summary: "A recursive query combines a seed with successive steps. Include a termination condition and consider cycles.",
          topics: [
            "recursive CTE",
            "termination"
          ],
          snippet: {
            lang: "sql",
            code: "WITH RECURSIVE n(i) AS (VALUES (1) UNION ALL SELECT i+1 FROM n WHERE i<3) SELECT i FROM n;"
          }
        },
        {
          id: "group-writes-atomically",
          title: "Group writes atomically",
          summary: "Transactions couple related changes. Roll back a simulated failed transfer and inspect both balances.",
          topics: [
            "BEGIN",
            "ROLLBACK"
          ]
        },
        {
          id: "reason-about-isolation",
          title: "Reason about isolation",
          summary: "Concurrent sessions can see different snapshots. Run paired transactions to distinguish read committed and repeatable read behavior.",
          topics: [
            "MVCC",
            "snapshots"
          ]
        }
      ],
      checkpoint: "Complete the seat reservation harness project. Verify a single winner."
    },
    {
      level: "expert",
      title: "Plans and schema evolution",
      goal: "Tune a measured query and release a compatible schema change.",
      lessons: [
        {
          id: "read-a-query-plan",
          title: "Read a query plan",
          summary: "Compare estimated row counts with actual counts. Use a read-only test query because ANALYZE executes the statement.",
          topics: [
            "EXPLAIN ANALYZE",
            "buffers"
          ],
          snippet: {
            lang: "sql",
            code: "EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM generate_series(1,100) AS t(x) WHERE x > 50;"
          }
        },
        {
          id: "choose-a-composite-index",
          title: "Choose a composite index",
          summary: "Column order affects which predicates narrow an index scan. Measure read gains alongside storage and write overhead.",
          topics: [
            "B-tree",
            "selectivity"
          ]
        },
        {
          id: "migrate-in-stages",
          title: "Migrate in stages",
          summary: "Expand the schema before deploying code that needs a new column. Backfill and validate existing rows before tightening constraints.",
          topics: [
            "backfills",
            "locks"
          ]
        },
        {
          id: "budget-connection-work",
          title: "Budget connection work",
          summary: "Connection limits and long transactions affect throughput. Correlate query latency with waiting sessions before changing indexes.",
          topics: [
            "connection pools",
            "lock waits"
          ]
        }
      ],
      checkpoint: "Complete the query plan casebook project. Document measured reads and update costs."
    }
  ],
  projects: [
    {
      id: "inline-grade-sheet",
      title: "Inline grade sheet",
      level: "foundation",
      pitch: "Turn a fixture of scores into labeled bands.",
      skills: [
        "VALUES",
        "CASE"
      ],
      milestones: [
        "Define scores",
        "Classify bands",
        "Check cutoffs"
      ]
    },
    {
      id: "daily-sample-summary",
      title: "Daily sample summary",
      level: "foundation",
      pitch: "Summarize counts and missing readings by day.",
      skills: [
        "grouping",
        "NULL"
      ],
      milestones: [
        "Load a fixture",
        "Group by day",
        "Verify null handling"
      ]
    },
    {
      id: "library-circulation-schema",
      title: "Library circulation schema",
      level: "core",
      pitch: "Model copies and loans with distinct identities.",
      skills: [
        "foreign keys",
        "joins"
      ],
      milestones: [
        "Create keys",
        "Insert loans",
        "List available copies"
      ]
    },
    {
      id: "invoice-reconciliation",
      title: "Invoice reconciliation",
      level: "core",
      pitch: "Find invoices whose payments differ from the amount due.",
      skills: [
        "aggregation",
        "joins"
      ],
      milestones: [
        "Aggregate lines",
        "Aggregate payments",
        "Verify multiple payments per invoice"
      ]
    },
    {
      id: "transit-headway-analyzer",
      title: "Transit headway analyzer",
      level: "advanced",
      pitch: "Measure gaps between departures on each route.",
      skills: [
        "window functions",
        "frames"
      ],
      milestones: [
        "Partition departures",
        "Compute prior times",
        "Flag large gaps"
      ]
    },
    {
      id: "seat-reservation-harness",
      title: "Seat reservation harness",
      level: "advanced",
      pitch: "Exercise competing reservations in two database sessions.",
      skills: [
        "transactions",
        "isolation"
      ],
      milestones: [
        "Declare uniqueness",
        "Interleave transactions",
        "Verify a single winner"
      ]
    },
    {
      id: "incremental-warehouse",
      title: "Incremental warehouse",
      level: "expert",
      pitch: "Maintain queryable daily facts from repeatable source batches.",
      skills: [
        "upserts",
        "schema evolution"
      ],
      milestones: [
        "Stage raw data",
        "Merge idempotently",
        "Reconcile reruns against source totals"
      ]
    },
    {
      id: "query-plan-casebook",
      title: "Query plan casebook",
      level: "expert",
      pitch: "Publish reproducible plan studies for a realistically skewed dataset.",
      skills: [
        "indexes",
        "benchmarking"
      ],
      milestones: [
        "Generate correlated data",
        "Compare candidate indexes",
        "Document measured reads and update costs"
      ]
    }
  ],
  books: [
    {
      title: "SQL for Smarties",
      author: "Joe Celko",
      kind: "book"
    },
    {
      title: "SQL Antipatterns",
      author: "Bill Karwin",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "PostgreSQL SQL documentation",
      url: "https://www.postgresql.org/docs/current/sql.html",
      kind: "docs",
      free: true
    },
    {
      title: "PostgreSQL Exercises",
      url: "https://pgexercises.com/",
      kind: "practice",
      free: true
    }
  ]
};
