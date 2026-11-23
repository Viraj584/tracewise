import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "data-engineering",
  title: "Data engineering",
  summary: "Build pipelines that can be replayed and audited.",
  visual: "data-pipeline",
  outcome: "Portfolio evidence: Deliver a documented dataset and demonstrate an audited correction.",
  nodes: [
    {
      id: "source-contracts",
      title: "Source contracts",
      level: "foundation",
      summary: "Document identifiers and event time.",
      topics: ["Source contracts"],
      dependsOn: [],
      languages: ["python", "sql"]
    },
    {
      id: "file-formats",
      title: "File formats",
      level: "foundation",
      summary: "Compare row and column access costs.",
      topics: ["File formats"],
      dependsOn: [],
      languages: ["python", "sql"]
    },
    {
      id: "ingestion",
      title: "Ingestion",
      level: "foundation",
      summary: "Preserve raw payloads and arrival metadata.",
      topics: ["Ingestion", "Source contracts", "File formats"],
      dependsOn: ["source-contracts", "file-formats"],
      languages: ["python", "sql"]
    },
    {
      id: "table-grain",
      title: "Table grain",
      level: "core",
      summary: "Choose one fact per row.",
      topics: ["Table grain"],
      dependsOn: ["ingestion"],
      languages: ["python", "sql"]
    },
    {
      id: "dimensions",
      title: "Dimensions",
      level: "core",
      summary: "Separate descriptive attributes from events.",
      topics: ["Dimensions"],
      dependsOn: ["source-contracts"],
      languages: ["python", "sql"]
    },
    {
      id: "warehouse-models",
      title: "Warehouse models",
      level: "core",
      summary: "Join facts without multiplying totals.",
      topics: ["Warehouse models", "Table grain", "Dimensions"],
      dependsOn: ["table-grain", "dimensions"],
      languages: ["python", "sql"]
    },
    {
      id: "partitions",
      title: "Partitions",
      level: "core",
      summary: "Choose keys that support pruning.",
      topics: ["Partitions"],
      dependsOn: ["warehouse-models"],
      languages: ["python", "sql"]
    },
    {
      id: "incremental-loads",
      title: "Incremental loads",
      level: "core",
      summary: "Track a durable extraction cursor.",
      topics: ["Incremental loads"],
      dependsOn: ["table-grain"],
      languages: ["python", "sql"]
    },
    {
      id: "backfills",
      title: "Backfills",
      level: "core",
      summary: "Replay a date range without double counting.",
      topics: ["Backfills", "Partitions", "Incremental loads"],
      dependsOn: ["partitions", "incremental-loads"],
      languages: ["python", "sql"]
    },
    {
      id: "event-time",
      title: "Event time",
      level: "advanced",
      summary: "Distinguish occurrence from processing time.",
      topics: ["Event time"],
      dependsOn: ["backfills"],
      languages: ["python", "sql"]
    },
    {
      id: "watermarks",
      title: "Watermarks",
      level: "advanced",
      summary: "Bound the accepted lateness of input.",
      topics: ["Watermarks"],
      dependsOn: ["partitions"],
      languages: ["python", "sql"]
    },
    {
      id: "windowed-streams",
      title: "Windowed streams",
      level: "advanced",
      summary: "Revise results when late events arrive.",
      topics: ["Windowed streams", "Event time", "Watermarks"],
      dependsOn: ["event-time", "watermarks"],
      languages: ["python", "sql"]
    },
    {
      id: "orchestration",
      title: "Orchestration",
      level: "advanced",
      summary: "Define task dependencies and retries.",
      topics: ["Orchestration"],
      dependsOn: ["windowed-streams"],
      languages: ["python", "sql"]
    },
    {
      id: "data-quality",
      title: "Data quality",
      level: "advanced",
      summary: "Check uniqueness and completeness at boundaries.",
      topics: ["Data quality"],
      dependsOn: ["event-time"],
      languages: ["python", "sql"]
    },
    {
      id: "observability",
      title: "Observability",
      level: "advanced",
      summary: "Localize a bad partition using lineage.",
      topics: ["Observability", "Orchestration", "Data quality"],
      dependsOn: ["orchestration", "data-quality"],
      languages: ["python", "sql"]
    },
    {
      id: "schema-evolution",
      title: "Schema evolution",
      level: "expert",
      summary: "Check consumer compatibility.",
      topics: ["Schema evolution"],
      dependsOn: ["observability"],
      languages: ["python", "sql"]
    },
    {
      id: "access-governance",
      title: "Access governance",
      level: "expert",
      summary: "Map sensitive attributes to retention rules.",
      topics: ["Access governance"],
      dependsOn: ["orchestration"],
      languages: ["python", "sql"]
    },
    {
      id: "data-products",
      title: "Data products",
      level: "expert",
      summary: "Publish versioned tables with service expectations.",
      topics: ["Data products", "Schema evolution", "Access governance"],
      dependsOn: ["schema-evolution", "access-governance"],
      languages: ["python", "sql"]
    }
  ],
  projects: [
    {
      id: "data-engineering-landing-zone",
      title: "Landing zone",
      level: "foundation",
      pitch: "Ingest two source versions without losing their original bytes.",
      skills: ["Source contracts", "File formats", "Ingestion"]
    },
    {
      id: "data-engineering-ticket-warehouse",
      title: "Ticket warehouse",
      level: "core",
      pitch: "Reconcile daily totals with the source ledger.",
      skills: ["Table grain", "Dimensions", "Warehouse models"]
    },
    {
      id: "data-engineering-backfill-runner",
      title: "Backfill runner",
      level: "core",
      pitch: "Reprocess overlapping windows and compare checksums.",
      skills: ["Partitions", "Incremental loads", "Backfills"]
    },
    {
      id: "data-engineering-transit-counter",
      title: "Transit counter",
      level: "advanced",
      pitch: "Replay an out-of-order trip feed and inspect revised totals.",
      skills: ["Event time", "Watermarks", "Windowed streams"]
    },
    {
      id: "data-engineering-quality-console",
      title: "Quality console",
      level: "advanced",
      pitch: "Trace an incorrect report to its originating batch.",
      skills: ["Orchestration", "Data quality", "Observability"]
    },
    {
      id: "data-engineering-analytics-handoff",
      title: "Analytics handoff",
      level: "expert",
      pitch: "Deliver a documented dataset and demonstrate an audited correction.",
      skills: ["Schema evolution", "Access governance", "Data products"]
    }
  ],
  certifications: ["db-data", "gcp-data"],
  books: ["ddia", "data-fundamentals"]
}

