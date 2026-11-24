import type { Language } from '../schema'

export const language: Language = {
  id: 'f-sharp',
  name: 'F#',
  family: 'dotnet',
  year: 2005,
  creators: 'Don Syme and Microsoft Research',
  paradigms: ['functional', 'object-oriented', 'concurrent', 'type-safe domain modeling'],
  typing: 'static, strong, Hindley-Milner inferred (with units of measure)',
  usedFor: ['complex business domain modeling', 'financial and quantitative analytics', 'high-throughput .NET web services (Giraffe/ASP.NET)', 'full-stack TypeScript/JS apps via Fable'],
  tagline: 'Model business rules and physical dimensions with algebraic types backed by the speed and ecosystem of .NET.',
  hello: {
    lang: 'fsharp',
    code: 'printfn "Hello from F#"',
  },
  visual: 'type-checker',
  related: ['ocaml', 'c-sharp', 'haskell', 'scala', 'rust'],
  stages: [
    {
      level: 'foundation',
      title: 'FSI scripts, Hindley-Milner pipes, algebraic types, and units of measure',
      goal: 'Prototype interactively in dotnet fsi, model data with records and discriminated unions, handle absence without nulls, and enforce dimensional units.',
      lessons: [
        {
          id: 'dotnet-fsi-immutability-and-layout',
          title: 'dotnet fsi scripts, indentation layout, immutability, and printfn',
          summary:
            'Explore ideas instantly in F# Interactive (dotnet fsi) using .fsx scripts that can even pull NuGet packages inline via #r "nuget: ...". Bindings default to immutable (let x = 42, requiring explicit let mutable only when local mutation is warranted), and clean whitespace indentation replaces braces and semicolons. Format output with type-checked printfn ("%s: %d") or interpolated strings ($"Total: {x}")—mismatched format specifiers are caught at compile time, never at runtime.',
          topics: ['dotnet fsi and .fsx scripts (#r "nuget: ...")', 'significant indentation rules', 'immutable let vs explicit let mutable', 'compile-time checked printfn (%s, %d, %A)', 'string interpolation ($"...")'],
          snippet: {
            lang: 'fsharp',
            code: 'let distanceMeters = 420\nlet seconds = 60\nlet speed = float distanceMeters / float seconds\nprintfn "Average speed: %.2f m/s" speed',
            caption: 'F# enforces explicit float conversions and type-checks every printfn placeholder at compile time.',
          },
          practice:
            'Create an .fsx script in dotnet fsi with three unit-conversion helpers, intentionally mismatch a printfn specifier (%d with a string) to observe the compile-time error, and fix it.',
        },
        {
          id: 'hindley-milner-currying-and-pipelines',
          title: 'Hindley-Milner inference, currying, pipelines (|>), and composition (>>)',
          summary:
            'F# infers complete generic signatures automatically from usage, keeping code concise without sacrificing static soundness. Space-separated functions are curried by default so supplying early arguments builds specialized helpers effortlessly, while the forward pipe operator (|>) passes a value into the FINAL parameter of the next function—matching every F# collection API (List.map, Seq.filter). Note the contrast with .NET BCL methods like String.Split(sep), which take tupled arguments rather than curried parameters.',
          topics: ['Hindley-Milner type inference', 'curried F# functions vs tupled .NET methods', 'forward pipe operator (|>) last-arg flow', 'function composition (>>) pipelines', 'operator sections ((*) 2)'],
          snippet: {
            lang: 'fsharp',
            code: 'let clamp lo hi x = max lo (min hi x)\n\nlet normalized =\n    [ -5; 12; 140; 42 ]\n    |> List.map (clamp 0 100)\n    |> List.sum',
            caption: 'Placing the primary data parameter last lets clamp plug directly into |> and List.map.',
          },
          practice:
            'Write a four-stage |> text-cleaning pipeline using curried helper functions and >> composition, verifying the inferred signature of each helper in dotnet fsi.',
        },
        {
          id: 'records-and-discriminated-unions',
          title: 'Immutable records, structural equality, and discriminated unions',
          summary:
            'Records group named fields with automatic structural equality, structural comparison, and concise copy-and-update syntax ({ meter with Count = meter.Count + 1 }). Discriminated Unions (DUs) define closed sum types where each case carries its own typed payload—from multi-case domain states down to single-case wrapper DUs (type OrderId = OrderId of Guid) that prevent mixing IDs by accident. Exhaustive match expressions warn immediately whenever a new union case goes unhandled.',
          topics: ['immutable records and { r with ... } copy-update', 'automatic structural equality & comparison', 'discriminated unions (multi-case and single-case)', 'exhaustive match, function, and when guards', 'eliminating primitive obsession with wrapper DUs'],
          snippet: {
            lang: 'fsharp',
            code: 'type Parcel =\n    | Letter of grams: int\n    | Box of grams: int * fragile: bool\n\nlet shippingCents = function\n    | Letter g -> 100 + g * 2\n    | Box (g, true) -> 800 + g * 5\n    | Box (g, false) -> 500 + g * 3',
            caption: 'Named union fields make pattern matches self-documenting and compile-time exhaustive.',
          },
          practice:
            'Model a payment method union (Cash, Card with last4/expiry, Invoice with PO number) and an order summary record, writing an exhaustive match formatter with zero wildcard _ arms.',
        },
        {
          id: 'option-result-and-null-boundary',
          title: 'Option, ValueOption, Result, and neutralizing .NET nulls',
          summary:
            'Native F# records and unions cannot be null, replacing NullReferenceException with explicit Option<\'T> (Some | None) or stack-allocated ValueOption<\'T> (ValueSome | ValueNone) for absence and Result<\'T, \'E> (Ok | Error) for typed errors. Whenever calling external C#/.NET APIs that may return null or Nullable<T>, wrap them immediately at the boundary using Option.ofObj or Option.ofNullable so nulls never leak into your F# domain core.',
          topics: ['Option<\'T> (Some/None) and Option module helpers', 'ValueOption<\'T> zero-allocation stack optionals', 'Result<\'T, \'E> (Ok/Error) and Result.bind/map', 'Option.ofObj and Option.ofNullable .NET boundary', 'Option.defaultValue and Option.defaultWith'],
          snippet: {
            lang: 'fsharp',
            code: 'let envVar name =\n    System.Environment.GetEnvironmentVariable(name)\n    |> Option.ofObj\n    |> Option.filter (fun s -> not (System.String.IsNullOrWhiteSpace s))\n    |> Option.defaultValue "8080"',
            caption: 'Option.ofObj converts a potentially null .NET string cleanly into a safe Option pipeline.',
          },
          practice:
            'Write a safe parser wrapping System.Int32.TryParse and Environment.GetEnvironmentVariable into Result<int, string> with Option.ofObj, testing missing, blank, and malformed values.',
        },
        {
          id: 'lists-arrays-seqs-and-maps',
          title: 'Choosing among list, array, seq, Map, and Set',
          summary:
            'F# provides four core sequence types with distinct performance profiles: immutable linked list ([ 1; 2; 3 ]) for O(1) cons/pattern matching, mutable contiguous .NET array ([| 1; 2; 3 |]) for cache-friendly O(1) indexing and numeric speed, lazy seq<\'T> (IEnumerable<\'T>) for streaming large or infinite data, and immutable Map/Set trees for persistent lookup. Watch a classic seq trap: enumerating an uncached seq twice re-runs every computation and I/O call—materialize with Seq.toArray or Seq.cache when reading multiple times.',
          topics: ['immutable list [ 1; 2 ] vs contiguous array [| 1; 2 |]', 'lazy seq<\'T> (IEnumerable<\'T>) re-evaluation trap', 'Seq.cache vs Seq.toArray materialization', 'immutable Map and Set persistent collections', 'list/array/seq comprehension expressions'],
          snippet: {
            lang: 'fsharp',
            code: 'let evens = seq { for n in 1..10 do if n % 2 = 0 then yield n * n }\nlet snapshot = evens |> Seq.toArray // materialized once\nlet total = snapshot |> Array.sum',
            caption: 'Materializing a lazy seq once into an array prevents redundant recomputation on repeated passes.',
          },
          practice:
            'Create a seq that prints a trace message per element, observe it firing twice when passed to Seq.length and Seq.sum, and fix it with Seq.toArray.',
        },
        {
          id: 'units-of-measure-compile-time',
          title: 'Zero-cost compile-time dimensional analysis with Units of Measure',
          summary:
            'Unique among mainstream languages, F# tracks physical and financial dimensions directly in the type system via [<Measure>] type m and [<Measure>] type s—refusing to compile code that adds meters to feet or divides distance by mass while deriving compound units like float<m/s^2> automatically. Units of measure are completely erased during IL compilation, delivering 100% static dimensional safety with literally zero runtime memory or CPU cost.',
          topics: ['[<Measure>] unit declarations (m, s, kg, USD)', 'derived compound units (float<m/s^2>)', 'generic unit-polymorphic functions (float<\'u>)', 'explicit conversion factors (1000.0<m/km>)', 'zero runtime cost via compile-time IL erasure'],
          snippet: {
            lang: 'fsharp',
            code: '[<Measure>] type m\n[<Measure>] type s\n\nlet speed (dist: float<m>) (time: float<s>) : float<m/s> = dist / time\nlet v = speed 150.0<m> 12.0<s> // 12.5<m/s>\n// speed 150.0<s> 12.0<m>       // compile-time type error!',
            caption: 'Unit mismatches fail immediately in the compiler and disappear completely from emitted .NET IL.',
          },
          practice:
            'Define m, km, s, and h measures plus explicit conversion helpers, then write a kinematics calculator verifying that mixing meters and seconds fails compilation.',
        },
      ],
      checkpoint:
        'Build an F# script or console project implementing a unit-checked physics and parcel-shipping calculator using [<Measure>] types, discriminated unions, Option.ofObj, and exhaustive matching.',
    },
    {
      level: 'core',
      title: '.fsproj architecture, domain modeling, active patterns, .NET interop, and testing',
      goal: 'Structure multi-file .fsproj solutions with strict compile ordering, invalid-state-proof domain types, active patterns, IDisposable safety, and Expecto/FsCheck tests.',
      lessons: [
        {
          id: 'fsproj-linear-ordering-and-fsi',
          title: 'Linear .fsproj compilation order, modules, and .fsi signature files',
          summary:
            'Unlike C# or Java, F# compiles files strictly in the top-to-bottom order listed in your .fsproj (and declarations top-to-bottom inside each file), making accidental circular dependencies impossible and turning your .fsproj into a clean architecture map from foundational types down to entry points. Pair key library modules with .fsi signature files to hide implementation helpers, enforce abstract types, and accelerate compiler type checking across large solutions.',
          topics: ['top-to-bottom .fsproj <Compile Include="..." /> order', 'namespace vs module and [<RequireQualifiedAccess>]', '.fsi signature files for encapsulation & build speed', 'avoiding accidental circular dependencies', 'dotnet build, dotnet test, and Fantomas formatting'],
          practice:
            'Scaffold a multi-file solution (dotnet new sln + classlib + console + tests) with Domain.fs, Rules.fs, and Program.fs in linear order, adding a Domain.fsi signature hiding a private constructor.',
        },
        {
          id: 'domain-modeling-made-functional',
          title: 'Making illegal states unrepresentable and Railway-Oriented design',
          summary:
            'Instead of storing loose nullable fields and booleans (IsPaid, CancelledAt, TrackingNumber) that permit impossible combinations, encode each business lifecycle stage as its own distinct DU case carrying ONLY the data valid in that state (UnpaidOrder | PaidOrder of Receipt | ShippedOrder of TrackingId). Chain domain validation and workflow transitions via Result.bind (Railway-Oriented Programming) so errors short-circuit cleanly with rich typed error DUs instead of unstructured exception strings.',
          topics: ['encoding legal state transitions in DUs', 'private constructors + smart create -> Result functions', 'Railway-Oriented Programming (Result.bind/mapError)', 'separating pure domain transitions from I/O edges', 'applicative validation collecting all errors'],
          snippet: {
            lang: 'fsharp',
            code: 'type Email = private Email of string\nmodule Email =\n    let create (s: string) =\n        if not (System.String.IsNullOrWhiteSpace s) && s.Contains("@") then Ok (Email s)\n        else Error "Invalid email"\n    let value (Email s) = s',
            caption: 'A private union constructor guarantees every Email value in memory passed Email.create.',
          },
          practice:
            'Model a rail-ticket reservation workflow (Draft -> Reserved -> Paid -> Cancelled) where cancelling an already-used ticket or paying twice is structurally impossible in the types.',
        },
        {
          id: 'active-patterns-composable-matching',
          title: 'Active patterns: total, partial, and parameterized match recognizers',
          summary:
            'Active patterns let you define custom named partitions over any input—strings, .NET objects, regexes, or numeric ranges—and match on them as if they were built-in union constructors! Total patterns (|Even|Odd|) classify every value, partial patterns (|ParseInt|_|) return Some/None for fallible parsing right inside match arms, and parameterized patterns (|Regex|_|) pass configuration arguments cleanly into reusable matching logic.',
          topics: ['total active patterns (|Positive|Zero|Negative|)', 'partial active patterns (|Int|_|) returning option', 'parameterized patterns (|Prefix|_|) prefix s', 'combining partial patterns with & (AND matching)', 'keeping parsing logic clean and declarative'],
          snippet: {
            lang: 'fsharp',
            code: 'let (|Int|_|) (s: string) =\n    match System.Int32.TryParse(s) with\n    | true, n -> Some n\n    | _ -> None\n\nlet classify = function\n    | Int n when n > 0 -> $"positive {n}"\n    | Int n -> $"non-positive {n}"\n    | raw -> $"text: {raw}"',
            caption: 'Partial active patterns turn .NET TryParse out-parameters into crisp pattern-matching syntax.',
          },
          practice:
            'Write three partial active patterns (|IsoDate|_|, |Currency|_|, |Prefix|_|) to classify mixed bank-statement CSV lines into a typed Transaction union.',
        },
        {
          id: 'recursion-tail-calls-and-folds',
          title: 'Tail recursion, .NET tail. IL instruction, and collection pipelines',
          summary:
            'F# emits the .NET CLR tail. prefix on direct tail calls, enabling infinite loops and deep recursive traversals over lists or trees in constant stack space—remembering to keep accumulators strict and reverse once with List.rev instead of O(n^2) list concatenation (@). Reach first for standard combinators (List.choose, List.fold, List.groupBy, Array.chunkBySize) because they communicate intent immediately and handle accumulator plumbing for you.',
          topics: ['let rec and accumulator tail-call optimization', 'CLR tail. instruction vs non-tail stack overflow', 'avoiding O(n^2) @ list append in loops', 'List.choose, fold, scan, pairwise, windowed', 'recursion over custom recursive tree DUs'],
          snippet: {
            lang: 'fsharp',
            code: 'let cumulativeAscent (elevations: float list) =\n    elevations\n    |> List.pairwise\n    |> List.sumBy (fun (a, b) -> max 0.0 (b - a))',
            caption: 'List.pairwise eliminates off-by-one indexing bugs when computing adjacent elevation deltas.',
          },
          practice:
            'Write both a tail-recursive run-length encoder verified on a 500,000-item list and a recursive expression-tree evaluator with constant folding.',
        },
        {
          id: 'dotnet-interop-use-and-exceptions',
          title: '.NET BCL interop, deterministic use cleanup, and object expressions',
          summary:
            'Every .NET library (System.IO, System.Net.Http, System.Text.Json, System.Security.Cryptography) works natively from F# with zero FFI glue. Bind IDisposable resources like FileStream or SqlConnection with use (never plain let!) so Dispose() runs deterministically at scope exit even on exceptions, implement .NET interfaces inline without boilerplate wrapper classes via object expressions ({ new IDisposable with ... }), and reserve try ... with for unexpected infrastructure exceptions converted at boundaries into Result.',
          topics: ['use / use! deterministic IDisposable cleanup', 'object expressions ({ new IInterface with ... })', 'calling .NET static/instance methods & out-params', 'try ... with / try ... finally exception handling', 'System.Text.Json and File.ReadLines streaming'],
          snippet: {
            lang: 'fsharp',
            code: 'open System.IO\n\nlet readFirstLine (path: string) =\n    use reader = new StreamReader(path)\n    reader.ReadLine() |> Option.ofObj',
            caption: 'use guarantees StreamReader.Dispose() executes automatically when readFirstLine returns or throws.',
          },
          practice:
            'Stream a large CSV file with File.ReadLines and a use-guarded StreamWriter writing filtered lines, verifying handle disposal when an intentional exception occurs mid-stream.',
        },
        {
          id: 'testing-expecto-and-fscheck',
          title: 'Testing with Expecto, xUnit, and FsCheck property-based testing',
          summary:
            'Because F# domain code is predominantly pure functions over immutable DUs and records, testing requires minimal mocking. Expecto models tests as first-class F# values organized in lists (runnable as a fast console app with parallel execution), while FsCheck automatically generates random records, lists, and discriminated unions to test algebraic laws—shrinking failing counterexamples to minimal inputs in milliseconds.',
          topics: ['Expecto testList / testCase / Expect.equal', 'xUnit [<Fact>] and [<Theory>] integration', 'FsCheck Prop.forAll and automatic DU generators', 'testing round-trip and state-machine invariants', 'dotnet test CI integration and Fantomas checks'],
          snippet: {
            lang: 'fsharp',
            code: '// With FsCheck:\n// let prop_reverseTwice (xs: int list) =\n//     List.rev (List.rev xs) = xs\n// Check.QuickThrowOnFailure prop_reverseTwice',
            caption: 'FsCheck inspects F# types via reflection to synthesize realistic nested DUs and shrink failures.',
          },
          practice:
            'Add a test project using Expecto (or xUnit) + FsCheck verifying round-trip serialization and state-transition invariants on your domain model.',
        },
      ],
      checkpoint:
        'Build a multi-file .fsproj solution featuring an .fsi-encapsulated domain workflow, partial active patterns for messy file parsing, use-guarded streaming I/O, and passing Expecto/xUnit + FsCheck property suites.',
    },
    {
      level: 'advanced',
      title: 'Computation expressions, task vs async, MailboxProcessor, Type Providers, and Giraffe/Fable',
      goal: 'Compose custom computation expressions, choose task vs async correctly, build lock-free MailboxProcessor actors, and ship functional web services.',
      lessons: [
        {
          id: 'computation-expressions-and-builders',
          title: 'Computation expressions (let!, return!, and!) and custom builders',
          summary:
            'F# unifies async workflows, .NET tasks, lazy sequences, and Result/Option pipelines under one extensible syntax: Computation Expressions (builder { let! x = ...; return f x }). Under the hood, let! desugars to builder.Bind, return to builder.Return, and applicative and! to builder.MergeSources (allowing parallel validation or concurrent fetches without sequential dependency!). Writing your own 15-line ResultBuilder—or importing FsToolkit.ErrorHandling—flattens deep error handling completely.',
          topics: ['let!, do!, return, return!, yield, yield!', 'custom Computation Expression builder classes', 'applicative let! ... and! (MergeSources)', 'FsToolkit.ErrorHandling result { } and taskResult { }', 'zero-overhead inline builders (ResumableCode)'],
          snippet: {
            lang: 'fsharp',
            code: 'type ResultBuilder() =\n    member _.Bind(x, f) = Result.bind f x\n    member _.Return(x) = Ok x\n    member _.ReturnFrom(x) = x\n\nlet result = ResultBuilder()\nlet addPos a b = result { let! x = a; let! y = b; return x + y }',
            caption: 'In 5 lines, a custom builder gives Result clean imperative-looking early returns on Error.',
          },
          practice:
            'Extend ResultBuilder with Zero, Combine, Delay, and TryFinally—or build an OptionBuilder supporting and! MergeSources—and test nested early-error short-circuiting.',
        },
        {
          id: 'task-vs-async-and-cancellation',
          title: 'task { } vs async { }: hot vs cold execution and cancellation',
          summary:
            'F# supports two async models—understanding their difference prevents subtle production bugs. Native async { } is COLD (nothing runs until explicitly started with Async.Start / Async.RunSynchronously) and threads CancellationToken implicitly across every let!, whereas F# 6+ task { } compiles directly to hot, zero-overhead .NET Task<\'T> state machines matching C# async/await performance and interop—requiring you to forward CancellationToken explicitly to I/O calls! Prefer task { } at ASP.NET/.NET library boundaries and never block thread-pool threads with .Result or .Wait().',
          topics: ['cold Async<\'T> vs hot .NET Task<\'T>', 'explicit CancellationToken forwarding in task { }', 'Async.Parallel maxDegreeOfParallelism vs Task.WhenAll', 'resumable state machines in F# 6+ task { }', 'avoiding thread-pool starvation from .Result/.Wait()'],
          snippet: {
            lang: 'fsharp',
            code: 'open System.Threading\nopen System.Threading.Tasks\n\nlet fetchAll (ct: CancellationToken) (work: (CancellationToken -> Task<int>) list) =\n    task {\n        let! results = work |> List.map (fun f -> f ct) |> Task.WhenAll\n        return Array.sum results\n    }',
            caption: 'task { } interoperates directly with .NET Task.WhenAll with zero wrapper allocation.',
          },
          practice:
            'Write a bounded concurrent HTTP or file-hash batcher comparing Async.Parallel(maxDegreeOfParallelism = 4) against SemaphoreSlim + task { } with proper CancellationToken cancellation.',
        },
        {
          id: 'mailboxprocessor-actor-concurrency',
          title: 'Lock-free state serialization with MailboxProcessor actors',
          summary:
            'When concurrent callers must coordinate mutable state (ticket inventory, rate limiters, batch flushes) without messy lock/Monitor deadlocks, encapsulate the state inside an F# MailboxProcessor<\'Msg> actor. Callers post typed DU messages via Post (fire-and-forget) or PostAndAsyncReply (carrying an AsyncReplyChannel<\'R>), while the agent\'s tail-recursive async loop processes one message at a time. Always attach an Error event handler and an explicit Shutdown message so failures never die silently and replies finish cleanly during exit.',
          topics: ['MailboxProcessor.Start tail-recursive receive loop', 'typed DU message protocols', 'Post vs PostAndAsyncReply (AsyncReplyChannel)', 'handling exceptions via agent.Error and try/with', 'graceful drain and bounded queue awareness'],
          snippet: {
            lang: 'fsharp',
            code: 'type Msg = Inc of int | Get of AsyncReplyChannel<int>\n\nlet counter = MailboxProcessor.Start(fun inbox ->\n    let rec loop total = async {\n        match! inbox.Receive() with\n        | Inc n -> return! loop (total + n)\n        | Get ch -> ch.Reply total; return! loop total\n    }\n    loop 0)',
            caption: 'Tail-recursive return! loop passes updated immutable state cleanly across messages without locks.',
          },
          practice:
            'Build a ticket-stock MailboxProcessor supporting Reserve, Release, and Shutdown messages, stress-testing 50 concurrent tasks attempting to overbook 20 seats and verifying zero oversells.',
        },
        {
          id: 'type-providers-and-data-workflows',
          title: 'F# Type Providers and exploratory data engineering',
          summary:
            'F# Type Providers (such as FSharp.Data\'s JsonProvider, CsvProvider, and HtmlProvider) hook directly into the compiler to inspect live sample files or schemas and synthesize strongly typed records and parsers at compile time with zero hand-written DTO classes. They shine in notebooks, scripts, and ETL pipelines—though in strict offline CI builds or evolving production APIs, prefer pinning local sample schemas or pairing explicit F# domain DUs with System.Text.Json.',
          topics: ['FSharp.Data JsonProvider and CsvProvider', 'compile-time schema synthesis in IDE/FSI', 'pinning local sample schemas for reproducible CI', 'combining Type Providers with Deedle / Plotly.NET', 'when explicit DUs + System.Text.Json beat providers'],
          practice:
            'Use FSharp.Data CsvProvider in an .fsx script with #r "nuget: FSharp.Data" to parse a local CSV dataset, filter typed rows, and compute grouped summary statistics.',
        },
        {
          id: 'oop-struct-records-and-spans',
          title: 'Pragmatic OOP, [<Struct>] value types, and zero-copy Span<\'T>',
          summary:
            'F# is functional-first, not functional-only: use classes and .NET interfaces cleanly for stateful services, DI boundaries, and ILogger/HttpClient wrappers. For allocation-sensitive code, annotate small records, tuples (struct (x, y)), and DUs with [<Struct>] so they live inline on the stack or flat inside arrays rather than allocating GC heap objects, and slice binary/text buffers zero-copy with ReadOnlySpan<byte> and ReadOnlyMemory<char>.',
          topics: ['class constructors, interfaces, and member syntax', '[<Struct>] records, [<Struct>] DUs, and struct tuples', 'stack allocation vs GC heap pressure tradeoffs', 'ReadOnlySpan<\'T> and Span<\'T> zero-copy slicing', 'byref, inref, and outref stack references'],
          snippet: {
            lang: 'fsharp',
            code: '[<Struct>]\ntype Sample = { Tick: int64; Volts: float }\n\nlet peakVolts (xs: ReadOnlySpan<Sample>) =\n    let mutable hi = System.Double.NegativeInfinity\n    for i = 0 to xs.Length - 1 do\n        if xs[i].Volts > hi then hi <- xs[i].Volts\n    hi',
            caption: 'An array of [<Struct>] Sample records lays out flat in memory with zero per-element heap pointers.',
          },
          practice:
            'Compare heap allocation and runtime of summing 1,000,000 regular class-backed records versus [<Struct>] records sliced through ReadOnlySpan<Sample>.',
        },
        {
          id: 'giraffe-web-apis-and-fable',
          title: 'Functional web APIs (Giraffe/ASP.NET) and Fable full-stack apps',
          summary:
            'Build blazing-fast HTTP services atop ASP.NET Core Kestrel using Giraffe (or Oxpecker/Saturn), where endpoints are pure composable HttpHandler functions chained with >=> rather than reflection-heavy attribute controllers. On the frontend, Fable compiles F# directly into clean, tree-shakeable JavaScript/TypeScript—enabling SAFE-stack apps that share the exact same domain DUs, validators, and JSON codecs between .NET server and browser Elmish UI.',
          topics: ['Giraffe HttpHandler pipelines and >=> composition', 'ASP.NET Core Kestrel DI and middleware interop', 'FSharp.SystemTextJson union serialization', 'Fable F#-to-JavaScript/TypeScript compilation', 'sharing domain .fs files between server and browser'],
          practice:
            'Build a 3-route Giraffe (or ASP.NET Minimal API) JSON service returning typed Result errors as structured HTTP 400/404 responses, tested with WebApplicationFactory.',
        },
      ],
      checkpoint:
        'Build a concurrent F# service combining a custom taskResult computation expression, a MailboxProcessor coordinator, [<Struct>] domain records, and a Giraffe HTTP boundary tested via Expecto/xUnit.',
    },
    {
      level: 'expert',
      title: 'CLR IL internals, SRTP, BenchmarkDotNet, C# interop facades, and NativeAOT',
      goal: 'Audit compiled .NET IL and GC allocations, author zero-cost SRTP abstractions, publish ergonomic C#-interoperable NuGet packages, and optimize large F# builds.',
      lessons: [
        {
          id: 'clr-il-and-allocation-mechanics',
          title: 'Inspecting compiled .NET IL, closures, boxing, and ResizeArray',
          summary:
            'Understanding how fsc lowers F# to .NET IL unlocks C#-matching performance when hot loops demand it. Top-level multi-argument functions compile to fast direct static methods, whereas partially applied functions and lambdas allocate FSharpFunc closure objects unless inlined; value-type boxing happens silently if a [<Struct>] is passed to an interface or printfn "%A". Inspect emitted IL with ilspycmd (or SharpLab), and use ResizeArray<\'T> (System.Collections.Generic.List<\'T>) plus Span<\'T> inside private hot paths while keeping public APIs immutable.',
          topics: ['ilspycmd / SharpLab inspecting lowered F# IL', 'FSharpFunc closure allocation vs direct static calls', 'spotting silent struct boxing in generic/interface calls', 'ResizeArray<\'T> and Dictionary<\'K, \'V> private hot paths', 'eliminating seq enumerator boxing in tight loops'],
          practice:
            'Decompile a small F# module containing a curried pipeline, a [<Struct>] DU, and an inline loop using ilspycmd (or SharpLab) and identify every FSharpFunc or box instruction.',
        },
        {
          id: 'inline-and-srtp-abstractions',
          title: 'Zero-cost generic abstractions with inline and SRTP',
          summary:
            'Statically Resolved Type Parameters (inline functions with ^T constraints like ^T : (static member Zero : ^T)) resolve member calls purely at compile time—specializing numeric kernels across int, float, decimal, or custom [<Struct>] vectors with zero interface dispatch or boxing! Because SRTP errors can be verbose and inline code expands at every call site, reserve SRTP for genuine numeric/library foundations and stick to standard generics or interfaces in application code.',
          topics: ['inline functions and specialization at call sites', 'SRTP syntax (^T : (member ...))', 'generic numeric code over LanguagePrimitives.GenericZero', 'zero-boxing math over custom struct types', 'balancing SRTP power against compile-time readability'],
          snippet: {
            lang: 'fsharp',
            code: 'let inline sumSquares (xs: ^T[]) : ^T =\n    let mutable acc = LanguagePrimitives.GenericZero<^T>\n    for i = 0 to xs.Length - 1 do\n        let v = xs[i]\n        acc <- acc + (v * v)\n    acc',
            caption: 'sumSquares compiles directly to unboxed int, float, or float32 loops with zero generic boxing.',
          },
          practice:
            'Implement an inline SRTP dotProduct function working identically on int[], float32[], and float[] arrays and verify zero allocations in BenchmarkDotNet.',
        },
        {
          id: 'benchmarkdotnet-gc-and-dotnet-trace',
          title: 'Profiling with BenchmarkDotNet, GC generations, and dotnet-trace',
          summary:
            'Never trust Stopwatch timing of a single call on .NET—RyuJIT uses tiered compilation (Tier 0 quick JIT -> Tier 1 PGO optimized machine code), so cold timings mislead wildly. Benchmark hot code with BenchmarkDotNet ([<MemoryDiagnoser>]) to track exact nanoseconds, Gen 0/1/2 collections, and bytes allocated per operation, keeping large buffers (>= 85,000 bytes) off the Large Object Heap via ArrayPool<byte>.Shared. Capture live production CPU/GC flamegraphs using dotnet-trace and dotnet-counters.',
          topics: ['BenchmarkDotNet [<Benchmark>] and [<MemoryDiagnoser>]', 'RyuJIT tiered compilation and dynamic PGO', 'Gen 0/1/2 GC vs Large Object Heap (85 KB threshold)', 'ArrayPool<byte>.Shared buffer pooling', 'dotnet-trace speedscope flamegraphs and dotnet-counters'],
          practice:
            'Benchmark parsing 100,000 structured lines using List + String.Split versus ReadOnlySpan<char> + [<Struct>] records under BenchmarkDotNet [<MemoryDiagnoser>], documenting bytes/op reduction.',
        },
        {
          id: 'csharp-friendly-clr-api-design',
          title: 'Designing clean C#-interoperable CLR and NuGet library facades',
          summary:
            'Idiomatic F# (curried functions, FSharpList, FSharpOption, snake/nested modules) feels awkward when consumed from C# or VB.NET. When publishing a shared .NET library on NuGet, keep pure idiomatic F# in your internal core and wrap a crisp C#-friendly public facade: expose tupled methods, Func<\'a, \'b> delegates, Task<\'T>, IReadOnlyList<\'T>, nullable/TryGet patterns, and [<CompiledName>] attributes—and ALWAYS include a small C# test project in your solution verifying ergonomics firsthand.',
          topics: ['F# core + idiomatic C# facade pattern', 'avoiding FSharpFunc/FSharpOption on C# public APIs', '[<CompiledName>], [<Extension>], and [<AbstractClass; Sealed>]', 'converting Async<\'T> -> Task<\'T> at CLR boundaries', 'validating API ergonomics from a C# test project'],
          practice:
            'Build an F# library with both an idiomatic F# module API and a clean C# facade class, adding a C# xUnit project to the same .sln that consumes every public method cleanly.',
        },
        {
          id: 'quotations-compiler-pipeline-and-build-speed',
          title: 'Code quotations (<@ ... @>), fsc internals, and fast parallel builds',
          summary:
            'F# Code Quotations (<@ fun x -> x + 1 @>) capture typed expressions as inspectable runtime ASTs (Microsoft.FSharp.Quotations.Patterns) used by query translators, GPU compilers, and test assertion libraries like Unquote. Understand how fsc compiles (.fs -> AST -> Typed AST -> ILX -> .NET IL) and speed up large enterprise solutions dramatically by adding .fsi signature files to unlock parallel graph-based type checking (--graphbasedtypechecking / <ParallelCompilation>true).',
          topics: ['typed (<@ ... @>) and untyped (<@@ ... @@>) quotations', 'pattern matching Quotation AST nodes (Unquote/LINQ)', 'fsc pipeline (AST -> TAST -> ILX -> CLR IL)', 'FSharp.Compiler.Service (FCS) custom analyzer tools', '.fsi files enabling parallel graph-based type checking'],
          practice:
            'Write a 20-line quotation inspector matching <@ ... @> binary arithmetic expressions into pretty-printed symbolic steps, and measure build-time impact of adding .fsi files.',
        },
        {
          id: 'native-aot-fsharp9-and-production-hygiene',
          title: 'F# 9 nullable checks, reflection-free JSON, and NativeAOT delivery',
          summary:
            'Modern F# on .NET 8/9 enables single-file self-contained and NativeAOT binaries with sub-50 ms startup when you eliminate dynamic reflection. Enable <TreatWarningsAsErrors>true, opt into F# 9\'s <Nullable>enable</Nullable> to catch nullability mismatches on C# interop calls at compile time, serialize records/DUs without reflection overhead, and keep NuGet packages deterministic via Central Package Management (Directory.Packages.props) and locked restores.',
          topics: ['<TreatWarningsAsErrors>true and compiler warnings', 'F# 9 <Nullable>enable</Nullable> interop null safety', 'NativeAOT and IL trimming compatibility rules', 'avoiding runtime reflection in serializers/DI', 'Directory.Packages.props reproducible NuGet builds'],
          practice:
            'Configure an F# CLI project with <TreatWarningsAsErrors>true and <PublishAot>true (or PublishTrimmed), fix any trim/reflection warnings, and compare binary startup latency against framework-dependent runs.',
        },
      ],
      checkpoint:
        'Ship a dual-audience NuGet-ready .NET solution with an F# domain core, C# facade verified by a C# test project, BenchmarkDotNet [<MemoryDiagnoser>] report comparing class vs [<Struct>]/Span paths, and zero warnings under TreatWarningsAsErrors.',
    },
  ],
  projects: [
    {
      id: 'unit-checked-kinematics-converter',
      title: 'Zero-cost Units-of-Measure physics & engineering converter',
      level: 'foundation',
      pitch:
        'Build a dimensional unit converter and kinematics calculator covering SI and imperial distances, velocities, accelerations, and energies using F# [<Measure>] types. Prove at compile time that incompatible dimensions cannot be mixed while keeping emitted IL completely unboxed.',
      skills: ['[<Measure>] units of measure', 'type-checked printfn', 'curried |> pipelines'],
      milestones: [
        'Define base and derived measures (m, km, ft, s, h, kg, N, J) with exact conversion factors',
        'Implement generic unit-safe clamping and interpolation functions over float<\'u>',
        'Verify conversions and formatting across boundary values in dotnet fsi and unit tests',
      ],
    },
    {
      id: 'exhaustive-parcel-tariff-engine',
      title: 'Discriminated-union parcel label & tariff calculator',
      level: 'foundation',
      pitch:
        'Model domestic letters, fragile boxes, hazardous freight, and international customs parcels using F# discriminated unions, immutable records, and Option.ofObj boundary guards. Render formatted shipping labels with zero wildcard _ matches.',
      skills: ['discriminated unions & records', 'exhaustive pattern matching', 'Option and Result'],
      milestones: [
        'Model every shipping class, surcharge, and customs rule as closed algebraic types',
        'Compute exact integer-cent tariffs and reject overweight parcels via Result',
        'Render structured shipping labels with compile-time verified printfn templates',
      ],
    },
    {
      id: 'rail-booking-state-machine',
      title: 'Illegal-state-proof rail reservation domain library',
      level: 'core',
      pitch:
        'Apply Domain Modeling Made Functional to a rail ticket booking engine where Draft, Held, Paid, Boarded, and Cancelled states are separate types enforced through a private-constructor .fsi signature. Chain transitions cleanly with Result.bind and verify invariants with FsCheck.',
      skills: ['domain modeling with DUs', '.fsi signature encapsulation', 'Expecto / FsCheck properties'],
      milestones: [
        'Make paying a cancelled booking or boarding an unpaid reservation impossible to compile',
        'Expose validated smart constructors and hide raw representations via Domain.fsi',
        'Verify state-transition invariants across random command sequences with FsCheck',
      ],
    },
    {
      id: 'active-pattern-bank-importer',
      title: 'Multi-format bank statement parser with Active Patterns',
      level: 'core',
      pitch:
        'Ingest messy CSV and fixed-width bank statement files from three different formats using partial and parameterized Active Patterns, streaming lines through use-guarded readers. Accumulate all per-line parse errors cleanly without aborting valid rows.',
      skills: ['partial & parameterized active patterns', 'use IDisposable streaming', 'Result error accumulation'],
      milestones: [
        'Write reusable (|IsoDate|_|), (|DecimalMoney|_|), and format-detecting active patterns',
        'Stream input files lazily via File.ReadLines while collecting typed ParseError records',
        'Test messy fixtures containing blank lines, bad dates, and mixed currencies in Expecto/xUnit',
      ],
    },
    {
      id: 'trail-elevation-analytics',
      title: 'GPX/CSV trail elevation profiler and rolling-window analyzer',
      level: 'core',
      pitch:
        'Parse GPS elevation tracks into immutable records and materialize lazy seq pipelines once to avoid accidental double enumeration. Compute cumulative ascent, grade percentages, and moving-window climb segments using List.pairwise and units of measure.',
      skills: ['seq materialization safety', 'List.pairwise & windowed', '[<Measure>] meters & seconds'],
      milestones: [
        'Parse trackpoints into unit-annotated records (float<m>, float<s>) rejecting invalid points',
        'Compute total ascent/descent, steepest 500 m grade, and pace splits without off-by-one bugs',
        'Verify empty, flat, single-point, and noisy-altitude tracks with automated unit tests',
      ],
    },
    {
      id: 'mailbox-ticket-coordinator',
      title: 'Concurrent ticket-inventory actor using MailboxProcessor & task',
      level: 'advanced',
      pitch:
        'Coordinate seat reservations, timeouts, and cancellations across dozens of concurrent callers using a lock-free MailboxProcessor<\'Msg> actor and typed AsyncReplyChannel replies. Wire graceful shutdown draining and prove zero overselling under load.',
      skills: ['MailboxProcessor & AsyncReplyChannel', 'task { } & CancellationToken', 'concurrent invariant testing'],
      milestones: [
        'Design a closed DU protocol for Hold, Confirm, Release, Inspect, and Shutdown messages',
        'Attach error handling and explicit reply timeouts so callers never hang on shutdown',
        'Run 100 concurrent tasks competing for 25 seats and assert exact conservation of stock',
      ],
    },
    {
      id: 'taskresult-giraffe-api',
      title: 'Functional Giraffe web API with custom taskResult computation expression',
      level: 'advanced',
      pitch:
        'Build a clean ASP.NET Core Giraffe JSON service using a custom taskResult { } computation expression (or FsToolkit.ErrorHandling) that threads CancellationToken cleanly through async I/O. Map domain Error DUs deterministically into HTTP 400, 404, and 409 responses.',
      skills: ['Giraffe HttpHandler composition', 'taskResult computation expressions', 'FSharp.SystemTextJson'],
      milestones: [
        'Compose route handlers using >=> with zero MVC controller reflection boilerplate',
        'Map typed domain Result errors uniformly into RFC-7807 ProblemDetails JSON responses',
        'Run end-to-end integration tests with ASP.NET WebApplicationFactory and cancellation checks',
      ],
      stretch: 'Share the domain validation .fs file directly with a Fable TypeScript/React client.',
    },
    {
      id: 'span-zero-alloc-log-scanner',
      title: 'Zero-allocation ReadOnlySpan & [<Struct>] log parser',
      level: 'advanced',
      pitch:
        'Parse gigabytes of structured key=value logs into [<Struct>] records sliced directly via ReadOnlySpan<char> and ArrayPool<byte>.Shared buffers, eliminating intermediate string splits and Gen 0 GC churn. Compare throughput and bytes/op against a naive String.Split version.',
      skills: ['[<Struct>] records & ValueOption', 'ReadOnlySpan<char> slicing', 'ArrayPool<byte> pooling'],
      milestones: [
        'Implement both a readable naive String.Split baseline and a Span/Struct zero-alloc scanner',
        'Verify bit-identical parsed outputs on edge-case escaping and truncated lines',
        'Document Gen 0 GC counts and allocated bytes per line between both implementations',
      ],
    },
    {
      id: 'dual-interop-pump-simulator',
      title: 'Unit-checked fluid/pump simulator with C# facade & SRTP math',
      level: 'expert',
      pitch:
        'Deliver a dimensional pipe-and-pump hydraulic simulation library combining [<Measure>] physical safety, inline SRTP numeric kernels, and an ergonomic C#-friendly public facade verified by both F# and C# xUnit suites. Audit compiled IL with ilspycmd.',
      skills: ['[<Measure>] & inline SRTP', 'C#-friendly CLR facade', 'ilspycmd IL & BenchmarkDotNet'],
      milestones: [
        'Encode flow, pressure, and head-loss equations with compile-time dimensional safety',
        'Expose a clean C# facade (Task, IReadOnlyList, tupled methods) tested from a C# project',
        'Inspect emitted IL to confirm zero boxing in the SRTP solver and publish BenchmarkDotNet metrics',
      ],
    },
    {
      id: 'event-sourced-order-engine',
      title: 'Event-sourced durable order engine profiled with BenchmarkDotNet',
      level: 'expert',
      pitch:
        'Build an append-only event-sourced order processor persisting discriminated-union domain events to disk, rebuilding aggregate state via pure left-folds on crash recovery, and coordinating live writes via MailboxProcessor with CancellationToken drain. Optimize hot serialization and verify under BenchmarkDotNet and NativeAOT checks.',
      skills: ['event sourcing with DUs & fold', 'MailboxProcessor & crash replay', 'BenchmarkDotNet & NativeAOT hygiene'],
      milestones: [
        'Model commands, events, and state projections as pure functions verified by FsCheck',
        'Implement durable crash-safe event replay with snapshot compaction and cancellation drain',
        'Pass TreatWarningsAsErrors + BenchmarkDotNet [<MemoryDiagnoser>] throughput and GC profiling',
      ],
    },
  ],
  books: [
    {
      title: 'Domain Modeling Made Functional',
      author: 'Scott Wlaschin',
      kind: 'book',
      note: 'Modern classic showing how F# records, discriminated unions, and Result pipelines turn messy business specs into executable types.',
    },
    {
      title: 'Stylish F# 6',
      author: 'Kit Eason',
      kind: 'book',
      note: 'Practical craftsmanship guide covering idiomatic pipelines, immutability, nulls, performance, async/task, and maintainable design.',
    },
    {
      title: 'F# in Action',
      author: 'Isaac Abraham',
      kind: 'book',
      note: 'Hands-on modern guide to .NET 8 F# covering scripts, Giraffe web APIs, testing, data access, and C# interoperability.',
    },
    {
      title: 'Expert F# 4.0',
      author: 'Don Syme, Adam Granicz, and Antonio Cisternino',
      kind: 'book',
      note: 'Written by F#\'s creator; deep reference on language mechanics, computation expressions, quotations, interop, and CLR internals.',
    },
  ],
  resources: [
    {
      title: 'Microsoft Learn F# Documentation',
      kind: 'docs',
      url: 'https://learn.microsoft.com/en-us/dotnet/fsharp/',
      free: true,
      note: 'Official reference covering language tour, computation expressions, units of measure, task {}, and style guidelines.',
    },
    {
      title: 'F# for Fun and Profit',
      kind: 'article',
      url: 'https://fsharpforfunandprofit.com/',
      free: true,
      note: 'Scott Wlaschin\'s renowned free library of deep articles on Railway-Oriented Programming, types, and computation expressions.',
    },
    {
      title: 'F# Software Foundation',
      kind: 'docs',
      url: 'https://fsharp.org/',
      free: true,
      note: 'Community hub linking tooling, compiler RFCs, Fable, Giraffe, and learning guides.',
    },
    {
      title: 'F# Core Library API Reference',
      kind: 'docs',
      url: 'https://fsharp.github.io/fsharp-core-docs/',
      free: true,
      note: 'Searchable reference for List, Array, Seq, Map, Option, Result, Async, and MailboxProcessor.',
    },
    {
      title: 'Exercism F# Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/fsharp',
      free: true,
      note: 'Over 100 F# exercises with automated xUnit tests building fluency in pattern matching, DUs, and pipelines.',
    },
  ],
}
