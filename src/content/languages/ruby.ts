import type { Language } from '../schema';

export const language: Language = {
  id: "ruby",
  name: "Ruby",
  family: "scripting",
  year: 1995,
  creators: "Yukihiro Matsumoto",
  paradigms: [
    "object-oriented",
    "functional"
  ],
  typing: "dynamic, duck typed",
  usedFor: [
    "web applications",
    "automation",
    "developer tools"
  ],
  tagline: "Compose small objects and blocks into readable transformations and services.",
  hello: {
    lang: "ruby",
    code: "puts 'Hello'"
  },
  visual: "functional-pipeline",
  stages: [
    {
      level: "foundation",
      title: "Expressions in irb",
      goal: "Use Ruby objects and messages to transform text.",
      lessons: [
        {
          id: "send-a-message",
          title: "Send a message",
          summary: "Values receive messages through methods. Inspect the class and methods of a short string in irb.",
          topics: [
            "irb",
            "method calls"
          ],
          snippet: {
            lang: "ruby",
            code: "puts 'probe'.upcase"
          }
        },
        {
          id: "interpolate-text",
          title: "Interpolate text",
          summary: "Double-quoted strings evaluate expressions inside interpolation. Single-quoted text keeps most characters literal.",
          topics: [
            "double quotes",
            "interpolation"
          ],
          snippet: {
            lang: "ruby",
            code: "pin = 3\nputs \"pin #{pin}\""
          }
        },
        {
          id: "collect-ordered-values",
          title: "Collect ordered values",
          summary: "Arrays grow and support negative offsets from the end. An out-of-range lookup with brackets usually returns nil.",
          topics: [
            "Array",
            "indexing"
          ],
          snippet: {
            lang: "ruby",
            code: "pins = [2, 5]\nputs pins[-1]"
          }
        },
        {
          id: "use-symbols-as-keys",
          title: "Use symbols as keys",
          summary: "Symbols are common keys for named fields. Fetch makes a missing key explicit.",
          topics: [
            "Hash",
            "Symbol"
          ],
          snippet: {
            lang: "ruby",
            code: "reading = { volts: 3 }\nputs reading.fetch(:volts)"
          }
        }
      ],
      checkpoint: "Complete the symbol-keyed label index project. Verify missing IDs are reported."
    },
    {
      level: "core",
      title: "Blocks and collaborators",
      goal: "Compose enumerables and replaceable objects.",
      lessons: [
        {
          id: "pass-a-block",
          title: "Pass a block",
          summary: "A method can hand control to its caller's block. The yielded value becomes a block argument.",
          topics: [
            "yield",
            "block arguments"
          ],
          snippet: {
            lang: "ruby",
            code: "def twice\n  2.times { |i| yield i }\nend"
          }
        },
        {
          id: "chain-enumerable",
          title: "Chain Enumerable",
          summary: "Enumerable gives collections a common transformation vocabulary. Map returns the values produced by the block.",
          topics: [
            "select",
            "map"
          ],
          snippet: {
            lang: "ruby",
            code: "p [1, 2, 3].select(&:odd?).map { |n| n * 2 }"
          }
        },
        {
          id: "compose-a-collaborator",
          title: "Compose a collaborator",
          summary: "Accept a collaborator that responds to the required messages. A small fake can capture those messages during a test.",
          topics: [
            "initialize",
            "duck typing"
          ]
        },
        {
          id: "share-a-module",
          title: "Share a module",
          summary: "Including a module inserts its instance methods into lookup. Inspect ancestors to see where an override takes effect.",
          topics: [
            "include",
            "method lookup"
          ]
        }
      ],
      checkpoint: "Complete the message spy project. Verify call arguments."
    },
    {
      level: "advanced",
      title: "Resource-aware Ruby",
      goal: "Process large inputs lazily and keep service state consistent.",
      lessons: [
        {
          id: "pull-values-lazily",
          title: "Pull values lazily",
          summary: "Lazy transforms defer traversal to the consumer. A finite prefix can safely consume an endless range.",
          topics: [
            "Enumerator::Lazy",
            "take"
          ],
          snippet: {
            lang: "ruby",
            code: "p (1..).lazy.select(&:even?).take(3).force"
          }
        },
        {
          id: "scope-file-ownership",
          title: "Scope file ownership",
          summary: "The block form of File.open closes the handle when the block exits. Use ensure for other cleanup that must survive exceptions.",
          topics: [
            "File.open",
            "ensure"
          ]
        },
        {
          id: "define-a-custom-failure",
          title: "Define a custom failure",
          summary: "A domain-specific exception lets callers recover selectively. Rescue at the layer that can provide context or retry.",
          topics: [
            "StandardError",
            "rescue"
          ],
          snippet: {
            lang: "ruby",
            code: "class InvalidReading < StandardError; end"
          }
        },
        {
          id: "coordinate-threads",
          title: "Coordinate threads",
          summary: "A queue hands work between Ruby threads. Compound mutations of shared state still need a synchronization strategy.",
          topics: [
            "Queue",
            "Mutex"
          ]
        }
      ],
      checkpoint: "Complete the worker-backed importer project. Report rejected inputs."
    },
    {
      level: "expert",
      title: "Ship a Ruby gem",
      goal: "Profile Ruby execution and deliver a tested gem.",
      lessons: [
        {
          id: "inspect-dispatch",
          title: "Inspect dispatch",
          summary: "Ruby searches singleton classes, prepended modules and ancestors to find methods. Ask a bound method for its owner when tracing behavior.",
          topics: [
            "ancestors",
            "Method#owner"
          ]
        },
        {
          id: "measure-allocations",
          title: "Measure allocations",
          summary: "Compare allocation counts across repeated batches. Inspect retained objects separately from short-lived allocation churn.",
          topics: [
            "GC.stat",
            "ObjectSpace"
          ]
        },
        {
          id: "choose-concurrency-boundaries",
          title: "Choose concurrency boundaries",
          summary: "CRuby allows many blocking I/O operations to overlap across threads. Measure CPU-bound work separately when evaluating a process pool.",
          topics: [
            "CRuby GVL",
            "processes"
          ]
        },
        {
          id: "release-a-library",
          title: "Release a library",
          summary: "A gemspec lists packaged files and runtime dependencies. Build the gem and run a clean consumer against that artifact.",
          topics: [
            "gemspec",
            "Bundler"
          ]
        }
      ],
      checkpoint: "Complete the booking reconciliation service project. Verify recovery after worker interruption."
    }
  ],
  projects: [
    {
      id: "haiku-line-counter",
      title: "Haiku line counter",
      level: "foundation",
      pitch: "Count words in three lines of text.",
      skills: [
        "String",
        "arrays"
      ],
      milestones: [
        "Split lines",
        "Count tokens",
        "Handle blank lines"
      ]
    },
    {
      id: "symbol-keyed-label-index",
      title: "Symbol-keyed label index",
      level: "foundation",
      pitch: "Index specimen labels by stable IDs.",
      skills: [
        "Hash",
        "fetch"
      ],
      milestones: [
        "Build records",
        "Fetch by ID",
        "Verify missing IDs are reported"
      ]
    },
    {
      id: "enumerable-trail-report",
      title: "Enumerable trail report",
      level: "core",
      pitch: "Summarize trail segments by difficulty.",
      skills: [
        "blocks",
        "grouping"
      ],
      milestones: [
        "Load segments",
        "Group distances",
        "Compare group totals"
      ]
    },
    {
      id: "message-spy",
      title: "Message spy",
      level: "core",
      pitch: "Capture calls to a replaceable notification object.",
      skills: [
        "duck typing",
        "tests"
      ],
      milestones: [
        "Define a collaborator",
        "Record messages",
        "Verify call arguments"
      ]
    },
    {
      id: "lazy-corpus-walker",
      title: "Lazy corpus walker",
      level: "advanced",
      pitch: "Search a large text corpus with bounded memory.",
      skills: [
        "enumerators",
        "files"
      ],
      milestones: [
        "Yield file lines",
        "Compose filters",
        "Stop at a match limit"
      ]
    },
    {
      id: "worker-backed-importer",
      title: "Worker-backed importer",
      level: "advanced",
      pitch: "Import independent records while collecting failures.",
      skills: [
        "Queue",
        "threads"
      ],
      milestones: [
        "Feed workers",
        "Join threads",
        "Report rejected inputs"
      ]
    },
    {
      id: "dependency-graph-gem",
      title: "Dependency graph gem",
      level: "expert",
      pitch: "Publish a graph library that explains build order and cycles.",
      skills: [
        "gemspec",
        "graph traversal"
      ],
      milestones: [
        "Define graph API",
        "Return cycle paths",
        "Install and test the built gem"
      ]
    },
    {
      id: "booking-reconciliation-service",
      title: "Booking reconciliation service",
      level: "expert",
      pitch: "Reconcile reservation changes against a durable event stream.",
      skills: [
        "transactions",
        "jobs"
      ],
      milestones: [
        "Record events",
        "Replay idempotently",
        "Verify recovery after worker interruption"
      ]
    }
  ],
  books: [
    {
      title: "The Well-Grounded Rubyist",
      author: "David A. Black and Joseph Leo III",
      kind: "book"
    },
    {
      title: "Practical Object-Oriented Design in Ruby",
      author: "Sandi Metz",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Ruby documentation",
      url: "https://www.ruby-lang.org/en/documentation/",
      kind: "docs",
      free: true
    },
    {
      title: "Exercism Ruby track",
      url: "https://exercism.org/tracks/ruby",
      kind: "practice",
      free: true
    }
  ]
};
