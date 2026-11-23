import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "backend",
  title: "Backend engineering",
  summary: "Deliver services with explicit data contracts and predictable failure handling.",
  visual: "http-lifecycle",
  outcome: "Portfolio evidence: Demonstrate a rollback while old clients continue reading.",
  nodes: [
    {
      id: "http-semantics",
      title: "HTTP semantics",
      level: "foundation",
      summary: "Choose methods and status codes for a resource.",
      topics: ["HTTP semantics"],
      dependsOn: [],
      languages: ["go", "python", "sql"]
    },
    {
      id: "request-parsing",
      title: "Request parsing",
      level: "foundation",
      summary: "Validate boundary types before applying domain rules.",
      topics: ["Request parsing"],
      dependsOn: [],
      languages: ["go", "python", "sql"]
    },
    {
      id: "resource-handlers",
      title: "Resource handlers",
      level: "foundation",
      summary: "Return structured errors for invalid requests.",
      topics: ["Resource handlers", "HTTP semantics", "Request parsing"],
      dependsOn: ["http-semantics", "request-parsing"],
      languages: ["go", "python", "sql"]
    },
    {
      id: "relational-models",
      title: "Relational models",
      level: "core",
      summary: "Identify keys and functional dependencies.",
      topics: ["Relational models"],
      dependsOn: ["resource-handlers"],
      languages: ["go", "python", "sql"]
    },
    {
      id: "transactions",
      title: "Transactions",
      level: "core",
      summary: "Define operations that must commit together.",
      topics: ["Transactions"],
      dependsOn: ["http-semantics"],
      languages: ["go", "python", "sql"]
    },
    {
      id: "concurrent-writes",
      title: "Concurrent writes",
      level: "core",
      summary: "Protect a booking invariant under simultaneous requests.",
      topics: ["Concurrent writes", "Relational models", "Transactions"],
      dependsOn: ["relational-models", "transactions"],
      languages: ["go", "python", "sql"]
    },
    {
      id: "authentication",
      title: "Authentication",
      level: "core",
      summary: "Map a verified identity to a session.",
      topics: ["Authentication"],
      dependsOn: ["concurrent-writes"],
      languages: ["go", "python", "sql"]
    },
    {
      id: "authorization",
      title: "Authorization",
      level: "core",
      summary: "Express resource ownership in policy tests.",
      topics: ["Authorization"],
      dependsOn: ["relational-models"],
      languages: ["go", "python", "sql"]
    },
    {
      id: "tenant-isolation",
      title: "Tenant isolation",
      level: "core",
      summary: "Apply policy at every data access boundary.",
      topics: ["Tenant isolation", "Authentication", "Authorization"],
      dependsOn: ["authentication", "authorization"],
      languages: ["go", "python", "sql"]
    },
    {
      id: "queues",
      title: "Queues",
      level: "advanced",
      summary: "Separate acknowledgment from completion.",
      topics: ["Queues"],
      dependsOn: ["tenant-isolation"],
      languages: ["go", "python", "sql"]
    },
    {
      id: "idempotency",
      title: "Idempotency",
      level: "advanced",
      summary: "Give a logical operation a stable identity.",
      topics: ["Idempotency"],
      dependsOn: ["authentication"],
      languages: ["go", "python", "sql"]
    },
    {
      id: "retry-semantics",
      title: "Retry semantics",
      level: "advanced",
      summary: "Handle duplicate deliveries after a worker crash.",
      topics: ["Retry semantics", "Queues", "Idempotency"],
      dependsOn: ["queues", "idempotency"],
      languages: ["go", "python", "sql"]
    },
    {
      id: "indexes",
      title: "Indexes",
      level: "advanced",
      summary: "Read a query plan against representative cardinalities.",
      topics: ["Indexes"],
      dependsOn: ["retry-semantics"],
      languages: ["go", "python", "sql"]
    },
    {
      id: "cache-invalidation",
      title: "Cache invalidation",
      level: "advanced",
      summary: "Define ownership of cached values.",
      topics: ["Cache invalidation"],
      dependsOn: ["queues"],
      languages: ["go", "python", "sql"]
    },
    {
      id: "latency-analysis",
      title: "Latency analysis",
      level: "advanced",
      summary: "Separate network delay from storage work.",
      topics: ["Latency analysis", "Indexes", "Cache invalidation"],
      dependsOn: ["indexes", "cache-invalidation"],
      languages: ["go", "python", "sql"]
    },
    {
      id: "schema-evolution",
      title: "Schema evolution",
      level: "expert",
      summary: "Stage additive and destructive changes separately.",
      topics: ["Schema evolution"],
      dependsOn: ["latency-analysis"],
      languages: ["go", "python", "sql"]
    },
    {
      id: "release-health",
      title: "Release health",
      level: "expert",
      summary: "Choose a rollback signal from user-visible errors.",
      topics: ["Release health"],
      dependsOn: ["indexes"],
      languages: ["go", "python", "sql"]
    },
    {
      id: "rolling-upgrades",
      title: "Rolling upgrades",
      level: "expert",
      summary: "Run two API versions against a shared schema.",
      topics: ["Rolling upgrades", "Schema evolution", "Release health"],
      dependsOn: ["schema-evolution", "release-health"],
      languages: ["go", "python", "sql"]
    }
  ],
  projects: [
    {
      id: "backend-booking-endpoint",
      title: "Booking endpoint",
      level: "foundation",
      pitch: "Reject invalid time ranges with field-level errors.",
      skills: ["HTTP semantics", "Request parsing", "Resource handlers"]
    },
    {
      id: "backend-seat-allocator",
      title: "Seat allocator",
      level: "core",
      pitch: "Show that two clients cannot claim the last seat.",
      skills: ["Relational models", "Transactions", "Concurrent writes"]
    },
    {
      id: "backend-team-notebook",
      title: "Team notebook",
      level: "core",
      pitch: "Prove that one team cannot read another team's notes.",
      skills: ["Authentication", "Authorization", "Tenant isolation"]
    },
    {
      id: "backend-receipt-worker",
      title: "Receipt worker",
      level: "advanced",
      pitch: "Replay the same payment event and produce one receipt.",
      skills: ["Queues", "Idempotency", "Retry semantics"]
    },
    {
      id: "backend-catalog-search",
      title: "Catalog search",
      level: "advanced",
      pitch: "Explain a slow request using traces and query plans.",
      skills: ["Indexes", "Cache invalidation", "Latency analysis"]
    },
    {
      id: "backend-compatible-migration",
      title: "Compatible migration",
      level: "expert",
      pitch: "Demonstrate a rollback while old clients continue reading.",
      skills: ["Schema evolution", "Release health", "Rolling upgrades"]
    }
  ],
  certifications: ["aws-developer"],
  books: ["ddia", "api-design"]
}

