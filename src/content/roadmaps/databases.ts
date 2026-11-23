import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "databases",
  title: "Database engineering",
  summary: "Design storage and query paths with explicit consistency guarantees.",
  visual: "database-btree",
  outcome: "Portfolio evidence: Plot staleness and availability under a delayed follower.",
  nodes: [
    {
      id: "relational-keys",
      title: "Relational keys",
      level: "foundation",
      summary: "Identify candidate and foreign keys.",
      topics: ["Relational keys"],
      dependsOn: [],
      languages: ["sql", "go"]
    },
    {
      id: "functional-dependencies",
      title: "Functional dependencies",
      level: "foundation",
      summary: "Explain update anomalies in a relation.",
      topics: ["Functional dependencies"],
      dependsOn: [],
      languages: ["sql", "go"]
    },
    {
      id: "schema-design",
      title: "Schema design",
      level: "foundation",
      summary: "Enforce business invariants with constraints.",
      topics: ["Schema design", "Relational keys", "Functional dependencies"],
      dependsOn: ["relational-keys", "functional-dependencies"],
      languages: ["sql", "go"]
    },
    {
      id: "join-semantics",
      title: "Join semantics",
      level: "core",
      summary: "Predict row counts across inner and outer joins.",
      topics: ["Join semantics"],
      dependsOn: ["schema-design"],
      languages: ["sql", "go"]
    },
    {
      id: "aggregation",
      title: "Aggregation",
      level: "core",
      summary: "Choose a grouping grain before computing totals.",
      topics: ["Aggregation"],
      dependsOn: ["relational-keys"],
      languages: ["sql", "go"]
    },
    {
      id: "query-correctness",
      title: "Query correctness",
      level: "core",
      summary: "Test results against nulls and duplicates.",
      topics: ["Query correctness", "Join semantics", "Aggregation"],
      dependsOn: ["join-semantics", "aggregation"],
      languages: ["sql", "go"]
    },
    {
      id: "page-layouts",
      title: "Page layouts",
      level: "core",
      summary: "Map records onto fixed-size pages.",
      topics: ["Page layouts"],
      dependsOn: ["query-correctness"],
      languages: ["sql", "go"]
    },
    {
      id: "index-structures",
      title: "Index structures",
      level: "core",
      summary: "Compare ordered traversal and point lookups.",
      topics: ["Index structures"],
      dependsOn: ["join-semantics"],
      languages: ["sql", "go"]
    },
    {
      id: "query-plans",
      title: "Query plans",
      level: "core",
      summary: "Inspect estimated and actual work.",
      topics: ["Query plans", "Page layouts", "Index structures"],
      dependsOn: ["page-layouts", "index-structures"],
      languages: ["sql", "go"]
    },
    {
      id: "transactions",
      title: "Transactions",
      level: "advanced",
      summary: "Group changes behind a commit boundary.",
      topics: ["Transactions"],
      dependsOn: ["query-plans"],
      languages: ["sql", "go"]
    },
    {
      id: "isolation",
      title: "Isolation",
      level: "advanced",
      summary: "Describe what a concurrent reader can observe.",
      topics: ["Isolation"],
      dependsOn: ["page-layouts"],
      languages: ["sql", "go"]
    },
    {
      id: "concurrency-control",
      title: "Concurrency control",
      level: "advanced",
      summary: "Trace conflicts under a chosen isolation level.",
      topics: ["Concurrency control", "Transactions", "Isolation"],
      dependsOn: ["transactions", "isolation"],
      languages: ["sql", "go"]
    },
    {
      id: "write-ahead-logging",
      title: "Write-ahead logging",
      level: "advanced",
      summary: "Order durable log and data writes.",
      topics: ["Write-ahead logging"],
      dependsOn: ["concurrency-control"],
      languages: ["sql", "go"]
    },
    {
      id: "checkpoints",
      title: "Checkpoints",
      level: "advanced",
      summary: "Bound how much history recovery replays.",
      topics: ["Checkpoints"],
      dependsOn: ["transactions"],
      languages: ["sql", "go"]
    },
    {
      id: "crash-recovery",
      title: "Crash recovery",
      level: "advanced",
      summary: "Verify committed state after interruption.",
      topics: ["Crash recovery", "Write-ahead logging", "Checkpoints"],
      dependsOn: ["write-ahead-logging", "checkpoints"],
      languages: ["sql", "go"]
    },
    {
      id: "replication",
      title: "Replication",
      level: "expert",
      summary: "Distinguish acknowledgment from visibility.",
      topics: ["Replication"],
      dependsOn: ["crash-recovery"],
      languages: ["sql", "go"]
    },
    {
      id: "partitioning",
      title: "Partitioning",
      level: "expert",
      summary: "Choose a key with balanced access patterns.",
      topics: ["Partitioning"],
      dependsOn: ["write-ahead-logging"],
      languages: ["sql", "go"]
    },
    {
      id: "distributed-storage",
      title: "Distributed storage",
      level: "expert",
      summary: "State behavior when a replica falls behind.",
      topics: ["Distributed storage", "Replication", "Partitioning"],
      dependsOn: ["replication", "partitioning"],
      languages: ["sql", "go"]
    }
  ],
  projects: [
    {
      id: "databases-library-ledger",
      title: "Library ledger",
      level: "foundation",
      pitch: "Prevent duplicate loans and orphaned records.",
      skills: ["Relational keys", "Functional dependencies", "Schema design"]
    },
    {
      id: "databases-billing-audit",
      title: "Billing audit",
      level: "core",
      pitch: "Reconcile line items to invoice totals.",
      skills: ["Join semantics", "Aggregation", "Query correctness"]
    },
    {
      id: "databases-plan-diary",
      title: "Plan diary",
      level: "core",
      pitch: "Measure one query before and after indexing.",
      skills: ["Page layouts", "Index structures", "Query plans"]
    },
    {
      id: "databases-reservation-harness",
      title: "Reservation harness",
      level: "advanced",
      pitch: "Reproduce allowed interleavings and check the seat invariant.",
      skills: ["Transactions", "Isolation", "Concurrency control"]
    },
    {
      id: "databases-toy-journal",
      title: "Toy journal",
      level: "advanced",
      pitch: "Replay complete log entries and discard a partial tail.",
      skills: ["Write-ahead logging", "Checkpoints", "Crash recovery"]
    },
    {
      id: "databases-replica-simulator",
      title: "Replica simulator",
      level: "expert",
      pitch: "Plot staleness and availability under a delayed follower.",
      skills: ["Replication", "Partitioning", "Distributed storage"]
    }
  ],
  certifications: ["db-data"],
  books: ["database-internals", "ddia"]
}

