import type { Language } from '../schema';

export const language: Language = {
  id: "f-sharp",
  name: "F#",
  family: "dotnet",
  year: 2005,
  creators: "Don Syme and Microsoft Research",
  paradigms: ["functional", "object-oriented"],
  typing: "static, inferred",
  usedFor: ["domain modeling", "data analysis"],
  tagline: "Model business rules with discriminated unions and run them on .NET.",
  hello: {
    lang: "fsharp",
    code: "printfn \"Hello!\""
  },
  visual: "type-checker",
  stages: [
    {
      level: "foundation",
      title: "Scripts in F# Interactive",
      goal: "Evaluate a script and read its inferred signatures.",
      lessons: [
        {
          id: "bind-a-result",
          title: "Bind a result",
          summary: "A let binding gives an expression a name. F# Interactive prints its inferred type.",
          topics: ["let", "FSI"],
          snippet: {
            lang: "fsharp",
            code: "let distance = 3 * 7"
          }
        },
        {
          id: "call-a-curried-function",
          title: "Call a curried function",
          summary: "Spaces separate arguments in a function application. Supplying one argument can specialize a reusable function.",
          topics: ["currying", "application"],
          snippet: {
            lang: "fsharp",
            code: "let multiply a b = a * b\nlet triple = multiply 3"
          }
        },
        {
          id: "format-typed-output",
          title: "Format typed output",
          summary: "printfn checks the format string against its arguments. Use integer and string placeholders for a labeled measurement.",
          topics: ["printfn", "format checking"],
          snippet: {
            lang: "fsharp",
            code: "printfn \"%s %d\" \"meters\" 21"
          }
        },
        {
          id: "construct-an-immutable-list",
          title: "Construct an immutable list",
          summary: "Semicolons separate literal list elements. Cons adds one element to the front while sharing the tail.",
          topics: ["list", "cons"],
          snippet: {
            lang: "fsharp",
            code: "let readings = 2 :: [3; 4]"
          }
        }
      ],
      checkpoint: "Compute a labeled distance from a list of measurements."
    },
    {
      level: "core",
      title: "Model the domain",
      goal: "Write pure transformations whose types express the legal states.",
      lessons: [
        {
          id: "match-union-cases",
          title: "Match union cases",
          summary: "A case can carry a typed payload. Pattern matching extracts it only when that case applies.",
          topics: ["discriminated unions", "match"],
          snippet: {
            lang: "fsharp",
            code: "type Ticket = Day | Rides of int\nlet remaining = function Day -> None | Rides n -> Some n"
          }
        },
        {
          id: "copy-a-record",
          title: "Copy a record",
          summary: "Field names describe related values. A copy expression changes selected fields and retains the others.",
          topics: ["records", "copy and update"],
          snippet: {
            lang: "fsharp",
            code: "type Meter = { Count: int }\nlet tick m = { m with Count = m.Count + 1 }"
          }
        },
        {
          id: "pipe-a-collection",
          title: "Pipe a collection",
          summary: "The pipeline passes a value to the final argument of a function. Partially applied list functions therefore compose naturally.",
          topics: ["List.map", "List.sum", "pipe"],
          snippet: {
            lang: "fsharp",
            code: "[1; 2; 3] |> List.map ((*) 2) |> List.sum"
          }
        },
        {
          id: "track-physical-units",
          title: "Track physical units",
          summary: "Units of measure attach dimensions to numeric types. The compiler checks dimensional arithmetic before erasing the annotations.",
          topics: ["units of measure", "float"],
          snippet: {
            lang: "fsharp",
            code: "[<Measure>] type m\nlet span = 2.5<m>"
          }
        }
      ],
      checkpoint: "Model a reservation and handle every legal transition."
    },
    {
      level: "advanced",
      title: "Compose effects",
      goal: "Keep asynchronous work and validation visible in service code.",
      lessons: [
        {
          id: "chain-results",
          title: "Chain results",
          summary: "Result.bind continues only on Ok. Reuse a validation function without nesting another match at every step.",
          topics: ["Result.bind", "validation"],
          snippet: {
            lang: "fsharp",
            code: "let positive n = if n > 0 then Ok n else Error \"too small\"\nlet checkedCount = Ok 4 |> Result.bind positive"
          }
        },
        {
          id: "await-tasks",
          title: "Await tasks",
          summary: "A task expression can bind the result of a .NET task. Forward cancellation to the underlying operation at the boundary.",
          topics: ["task expressions", "let!", "CancellationToken"]
        },
        {
          id: "recognize-input-shapes",
          title: "Recognize input shapes",
          summary: "An active pattern gives a domain name to a matching rule. Partial patterns return None when the rule does not apply.",
          topics: ["active patterns", "partial patterns"]
        },
        {
          id: "handle-net-collections",
          title: "Handle .NET collections",
          summary: "A seq is enumerated on demand and may repeat work on a second traversal. Materialize a snapshot when clients need stable repeated reads.",
          topics: ["seq", "IEnumerable", "Seq.toArray"]
        }
      ],
      checkpoint: "Implement an asynchronous reader whose validation errors survive a round trip."
    },
    {
      level: "expert",
      title: "Ship an F# library",
      goal: "Deliver a predictable API to F# and other .NET callers.",
      lessons: [
        {
          id: "order-modules-deliberately",
          title: "Order modules deliberately",
          summary: "Files are compiled in project order. Use signatures to expose a stable API separately from implementation details.",
          topics: ["fsproj", "fsi", "modules"]
        },
        {
          id: "measure-allocation",
          title: "Measure allocation",
          summary: "Value types and reference types have different copying and allocation costs. Benchmark a struct record using representative data sizes.",
          topics: ["struct records", "boxing", "BenchmarkDotNet"]
        },
        {
          id: "serialize-state-changes",
          title: "Serialize state changes",
          summary: "A MailboxProcessor consumes messages serially. Model replies and termination explicitly so a caller can finish during shutdown.",
          topics: ["MailboxProcessor", "AsyncReplyChannel"]
        },
        {
          id: "expose-a-clr-boundary",
          title: "Expose a CLR boundary",
          summary: "Curried functions and unions suit F# callers. Design a small object-facing facade for .NET tools that consume methods and tasks.",
          topics: ["CLI metadata", "NuGet", "interop"]
        }
      ],
      checkpoint: "Package a parser and exercise it from separate F# and C# clients."
    }
  ],
  projects: [
    {
      id: "measure-converter",
      title: "Measure converter",
      level: "foundation",
      pitch: "Convert a set of typed distances.",
      skills: ["units of measure", "FSI"],
      milestones: ["Define two units", "Check the conversion factor"]
    },
    {
      id: "parcel-labels",
      title: "Parcel labels",
      level: "foundation",
      pitch: "Format labels by parcel category.",
      skills: ["unions", "printfn"],
      milestones: ["Declare a union", "Render every case"]
    },
    {
      id: "rail-reservation-rules",
      title: "Rail reservation rules",
      level: "core",
      pitch: "Apply booking transitions with typed rejection reasons.",
      skills: ["Result", "records"],
      milestones: ["Model the states", "Test a cancelled booking"]
    },
    {
      id: "trail-elevation-summary",
      title: "Trail elevation summary",
      level: "core",
      pitch: "Aggregate a lazy stream of route points.",
      skills: ["Seq", "pipelines"],
      milestones: ["Parse a fixture", "Calculate cumulative ascent"]
    },
    {
      id: "statement-importer",
      title: "Statement importer",
      level: "advanced",
      pitch: "Recognize distinct bank line formats.",
      skills: ["active patterns", "Result"],
      milestones: ["Write active patterns", "Retain rejected lines"]
    },
    {
      id: "station-mailbox",
      title: "Station mailbox",
      level: "advanced",
      pitch: "Coordinate ticket stock across asynchronous requests.",
      skills: ["MailboxProcessor", "async"],
      milestones: ["Implement request and reply", "Test concurrent bookings"]
    },
    {
      id: "dimensional-simulation-library",
      title: "Dimensional simulation library",
      level: "expert",
      pitch: "Expose a unit-checked model of a pump network.",
      skills: ["units of measure", "NuGet", "interop"],
      milestones: ["Encode physical units", "Compare with hand-worked cases", "Package an interoperable .NET API"]
    },
    {
      id: "replayable-order-processor",
      title: "Replayable order processor",
      level: "expert",
      pitch: "Persist typed events and rebuild order state after a crash.",
      skills: ["unions", "tasks", "profiling"],
      milestones: ["Model transitions", "Add cancellation and durable replay", "Publish load and recovery measurements"]
    }
  ],
  books: [
    {
      title: "Domain Modeling Made Functional",
      author: "Scott Wlaschin",
      kind: "book"
    },
    {
      title: "Expert F# 4.0",
      author: "Don Syme, Adam Granicz and Antonio Cisternino",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Microsoft F# documentation",
      kind: "docs",
      url: "https://learn.microsoft.com/en-us/dotnet/fsharp/",
      free: true
    },
    {
      title: "Exercism F# track",
      kind: "practice",
      url: "https://exercism.org/tracks/fsharp",
      free: true
    }
  ]
};
