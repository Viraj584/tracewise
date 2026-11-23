import type { Language } from '../schema';

export const language: Language = {
  id: "julia",
  name: "Julia",
  family: "scientific",
  year: 2012,
  creators: "Jeff Bezanson, Stefan Karpinski, Viral B. Shah and Alan Edelman",
  paradigms: [
    "multiple dispatch",
    "generic",
    "numerical"
  ],
  typing: "dynamic with optional type annotations",
  usedFor: [
    "scientific computing",
    "simulation",
    "optimization"
  ],
  tagline: "Express numerical methods through multiple dispatch and inspect the code they generate.",
  hello: {
    lang: "julia",
    code: "println(\"Hello\")"
  },
  visual: "type-checker",
  stages: [
    {
      level: "foundation",
      title: "Numbers in the REPL",
      goal: "Compute and inspect small numerical experiments interactively.",
      lessons: [
        {
          id: "ask-for-a-type",
          title: "Ask for a type",
          summary: "Julia values have concrete runtime types. Compare an integer literal, a float and an exact rational.",
          topics: [
            "typeof",
            "REPL"
          ],
          snippet: {
            lang: "julia",
            code: "typeof(3//4)"
          }
        },
        {
          id: "index-a-vector",
          title: "Index a vector",
          summary: "Standard Julia arrays start at index one. Eachindex supplies appropriate indices for the array passed in.",
          topics: [
            "eachindex",
            "one-based arrays"
          ],
          snippet: {
            lang: "julia",
            code: "xs = [2, 5, 8]\n[xs[i] for i in eachindex(xs)]"
          }
        },
        {
          id: "broadcast-an-operation",
          title: "Broadcast an operation",
          summary: "A dotted function call acts elementwise. Dotted expressions can fuse into one broadcast loop.",
          topics: [
            "dot syntax",
            "broadcasting"
          ],
          snippet: {
            lang: "julia",
            code: "sqrt.([1, 4, 9])"
          }
        },
        {
          id: "build-a-range",
          title: "Build a range",
          summary: "A range describes a regular sequence compactly. Collect materializes its values when an array is needed.",
          topics: [
            "ranges",
            "collect"
          ]
        }
      ],
      checkpoint: "Complete the grid coordinate sheet project. Verify corner indices."
    },
    {
      level: "core",
      title: "Methods and arrays",
      goal: "Write generic methods that respect Julia's array interfaces.",
      lessons: [
        {
          id: "dispatch-on-arguments",
          title: "Dispatch on arguments",
          summary: "A generic function can have methods for different combinations of argument types. The most specific applicable method runs.",
          topics: [
            "methods",
            "multiple dispatch"
          ],
          snippet: {
            lang: "julia",
            code: "label(x::Integer) = \"integer\"\nlabel(x::AbstractFloat) = \"float\""
          }
        },
        {
          id: "define-a-parametric-record",
          title: "Define a parametric record",
          summary: "A type parameter can carry the concrete element type into a field. This helps the compiler specialize uses of the record.",
          topics: [
            "struct",
            "type parameters"
          ],
          snippet: {
            lang: "julia",
            code: "struct Sample{T}\n    value::T\nend"
          }
        },
        {
          id: "choose-a-view",
          title: "Choose a view",
          summary: "Ordinary slices of arrays often allocate copies. A view references the parent and reflects changes to its data.",
          topics: [
            "view",
            "slicing"
          ],
          snippet: {
            lang: "julia",
            code: "xs = [2, 4, 6]\nv = @view xs[2:3]"
          }
        },
        {
          id: "write-an-in-place-method",
          title: "Write an in-place method",
          summary: "A trailing exclamation mark conventionally signals mutation. Use axes or eachindex to honor the supplied array shape.",
          topics: [
            "mutating convention",
            "axes"
          ]
        }
      ],
      checkpoint: "Complete the slice microscope project. Check parent observations."
    },
    {
      level: "advanced",
      title: "Efficient numerical code",
      goal: "Control allocation and inference in numerical kernels.",
      lessons: [
        {
          id: "inspect-inference",
          title: "Inspect inference",
          summary: "Inference can determine concrete types inside specialized methods. Introduce a function boundary after unpredictable setup logic.",
          topics: [
            "code_warntype",
            "function barriers"
          ]
        },
        {
          id: "traverse-by-columns",
          title: "Traverse by columns",
          summary: "Adjacent elements in a dense matrix run down a column. Change the inner loop and compare throughput on the same matrix.",
          topics: [
            "column-major order",
            "strides"
          ]
        },
        {
          id: "reuse-storage",
          title: "Reuse storage",
          summary: "Allocate output once and update it using dotted assignment. Ensure dimensions and destination element type fit the result.",
          topics: [
            "similar",
            "broadcast assignment"
          ],
          snippet: {
            lang: "julia",
            code: "xs = [1.0, 2.0]\nout = similar(xs)\nout .= xs .* xs"
          }
        },
        {
          id: "split-threaded-work",
          title: "Split threaded work",
          summary: "Assign disjoint output locations to independent iterations. Combine private partial results to avoid concurrent updates to one scalar.",
          topics: [
            "Threads",
            "reductions"
          ]
        }
      ],
      checkpoint: "Complete the parallel orbit sampler project. Verify serial agreement."
    },
    {
      level: "expert",
      title: "Scientific package design",
      goal: "Ship a reproducible numerical package with measured performance.",
      lessons: [
        {
          id: "inspect-generated-instructions",
          title: "Inspect generated instructions",
          summary: "Inspect specialized code for representative argument types. Check whether bounds checks and dynamic calls remain in a measured hot path.",
          topics: [
            "code_llvm",
            "code_native"
          ]
        },
        {
          id: "benchmark-after-compilation",
          title: "Benchmark after compilation",
          summary: "First execution can include compilation time. Interpolate benchmark inputs and measure steady-state allocation separately.",
          topics: [
            "BenchmarkTools",
            "interpolation"
          ]
        },
        {
          id: "design-generic-interfaces",
          title: "Design generic interfaces",
          summary: "Define operations on types you own or functions you own. Extending unrelated external functions on external types can change other packages' behavior.",
          topics: [
            "AbstractArray",
            "method ownership"
          ]
        },
        {
          id: "recreate-environments",
          title: "Recreate environments",
          summary: "A project lists direct dependencies while a manifest records a resolved environment. Instantiate a clean checkout to verify the experiment.",
          topics: [
            "Pkg",
            "Project.toml",
            "Manifest.toml"
          ],
          snippet: {
            lang: "julia",
            code: "using Pkg\nPkg.status()"
          }
        }
      ],
      checkpoint: "Complete the sparse network optimizer project. Report memory and warm execution time."
    }
  ],
  projects: [
    {
      id: "rational-pitch-table",
      title: "Rational pitch table",
      level: "foundation",
      pitch: "Tabulate exact musical frequency ratios.",
      skills: [
        "rationals",
        "ranges"
      ],
      milestones: [
        "Create ratios",
        "Convert to floats",
        "Compare equal fractions"
      ]
    },
    {
      id: "grid-coordinate-sheet",
      title: "Grid coordinate sheet",
      level: "foundation",
      pitch: "Generate labeled coordinates for a rectangular experiment.",
      skills: [
        "arrays",
        "indexing"
      ],
      milestones: [
        "Build axes",
        "Enumerate coordinates",
        "Verify corner indices"
      ]
    },
    {
      id: "dispatch-based-unit-converter",
      title: "Dispatch-based unit converter",
      level: "core",
      pitch: "Convert among typed physical measurements.",
      skills: [
        "structs",
        "methods"
      ],
      milestones: [
        "Define units",
        "Implement methods",
        "Test disallowed combinations"
      ]
    },
    {
      id: "slice-microscope",
      title: "Slice microscope",
      level: "core",
      pitch: "Illustrate which subarray operations share storage.",
      skills: [
        "views",
        "mutation"
      ],
      milestones: [
        "Create samples",
        "Mutate views",
        "Check parent observations"
      ]
    },
    {
      id: "in-place-stencil",
      title: "In-place stencil",
      level: "advanced",
      pitch: "Evolve a heat grid in reusable buffers.",
      skills: [
        "arrays",
        "preallocation"
      ],
      milestones: [
        "Implement boundaries",
        "Swap buffers",
        "Compare with a reference step"
      ]
    },
    {
      id: "parallel-orbit-sampler",
      title: "Parallel orbit sampler",
      level: "advanced",
      pitch: "Classify independent orbit initial conditions.",
      skills: [
        "threads",
        "reduction"
      ],
      milestones: [
        "Partition samples",
        "Reduce counts",
        "Verify serial agreement"
      ]
    },
    {
      id: "simulation-package",
      title: "Simulation package",
      level: "expert",
      pitch: "Deliver an extensible solver with reproducible experiment environments.",
      skills: [
        "Pkg",
        "numerical testing"
      ],
      milestones: [
        "Define model methods",
        "Check convergence",
        "Instantiate and benchmark a clean release"
      ]
    },
    {
      id: "sparse-network-optimizer",
      title: "Sparse network optimizer",
      level: "expert",
      pitch: "Implement a scalable route-cost experiment on sparse graphs.",
      skills: [
        "sparse arrays",
        "profiling"
      ],
      milestones: [
        "Generate test networks",
        "Validate small solutions",
        "Report memory and warm execution time"
      ]
    }
  ],
  books: [
    {
      title: "Think Julia",
      author: "Ben Lauwens and Allen B. Downey",
      kind: "book"
    },
    {
      title: "Julia High Performance",
      author: "Avik Sengupta",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Julia manual",
      url: "https://docs.julialang.org/en/v1/",
      kind: "docs",
      free: true
    },
    {
      title: "Exercism Julia track",
      url: "https://exercism.org/tracks/julia",
      kind: "practice",
      free: true
    }
  ]
};
