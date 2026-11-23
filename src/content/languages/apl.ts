import type { Language } from '../schema';

export const language: Language = {
  id: "apl",
  name: "APL",
  family: "data",
  year: 1966,
  creators: "Kenneth E. Iverson and the APL implementation team",
  paradigms: ["array-oriented", "functional"],
  typing: "dynamic",
  usedFor: ["array analysis", "quantitative modeling"],
  tagline: "Describe operations on complete arrays and predict their results from shape and rank.",
  hello: {
    lang: "apl",
    code: "⎕←'Hello!'"
  },
  visual: "data-pipeline",
  stages: [
    {
      level: "foundation",
      title: "Arrays at the session",
      goal: "Read a Dyalog APL expression and predict its result shape.",
      lessons: [
        {
          id: "enter-a-vector",
          title: "Enter a vector",
          summary: "Spaces join adjacent numeric literals into a vector. A scalar has no axes while a vector has one.",
          topics: ["scalars", "vectors"],
          snippet: {
            lang: "apl",
            code: "2 3 5 + 1"
          }
        },
        {
          id: "evaluate-from-the-right",
          title: "Evaluate from the right",
          summary: "APL functions have no arithmetic precedence hierarchy. Parenthesize an expression and compare its result with the unparenthesized form.",
          topics: ["evaluation order", "parentheses"],
          snippet: {
            lang: "apl",
            code: "2×3+4"
          }
        },
        {
          id: "reshape-a-table",
          title: "Reshape a table",
          summary: "The left argument to reshape supplies axis lengths. Monadic shape reports those lengths as a vector.",
          topics: ["reshape", "shape"],
          snippet: {
            lang: "apl",
            code: "⍴2 3⍴⍳6"
          }
        },
        {
          id: "set-an-index-origin",
          title: "Set an index origin",
          summary: "Index generation starts at the session's index origin. State that origin explicitly in examples that use positions.",
          topics: ["⎕IO", "iota"],
          snippet: {
            lang: "apl",
            code: "⎕IO←0\n⍳4"
          }
        }
      ],
      checkpoint: "Make a two-row table and predict the shape of each reduction."
    },
    {
      level: "core",
      title: "Select and aggregate",
      goal: "Transform array data with masks and reductions.",
      lessons: [
        {
          id: "compress-a-vector",
          title: "Compress a vector",
          summary: "A Boolean left argument selects matching elements. Derive the mask from the same axis you intend to filter.",
          topics: ["compress", "Boolean masks"],
          snippet: {
            lang: "apl",
            code: "v←3 8 2 9\n(v>4)/v"
          }
        },
        {
          id: "reduce-an-axis",
          title: "Reduce an axis",
          summary: "Reduction inserts a function between items along an axis. The default axis for slash is the last axis.",
          topics: ["reduce", "axes"],
          snippet: {
            lang: "apl",
            code: "+/2 3⍴1 2 3 4 5 6"
          }
        },
        {
          id: "scan-running-totals",
          title: "Scan running totals",
          summary: "Scan retains each prefix reduction. Compare its shape with a single sum over the same vector.",
          topics: ["scan", "prefix sums"],
          snippet: {
            lang: "apl",
            code: "+\\2 3 5"
          }
        },
        {
          id: "define-a-dfn",
          title: "Define a dfn",
          summary: "A direct function names its right argument with omega. Apply the function to a vector to use scalar extension throughout.",
          topics: ["dfns", "scalar extension"],
          snippet: {
            lang: "apl",
            code: "square←{⍵×⍵}\nsquare 2 3 4"
          }
        }
      ],
      checkpoint: "Produce row totals for selected records of a rectangular table."
    },
    {
      level: "advanced",
      title: "Compose array operators",
      goal: "Select operators according to the cells that a function should consume.",
      lessons: [
        {
          id: "build-an-outer-table",
          title: "Build an outer table",
          summary: "Outer product applies a dyadic function to all pairs of items. The output axes reflect both arguments.",
          topics: ["outer product", "pairwise comparison"],
          snippet: {
            lang: "apl",
            code: "1 2 3∘.×4 5"
          }
        },
        {
          id: "contract-with-inner-product",
          title: "Contract with inner product",
          summary: "Inner product combines pairs and reduces the contracted axis. State the required shapes before multiplying two matrices.",
          topics: ["inner product", "conformability"]
        },
        {
          id: "apply-at-a-chosen-rank",
          title: "Apply at a chosen rank",
          summary: "The rank operator applies an operand to cells of specified rank. Identify the frame that indexes those cells in the result.",
          topics: ["rank", "cells", "frames"]
        },
        {
          id: "manage-nested-arrays",
          title: "Manage nested arrays",
          summary: "Enclose stores an array as one item and disclose retrieves its content. Inspect depth alongside shape when working with ragged records.",
          topics: ["enclose", "disclose", "depth"]
        }
      ],
      checkpoint: "Compute pairwise distances and verify both shape and symmetry."
    },
    {
      level: "expert",
      title: "Deliver array programs",
      goal: "Package and benchmark a Dyalog workspace algorithm with explicit shape contracts.",
      lessons: [
        {
          id: "estimate-temporary-storage",
          title: "Estimate temporary storage",
          summary: "An outer product may materialize an array much larger than either input. Calculate its shape before comparing a blocked approach.",
          topics: ["workspace limits", "array temporaries"]
        },
        {
          id: "inspect-execution-costs",
          title: "Inspect execution costs",
          summary: "Use Dyalog timing tools to separate setup from the expression under test. Compare allocation and elapsed time across a range of shapes.",
          topics: ["⎕PROFILE", "⎕AI", "timing"]
        },
        {
          id: "version-scripted-namespaces",
          title: "Version scripted namespaces",
          summary: "A scripted namespace makes definitions reviewable outside a saved workspace. Keep session settings such as index origin explicit at the module boundary.",
          topics: ["namespaces", "text source", "Link"]
        },
        {
          id: "test-rank-edge-cases",
          title: "Test rank edge cases",
          summary: "Empty axes, scalars and singleton vectors can behave differently under the same operator. Test shape and value independently.",
          topics: ["empty arrays", "prototypes", "match"]
        }
      ],
      checkpoint: "Load a scripted namespace in a fresh session and profile a realistic table transformation."
    }
  ],
  projects: [
    {
      id: "multiplication-cloth",
      title: "Multiplication cloth",
      level: "foundation",
      pitch: "Render a rectangular product table.",
      skills: ["outer product", "shape"],
      milestones: ["Choose row and column vectors", "Check opposite corners"]
    },
    {
      id: "running-rain-gauge",
      title: "Running rain gauge",
      level: "foundation",
      pitch: "Find totals after each rainfall reading.",
      skills: ["scan", "masks"],
      milestones: ["Compute a scan", "Mark threshold crossings"]
    },
    {
      id: "ballot-tally",
      title: "Ballot tally",
      level: "core",
      pitch: "Count votes by candidate.",
      skills: ["unique", "key"],
      milestones: ["Identify distinct names", "Check repeated ballots"]
    },
    {
      id: "image-patch-sampler",
      title: "Image patch sampler",
      level: "core",
      pitch: "Extract windows from a small intensity matrix.",
      skills: ["indexing", "reshape"],
      milestones: ["Define border rules", "Check a corner window"]
    },
    {
      id: "life-grid",
      title: "Life grid",
      level: "advanced",
      pitch: "Advance a toroidal cellular automaton.",
      skills: ["rotate", "Boolean arrays"],
      milestones: ["Sum rotated neighbors", "Verify a known oscillator"]
    },
    {
      id: "distance-atlas",
      title: "Distance atlas",
      level: "advanced",
      pitch: "Construct pairwise distances between named points.",
      skills: ["rank", "outer product"],
      milestones: ["Specify coordinate rank", "Check symmetry"]
    },
    {
      id: "timetable-feasibility-engine",
      title: "Timetable feasibility engine",
      level: "expert",
      pitch: "Detect conflicts in a set of platform occupancy arrays.",
      skills: ["masks", "array storage", "profiling"],
      milestones: ["Encode intervals", "Validate a hand-scored fixture", "Benchmark blocked comparisons at several sizes"]
    },
    {
      id: "array-image-laboratory",
      title: "Array image laboratory",
      level: "expert",
      pitch: "Package filters for grayscale image stacks.",
      skills: ["rank", "stencil", "namespaces"],
      milestones: ["Document axis conventions", "Implement neighborhood filters", "Publish shape tests and workspace measurements"]
    }
  ],
  books: [
    {
      title: "Mastering Dyalog APL",
      author: "Bernard Legrand",
      kind: "book"
    },
    {
      title: "APL: An Interactive Approach",
      author: "Leonard Gilman and Allen J. Rose",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Dyalog documentation",
      kind: "docs",
      url: "https://docs.dyalog.com/",
      free: true
    },
    {
      title: "APL problem solving competition practice",
      kind: "practice",
      url: "https://problems.tryapl.org/",
      free: true
    }
  ]
};
