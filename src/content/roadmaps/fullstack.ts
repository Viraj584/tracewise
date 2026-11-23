import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "fullstack",
  title: "Full-stack engineering",
  summary: "Carry a user workflow through the browser, service and database.",
  visual: "http-lifecycle",
  outcome: "Portfolio evidence: Deliver an accessible loan workflow with recovery evidence.",
  nodes: [
    {
      id: "user-journeys",
      title: "User journeys",
      level: "foundation",
      summary: "Identify the shortest complete user task.",
      topics: ["User journeys"],
      dependsOn: [],
      languages: ["typescript", "sql"]
    },
    {
      id: "semantic-views",
      title: "Semantic views",
      level: "foundation",
      summary: "Represent each action with a native control.",
      topics: ["Semantic views"],
      dependsOn: [],
      languages: ["typescript", "sql"]
    },
    {
      id: "walking-skeleton",
      title: "Walking skeleton",
      level: "foundation",
      summary: "Connect a form to a minimal endpoint.",
      topics: ["Walking skeleton", "User journeys", "Semantic views"],
      dependsOn: ["user-journeys", "semantic-views"],
      languages: ["typescript", "sql"]
    },
    {
      id: "data-modeling",
      title: "Data modeling",
      level: "core",
      summary: "Choose keys from domain invariants.",
      topics: ["Data modeling"],
      dependsOn: ["walking-skeleton"],
      languages: ["typescript", "sql"]
    },
    {
      id: "api-contracts",
      title: "API contracts",
      level: "core",
      summary: "Describe request and response shapes.",
      topics: ["API contracts"],
      dependsOn: ["user-journeys"],
      languages: ["typescript", "sql"]
    },
    {
      id: "typed-boundaries",
      title: "Typed boundaries",
      level: "core",
      summary: "Validate a payload before persisting it.",
      topics: ["Typed boundaries", "Data modeling", "API contracts"],
      dependsOn: ["data-modeling", "api-contracts"],
      languages: ["typescript", "sql"]
    },
    {
      id: "sessions",
      title: "Sessions",
      level: "core",
      summary: "Define login and expiry behavior.",
      topics: ["Sessions"],
      dependsOn: ["typed-boundaries"],
      languages: ["typescript", "sql"]
    },
    {
      id: "access-rules",
      title: "Access rules",
      level: "core",
      summary: "Distinguish authors from readers.",
      topics: ["Access rules"],
      dependsOn: ["data-modeling"],
      languages: ["typescript", "sql"]
    },
    {
      id: "protected-workflows",
      title: "Protected workflows",
      level: "core",
      summary: "Apply ownership checks to a complete edit flow.",
      topics: ["Protected workflows", "Sessions", "Access rules"],
      dependsOn: ["sessions", "access-rules"],
      languages: ["typescript", "sql"]
    },
    {
      id: "optimistic-updates",
      title: "Optimistic updates",
      level: "advanced",
      summary: "Model pending and confirmed states.",
      topics: ["Optimistic updates"],
      dependsOn: ["protected-workflows"],
      languages: ["typescript", "sql"]
    },
    {
      id: "write-conflicts",
      title: "Write conflicts",
      level: "advanced",
      summary: "Detect stale versions at save time.",
      topics: ["Write conflicts"],
      dependsOn: ["sessions"],
      languages: ["typescript", "sql"]
    },
    {
      id: "conflict-feedback",
      title: "Conflict feedback",
      level: "advanced",
      summary: "Let users recover their edits after concurrent changes.",
      topics: ["Conflict feedback", "Optimistic updates", "Write conflicts"],
      dependsOn: ["optimistic-updates", "write-conflicts"],
      languages: ["typescript", "sql"]
    },
    {
      id: "browser-tests",
      title: "Browser tests",
      level: "advanced",
      summary: "Exercise a journey through visible controls.",
      topics: ["Browser tests"],
      dependsOn: ["conflict-feedback"],
      languages: ["typescript", "sql"]
    },
    {
      id: "seed-data",
      title: "Seed data",
      level: "advanced",
      summary: "Build reproducible fixtures for multiple roles.",
      topics: ["Seed data"],
      dependsOn: ["optimistic-updates"],
      languages: ["typescript", "sql"]
    },
    {
      id: "integration-testing",
      title: "Integration testing",
      level: "advanced",
      summary: "Verify browser and service against the same contract.",
      topics: ["Integration testing", "Browser tests", "Seed data"],
      dependsOn: ["browser-tests", "seed-data"],
      languages: ["typescript", "sql"]
    },
    {
      id: "database-migrations",
      title: "Database migrations",
      level: "expert",
      summary: "Plan compatibility across staggered deploys.",
      topics: ["Database migrations"],
      dependsOn: ["integration-testing"],
      languages: ["typescript", "sql"]
    },
    {
      id: "observability",
      title: "Observability",
      level: "expert",
      summary: "Correlate a browser error with a server trace.",
      topics: ["Observability"],
      dependsOn: ["browser-tests"],
      languages: ["typescript", "sql"]
    },
    {
      id: "product-operations",
      title: "Product operations",
      level: "expert",
      summary: "Roll back a release and verify persisted state.",
      topics: ["Product operations", "Database migrations", "Observability"],
      dependsOn: ["database-migrations", "observability"],
      languages: ["typescript", "sql"]
    }
  ],
  projects: [
    {
      id: "fullstack-suggestion-box",
      title: "Suggestion box",
      level: "foundation",
      pitch: "Submit a suggestion and retrieve it after a reload.",
      skills: ["User journeys", "Semantic views", "Walking skeleton"]
    },
    {
      id: "fullstack-inventory-editor",
      title: "Inventory editor",
      level: "core",
      pitch: "Reject a malformed record at the server boundary.",
      skills: ["Data modeling", "API contracts", "Typed boundaries"]
    },
    {
      id: "fullstack-private-drafts",
      title: "Private drafts",
      level: "core",
      pitch: "Test draft visibility from a second account.",
      skills: ["Sessions", "Access rules", "Protected workflows"]
    },
    {
      id: "fullstack-shared-checklist",
      title: "Shared checklist",
      level: "advanced",
      pitch: "Reconcile two edits to the same checklist item.",
      skills: ["Optimistic updates", "Write conflicts", "Conflict feedback"]
    },
    {
      id: "fullstack-release-rehearsal",
      title: "Release rehearsal",
      level: "advanced",
      pitch: "Run a complete checkout against a disposable database.",
      skills: ["Browser tests", "Seed data", "Integration testing"]
    },
    {
      id: "fullstack-community-lending-desk",
      title: "Community lending desk",
      level: "expert",
      pitch: "Deliver an accessible loan workflow with recovery evidence.",
      skills: ["Database migrations", "Observability", "Product operations"]
    }
  ],
  certifications: ["github-actions"],
  books: ["ddia", "inclusive-design"]
}

