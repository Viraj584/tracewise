import type { Language } from '../schema';

export const language: Language = {
  id: "go",
  name: "Go",
  family: "systems",
  year: 2009,
  creators: "Robert Griesemer, Rob Pike and Ken Thompson",
  paradigms: [
    "procedural",
    "concurrent"
  ],
  typing: "static, inferred",
  usedFor: [
    "network services",
    "command-line tools",
    "infrastructure"
  ],
  tagline: "Coordinate small concurrent tasks through explicit interfaces and channels.",
  hello: {
    lang: "go",
    code: "package main\nimport \"fmt\"\nfunc main() { fmt.Println(\"Hello\") }"
  },
  visual: "concurrency-threads",
  stages: [
    {
      level: "foundation",
      title: "A single package",
      goal: "Run a main package and manipulate simple Go values.",
      lessons: [
        {
          id: "start-at-main",
          title: "Start at main",
          summary: "An executable starts in the main function of package main. Imports give that file access to another package's exported names.",
          topics: [
            "package main",
            "go run"
          ],
          snippet: {
            lang: "go",
            code: "package main\nimport \"fmt\"\nfunc main() { fmt.Println(42) }"
          }
        },
        {
          id: "use-zero-values",
          title: "Use zero values",
          summary: "Declarations without initializers receive a type-specific zero value. A local accumulator can start there.",
          topics: [
            "var",
            "initialization"
          ],
          snippet: {
            lang: "go",
            code: "var total int"
          }
        },
        {
          id: "grow-a-slice",
          title: "Grow a slice",
          summary: "A slice describes a window on an array. Assign the result of append because growth may replace the backing array.",
          topics: [
            "append",
            "capacity"
          ],
          snippet: {
            lang: "go",
            code: "xs := []int{2, 3}\nxs = append(xs, 5)"
          }
        },
        {
          id: "range-over-text",
          title: "Range over text",
          summary: "Ranging over a string decodes Unicode code points. The index is a byte offset and may skip numbers.",
          topics: [
            "rune",
            "UTF-8 offsets"
          ]
        }
      ],
      checkpoint: "Print the largest value in a slice and define the empty case."
    },
    {
      level: "core",
      title: "Package contracts",
      goal: "Build a package whose callers can inspect errors and depend on behavior.",
      lessons: [
        {
          id: "return-an-error",
          title: "Return an error",
          summary: "Go functions often return a value and an error. Check the error before using the parsed result.",
          topics: [
            "multiple results",
            "strconv"
          ],
          snippet: {
            lang: "go",
            code: "import \"strconv\"\nfunc port(s string) (uint64, error) { return strconv.ParseUint(s, 10, 16) }"
          }
        },
        {
          id: "attach-a-method",
          title: "Attach a method",
          summary: "A method can update its receiver through a pointer. Use a named type to give related operations a home.",
          topics: [
            "pointer receivers",
            "method sets"
          ],
          snippet: {
            lang: "go",
            code: "type Counter int\nfunc (c *Counter) Step() { (*c)++ }"
          }
        },
        {
          id: "accept-an-interface",
          title: "Accept an interface",
          summary: "A consumer can require only the methods it calls. A strings.Reader and an open file both implement io.Reader.",
          topics: [
            "io.Reader",
            "implicit satisfaction"
          ]
        },
        {
          id: "defer-cleanup",
          title: "Defer cleanup",
          summary: "A deferred call runs as its surrounding function returns. Place cleanup after successful acquisition and consider close errors on writes.",
          topics: [
            "defer",
            "ownership"
          ]
        }
      ],
      checkpoint: "Test a record reader with both a string reader and a temporary file."
    },
    {
      level: "advanced",
      title: "Concurrent lifecycles",
      goal: "Bound work and give each goroutine a defined exit.",
      lessons: [
        {
          id: "hand-off-a-value",
          title: "Hand off a value",
          summary: "A channel synchronizes a send with a receive. An unbuffered send waits for its partner.",
          topics: [
            "goroutines",
            "channels"
          ],
          snippet: {
            lang: "go",
            code: "ch := make(chan int)\ngo func() { ch <- 7 }()\nvalue := <-ch\n_ = value"
          }
        },
        {
          id: "select-cancellation",
          title: "Select cancellation",
          summary: "A closed Done channel makes a cancellation case ready. Include it in potentially blocking sends and receives.",
          topics: [
            "context",
            "select"
          ]
        },
        {
          id: "collect-worker-exits",
          title: "Collect worker exits",
          summary: "Count workers before starting them. A coordinator can close the result channel after every sender finishes.",
          topics: [
            "sync.WaitGroup",
            "close"
          ]
        },
        {
          id: "guard-shared-counters",
          title: "Guard shared counters",
          summary: "Protect all accesses to shared mutable state with the same lock. Exercise concurrent paths with the race detector.",
          topics: [
            "sync.Mutex",
            "race detector"
          ]
        }
      ],
      checkpoint: "Build a fan-out worker group that exits after input closes or the caller cancels."
    },
    {
      level: "expert",
      title: "Operate a Go service",
      goal: "Trace resource use and shut down an HTTP service cleanly.",
      lessons: [
        {
          id: "trace-allocations",
          title: "Trace allocations",
          summary: "Compiler escape diagnostics explain some heap placement decisions. Confirm that a suspected allocation matters in a representative profile.",
          topics: [
            "escape analysis",
            "heap profiles"
          ]
        },
        {
          id: "benchmark-a-package",
          title: "Benchmark a package",
          summary: "Keep setup outside the measured work when appropriate. Report allocations alongside time to distinguish changes in memory traffic.",
          topics: [
            "testing.B",
            "benchmem"
          ]
        },
        {
          id: "compose-http-handlers",
          title: "Compose HTTP handlers",
          summary: "Handlers compose through a small interface. Place timing and request IDs around an independently testable handler.",
          topics: [
            "http.Handler",
            "middleware"
          ],
          snippet: {
            lang: "go",
            code: "import \"net/http\"\nfunc ready(w http.ResponseWriter, r *http.Request) { w.WriteHeader(http.StatusNoContent) }"
          }
        },
        {
          id: "version-module-apis",
          title: "Version module APIs",
          summary: "A module path names a versioned dependency boundary. Keep implementation packages under internal and test imports from a consumer module.",
          topics: [
            "go.mod",
            "internal packages"
          ],
          snippet: {
            lang: "go",
            code: "type Closer interface { Close() error }"
          }
        }
      ],
      checkpoint: "Measure a load test and verify active handlers finish within a shutdown deadline."
    }
  ],
  projects: [
    {
      id: "rune-position-atlas",
      title: "Rune position atlas",
      level: "foundation",
      pitch: "Show byte offsets and code points in multilingual text.",
      skills: [
        "range",
        "UTF-8"
      ],
      milestones: [
        "Collect offsets",
        "Format code points",
        "Compare combining marks"
      ]
    },
    {
      id: "duration-ledger",
      title: "Duration ledger",
      level: "foundation",
      pitch: "Total human-readable time entries.",
      skills: [
        "time.Duration",
        "parsing"
      ],
      milestones: [
        "Parse durations",
        "Sum by label",
        "Flag malformed entries"
      ]
    },
    {
      id: "streaming-csv-grouper",
      title: "Streaming CSV grouper",
      level: "core",
      pitch: "Summarize large CSV files one record at a time.",
      skills: [
        "encoding/csv",
        "io.Reader"
      ],
      milestones: [
        "Validate columns",
        "Accumulate groups",
        "Test quoted newlines"
      ]
    },
    {
      id: "archive-manifest",
      title: "Archive manifest",
      level: "core",
      pitch: "Describe tar entries without extracting them.",
      skills: [
        "archive/tar",
        "interfaces"
      ],
      milestones: [
        "Read headers",
        "Summarize sizes",
        "Check truncated archives"
      ]
    },
    {
      id: "parallel-thumbnailer",
      title: "Parallel thumbnailer",
      level: "advanced",
      pitch: "Resize a directory of images within a fixed worker budget.",
      skills: [
        "channels",
        "image"
      ],
      milestones: [
        "Decode inputs",
        "Schedule workers",
        "Propagate cancellation"
      ]
    },
    {
      id: "context-aware-cache",
      title: "Context-aware cache",
      level: "advanced",
      pitch: "Share expiring entries across request handlers.",
      skills: [
        "mutex",
        "time"
      ],
      milestones: [
        "Define expiry",
        "Synchronize reads",
        "Race-test eviction"
      ]
    },
    {
      id: "durable-work-broker",
      title: "Durable work broker",
      level: "expert",
      pitch: "Serve queued jobs with acknowledgments and restart recovery.",
      skills: [
        "goroutines",
        "persistence"
      ],
      milestones: [
        "Persist deliveries",
        "Recover unacknowledged work",
        "Load-test bounded queues"
      ]
    },
    {
      id: "service-latency-recorder",
      title: "Service latency recorder",
      level: "expert",
      pitch: "Ship a metrics collector that reports request latency distributions.",
      skills: [
        "net/http",
        "profiling"
      ],
      milestones: [
        "Ingest timed events",
        "Bound histogram storage",
        "Document profiles and graceful shutdown"
      ]
    }
  ],
  books: [
    {
      title: "The Go Programming Language",
      author: "Alan A. A. Donovan and Brian W. Kernighan",
      kind: "book"
    },
    {
      title: "Learning Go",
      author: "Jon Bodner",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Go documentation",
      url: "https://go.dev/doc/",
      kind: "docs",
      free: true
    },
    {
      title: "A Tour of Go",
      url: "https://go.dev/tour/",
      kind: "course",
      free: true
    }
  ]
};
