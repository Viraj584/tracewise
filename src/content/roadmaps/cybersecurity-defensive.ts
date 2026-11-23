import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "cybersecurity-defensive",
  title: "Defensive cybersecurity",
  summary: "Investigate security events and verify which controls protect a service.",
  visual: "firewall-rules",
  outcome: "Portfolio evidence: Deliver an incident record with a verified restoration.",
  nodes: [
    {
      id: "asset-inventory",
      title: "Asset inventory",
      level: "foundation",
      summary: "Identify owners and data classes.",
      topics: ["Asset inventory"],
      dependsOn: [],
      languages: ["python", "bash"]
    },
    {
      id: "trust-boundaries",
      title: "Trust boundaries",
      level: "foundation",
      summary: "Draw where authority changes hands.",
      topics: ["Trust boundaries"],
      dependsOn: [],
      languages: ["python", "bash"]
    },
    {
      id: "risk-register",
      title: "Risk register",
      level: "foundation",
      summary: "Prioritize risks with a named owner.",
      topics: ["Risk register", "Asset inventory", "Trust boundaries"],
      dependsOn: ["asset-inventory", "trust-boundaries"],
      languages: ["python", "bash"]
    },
    {
      id: "identity-lifecycle",
      title: "Identity lifecycle",
      level: "core",
      summary: "Check onboarding and offboarding paths.",
      topics: ["Identity lifecycle"],
      dependsOn: ["risk-register"],
      languages: ["python", "bash"]
    },
    {
      id: "least-privilege",
      title: "Least privilege",
      level: "core",
      summary: "Compare granted rights with job tasks.",
      topics: ["Least privilege"],
      dependsOn: ["asset-inventory"],
      languages: ["python", "bash"]
    },
    {
      id: "access-reviews",
      title: "Access reviews",
      level: "core",
      summary: "Document and retest removed permissions.",
      topics: ["Access reviews", "Identity lifecycle", "Least privilege"],
      dependsOn: ["identity-lifecycle", "least-privilege"],
      languages: ["python", "bash"]
    },
    {
      id: "log-schemas",
      title: "Log schemas",
      level: "core",
      summary: "Normalize identity and timestamps.",
      topics: ["Log schemas"],
      dependsOn: ["access-reviews"],
      languages: ["python", "bash"]
    },
    {
      id: "evidence-handling",
      title: "Evidence handling",
      level: "core",
      summary: "Record provenance and retention periods.",
      topics: ["Evidence handling"],
      dependsOn: ["identity-lifecycle"],
      languages: ["python", "bash"]
    },
    {
      id: "timeline-analysis",
      title: "Timeline analysis",
      level: "core",
      summary: "Correlate events using stable identifiers.",
      topics: ["Timeline analysis", "Log schemas", "Evidence handling"],
      dependsOn: ["log-schemas", "evidence-handling"],
      languages: ["python", "bash"]
    },
    {
      id: "host-baselines",
      title: "Host baselines",
      level: "advanced",
      summary: "Record expected services and package sources.",
      topics: ["Host baselines"],
      dependsOn: ["timeline-analysis"],
      languages: ["python", "bash"]
    },
    {
      id: "network-policy",
      title: "Network policy",
      level: "advanced",
      summary: "Describe permitted application flows.",
      topics: ["Network policy"],
      dependsOn: ["log-schemas"],
      languages: ["python", "bash"]
    },
    {
      id: "control-validation",
      title: "Control validation",
      level: "advanced",
      summary: "Compare observed configuration with policy.",
      topics: ["Control validation", "Host baselines", "Network policy"],
      dependsOn: ["host-baselines", "network-policy"],
      languages: ["python", "bash"]
    },
    {
      id: "alert-quality",
      title: "Alert quality",
      level: "advanced",
      summary: "Separate benign administrative changes from incidents.",
      topics: ["Alert quality"],
      dependsOn: ["control-validation"],
      languages: ["python", "bash"]
    },
    {
      id: "triage",
      title: "Triage",
      level: "advanced",
      summary: "Record scope and uncertainty.",
      topics: ["Triage"],
      dependsOn: ["host-baselines"],
      languages: ["python", "bash"]
    },
    {
      id: "response-playbooks",
      title: "Response playbooks",
      level: "advanced",
      summary: "Tie containment actions to recovery criteria.",
      topics: ["Response playbooks", "Alert quality", "Triage"],
      dependsOn: ["alert-quality", "triage"],
      languages: ["python", "bash"]
    },
    {
      id: "backup-integrity",
      title: "Backup integrity",
      level: "expert",
      summary: "Verify restoration with application checks.",
      topics: ["Backup integrity"],
      dependsOn: ["response-playbooks"],
      languages: ["python", "bash"]
    },
    {
      id: "incident-exercises",
      title: "Incident exercises",
      level: "expert",
      summary: "Rehearse handoffs and evidence custody.",
      topics: ["Incident exercises"],
      dependsOn: ["alert-quality"],
      languages: ["python", "bash"]
    },
    {
      id: "assurance-reports",
      title: "Assurance reports",
      level: "expert",
      summary: "Connect findings to owners and retest dates.",
      topics: ["Assurance reports", "Backup integrity", "Incident exercises"],
      dependsOn: ["backup-integrity", "incident-exercises"],
      languages: ["python", "bash"]
    }
  ],
  projects: [
    {
      id: "cybersecurity-defensive-service-inventory",
      title: "Service inventory",
      level: "foundation",
      pitch: "Map one service from data entry to retention.",
      skills: ["Asset inventory", "Trust boundaries", "Risk register"]
    },
    {
      id: "cybersecurity-defensive-access-audit",
      title: "Access audit",
      level: "core",
      pitch: "Find stale accounts in a synthetic directory.",
      skills: ["Identity lifecycle", "Least privilege", "Access reviews"]
    },
    {
      id: "cybersecurity-defensive-incident-timeline",
      title: "Incident timeline",
      level: "core",
      pitch: "Reconstruct a fictional account lockout from logs.",
      skills: ["Log schemas", "Evidence handling", "Timeline analysis"]
    },
    {
      id: "cybersecurity-defensive-baseline-assessor",
      title: "Baseline assessor",
      level: "advanced",
      pitch: "Report drift in a supplied configuration snapshot.",
      skills: ["Host baselines", "Network policy", "Control validation"]
    },
    {
      id: "cybersecurity-defensive-triage-desk",
      title: "Triage desk",
      level: "advanced",
      pitch: "Classify sample alerts and justify each escalation.",
      skills: ["Alert quality", "Triage", "Response playbooks"]
    },
    {
      id: "cybersecurity-defensive-recovery-exercise",
      title: "Recovery exercise",
      level: "expert",
      pitch: "Deliver an incident record with a verified restoration.",
      skills: ["Backup integrity", "Incident exercises", "Assurance reports"]
    }
  ],
  certifications: ["security-plus", "btl1"],
  books: ["security-engineering", "security-monitoring"]
}

