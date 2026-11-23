import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "qa-testing",
  title: "Quality engineering",
  summary: "Design tests that expose product risks and explain failures.",
  visual: "ci-pipeline",
  outcome: "Portfolio evidence: Deliver a risk matrix, reproducible failures and release criteria.",
  nodes: [
    {
      id: "risk-analysis",
      title: "Risk analysis",
      level: "foundation",
      summary: "Prioritize behaviors by impact and uncertainty.",
      topics: ["Risk analysis"],
      dependsOn: [],
      languages: ["python", "typescript"]
    },
    {
      id: "test-oracles",
      title: "Test oracles",
      level: "foundation",
      summary: "Specify how correctness can be observed.",
      topics: ["Test oracles"],
      dependsOn: [],
      languages: ["python", "typescript"]
    },
    {
      id: "acceptance-examples",
      title: "Acceptance examples",
      level: "foundation",
      summary: "Turn ambiguous requirements into concrete cases.",
      topics: ["Acceptance examples", "Risk analysis", "Test oracles"],
      dependsOn: ["risk-analysis", "test-oracles"],
      languages: ["python", "typescript"]
    },
    {
      id: "partitions",
      title: "Partitions",
      level: "core",
      summary: "Group inputs by expected behavior.",
      topics: ["Partitions"],
      dependsOn: ["acceptance-examples"],
      languages: ["python", "typescript"]
    },
    {
      id: "boundary-values",
      title: "Boundary values",
      level: "core",
      summary: "Choose cases around changes in rules.",
      topics: ["Boundary values"],
      dependsOn: ["risk-analysis"],
      languages: ["python", "typescript"]
    },
    {
      id: "table-driven-tests",
      title: "Table-driven tests",
      level: "core",
      summary: "Share one oracle across a matrix of inputs.",
      topics: ["Table-driven tests", "Partitions", "Boundary values"],
      dependsOn: ["partitions", "boundary-values"],
      languages: ["python", "typescript"]
    },
    {
      id: "fixtures",
      title: "Fixtures",
      level: "core",
      summary: "Keep each case independent and repeatable.",
      topics: ["Fixtures"],
      dependsOn: ["table-driven-tests"],
      languages: ["python", "typescript"]
    },
    {
      id: "test-doubles",
      title: "Test doubles",
      level: "core",
      summary: "Substitute dependencies at stable seams.",
      topics: ["Test doubles"],
      dependsOn: ["partitions"],
      languages: ["python", "typescript"]
    },
    {
      id: "component-tests",
      title: "Component tests",
      level: "core",
      summary: "Check observable behavior in isolation.",
      topics: ["Component tests", "Fixtures", "Test doubles"],
      dependsOn: ["fixtures", "test-doubles"],
      languages: ["python", "typescript"]
    },
    {
      id: "service-contracts",
      title: "Service contracts",
      level: "advanced",
      summary: "Define consumer expectations for payloads.",
      topics: ["Service contracts"],
      dependsOn: ["component-tests"],
      languages: ["python", "typescript"]
    },
    {
      id: "integration-setup",
      title: "Integration setup",
      level: "advanced",
      summary: "Create reproducible data and dependencies.",
      topics: ["Integration setup"],
      dependsOn: ["fixtures"],
      languages: ["python", "typescript"]
    },
    {
      id: "api-verification",
      title: "API verification",
      level: "advanced",
      summary: "Check version compatibility and failure responses.",
      topics: ["API verification", "Service contracts", "Integration setup"],
      dependsOn: ["service-contracts", "integration-setup"],
      languages: ["python", "typescript"]
    },
    {
      id: "browser-locators",
      title: "Browser locators",
      level: "advanced",
      summary: "Target user-visible roles and names.",
      topics: ["Browser locators"],
      dependsOn: ["api-verification"],
      languages: ["python", "typescript"]
    },
    {
      id: "asynchronous-ui",
      title: "Asynchronous UI",
      level: "advanced",
      summary: "Wait for a meaningful state transition.",
      topics: ["Asynchronous UI"],
      dependsOn: ["service-contracts"],
      languages: ["python", "typescript"]
    },
    {
      id: "journey-tests",
      title: "Journey tests",
      level: "advanced",
      summary: "Exercise a critical workflow through the UI.",
      topics: ["Journey tests", "Browser locators", "Asynchronous UI"],
      dependsOn: ["browser-locators", "asynchronous-ui"],
      languages: ["python", "typescript"]
    },
    {
      id: "flaky-signals",
      title: "Flaky signals",
      level: "expert",
      summary: "Distinguish product races from harness failures.",
      topics: ["Flaky signals"],
      dependsOn: ["journey-tests"],
      languages: ["python", "typescript"]
    },
    {
      id: "coverage-review",
      title: "Coverage review",
      level: "expert",
      summary: "Find risky behavior missing from current checks.",
      topics: ["Coverage review"],
      dependsOn: ["browser-locators"],
      languages: ["python", "typescript"]
    },
    {
      id: "quality-gates",
      title: "Quality gates",
      level: "expert",
      summary: "Combine failure evidence with release policy.",
      topics: ["Quality gates", "Flaky signals", "Coverage review"],
      dependsOn: ["flaky-signals", "coverage-review"],
      languages: ["python", "typescript"]
    }
  ],
  projects: [
    {
      id: "qa-testing-acceptance-deck",
      title: "Acceptance deck",
      level: "foundation",
      pitch: "Agree on edge cases for a booking policy.",
      skills: ["Risk analysis", "Test oracles", "Acceptance examples"]
    },
    {
      id: "qa-testing-fare-calculator-suite",
      title: "Fare calculator suite",
      level: "core",
      pitch: "Cover every price boundary including the exact threshold.",
      skills: ["Partitions", "Boundary values", "Table-driven tests"]
    },
    {
      id: "qa-testing-notification-harness",
      title: "Notification harness",
      level: "core",
      pitch: "Exercise success and retry behavior with a fake clock.",
      skills: ["Fixtures", "Test doubles", "Component tests"]
    },
    {
      id: "qa-testing-consumer-suite",
      title: "Consumer suite",
      level: "advanced",
      pitch: "Catch a breaking field change before deployment.",
      skills: ["Service contracts", "Integration setup", "API verification"]
    },
    {
      id: "qa-testing-checkout-probe",
      title: "Checkout probe",
      level: "advanced",
      pitch: "Verify recovery after a declined test payment.",
      skills: ["Browser locators", "Asynchronous UI", "Journey tests"]
    },
    {
      id: "qa-testing-release-dossier",
      title: "Release dossier",
      level: "expert",
      pitch: "Deliver a risk matrix, reproducible failures and release criteria.",
      skills: ["Flaky signals", "Coverage review", "Quality gates"]
    }
  ],
  certifications: ["istqb", "github-actions"],
  books: ["testing-lisa", "unit-testing"]
}

