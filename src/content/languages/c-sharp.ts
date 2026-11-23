import type { Language } from '../schema'

export const language: Language = {
  id: 'c-sharp',
  name: 'C#',
  family: 'dotnet',
  year: 2000,
  creators: 'Anders Hejlsberg and Microsoft',
  paradigms: ['object-oriented', 'generic', 'functional', 'imperative'],
  typing: 'static, strong, nominal, inferred, null-analyzed',
  usedFor: ['high-throughput .NET backends and APIs', 'cross-platform desktop and mobile apps', 'Unity/Godot game development', 'cloud-native microservices and tooling'],
  tagline: 'Pair modern static typing, LINQ, and async/await with low-level Span<T>, SIMD, and Native AOT performance on .NET.',
  hello: {
    lang: 'csharp',
    code: 'Console.WriteLine("Hello from C#");',
  },
  visual: 'vm-bytecode',
  related: ['f-sharp', 'java', 'kotlin', 'typescript', 'cpp'],
  stages: [
    {
      level: 'foundation',
      title: 'The .NET SDK, types, pattern matching, and nullability',
      goal: 'Build .NET console applications with checked numeric types, TryParse validation, modern pattern matching, collections, and nullable reference analysis.',
      lessons: [
        {
          id: 'dotnet-cli-and-top-level-programs',
          title: 'SDK-style projects, dotnet CLI, and top-level programs',
          summary:
            'Modern .NET projects use clean SDK-style .csproj files where <Nullable>enable</Nullable> and <ImplicitUsings>enable</ImplicitUsings> turn on static null analysis and common namespace imports by default. Top-level statements remove Program/Main ceremony for small tools while still compiling to a normal entry point with args. Use raw string literals ("""...""") and interpolated strings ($"...") to embed JSON, SQL, or multi-line templates without backslash escaping clutter.',
          topics: ['dotnet new, build, run, test', 'SDK-style .csproj configuration', 'top-level statements and args', 'string interpolation and alignment', 'raw string literals ("""...""")'],
          snippet: {
            lang: 'csharp',
            code: 'var name = args.Length > 0 ? args[0] : "world";\nvar payload = $$"""\n    { "greeting": "Hello, {{name}}" }\n    """;\nConsole.WriteLine(payload);',
            caption: 'Double-dollar raw string literals embed JSON braces cleanly while interpolating {{name}}.',
          },
          practice:
            'Create a console project with dotnet new console, enable <TreatWarningsAsErrors>true</TreatWarningsAsErrors> in the .csproj, and print a multi-line JSON report built with a raw interpolated string.',
        },
        {
          id: 'value-vs-reference-and-decimal',
          title: 'Value vs reference types, decimal math, and checked overflow',
          summary:
            'C# sharply distinguishes value types (int, long, double, decimal, bool, struct—copied by value inline on the stack or inside containing objects) from reference types (class, string, arrays—allocated on the GC heap and copied by reference). Never use binary float or double for money because 0.1 + 0.2 drifts; always use 128-bit base-10 decimal (suffix m) with explicit MidpointRounding. Also remember integer arithmetic wraps silently by default unless wrapped in a checked { } block or compiled with <CheckForOverflowUnderflow>.',
          topics: ['value types vs reference types', '128-bit decimal (m suffix) for currency', 'MidpointRounding.ToEven vs AwayFromZero', 'checked vs unchecked integer overflow', 'string immutability and StringBuilder'],
          snippet: {
            lang: 'csharp',
            code: 'decimal unitPrice = 19.95m;\ndecimal taxRate   = 0.0825m;\ndecimal total     = Math.Round(unitPrice * 3 * (1 + taxRate), 2, MidpointRounding.AwayFromZero);\n\nchecked { int safe = int.MaxValue - 1 + 1; } // throws OverflowException on overflow',
            caption: 'Use decimal with explicit MidpointRounding for exact monetary totals and checked blocks for overflow safety.',
          },
          practice:
            'Compare summing 0.1 ten thousand times in double versus decimal, then trigger and catch an OverflowException inside a checked arithmetic block.',
        },
        {
          id: 'tryparse-out-and-pattern-matching',
          title: 'Culture-safe TryParse and expressive switch patterns',
          summary:
            'Avoid catching FormatException for routine user input parsing: int.TryParse and decimal.TryParse return a bool and populate an inline out var without throwing. Always pass CultureInfo.InvariantCulture when parsing machine-readable numbers or ISO dates, otherwise "3.14" fails on machines configured with comma-decimal European locales! Pair parsed values with C# switch expressions supporting relational (>= 200 and < 300), property, and tuple patterns for concise, compiler-checked branching.',
          topics: ['TryParse and inline out var', 'CultureInfo.InvariantCulture safety', 'switch expressions (=>)', 'relational and logical (and/or/not) patterns', 'tuple and property patterns'],
          snippet: {
            lang: 'csharp',
            code: 'using System.Globalization;\n\nstatic string Classify(string raw) =>\n    double.TryParse(raw, CultureInfo.InvariantCulture, out var v) ? v switch\n    {\n        < 0.0             => "negative",\n        >= 0.0 and < 3.3  => "low-voltage",\n        >= 3.3 and <= 5.5 => "nominal",\n        _                 => "over-voltage",\n    } : "invalid";',
            caption: 'InvariantCulture TryParse paired with relational switch patterns handles boundary ranges cleanly.',
          },
          practice:
            'Write a command-line parser that reads voltage and timestamp pairs with CultureInfo.InvariantCulture and classifies combined (status, voltage) tuples using a switch expression.',
        },
        {
          id: 'methods-params-and-tuples',
          title: 'Methods, value tuples, ref/in/out, and local functions',
          summary:
            'Modern C# returns multiple values cleanly using stack-allocated ValueTuple types like (int Min, int Max) without defining throwaway wrapper classes or allocating on the heap. Control parameter passing intentionally with out (callee must assign), ref (read-write alias), and in (read-only reference avoiding copies of large structs). Use expression-bodied members (=>) and static local functions to keep helper logic scoped tightly without accidental closure allocations.',
          topics: ['named ValueTuple returns and deconstruction', 'out, ref, and in parameter modifiers', 'named and optional arguments', 'static local functions avoiding closures', 'params ReadOnlySpan<T> / params arrays'],
          snippet: {
            lang: 'csharp',
            code: 'static (int Min, int Max) Bounds(ReadOnlySpan<int> values)\n{\n    int lo = values[0], hi = values[0];\n    foreach (var v in values) { if (v < lo) lo = v; if (v > hi) hi = v; }\n    return (lo, hi);\n}\nvar (min, max) = Bounds([9, 2, 7, 4]);',
            caption: 'ValueTuple returns multiple named values on the stack with zero heap allocations.',
          },
          practice:
            'Write a statistics helper returning a named ValueTuple (Count, Mean, Min, Max) over a ReadOnlySpan<double> and deconstruct it at the call site.',
        },
        {
          id: 'collections-arrays-and-index-ranges',
          title: 'Collections, collection expressions, and Index/Range slicing',
          summary:
            'Choose the right container for the access pattern: List<T> for dynamic arrays, Dictionary<K, V> for O(1) keyed lookups, HashSet<T> for uniqueness, and Queue<T>/PriorityQueue<T, P> for scheduling. Always fetch from dictionaries with TryGetValue instead of calling ContainsKey followed by dict[key], which hashes and probes twice. C# collection expressions ([1, 2, ..other]) unify array/list/span initialization, while ^1 (from-end Index) and 1..^1 (Range) make slicing readable.',
          topics: ['List<T>, Dictionary<K,V>, HashSet<T>, PriorityQueue', 'TryGetValue vs double lookup', 'collection expressions ([..a, ..b])', 'Index (^1) and Range (1..^1) syntax', 'IReadOnlyList<T> / IReadOnlyDictionary<K,V>'],
          snippet: {
            lang: 'csharp',
            code: 'Dictionary<string, int> counts = [];\nstring[] words = ["cpu", "bus", "cpu", "ram"];\nforeach (var w in words)\n    counts[w] = counts.TryGetValue(w, out var c) ? c + 1 : 1;\n\nvar last = words[^1]; // "ram"',
            caption: 'Collection expressions and TryGetValue keep frequency counting concise and single-lookup.',
          },
          practice:
            'Implement a top-K word frequency counter using Dictionary<string, int> (with StringComparer.OrdinalIgnoreCase and TryGetValue) plus PriorityQueue<string, int>.',
        },
        {
          id: 'nullable-reference-types-and-flow',
          title: 'Nullable reference types, flow analysis, and trust boundaries',
          summary:
            'With <Nullable>enable</Nullable>, the C# compiler tracks nullability across every local variable, field, and return type—warning whenever a string? might be dereferenced without a null check or ?? fallback. Unlike Kotlin, C# nullable reference types are erased to ordinary references at runtime for .NET backward compatibility, so JSON deserializers or external callers can still pass null into a non-null parameter. Always enforce public API boundaries at runtime using ArgumentNullException.ThrowIfNull(arg) and avoid silencing warnings with the null-forgiving operator (!).',
          topics: ['<Nullable>enable</Nullable> compiler warnings', 'null-conditional (?.) and coalescing (?? / ??=)', 'ArgumentNullException.ThrowIfNull', 'why NRTs are static analysis, not runtime guards', 'avoiding the null-forgiving ! operator'],
          snippet: {
            lang: 'csharp',
            code: 'static string NormalizeHost(string? raw, string fallback = "localhost")\n{\n    ArgumentNullException.ThrowIfNull(fallback);\n    var candidate = raw?.Trim();\n    return string.IsNullOrEmpty(candidate) ? fallback : candidate.ToLowerInvariant();\n}',
            caption: 'Combine static nullable annotations with ArgumentNullException.ThrowIfNull at public boundaries.',
          },
          practice:
            'Enable <Nullable>enable</Nullable> and <WarningsAsErrors>Nullable</WarningsAsErrors> on a multi-file console app, fixing every nullability warning cleanly without a single ! override.',
        },
      ],
      checkpoint:
        'Build a warning-free (<Nullable>enable</Nullable>, <TreatWarningsAsErrors>true</TreatWarningsAsErrors>) .NET CLI invoice reconciler that parses CSV lines with CultureInfo.InvariantCulture and decimal, categorizes errors via switch expressions, and detects fractional-cent discrepancies.',
    },
    {
      level: 'core',
      title: 'Records, generics, LINQ, deterministic disposal, and testing',
      goal: 'Model immutable domains with records and generics, write non-leaky LINQ pipelines, manage resources via IDisposable, and verify behavior with xUnit and DI.',
      lessons: [
        {
          id: 'records-structs-and-immutability',
          title: 'Records, readonly record structs, init setters, and required',
          summary:
            'C# records synthesize structural value equality, GetHashCode, readable ToString, deconstruction, and non-destructive cloning via with expressions—ideal for DTOs, domain events, and immutable snapshots. Choose record class when values are large or passed around by reference, and readonly record struct for small, frequently created values (like Money or Coordinate) that stay inline without GC pressure. Mark properties required and init-only when using object initializers so callers cannot construct half-initialized objects.',
          topics: ['record class value equality and with', 'readonly record struct zero-allocation values', 'init-only setters and required members', 'primary constructors in classes and structs', 'shallow cloning caveat with mutable collections'],
          snippet: {
            lang: 'csharp',
            code: 'public readonly record struct Money(decimal Amount, string Currency);\n\npublic sealed record Invoice(string Id, Money Total, bool Paid = false);\n\nvar settled = new Invoice("INV-7", new Money(42.50m, "USD")) with { Paid = true };',
            caption: 'readonly record struct avoids heap allocation for small value types while Invoice supports with updates.',
          },
          practice:
            'Model an inventory snapshot diff tool using readonly record struct for SKUs/quantities and record class for snapshots, verifying value equality and with cloning in tests.',
        },
        {
          id: 'interfaces-generics-and-constraints',
          title: 'Interfaces, generic constraints, variance, and generic math',
          summary:
            'C# generics are reified at runtime by the CLR—unlike JVM type erasure, List<int> stores contiguous unboxed 32-bit ints in memory with zero boxing overhead! Constrain type parameters with where T : IComparable<T>, struct, notnull, or C# 11+ generic math interfaces like INumber<T> (powered by static abstract interface members) so one numeric algorithm works across int, double, and decimal. Mark read-only generic interfaces covariant (out T) and consumer interfaces contravariant (in T) for flexible polymorphism.',
          topics: ['CLR reified generics (no List<int> boxing)', 'where T : constraints and notnull', 'generic math with INumber<T> and static abstract', 'out T covariance and in T contravariance', 'explicit interface implementation'],
          snippet: {
            lang: 'csharp',
            code: 'using System.Numerics;\n\nstatic T Sum<T>(ReadOnlySpan<T> items) where T : INumber<T>\n{\n    T total = T.Zero;\n    foreach (var item in items) total += item;\n    return total;\n}',
            caption: 'INumber<T> lets one zero-boxing generic function sum int, double, decimal, or Half spans alike.',
          },
          practice:
            'Write a generic clamp and weighted-average utility constrained by INumber<T> and test it identically across int, double, and decimal inputs.',
        },
        {
          id: 'linq-deferred-execution-and-iqueryable',
          title: 'LINQ deferred execution, materialization, and IQueryable',
          summary:
            'LINQ chains on IEnumerable<T> (Where, Select, SelectMany, GroupBy, OrderBy, Chunk) are lazily evaluated pull iterators: defining a query executes zero work until foreach, ToList(), Count(), or FirstOrDefault() pulls elements. A classic production bug is iterating an unmaterialized IEnumerable<T> twice (calling .Count() then foreach), which runs the upstream filter, HTTP call, or file parse twice—materialize once with .ToArray() or .ToList() when reusing results. Equally critical is distinguishing IEnumerable<T> (runs C# delegates in memory) from IQueryable<T> (captures Expression trees that EF Core translates into SQL).',
          topics: ['IEnumerable<T> deferred pull execution', 'multiple-enumeration bug and ToList/ToArray', 'SelectMany, GroupBy, Aggregate, DistinctBy', 'IQueryable<T> expression trees vs IEnumerable<T>', 'client-side vs SQL evaluation in EF Core'],
          snippet: {
            lang: 'csharp',
            code: 'record Reading(string Sensor, double Volts);\n\nvar readings = new[] { new Reading("A", 3.2), new Reading("A", 3.5), new Reading("B", 2.9) };\nvar peaks = readings\n    .GroupBy(r => r.Sensor)\n    .Select(g => (Sensor: g.Key, Peak: g.Max(r => r.Volts)))\n    .ToList(); // materialize once before multiple uses',
            caption: 'Materializing with ToList() ensures grouped aggregations are computed exactly once.',
          },
          practice:
            'Instrument a LINQ Where predicate with a side-effect counter to prove deferred and double-enumeration behavior, then fix it with single materialization and write a GroupBy/OrderBy transit schedule report.',
        },
        {
          id: 'idisposable-using-and-iasyncdisposable',
          title: 'Deterministic cleanup with IDisposable, using, and IAsyncDisposable',
          summary:
            'Garbage collection reclaims managed memory, NOT operating-system handles like file streams, sockets, database connections, or cryptographic buffers. Wrap every IDisposable in a using declaration (using var fs = File.OpenRead(path);) so the compiler emits a try/finally Dispose() automatically at scope exit, and use await using for IAsyncDisposable resources like network writers or database transactions. Never rely on GC finalizers (~MyClass()) for cleanup—they run non-deterministically on a dedicated thread and keep objects alive for an extra GC generation.',
          topics: ['using declaration and try/finally lowering', 'IDisposable and sealed Dispose pattern', 'IAsyncDisposable and await using', 'why GC finalizers cannot replace Dispose', 'SafeHandle for unmanaged OS handles'],
          snippet: {
            lang: 'csharp',
            code: 'static async Task<int> CountLinesAsync(string path, CancellationToken ct)\n{\n    using var reader = new StreamReader(path);\n    int lines = 0;\n    while (await reader.ReadLineAsync(ct) is not null) lines++;\n    return lines; // reader.Dispose() guaranteed even on exception or cancellation\n}',
            caption: 'using var guarantees deterministic handle disposal on normal exit, exceptions, or cancellation.',
          },
          practice:
            'Write a wrapper around a temporary file implementing IDisposable that deletes the file on exit, and verify via tests that it cleans up even when an exception is thrown inside the block.',
        },
        {
          id: 'delegates-events-and-exceptions',
          title: 'Delegates, closure pitfalls, and exception hygiene',
          summary:
            'C# treats functions as strongly typed delegates (Func<T, TResult>, Action<T>) powering callbacks, LINQ, and event EventHandler<TArgs> subscriptions. Remember to unsubscribe long-lived event handlers (or use weak/channel patterns) because an active publisher holds a strong reference to every subscriber—one of the top causes of .NET memory leaks! When handling errors, use exception filters (catch (IOException ex) when (...)) so unhandled exceptions keep their original stack untouched, and always rethrow with bare throw; rather than throw ex; which destroys the original stack trace.',
          topics: ['Func<>, Action<>, and lambda closures', 'event memory leaks from forgotten -=', 'exception filters (catch ... when)', 'bare throw; vs destructive throw ex;', 'domain error results vs exceptions'],
          snippet: {
            lang: 'csharp',
            code: 'try\n{\n    await UploadAsync(ct);\n}\ncatch (HttpRequestException ex) when (ex.StatusCode == System.Net.HttpStatusCode.TooManyRequests)\n{\n    await Task.Delay(TimeSpan.FromSeconds(2), ct);\n}\ncatch\n{\n    throw; // preserves original stack trace; never write "throw ex;"\n}',
            caption: 'Exception filters match before unwinding the stack, and bare throw preserves full diagnostics.',
          },
          practice:
            'Demonstrate the difference in Exception.StackTrace between throw; and throw ex; in a nested call chain, and write an event publisher/subscriber test verifying unsubscribe prevents leaks.',
        },
        {
          id: 'testing-with-xunit-and-di',
          title: 'Dependency injection, TimeProvider, and xUnit testing',
          summary:
            'Idiomatic .NET applications wire collaborators through constructor injection using Microsoft.Extensions.DependencyInjection with explicit lifetimes—Singleton, Scoped (per HTTP request), and Transient—watching closely never to inject a Scoped service into a Singleton (captive dependency). Inject .NET 8\'s built-in TimeProvider instead of calling DateTime.UtcNow directly so expiration, retry, and scheduling logic tests deterministically with FakeTimeProvider. Use xUnit [Fact] and [Theory] with [InlineData] to keep domain suites fast and readable.',
          topics: ['constructor DI (Singleton, Scoped, Transient)', 'captive dependency bug (Scoped in Singleton)', 'TimeProvider and FakeTimeProvider', 'xUnit [Fact], [Theory], [InlineData]', 'dotnet test with code coverage'],
          practice:
            'Build a rate-limiter class taking TimeProvider in its constructor, wire it in DI, and write xUnit [Theory] tests advancing a fake clock deterministically without Task.Delay.',
        },
      ],
      checkpoint:
        'Build a multi-project .NET solution (class library + CLI + xUnit test project) implementing an immutable ledger and LINQ analytics engine using readonly record structs, INumber<T> helpers, using disposal, and TimeProvider-driven xUnit tests.',
    },
    {
      level: 'advanced',
      title: 'Async/await, Channels, Span<T>, and ASP.NET Core services',
      goal: 'Build non-blocking concurrent pipelines with Task, CancellationToken, IAsyncEnumerable, and Channels, cut allocations with Span<T>, and ship resilient ASP.NET Core services.',
      lessons: [
        {
          id: 'async-await-state-machines-and-valuetask',
          title: 'async/await state machines, deadlock avoidance, and ValueTask',
          summary:
            'An async method compiles into a compiler-generated IAsyncStateMachine struct that suspends at incomplete awaits and frees the thread pool worker immediately instead of blocking. Three golden rules prevent production outages: never write async void (unhandled exceptions crash the entire process—always return Task), never block synchronously with .Result or .Wait() (causing thread-pool starvation or SynchronizationContext deadlocks), and use ConfigureAwait(false) inside general-purpose libraries. Reach for ValueTask<T> only on hot paths that complete synchronously most of the time (like buffered reads or cache hits), and never await a ValueTask<T> twice.',
          topics: ['IAsyncStateMachine compiler lowering', 'why async void and .Result/.Wait() fail', 'ConfigureAwait(false) in libraries', 'ValueTask<T> single-await contract', 'Task.WhenAll and Task.WhenAny'],
          snippet: {
            lang: 'csharp',
            code: 'public async ValueTask<string> GetCachedAsync(string key, CancellationToken ct)\n{\n    if (_cache.TryGetValue(key, out var hit)) return hit; // zero Task allocation!\n    var fresh = await FetchFromStoreAsync(key, ct).ConfigureAwait(false);\n    _cache[key] = fresh;\n    return fresh;\n}',
            caption: 'ValueTask<T> avoids allocating a Task object whenever the result is already cached synchronously.',
          },
          practice:
            'Write a concurrent URL fetcher using Task.WhenAll and SemaphoreSlim concurrency throttling, and verify via unit tests that an async void failure escapes try/catch while async Task propagates cleanly.',
        },
        {
          id: 'cancellation-tokens-and-parallelism',
          title: 'Cooperative CancellationToken propagation and Parallel.ForEachAsync',
          summary:
            'Every async I/O method and long-running loop in .NET should accept a CancellationToken (defaulting to default only at top-level entry points) and forward it into every HTTP, file, SQL, and Task.Delay call. Inside CPU-bound loops, call ct.ThrowIfCancellationRequested() periodically, and combine timeouts with caller shutdown signals via CancellationTokenSource.CreateLinkedTokenSource. When processing large async batches with bounded concurrency, prefer Parallel.ForEachAsync with MaxDegreeOfParallelism over spawning thousands of unbounded tasks.',
          topics: ['CancellationToken and CancellationTokenSource', 'CancelAfter and CreateLinkedTokenSource', 'ct.ThrowIfCancellationRequested()', 'Parallel.ForEachAsync bounded concurrency', 'OperationCanceledException handling'],
          snippet: {
            lang: 'csharp',
            code: 'await Parallel.ForEachAsync(\n    filePaths,\n    new ParallelOptions { MaxDegreeOfParallelism = 4, CancellationToken = ct },\n    async (path, token) =>\n    {\n        var bytes = await File.ReadAllBytesAsync(path, token);\n        await ProcessAsync(path, bytes, token);\n    });',
            caption: 'Parallel.ForEachAsync bounds concurrent async operations and propagates cancellation automatically.',
          },
          practice:
            'Build a cancelable directory hash indexer using Parallel.ForEachAsync and linked timeout + Ctrl-C CancellationTokens, confirming clean shutdown and zero leaked file handles on abort.',
        },
        {
          id: 'iasyncenumerable-and-channels',
          title: 'Async streams (IAsyncEnumerable) and bounded System.Threading.Channels',
          summary:
            'IAsyncEnumerable<T> combines lazy yield return iterators with await, letting you stream paginated database rows or NDJSON files via await foreach without buffering everything in RAM—mark its token parameter [EnumeratorCancellation] so WithCancellation(ct) wires through cleanly. For decoupled multi-producer/multi-consumer pipelines, System.Threading.Channels.Channel.CreateBounded<T> gives lock-free async queues with explicit backpressure (Wait, DropOldest, DropWrite). Always call writer.Complete() in a finally block so consumers exit their await foreach loops cleanly instead of hanging forever.',
          topics: ['IAsyncEnumerable<T> and await foreach', '[EnumeratorCancellation] attribute', 'Channel.CreateBounded<T> backpressure', 'BoundedChannelFullMode policies', 'graceful writer.Complete() shutdown'],
          snippet: {
            lang: 'csharp',
            code: 'using System.Threading.Channels;\n\nvar ch = Channel.CreateBounded<int>(new BoundedChannelOptions(16)\n    { FullMode = BoundedChannelFullMode.Wait, SingleReader = true });\n\nvar consumer = Task.Run(async () => {\n    await foreach (var item in ch.Reader.ReadAllAsync(ct)) Handle(item);\n}, ct);',
            caption: 'Bounded channels enforce backpressure automatically when producers outpace consumers.',
          },
          practice:
            'Build a 2-producer, 1-consumer streaming log pipeline over Channel.CreateBounded<string> that tracks dropped/waited counts under slow consumption and drains gracefully on cancellation.',
        },
        {
          id: 'span-memory-and-arraypool',
          title: 'Zero-allocation slicing with Span<T>, Memory<T>, and ArrayPool',
          summary:
            'Span<T> and ReadOnlySpan<T> represent contiguous slices over managed arrays, strings, stackalloc buffers, or native memory without copying a single byte—turning string.Split() allocation storms into zero-alloc parsing loops. Because Span<T> is a ref struct (it may point to the stack), the compiler forbids boxing it, storing it in class fields, or keeping it alive across an await boundary; use Memory<T> or ReadOnlyMemory<T> across async calls and slice to .Span synchronously. For large temporary buffers (> 4 KB), rent from ArrayPool<byte>.Shared and always return in finally.',
          topics: ['Span<T> and ReadOnlySpan<T> ref structs', 'why Span<T> cannot cross await boundaries', 'Memory<T> / ReadOnlyMemory<T>', 'stackalloc for small scratch buffers', 'ArrayPool<T>.Shared rent/return discipline'],
          snippet: {
            lang: 'csharp',
            code: 'static int SumCsvInts(ReadOnlySpan<char> line)\n{\n    int sum = 0;\n    foreach (var range in line.Split(\',\'))\n        sum += int.Parse(line[range]); // zero string allocations!\n    return sum;\n}',
            caption: 'ReadOnlySpan<char>.Split parses delimited lines with zero substring heap allocations.',
          },
          practice:
            'Rewrite a line-splitting CSV/protocol parser using ReadOnlySpan<char> and stackalloc, measuring GC.GetAllocatedBytesForCurrentThread() before and after to verify zero heap allocations.',
        },
        {
          id: 'system-io-pipelines-and-serialization',
          title: 'System.IO.Pipelines and source-generated System.Text.Json',
          summary:
            'Writing raw TCP frame parsers over NetworkStream leads to fiddly ring-buffer shifting and partial-read bugs; System.IO.Pipelines (PipeReader/PipeWriter) handles buffer pooling, backpressure, and ReadOnlySequence<byte> framing cleanly. For JSON, System.Text.Json operates directly on UTF-8 bytes without allocating intermediate UTF-16 strings, and defining a partial JsonSerializerContext ([JsonSerializable(typeof(MyDto))]) generates compile-time serializers that eliminate reflection overhead and unlock Native AOT.',
          topics: ['PipeReader and ReadOnlySequence<byte>', 'SequenceReader<byte> binary framing', 'System.Text.Json UTF-8 streaming', '[JsonSerializable] source generation', 'Utf8JsonReader / Utf8JsonWriter low-level API'],
          snippet: {
            lang: 'csharp',
            code: 'using System.Text.Json;\nusing System.Text.Json.Serialization;\n\npublic sealed record EventDto(string Kind, long Timestamp);\n\n[JsonSerializable(typeof(EventDto))]\ninternal partial class AppJsonContext : JsonSerializerContext {}\n\nvar json = JsonSerializer.Serialize(new EventDto("ping", 42), AppJsonContext.Default.EventDto);',
            caption: 'Source-generated JsonSerializerContext eliminates runtime reflection and works seamlessly with Native AOT.',
          },
          practice:
            'Build a newline-delimited JSON (NDJSON) TCP or file stream reader using PipeReader and a source-generated JsonSerializerContext.',
        },
        {
          id: 'aspnet-core-minimal-apis-and-hosted-services',
          title: 'ASP.NET Core Minimal APIs, IHttpClientFactory, and BackgroundService',
          summary:
            'ASP.NET Core runs on Kestrel—one of the fastest HTTP servers in any ecosystem—and Minimal APIs map routes directly to typed handlers returning compile-time-checked Results<Ok<T>, NotFound, ValidationProblem>. Never instantiate new HttpClient() per request (which exhausts OS TIME_WAIT sockets); register typed clients through IHttpClientFactory so connection pools recycle properly and respect DNS TTLs. For long-running workers, derive from BackgroundService, wire stoppingToken into every loop, and test endpoints end-to-end with WebApplicationFactory<Program>.',
          topics: ['ASP.NET Core Minimal APIs and TypedResults', 'middleware ordering and ProblemDetails', 'IHttpClientFactory vs socket exhaustion', 'BackgroundService graceful shutdown', 'WebApplicationFactory integration testing'],
          snippet: {
            lang: 'csharp',
            code: 'app.MapGet("/items/{id:int}", async (int id, ItemRepo repo, CancellationToken ct) =>\n    await repo.FindAsync(id, ct) is { } item\n        ? TypedResults.Ok(item)\n        : TypedResults.NotFound());',
            caption: 'Minimal APIs inject route parameters, services, and the request CancellationToken automatically.',
          },
          practice:
            'Build a Minimal API with an in-memory bounded Channel ingested by a BackgroundService worker, and write integration tests via WebApplicationFactory verifying 200, 404, and graceful shutdown.',
        },
      ],
      checkpoint:
        'Build an ASP.NET Core or console streaming service combining bounded Channels, IAsyncEnumerable, ReadOnlySpan<T> zero-alloc parsing, source-generated System.Text.Json, CancellationToken shutdown, and integration tests.',
    },
    {
      level: 'expert',
      title: 'CLR/RyuJIT internals, GC diagnostics, Source Generators, SIMD, and Native AOT',
      goal: 'Read CIL and RyuJIT assembly, diagnose GC/memory bottlenecks with dotnet tools, write Roslyn incremental source generators, optimize with SIMD, and ship Native AOT binaries.',
      lessons: [
        {
          id: 'clr-il-ryujit-and-tiered-compilation',
          title: 'CIL bytecode, RyuJIT disassembly, Dynamic PGO, and boxing',
          summary:
            'C# compiles to Common Intermediate Language (CIL), which RyuJIT compiles to native x86-64 or ARM64 machine code using tiered compilation: methods start in fast Tier 0 with instrumentation, and hot methods recompile in Tier 1 using Dynamic PGO (Profile-Guided Optimization) to devirtualize interfaces and inline hot branches. Inspect generated assembly directly by setting DOTNET_JitDisasm=MethodName (or on SharpLab.io) to catch silent performance killers like struct boxing (box IL opcodes) when passing a struct through an un-constrained object or interface parameter.',
          topics: ['CIL inspection (ilspycmd / SharpLab)', 'DOTNET_JitDisasm native assembly dumps', 'tiered compilation and Dynamic PGO', 'guarded devirtualization and inlining', 'detecting struct boxing in IL'],
          snippet: {
            lang: 'csharp',
            code: '// Run with: DOTNET_JitDisasm=DotSum dotnet run -c Release\nstatic int DotSum(int[] xs)\n{\n    int s = 0;\n    for (int i = 0; i < xs.Length; i++) s += xs[i]; // JIT eliminates bounds check!\n    return s;\n}',
            caption: 'RyuJIT proves i < xs.Length statically and eliminates per-iteration array bounds checks.',
          },
          practice:
            'Run DOTNET_JitDisasm on a struct passed via an IComparable interface versus a constrained generic <T> where T : IComparable<T>, comparing boxing calls and emitted machine code.',
        },
        {
          id: 'gc-generations-loh-and-diagnostics',
          title: 'Generational GC, LOH/POH, and live diagnostics with dotnet tools',
          summary:
            'The .NET Garbage Collector divides managed memory into Gen 0 (short-lived nursery), Gen 1, Gen 2 (long-lived), the Large Object Heap (LOH, for single objects >= 85,000 bytes that are swept rather than compacted by default), and the Pinned Object Heap (POH). Choosing Server GC (default for ASP.NET Core, one heap per core) versus Workstation GC (lower memory footprint for CLIs/containers) dramatically changes tail latency and RAM usage. Diagnose live production issues without restarting using dotnet-counters (GC/sec, allocation MB/s, thread pool queue), dotnet-trace (CPU flamegraphs), and dotnet-gcdump (retained object root graphs).',
          topics: ['Gen 0/1/2, LOH (>= 85 KB), and POH', 'Server GC vs Workstation GC and DATAS', 'dotnet-counters live runtime metrics', 'dotnet-trace CPU flamegraphs (speedscope)', 'dotnet-gcdump and dotnet-dump leak hunting'],
          practice:
            'Create a deliberate event-handler leak and an LOH 100 KB byte[] allocation loop, monitor allocation rate and Gen 2/LOH growth with dotnet-counters, and pinpoint the retaining root using dotnet-gcdump.',
        },
        {
          id: 'benchmarkdotnet-and-zero-alloc-patterns',
          title: 'BenchmarkDotNet and modern zero-allocation .NET primitives',
          summary:
            'Because tiered compilation and Dynamic PGO reshape hot methods over hundreds of calls, Stopwatch loops often report misleading numbers; always measure with BenchmarkDotNet ([MemoryDiagnoser]) so JIT warm-up, outlier removal, and Gen 0/1/2 allocations are reported accurately. Modern .NET ships purpose-built high-speed primitives that beat hand-rolled code: SearchValues<char> (SIMD-accelerated character/substring scanning), FrozenDictionary<K, V> (read-heavy lookup tables), String.Create (writing directly into a string\'s Span<char>), and CompositeFormat.',
          topics: ['BenchmarkDotNet and [MemoryDiagnoser]', 'SearchValues<char> / SearchValues<byte>', 'FrozenDictionary<K,V> and FrozenSet<T>', 'String.Create zero-intermediate formatting', 'avoiding hidden closure and params allocations'],
          snippet: {
            lang: 'csharp',
            code: 'using System.Buffers;\nusing System.Collections.Frozen;\n\nstatic readonly SearchValues<char> Delims = SearchValues.Create(",;|\\t");\nstatic readonly FrozenDictionary<string, int> Codes =\n    new Dictionary<string, int> { ["OK"] = 200, ["ERR"] = 500 }.ToFrozenDictionary();',
            caption: 'SearchValues compiles SIMD masks once; FrozenDictionary optimizes read-only lookups.',
          },
          practice:
            'Write a BenchmarkDotNet suite with [MemoryDiagnoser] comparing Dictionary vs FrozenDictionary and Regex vs SearchValues<char>.IndexOfAny on a 1 MB text corpus.',
        },
        {
          id: 'roslyn-incremental-source-generators',
          title: 'Roslyn Incremental Source Generators (IIncrementalGenerator)',
          summary:
            'Instead of paying slow startup costs for runtime Reflection or Reflection.Emit, modern .NET libraries generate C# source files at compile time using Roslyn\'s IIncrementalGenerator pipeline. Incremental generators cache syntax and semantic transforms per-file using ForAttributeWithMetadataName so IntelliSense in IDEs stays instant—always ensure your pipeline models carry value-equatable records rather than raw Roslyn ISymbol references (which bust incremental caches on every keystroke!). Standard .NET features like [GeneratedRegex], [LoggerMessage], and [LibraryImport] all use this architecture.',
          topics: ['IIncrementalGenerator and ForAttributeWithMetadataName', 'caching with value-equatable pipeline models', 'avoiding ISymbol/SyntaxNode in cached state', 'built-in [GeneratedRegex] and [LoggerMessage]', 'snapshot testing generators with Verify'],
          snippet: {
            lang: 'csharp',
            code: 'using System.Text.RegularExpressions;\n\npublic static partial class Validators\n{\n    [GeneratedRegex(@"^[a-z0-9][a-z0-9-]{1,30}$", RegexOptions.CultureInvariant)]\n    public static partial Regex SlugRegex();\n}',
            caption: '[GeneratedRegex] runs a Roslyn source generator that emits direct C# state-machine code at build time.',
          },
          practice:
            'Build a minimal Roslyn IIncrementalGenerator that finds classes marked [AutoToString] and generates a zero-reflection ToString() override at compile time, verified with unit tests.',
        },
        {
          id: 'simd-hardware-intrinsics-and-unsafe',
          title: 'Portable Vector<T>, Hardware Intrinsics, and [LibraryImport] P/Invoke',
          summary:
            '.NET exposes both portable cross-architecture SIMD (Vector128<T>, Vector256<T>, Vector512<T>, TensorPrimitives) and direct hardware intrinsics (Avx2, Sse42, AdvSimd) guarded by runtime IsSupported checks that RyuJIT folds into constant dead-code elimination on the host CPU. For C/Rust native interop, replace legacy [DllImport] with source-generated [LibraryImport], which generates marshalling stubs at compile time without runtime IL generation and supports Native AOT cleanly. When dropping to CollectionsMarshal.AsSpan or Unsafe, keep unsafe blocks tiny and rigorously bounds-checked.',
          topics: ['Vector128<T> / Vector256<T> portable SIMD', 'Avx2.IsSupported / AdvSimd.IsSupported dispatch', 'TensorPrimitives vectorized math', '[LibraryImport] source-generated P/Invoke', 'CollectionsMarshal.AsSpan and Unsafe'],
          snippet: {
            lang: 'csharp',
            code: 'using System.Runtime.Intrinsics;\n\nstatic int SumVec(ReadOnlySpan<int> data)\n{\n    int i = 0, sum = 0;\n    if (Vector256.IsHardwareAccelerated && data.Length >= Vector256<int>.Count)\n    {\n        var acc = Vector256<int>.Zero;\n        for (; i <= data.Length - Vector256<int>.Count; i += Vector256<int>.Count)\n            acc += Vector256.LoadUnsafe(in data[i]);\n        sum = Vector256.Sum(acc);\n    }\n    for (; i < data.Length; i++) sum += data[i];\n    return sum;\n}',
            caption: 'Vector256<T> emits AVX2 on x86-64 and falls back cleanly on other CPUs without writing assembly.',
          },
          practice:
            'Benchmark a portable Vector256<float> dot product against scalar C# and TensorPrimitives.Dot using BenchmarkDotNet and inspect the SIMD instructions via DOTNET_JitDisasm.',
        },
        {
          id: 'native-aot-trimming-and-nuget-packaging',
          title: 'Native AOT, IL trimming, and production NuGet library hygiene',
          summary:
            'Enabling <PublishAot>true</PublishAot> compiles a C# application all the way down to a standalone native executable with zero JIT warm-up, tiny memory footprint, and millisecond cold starts—ideal for CLIs, serverless functions, and containers. Native AOT requires trimming-safe code: eliminate dynamic reflection, fix every IL2026/IL3050 analyzer warning, and use source-generated JSON and DI. When distributing NuGet packages, enable <IsAotCompatible>true</IsAotCompatible>, SourceLink symbols, deterministic builds, and PackageValidation to catch accidental breaking API changes.',
          topics: ['<PublishAot>true</PublishAot> native binaries', 'IL trimming and IL2026/IL3050 warnings', '<IsAotCompatible>true</IsAotCompatible> libraries', 'NuGet multi-targeting and SourceLink', 'dotnet pack and API PackageValidation'],
          practice:
            'Publish a CLI or Minimal API with dotnet publish -c Release -p:PublishAot=true, resolve any trimming warnings, and compare binary size, cold-start time, and RSS memory against JIT deployment.',
        },
      ],
      checkpoint:
        'Deliver a Native AOT-compatible, NuGet-packaged .NET library featuring ReadOnlySpan<T> + Vector256<T> SIMD kernels, a Roslyn source generator (or source-generated JSON/Regex), BenchmarkDotNet allocation proofs, and a dotnet-counters/dotnet-gcdump diagnostic report.',
    },
  ],
  projects: [
    {
      id: 'decimal-invoice-reconciler',
      title: 'Exact decimal invoice and tax reconciler CLI',
      level: 'foundation',
      pitch:
        'Build a strict warning-free .NET CLI that parses itemized receipts with CultureInfo.InvariantCulture and 128-bit decimal arithmetic, applying configurable rounding policies. Flag line mismatches, overflow attempts, and malformed amounts with exact row numbers.',
      skills: ['decimal and MidpointRounding', 'TryParse with InvariantCulture', 'switch pattern matching'],
      milestones: [
        'Parse line items with decimal.TryParse and CultureInfo.InvariantCulture',
        'Reconcile line subtotals, tax, and invoice totals under checked arithmetic',
        'Verify fractional-cent rounding cases and malformed lines with automated tests',
      ],
    },
    {
      id: 'invariant-csv-stats-cli',
      title: 'Null-safe sensor CSV summary and anomaly CLI',
      level: 'foundation',
      pitch:
        'Ingest timestamped sensor CSV files with nullable reference checking enabled, classifying missing, out-of-range, and nominal readings via pattern matching. Output per-channel statistics computed via named ValueTuples and Dictionary TryGetValue.',
      skills: ['nullable reference types', 'ValueTuple and collections', 'raw interpolated strings'],
      milestones: [
        'Enable <Nullable>enable</Nullable> and <TreatWarningsAsErrors>true</TreatWarningsAsErrors>',
        'Classify missing, malformed, and out-of-bounds readings without throwing',
        'Emit both a human-readable table and a JSON summary built with raw strings',
      ],
    },
    {
      id: 'immutable-ledger-diff-engine',
      title: 'Immutable record snapshot diff and audit engine',
      level: 'core',
      pitch:
        'Compare two inventory or ledger snapshots modeled with readonly record structs and record classes, computing added, removed, and modified entries cleanly. Support generic INumber<T> tolerance thresholds for numeric delta reporting.',
      skills: ['records and readonly record structs', 'INumber<T> generic math', 'xUnit [Theory] tests'],
      milestones: [
        'Model immutable items and snapshots using records and required init properties',
        'Detect additions, removals, and numeric deltas exceeding a generic tolerance',
        'Verify equality, hashing, and edge cases across xUnit [Theory] datasets',
      ],
    },
    {
      id: 'linq-transit-analytics',
      title: 'LINQ timetable delay and route analytics library',
      level: 'core',
      pitch:
        'Analyze public-transit departure logs using composable LINQ pipelines to identify peak congestion hours, average delays per route, and missed transfers. Ensure single materialization and deterministic resource cleanup via IDisposable.',
      skills: ['LINQ GroupBy/SelectMany', 'single materialization', 'IDisposable StreamReader'],
      milestones: [
        'Load transit schedules and real departure logs via using-scoped readers',
        'Aggregate per-route delay percentiles without re-enumerating IEnumerable queries',
        'Cover empty routes, midnight wrap-around, and cancelled trips in xUnit tests',
      ],
    },
    {
      id: 'di-tested-task-scheduler',
      title: 'DI-wired token-bucket rate limiter and scheduler',
      level: 'core',
      pitch:
        'Design a clean, testable token-bucket rate limiter and recurring job scheduler wired via Microsoft.Extensions.DependencyInjection and .NET TimeProvider. Prove exact refill rates, burst limits, and expiration timing instantaneously with a fake clock.',
      skills: ['Dependency Injection lifetimes', 'TimeProvider determinism', 'xUnit testing'],
      milestones: [
        'Implement thread-safe token refill logic driven exclusively by TimeProvider',
        'Register services with validated DI scopes and zero captive dependencies',
        'Test burst exhaustion, partial refill, and clock jumps deterministically in xUnit',
      ],
    },
    {
      id: 'bounded-channel-log-ingestor',
      title: 'Backpressured multi-stage Channel log ingestion pipeline',
      level: 'advanced',
      pitch:
        'Stream high-volume log events through IAsyncEnumerable readers into bounded System.Threading.Channels stages (parse -> enrich -> batch write) with explicit slow-consumer policies. Wire CancellationToken propagation for clean zero-loss drain on SIGINT.',
      skills: ['Channel.CreateBounded', 'IAsyncEnumerable streaming', 'CancellationToken drain'],
      milestones: [
        'Connect producer, parser, and batching sink stages with bounded Channels',
        'Demonstrate Wait vs DropOldest backpressure policies under simulated sink latency',
        'Verify clean shutdown drains all accepted items without hanging or leaking handles',
      ],
    },
    {
      id: 'zero-alloc-span-resp-parser',
      title: 'Zero-allocation Redis RESP3 / binary frame parser with PipeReader',
      level: 'advanced',
      pitch:
        'Implement a streaming wire-protocol parser using System.IO.Pipelines, ReadOnlySequence<byte>, and ReadOnlySpan<byte> that handles arbitrarily split TCP packets without allocating intermediate strings or arrays. Verify allocation counts under BenchmarkDotNet.',
      skills: ['System.IO.Pipelines', 'ReadOnlySpan<byte> parsing', 'ArrayPool<byte>'],
      milestones: [
        'Parse fragmented and coalesced multi-frame buffers via PipeReader and SequenceReader',
        'Handle bulk strings, arrays, and protocol errors with zero per-token string allocations',
        'Fuzz with random 1-byte and 7-byte TCP chunk splits and measure allocations',
      ],
    },
    {
      id: 'minimal-api-url-shortener',
      title: 'ASP.NET Core Minimal API with BackgroundService analytics',
      level: 'advanced',
      pitch:
        'Build a fast URL shortener and click-analytics API with ASP.NET Core Minimal APIs, source-generated System.Text.Json, SQLite persistence, and an asynchronous Channel -> BackgroundService click-batching writer. Test routes end-to-end with WebApplicationFactory.',
      skills: ['ASP.NET Core Minimal APIs', 'source-generated System.Text.Json', 'BackgroundService + WebApplicationFactory'],
      milestones: [
        'Expose typed Create/Redirect/Stats endpoints with ProblemDetails validation errors',
        'Offload click-event persistence to a bounded Channel drained by a BackgroundService',
        'Verify concurrency, 404s, and graceful shutdown drain via WebApplicationFactory tests',
      ],
      stretch: 'Publish the entire API as a Native AOT container image under 30 MB.',
    },
    {
      id: 'roslyn-auto-mapper-generator',
      title: 'Roslyn IIncrementalGenerator compile-time DTO mapper',
      level: 'expert',
      pitch:
        'Author a real Roslyn incremental source generator that discovers [MapTo(typeof(Target))] attributes and emits fast, strongly typed mapping methods with compile-time diagnostics for unmapped properties. Benchmark generated code against reflection mappers in BenchmarkDotNet.',
      skills: ['Roslyn IIncrementalGenerator', 'compile-time Diagnostics', 'BenchmarkDotNet'],
      milestones: [
        'Use ForAttributeWithMetadataName with equatable data models for IDE cache stability',
        'Emit C# diagnostics (warning/error) when target properties have no matching source',
        'Verify generated source via unit tests and confirm zero runtime allocation in benchmarks',
      ],
    },
    {
      id: 'simd-and-aot-binary-telemetry-engine',
      title: 'Native AOT SIMD telemetry codec and profiling workbench',
      level: 'expert',
      pitch:
        'Build an AOT-compatible, NuGet-packaged binary sensor codec accelerated with Vector256<T> SIMD and SearchValues<byte>, accompanied by DOTNET_JitDisasm notes and BenchmarkDotNet + dotnet-counters reports. Ship a standalone Native AOT CLI binary.',
      skills: ['Vector256<T> SIMD', 'PublishAot and IL trimming', 'dotnet-counters and BenchmarkDotNet'],
      milestones: [
        'Implement scalar and Vector256<T> decoding/aggregation kernels with bit-exact parity',
        'Resolve all IL trimming warnings and publish a Native AOT executable',
        'Document cold-start time, throughput (GB/s), and GC allocation rate vs JIT mode',
      ],
    },
  ],
  books: [
    {
      title: 'C# 12 in a Nutshell',
      author: 'Joseph Albahari',
      kind: 'book',
      note: 'Comprehensive, crystal-clear reference covering every C# feature, LINQ, concurrency, spans, and CLR internals.',
    },
    {
      title: 'C# in Depth (4th Edition)',
      author: 'Jon Skeet',
      kind: 'book',
      note: 'Deep, authoritative tour of how C# generics, iterators, async/await, and modern language features actually work.',
    },
    {
      title: 'CLR via C# (4th Edition)',
      author: 'Jeffrey Richter',
      kind: 'book',
      note: 'Classic deep dive into the .NET type system, garbage collector, threading, and runtime execution model.',
    },
    {
      title: 'Pro .NET Memory Management (2nd Edition)',
      author: 'Konrad Kokosa',
      kind: 'book',
      note: 'Unmatched engineering guide to GC generations, LOH/POH, Span<T>, zero-allocation idioms, and diagnostics.',
    },
  ],
  resources: [
    {
      title: 'Microsoft C# & .NET Documentation',
      url: 'https://learn.microsoft.com/en-us/dotnet/csharp/',
      kind: 'docs',
      free: true,
      note: 'Official language guide, API reference, ASP.NET Core docs, and performance best practices.',
    },
    {
      title: 'SharpLab',
      url: 'https://sharplab.io/',
      kind: 'tool',
      free: true,
      note: 'Interactive browser playground displaying lowered C#, CIL bytecode, and live RyuJIT x86-64/ARM64 assembly.',
    },
    {
      title: 'BenchmarkDotNet Documentation',
      url: 'https://benchmarkdotnet.org/',
      kind: 'tool',
      free: true,
      note: 'Standard .NET benchmarking harness with MemoryDiagnoser and JIT disassembler support.',
    },
    {
      title: '.NET Blog (Performance Improvements series)',
      url: 'https://devblogs.microsoft.com/dotnet/',
      kind: 'article',
      free: true,
      note: 'Deep engineering posts by Stephen Toub and the .NET team on JIT, SIMD, Span, and runtime internals.',
    },
    {
      title: 'Exercism C# Track',
      url: 'https://exercism.org/tracks/csharp',
      kind: 'practice',
      free: true,
      note: 'Structured exercises with xUnit test suites and mentoring for idiomatic modern C#.',
    },
  ],
}
