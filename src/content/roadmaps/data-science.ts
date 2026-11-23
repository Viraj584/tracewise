import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "data-science",
  title: "Data science",
  summary: "Answer a testable question with reproducible statistical evidence.",
  visual: "clustering",
  outcome: "Portfolio evidence: Recommend a decision with an interval and sensitivity analysis.",
  nodes: [
    {
      id: "populations",
      title: "Populations",
      level: "foundation",
      summary: "Define the unit about which you want to infer.",
      topics: ["Populations"],
      dependsOn: [],
      languages: ["python", "sql"]
    },
    {
      id: "sampling",
      title: "Sampling",
      level: "foundation",
      summary: "Identify who is absent from a sample.",
      topics: ["Sampling"],
      dependsOn: [],
      languages: ["python", "sql"]
    },
    {
      id: "study-questions",
      title: "Study questions",
      level: "foundation",
      summary: "Choose an estimand before looking at outcomes.",
      topics: ["Study questions", "Populations", "Sampling"],
      dependsOn: ["populations", "sampling"],
      languages: ["python", "sql"]
    },
    {
      id: "table-grain",
      title: "Table grain",
      level: "core",
      summary: "State what one record represents.",
      topics: ["Table grain"],
      dependsOn: ["study-questions"],
      languages: ["python", "sql"]
    },
    {
      id: "missingness",
      title: "Missingness",
      level: "core",
      summary: "Distinguish collection gaps from meaningful absence.",
      topics: ["Missingness"],
      dependsOn: ["populations"],
      languages: ["python", "sql"]
    },
    {
      id: "data-audit",
      title: "Data audit",
      level: "core",
      summary: "Track exclusions and duplicate observations.",
      topics: ["Data audit", "Table grain", "Missingness"],
      dependsOn: ["table-grain", "missingness"],
      languages: ["python", "sql"]
    },
    {
      id: "distributions",
      title: "Distributions",
      level: "core",
      summary: "Compare location and spread across groups.",
      topics: ["Distributions"],
      dependsOn: ["data-audit"],
      languages: ["python", "sql"]
    },
    {
      id: "visualization",
      title: "Visualization",
      level: "core",
      summary: "Choose scales that preserve meaningful differences.",
      topics: ["Visualization"],
      dependsOn: ["table-grain"],
      languages: ["python", "sql"]
    },
    {
      id: "exploration",
      title: "Exploration",
      level: "core",
      summary: "Look for mixtures hidden by averages.",
      topics: ["Exploration", "Distributions", "Visualization"],
      dependsOn: ["distributions", "visualization"],
      languages: ["python", "sql"]
    },
    {
      id: "random-variables",
      title: "Random variables",
      level: "advanced",
      summary: "Distinguish observations from a sampling distribution.",
      topics: ["Random variables"],
      dependsOn: ["exploration"],
      languages: ["python", "sql"]
    },
    {
      id: "resampling",
      title: "Resampling",
      level: "advanced",
      summary: "Resample at the independent unit.",
      topics: ["Resampling"],
      dependsOn: ["distributions"],
      languages: ["python", "sql"]
    },
    {
      id: "uncertainty",
      title: "Uncertainty",
      level: "advanced",
      summary: "Estimate an interval and state its assumptions.",
      topics: ["Uncertainty", "Random variables", "Resampling"],
      dependsOn: ["random-variables", "resampling"],
      languages: ["python", "sql"]
    },
    {
      id: "regression",
      title: "Regression",
      level: "advanced",
      summary: "Estimate a conditional association.",
      topics: ["Regression"],
      dependsOn: ["uncertainty"],
      languages: ["python", "sql"]
    },
    {
      id: "confounding",
      title: "Confounding",
      level: "advanced",
      summary: "Draw plausible common causes.",
      topics: ["Confounding"],
      dependsOn: ["random-variables"],
      languages: ["python", "sql"]
    },
    {
      id: "model-checks",
      title: "Model checks",
      level: "advanced",
      summary: "Inspect residuals by group and fitted value.",
      topics: ["Model checks", "Regression", "Confounding"],
      dependsOn: ["regression", "confounding"],
      languages: ["python", "sql"]
    },
    {
      id: "experiments",
      title: "Experiments",
      level: "expert",
      summary: "Predefine assignment and stopping rules.",
      topics: ["Experiments"],
      dependsOn: ["model-checks"],
      languages: ["python", "sql"]
    },
    {
      id: "decision-costs",
      title: "Decision costs",
      level: "expert",
      summary: "Quantify consequences of false decisions.",
      topics: ["Decision costs"],
      dependsOn: ["regression"],
      languages: ["python", "sql"]
    },
    {
      id: "communication",
      title: "Communication",
      level: "expert",
      summary: "Separate measured effects from causal assumptions.",
      topics: ["Communication", "Experiments", "Decision costs"],
      dependsOn: ["experiments", "decision-costs"],
      languages: ["python", "sql"]
    }
  ],
  projects: [
    {
      id: "data-science-study-brief",
      title: "Study brief",
      level: "foundation",
      pitch: "Describe the population and outcome behind a public survey.",
      skills: ["Populations", "Sampling", "Study questions"]
    },
    {
      id: "data-science-survey-audit",
      title: "Survey audit",
      level: "core",
      pitch: "Produce a reproducible flow count from raw to eligible rows.",
      skills: ["Table grain", "Missingness", "Data audit"]
    },
    {
      id: "data-science-distribution-atlas",
      title: "Distribution atlas",
      level: "core",
      pitch: "Explain a subgroup difference with small multiples.",
      skills: ["Distributions", "Visualization", "Exploration"]
    },
    {
      id: "data-science-bootstrap-study",
      title: "Bootstrap study",
      level: "advanced",
      pitch: "Compare row-level and group-level resampling.",
      skills: ["Random variables", "Resampling", "Uncertainty"]
    },
    {
      id: "data-science-housing-notebook",
      title: "Housing notebook",
      level: "advanced",
      pitch: "Show how a coefficient changes after adding a confounder.",
      skills: ["Regression", "Confounding", "Model checks"]
    },
    {
      id: "data-science-experiment-memo",
      title: "Experiment memo",
      level: "expert",
      pitch: "Recommend a decision with an interval and sensitivity analysis.",
      skills: ["Experiments", "Decision costs", "Communication"]
    }
  ],
  certifications: ["google-analytics"],
  books: ["isl", "practical-stats"]
}

