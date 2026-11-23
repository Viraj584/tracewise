import type { Language } from '../schema';

export const language: Language = {
  id: "dart",
  name: "Dart",
  family: "mobile",
  year: 2011,
  creators: "Lars Bak and Kasper Lund at Google",
  paradigms: [
    "object-oriented",
    "asynchronous"
  ],
  typing: "static, sound null safety, inferred",
  usedFor: [
    "Flutter applications",
    "command-line clients",
    "client libraries"
  ],
  tagline: "Build responsive clients with sound null safety, async streams and isolates.",
  hello: {
    lang: "dart",
    code: "void main() { print('Hello'); }"
  },
  visual: "event-loop",
  stages: [
    {
      level: "foundation",
      title: "Values under null safety",
      goal: "Run a Dart program that transforms optional text inputs.",
      lessons: [
        {
          id: "enter-main",
          title: "Enter main",
          summary: "A Dart executable begins at main. Print a value and run the file with dart run.",
          topics: [
            "main",
            "print"
          ],
          snippet: {
            lang: "dart",
            code: "void main() { print(6 * 7); }"
          }
        },
        {
          id: "keep-a-binding-final",
          title: "Keep a binding final",
          summary: "Final allows one assignment at runtime. Const requests a compile-time constant.",
          topics: [
            "final",
            "const"
          ],
          snippet: {
            lang: "dart",
            code: "const pins = [2, 3];\nfinal count = pins.length;"
          }
        },
        {
          id: "default-a-missing-value",
          title: "Default a missing value",
          summary: "A question mark permits null in a type. Coalesce to a fallback when an input is absent.",
          topics: [
            "nullable types",
            "null-aware operators"
          ],
          snippet: {
            lang: "dart",
            code: "int width(String? label) => label?.length ?? 0;"
          }
        },
        {
          id: "build-a-collection",
          title: "Build a collection",
          summary: "Collection literals can include conditional and repeated elements. Filter and format a list at construction time.",
          topics: [
            "collection if",
            "collection for"
          ],
          snippet: {
            lang: "dart",
            code: "final odd = [for (var i = 1; i < 5; i++) if (i.isOdd) i];"
          }
        }
      ],
      checkpoint: "Complete the nullable lap reader project. Verify malformed entries are reported."
    },
    {
      level: "core",
      title: "Domain APIs",
      goal: "Use named parameters and immutable values to define a client API.",
      lessons: [
        {
          id: "label-a-required-input",
          title: "Label a required input",
          summary: "Named arguments document call sites. Required makes omission a static error.",
          topics: [
            "required",
            "named parameters"
          ],
          snippet: {
            lang: "dart",
            code: "int scale(int n, {required int factor}) => n * factor;"
          }
        },
        {
          id: "construct-immutable-fields",
          title: "Construct immutable fields",
          summary: "Initializing formals assign constructor arguments directly to fields. Const construction is possible when the class satisfies constant rules.",
          topics: [
            "constructors",
            "final fields"
          ],
          snippet: {
            lang: "dart",
            code: "class Pin { final int id; const Pin(this.id); }"
          }
        },
        {
          id: "represent-alternatives",
          title: "Represent alternatives",
          summary: "A sealed base limits possible direct subtypes to its library. Switch patterns can then check exhaustive handling.",
          topics: [
            "sealed classes",
            "patterns"
          ]
        },
        {
          id: "adapt-a-package-boundary",
          title: "Adapt a package boundary",
          summary: "A factory can validate input before producing a value. Report malformed wire data where it enters the domain layer.",
          topics: [
            "factory constructors",
            "exceptions"
          ]
        }
      ],
      checkpoint: "Complete the manifest validator project. Locate duplicate paths."
    },
    {
      level: "advanced",
      title: "Event-driven work",
      goal: "Coordinate futures, streams and isolated CPU work.",
      lessons: [
        {
          id: "wait-for-a-future",
          title: "Wait for a future",
          summary: "An async function returns a future of its result. An exception during the operation completes the future with an error.",
          topics: [
            "async",
            "await"
          ],
          snippet: {
            lang: "dart",
            code: "Future<int> sample() async => 3;"
          }
        },
        {
          id: "yield-stream-events",
          title: "Yield stream events",
          summary: "An asynchronous generator produces a stream. Consumers can pause or cancel their subscription.",
          topics: [
            "async*",
            "await for"
          ],
          snippet: {
            lang: "dart",
            code: "Stream<int> ticks(int n) async* { for (var i = 0; i < n; i++) { yield i; } }"
          }
        },
        {
          id: "manage-subscriptions",
          title: "Manage subscriptions",
          summary: "Hold a subscription while its owner is active. Cancel it when the owner is disposed to stop pending delivery.",
          topics: [
            "StreamSubscription",
            "cancellation"
          ]
        },
        {
          id: "offload-cpu-work",
          title: "Offload CPU work",
          summary: "An isolate has separate mutable state. Measure transfer and startup costs before moving a small computation.",
          topics: [
            "Isolate.run",
            "message passing"
          ]
        }
      ],
      checkpoint: "Complete the parallel tile calculator project. Compare with serial pixels."
    },
    {
      level: "expert",
      title: "Package engineering",
      goal: "Release an analyzed, tested package for documented Dart targets.",
      lessons: [
        {
          id: "inspect-event-scheduling",
          title: "Inspect event scheduling",
          summary: "Microtasks run ahead of later event-queue work. Repeatedly adding microtasks can delay user-visible events.",
          topics: [
            "microtasks",
            "event queue"
          ]
        },
        {
          id: "trace-allocations",
          title: "Trace allocations",
          summary: "Take a snapshot after repeating navigation or parsing. Check whether controllers and buffers outlive their owners.",
          topics: [
            "DevTools",
            "heap snapshots"
          ]
        },
        {
          id: "choose-compilation-targets",
          title: "Choose compilation targets",
          summary: "Development and deployed code can use different compilation strategies. Measure on the target and build mode users receive.",
          topics: [
            "JIT",
            "AOT",
            "web compilation"
          ]
        },
        {
          id: "publish-a-package",
          title: "Publish a package",
          summary: "Declare supported SDK constraints and public exports. Test a clean consumer against the package archive.",
          topics: [
            "pubspec",
            "dart analyze"
          ]
        }
      ],
      checkpoint: "Complete the cross-platform binary codec project. Measure decode cost on both targets."
    }
  ],
  projects: [
    {
      id: "color-chip-labels",
      title: "Color chip labels",
      level: "foundation",
      pitch: "Generate names and numeric codes for a palette.",
      skills: [
        "interpolation",
        "lists"
      ],
      milestones: [
        "Store channels",
        "Format labels",
        "Validate bounds"
      ]
    },
    {
      id: "nullable-lap-reader",
      title: "Nullable lap reader",
      level: "foundation",
      pitch: "Summarize measured laps while preserving missing values.",
      skills: [
        "null safety",
        "parsing"
      ],
      milestones: [
        "Parse inputs",
        "Compute valid splits",
        "Verify malformed entries are reported"
      ]
    },
    {
      id: "transit-message-types",
      title: "Transit message types",
      level: "core",
      pitch: "Decode a small set of transit status messages.",
      skills: [
        "sealed classes",
        "patterns"
      ],
      milestones: [
        "Define variants",
        "Match payloads",
        "Check unknown types"
      ]
    },
    {
      id: "manifest-validator",
      title: "Manifest validator",
      level: "core",
      pitch: "Validate a local asset manifest before loading files.",
      skills: [
        "named parameters",
        "JSON"
      ],
      milestones: [
        "Decode JSON",
        "Validate fields",
        "Locate duplicate paths"
      ]
    },
    {
      id: "pauseable-sample-stream",
      title: "Pauseable sample stream",
      level: "advanced",
      pitch: "Replay a recorded measurement stream interactively.",
      skills: [
        "streams",
        "subscriptions"
      ],
      milestones: [
        "Emit timed events",
        "Implement pause",
        "Verify cancellation stops delivery"
      ]
    },
    {
      id: "parallel-tile-calculator",
      title: "Parallel tile calculator",
      level: "advanced",
      pitch: "Generate image tiles without stalling an input loop.",
      skills: [
        "isolates",
        "buffers"
      ],
      milestones: [
        "Define tile jobs",
        "Transfer results",
        "Compare with serial pixels"
      ]
    },
    {
      id: "offline-flutter-trail-guide",
      title: "Offline Flutter trail guide",
      level: "expert",
      pitch: "Deliver route cards and saved observations without connectivity.",
      skills: [
        "local storage",
        "streams"
      ],
      milestones: [
        "Persist routes",
        "Stream updates",
        "Verify offline restart recovery"
      ]
    },
    {
      id: "cross-platform-binary-codec",
      title: "Cross-platform binary codec",
      level: "expert",
      pitch: "Distribute a lossless telemetry codec with native and web fixtures.",
      skills: [
        "typed data",
        "pub"
      ],
      milestones: [
        "Define wire layout",
        "Share golden packets",
        "Measure decode cost on both targets"
      ]
    }
  ],
  books: [
    {
      title: "Dart Apprentice",
      author: "Jonathan Sande, Matt Galloway and the raywenderlich Tutorial Team",
      kind: "book"
    },
    {
      title: "Dart: Up and Running",
      author: "Kathy Walrath and Seth Ladd",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Dart documentation",
      url: "https://dart.dev/guides",
      kind: "docs",
      free: true
    },
    {
      title: "DartPad",
      url: "https://dartpad.dev/",
      kind: "tool",
      free: true
    },
    {
      title: "Exercism Dart track",
      url: "https://exercism.org/tracks/dart",
      kind: "practice",
      free: true
    }
  ]
};
