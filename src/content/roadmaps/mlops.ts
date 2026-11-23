import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "mlops",
  title: "Machine learning operations",
  summary: "Operate a versioned training and inference lifecycle.",
  visual: "ci-pipeline",
  outcome: "Portfolio evidence: Restore an earlier model and reproduce its recorded responses.",
  nodes: [
    {
      id: "dataset-versions",
      title: "Dataset versions",
      level: "foundation",
      summary: "Identify exact training inputs.",
      topics: ["Dataset versions"],
      dependsOn: [],
      languages: ["python", "bash"]
    },
    {
      id: "environment-locks",
      title: "Environment locks",
      level: "foundation",
      summary: "Capture library and runtime constraints.",
      topics: ["Environment locks"],
      dependsOn: [],
      languages: ["python", "bash"]
    },
    {
      id: "run-lineage",
      title: "Run lineage",
      level: "foundation",
      summary: "Tie an artifact to data and code revisions.",
      topics: ["Run lineage", "Dataset versions", "Environment locks"],
      dependsOn: ["dataset-versions", "environment-locks"],
      languages: ["python", "bash"]
    },
    {
      id: "feature-contracts",
      title: "Feature contracts",
      level: "core",
      summary: "Specify accepted shapes and ranges.",
      topics: ["Feature contracts"],
      dependsOn: ["run-lineage"],
      languages: ["python", "bash"]
    },
    {
      id: "validation-sets",
      title: "Validation sets",
      level: "core",
      summary: "Freeze evaluation examples independently.",
      topics: ["Validation sets"],
      dependsOn: ["dataset-versions"],
      languages: ["python", "bash"]
    },
    {
      id: "training-gates",
      title: "Training gates",
      level: "core",
      summary: "Reject an artifact that violates a baseline.",
      topics: ["Training gates", "Feature contracts", "Validation sets"],
      dependsOn: ["feature-contracts", "validation-sets"],
      languages: ["python", "bash"]
    },
    {
      id: "workflow-graphs",
      title: "Workflow graphs",
      level: "core",
      summary: "Separate extraction from fitting.",
      topics: ["Workflow graphs"],
      dependsOn: ["training-gates"],
      languages: ["python", "bash"]
    },
    {
      id: "artifact-stores",
      title: "Artifact stores",
      level: "core",
      summary: "Address outputs by immutable identifiers.",
      topics: ["Artifact stores"],
      dependsOn: ["feature-contracts"],
      languages: ["python", "bash"]
    },
    {
      id: "training-pipelines",
      title: "Training pipelines",
      level: "core",
      summary: "Resume work after a partial failure.",
      topics: ["Training pipelines", "Workflow graphs", "Artifact stores"],
      dependsOn: ["workflow-graphs", "artifact-stores"],
      languages: ["python", "bash"]
    },
    {
      id: "batch-inference",
      title: "Batch inference",
      level: "advanced",
      summary: "Partition independent prediction work.",
      topics: ["Batch inference"],
      dependsOn: ["training-pipelines"],
      languages: ["python", "bash"]
    },
    {
      id: "online-inference",
      title: "Online inference",
      level: "advanced",
      summary: "Budget latency across preprocessing and serving.",
      topics: ["Online inference"],
      dependsOn: ["workflow-graphs"],
      languages: ["python", "bash"]
    },
    {
      id: "serving-parity",
      title: "Serving parity",
      level: "advanced",
      summary: "Compare batch and online features on fixtures.",
      topics: ["Serving parity", "Batch inference", "Online inference"],
      dependsOn: ["batch-inference", "online-inference"],
      languages: ["python", "bash"]
    },
    {
      id: "drift-signals",
      title: "Drift signals",
      level: "advanced",
      summary: "Distinguish feature drift from quality loss.",
      topics: ["Drift signals"],
      dependsOn: ["serving-parity"],
      languages: ["python", "bash"]
    },
    {
      id: "delayed-labels",
      title: "Delayed labels",
      level: "advanced",
      summary: "Join predictions to outcomes later.",
      topics: ["Delayed labels"],
      dependsOn: ["batch-inference"],
      languages: ["python", "bash"]
    },
    {
      id: "production-evaluation",
      title: "Production evaluation",
      level: "advanced",
      summary: "Estimate quality with an explicit lag.",
      topics: ["Production evaluation", "Drift signals", "Delayed labels"],
      dependsOn: ["drift-signals", "delayed-labels"],
      languages: ["python", "bash"]
    },
    {
      id: "rollout-policy",
      title: "Rollout policy",
      level: "expert",
      summary: "Shadow a candidate on copied traffic.",
      topics: ["Rollout policy"],
      dependsOn: ["production-evaluation"],
      languages: ["python", "bash"]
    },
    {
      id: "model-rollback",
      title: "Model rollback",
      level: "expert",
      summary: "Preserve compatible feature transforms.",
      topics: ["Model rollback"],
      dependsOn: ["drift-signals"],
      languages: ["python", "bash"]
    },
    {
      id: "release-operations",
      title: "Release operations",
      level: "expert",
      summary: "Test a model and feature rollback together.",
      topics: ["Release operations", "Rollout policy", "Model rollback"],
      dependsOn: ["rollout-policy", "model-rollback"],
      languages: ["python", "bash"]
    }
  ],
  projects: [
    {
      id: "mlops-run-ledger",
      title: "Run ledger",
      level: "foundation",
      pitch: "Recreate a baseline run from its recorded inputs.",
      skills: ["Dataset versions", "Environment locks", "Run lineage"]
    },
    {
      id: "mlops-model-gate",
      title: "Model gate",
      level: "core",
      pitch: "Catch a shifted feature unit before model promotion.",
      skills: ["Feature contracts", "Validation sets", "Training gates"]
    },
    {
      id: "mlops-resumable-trainer",
      title: "Resumable trainer",
      level: "core",
      pitch: "Interrupt a run and reuse verified intermediates.",
      skills: ["Workflow graphs", "Artifact stores", "Training pipelines"]
    },
    {
      id: "mlops-dual-scorer",
      title: "Dual scorer",
      level: "advanced",
      pitch: "Prove two serving paths agree within tolerance.",
      skills: ["Batch inference", "Online inference", "Serving parity"]
    },
    {
      id: "mlops-drift-journal",
      title: "Drift journal",
      level: "advanced",
      pitch: "Display drift alongside delayed outcome measurements.",
      skills: ["Drift signals", "Delayed labels", "Production evaluation"]
    },
    {
      id: "mlops-release-rehearsal",
      title: "Release rehearsal",
      level: "expert",
      pitch: "Restore an earlier model and reproduce its recorded responses.",
      skills: ["Rollout policy", "Model rollback", "Release operations"]
    }
  ],
  certifications: ["gcp-ml", "db-ml"],
  books: ["ml-design", "ddia"]
}

