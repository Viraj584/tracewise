import type { Language } from '../schema'

export const language: Language = {
  id: 'swift',
  name: 'Swift',
  family: 'mobile',
  year: 2014,
  creators: 'Chris Lattner and Apple',
  paradigms: ['protocol-oriented', 'object-oriented', 'functional', 'value-oriented'],
  typing: 'static, strong, inferred, ownership-aware',
  usedFor: ['iOS, macOS, and visionOS apps', 'native cross-platform libraries', 'high-efficiency Linux server services', 'systems and C/C++ interop'],
  tagline: 'Combine copy-on-write value semantics, data-race-safe actors, and ~Copyable ownership in a compiled native language.',
  hello: {
    lang: 'swift',
    code: 'print("Hello from Swift")',
  },
  visual: 'ownership-borrow',
  related: ['objective-c', 'rust', 'kotlin', 'cpp', 'arm-assembly'],
  stages: [
    {
      level: 'foundation',
      title: 'Values, Optionals, Unicode Strings, and SwiftPM',
      goal: 'Build and test SwiftPM packages using strict value types, safe Optional unwrapping, Unicode-correct String indexing, and expressive collections.',
      lessons: [
        {
          id: 'swiftpm-let-var-and-types',
          title: 'SwiftPM workflow, let vs var, and checked numeric types',
          summary:
            'Swift compiles directly to native machine code via LLVM and manages builds and tests cleanly through Swift Package Manager (swift package init, swift run, swift test) on both macOS and Linux. Default to immutable let bindings and remember Swift never performs implicit numeric conversions—adding an Int to a Double requires explicit Double(n). Unlike C where signed overflow is undefined behavior, Swift integer arithmetic traps cleanly on overflow unless you explicitly opt into wrapping operators (&+, &-).',
          topics: ['swift package init / run / test', 'let immutability vs var', 'explicit numeric conversions', 'trapping overflow vs &+ wrapping ops', 'string interpolation and multi-line strings'],
          snippet: {
            lang: 'swift',
            code: 'let samples = 4\nlet sum = 13.5\nlet avg = sum / Double(samples) // explicit conversion required\nprint("Average over \\(samples) samples: \\(avg)")',
            caption: 'Swift forbids silent numeric coercions and traps integer overflow by default.',
          },
          practice:
            'Initialize an executable package with swift package init --type executable, write a checked unit converter handling Int and Double conversions explicitly, and observe what Int8.max + 1 versus Int8.max &+ 1 does.',
        },
        {
          id: 'optionals-guard-and-chaining',
          title: 'Optionals, guard let early exits, and avoiding force unwraps',
          summary:
            'In Swift, absence is represented by a real algebraic enum Optional<Wrapped> (written T?), making it impossible to use a potentially nil value without unwrapping it first. Prefer guard let at the top of a function to exit early and keep the happy path unindented, paired with optional chaining (?.) and nil-coalescing (??). Never scatter force unwraps (!) across production code—a single unexpected nil crashes the entire app with a fatal error.',
          topics: ['Optional<T> (.some / .none)', 'if let and shorthand shadowing', 'guard let early-exit pattern', 'optional chaining (?.) and ?? fallback', 'why force unwrap (!) crashes apps'],
          snippet: {
            lang: 'swift',
            code: 'func parsePort(_ raw: String?) -> Int {\n    guard let text = raw?.trimmingCharacters(in: .whitespaces),\n          let port = Int(text),\n          (1...65535).contains(port) else {\n        return 8080\n    }\n    return port\n}',
            caption: 'guard let chains unwrap and validate multiple conditions while keeping the main body flat.',
          },
          practice:
            'Write a CLI flag parser taking [String: String] that validates host, port, and retry count using guard let and ?? with zero ! force unwraps.',
        },
        {
          id: 'unicode-strings-and-graphemes',
          title: 'Unicode-correct Strings, Characters, and Substring lifetime',
          summary:
            'Swift deliberately forbids integer subscripting like s[0] because a user-perceived Character (an extended grapheme cluster such as a flag emoji or accented letter) can span multiple variable-length UTF-8 bytes and Unicode scalars. Navigate strings via String.Index, or inspect .utf8 and .unicodeScalars views when parsing ASCII protocols at O(1) byte speed. Watch a subtle memory trap: slicing a String yields a Substring that keeps the entire parent String buffer alive in memory until converted with String(slice).',
          topics: ['Character extended grapheme clusters', 'String.Index and index(_:offsetBy:)', '.utf8 and .unicodeScalars views', 'Substring backing-buffer retention trap', 'prefix, dropFirst, and split'],
          snippet: {
            lang: 'swift',
            code: 'let word = "cafe\\u{0301}" // "e" + combining acute accent\nprint(word.count)                // 4 grapheme clusters (Characters)\nprint(word.unicodeScalars.count) // 5 scalars\nprint(word.utf8.count)           // 6 UTF-8 bytes',
            caption: 'Character counts user-visible graphemes accurately while .utf8 exposes raw byte length.',
          },
          practice:
            'Inspect a multilingual dataset containing combining accents, emoji ZWJ sequences, and CJK text, reporting Character, unicodeScalars, and UTF-8 byte counts side-by-side.',
        },
        {
          id: 'functions-argument-labels-and-closures',
          title: 'Argument labels, inout parameters, and trailing closures',
          summary:
            'Swift functions distinguish external argument labels (read at the call site for prose-like clarity, such as copy(from: src, to: dst)) from internal parameter names, using _ when a label would be redundant. Functions are first-class closures supporting trailing-closure syntax and shorthand arguments ($0, $1) for crisp higher-order pipelines. When mutating a caller\'s value in place, mark the parameter inout and pass &variable explicitly so mutation is visible at the call site.',
          topics: ['external argument labels vs internal names', 'omitting labels with _', 'default parameters and inout (&)', 'trailing closures and $0 shorthand', 'single-expression implicit return'],
          snippet: {
            lang: 'swift',
            code: 'func clamp(_ value: inout Int, to range: ClosedRange<Int>) {\n    if value < range.lowerBound { value = range.lowerBound }\n    if value > range.upperBound { value = range.upperBound }\n}\nvar level = 140\nclamp(&level, to: 0...100) // level == 100',
            caption: 'External labels (to:) and explicit & call-site syntax make mutation unmistakable.',
          },
          practice:
            'Design a small geometry API following Swift API Design Guidelines (fluent call-site argument labels) with mutating/inout and non-mutating variants.',
        },
        {
          id: 'value-collections-and-ranges',
          title: 'Value-semantic collections (Array, Dictionary, Set) and ranges',
          summary:
            'Unlike Java, Python, or C#, Swift\'s Array, Dictionary, and Set are value types (structs): assigning var b = a logically copies the collection so mutating b never silently alters a, while copy-on-write avoids physical copying until a mutation actually happens. Master dictionary default subscripts (counts[word, default: 0] += 1), half-open (0..<n) vs closed (1...n) ranges, and standard transformations like map, compactMap, flatMap, and reduce(into:). Using reduce(into:) instead of reduce(_:_:) avoids O(n^2) quadratic array copying.',
          topics: ['Array, Dictionary, Set value semantics', 'dict[key, default:] += 1 idiom', 'compactMap vs map and flatMap', 'reduce(into:) avoiding quadratic copies', 'half-open (..<) vs closed (...) ranges'],
          snippet: {
            lang: 'swift',
            code: 'let inputs = ["10", "oops", "25", "10"]\nlet freq = inputs.compactMap(Int.init).reduce(into: [Int: Int]()) { acc, n in\n    acc[n, default: 0] += 1\n} // [10: 2, 25: 1]',
            caption: 'compactMap drops nil parses and reduce(into:) mutates one dictionary in place cleanly.',
          },
          practice:
            'Parse a list of raw sensor tags into grouped frequency and average tables using compactMap, Dictionary(grouping:by:), and reduce(into:).',
        },
        {
          id: 'control-flow-and-pattern-matching',
          title: 'Exhaustive switch, pattern matching, and defer cleanup',
          summary:
            'Swift\'s switch statement must cover every possible case, never falls through accidentally between cases, and supports range intervals, tuples, value bindings, and where clauses—and in modern Swift both if and switch can be used directly as expressions. Place cleanup operations like closing files or unlocking resources inside a defer { ... } block immediately after acquisition; defer blocks execute in LIFO order whenever the enclosing scope exits via return, break, or throw.',
          topics: ['exhaustive switch with zero implicit fallthrough', 'switch and if as expressions', 'tuple, range, and where patterns', 'if case let pattern binding', 'LIFO defer scoped cleanup'],
          snippet: {
            lang: 'swift',
            code: 'func describe(status: Int, retryable: Bool) -> String {\n    switch (status, retryable) {\n    case (200..<300, _):        "ok"\n    case (429, true), (500..., true): "retry"\n    case (400..<500, _):        "client-error"\n    default:                    "fatal"\n    }\n}',
            caption: 'Switch expressions match tuples and ranges cleanly without break statements or fallthrough bugs.',
          },
          practice:
            'Write a file-processing helper using defer for handle cleanup and a tuple-matching switch expression covering every status/retry combination.',
        },
      ],
      checkpoint:
        'Build a SwiftPM CLI executable that reads UTF-8 text from stdin or a file, reports grapheme vs scalar vs byte counts, validates optional numeric records with zero force unwraps, and formats grouped statistics.',
    },
    {
      level: 'core',
      title: 'Value semantics, algebraic enums, protocols, and Swift Testing',
      goal: 'Architect clean domains using structs, associated-value enums, protocol-oriented generics (some vs any), typed errors, and modern Swift Testing.',
      lessons: [
        {
          id: 'structs-classes-and-value-semantics',
          title: 'Structs vs classes, mutating methods, and value semantics',
          summary:
            'Swift strongly favors structs over classes: structs give you automatic memberwise initializers, independent copies (eliminating shared mutable aliasing bugs across threads), and stack/inline layout without ARC overhead. Methods that modify a struct\'s stored properties must be marked mutating, and calling them on a let instance is a compile error. Reserve classes (marked final by default for devirtualization) strictly for reference identity, shared caches, deinit-managed handles, or Objective-C/UIKit subclassing.',
          topics: ['struct value semantics vs class identity', 'mutating methods and let immutability', 'memberwise initializers and didSet/willSet', 'marking classes final by default', 'when to choose struct vs class vs actor'],
          snippet: {
            lang: 'swift',
            code: 'struct Meter: Equatable {\n    private(set) var ticks: Int = 0\n    mutating func advance(by n: Int = 1) { ticks += n }\n}\nvar a = Meter(); var b = a\nb.advance(by: 5) // a.ticks is still 0; b.ticks is 5',
            caption: 'Mutating a copied struct never leaks side effects back to the original binding.',
          },
          practice:
            'Model a 2D grid or ledger as a struct with private(set) invariants and mutating updates, and write tests verifying copy independence compared to a reference class.',
        },
        {
          id: 'enums-associated-values-and-codable',
          title: 'Algebraic enums with associated values and Codable',
          summary:
            'Swift enums are full algebraic sum types where every case can attach distinct typed payloads—ideal for network states, AST nodes (using indirect enum for recursive trees), and parser tokens without null fields or class hierarchies. Conforming structs and enums to Equatable, Hashable, and Codable instructs the compiler to synthesize boilerplate equality and JSON serialization automatically. Customize JSON key mappings via a nested CodingKeys enum or explicit encode/decode methods when wire schemas differ from Swift naming.',
          topics: ['enums with associated values', 'indirect enum for recursive ASTs', 'compiler-synthesized Equatable/Hashable', 'Codable, JSONDecoder, JSONEncoder', 'custom CodingKeys and date strategies'],
          snippet: {
            lang: 'swift',
            code: 'indirect enum Expr: Equatable {\n    case num(Double)\n    case add(Expr, Expr)\n    case mul(Expr, Expr)\n\n    func eval() -> Double {\n        switch self {\n        case let .num(v):    v\n        case let .add(a, b): a.eval() + b.eval()\n        case let .mul(a, b): a.eval() * b.eval()\n        }\n    }\n}',
            caption: 'indirect enum models recursive expression trees cleanly with exhaustive switch evaluation.',
          },
          practice:
            'Build an arithmetic AST using indirect enum and a Codable configuration model with custom CodingKeys, testing round-trip JSON encode/decode and malformed-JSON failure handling.',
        },
        {
          id: 'protocols-extensions-and-pop',
          title: 'Protocol-oriented design and the static-dispatch pitfall',
          summary:
            'Swift replaces deep class inheritance trees with protocols and protocol extensions that work seamlessly on structs, enums, and classes alike, using associatedtype for generic family relationships (like Sequence.Element). A famous Swift gotcha catches even experienced developers: methods declared in the protocol body dispatch dynamically through the witness table, whereas helper methods added ONLY in a protocol extension dispatch STATICALLY based on the compile-time type—ignoring overrides on conforming structs when called through a protocol reference!',
          topics: ['protocol requirements and extensions', 'associatedtype and primary associated types', 'conditional conformance (extension Array: ... where)', 'dynamic witness-table vs static extension dispatch', 'composition with ProtocolA & ProtocolB'],
          snippet: {
            lang: 'swift',
            code: 'protocol Priceable {\n    var cents: Int { get }       // dynamically dispatched requirement\n}\nextension Priceable {\n    var dollars: Double { Double(cents) / 100.0 } // shared default helper\n}\nstruct Ticket: Priceable { let cents: Int }',
            caption: 'Put customizable operations in the protocol body and shared derived helpers in the extension.',
          },
          practice:
            'Write a small test demonstrating the static-versus-dynamic dispatch difference for a protocol-extension method not listed in the protocol requirement, then fix it by declaring the requirement.',
        },
        {
          id: 'generics-some-and-any',
          title: 'Generics, opaque types (some), and existential boxes (any)',
          summary:
            'Understanding the difference between some Protocol and any Protocol is central to modern Swift. An opaque type (some Sequence<Int>) preserves one concrete underlying type known to the compiler—enabling static dispatch, specialization, and zero heap boxing—making it the default choice for function parameters and return types. An existential type (any Drawable) wraps heterogeneous concrete values inside a runtime existential container (allocating on the heap if larger than three words), so reach for any only when a collection truly must hold mixed concrete types.',
          topics: ['generic functions and where clauses', 'opaque some Protocol (static, zero-box)', 'existential any Protocol (heterogeneous)', 'primary associated types (some Collection<String>)', 'existential container 3-word inline buffer'],
          snippet: {
            lang: 'swift',
            code: '// Zero-cost generic parameter via opaque "some" syntax\nfunc totalCents(in items: some Collection<any Priceable>) -> Int {\n    items.reduce(0) { $0 + $1.cents }\n}\n// Static return type hidden behind protocol interface\nfunc defaultIds() -> some Sequence<Int> { 1...100 }',
            caption: 'Use some for single-type static polymorphism and any only for heterogeneous collections.',
          },
          practice:
            'Refactor a protocol-typed API using any Collection into primary-associated-type some Collection<Element>, explaining where heterogeneous storage still requires any.',
        },
        {
          id: 'error-handling-throws-and-typed-throws',
          title: 'Structured errors, throws, Result, and Swift 6 typed throws',
          summary:
            'Swift\'s error handling uses explicit propagation markers (try) on every throwing call—giving you the safety of visible error paths without hidden stack-unwinding exceptions—while keeping the normal return path clean. Model domain errors as descriptive enums conforming to Error, use Result<T, E> when storing or passing outcomes asynchronously, and adopt Swift 6 typed throws (func parse(...) throws(ParseError) -> AST) in low-level libraries and embedded code where callers benefit from exhaustive catch matching.',
          topics: ['Error enum hierarchies', 'throws, do/try/catch, try?, rethrows', 'Result<Success, Failure> value wrapper', 'Swift 6 typed throws (throws(MyError))', 'precondition/fatalError vs recoverable throws'],
          snippet: {
            lang: 'swift',
            code: 'enum ConfigError: Error, Equatable { case missingKey(String), badInt(String) }\n\nfunc readInt(_ key: String, from env: [String: String]) throws(ConfigError) -> Int {\n    guard let raw = env[key] else { throw .missingKey(key) }\n    guard let val = Int(raw) else { throw .badInt(raw) }\n    return val\n}',
            caption: 'Swift 6 typed throws lets callers catch ConfigError cases exhaustively without a wildcard catch.',
          },
          practice:
            'Build a config or packet parser using typed throws(MyError) and write tests catching every single error case exhaustively without a default catch block.',
        },
        {
          id: 'swift-testing-and-xctest',
          title: 'Unit and parameterized testing with Swift Testing and XCTest',
          summary:
            'Swift 6 ships the modern Testing package alongside classic XCTest, replacing verbose XCTAssertEqual macros with @Test functions, parameterized arguments: [...], #expect(expr) with rich automatic failure diffs, and #require to unwrap optionals cleanly inside tests. Because structs and pure enums require zero mocking frameworks, design core domain modules with injected protocol dependencies so swift test executes hundreds of tests in under a second on both macOS and Linux.',
          topics: ['import Testing (@Test, @Suite)', '#expect and #require macros', 'parameterized @Test(arguments:)', 'XCTest interoperability and swift test', 'protocol fakes over heavy mocking'],
          snippet: {
            lang: 'swift',
            code: 'import Testing\n\n@Test("Rejects out-of-range ports", arguments: [-1, 0, 65536, 99999])\nfunc rejectsInvalidPorts(port: Int) {\n    #expect(parsePort("\\(port)") == 8080)\n}',
            caption: 'Swift Testing\'s @Test(arguments:) runs each input as an independent test case with rich diffs.',
          },
          practice:
            'Create a test target in SwiftPM using @Test, #expect, #require, and parameterized arguments covering valid, boundary, and error paths of your domain library.',
        },
      ],
      checkpoint:
        'Build a SwiftPM library modeling a transit-fare or order engine using value-semantic structs, recursive/associated-value enums, Codable JSON persistence, typed throws, and a parameterized Swift Testing suite passing via swift test.',
    },
    {
      level: 'advanced',
      title: 'ARC lifetimes, Swift 6 concurrency, actors, and macros',
      goal: 'Eliminate ARC retain cycles, build data-race-free concurrent systems with actors and TaskGroups, stream via AsyncSequence, and implement custom copy-on-write and macros.',
      lessons: [
        {
          id: 'arc-retain-cycles-and-capture-lists',
          title: 'ARC reference counting, retain cycles, and closure capture lists',
          summary:
            'Swift manages class memory deterministically using Automatic Reference Counting (ARC)—deallocating objects and running deinit the exact moment their strong reference count hits zero, with zero stop-the-world GC pauses. However, two classes pointing strongly to each other (parent <-> child, or object -> escaping closure -> self) form a retain cycle that leaks forever. Break cycles using weak (becomes nil safely when deallocated) or unowned (non-optional, crashes if accessed after deallocation—use only when the target is guaranteed to outlive the referrer), and verify deinit actually fires in unit tests.',
          topics: ['ARC deterministic deinit', 'strong reference cycles in classes & closures', '[weak self] vs [unowned self] capture lists', 'weak delegate and parent back-references', 'testing deallocation with weak assertions'],
          snippet: {
            lang: 'swift',
            code: 'final class TimerHandle {\n    var onTick: (() -> Void)?\n    deinit { print("TimerHandle freed") }\n}\nfinal class Watcher {\n    let timer = TimerHandle()\n    func start() {\n        timer.onTick = { [weak self] in self?.handleTick() } // breaks cycle\n    }\n    func handleTick() {}\n}',
            caption: 'Capturing [weak self] inside escaping closures stored on owned objects prevents permanent leaks.',
          },
          practice:
            'Construct a deliberate class-to-closure retain cycle, write a test using weak var probe asserting probe == nil fails, then break the cycle with [weak self] and watch the test pass.',
        },
        {
          id: 'async-await-and-structured-concurrency',
          title: 'Structured concurrency, async let, and TaskGroup cancellation',
          summary:
            'Swift Concurrency runs async tasks on a cooperative thread pool sized to CPU core count—never block those threads with sleep(), semaphores, or synchronous locks, or you will starve the entire app. Prefer structured concurrency (async let for fixed fan-out and withThrowingTaskGroup for dynamic fan-out) over unstructured Task { } because structured parents automatically cancel all child tasks on error or scope exit. Cancellation is cooperative: check Task.checkCancellation() or Task.isCancelled inside loops and react promptly with withTaskCancellationHandler.',
          topics: ['cooperative thread pool (never block!)', 'async let fixed parallel fan-out', 'withThrowingTaskGroup dynamic concurrency', 'cooperative Task.checkCancellation()', 'withTaskCancellationHandler cleanup'],
          snippet: {
            lang: 'swift',
            code: 'func fetchAll(_ urls: [URL]) async throws -> [URL: Int] {\n    try await withThrowingTaskGroup(of: (URL, Int).self) { group in\n        for url in urls { group.addTask { (url, try await fetchSize(url)) } }\n        var out: [URL: Int] = [:]\n        for try await (url, size) in group { out[url] = size }\n        return out\n    }\n}',
            caption: 'withThrowingTaskGroup runs bounded child tasks and cancels remaining siblings if any throws.',
          },
          practice:
            'Implement a concurrent file-hasher with withThrowingTaskGroup capped to 4 in-flight child tasks at a time, verifying cancellation stops pending work cleanly.',
        },
        {
          id: 'actors-reentrancy-and-sendable',
          title: 'Actors, the reentrancy trap, Sendable, and @MainActor',
          summary:
            'An actor protects its mutable stored properties with compiler-enforced isolation so only one task executes inside it at a time, eliminating classic data races under Swift 6 strict concurrency checking. The single most important actor pitfall is REENTRANCY: whenever an actor method suspends at an await, other callers can enter the actor and mutate state before the first method resumes! Always re-validate assumptions after an await (or store in-flight Task handles in a dictionary to coalesce duplicate fetches), and mark cross-isolation value types Sendable.',
          topics: ['actor isolation and nonisolated members', 'actor reentrancy across await points', 'in-flight Task coalescing cache pattern', 'Sendable and Swift 6 data-race safety', '@MainActor UI isolation'],
          snippet: {
            lang: 'swift',
            code: 'actor ImageCache {\n    private enum Entry { case inProgress(Task<Data, Error>), ready(Data) }\n    private var cache: [URL: Entry] = [:]\n    func load(_ url: URL) async throws -> Data {\n        if case let .ready(d) = cache[url] { return d }\n        if case let .inProgress(t) = cache[url] { return try await t.value }\n        let task = Task { try await download(url) }\n        cache[url] = .inProgress(task) // stored BEFORE await to prevent duplicate work!\n        let data = try await task.value; cache[url] = .ready(data); return data\n    }\n}',
            caption: 'Storing the in-flight Task before awaiting makes the actor reentrancy-safe under concurrent misses.',
          },
          practice:
            'Build the actor ImageCache above with a mock download counter and prove with a 50-task concurrent TaskGroup test that duplicate requests for the same URL trigger exactly one download.',
        },
        {
          id: 'asyncsequence-and-asyncstream',
          title: 'AsyncSequence, AsyncStream, and backpressured event bridging',
          summary:
            'AsyncSequence is the asynchronous counterpart to Sequence, letting you consume lines from files, WebSocket frames, or notifications with clean for try await loops. Bridge legacy delegate or callback APIs into Swift Concurrency using AsyncStream.makeStream(bufferingPolicy:), choosing .bufferingNewest(n) or .bufferingOldest(n) explicitly rather than unbounded buffers that can OOM under slow consumers. Always assign continuation.onTermination to tear down timers or sockets the instant the consumer breaks out of the loop or cancels.',
          topics: ['AsyncSequence and for try await', 'AsyncStream.makeStream(bufferingPolicy:)', 'AsyncThrowingStream error propagation', 'onTermination resource cleanup', 'swift-async-algorithms (debounce, merge)'],
          snippet: {
            lang: 'swift',
            code: 'func tickStream(count: Int) -> AsyncStream<Int> {\n    AsyncStream(bufferingPolicy: .bufferingNewest(4)) { cont in\n        let task = Task {\n            for i in 1...count { try? await Task.sleep(for: .milliseconds(50)); cont.yield(i) }\n            cont.finish()\n        }\n        cont.onTermination = { _ in task.cancel() }\n    }\n}',
            caption: 'Wiring onTermination ensures cancelling the consumer stops the background producer immediately.',
          },
          practice:
            'Build an AsyncThrowingStream file/log tailer with bounded bufferingPolicy and verify that breaking out of for try await triggers onTermination and closes the underlying handle.',
        },
        {
          id: 'collections-lazy-and-copy-on-write',
          title: 'Custom Sequences, lazy pipelines, and copy-on-write structs',
          summary:
            'Standard Array chains allocate an intermediate array at every .map and .filter; inserting .lazy fuses transformations into a pull pipeline ideal for large ranges or .prefix(k) short-circuits. When building your own high-performance value-semantic data structure backed by a reference buffer (such as a ring buffer or small tree), implement Copy-on-Write (CoW) manually by checking isKnownUniquelyReferenced(&storage) before mutating—copying the backing class only when two structs actually share it.',
          topics: ['Sequence / IteratorProtocol / Collection', '.lazy view composition', 'isKnownUniquelyReferenced(&storage) CoW', 'reference-buffer struct wrapper pattern', 'avoiding accidental extra retains breaking CoW'],
          snippet: {
            lang: 'swift',
            code: 'struct BoxedBuffer<T> {\n    private final class Storage { var items: [T]; init(_ i: [T]) { items = i } }\n    private var storage: Storage\n    init(_ items: [T]) { storage = Storage(items) }\n    mutating func append(_ x: T) {\n        if !isKnownUniquelyReferenced(&storage) { storage = Storage(storage.items) }\n        storage.items.append(x)\n    }\n}',
            caption: 'isKnownUniquelyReferenced gives custom structs O(1) copies with in-place mutation when uniquely owned.',
          },
          practice:
            'Add an allocation counter to BoxedBuffer and write unit tests proving single-owner appends allocate zero copies while mutating a shared copy triggers exactly one clone.',
        },
        {
          id: 'property-wrappers-result-builders-and-macros',
          title: 'Result builders, property wrappers, and Swift compile-time macros',
          summary:
            'Declarative Swift DSLs like SwiftUI and Swift HTML/SQL builders rest on @resultBuilder (translating statement blocks into buildBlock/buildOptional/buildEither calls) and @propertyWrapper (encapsulating reusable state or clamping logic). Swift 5.9+ also introduced hygienic, compiler-checked macros built on SwiftSyntax (@Observable, #URL, #expect) that expand directly into inspectable Swift ASTs at compile time—eliminating runtime reflection and ObjC dynamic-dispatch hacks.',
          topics: ['@resultBuilder declarative DSLs', '@propertyWrapper wrappedValue & projectedValue', 'freestanding (#) vs attached (@) macros', 'SwiftSyntax macro expansion and diagnostics', 'inspecting macro expansion in Xcode/SwiftPM'],
          practice:
            'Write a small @resultBuilder for constructing structured Markdown or HTML documents supporting if/else and for-in blocks, and verify its output with Swift Testing.',
        },
      ],
      checkpoint:
        'Build a Swift 6 strict-concurrency package combining a reentrancy-safe actor cache, bounded TaskGroup worker pool, AsyncStream event pipeline with onTermination cleanup, and a custom CoW collection verified for zero retain cycles.',
    },
    {
      level: 'expert',
      title: 'Noncopyable ownership, SIL, unsafe memory, C++ interop, and profiling',
      goal: 'Enforce linear resource lifetimes with ~Copyable, read SIL disassembly to verify specialization, interoperate with C/C++, and profile Swift on macOS and Linux.',
      lessons: [
        {
          id: 'noncopyable-types-and-borrowing',
          title: 'Noncopyable (~Copyable) types, borrowing, and consuming ownership',
          summary:
            'Swift 5.9 and 6 introduced first-class ownership control: declaring struct FileDescriptor: ~Copyable forbids implicit copies of a value type, enables a guaranteed deinit right on a stack-allocated struct (with zero ARC overhead!), and prevents use-after-close bugs at compile time. Pair ~Copyable with consuming parameters (transferring ownership cleanly) and borrowing parameters (lending read-only access without retain/release traffic) to achieve Rust-grade resource safety directly in Swift.',
          topics: ['~Copyable noncopyable structs and enums', 'stack-allocated struct deinit', 'consuming, borrowing, and inout modifiers', 'consume operator explicit move', 'discard self in consuming close() methods'],
          snippet: {
            lang: 'swift',
            code: 'struct OwnedFD: ~Copyable {\n    private let fd: Int32\n    init(fd: Int32) { self.fd = fd }\n    borrowing func raw() -> Int32 { fd }\n    consuming func closeNow() { /* close(fd); */ discard self }\n    deinit { /* close(fd) automatically if not consumed! */ }\n}',
            caption: '~Copyable structs guarantee single ownership and deterministic cleanup without heap allocation or ARC.',
          },
          practice:
            'Wrap a POSIX file descriptor (open/read/close) in a ~Copyable struct with borrowing read and consuming close methods, confirming the compiler rejects double-close or post-close reads.',
        },
        {
          id: 'sil-specialization-and-witness-tables',
          title: 'Reading SIL, generic specialization, and eliminating ARC traffic',
          summary:
            'Before LLVM generates machine code, swiftc lowers Swift into Swift Intermediate Language (SIL), a high-level SSA IR that preserves Swift types, ARC retains/releases, and protocol witness dispatch. Running swiftc -O -emit-sil lets you confirm whether generics specialized cleanly into concrete loops, whether whole-module optimization removed dynamic dispatch, and whether hidden strong_retain / strong_release pairs remain inside hot loops. Across module boundaries, mark tiny hot functions @inlinable and stable value types @frozen only when ABI stability permits.',
          topics: ['swiftc -O -emit-sil inspection', 'generic specialization vs witness tables', 'spotting strong_retain/strong_release in SIL', '-whole-module-optimization (WMO)', '@inlinable and @frozen ABI trade-offs'],
          snippet: {
            lang: 'swift',
            code: '// Inspect specialization: swiftc -O -emit-sil Demo.swift | swift demangle\n@inlinable\npublic func dot<T: Numeric>(_ a: [T], _ b: [T]) -> T {\n    zip(a, b).reduce(0) { $0 + $1.0 * $1.1 }\n}',
            caption: '@inlinable exposes a generic body across module boundaries so callers can specialize it for Double or Int.',
          },
          practice:
            'Emit SIL for a generic sum function with and without -O and pipe through swift demangle to compare witness-table dispatch against specialized integer arithmetic.',
        },
        {
          id: 'unsafe-pointers-and-inline-buffers',
          title: 'UnsafeBufferPointer, raw bytes, and strict aliasing rules',
          summary:
            'For binary file codecs, cryptography, or image filters, Swift\'s unsafe pointer family (UnsafeBufferPointer<T>, UnsafeRawBufferPointer, UnsafeMutableRawPointer) offers C-speed contiguous memory access scoped cleanly inside closures like data.withUnsafeBytes { raw in ... }. Never escape a pointer outside its withUnsafe* closure—the backing buffer can be freed immediately upon return! Also obey Swift\'s strict type-punning rules: read unaligned integers from raw byte streams using raw.loadUnaligned(fromByteOffset:as: UInt32.self) rather than casting pointers directly, which triggers undefined behavior.',
          topics: ['UnsafeRawBufferPointer and withUnsafeBytes', 'pointer lifetime scoping rules', 'loadUnaligned(fromByteOffset:as:) safety', 'withUnsafeTemporaryAllocation stack scratch', 'SIMD4 / SIMD8 / SIMD16 portable vectors'],
          snippet: {
            lang: 'swift',
            code: 'func readBE32(_ bytes: [UInt8], at offset: Int) -> UInt32? {\n    guard offset >= 0, offset + 4 <= bytes.count else { return nil }\n    return bytes.withUnsafeBytes { raw in\n        UInt32(bigEndian: raw.loadUnaligned(fromByteOffset: offset, as: UInt32.self))\n    }\n}',
            caption: 'loadUnaligned reads typed integers safely from arbitrary byte offsets without violating alignment or aliasing.',
          },
          practice:
            'Implement a bounds-checked big-endian binary header decoder using UnsafeRawBufferPointer.loadUnaligned and a portable SIMD4<Float> vector transform, verifying against malformed short buffers.',
        },
        {
          id: 'c-and-cpp-interoperability',
          title: 'Zero-overhead C bridging and bidirectional C++ interop',
          summary:
            'Swift imports C libraries natively via Clang module maps (module.modulemap) with zero FFI marshalling layer—C structs become Swift value types and C functions are callable directly. Since Swift 5.9, enabling .interoperabilityMode(.Cxx) in Package.swift also unlocks direct bidirectional C++ interop (calling C++ methods, templates, and std::vector/std::string natively from Swift, and exposing Swift structs back to C++). Wrap raw C pointers inside ~Copyable Swift structs so callers never forget to invoke the C destroy function.',
          topics: ['SwiftPM systemLibrary and module.modulemap', 'direct C struct and function import', 'Swift 5.9+ C++ interop (.interoperabilityMode(.Cxx))', 'bridging C pointers into ~Copyable wrappers', 'handling C errno and string lifetimes'],
          practice:
            'Create a SwiftPM package with a C target (e.g. a small CRC32 or zlib wrapper) exposed safely through a ~Copyable Swift API and verified via swift test.',
        },
        {
          id: 'profiling-arc-and-allocations',
          title: 'Profiling CPU, ARC overhead, and heap allocations',
          summary:
            'Measure real release builds (swift build -c release) before optimizing: debug builds skip generic specialization, inlining, and ARC elimination, making them an order of magnitude slower than release code. On macOS, use Xcode Instruments (Time Profiler, Allocations, Leaks, and the Swift Concurrency template) to catch retain-cycle leaks, main-actor hangs, and CoW uniqueness breaks (such as mutating a dictionary value via copy-out-and-reassign instead of in-place dict[k]?.append(x)). On Linux, pair perf record / flamegraphs and swift-package-benchmark for continuous regression tracking.',
          topics: ['always profiling -c release builds', 'Instruments: Time Profiler, Allocations, Leaks', 'Swift Concurrency task timeline profiling', 'fixing accidental CoW copies in nested collections', 'Linux perf and benchmark harnesses'],
          practice:
            'Benchmark mutating nested arrays inside a Dictionary by reading/writing back versus mutating through dict[key, default: []].append(x) in release mode, confirming the CoW copy elimination.',
        },
        {
          id: 'swiftpm-architecture-and-server-linux',
          title: 'Multi-module SwiftPM design, access control, and Swift on Linux',
          summary:
            'Large Swift codebases split cleanly into focused SwiftPM targets using five access levels—private, fileprivate, internal, package (shared across targets inside the same package without exposing to external consumers!), and public/open. Beyond Apple platforms, Swift runs natively on Linux servers with low RAM usage and fast startup, powering SwiftNIO event loops, Hummingbird/Vapor HTTP services, and fully static musl Linux binaries via the Static Linux SDK. Enforce strict concurrency (.swiftLanguageMode(.v6)) in Package.swift so data races fail CI automatically.',
          topics: ['package vs internal vs public/open visibility', 'multi-target SwiftPM manifest design', 'Swift 6 language mode strict concurrency', 'SwiftNIO and server-side Swift on Linux', 'Static Linux SDK standalone binaries'],
          practice:
            'Structure a multi-target SwiftPM repository (CoreModel, Codec, CLI, Tests) using package access control and Swift 6 strict concurrency mode, compiling cleanly on Linux or macOS.',
        },
      ],
      checkpoint:
        'Deliver a Swift 6 strict-concurrency SwiftPM library wrapping a ~Copyable native resource or zero-copy UnsafeRawBufferPointer binary codec with SIMD acceleration, SIL inspection notes, and release-mode allocation/throughput benchmarks.',
    },
  ],
  projects: [
    {
      id: 'unicode-grapheme-inspector',
      title: 'Unicode grapheme, scalar, and UTF-8 byte inspector CLI',
      level: 'foundation',
      pitch:
        'Build a SwiftPM CLI that dissects multilingual strings into extended grapheme clusters (Character), Unicode scalar code points, and raw UTF-8/UTF-16 hex bytes. Expose why naive integer indexing corrupts emojis and combining accents.',
      skills: ['String.Index and Character', 'utf8 and unicodeScalars views', 'SwiftPM executable'],
      milestones: [
        'Accept text from CLI args or stdin and display per-grapheme breakdowns',
        'Highlight multi-scalar clusters like combining marks and emoji ZWJ sequences',
        'Verify byte-length and truncation safety without splitting a UTF-8 sequence',
      ],
    },
    {
      id: 'optional-telemetry-formatter',
      title: 'Null-safe sensor telemetry strip and CSV summarizer',
      level: 'foundation',
      pitch:
        'Parse raw sensor logs containing missing, blank, and zero readings using guard let, compactMap, and switch expressions without a single ! force unwrap. Distinguish absent values cleanly from genuine zero measurements in grouped summary tables.',
      skills: ['guard let and Optional chaining', 'reduce(into:) collections', 'switch expressions'],
      milestones: [
        'Validate timestamps, channel IDs, and readings while preserving explicit missing counts',
        'Aggregate per-channel min, max, and averages using reduce(into:)',
        'Test blank, malformed, and zero-value edge cases cleanly with zero crashes',
      ],
    },
    {
      id: 'enum-expression-evaluator',
      title: 'Algebraic indirect-enum expression parser and evaluator',
      level: 'core',
      pitch:
        'Design a calculator and symbolic constant-folder modeled with an indirect enum AST and Swift 6 typed throws(EvalError) for division-by-zero and unbound-variable reporting. Verify algebraic simplification laws with parameterized Swift Testing suites.',
      skills: ['indirect enum ADTs', 'Swift 6 typed throws', 'Swift Testing @Test(arguments:)'],
      milestones: [
        'Tokenize and parse arithmetic expressions with precedence into an indirect enum AST',
        'Implement constant folding and typed-throws evaluation with exact error variants',
        'Verify precedence, division by zero, and simplification invariants via @Test',
      ],
    },
    {
      id: 'codable-protocol-config-engine',
      title: 'Protocol-oriented Codable configuration and migration library',
      level: 'core',
      pitch:
        'Create a reusable configuration loader supporting versioned JSON schemas via Codable, custom CodingKeys, value-semantic structs, and some/any protocol abstractions. Migrate v1 schemas to v2 cleanly while reporting actionable diagnostics on invalid fields.',
      skills: ['Codable and CodingKeys', 'struct value semantics', 'some vs any protocols'],
      milestones: [
        'Decode both v1 and v2 JSON files into a unified validated struct model',
        'Provide protocol-based file and in-memory loaders using opaque some types',
        'Cover missing keys, bad types, and round-trip serialization in Swift Testing',
      ],
    },
    {
      id: 'cow-small-vector-struct',
      title: 'Custom Copy-on-Write (CoW) ring buffer with Collection conformance',
      level: 'core',
      pitch:
        'Implement a generic value-semantic circular buffer conforming to RandomAccessCollection and Sequence, backed by a private reference storage class guarded by isKnownUniquelyReferenced. Prove O(1) copies and zero redundant clones on unique mutation.',
      skills: ['isKnownUniquelyReferenced CoW', 'Collection/Sequence protocols', 'generic constraints'],
      milestones: [
        'Implement push/pop wrap-around indexing and full RandomAccessCollection conformance',
        'Guard every mutating method with isKnownUniquelyReferenced(&storage)',
        'Write unit tests counting physical storage clones under unique vs shared mutations',
      ],
    },
    {
      id: 'actor-coalescing-image-cache',
      title: 'Reentrancy-safe actor cache with Task coalescing and LRU eviction',
      level: 'advanced',
      pitch:
        'Build an async actor-backed asset cache that deduplicates concurrent requests for the same key by storing in-flight Task handles before suspension, enforces an LRU byte cap, and supports graceful cancellation. Compile with Swift 6 strict concurrency enabled.',
      skills: ['actor reentrancy safety', 'in-flight Task deduplication', 'Sendable and Swift 6'],
      milestones: [
        'Store in-flight Task states before every await so concurrent misses share one fetch',
        'Add bounded LRU eviction and clean error removal on failed fetches',
        'Stress-test 100 concurrent callers per key and verify exactly one upstream fetch occurs',
      ],
    },
    {
      id: 'taskgroup-concurrent-site-checker',
      title: 'Bounded TaskGroup link validator and rate-limited crawler',
      level: 'advanced',
      pitch:
        'Create a structured-concurrency CLI that crawls local files or HTTP links using withThrowingTaskGroup capped to N concurrent workers, respecting timeouts and cooperative cancellation on SIGINT. Guarantee zero leaked tasks or retain cycles.',
      skills: ['withThrowingTaskGroup', 'cooperative cancellation', 'ARC cycle avoidance'],
      milestones: [
        'Cap active tasks inside withThrowingTaskGroup by adding a new task as each completes',
        'Wire cooperative cancellation and per-request timeouts cleanly',
        'Verify clean shutdown and zero leaked handles or retain cycles in automated tests',
      ],
    },
    {
      id: 'asyncstream-log-tailer',
      title: 'Backpressured AsyncStream log monitor and alert DSL',
      level: 'advanced',
      pitch:
        'Stream growing log files through an AsyncThrowingStream with bounded bufferingPolicy and onTermination cleanup, matching structured alert rules defined in a custom @resultBuilder DSL. Handle file rotation and consumer cancellation seamlessly.',
      skills: ['AsyncStream bufferingPolicy', 'onTermination cleanup', '@resultBuilder DSL'],
      milestones: [
        'Build a @resultBuilder DSL for declaring pattern and threshold alert rules',
        'Stream appended log lines via AsyncStream with explicit drop/buffer policy',
        'Prove breaking early from for try await cancels the reader and closes file handles',
      ],
      stretch: 'Expose live alert summaries over a local Hummingbird or SwiftNIO HTTP SSE endpoint.',
    },
    {
      id: 'noncopyable-fd-and-mmap-wrapper',
      title: '~Copyable POSIX file & mmap zero-copy scanner via C interop',
      level: 'expert',
      pitch:
        'Bridge POSIX open, fstat, mmap, and munmap cleanly into Swift using ~Copyable structs with guaranteed stack deinit and borrowing byte-slice access. Scan gigabyte files at native speed without ARC overhead or leaked mappings.',
      skills: ['~Copyable and borrowing/consuming', 'C interop (Glibc/Darwin)', 'UnsafeRawBufferPointer'],
      milestones: [
        'Wrap POSIX file descriptors and mmap regions in ~Copyable types with deinit cleanup',
        'Expose safe borrowing UnsafeRawBufferPointer scanning with loadUnaligned helpers',
        'Verify double-close is a compile error and benchmark throughput in -c release mode',
      ],
    },
    {
      id: 'swiftnio-or-sil-binary-codec-pkg',
      title: 'SIMD-accelerated binary telemetry SwiftPM library audited in SIL',
      level: 'expert',
      pitch:
        'Ship a multi-target SwiftPM package implementing a zero-copy binary packet codec and SIMD4/SIMD8 numeric aggregator using package access control, @inlinable hot paths, and SIL disassembly verification. Publish release-mode benchmarks comparing naive vs optimized code.',
      skills: ['SIL (-emit-sil) auditing', 'SIMD8 and UnsafeRawBufferPointer', 'multi-target SwiftPM'],
      milestones: [
        'Separate public API, internal package codec, and benchmark targets cleanly',
        'Audit swiftc -O -emit-sil to confirm generic specialization and zero loop ARC traffic',
        'Document release throughput and allocation savings across 10 MB telemetry streams',
      ],
    },
  ],
  books: [
    {
      title: 'The Swift Programming Language',
      author: 'Apple Inc. and the Swift open-source contributors',
      kind: 'book',
      free: true,
      note: 'Official, continuously updated language guide covering Swift 6 concurrency, ownership, and generics.',
    },
    {
      title: 'Advanced Swift (Updated for Modern Swift)',
      author: 'Chris Eidhof, Ole Begemann, and Airspeed Velocity',
      kind: 'book',
      note: 'Essential deep dive into collections, CoW value semantics, generics, protocols, and Swift internals.',
    },
    {
      title: 'Thinking in SwiftUI',
      author: 'Chris Eidhof and Florian Kugler',
      kind: 'book',
      note: 'Crisp mental model of SwiftUI state, layout, identity, and modern Swift @Observable architecture.',
    },
    {
      title: 'Modern Concurrency in Swift',
      author: 'Marin Todorov',
      kind: 'book',
      note: 'Hands-on guide to async/await, AsyncSequence, TaskGroup, actors, and testing concurrent Swift.',
    },
  ],
  resources: [
    {
      title: 'Swift.org Official Documentation',
      url: 'https://www.swift.org/documentation/',
      kind: 'docs',
      free: true,
      note: 'Central hub for TSPL book, Swift 6 concurrency migration guide, SwiftPM, and Linux SDKs.',
    },
    {
      title: 'Swift Evolution Proposals',
      url: 'https://www.swift.org/swift-evolution/',
      kind: 'docs',
      free: true,
      note: 'Design rationales behind actors, Sendable, typed throws, ~Copyable ownership, and macros.',
    },
    {
      title: 'Swift API Design Guidelines',
      url: 'https://www.swift.org/documentation/api-design-guidelines/',
      kind: 'docs',
      free: true,
      note: 'Official conventions for fluent argument labels, naming mutating pairs, and clarity at the call site.',
    },
    {
      title: 'Swift Package Index',
      url: 'https://swiftpackageindex.com/',
      kind: 'tool',
      free: true,
      note: 'Searchable catalog of SwiftPM libraries with Swift 6 and Linux compatibility matrices.',
    },
    {
      title: 'Exercism Swift Track',
      url: 'https://exercism.org/tracks/swift',
      kind: 'practice',
      free: true,
      note: 'Progressive exercises with automated SwiftPM tests and mentoring for idiomatic Swift.',
    },
  ],
}
