import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "cybersecurity-offensive",
  title: "Security assessment",
  summary: "Scope security assessments, review designs and communicate verifiable remediation.",
  visual: "tls-handshake",
  outcome: "Portfolio evidence: Deliver a scoped review, redacted evidence and closure decisions.",
  nodes: [
    {
      id: "authorization",
      title: "Authorization",
      level: "foundation",
      summary: "Document owner approval and boundaries.",
      topics: ["Authorization"],
      dependsOn: [],
      languages: ["python"]
    },
    {
      id: "asset-context",
      title: "Asset context",
      level: "foundation",
      summary: "Identify critical services and custodians.",
      topics: ["Asset context"],
      dependsOn: [],
      languages: ["python"]
    },
    {
      id: "rules-of-engagement",
      title: "Rules of engagement",
      level: "foundation",
      summary: "Define stop conditions and escalation contacts.",
      topics: ["Rules of engagement", "Authorization", "Asset context"],
      dependsOn: ["authorization", "asset-context"],
      languages: ["python"]
    },
    {
      id: "data-flows",
      title: "Data flows",
      level: "core",
      summary: "Trace sensitive data through a design.",
      topics: ["Data flows"],
      dependsOn: ["rules-of-engagement"],
      languages: ["python"]
    },
    {
      id: "trust-assumptions",
      title: "Trust assumptions",
      level: "core",
      summary: "List the authority each component assumes.",
      topics: ["Trust assumptions"],
      dependsOn: ["authorization"],
      languages: ["python"]
    },
    {
      id: "threat-modeling",
      title: "Threat modeling",
      level: "core",
      summary: "Prioritize design weaknesses by impact.",
      topics: ["Threat modeling", "Data flows", "Trust assumptions"],
      dependsOn: ["data-flows", "trust-assumptions"],
      languages: ["python"]
    },
    {
      id: "code-review",
      title: "Code review",
      level: "core",
      summary: "Trace input validation in a supplied function.",
      topics: ["Code review"],
      dependsOn: ["threat-modeling"],
      languages: ["python"]
    },
    {
      id: "access-policy",
      title: "Access policy",
      level: "core",
      summary: "Compare intended and implemented permissions.",
      topics: ["Access policy"],
      dependsOn: ["data-flows"],
      languages: ["python"]
    },
    {
      id: "finding-evidence",
      title: "Finding evidence",
      level: "core",
      summary: "Describe a flawed authorization check from source.",
      topics: ["Finding evidence", "Code review", "Access policy"],
      dependsOn: ["code-review", "access-policy"],
      languages: ["python"]
    },
    {
      id: "dependency-inventory",
      title: "Dependency inventory",
      level: "advanced",
      summary: "Match component versions to vendor advisories.",
      topics: ["Dependency inventory"],
      dependsOn: ["finding-evidence"],
      languages: ["python"]
    },
    {
      id: "exposure-context",
      title: "Exposure context",
      level: "advanced",
      summary: "Check whether a component is deployed and reachable.",
      topics: ["Exposure context"],
      dependsOn: ["code-review"],
      languages: ["python"]
    },
    {
      id: "priority-decisions",
      title: "Priority decisions",
      level: "advanced",
      summary: "Combine asset impact with vendor guidance.",
      topics: ["Priority decisions", "Dependency inventory", "Exposure context"],
      dependsOn: ["dependency-inventory", "exposure-context"],
      languages: ["python"]
    },
    {
      id: "severity",
      title: "Severity",
      level: "advanced",
      summary: "Distinguish potential impact from observed evidence.",
      topics: ["Severity"],
      dependsOn: ["priority-decisions"],
      languages: ["python"]
    },
    {
      id: "remediation-design",
      title: "Remediation design",
      level: "advanced",
      summary: "Choose a control that enforces the missing invariant.",
      topics: ["Remediation design"],
      dependsOn: ["dependency-inventory"],
      languages: ["python"]
    },
    {
      id: "retest-criteria",
      title: "Retest criteria",
      level: "advanced",
      summary: "Define observable acceptance checks for a fix.",
      topics: ["Retest criteria", "Severity", "Remediation design"],
      dependsOn: ["severity", "remediation-design"],
      languages: ["python"]
    },
    {
      id: "reporting",
      title: "Reporting",
      level: "expert",
      summary: "Write a finding for both maintainers and owners.",
      topics: ["Reporting"],
      dependsOn: ["retest-criteria"],
      languages: ["python"]
    },
    {
      id: "disclosure-coordination",
      title: "Disclosure coordination",
      level: "expert",
      summary: "Agree on ownership and communication timing.",
      topics: ["Disclosure coordination"],
      dependsOn: ["severity"],
      languages: ["python"]
    },
    {
      id: "assessment-handoff",
      title: "Assessment handoff",
      level: "expert",
      summary: "Track unresolved uncertainty and residual risk.",
      topics: ["Assessment handoff", "Reporting", "Disclosure coordination"],
      dependsOn: ["reporting", "disclosure-coordination"],
      languages: ["python"]
    }
  ],
  projects: [
    {
      id: "cybersecurity-offensive-assessment-charter",
      title: "Assessment charter",
      level: "foundation",
      pitch: "Write a bounded assessment plan for a fictional service.",
      skills: ["Authorization", "Asset context", "Rules of engagement"]
    },
    {
      id: "cybersecurity-offensive-design-review",
      title: "Design review",
      level: "core",
      pitch: "Annotate a service diagram with assumptions and owners.",
      skills: ["Data flows", "Trust assumptions", "Threat modeling"]
    },
    {
      id: "cybersecurity-offensive-review-memo",
      title: "Review memo",
      level: "core",
      pitch: "Explain a policy mismatch and propose a minimal correction.",
      skills: ["Code review", "Access policy", "Finding evidence"]
    },
    {
      id: "cybersecurity-offensive-advisory-triage",
      title: "Advisory triage",
      level: "advanced",
      pitch: "Rank a software inventory for patch review.",
      skills: ["Dependency inventory", "Exposure context", "Priority decisions"]
    },
    {
      id: "cybersecurity-offensive-fix-acceptance-pack",
      title: "Fix acceptance pack",
      level: "advanced",
      pitch: "Review a patch and document the expected access matrix.",
      skills: ["Severity", "Remediation design", "Retest criteria"]
    },
    {
      id: "cybersecurity-offensive-assessment-portfolio",
      title: "Assessment portfolio",
      level: "expert",
      pitch: "Deliver a scoped review, redacted evidence and closure decisions.",
      skills: ["Reporting", "Disclosure coordination", "Assessment handoff"]
    }
  ],
  certifications: ["oscp", "ejpt", "pnpt"],
  books: ["security-engineering", "threat-modeling"]
}

