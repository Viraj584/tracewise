import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "devops",
  title: "DevOps engineering",
  summary: "Automate reproducible builds, releases and infrastructure changes.",
  visual: "ci-pipeline",
  outcome: "Portfolio evidence: Restore a service from versioned infrastructure and backups.",
  nodes: [
    {
      id: "build-inputs",
      title: "Build inputs",
      level: "foundation",
      summary: "Pin the versions consumed by a build.",
      topics: ["Build inputs"],
      dependsOn: [],
      languages: ["bash", "python"]
    },
    {
      id: "shell-automation",
      title: "Shell automation",
      level: "foundation",
      summary: "Propagate exit codes through each step.",
      topics: ["Shell automation"],
      dependsOn: [],
      languages: ["bash", "python"]
    },
    {
      id: "reproducible-artifacts",
      title: "Reproducible artifacts",
      level: "foundation",
      summary: "Compare outputs from two clean builds.",
      topics: ["Reproducible artifacts", "Build inputs", "Shell automation"],
      dependsOn: ["build-inputs", "shell-automation"],
      languages: ["bash", "python"]
    },
    {
      id: "ci-jobs",
      title: "CI jobs",
      level: "core",
      summary: "Separate build and test dependencies.",
      topics: ["CI jobs"],
      dependsOn: ["reproducible-artifacts"],
      languages: ["bash", "python"]
    },
    {
      id: "artifact-storage",
      title: "Artifact storage",
      level: "core",
      summary: "Tie an artifact identity to its source revision.",
      topics: ["Artifact storage"],
      dependsOn: ["build-inputs"],
      languages: ["bash", "python"]
    },
    {
      id: "promotion",
      title: "Promotion",
      level: "core",
      summary: "Promote the same digest across environments.",
      topics: ["Promotion", "CI jobs", "Artifact storage"],
      dependsOn: ["ci-jobs", "artifact-storage"],
      languages: ["bash", "python"]
    },
    {
      id: "image-layers",
      title: "Image layers",
      level: "core",
      summary: "Order instructions around cache reuse.",
      topics: ["Image layers"],
      dependsOn: ["promotion"],
      languages: ["bash", "python"]
    },
    {
      id: "runtime-configuration",
      title: "Runtime configuration",
      level: "core",
      summary: "Separate secrets from images.",
      topics: ["Runtime configuration"],
      dependsOn: ["ci-jobs"],
      languages: ["bash", "python"]
    },
    {
      id: "container-delivery",
      title: "Container delivery",
      level: "core",
      summary: "Exercise startup and graceful termination.",
      topics: ["Container delivery", "Image layers", "Runtime configuration"],
      dependsOn: ["image-layers", "runtime-configuration"],
      languages: ["bash", "python"]
    },
    {
      id: "infrastructure-state",
      title: "Infrastructure state",
      level: "advanced",
      summary: "Track resource ownership across changes.",
      topics: ["Infrastructure state"],
      dependsOn: ["container-delivery"],
      languages: ["bash", "python"]
    },
    {
      id: "plan-review",
      title: "Plan review",
      level: "advanced",
      summary: "Read replacement and deletion actions.",
      topics: ["Plan review"],
      dependsOn: ["image-layers"],
      languages: ["bash", "python"]
    },
    {
      id: "provisioning",
      title: "Provisioning",
      level: "advanced",
      summary: "Reconcile a disposable environment from configuration.",
      topics: ["Provisioning", "Infrastructure state", "Plan review"],
      dependsOn: ["infrastructure-state", "plan-review"],
      languages: ["bash", "python"]
    },
    {
      id: "rollouts",
      title: "Rollouts",
      level: "advanced",
      summary: "Measure deployment progress per replica.",
      topics: ["Rollouts"],
      dependsOn: ["provisioning"],
      languages: ["bash", "python"]
    },
    {
      id: "service-health",
      title: "Service health",
      level: "advanced",
      summary: "Distinguish readiness from liveness.",
      topics: ["Service health"],
      dependsOn: ["infrastructure-state"],
      languages: ["bash", "python"]
    },
    {
      id: "rollback",
      title: "Rollback",
      level: "advanced",
      summary: "Restore the previous revision after a failed gate.",
      topics: ["Rollback", "Rollouts", "Service health"],
      dependsOn: ["rollouts", "service-health"],
      languages: ["bash", "python"]
    },
    {
      id: "supply-chain",
      title: "Supply chain",
      level: "expert",
      summary: "Record build provenance and dependencies.",
      topics: ["Supply chain"],
      dependsOn: ["rollback"],
      languages: ["bash", "python"]
    },
    {
      id: "recovery-budgets",
      title: "Recovery budgets",
      level: "expert",
      summary: "Define restore time and data loss tolerances.",
      topics: ["Recovery budgets"],
      dependsOn: ["rollouts"],
      languages: ["bash", "python"]
    },
    {
      id: "release-evidence",
      title: "Release evidence",
      level: "expert",
      summary: "Test recovery from an archived release.",
      topics: ["Release evidence", "Supply chain", "Recovery budgets"],
      dependsOn: ["supply-chain", "recovery-budgets"],
      languages: ["bash", "python"]
    }
  ],
  projects: [
    {
      id: "devops-release-archive",
      title: "Release archive",
      level: "foundation",
      pitch: "Produce a checksummed artifact from a tagged revision.",
      skills: ["Build inputs", "Shell automation", "Reproducible artifacts"]
    },
    {
      id: "devops-promotion-pipeline",
      title: "Promotion pipeline",
      level: "core",
      pitch: "Show the tested digest running in staging.",
      skills: ["CI jobs", "Artifact storage", "Promotion"]
    },
    {
      id: "devops-worker-image",
      title: "Worker image",
      level: "core",
      pitch: "Stop a busy worker without losing its acknowledged work.",
      skills: ["Image layers", "Runtime configuration", "Container delivery"]
    },
    {
      id: "devops-review-environment",
      title: "Review environment",
      level: "advanced",
      pitch: "Create and remove a per-change environment with a reviewed plan.",
      skills: ["Infrastructure state", "Plan review", "Provisioning"]
    },
    {
      id: "devops-canary-rehearsal",
      title: "Canary rehearsal",
      level: "advanced",
      pitch: "Stop promotion when a scripted health probe regresses.",
      skills: ["Rollouts", "Service health", "Rollback"]
    },
    {
      id: "devops-rebuild-drill",
      title: "Rebuild drill",
      level: "expert",
      pitch: "Restore a service from versioned infrastructure and backups.",
      skills: ["Supply chain", "Recovery budgets", "Release evidence"]
    }
  ],
  certifications: ["terraform", "github-actions"],
  books: ["continuous-delivery", "sre-book"]
}

