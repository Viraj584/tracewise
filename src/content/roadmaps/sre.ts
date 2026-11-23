import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "sre",
  title: "Site reliability engineering",
  summary: "Operate services against user-facing objectives and test their recovery.",
  visual: "load-balancer",
  outcome: "Portfolio evidence: Deliver an SLO dashboard and a measured recovery drill.",
  nodes: [
    {
      id: "user-journeys",
      title: "User journeys",
      level: "foundation",
      summary: "Choose what success means to a caller.",
      topics: ["User journeys"],
      dependsOn: [],
      languages: ["go", "python"]
    },
    {
      id: "telemetry",
      title: "Telemetry",
      level: "foundation",
      summary: "Distinguish counters from gauges.",
      topics: ["Telemetry"],
      dependsOn: [],
      languages: ["go", "python"]
    },
    {
      id: "service-indicators",
      title: "Service indicators",
      level: "foundation",
      summary: "Calculate a success ratio from request events.",
      topics: ["Service indicators", "User journeys", "Telemetry"],
      dependsOn: ["user-journeys", "telemetry"],
      languages: ["go", "python"]
    },
    {
      id: "objectives",
      title: "Objectives",
      level: "core",
      summary: "Choose a window and target for an indicator.",
      topics: ["Objectives"],
      dependsOn: ["service-indicators"],
      languages: ["go", "python"]
    },
    {
      id: "error-budgets",
      title: "Error budgets",
      level: "core",
      summary: "Calculate tolerable failures over that window.",
      topics: ["Error budgets"],
      dependsOn: ["user-journeys"],
      languages: ["go", "python"]
    },
    {
      id: "alert-policies",
      title: "Alert policies",
      level: "core",
      summary: "Page on actionable budget consumption.",
      topics: ["Alert policies", "Objectives", "Error budgets"],
      dependsOn: ["objectives", "error-budgets"],
      languages: ["go", "python"]
    },
    {
      id: "traffic-models",
      title: "Traffic models",
      level: "core",
      summary: "Describe arrivals and concurrency.",
      topics: ["Traffic models"],
      dependsOn: ["alert-policies"],
      languages: ["go", "python"]
    },
    {
      id: "saturation",
      title: "Saturation",
      level: "core",
      summary: "Locate queues and resource limits.",
      topics: ["Saturation"],
      dependsOn: ["objectives"],
      languages: ["go", "python"]
    },
    {
      id: "load-testing",
      title: "Load testing",
      level: "core",
      summary: "Find the first bottleneck under controlled demand.",
      topics: ["Load testing", "Traffic models", "Saturation"],
      dependsOn: ["traffic-models", "saturation"],
      languages: ["go", "python"]
    },
    {
      id: "timeouts",
      title: "Timeouts",
      level: "advanced",
      summary: "Bound the time spent waiting downstream.",
      topics: ["Timeouts"],
      dependsOn: ["load-testing"],
      languages: ["go", "python"]
    },
    {
      id: "retry-budgets",
      title: "Retry budgets",
      level: "advanced",
      summary: "Limit amplified work during failures.",
      topics: ["Retry budgets"],
      dependsOn: ["traffic-models"],
      languages: ["go", "python"]
    },
    {
      id: "overload-control",
      title: "Overload control",
      level: "advanced",
      summary: "Shed excess demand while preserving useful work.",
      topics: ["Overload control", "Timeouts", "Retry budgets"],
      dependsOn: ["timeouts", "retry-budgets"],
      languages: ["go", "python"]
    },
    {
      id: "incident-roles",
      title: "Incident roles",
      level: "advanced",
      summary: "Separate coordination from investigation.",
      topics: ["Incident roles"],
      dependsOn: ["overload-control"],
      languages: ["go", "python"]
    },
    {
      id: "runbooks",
      title: "Runbooks",
      level: "advanced",
      summary: "Record signals and reversible actions.",
      topics: ["Runbooks"],
      dependsOn: ["timeouts"],
      languages: ["go", "python"]
    },
    {
      id: "postmortems",
      title: "Postmortems",
      level: "advanced",
      summary: "Connect contributing factors to concrete follow-ups.",
      topics: ["Postmortems", "Incident roles", "Runbooks"],
      dependsOn: ["incident-roles", "runbooks"],
      languages: ["go", "python"]
    },
    {
      id: "change-risk",
      title: "Change risk",
      level: "expert",
      summary: "Classify blast radius and reversibility.",
      topics: ["Change risk"],
      dependsOn: ["postmortems"],
      languages: ["go", "python"]
    },
    {
      id: "recovery-testing",
      title: "Recovery testing",
      level: "expert",
      summary: "Verify backups against application invariants.",
      topics: ["Recovery testing"],
      dependsOn: ["incident-roles"],
      languages: ["go", "python"]
    },
    {
      id: "operational-readiness",
      title: "Operational readiness",
      level: "expert",
      summary: "Exercise a release against failure scenarios.",
      topics: ["Operational readiness", "Change risk", "Recovery testing"],
      dependsOn: ["change-risk", "recovery-testing"],
      languages: ["go", "python"]
    }
  ],
  projects: [
    {
      id: "sre-availability-notebook",
      title: "Availability notebook",
      level: "foundation",
      pitch: "Explain how missing observations affect a success ratio.",
      skills: ["User journeys", "Telemetry", "Service indicators"]
    },
    {
      id: "sre-budget-monitor",
      title: "Budget monitor",
      level: "core",
      pitch: "Replay a short spike and a sustained outage through the policy.",
      skills: ["Objectives", "Error budgets", "Alert policies"]
    },
    {
      id: "sre-capacity-report",
      title: "Capacity report",
      level: "core",
      pitch: "Plot throughput and tail latency as concurrency rises.",
      skills: ["Traffic models", "Saturation", "Load testing"]
    },
    {
      id: "sre-bounded-queue",
      title: "Bounded queue",
      level: "advanced",
      pitch: "Show that the service recovers after a burst.",
      skills: ["Timeouts", "Retry budgets", "Overload control"]
    },
    {
      id: "sre-incident-tabletop",
      title: "Incident tabletop",
      level: "advanced",
      pitch: "Hand an incident timeline to a teammate for a replay.",
      skills: ["Incident roles", "Runbooks", "Postmortems"]
    },
    {
      id: "sre-launch-review",
      title: "Launch review",
      level: "expert",
      pitch: "Deliver an SLO dashboard and a measured recovery drill.",
      skills: ["Change risk", "Recovery testing", "Operational readiness"]
    }
  ],
  certifications: ["cka", "gcp-devops"],
  books: ["sre-book", "systems-performance"]
}

