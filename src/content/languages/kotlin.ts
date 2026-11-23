import type { Language } from '../schema';

export const language: Language = {
  id: "kotlin",
  name: "Kotlin",
  family: "jvm",
  year: 2011,
  creators: "JetBrains",
  paradigms: [
    "object-oriented",
    "functional"
  ],
  typing: "static, inferred, null-aware",
  usedFor: [
    "Android applications",
    "JVM services",
    "multiplatform libraries"
  ],
  tagline: "Model nullable data and structured concurrency directly in JVM code.",
  hello: {
    lang: "kotlin",
    code: "fun main() { println(\"Hello\") }"
  },
  visual: "type-checker",
  stages: [
    {
      level: "foundation",
      title: "Expressions on the JVM",
      goal: "Write a small main function with null-aware expressions.",
      lessons: [
        {
          id: "declare-a-value",
          title: "Declare a value",
          summary: "Use val for a reference assigned once. Its referenced object can still contain mutable state.",
          topics: [
            "val",
            "var"
          ],
          snippet: {
            lang: "kotlin",
            code: "val channels = mutableListOf(1)\nchannels.add(2)"
          }
        },
        {
          id: "return-an-expression",
          title: "Return an expression",
          summary: "A single-expression function can infer its return type. Parameter types make its call contract clear.",
          topics: [
            "fun",
            "inferred return types"
          ],
          snippet: {
            lang: "kotlin",
            code: "fun ticks(seconds: Int) = seconds * 1000"
          }
        },
        {
          id: "handle-a-nullable-value",
          title: "Handle a nullable value",
          summary: "A nullable type records the possibility of absence. Combine a safe call with a fallback to handle it locally.",
          topics: [
            "safe calls",
            "Elvis operator"
          ],
          snippet: {
            lang: "kotlin",
            code: "fun width(s: String?) = s?.length ?: 0"
          }
        },
        {
          id: "walk-a-progression",
          title: "Walk a progression",
          summary: "An inclusive range visits its end. Use until for an exclusive array bound.",
          topics: [
            "until",
            "ranges"
          ]
        }
      ],
      checkpoint: "Complete the nullable label reader project. Verify absent and empty inputs."
    },
    {
      level: "core",
      title: "Domain types",
      goal: "Represent immutable records and exhaustive alternatives.",
      lessons: [
        {
          id: "copy-a-data-class",
          title: "Copy a data class",
          summary: "A data class generates component accessors and equality. Copy changes selected constructor properties while sharing nested references.",
          topics: [
            "data class",
            "copy"
          ],
          snippet: {
            lang: "kotlin",
            code: "data class Pin(val id: Int, val live: Boolean)\nval active = Pin(2, false).copy(live = true)"
          }
        },
        {
          id: "extend-a-receiver",
          title: "Extend a receiver",
          summary: "An extension adds call syntax without modifying the class. Its target is selected using the declared receiver type.",
          topics: [
            "extensions",
            "static resolution"
          ],
          snippet: {
            lang: "kotlin",
            code: "fun String.words() = trim().split(Regex(\"\\\\s+\"))"
          }
        },
        {
          id: "match-sealed-states",
          title: "Match sealed states",
          summary: "A sealed hierarchy bounds the known alternatives. An exhaustive when expression exposes missing variants at compile time.",
          topics: [
            "sealed interface",
            "when"
          ]
        },
        {
          id: "transform-collections",
          title: "Transform collections",
          summary: "Parse values with mapNotNull when invalid entries may be dropped. Use an explicit error result if callers need diagnostics.",
          topics: [
            "mapNotNull",
            "groupBy"
          ]
        }
      ],
      checkpoint: "Complete the collection recipe index project. Verify duplicate ingredients."
    },
    {
      level: "advanced",
      title: "Suspending work",
      goal: "Coordinate coroutine lifetimes and stream values through Flow.",
      lessons: [
        {
          id: "suspend-a-computation",
          title: "Suspend a computation",
          summary: "A suspend function can call suspending APIs. Suspension may release its thread while waiting.",
          topics: [
            "suspend",
            "continuations"
          ],
          snippet: {
            lang: "kotlin",
            code: "suspend fun greeting(): String = \"ready\""
          }
        },
        {
          id: "scope-child-jobs",
          title: "Scope child jobs",
          summary: "A coroutine scope waits for its children. Propagate cancellation through cleanup so abandoned work actually ends.",
          topics: [
            "coroutineScope",
            "cancellation"
          ]
        },
        {
          id: "collect-a-cold-flow",
          title: "Collect a cold flow",
          summary: "A cold flow starts its producer for each collection. Compare repeated collection with sharing in a long-lived scope.",
          topics: [
            "Flow",
            "collect"
          ]
        },
        {
          id: "defer-sequence-steps",
          title: "Defer sequence steps",
          summary: "A sequence evaluates transformations as values are requested. This lets a finite consumer stop an infinite producer.",
          topics: [
            "Sequence",
            "take"
          ],
          snippet: {
            lang: "kotlin",
            code: "val first = generateSequence(1) { it + 1 }.take(3).toList()"
          }
        }
      ],
      checkpoint: "Complete the flow sample monitor project. Demonstrate backlog behavior."
    },
    {
      level: "expert",
      title: "Library boundaries",
      goal: "Deliver a profiled Kotlin library that Java consumers can call.",
      lessons: [
        {
          id: "inspect-jvm-signatures",
          title: "Inspect JVM signatures",
          summary: "Top-level declarations compile to JVM members. Inspect the class file to see what Java code calls.",
          topics: [
            "javap",
            "top-level functions"
          ]
        },
        {
          id: "design-java-interop",
          title: "Design Java interop",
          summary: "Java declarations can supply uncertain nullability. Normalize platform values at the edge and test the API from Java.",
          topics: [
            "JvmStatic",
            "platform types"
          ]
        },
        {
          id: "measure-inline-costs",
          title: "Measure inline costs",
          summary: "Inlining can remove call overhead and preserve type arguments for reified operations. Compare class size and measured throughput.",
          topics: [
            "inline",
            "reified types"
          ],
          snippet: {
            lang: "kotlin",
            code: "inline fun <reified T> isKind(x: Any?) = x is T"
          }
        },
        {
          id: "separate-build-targets",
          title: "Separate build targets",
          summary: "Put portable interfaces in common code. Keep platform-specific implementations behind narrow boundaries.",
          topics: [
            "Gradle source sets",
            "expect and actual"
          ]
        }
      ],
      checkpoint: "Complete the offline android field recorder project. Test interrupted synchronization and duplicate delivery."
    }
  ],
  projects: [
    {
      id: "range-calendar",
      title: "Range calendar",
      level: "foundation",
      pitch: "Render numbered days into week rows.",
      skills: [
        "ranges",
        "formatting"
      ],
      milestones: [
        "Generate days",
        "Offset the first day",
        "Check a short month"
      ]
    },
    {
      id: "nullable-label-reader",
      title: "Nullable label reader",
      level: "foundation",
      pitch: "Summarize missing and blank labels separately.",
      skills: [
        "nullability",
        "strings"
      ],
      milestones: [
        "Classify labels",
        "Count categories",
        "Verify absent and empty inputs"
      ]
    },
    {
      id: "transit-state-reducer",
      title: "Transit state reducer",
      level: "core",
      pitch: "Apply events to a finite ticket lifecycle.",
      skills: [
        "sealed classes",
        "when"
      ],
      milestones: [
        "Model states",
        "Define transitions",
        "Reject impossible changes"
      ]
    },
    {
      id: "collection-recipe-index",
      title: "Collection recipe index",
      level: "core",
      pitch: "Group recipe ingredients by preparation station.",
      skills: [
        "data classes",
        "grouping"
      ],
      milestones: [
        "Parse records",
        "Group by station",
        "Verify duplicate ingredients"
      ]
    },
    {
      id: "coroutine-tile-loader",
      title: "Coroutine tile loader",
      level: "advanced",
      pitch: "Load map tiles for the current viewport.",
      skills: [
        "jobs",
        "cancellation"
      ],
      milestones: [
        "Launch child jobs",
        "Cancel stale requests",
        "Test rapid viewport changes"
      ]
    },
    {
      id: "flow-sample-monitor",
      title: "Flow sample monitor",
      level: "advanced",
      pitch: "Stream local sensor readings with an explicit slow-consumer policy.",
      skills: [
        "Flow",
        "buffering"
      ],
      milestones: [
        "Emit readings",
        "Collect summaries",
        "Demonstrate backlog behavior"
      ]
    },
    {
      id: "multiplatform-unit-library",
      title: "Multiplatform unit library",
      level: "expert",
      pitch: "Ship shared measurement conversions with JVM and native consumers.",
      skills: [
        "source sets",
        "interop"
      ],
      milestones: [
        "Define common units",
        "Add target tests",
        "Verify identical rounding"
      ]
    },
    {
      id: "offline-android-field-recorder",
      title: "Offline Android field recorder",
      level: "expert",
      pitch: "Record observations during intermittent connectivity and survive process recreation.",
      skills: [
        "coroutines",
        "persistence"
      ],
      milestones: [
        "Persist drafts",
        "Resume sync jobs",
        "Test interrupted synchronization and duplicate delivery"
      ]
    }
  ],
  books: [
    {
      title: "Kotlin in Action",
      author: "Dmitry Jemerov and Svetlana Isakova",
      kind: "book"
    },
    {
      title: "Effective Kotlin",
      author: "Marcin Moskala",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Kotlin documentation",
      url: "https://kotlinlang.org/docs/home.html",
      kind: "docs",
      free: true
    },
    {
      title: "Kotlin Koans",
      url: "https://kotlinlang.org/docs/koans.html",
      kind: "practice",
      free: true
    }
  ]
};
