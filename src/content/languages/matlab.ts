import type { Language } from '../schema';

export const language: Language = {
  id: "matlab",
  name: "MATLAB",
  family: "scientific",
  year: 1984,
  creators: "Cleve Moler, Jack Little and Steve Bangert",
  paradigms: [
    "array-oriented",
    "numerical"
  ],
  typing: "dynamic, array-based",
  usedFor: [
    "signal processing",
    "controls",
    "engineering simulation"
  ],
  tagline: "Work directly with matrices to turn engineering models into tested numerical experiments.",
  hello: {
    lang: "matlab",
    code: "disp('Hello')"
  },
  visual: "data-pipeline",
  stages: [
    {
      level: "foundation",
      title: "Matrix-first expressions",
      goal: "Construct arrays and interpret the shape of a result.",
      lessons: [
        {
          id: "construct-a-matrix",
          title: "Construct a matrix",
          summary: "Spaces or commas separate columns within a literal. Semicolons start a new row.",
          topics: [
            "row vectors",
            "semicolons"
          ],
          snippet: {
            lang: "matlab",
            code: "A = [1 2; 3 4];\ndisp(size(A))"
          }
        },
        {
          id: "index-from-one",
          title: "Index from one",
          summary: "A colon selects an entire dimension. The keyword end denotes the last valid index in that dimension.",
          topics: [
            "colon",
            "end"
          ],
          snippet: {
            lang: "matlab",
            code: "A = [1 2; 3 4];\nA(:,end)"
          }
        },
        {
          id: "distinguish-products",
          title: "Distinguish products",
          summary: "The star operator multiplies matrices. Dot-star multiplies compatible elements independently.",
          topics: [
            "mtimes",
            "times"
          ],
          snippet: {
            lang: "matlab",
            code: "A = [1 2; 3 4];\ndisp(A*A)\ndisp(A.*A)"
          }
        },
        {
          id: "generate-sample-times",
          title: "Generate sample times",
          summary: "Linspace includes both endpoints with a chosen point count. For periodic sampling decide whether duplicating an endpoint is appropriate.",
          topics: [
            "linspace",
            "colon ranges"
          ]
        }
      ],
      checkpoint: "Complete the matrix mask viewer project. Verify inclusive endpoints."
    },
    {
      level: "core",
      title: "Functions and engineering data",
      goal: "Organize an analysis into functions, tables and plots.",
      lessons: [
        {
          id: "give-functions-a-workspace",
          title: "Give functions a workspace",
          summary: "A function has its own workspace and explicit outputs. Save a primary function in a file matching its name.",
          topics: [
            "function files",
            "output arguments"
          ],
          snippet: {
            lang: "matlab",
            code: "function span = peakspan(x)\n    span = max(x) - min(x);\nend"
          }
        },
        {
          id: "select-with-a-mask",
          title: "Select with a mask",
          summary: "A logical condition produces a mask. Indexing a vector with it returns the selected observations.",
          topics: [
            "logical arrays",
            "indexing"
          ],
          snippet: {
            lang: "matlab",
            code: "x = [-1 2 4];\npositive = x(x > 0);"
          }
        },
        {
          id: "use-named-columns",
          title: "Use named columns",
          summary: "Tables store heterogeneous variables with matching row counts. Dot access selects a variable's contents.",
          topics: [
            "table",
            "variable names"
          ],
          snippet: {
            lang: "matlab",
            code: "T = table([1;2],[3;5],'VariableNames',{'Pin','Volts'});\nT.Volts"
          }
        },
        {
          id: "label-a-plot",
          title: "Label a plot",
          summary: "Plot against physical coordinates and label their units. Keep axes handles when generating several independent figures.",
          topics: [
            "plot",
            "axes handles"
          ]
        }
      ],
      checkpoint: "Complete the waveform segmenter project. Check intervals touching the endpoints."
    },
    {
      level: "advanced",
      title: "Numerical reliability",
      goal: "Diagnose unstable computations and reduce unnecessary allocation.",
      lessons: [
        {
          id: "solve-a-system",
          title: "Solve a system",
          summary: "Backslash selects a solver suited to the system. Check the residual and consider conditioning when interpreting the answer.",
          topics: [
            "mldivide",
            "residuals"
          ],
          snippet: {
            lang: "matlab",
            code: "A = [3 1;1 2]; b = [4;3];\nx = A\\b;\nnorm(A*x-b)"
          }
        },
        {
          id: "preallocate-a-result",
          title: "Preallocate a result",
          summary: "Growing an array in each iteration can repeatedly move data. Allocate the expected shape and fill indexed elements.",
          topics: [
            "zeros",
            "array growth"
          ]
        },
        {
          id: "interpret-a-spectrum",
          title: "Interpret a spectrum",
          summary: "An FFT returns complex coefficients in bin order. Relate indices to sample rate and distinguish a two-sided spectrum from a one-sided display.",
          topics: [
            "fft",
            "frequency bins"
          ]
        },
        {
          id: "model-sparse-systems",
          title: "Model sparse systems",
          summary: "A sparse matrix stores only selected entries. Check whether later operations preserve sparsity before applying them to a large model.",
          topics: [
            "sparse",
            "storage"
          ]
        }
      ],
      checkpoint: "Complete the sparse frame solver project. Compare equilibrium residuals."
    },
    {
      level: "expert",
      title: "Engineering delivery",
      goal: "Package a tested MATLAB workflow with reproducible inputs.",
      lessons: [
        {
          id: "profile-a-workflow",
          title: "Profile a workflow",
          summary: "Use the profiler to locate repeated costly calls. Time a focused function with representative matrix dimensions.",
          topics: [
            "profile",
            "timeit"
          ]
        },
        {
          id: "choose-a-memory-layout",
          title: "Choose a memory layout",
          summary: "Consecutive matrix elements lie down a column. Vectorizing a calculation can still create a large temporary array.",
          topics: [
            "column-major order",
            "temporaries"
          ]
        },
        {
          id: "verify-a-numerical-api",
          title: "Verify a numerical API",
          summary: "Compare floating-point results using a tolerance tied to the problem scale. Include singular or degenerate input cases.",
          topics: [
            "matlab.unittest",
            "tolerances"
          ]
        },
        {
          id: "distribute-an-analysis",
          title: "Distribute an analysis",
          summary: "Use package namespaces to avoid collisions on the search path. Open a clean project and rerun the delivered scripts.",
          topics: [
            "package folders",
            "project paths"
          ],
          snippet: {
            lang: "matlab",
            code: "disp(which('fft'))"
          }
        }
      ],
      checkpoint: "Complete the thermal simulation study project. Report error, runtime and memory."
    }
  ],
  projects: [
    {
      id: "sample-grid-plot",
      title: "Sample grid plot",
      level: "foundation",
      pitch: "Show how a fixed-frequency wave changes with sample spacing.",
      skills: [
        "linspace",
        "plotting"
      ],
      milestones: [
        "Build time vectors",
        "Draw samples",
        "Label physical units"
      ]
    },
    {
      id: "matrix-mask-viewer",
      title: "Matrix mask viewer",
      level: "foundation",
      pitch: "Highlight values inside a selected numeric band.",
      skills: [
        "indexing",
        "logic"
      ],
      milestones: [
        "Construct a matrix",
        "Apply a mask",
        "Verify inclusive endpoints"
      ]
    },
    {
      id: "calibration-notebook",
      title: "Calibration notebook",
      level: "core",
      pitch: "Fit and display a calibration curve for an instrument.",
      skills: [
        "tables",
        "fitting"
      ],
      milestones: [
        "Import measurements",
        "Estimate coefficients",
        "Plot residuals"
      ]
    },
    {
      id: "waveform-segmenter",
      title: "Waveform segmenter",
      level: "core",
      pitch: "Locate continuous intervals above a threshold.",
      skills: [
        "logical indexing",
        "functions"
      ],
      milestones: [
        "Construct a mask",
        "Find transitions",
        "Check intervals touching the endpoints"
      ]
    },
    {
      id: "fft-inspection-panel",
      title: "FFT inspection panel",
      level: "advanced",
      pitch: "Compare measured spectra for several finite waveforms.",
      skills: [
        "fft",
        "normalization"
      ],
      milestones: [
        "Generate signals",
        "Scale coefficients",
        "Verify known peak frequencies"
      ]
    },
    {
      id: "sparse-frame-solver",
      title: "Sparse frame solver",
      level: "advanced",
      pitch: "Solve a small spring network and inspect conditioning.",
      skills: [
        "sparse matrices",
        "residuals"
      ],
      milestones: [
        "Assemble stiffness",
        "Apply constraints",
        "Compare equilibrium residuals"
      ]
    },
    {
      id: "sensor-processing-toolbox",
      title: "Sensor processing toolbox",
      level: "expert",
      pitch: "Deliver reusable filters and validation scripts with documented signal conventions.",
      skills: [
        "package design",
        "unit tests"
      ],
      milestones: [
        "Define APIs",
        "Add reference fixtures",
        "Run tests from a clean project"
      ]
    },
    {
      id: "thermal-simulation-study",
      title: "Thermal simulation study",
      level: "expert",
      pitch: "Publish a reproducible transient heat model with convergence evidence.",
      skills: [
        "discretization",
        "profiling"
      ],
      milestones: [
        "Implement stepping",
        "Refine the grid",
        "Report error, runtime and memory"
      ]
    }
  ],
  books: [
    {
      title: "Numerical Computing with MATLAB",
      author: "Cleve Moler",
      kind: "book"
    },
    {
      title: "MATLAB Guide",
      author: "Desmond J. Higham and Nicholas J. Higham",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "MATLAB documentation",
      url: "https://www.mathworks.com/help/matlab/",
      kind: "docs",
      free: true
    },
    {
      title: "MATLAB Onramp",
      url: "https://matlabacademy.mathworks.com/details/matlab-onramp/gettingstarted",
      kind: "course",
      free: true
    }
  ]
};
