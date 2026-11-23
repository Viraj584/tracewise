import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "machine-learning",
  title: "Machine learning",
  summary: "Train models whose evaluation matches their intended use.",
  visual: "gradient-descent",
  outcome: "Portfolio evidence: Recreate training and verify inference from a clean environment.",
  nodes: [
    {
      id: "prediction-targets",
      title: "Prediction targets",
      level: "foundation",
      summary: "Specify a label available at training time.",
      topics: ["Prediction targets"],
      dependsOn: [],
      languages: ["python"]
    },
    {
      id: "data-splits",
      title: "Data splits",
      level: "foundation",
      summary: "Separate subjects and time periods across splits.",
      topics: ["Data splits"],
      dependsOn: [],
      languages: ["python"]
    },
    {
      id: "baselines",
      title: "Baselines",
      level: "foundation",
      summary: "Measure a simple rule before fitting a model.",
      topics: ["Baselines", "Prediction targets", "Data splits"],
      dependsOn: ["prediction-targets", "data-splits"],
      languages: ["python"]
    },
    {
      id: "feature-transforms",
      title: "Feature transforms",
      level: "core",
      summary: "Fit normalization only on training rows.",
      topics: ["Feature transforms"],
      dependsOn: ["baselines"],
      languages: ["python"]
    },
    {
      id: "linear-models",
      title: "Linear models",
      level: "core",
      summary: "Relate coefficients to changes in prediction.",
      topics: ["Linear models"],
      dependsOn: ["prediction-targets"],
      languages: ["python"]
    },
    {
      id: "regularization",
      title: "Regularization",
      level: "core",
      summary: "Trace validation error across penalty strengths.",
      topics: ["Regularization", "Feature transforms", "Linear models"],
      dependsOn: ["feature-transforms", "linear-models"],
      languages: ["python"]
    },
    {
      id: "trees",
      title: "Trees",
      level: "core",
      summary: "Follow a prediction through split conditions.",
      topics: ["Trees"],
      dependsOn: ["regularization"],
      languages: ["python"]
    },
    {
      id: "ensembles",
      title: "Ensembles",
      level: "core",
      summary: "Contrast averaging and sequential correction.",
      topics: ["Ensembles"],
      dependsOn: ["feature-transforms"],
      languages: ["python"]
    },
    {
      id: "model-selection",
      title: "Model selection",
      level: "core",
      summary: "Budget trials against a fixed validation protocol.",
      topics: ["Model selection", "Trees", "Ensembles"],
      dependsOn: ["trees", "ensembles"],
      languages: ["python"]
    },
    {
      id: "differentiation",
      title: "Differentiation",
      level: "advanced",
      summary: "Compute local derivatives along a graph.",
      topics: ["Differentiation"],
      dependsOn: ["model-selection"],
      languages: ["python"]
    },
    {
      id: "optimization",
      title: "Optimization",
      level: "advanced",
      summary: "Relate learning rate to training stability.",
      topics: ["Optimization"],
      dependsOn: ["trees"],
      languages: ["python"]
    },
    {
      id: "neural-networks",
      title: "Neural networks",
      level: "advanced",
      summary: "Track underfitting and overfitting across epochs.",
      topics: ["Neural networks", "Differentiation", "Optimization"],
      dependsOn: ["differentiation", "optimization"],
      languages: ["python"]
    },
    {
      id: "confusion-matrices",
      title: "Confusion matrices",
      level: "advanced",
      summary: "Inspect errors by class and subgroup.",
      topics: ["Confusion matrices"],
      dependsOn: ["neural-networks"],
      languages: ["python"]
    },
    {
      id: "calibration",
      title: "Calibration",
      level: "advanced",
      summary: "Compare predicted probabilities to observed rates.",
      topics: ["Calibration"],
      dependsOn: ["differentiation"],
      languages: ["python"]
    },
    {
      id: "threshold-choice",
      title: "Threshold choice",
      level: "advanced",
      summary: "Tune decisions against asymmetric costs.",
      topics: ["Threshold choice", "Confusion matrices", "Calibration"],
      dependsOn: ["confusion-matrices", "calibration"],
      languages: ["python"]
    },
    {
      id: "shift",
      title: "Shift",
      level: "expert",
      summary: "Test sensitivity to a plausible distribution change.",
      topics: ["Shift"],
      dependsOn: ["threshold-choice"],
      languages: ["python"]
    },
    {
      id: "reproducibility",
      title: "Reproducibility",
      level: "expert",
      summary: "Record seeds and preprocessing state.",
      topics: ["Reproducibility"],
      dependsOn: ["confusion-matrices"],
      languages: ["python"]
    },
    {
      id: "model-release",
      title: "Model release",
      level: "expert",
      summary: "Package inference with evaluation fixtures.",
      topics: ["Model release", "Shift", "Reproducibility"],
      dependsOn: ["shift", "reproducibility"],
      languages: ["python"]
    }
  ],
  projects: [
    {
      id: "machine-learning-baseline-card",
      title: "Baseline card",
      level: "foundation",
      pitch: "Compare a constant predictor with a domain heuristic.",
      skills: ["Prediction targets", "Data splits", "Baselines"]
    },
    {
      id: "machine-learning-linear-benchmark",
      title: "Linear benchmark",
      level: "core",
      pitch: "Plot error and coefficient shrinkage on held-out data.",
      skills: ["Feature transforms", "Linear models", "Regularization"]
    },
    {
      id: "machine-learning-tabular-tournament",
      title: "Tabular tournament",
      level: "core",
      pitch: "Compare three models using identical folds.",
      skills: ["Trees", "Ensembles", "Model selection"]
    },
    {
      id: "machine-learning-training-microscope",
      title: "Training microscope",
      level: "advanced",
      pitch: "Reproduce a divergent run and explain the learning curve.",
      skills: ["Differentiation", "Optimization", "Neural networks"]
    },
    {
      id: "machine-learning-triage-simulator",
      title: "Triage simulator",
      level: "advanced",
      pitch: "Choose a threshold under an explicit review budget.",
      skills: ["Confusion matrices", "Calibration", "Threshold choice"]
    },
    {
      id: "machine-learning-forecast-package",
      title: "Forecast package",
      level: "expert",
      pitch: "Recreate training and verify inference from a clean environment.",
      skills: ["Shift", "Reproducibility", "Model release"]
    }
  ],
  certifications: ["db-ml", "gcp-ml"],
  books: ["isl", "deep-learning"]
}

