import type { Language } from '../schema';

export const language: Language = {
  id: "java",
  name: "Java",
  family: "jvm",
  year: 1995,
  creators: "James Gosling and the Sun Microsystems team",
  paradigms: [
    "object-oriented",
    "generic"
  ],
  typing: "static, nominal",
  usedFor: [
    "JVM services",
    "enterprise applications",
    "developer tools"
  ],
  tagline: "Use bytecode, managed memory and explicit APIs to build long-lived services.",
  hello: {
    lang: "java",
    code: "class Hello { public static void main(String[] args) { System.out.println(\"Hello\"); } }"
  },
  visual: "vm-bytecode",
  stages: [
    {
      level: "foundation",
      title: "Source, class and value",
      goal: "Compile a class and predict how Java represents its values.",
      lessons: [
        {
          id: "launch-a-class",
          title: "Launch a class",
          summary: "Compile a named class into bytecode. The launcher invokes its static entry point.",
          topics: [
            "javac",
            "main"
          ],
          snippet: {
            lang: "java",
            code: "class Start { public static void main(String[] args) { System.out.println(42); } }"
          }
        },
        {
          id: "choose-arithmetic-width",
          title: "Choose arithmetic width",
          summary: "Arithmetic takes its type from its operands. Widen an operand before multiplying values whose product exceeds int.",
          topics: [
            "int",
            "long"
          ],
          snippet: {
            lang: "java",
            code: "long bytes = 3_000_000L * 1024;"
          }
        },
        {
          id: "compare-string-contents",
          title: "Compare string contents",
          summary: "Reference equality compares object identity. Use equals to compare text contents.",
          topics: [
            "String.equals",
            "references"
          ],
          snippet: {
            lang: "java",
            code: "boolean match = \"ok\".equals(new String(\"ok\"));"
          }
        },
        {
          id: "traverse-a-fixed-array",
          title: "Traverse a fixed array",
          summary: "An array has a fixed length and an element type. An enhanced for loop visits values in order.",
          topics: [
            "arrays",
            "enhanced for"
          ]
        }
      ],
      checkpoint: "Complete the transit fare table project. Verify boundary zones."
    },
    {
      level: "core",
      title: "Objects with contracts",
      goal: "Design immutable records and collection-backed services.",
      lessons: [
        {
          id: "represent-a-reading",
          title: "Represent a reading",
          summary: "A record declares a fixed set of components. Java generates accessors and value-based equality.",
          topics: [
            "records",
            "accessors"
          ],
          snippet: {
            lang: "java",
            code: "record Reading(int channel, double volts) {}"
          }
        },
        {
          id: "count-with-a-map",
          title: "Count with a map",
          summary: "A map combines a lookup key with a value. Merge handles both the initial count and subsequent updates.",
          topics: [
            "HashMap",
            "merge"
          ],
          snippet: {
            lang: "java",
            code: "var counts = new java.util.HashMap<String, Integer>();\ncounts.merge(\"adc\", 1, Integer::sum);"
          }
        },
        {
          id: "close-a-resource",
          title: "Close a resource",
          summary: "Try-with-resources closes successfully opened resources on exit. Inspect suppressed exceptions when both processing and cleanup fail.",
          topics: [
            "AutoCloseable",
            "try-with-resources"
          ]
        },
        {
          id: "hide-a-strategy",
          title: "Hide a strategy",
          summary: "Declare a narrow interface for replaceable behavior. Inject a test implementation into the class that uses it.",
          topics: [
            "interfaces",
            "composition"
          ]
        }
      ],
      checkpoint: "Complete the delimited file importer project. Verify closure after failure."
    },
    {
      level: "advanced",
      title: "Concurrent data processing",
      goal: "Coordinate tasks without losing failures or corrupting state.",
      lessons: [
        {
          id: "transform-a-stream",
          title: "Transform a stream",
          summary: "Stream operations describe a pipeline before a terminal operation runs it. Avoid mutating shared state from a mapping function.",
          topics: [
            "Stream",
            "collectors"
          ],
          snippet: {
            lang: "java",
            code: "var lengths = java.util.stream.Stream.of(\"a\", \"bb\").map(String::length).toList();"
          }
        },
        {
          id: "bound-generic-inputs",
          title: "Bound generic inputs",
          summary: "An extends wildcard accepts producers of a subtype. A super wildcard supports writing values of a specified type.",
          topics: [
            "wildcards",
            "variance"
          ]
        },
        {
          id: "await-concurrent-work",
          title: "Await concurrent work",
          summary: "Submit work to an executor and retrieve the outcome through a future. Shut down the executor and handle interruption explicitly.",
          topics: [
            "ExecutorService",
            "Future"
          ]
        },
        {
          id: "publish-shared-updates",
          title: "Publish shared updates",
          summary: "An atomic read-modify-write prevents lost increments. Multiple related fields can still require a larger synchronization boundary.",
          topics: [
            "AtomicLong",
            "happens-before"
          ],
          snippet: {
            lang: "java",
            code: "var count = new java.util.concurrent.atomic.AtomicLong();\ncount.incrementAndGet();"
          }
        }
      ],
      checkpoint: "Complete the stream aggregation lab project. Compare sequential results."
    },
    {
      level: "expert",
      title: "Running the JVM",
      goal: "Diagnose a service using JVM measurements and deployable modules.",
      lessons: [
        {
          id: "inspect-class-files",
          title: "Inspect class files",
          summary: "Disassemble a compiled method to inspect calls and branches. Compare bytecode-level operations with JIT-compiled behavior.",
          topics: [
            "javap",
            "bytecode"
          ],
          snippet: {
            lang: "java",
            code: "class Probe { static int next(int x) { return x + 1; } }"
          }
        },
        {
          id: "profile-allocation",
          title: "Profile allocation",
          summary: "Record a representative workload with Flight Recorder. Correlate allocation sites with GC activity and latency.",
          topics: [
            "JFR",
            "garbage collection"
          ]
        },
        {
          id: "benchmark-warm-code",
          title: "Benchmark warm code",
          summary: "JIT compilation changes measured performance over time. Use forks and observable results when comparing implementations.",
          topics: [
            "JMH",
            "warmup"
          ]
        },
        {
          id: "bound-service-modules",
          title: "Bound service modules",
          summary: "Export an API package and keep its implementation internal. Discover replaceable providers through a declared service boundary.",
          topics: [
            "JPMS",
            "service providers"
          ]
        }
      ],
      checkpoint: "Complete the jvm event ingestion service project. Publish a load test with a JFR analysis."
    }
  ],
  projects: [
    {
      id: "unicode-counter",
      title: "Unicode counter",
      level: "foundation",
      pitch: "Count Unicode code points in a text sample.",
      skills: [
        "String",
        "codePoints"
      ],
      milestones: [
        "Read a string",
        "Compare UTF-16 length",
        "Test supplementary characters"
      ]
    },
    {
      id: "transit-fare-table",
      title: "Transit fare table",
      level: "foundation",
      pitch: "Print fares for a fixed zone schedule.",
      skills: [
        "arrays",
        "arithmetic"
      ],
      milestones: [
        "Define bands",
        "Compute integer cents",
        "Verify boundary zones"
      ]
    },
    {
      id: "record-catalog",
      title: "Record catalog",
      level: "core",
      pitch: "Index immutable specimens by accession ID.",
      skills: [
        "records",
        "Map"
      ],
      milestones: [
        "Define records",
        "Detect duplicate keys",
        "Export sorted records"
      ]
    },
    {
      id: "delimited-file-importer",
      title: "Delimited file importer",
      level: "core",
      pitch: "Import readings with per-line errors.",
      skills: [
        "exceptions",
        "resources"
      ],
      milestones: [
        "Open a reader",
        "Parse records",
        "Verify closure after failure"
      ]
    },
    {
      id: "parallel-checksum-queue",
      title: "Parallel checksum queue",
      level: "advanced",
      pitch: "Digest independent files with controlled parallelism.",
      skills: [
        "executors",
        "futures"
      ],
      milestones: [
        "Schedule tasks",
        "Collect failures",
        "Stop workers cleanly"
      ]
    },
    {
      id: "stream-aggregation-lab",
      title: "Stream aggregation lab",
      level: "advanced",
      pitch: "Compare grouping strategies on a replayable sales dataset.",
      skills: [
        "streams",
        "collectors"
      ],
      milestones: [
        "Generate events",
        "Group by date",
        "Compare sequential results"
      ]
    },
    {
      id: "plugin-document-index",
      title: "Plugin document index",
      level: "expert",
      pitch: "Build a searchable corpus through replaceable extraction providers.",
      skills: [
        "JPMS",
        "service loading"
      ],
      milestones: [
        "Define provider API",
        "Package two modules",
        "Test discovery in a clean runtime"
      ]
    },
    {
      id: "jvm-event-ingestion-service",
      title: "JVM event ingestion service",
      level: "expert",
      pitch: "Accept batched events with bounded memory and observable latency.",
      skills: [
        "JFR",
        "concurrency"
      ],
      milestones: [
        "Validate batches",
        "Apply queue limits",
        "Publish a load test with a JFR analysis"
      ]
    }
  ],
  books: [
    {
      title: "Effective Java",
      author: "Joshua Bloch",
      kind: "book"
    },
    {
      title: "Java Concurrency in Practice",
      author: "Brian Goetz and colleagues",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Java learning portal",
      url: "https://dev.java/learn/",
      kind: "docs",
      free: true
    },
    {
      title: "Exercism Java track",
      url: "https://exercism.org/tracks/java",
      kind: "practice",
      free: true
    }
  ]
};
