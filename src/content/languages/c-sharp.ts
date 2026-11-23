import type { Language } from '../schema';

export const language: Language = {
  id: "c-sharp",
  name: "C#",
  family: "dotnet",
  year: 2000,
  creators: "Anders Hejlsberg and Microsoft",
  paradigms: [
    "object-oriented",
    "generic",
    "functional"
  ],
  typing: "static, nominal, inferred",
  usedFor: [
    ".NET services",
    "desktop applications",
    "games"
  ],
  tagline: "Combine checked types, composable queries and asynchronous I/O on .NET.",
  hello: {
    lang: "csharp",
    code: "System.Console.WriteLine(\"Hello\");"
  },
  visual: "vm-bytecode",
  stages: [
    {
      level: "foundation",
      title: "Console and types",
      goal: "Build a console program using checked conversions and collections.",
      lessons: [
        {
          id: "run-top-level-statements",
          title: "Run top-level statements",
          summary: "A console project can put executable statements directly in a source file. The compiler supplies the entry point.",
          topics: [
            "dotnet run",
            "Console"
          ],
          snippet: {
            lang: "csharp",
            code: "System.Console.WriteLine(6 * 7);"
          }
        },
        {
          id: "choose-decimal-arithmetic",
          title: "Choose decimal arithmetic",
          summary: "The m suffix selects decimal representation. Use it for decimal amounts with explicit rounding rules.",
          topics: [
            "decimal",
            "numeric suffixes"
          ],
          snippet: {
            lang: "csharp",
            code: "decimal subtotal = 1.25m * 3;"
          }
        },
        {
          id: "parse-with-an-out-value",
          title: "Parse with an out value",
          summary: "TryParse reports success separately from its output. Branch on the Boolean before accepting the parsed value.",
          topics: [
            "TryParse",
            "out var"
          ],
          snippet: {
            lang: "csharp",
            code: "if (int.TryParse(\"12\", out var n)) System.Console.WriteLine(n);"
          }
        },
        {
          id: "iterate-an-array",
          title: "Iterate an array",
          summary: "An array has fixed length. Foreach reads its elements in order without exposing the counter.",
          topics: [
            "foreach",
            "arrays"
          ]
        }
      ],
      checkpoint: "Complete the receipt reconciler project. Verify a fractional-cent case."
    },
    {
      level: "core",
      title: "Domain objects and queries",
      goal: "Expose domain values through predictable .NET interfaces.",
      lessons: [
        {
          id: "describe-an-immutable-value",
          title: "Describe an immutable value",
          summary: "A record supplies value equality over its components. A with expression makes a shallow copy with selected changes.",
          topics: [
            "records",
            "with expressions"
          ],
          snippet: {
            lang: "csharp",
            code: "public record Reading(int Channel, double Volts);"
          }
        },
        {
          id: "filter-with-linq",
          title: "Filter with LINQ",
          summary: "A query can defer traversal until enumeration. Materialize it when callers need a stable snapshot.",
          topics: [
            "IEnumerable",
            "deferred execution"
          ],
          snippet: {
            lang: "csharp",
            code: "using System.Linq;\nvar peaks = new[] { 2, 8, 5 }.Where(n => n > 4).ToArray();"
          }
        },
        {
          id: "handle-nullable-references",
          title: "Handle nullable references",
          summary: "Nullable annotations guide compiler warnings. Check an external value before passing it to a non-null parameter.",
          topics: [
            "nullable context",
            "flow analysis"
          ]
        },
        {
          id: "dispose-an-owned-handle",
          title: "Dispose an owned handle",
          summary: "A using declaration schedules disposal at scope exit. Place it in the scope that owns the resource.",
          topics: [
            "IDisposable",
            "using"
          ]
        }
      ],
      checkpoint: "Complete the linq timetable project. Check empty routes."
    },
    {
      level: "advanced",
      title: "Asynchronous pipelines",
      goal: "Process asynchronous streams with cancellation and deterministic cleanup.",
      lessons: [
        {
          id: "await-an-operation",
          title: "Await an operation",
          summary: "An async method can suspend at an incomplete await. Its returned task carries completion or failure.",
          topics: [
            "Task",
            "async"
          ],
          snippet: {
            lang: "csharp",
            code: "static async System.Threading.Tasks.Task Pause() { await System.Threading.Tasks.Task.Delay(10); }"
          }
        },
        {
          id: "propagate-cancellation",
          title: "Propagate cancellation",
          summary: "Pass the caller's token through dependent operations. Check it inside CPU-bound loops as well as awaited I/O.",
          topics: [
            "CancellationToken",
            "cooperative cancellation"
          ]
        },
        {
          id: "yield-a-sequence",
          title: "Yield a sequence",
          summary: "An iterator preserves local state between requests. Extending the same model to IAsyncEnumerable supports asynchronous producers.",
          topics: [
            "yield return",
            "iterators"
          ],
          snippet: {
            lang: "csharp",
            code: "static System.Collections.Generic.IEnumerable<int> Pins() { yield return 2; yield return 5; }"
          }
        },
        {
          id: "bound-channels",
          title: "Bound channels",
          summary: "A bounded channel coordinates producers and consumers. Choose whether saturation waits or drops data according to delivery requirements.",
          topics: [
            "Channel",
            "backpressure"
          ]
        }
      ],
      checkpoint: "Complete the streaming event join project. Test slow consumers."
    },
    {
      level: "expert",
      title: "Production assemblies",
      goal: "Package a measured .NET library and inspect its runtime costs.",
      lessons: [
        {
          id: "borrow-contiguous-memory",
          title: "Borrow contiguous memory",
          summary: "A span provides a bounded view without copying. Its lifetime rules prevent storing a stack-backed view on the managed heap.",
          topics: [
            "ReadOnlySpan",
            "slicing"
          ],
          snippet: {
            lang: "csharp",
            code: "static int Head(System.ReadOnlySpan<int> xs) => xs.IsEmpty ? 0 : xs[0];"
          }
        },
        {
          id: "inspect-generated-work",
          title: "Inspect generated work",
          summary: "Compare intermediate language with optimized native code. Watch for boxing where a value crosses an object-typed interface.",
          topics: [
            "IL",
            "JIT"
          ]
        },
        {
          id: "measure-gc-pressure",
          title: "Measure GC pressure",
          summary: "Monitor allocation and collection during a representative run. Confirm a proposed change with a controlled benchmark.",
          topics: [
            "dotnet-counters",
            "allocation rate"
          ]
        },
        {
          id: "distribute-a-package",
          title: "Distribute a package",
          summary: "Select target frameworks that fit consumers. Test the packed artifact from an isolated application.",
          topics: [
            "NuGet",
            "target frameworks"
          ]
        }
      ],
      checkpoint: "Complete the background processing host project. Measure throughput and validate shutdown."
    }
  ],
  projects: [
    {
      id: "color-channel-table",
      title: "Color channel table",
      level: "foundation",
      pitch: "Print byte-valued channel samples in decimal and hexadecimal.",
      skills: [
        "arrays",
        "formatting"
      ],
      milestones: [
        "Generate samples",
        "Format columns",
        "Check 255"
      ]
    },
    {
      id: "receipt-reconciler",
      title: "Receipt reconciler",
      level: "foundation",
      pitch: "Reconcile line amounts against a stated total.",
      skills: [
        "decimal",
        "TryParse"
      ],
      milestones: [
        "Parse amounts",
        "Round by policy",
        "Verify a fractional-cent case"
      ]
    },
    {
      id: "record-diff-viewer",
      title: "Record diff viewer",
      level: "core",
      pitch: "Compare immutable inventory snapshots by item ID.",
      skills: [
        "records",
        "equality"
      ],
      milestones: [
        "Read records",
        "Match keys",
        "Display changes"
      ]
    },
    {
      id: "linq-timetable",
      title: "LINQ timetable",
      level: "core",
      pitch: "Summarize departures by route and hour.",
      skills: [
        "grouping",
        "enumeration"
      ],
      milestones: [
        "Parse times",
        "Group trips",
        "Check empty routes"
      ]
    },
    {
      id: "cancelable-directory-reader",
      title: "Cancelable directory reader",
      level: "advanced",
      pitch: "Index independent directories without blocking the caller.",
      skills: [
        "Task",
        "cancellation"
      ],
      milestones: [
        "Start async reads",
        "Propagate a token",
        "Verify cancellation releases handles"
      ]
    },
    {
      id: "streaming-event-join",
      title: "Streaming event join",
      level: "advanced",
      pitch: "Match events from two bounded producers.",
      skills: [
        "channels",
        "async streams"
      ],
      milestones: [
        "Define keys",
        "Expire stale entries",
        "Test slow consumers"
      ]
    },
    {
      id: "binary-telemetry-sdk",
      title: "Binary telemetry SDK",
      level: "expert",
      pitch: "Publish an allocation-conscious decoder with a stable API.",
      skills: [
        "spans",
        "NuGet"
      ],
      milestones: [
        "Specify frames",
        "Test malformed input",
        "Benchmark and consume the package"
      ]
    },
    {
      id: "background-processing-host",
      title: "Background processing host",
      level: "expert",
      pitch: "Deliver durable scheduled jobs with graceful shutdown.",
      skills: [
        "hosted services",
        "persistence"
      ],
      milestones: [
        "Persist job state",
        "Resume after restart",
        "Measure throughput and validate shutdown"
      ]
    }
  ],
  books: [
    {
      title: "C# in Depth",
      author: "Jon Skeet",
      kind: "book"
    },
    {
      title: "CLR via C#",
      author: "Jeffrey Richter",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Microsoft C# documentation",
      url: "https://learn.microsoft.com/en-us/dotnet/csharp/",
      kind: "docs",
      free: true
    },
    {
      title: "Exercism C# track",
      url: "https://exercism.org/tracks/csharp",
      kind: "practice",
      free: true
    }
  ]
};
