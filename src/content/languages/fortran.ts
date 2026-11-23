import type { Language } from '../schema';

export const language: Language = {
  id: "fortran",
  name: "Fortran",
  family: "scientific",
  year: 1957,
  creators: "John Backus and the IBM FORTRAN team",
  paradigms: ["imperative", "array-oriented", "parallel"],
  typing: "static",
  usedFor: ["numerical simulation", "scientific libraries"],
  tagline: "Express numerical kernels in the same shapes as their underlying arrays.",
  hello: {
    lang: "fortran-free-form",
    code: "program hello\n  implicit none\n  print *, \"Hello!\"\nend program hello"
  },
  visual: "cache-hit",
  stages: [
    {
      level: "foundation",
      title: "Free-form programs",
      goal: "Compile a small numerical program with explicit declarations.",
      lessons: [
        {
          id: "declare-every-name",
          title: "Declare every name",
          summary: "Use implicit none to catch a misspelled name during compilation. Declare integer sizes and real measurements separately.",
          topics: ["implicit none", "declarations"],
          snippet: {
            lang: "fortran-free-form",
            code: "integer :: columns = 8"
          }
        },
        {
          id: "choose-precision-by-kind",
          title: "Choose precision by kind",
          summary: "Import named kinds from iso_fortran_env. Give constants the same kind as the variables that consume them.",
          topics: ["real64", "literal suffix"],
          snippet: {
            lang: "fortran-free-form",
            code: "use iso_fortran_env, only: real64\nreal(real64) :: dx = 0.1_real64"
          }
        },
        {
          id: "print-a-formatted-row",
          title: "Print a formatted row",
          summary: "An explicit format controls field width and decimals. Check the output for an overflowing field.",
          topics: ["write", "formats"],
          snippet: {
            lang: "fortran-free-form",
            code: "write (*,'(A,F6.2)') 'step ', 0.25"
          }
        },
        {
          id: "repeat-with-do",
          title: "Repeat with do",
          summary: "A counted loop includes its upper bound when the step lands there. Declare its index before executable statements.",
          topics: ["do", "end do"],
          snippet: {
            lang: "fortran-free-form",
            code: "integer :: i\ndo i = 1, 3\n  print *, i\nend do"
          }
        }
      ],
      checkpoint: "Print an integer grid size and a real-valued spacing."
    },
    {
      level: "core",
      title: "Array calculations",
      goal: "Use array syntax and module procedures for grid calculations.",
      lessons: [
        {
          id: "slice-an-array",
          title: "Slice an array",
          summary: "A colon selects a range along an axis. Shape determines whether arrays can participate in an elementwise operation.",
          topics: ["array sections", "shape"],
          snippet: {
            lang: "fortran-free-form",
            code: "integer :: v(4) = [2, 4, 6, 8]\nprint *, v(2:4:2)"
          }
        },
        {
          id: "reduce-by-dimension",
          title: "Reduce by dimension",
          summary: "SUM can collapse just one dimension. Verify the remaining shape before assigning the result.",
          topics: ["sum", "dim", "reshape"],
          snippet: {
            lang: "fortran-free-form",
            code: "integer :: a(2,3)\na = reshape([1,2,3,4,5,6], [2,3])\nprint *, sum(a, dim=1)"
          }
        },
        {
          id: "state-argument-intent",
          title: "State argument intent",
          summary: "An assumed-shape dummy accepts arrays of different lengths. A module supplies the explicit interface its caller needs.",
          topics: ["intent", "assumed shape", "modules"],
          snippet: {
            lang: "fortran-free-form",
            code: "pure function energy(x) result(e)\n  real, intent(in) :: x(:)\n  real :: e\n  e = sum(x*x)\nend function"
          }
        },
        {
          id: "read-until-end-of-file",
          title: "Read until end of file",
          summary: "Capture iostat on each read. Distinguish end of input from a malformed numeric record before accepting a partial dataset.",
          topics: ["newunit", "iostat", "is_iostat_end"]
        }
      ],
      checkpoint: "Compute row and column totals for a non-square grid."
    },
    {
      level: "advanced",
      title: "Manage simulation state",
      goal: "Encapsulate evolving array state without hidden global storage.",
      lessons: [
        {
          id: "allocate-by-problem-size",
          title: "Allocate by problem size",
          summary: "An allocatable array takes its shape at runtime. MOVE_ALLOC transfers its allocation when replacing a working buffer.",
          topics: ["allocatable", "allocate", "move_alloc"],
          snippet: {
            lang: "fortran-free-form",
            code: "real, allocatable :: work(:)\nallocate(work(100), source=0.0)"
          }
        },
        {
          id: "attach-operations-to-a-type",
          title: "Attach operations to a type",
          summary: "A derived type groups fields with their invariants. Type-bound procedures keep initialization and advancement near that state.",
          topics: ["derived types", "type-bound procedures"]
        },
        {
          id: "express-independent-iterations",
          title: "Express independent iterations",
          summary: "DO CONCURRENT promises independence across iterations. Check aliasing and cross-iteration reads before making that promise.",
          topics: ["do concurrent", "dependences"]
        },
        {
          id: "call-c-predictably",
          title: "Call C predictably",
          summary: "BIND(C) specifies an interoperable interface. Match ISO_C_BINDING kinds and distinguish a value argument from a pointer argument.",
          topics: ["bind(C)", "c_int", "value"]
        }
      ],
      checkpoint: "Implement a grid type and run two independent simulations at different sizes."
    },
    {
      level: "expert",
      title: "Scale a numerical kernel",
      goal: "Measure correctness and memory behavior in an optimized executable.",
      lessons: [
        {
          id: "follow-column-major-layout",
          title: "Follow column-major layout",
          summary: "The first subscript varies fastest in memory. Compare loop orders while holding the calculation and working set fixed.",
          topics: ["cache locality", "strides"]
        },
        {
          id: "find-temporary-arrays",
          title: "Find temporary arrays",
          summary: "Passing a strided slice can require copying at a procedure boundary. Inspect compiler diagnostics and time a contiguous version.",
          topics: ["contiguous", "array temporaries"]
        },
        {
          id: "distribute-domain-edges",
          title: "Distribute domain edges",
          summary: "Coarray images own distinct partitions of a grid. Synchronize halo exchanges before advancing boundary cells.",
          topics: ["coarrays", "images", "sync images"]
        },
        {
          id: "package-numerical-evidence",
          title: "Package numerical evidence",
          summary: "Use fpm to define library and test targets. Compare optimized results with tolerances that reflect rounding and conditioning.",
          topics: ["fpm", "floating-point error", "vectorization reports"]
        }
      ],
      checkpoint: "Benchmark a stencil with a reference result, multiple grid sizes and compiler reports."
    }
  ],
  projects: [
    {
      id: "grid-ruler",
      title: "Grid ruler",
      level: "foundation",
      pitch: "Print labeled coordinates at fixed spacing.",
      skills: ["kinds", "write"],
      milestones: ["Choose a real kind", "Format a coordinate table"]
    },
    {
      id: "rain-gauge-digest",
      title: "Rain gauge digest",
      level: "foundation",
      pitch: "Summarize a column of daily rainfall.",
      skills: ["iostat", "reductions"],
      milestones: ["Read until EOF", "Flag a malformed row"]
    },
    {
      id: "matrix-norm-notebook",
      title: "Matrix norm notebook",
      level: "core",
      pitch: "Compute multiple norms of a small matrix.",
      skills: ["arrays", "intrinsics"],
      milestones: ["Implement column sums", "Check a diagonal matrix"]
    },
    {
      id: "orbit-sampler",
      title: "Orbit sampler",
      level: "core",
      pitch: "Integrate a simple oscillator over fixed steps.",
      skills: ["modules", "real64"],
      milestones: ["Write a pure update", "Record energy drift"]
    },
    {
      id: "heat-plate-solver",
      title: "Heat plate solver",
      level: "advanced",
      pitch: "Advance a temperature field with fixed edges.",
      skills: ["array sections", "stencils"],
      milestones: ["Allocate two grids", "Compare against a steady state"]
    },
    {
      id: "c-callable-spline",
      title: "C-callable spline",
      level: "advanced",
      pitch: "Expose an interpolator to a C driver.",
      skills: ["ISO_C_BINDING", "interpolation"],
      milestones: ["Specify a BIND(C) interface", "Test both endpoints"]
    },
    {
      id: "coarray-wave-tank",
      title: "Coarray wave tank",
      level: "expert",
      pitch: "Simulate wave propagation across image boundaries.",
      skills: ["coarrays", "synchronization", "numerics"],
      milestones: ["Validate a single-image solution", "Exchange halos", "Publish scaling and error curves"]
    },
    {
      id: "climate-raster-kernel-suite",
      title: "Climate raster kernel suite",
      level: "expert",
      pitch: "Package reductions and neighborhood operators for large fields.",
      skills: ["fpm", "vectorization", "array layout"],
      milestones: ["Define missing-value rules", "Benchmark loop order and temporaries", "Ship fpm tests and compiler reports"]
    }
  ],
  books: [
    {
      title: "Modern Fortran Explained",
      author: "Michael Metcalf, John Reid and Malcolm Cohen",
      kind: "book"
    },
    {
      title: "Modern Fortran",
      author: "Milan Curcic",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Fortran-lang Learn",
      kind: "docs",
      url: "https://fortran-lang.org/learn/",
      free: true
    },
    {
      title: "Exercism Fortran track",
      kind: "practice",
      url: "https://exercism.org/tracks/fortran",
      free: true
    }
  ]
};
