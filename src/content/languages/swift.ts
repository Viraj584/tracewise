import type { Language } from '../schema';

export const language: Language = {
  id: "swift",
  name: "Swift",
  family: "mobile",
  year: 2014,
  creators: "Chris Lattner and Apple",
  paradigms: [
    "protocol-oriented",
    "object-oriented",
    "functional"
  ],
  typing: "static, inferred",
  usedFor: [
    "Apple platform applications",
    "native libraries",
    "server applications"
  ],
  tagline: "Use value semantics and actor isolation to keep application state understandable.",
  hello: {
    lang: "swift",
    code: "print(\"Hello\")"
  },
  visual: "ownership-borrow",
  stages: [
    {
      level: "foundation",
      title: "Values in a script",
      goal: "Run Swift code that handles text and optional values.",
      lessons: [
        {
          id: "bind-and-interpolate",
          title: "Bind and interpolate",
          summary: "A let binding holds a value that cannot be reassigned. Interpolate an expression to produce a readable message.",
          topics: [
            "let",
            "string interpolation"
          ],
          snippet: {
            lang: "swift",
            code: "let pin = 3\nprint(\"Pin \\(pin)\")"
          }
        },
        {
          id: "unwrap-an-optional",
          title: "Unwrap an optional",
          summary: "An optional represents a wrapped value or absence. Conditional binding enters the block only when a value exists.",
          topics: [
            "Optional",
            "if let"
          ],
          snippet: {
            lang: "swift",
            code: "if let count = Int(\"12\") { print(count) }"
          }
        },
        {
          id: "iterate-characters",
          title: "Iterate characters",
          summary: "A Swift Character can contain multiple Unicode scalars. Walk the string by characters when displaying user-visible symbols.",
          topics: [
            "String.Index",
            "Character"
          ]
        },
        {
          id: "name-function-arguments",
          title: "Name function arguments",
          summary: "External labels document arguments at the call site. An underscore deliberately omits a label.",
          topics: [
            "argument labels",
            "return types"
          ],
          snippet: {
            lang: "swift",
            code: "func scaled(_ n: Int, by factor: Int) -> Int { n * factor }"
          }
        }
      ],
      checkpoint: "Complete the optional reading strip project. Verify blank and zero cases."
    },
    {
      level: "core",
      title: "Modeling with types",
      goal: "Represent domain data with structs, enums and protocols.",
      lessons: [
        {
          id: "copy-a-structure",
          title: "Copy a structure",
          summary: "A struct has value semantics. A mutating method can update a variable holding that value.",
          topics: [
            "struct",
            "mutating"
          ],
          snippet: {
            lang: "swift",
            code: "struct Meter { var ticks = 0; mutating func step() { ticks += 1 } }"
          }
        },
        {
          id: "match-associated-values",
          title: "Match associated values",
          summary: "An enum case can carry its own data. Pattern matching exposes the payload only in the matching case.",
          topics: [
            "enum",
            "switch"
          ],
          snippet: {
            lang: "swift",
            code: "enum Signal { case sample(Double), stopped }"
          }
        },
        {
          id: "define-a-protocol",
          title: "Define a protocol",
          summary: "A protocol lists required behavior. Use a generic constraint when an algorithm needs that behavior across value types.",
          topics: [
            "protocol",
            "conformance"
          ]
        },
        {
          id: "return-a-failure",
          title: "Return a failure",
          summary: "Throw a domain error when an operation cannot return its normal result. A caller can recover or propagate it.",
          topics: [
            "throws",
            "do/catch"
          ]
        }
      ],
      checkpoint: "Complete the trail segment library project. Compare route totals."
    },
    {
      level: "advanced",
      title: "Lifetime and concurrency",
      goal: "Manage reference lifetimes and isolate asynchronous state changes.",
      lessons: [
        {
          id: "break-a-retain-cycle",
          title: "Break a retain cycle",
          summary: "Two class instances can keep each other alive through strong references. Use a weak back-reference when its target has independent ownership.",
          topics: [
            "ARC",
            "weak"
          ],
          snippet: {
            lang: "swift",
            code: "final class Node { weak var parent: Node? }"
          }
        },
        {
          id: "isolate-an-actor",
          title: "Isolate an actor",
          summary: "Actor isolation serializes access to stored state. An await inside a method permits other work before that method resumes.",
          topics: [
            "actor",
            "isolation"
          ],
          snippet: {
            lang: "swift",
            code: "actor Counter { private var n = 0; func step() { n += 1 } }"
          }
        },
        {
          id: "scope-parallel-tasks",
          title: "Scope parallel tasks",
          summary: "A task group waits for its children. Check cancellation in long-running child operations.",
          topics: [
            "task groups",
            "cancellation"
          ]
        },
        {
          id: "transform-lazily",
          title: "Transform lazily",
          summary: "Lazy sequence operations defer repeated transformations. Taking a prefix can bound the work needed.",
          topics: [
            "Sequence",
            "lazy"
          ],
          snippet: {
            lang: "swift",
            code: "let result = Array((1...100).lazy.map { $0 * 2 }.prefix(3))"
          }
        }
      ],
      checkpoint: "Complete the log sequence reader project. Test empty final lines."
    },
    {
      level: "expert",
      title: "A reusable Swift package",
      goal: "Ship a measured library with stable public contracts.",
      lessons: [
        {
          id: "measure-copy-costs",
          title: "Measure copy costs",
          summary: "Arrays can share storage until a mutation requires uniqueness. Profile a copy followed by mutation to see allocation costs.",
          topics: [
            "copy-on-write",
            "Instruments"
          ]
        },
        {
          id: "inspect-specialization",
          title: "Inspect specialization",
          summary: "Emit Swift intermediate language for a small generic function. Compare specialized and unspecialized paths under optimization.",
          topics: [
            "SIL",
            "generic constraints"
          ]
        },
        {
          id: "define-module-visibility",
          title: "Define module visibility",
          summary: "Declarations default to internal within a module. Expose the smallest API needed by a separate client target.",
          topics: [
            "public",
            "internal"
          ]
        },
        {
          id: "package-a-library",
          title: "Package a library",
          summary: "Declare products and targets separately in a package manifest. Exercise the product through tests and a consumer executable.",
          topics: [
            "SwiftPM",
            "XCTest"
          ]
        }
      ],
      checkpoint: "Complete the streaming measurement package project. Benchmark allocations and test a consumer."
    }
  ],
  projects: [
    {
      id: "grapheme-counter",
      title: "Grapheme counter",
      level: "foundation",
      pitch: "Compare character and scalar counts in multilingual labels.",
      skills: [
        "String",
        "Character"
      ],
      milestones: [
        "Read samples",
        "Report both counts",
        "Test a combining mark"
      ]
    },
    {
      id: "optional-reading-strip",
      title: "Optional reading strip",
      level: "foundation",
      pitch: "Render missing measurements distinctly from zero.",
      skills: [
        "optionals",
        "arrays"
      ],
      milestones: [
        "Parse fields",
        "Format present values",
        "Verify blank and zero cases"
      ]
    },
    {
      id: "transit-card-model",
      title: "Transit card model",
      level: "core",
      pitch: "Represent fare states and transitions as typed values.",
      skills: [
        "enums",
        "errors"
      ],
      milestones: [
        "Define states",
        "Apply fare events",
        "Reject invalid transitions"
      ]
    },
    {
      id: "trail-segment-library",
      title: "Trail segment library",
      level: "core",
      pitch: "Compose distance estimates from recorded segments.",
      skills: [
        "structs",
        "protocols"
      ],
      milestones: [
        "Define segments",
        "Supply distance strategies",
        "Compare route totals"
      ]
    },
    {
      id: "actor-backed-image-cache",
      title: "Actor-backed image cache",
      level: "advanced",
      pitch: "Coordinate duplicate image requests across clients.",
      skills: [
        "actors",
        "tasks"
      ],
      milestones: [
        "Track in-flight work",
        "Share results",
        "Check cancellation behavior"
      ]
    },
    {
      id: "log-sequence-reader",
      title: "Log sequence reader",
      level: "advanced",
      pitch: "Read a text log incrementally with positional metadata.",
      skills: [
        "Sequence",
        "iterators"
      ],
      milestones: [
        "Implement an iterator",
        "Attach offsets",
        "Test empty final lines"
      ]
    },
    {
      id: "offline-specimen-notebook",
      title: "Offline specimen notebook",
      level: "expert",
      pitch: "Build a native field notebook that restores drafts after interruption.",
      skills: [
        "persistence",
        "concurrency"
      ],
      milestones: [
        "Save observations",
        "Isolate background imports",
        "Verify relaunch recovery"
      ]
    },
    {
      id: "streaming-measurement-package",
      title: "Streaming measurement package",
      level: "expert",
      pitch: "Deliver a reusable sensor reduction library and a profiling demonstration.",
      skills: [
        "SwiftPM",
        "Instruments"
      ],
      milestones: [
        "Define stream API",
        "Implement window summaries",
        "Benchmark allocations and test a consumer"
      ]
    }
  ],
  books: [
    {
      title: "The Swift Programming Language",
      author: "Swift contributors",
      kind: "book"
    },
    {
      title: "Advanced Swift",
      author: "Chris Eidhof, Ole Begemann and Airspeed Velocity",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Swift documentation",
      url: "https://www.swift.org/documentation/",
      kind: "docs",
      free: true
    },
    {
      title: "Exercism Swift track",
      url: "https://exercism.org/tracks/swift",
      kind: "practice",
      free: true
    }
  ]
};
