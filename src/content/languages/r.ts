import type { Language } from '../schema';

export const language: Language = {
  id: "r",
  name: "R",
  family: "data",
  year: 1993,
  creators: "Ross Ihaka and Robert Gentleman",
  paradigms: [
    "functional",
    "statistical"
  ],
  typing: "dynamic, vector-oriented",
  usedFor: [
    "statistical analysis",
    "visualization",
    "research software"
  ],
  tagline: "Explore data through vectors, statistical models and reproducible analyses.",
  hello: {
    lang: "r",
    code: "print(\"Hello\")"
  },
  visual: "data-pipeline",
  stages: [
    {
      level: "foundation",
      title: "Thinking in vectors",
      goal: "Inspect, subset and summarize small R datasets.",
      lessons: [
        {
          id: "combine-observations",
          title: "Combine observations",
          summary: "An atomic vector stores values of a common type. Mixing numeric and character values can coerce the whole vector.",
          topics: [
            "c",
            "atomic vectors"
          ],
          snippet: {
            lang: "r",
            code: "x <- c(2, 4, 6)\ntypeof(x)"
          }
        },
        {
          id: "subset-with-a-mask",
          title: "Subset with a mask",
          summary: "A logical vector selects positions. Decide how to handle missing comparisons before using the mask.",
          topics: [
            "logical indexing",
            "NA"
          ],
          snippet: {
            lang: "r",
            code: "x <- c(1, NA, 4)\nx[!is.na(x) & x > 2]"
          }
        },
        {
          id: "measure-a-summary",
          title: "Measure a summary",
          summary: "Many summaries propagate missing values by default. Removing them changes the population represented by the result.",
          topics: [
            "mean",
            "na.rm"
          ],
          snippet: {
            lang: "r",
            code: "mean(c(2, NA, 4), na.rm = TRUE)"
          }
        },
        {
          id: "read-vector-arithmetic",
          title: "Read vector arithmetic",
          summary: "Shorter vectors may be recycled during arithmetic. Check lengths explicitly when each value should match exactly one observation.",
          topics: [
            "recycling",
            "length"
          ]
        }
      ],
      checkpoint: "Complete the factor frequency table project. Verify an unused level appears."
    },
    {
      level: "core",
      title: "Tabular analysis",
      goal: "Build repeatable transformations that preserve keys and factor levels.",
      lessons: [
        {
          id: "build-a-data-frame",
          title: "Build a data frame",
          summary: "A data frame keeps equal-length columns with potentially different types. Select a column to inspect its vector separately.",
          topics: [
            "data.frame",
            "columns"
          ],
          snippet: {
            lang: "r",
            code: "d <- data.frame(site = c(\"A\",\"B\"), volts = c(2,3))\nd$volts"
          }
        },
        {
          id: "order-factor-levels",
          title: "Order factor levels",
          summary: "A factor stores integer codes and a level set. Set levels deliberately before ordering plots or choosing a model baseline.",
          topics: [
            "factor",
            "levels"
          ],
          snippet: {
            lang: "r",
            code: "band <- factor(c(\"high\",\"low\"), levels = c(\"low\",\"high\"))"
          }
        },
        {
          id: "join-using-keys",
          title: "Join using keys",
          summary: "A join can multiply observations when keys repeat. Check key uniqueness and missing matches before interpreting totals.",
          topics: [
            "merge",
            "duplicates"
          ]
        },
        {
          id: "plot-a-relationship",
          title: "Plot a relationship",
          summary: "Formula notation names the response and explanatory variable. Label axes with the measurement units used in the data.",
          topics: [
            "plot",
            "formula notation"
          ]
        }
      ],
      checkpoint: "Complete the survey join audit project. Count unmatched IDs."
    },
    {
      level: "advanced",
      title: "Models and functions",
      goal: "Fit interpretable models and implement reusable R behavior.",
      lessons: [
        {
          id: "fit-a-linear-model",
          title: "Fit a linear model",
          summary: "A fitted model stores coefficients and diagnostics. Inspect residuals for structure that the fitted relationship misses.",
          topics: [
            "lm",
            "residuals"
          ],
          snippet: {
            lang: "r",
            code: "fit <- lm(dist ~ speed, data = cars)\nhead(residuals(fit))"
          }
        },
        {
          id: "pass-a-function",
          title: "Pass a function",
          summary: "Apply a function across list elements. Vapply declares the expected output shape and type.",
          topics: [
            "lapply",
            "vapply"
          ],
          snippet: {
            lang: "r",
            code: "vapply(list(a = 1:3, b = 2:5), mean, numeric(1))"
          }
        },
        {
          id: "dispatch-an-s3-method",
          title: "Dispatch an S3 method",
          summary: "S3 selects a method using a generic name and object class. Supply a default or document the classes supported.",
          topics: [
            "UseMethod",
            "class"
          ]
        },
        {
          id: "control-random-experiments",
          title: "Control random experiments",
          summary: "A seed makes pseudo-random examples repeatable within a compatible environment. Document the sampling unit when bootstrapping.",
          topics: [
            "set.seed",
            "sampling"
          ]
        }
      ],
      checkpoint: "Complete the model diagnostic booklet project. Explain influential points."
    },
    {
      level: "expert",
      title: "Reproducible packages",
      goal: "Profile and distribute a tested statistical analysis package.",
      lessons: [
        {
          id: "inspect-copies",
          title: "Inspect copies",
          summary: "Bindings can share a vector until modification requires copying. Trace a representative transformation before rewriting it.",
          topics: [
            "tracemem",
            "copy-on-modify"
          ]
        },
        {
          id: "profile-an-analysis",
          title: "Profile an analysis",
          summary: "Sample execution to locate costly calls. Separate parsing and model fitting when interpreting end-to-end timings.",
          topics: [
            "Rprof",
            "allocation"
          ]
        },
        {
          id: "build-a-package",
          title: "Build a package",
          summary: "A package declares its dependencies and exports. Run R CMD check on the source archive to catch packaging defects.",
          topics: [
            "DESCRIPTION",
            "NAMESPACE"
          ]
        },
        {
          id: "preserve-an-analysis",
          title: "Preserve an analysis",
          summary: "Record dependency versions and source data provenance. Render the analysis from a fresh session to reveal hidden global state.",
          topics: [
            "renv",
            "Quarto"
          ],
          snippet: {
            lang: "r",
            code: "sessionInfo()"
          }
        }
      ],
      checkpoint: "Complete the validated estimator package project. Profile and check the release archive."
    }
  ],
  projects: [
    {
      id: "missingness-card",
      title: "Missingness card",
      level: "foundation",
      pitch: "Summarize missing values by sample series.",
      skills: [
        "NA",
        "vectors"
      ],
      milestones: [
        "Create masks",
        "Count observations",
        "Check all-missing input"
      ]
    },
    {
      id: "factor-frequency-table",
      title: "Factor frequency table",
      level: "foundation",
      pitch: "Report categories in a meaningful order.",
      skills: [
        "factor",
        "table"
      ],
      milestones: [
        "Declare levels",
        "Tabulate values",
        "Verify an unused level appears"
      ]
    },
    {
      id: "cohort-summary",
      title: "Cohort summary",
      level: "core",
      pitch: "Compare grouped distributions with explicit denominators.",
      skills: [
        "data frames",
        "aggregation"
      ],
      milestones: [
        "Define cohorts",
        "Summarize quantiles",
        "Check group totals"
      ]
    },
    {
      id: "survey-join-audit",
      title: "Survey join audit",
      level: "core",
      pitch: "Track how respondent and response tables combine.",
      skills: [
        "merge",
        "keys"
      ],
      milestones: [
        "Check uniqueness",
        "Join records",
        "Count unmatched IDs"
      ]
    },
    {
      id: "bootstrap-interval-lab",
      title: "Bootstrap interval lab",
      level: "advanced",
      pitch: "Explore sampling variation in a median.",
      skills: [
        "sampling",
        "functions"
      ],
      milestones: [
        "Resample observations",
        "Compute intervals",
        "Compare seeded runs"
      ]
    },
    {
      id: "model-diagnostic-booklet",
      title: "Model diagnostic booklet",
      level: "advanced",
      pitch: "Generate residual and leverage views for a fitted model.",
      skills: [
        "lm",
        "plots"
      ],
      milestones: [
        "Fit a baseline",
        "Plot diagnostics",
        "Explain influential points"
      ]
    },
    {
      id: "reproducible-survey-atlas",
      title: "Reproducible survey atlas",
      level: "expert",
      pitch: "Publish a rebuildable analysis of a documented public survey.",
      skills: [
        "Quarto",
        "environments"
      ],
      milestones: [
        "Record source metadata",
        "Normalize responses",
        "Render in a clean environment"
      ]
    },
    {
      id: "validated-estimator-package",
      title: "Validated estimator package",
      level: "expert",
      pitch: "Distribute an estimator with predictable methods and uncertainty reporting.",
      skills: [
        "S3",
        "profiling"
      ],
      milestones: [
        "Specify estimator behavior",
        "Test against reference data",
        "Profile and check the release archive"
      ]
    }
  ],
  books: [
    {
      title: "R for Data Science",
      author: "Hadley Wickham, Mine Çetinkaya-Rundel and Garrett Grolemund",
      kind: "book"
    },
    {
      title: "Advanced R",
      author: "Hadley Wickham",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "R manuals",
      url: "https://cran.r-project.org/manuals.html",
      kind: "docs",
      free: true
    },
    {
      title: "swirl",
      url: "https://swirlstats.com/",
      kind: "course",
      free: true
    }
  ]
};
