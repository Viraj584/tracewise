import type { Language } from '../schema'

export const language: Language = {
  id: 'dart',
  name: 'Dart',
  family: 'mobile',
  year: 2011,
  creators: 'Lars Bak and Kasper Lund at Google',
  paradigms: ['object-oriented', 'functional', 'asynchronous'],
  typing: 'static, sound null-safe, inferred, reified generics',
  usedFor: ['Flutter cross-platform apps (mobile, desktop, web)', 'fast AOT CLI tools', 'client SDKs and WebAssembly apps', 'Dart backend services'],
  tagline: 'Build responsive apps with sound null safety, Dart 3 records and sealed patterns, isolate parallelism, and native AOT/Wasm builds.',
  hello: {
    lang: 'dart',
    code: "void main() {\n  print('Hello from Dart');\n}",
  },
  visual: 'event-loop',
  related: ['typescript', 'kotlin', 'swift', 'java', 'javascript'],
  stages: [
    {
      level: 'foundation',
      title: 'Sound null safety, collections, records, and Dart CLI',
      goal: 'Build and test Dart CLI tools using sound null safety, declarative collection literals, Dart 3 records, and strict static analysis.',
      lessons: [
        {
          id: 'dart-sdk-final-const-and-types',
          title: 'Dart CLI workflow, final vs const, and core types',
          summary:
            'The Dart SDK bundles everything you need out of the box: dart create scaffolds projects, dart format enforces canonical style, dart analyze catches type/lint bugs, and dart run executes immediately via JIT. Distinguish final (assigned once at runtime) from const (compile-time constant that Dart canonicalizes to a single shared instance in memory—identical(const [1, 2], const [1, 2]) is true!). Remember that on native platforms int is a 64-bit signed integer while on JavaScript web compilation it maps to IEEE-754 doubles.',
          topics: ['dart create, run, format, analyze', 'final runtime vs const compile-time', 'canonicalized const instances', 'int, double, num, String, bool', 'string interpolation and raw r-strings'],
          snippet: {
            lang: 'dart',
            code: 'const defaults = [80, 443]; // canonicalized at compile time\nfinal now = DateTime.now(); // fixed once at runtime\n\nvoid main() {\n  print(\'Ports: $defaults at ${now.toIso8601String()}\');\n}',
            caption: 'Use const for compile-time canonical values and final for single-assignment runtime bindings.',
          },
          practice:
            'Scaffold a console project with dart create, compare identical(const [1], const [1]) against identical([1], [1]), and run dart analyze and dart format --output=none --set-exit-if-changed .',
        },
        {
          id: 'sound-null-safety-and-promotion',
          title: 'Sound null safety, flow promotion, and late pitfalls',
          summary:
            'Dart enforces SOUND null safety: unlike TypeScript or C#, the runtime guarantees a non-nullable String can never hold null, allowing the AOT compiler to emit smaller, faster code without defensive null checks. Handle nullable values cleanly with ?., ??, and ??=, noting that checking if (x != null) promotes local variables automatically—while mutable class fields cannot promote unless they are private and final (or copied into a local variable first). Avoid abusing the ! bang operator and late variables, which merely turn compile-time guarantees back into runtime crashes.',
          topics: ['sound null safety guarantees', '?. safe access and ?? / ??= coalescing', 'local vs private-final field promotion', 'why ! and late hide runtime crashes', 'explicit null guards before use'],
          snippet: {
            lang: 'dart',
            code: 'int normalizedWidth(String? label) {\n  final trimmed = label?.trim();\n  if (trimmed == null || trimmed.isEmpty) return 0;\n  return trimmed.length; // promoted to non-null String\n}',
            caption: 'Copying a nullable field or value into a local final lets Dart flow analysis promote it cleanly.',
          },
          practice:
            'Write a CLI parser that cleans nullable lap-time strings, preserving missing versus zero versus malformed categories with zero ! or late declarations.',
        },
        {
          id: 'functions-named-params-and-tearoffs',
          title: 'Functions, required named parameters, and method tear-offs',
          summary:
            'Dart relies heavily on named parameters ({required int port, int retries = 3}) to make multi-argument calls readable and self-documenting—the exact style powering every Flutter widget constructor. Functions are first-class closures supporting single-expression arrow syntax (=>), and Dart\'s tear-off syntax lets you pass a function or constructor reference directly (items.map(int.tryParse) or names.map(User.new)) instead of wrapping it in a redundant lambda.',
          topics: ['named parameters and required keyword', 'optional positional parameters ([int n = 1])', 'arrow syntax (=>) single expressions', 'function and constructor tear-offs (Foo.new)', 'lexical closures and typedef aliases'],
          snippet: {
            lang: 'dart',
            code: 'int clampPort({required int port, int min = 1, int max = 65535}) =>\n    port.clamp(min, max);\n\nfinal parsed = [\'80\', \'bad\', \'443\'].map(int.tryParse).nonNulls.toList();',
            caption: 'Passing int.tryParse as a tear-off with .nonNulls parses and filters cleanly in one line.',
          },
          practice:
            'Write three text-processing utilities using required named parameters and constructor/method tear-offs, confirming dart analyze flags omitted required arguments at compile time.',
        },
        {
          id: 'collections-spreads-and-control-flow',
          title: 'Collection if/for, spreads, and lazy Iterable chains',
          summary:
            'Dart collection literals support inline collection if, collection for, spread (...), and null-aware spread (...?) operators—building filtered or conditional lists, sets, and maps declaratively without imperative .add() loops. Keep in mind that Iterable methods like map, where, and expand are LAZY: they return a wrapper that recomputes on every iteration unless you materialize once with .toList() or .toSet(). Never confuse {} (an empty Map<dynamic, dynamic>) with <String>{} (an empty Set<String>).',
          topics: ['List, Set, Map literals and <T>{} empty Set', 'collection if and collection for', 'spread (...) and null-aware spread (...?)', 'lazy Iterable chains vs .toList()', 'fold, whereType, and nonNulls'],
          snippet: {
            lang: 'dart',
            code: 'List<String> buildFlags({required bool verbose, List<String>? extra}) => [\n  \'--color\',\n  if (verbose) \'--verbose\',\n  for (final flag in extra ?? const []) flag.trim(),\n];',
            caption: 'Collection if and collection for assemble declarative lists cleanly in a single expression.',
          },
          practice:
            'Construct a CLI argument builder and a filtered frequency table using collection if/for, spreads, and lazy Iterable chains, checking that mutating an unmaterialized source changes a lazy Iterable.',
        },
        {
          id: 'records-and-destructuring',
          title: 'Dart 3 Records and structural pattern destructuring',
          summary:
            'Dart 3 introduced Records—anonymous, immutable, aggregate value types such as (int min, int max) or ({String host, int port}) that automatically implement structural == equality and hashCode without defining a boilerplate class. Records shine for returning multiple typed values from a function or using composite keys in a Map<(int, int), Tile>. Destructure them cleanly via var (lo, hi) = bounds(xs); or directly inside for (final (:host, :port) in endpoints) loops.',
          topics: ['positional and named Records', 'structural equality and hashing on Records', 'multi-value function returns', 'variable and loop destructuring', 'composite Record map keys'],
          snippet: {
            lang: 'dart',
            code: '(int min, int max) bounds(List<int> xs) {\n  var lo = xs.first, hi = xs.first;\n  for (final x in xs) { if (x < lo) lo = x; if (x > hi) hi = x; }\n  return (lo, hi);\n}\nfinal (lo, hi) = bounds([9, 2, 7, 4]);',
            caption: 'Records return multiple strongly typed values with automatic value equality and destructuring.',
          },
          practice:
            'Implement a 2D grid sparse map keyed by (int x, int y) Records and a statistics function returning a named record ({int count, double mean, double min, double max}).',
        },
        {
          id: 'control-flow-and-dart-test',
          title: 'Switch expressions, exceptions with stack traces, and dart test',
          summary:
            'Dart 3 switch expressions match constants, relational ranges (>= 200 && < 300), records, and guards (when) without fall-through bugs. Distinguish Exception (expected recoverable failures like FormatException) from Error (programmer bugs like RangeError that should crash fast), catch specific types with on FormatException catch (e, st), and always propagate original stack traces using rethrow (or Error.throwWithStackTrace) instead of throw e. Write unit tests from day one using package:test and dart test.',
          topics: ['switch expressions and when guards', 'Exception vs Error distinction', 'on Type catch (e, stackTrace) and rethrow', 'package:test group/test/expect matchers', 'throwsA(isA<FormatException>()) assertions'],
          snippet: {
            lang: 'dart',
            code: 'String band(int status) => switch (status) {\n  >= 200 && < 300 => \'ok\',\n  401 || 403      => \'auth\',\n  >= 400 && < 500 => \'client\',\n  >= 500 && < 600 => \'server\',\n  _               => \'unknown\',\n};',
            caption: 'Dart 3 switch expressions combine relational and logical patterns concisely.',
          },
          practice:
            'Write a package:test suite exercising a CSV/number parser with expect, throwsA, and rethrow stack-trace verification.',
        },
      ],
      checkpoint:
        'Build a dart-analyze-clean CLI package with package:test coverage that parses nullable sensor or lap CSV inputs into Dart 3 Records, classifies anomalies with switch expressions, and prints formatted summary tables.',
    },
    {
      level: 'core',
      title: 'Class modifiers, sealed patterns, extension types, and clean packages',
      goal: 'Model exhaustive algebraic domains with sealed classes and patterns, apply mixins and zero-cost extension types, validate JSON safely, and enforce strict analyzer lints.',
      lessons: [
        {
          id: 'constructors-const-and-factories',
          title: 'Constructors, initializer lists, super parameters, and factories',
          summary:
            'Dart constructors offer rich, concise initialization: this.field initializing formals, super.id forwarding, and initializer lists (: assert(port > 0)) that validate invariants BEFORE the constructor body executes. Marking immutable classes with const constructors enables compile-time canonicalization—crucial in Flutter so unchanged widget subtrees short-circuit rebuilds completely. Use factory constructors when you need to validate raw wire input, return a cached instance, or construct a subtype without exposing concrete subclasses.',
          topics: ['initializing formals (this.x) and super.x', 'initializer lists and assert preconditions', 'const constructors for Flutter/canonicalization', 'named constructors (User.fromJson)', 'factory constructors for caching/subtypes'],
          snippet: {
            lang: 'dart',
            code: 'final class Port {\n  final int value;\n  const Port._(this.value);\n  factory Port.parse(String raw) {\n    final n = int.tryParse(raw.trim());\n    if (n == null || n < 1 || n > 65535) throw FormatException(\'Bad port: $raw\');\n    return Port._(n);\n  }\n}',
            caption: 'A private const constructor paired with a validating factory enforces invariants at the boundary.',
          },
          practice:
            'Build an Email and PositiveMoney value type with private constructors, validating factories, and const constructors where appropriate, verified with dart test.',
        },
        {
          id: 'class-modifiers-and-sealed-patterns',
          title: 'Dart 3 class modifiers and exhaustive sealed pattern matching',
          summary:
            'Dart 3 replaced open-by-default inheritance with explicit class modifiers: sealed restricts direct subtypes to the same library and unlocks compiler-enforced exhaustive switching, final prevents external subclassing, interface allows implementing without inheriting, and base requires extending rather than mocking implementation details. Combine sealed class hierarchies with object patterns (case Success(:final data) when data.isNotEmpty => ...) to eliminate fragile is-checks and casts across your domain layer.',
          topics: ['sealed, final, base, interface, mixin class', 'exhaustive switch on sealed hierarchies', 'object destructuring (:final field)', 'if-case single-branch pattern matching', 'modeling typed Result<T, E> outcomes'],
          snippet: {
            lang: 'dart',
            code: 'sealed class LoadState {}\nfinal class Loading extends LoadState {}\nfinal class Ready extends LoadState { final int count; Ready(this.count); }\nfinal class Failed extends LoadState { final String msg; Failed(this.msg); }\n\nString label(LoadState s) => switch (s) {\n  Loading()           => \'loading...\',\n  Ready(:final count) => \'$count items\',\n  Failed(:final msg)  => \'error: $msg\',\n};',
            caption: 'Adding a new LoadState subclass triggers an immediate compile error in every switch expression.',
          },
          practice:
            'Model a transit or network-sync state machine with sealed class states and events, implementing a pure reducer and verifying exhaustive switch errors when adding a variant.',
        },
        {
          id: 'mixins-extensions-and-extension-types',
          title: 'Mixins, static extensions, and zero-cost extension types',
          summary:
            'Dart supports horizontal behavior reuse through mixins (mixin Auditable on Entity), linearized cleanly without diamond-inheritance ambiguity, and static extension methods that add helpers onto existing types (note: like Kotlin, extensions dispatch statically on the declared compile-time type!). Dart 3.3 introduced extension type (extension type const UserId(int value)), a zero-cost compile-time wrapper that prevents mixing UserId with raw int while erasing completely to a bare int at runtime with zero wrapper object allocation.',
          topics: ['mixin and mixin ... on Superclass', 'static extension methods & dispatch rules', 'Dart 3.3 extension type zero-cost wrappers', 'implements representation type selectively', 'when to use extension type vs final class'],
          snippet: {
            lang: 'dart',
            code: 'extension type const Millis(int value) {\n  Millis operator +(Millis other) => Millis(value + other.value);\n  double get seconds => value / 1000.0;\n}\nconst total = Millis(250) + Millis(750); // bare int at runtime!',
            caption: 'extension type enforces distinct domain units at compile time with zero runtime wrapper cost.',
          },
          practice:
            'Create zero-cost extension types for UserId, Cents, and Seconds, proving at compile time they cannot be mixed accidentally while checking identical(UserId(5), 5) at runtime.',
        },
        {
          id: 'generics-and-reified-runtime-types',
          title: 'Reified generics, bounds, and the List covariance pitfall',
          summary:
            'Unlike Java, Dart preserves generic type arguments at runtime (reified generics), so <int>[1, 2] is List<int> evaluates to true and factories can inspect T directly. Constrain type parameters with extends (class Box<T extends Comparable<T>>). Watch out for one notorious Dart quirk: generics are covariant by default, meaning List<int> can be assigned to List<num>—and calling list.add(3.14) compiles cleanly only to throw a runtime TypeError! Guard public APIs with UnmodifiableListView or strict-casts.',
          topics: ['reified runtime generic types', 'generic bounds (<T extends Comparable<T>>)', 'Dart covariant generic pitfall', 'generic methods and typedefs', 'UnmodifiableListView defensive views'],
          snippet: {
            lang: 'dart',
            code: 'T maxOf<T extends Comparable<Object>>(T a, T b) =>\n    a.compareTo(b) >= 0 ? a : b;\n\nvoid main() {\n  final List<num> nums = <int>[1, 2]; // compiles due to covariance!\n  // nums.add(3.5); // throws runtime TypeError!\n}',
            caption: 'Remember that Dart generic containers are covariant, so upcasting a mutable List<int> is dangerous.',
          },
          practice:
            'Write a generic Result<T, E> sealed hierarchy with map/flatMap helpers and a unit test demonstrating Dart\'s runtime TypeError on covariant List mutation.',
        },
        {
          id: 'json-serialization-and-immutable-models',
          title: 'Boundary JSON validation with Dart 3 patterns and codecs',
          summary:
            'dart:convert\'s jsonDecode returns dynamic, which easily leaks unchecked casts throughout an app if handled carelessly. Dart 3 JSON map patterns let you validate structure and field types concisely in one expression—catching missing keys or wrong primitive types at the exact ingestion boundary! For large production schemas, pair immutable models with compile-time code generation (json_serializable or freezed via build_runner) so you avoid runtime reflection completely (which AOT forbids anyway).',
          topics: ['dart:convert jsonDecode/jsonEncode', 'Dart 3 JSON map & list pattern validation', 'isolating dynamic strictly at boundaries', 'json_serializable / build_runner codegen', 'why dart:mirrors is unavailable in AOT'],
          snippet: {
            lang: 'dart',
            code: 'recordOrThrow(Object? raw) => switch (raw) {\n  {\'id\': int id, \'name\': String name, \'tags\': List tags} =>\n    (id: id, name: name, tags: [for (final t in tags) if (t is String) t]),\n  _ => throw const FormatException(\'Invalid payload shape\'),\n};',
            caption: 'Dart 3 map patterns validate JSON keys and runtime value types without verbose manual casts.',
          },
          practice:
            'Build an asset-manifest JSON validator using Dart 3 map/list patterns that rejects wrong field types, missing keys, and duplicate paths with clear FormatException diagnostics.',
        },
        {
          id: 'lints-analysis-options-and-package-layout',
          title: 'Strict analysis_options.yaml, package layout, and dart fix',
          summary:
            'Well-engineered Dart packages put private implementation files under lib/src/ and expose a clean, curated surface through top-level barrel files in lib/ using explicit export ... show .... Harden your analysis_options.yaml beyond the default package:lints by enabling language: strict-casts: true, strict-inference: true, and strict-raw-types: true so implicit dynamic never sneaks into your codebase. Run dart analyze --fatal-infos in CI and use dart fix --apply during SDK upgrades.',
          topics: ['lib/ public barrel vs lib/src/ private', 'export ... show / hide API curation', 'strict-casts, strict-inference, strict-raw-types', 'package:lints and analysis_options.yaml', 'dart fix --apply automated migrations'],
          practice:
            'Enable strict-casts, strict-inference, and strict-raw-types in analysis_options.yaml on a multi-file package organized into lib/ and lib/src/, fixing every surfaced warning cleanly.',
        },
      ],
      checkpoint:
        'Build a strict-mode Dart package (lib/ + lib/src/, strict-casts/inference enabled) implementing a JSON manifest and message validator using sealed classes, Dart 3 patterns, zero-cost extension types, and full package:test coverage.',
    },
    {
      level: 'advanced',
      title: 'Event loop, Futures, Streams, typed data, and Isolates',
      goal: 'Master the Dart event/microtask loop, build leak-free backpressured Stream pipelines, offload CPU work cleanly to Isolates, and manipulate binary data with dart:typed_data.',
      lessons: [
        {
          id: 'event-loop-microtasks-and-futures',
          title: 'Event loop, microtask starvation, and parallel Record .wait',
          summary:
            'Every Dart isolate runs a single-threaded event loop draining two queues: the microtask queue (completed Futures, scheduleMicrotask) and the event queue (I/O, Timers, UI input frames). Because Dart empties the ENTIRE microtask queue before processing the next event-queue item, scheduling unbounded recursive microtasks freezes timers and drops UI frames! For concurrent async calls, prefer Dart 3\'s strongly typed Record .wait extension (final (user, posts) = await (fetchUser(), fetchPosts()).wait;) over untyped Future.wait<Object>, and mark intentional fire-and-forget calls with unawaited().',
          topics: ['microtask queue vs event queue priority', 'microtask starvation of UI/I/O events', 'Dart 3 typed Record .wait concurrency', 'Future.wait and ParallelWaitError', 'unawaited() and unawaited_futures lint'],
          snippet: {
            lang: 'dart',
            code: 'Future<(String, int)> loadSummary() async {\n  // Runs both futures concurrently while keeping distinct static types!\n  final (title, count) = await (fetchTitle(), fetchCount()).wait;\n  return (title, count);\n}',
            caption: 'Record .wait runs heterogeneous futures in parallel without losing static types.',
          },
          practice:
            'Write a short experiment proving execution order across synchronous code, scheduleMicrotask, Future.value().then, and Timer.run, then run 3 heterogeneous async calls concurrently via Record .wait.',
        },
        {
          id: 'streams-single-vs-broadcast',
          title: 'Single-subscription vs broadcast Streams and async* generators',
          summary:
            'Dart distinguishes two fundamentally different Stream kinds: single-subscription streams (file reads, HTTP bodies, async* generators) start producing only when listened to, deliver every event in order, and support pause/resume backpressure—but throw StateError if listened to twice. Broadcast streams (.asBroadcastStream() or StreamController.broadcast()) allow multiple listeners for live UI/sensor events, but drop events emitted before a listener subscribes and ignore pause requests. Compose reusable transformations cleanly with async* / yield* or StreamTransformer.',
          topics: ['single-subscription vs broadcast Streams', 'async*, yield, and yield* generators', 'await for stream consumption', 'StreamTransformer reusable stages', 'pause/resume backpressure semantics'],
          snippet: {
            lang: 'dart',
            code: 'Stream<int> throttledTicks(int count, Duration step) async* {\n  for (var i = 0; i < count; i++) {\n    await Future<void>.delayed(step);\n    yield i;\n  }\n}',
            caption: 'An async* generator creates a single-subscription stream that automatically honors consumer pause and cancel.',
          },
          practice:
            'Implement a custom StreamTransformer that batches incoming lines into fixed-size chunks with a timeout flush, testing single-subscription pause, resume, and early cancel.',
        },
        {
          id: 'stream-controllers-and-leak-prevention',
          title: 'StreamController lifecycle and preventing subscription leaks',
          summary:
            'Forgotten StreamSubscriptions and unclosed StreamControllers are the #1 source of memory and timer leaks in long-lived Dart and Flutter apps. Always store every StreamSubscription returned by .listen(), await subscription.cancel() during teardown, and wire StreamController\'s onListen, onPause, onResume, and onCancel callbacks so background sockets or timers stop immediately when the last listener departs. Avoid StreamController(sync: true) unless implementing low-level stream plumbing, because synchronous dispatch breaks reentrancy assumptions in caller code.',
          topics: ['holding and cancelling StreamSubscription', 'onListen / onPause / onResume / onCancel', 'closing StreamController cleanly', 'why sync: true controllers cause reentrancy bugs', 'handling onError and cancelOnError'],
          snippet: {
            lang: 'dart',
            code: 'Stream<DateTime> clockStream(Duration period) {\n  late StreamController<DateTime> controller;\n  Timer? timer;\n  controller = StreamController<DateTime>(\n    onListen: () => timer = Timer.periodic(period, (_) => controller.add(DateTime.now())),\n    onCancel: () { timer?.cancel(); timer = null; },\n  );\n  return controller.stream;\n}',
            caption: 'Wiring onListen and onCancel ensures the timer runs only while an active listener exists.',
          },
          practice:
            'Build a pauseable recorded-telemetry stream backed by a StreamController with onPause/onResume/onCancel, writing tests proving cancellation stops timer callbacks immediately.',
        },
        {
          id: 'isolates-and-parallel-compute',
          title: 'True parallelism with Isolate.run and TransferableTypedData',
          summary:
            'Because each Dart isolate has its own private memory heap and event loop with zero shared mutable state, Dart eliminates data races and mutex deadlocks by design—but running a 200 ms JSON decode or image filter on the main isolate freezes UI frames or blocks HTTP requests. Offload one-shot CPU work effortlessly with await Isolate.run(() => decodeHeavy(bytes)), or spawn a persistent worker pool with Isolate.spawn + SendPort/ReceivePort to amortize startup cost. When passing multi-megabyte byte arrays across isolates, wrap them in TransferableTypedData so ownership transfers in O(1) without copying.',
          topics: ['actor-style isolated heaps (no shared mutation)', 'Isolate.run() one-shot background compute', 'persistent worker Isolates (SendPort/ReceivePort)', 'TransferableTypedData zero-copy transfers', 'measuring transfer overhead vs work size'],
          snippet: {
            lang: 'dart',
            code: 'import \'dart:isolate\';\nimport \'dart:convert\';\n\nFuture<Map<String, Object?>> decodeInBackground(String bigJson) =>\n    Isolate.run(() => jsonDecode(bigJson) as Map<String, Object?>);',
            caption: 'Isolate.run spawns a worker isolate, runs the closure on another CPU core, and cleans up automatically.',
          },
          practice:
            'Build a parallel tile or SHA-256 worker pool using Isolate.run across Platform.numberOfProcessors chunks, comparing wall time and TransferableTypedData overhead against single-isolate execution.',
        },
        {
          id: 'typed-data-and-binary-io',
          title: 'Binary protocols with dart:typed_data and ByteData views',
          summary:
            'Standard List<int> holds boxed or generic 64-bit integers and is inefficient for binary networking, audio, or sensor packets. Use dart:typed_data views—Uint8List, Int16List, Float32List, and ByteData.sublistView(bytes)—to read/write unaligned multi-byte integers and IEEE-754 floats with explicit Endian.big or Endian.little ordering directly over raw byte buffers. When assembling binary frames incrementally, use BytesBuilder(copy: false) to concatenate chunks with minimal copying.',
          topics: ['Uint8List, Int32List, Float64List', 'ByteData.sublistView zero-copy framing', 'explicit Endian.big vs Endian.little', 'BytesBuilder(copy: false) accumulation', 'bounds checking malformed wire frames'],
          snippet: {
            lang: 'dart',
            code: 'import \'dart:typed_data\';\n\n(int type, int length) parseHeader(Uint8List frame) {\n  if (frame.length < 6) throw const FormatException(\'Truncated header\');\n  final view = ByteData.sublistView(frame, 0, 6);\n  return (view.getUint16(0, Endian.big), view.getUint32(2, Endian.big));\n}',
            caption: 'ByteData.sublistView parses big-endian binary headers directly without copying the underlying bytes.',
          },
          practice:
            'Implement a round-trip binary telemetry packet encoder and decoder using ByteData and BytesBuilder, fuzzing truncated and corrupted lengths to confirm clean FormatExceptions.',
        },
        {
          id: 'http-sockets-and-error-zones',
          title: 'dart:io streaming sockets, HTTP pooling, and runZonedGuarded',
          summary:
            'On CLI, desktop, and server targets, dart:io exposes non-blocking File.openRead() streams, raw TCP Socket/ServerSocket, and HttpClient with persistent keep-alive connection pooling. Always reuse a single http.Client (or HttpClient) across requests and call client.close() when done—opening a fresh client per request leaks sockets and skips TLS session reuse. At application entry points, wrap async bootstrap code in runZonedGuarded (or PlatformDispatcher.onError in Flutter) so unhandled asynchronous errors are logged before exiting cleanly.',
          topics: ['File.openRead() constant-memory streaming', 'Socket / ServerSocket TCP framing', 'HttpClient keep-alive reuse and close()', 'runZonedGuarded top-level async error capture', 'graceful ProcessSignal.sigint shutdown'],
          practice:
            'Write a minimal TCP line-echo or key-value server with ServerSocket that streams framed packets cleanly and shuts down gracefully on ProcessSignal.sigint.',
        },
      ],
      checkpoint:
        'Build a concurrent Dart CLI combining a pauseable StreamController telemetry feed, a zero-copy ByteData binary codec, parallel Isolate.run batch processing, and clean shutdown verified with automated cancellation tests.',
    },
    {
      level: 'expert',
      title: 'JIT/AOT/Wasm runtimes, dart:ffi, GC profiling, and pub.dev engineering',
      goal: 'Ship high-performance Dart across native AOT and WebAssembly, call C/Rust natively via dart:ffi, profile allocations in DevTools, and publish production packages.',
      lessons: [
        {
          id: 'jit-aot-js-and-wasm-targets',
          title: 'Dart compilation targets: VM JIT, Native AOT, JS, and WasmGC',
          summary:
            'Dart\'s dual compilation architecture is unique: during development, the Dart VM JIT compiles incrementally in milliseconds (powering stateful Flutter hot reload), whereas production builds run whole-program tree-shaking Ahead-of-Time (dart compile exe for native ARM64/x64 binaries, dart compile js, or dart compile wasm targeting WebAssemblyGC). Never benchmark in JIT debug mode—AOT removes assert() checks, monomorphizes call sites, and eliminates dead code, completely changing relative timings. Also mind web semantic differences such as JavaScript 53-bit integer precision.',
          topics: ['VM JIT dev loop vs Native AOT exe', 'whole-program tree shaking in AOT', 'dart compile exe, aot-snapshot, js, wasm', 'WasmGC web performance and dart:js_interop', 'assert() stripping in release AOT builds'],
          snippet: {
            lang: 'bash',
            code: '# Compile self-contained native binary vs WebAssembly module\ndart compile exe bin/codec_cli.dart -o build/codec_cli\ndart compile wasm web/main.dart -o build/main.wasm',
            caption: 'One Dart codebase compiles to standalone native executables or WasmGC modules.',
          },
          practice:
            'Compile a binary-codec benchmark via dart compile exe and compare startup time, binary size, and throughput against dart run (JIT) and dart compile js.',
        },
        {
          id: 'dart-ffi-and-ffigen',
          title: 'Synchronous native interop with dart:ffi, ffigen, and NativeFinalizer',
          summary:
            'dart:ffi calls C, C++, and Rust shared libraries synchronously at near-zero overhead without async platform-channel serialization—making SQLite, cryptography, audio DSP, and OS APIs blazingly fast. Use package:ffigen to generate type-safe Dart FFI bindings automatically from C headers instead of error-prone manual struct offsets, allocate temporary C buffers inside package:ffi\'s using((Arena arena) { ... }) scope, and attach a NativeFinalizer as a safety net alongside explicit .dispose() methods so unmanaged C heap allocations never leak.',
          topics: ['DynamicLibrary.open and lookupFunction', 'dart:ffi Struct, Pointer<T>, NativeCallable', 'package:ffi Arena scoped C allocations', 'package:ffigen automated C-header binding', 'NativeFinalizer safety net + explicit dispose'],
          snippet: {
            lang: 'dart',
            code: 'import \'dart:ffi\';\n\ntypedef CAdd = Int32 Function(Int32 a, Int32 b);\ntypedef DartAdd = int Function(int a, int b);\n\nint callNativeAdd(DynamicLibrary lib, int a, int b) {\n  final add = lib.lookupFunction<CAdd, DartAdd>(\'add_i32\');\n  return add(a, b);\n}',
            caption: 'dart:ffi binds C symbols directly into native AOT calls with zero serialization overhead.',
          },
          practice:
            'Compile a tiny C shared library (e.g., CRC32 or fast hash), bind it via dart:ffi using Arena for buffer passing, and verify exact results against a pure-Dart reference.',
        },
        {
          id: 'gc-generations-and-devtools-profiling',
          title: 'Dart VM generational GC and DevTools CPU/heap profiling',
          summary:
            'Each Dart isolate manages its heap with a two-generation garbage collector: a fast parallel copying scavenger for short-lived new-space objects (typically < 1 ms) and a concurrent mark-sweep/compact collector for long-lived old-space objects. Launch programs with dart run --observe (or profile Flutter in --profile mode, never debug!) and attach Dart DevTools to record CPU flame charts and diff two heap snapshots before and after repeating an operation. Look for growing retained counts of StreamControllers, closures, or giant Uint8Lists to catch leaks early.',
          topics: ['new-space parallel scavenger vs old-space GC', 'dart run --observe and Dart DevTools', 'heap snapshot diffing for retained roots', 'CPU flame chart and allocation tracing', 'why Flutter profiling requires --profile mode'],
          practice:
            'Run a streaming benchmark under dart run --observe, capture a DevTools CPU profile and before/after heap snapshot diff, and eliminate the top allocation hot spot.',
        },
        {
          id: 'tree-shaking-deferred-loading-and-build-size',
          title: 'AOT binary size analysis, monomorphism, and deferred loading',
          summary:
            'Dart AOT relies on global Type Flow Analysis (TFA) to prove which classes and methods are reachable, shaking unused code and devirtualizing monomorphic call sites into direct jumps. Passing huge dynamic maps or giant switch-by-string registries defeats TFA and bloats compiled binaries. Audit exact byte attribution per package with --write-v8-snapshot-profile-to (or flutter build --analyze-size), keep hot inner loops monomorphic over typed arrays (Float64List/Uint8List), and split heavy optional web modules with import \'...\' deferred as feature;.',
          topics: ['Global Type Flow Analysis (TFA)', 'monomorphic vs megamorphic call sites', 'AOT snapshot size treemaps', 'deferred as lazy web bundle splitting', 'avoiding unnecessary String/closure churn'],
          practice:
            'Compare AOT throughput and generated binary size between a dynamic List<Object> pipeline and a monomorphic Float64List/Uint8List kernel.',
        },
        {
          id: 'testing-async-with-fakeasync-and-mocks',
          title: 'Deterministic async testing with fake_async and stream matchers',
          summary:
            'Real timers and network retries make CI suites slow and flaky. Use package:fake_async (FakeAsync().run((async) { ... async.elapse(Duration(minutes: 5)); })) to advance Dart Timers and Future.delayed instantaneously and deterministically, and assert exact Stream emissions using emitsInOrder, emitsThrough, emitsError, and neverEmits. Prefer lightweight hand-written fakes implementing Dart\'s implicit class interfaces over brittle reflection-free mock boilerplate whenever possible.',
          topics: ['package:fake_async virtual clock (elapse)', 'Stream matchers (emitsInOrder, emitsDone)', 'implicit interfaces for clean test fakes', 'testing Isolate pipelines and cancellation', 'coverage collection via dart test --coverage'],
          snippet: {
            lang: 'dart',
            code: 'import \'package:test/test.dart\';\n\nvoid main() {\n  test(\'stream emits ordered ticks\', () {\n    expect(Stream.fromIterable([1, 2, 3]), emitsInOrder([1, 2, 3, emitsDone]));\n  });\n}',
            caption: 'Built-in stream matchers assert asynchronous event order, errors, and completion cleanly.',
          },
          practice:
            'Write a retry-with-exponential-backoff utility and test its exact 1s, 2s, 4s, and max-attempt failure schedule in < 5 ms using package:fake_async.',
        },
        {
          id: 'pub-dev-packaging-and-versioning',
          title: 'Publishing resilient pub.dev packages and API evolution',
          summary:
            'Shipping a public Dart or Flutter library on pub.dev requires disciplined dependency hygiene: specify tested SDK and dependency version ranges in pubspec.yaml (never commit pubspec.lock for libraries, always commit it for apps!), keep breaking changes aligned with semantic versioning, write dartdoc comments with runnable examples checked by dart doc, and verify cross-platform compatibility (VM + web/Wasm). Run dart pub publish --dry-run and pana locally to catch missing exports, unused deps, or documentation gaps before tagging a release.',
          topics: ['pubspec.yaml constraints vs pubspec.lock rules', 'semantic versioning and CHANGELOG.md', 'dartdoc (/// comments) and example/', 'dart pub publish --dry-run and pana checks', 'conditional imports (dart.library.io vs js_interop)'],
          practice:
            'Prepare a cross-platform library with conditional IO/web exports, runnable example/, dartdoc comments, and clean dart pub publish --dry-run output with zero warnings.',
        },
      ],
      checkpoint:
        'Deliver a pub.dev-ready Dart package compiled cleanly to both Native AOT (dart compile exe) and Web/Wasm (or wrapped with dart:ffi), featuring zero-copy ByteData codecs, FakeAsync deterministic tests, DevTools allocation diffs, and clean dry-run publish checks.',
    },
  ],
  projects: [
    {
      id: 'null-safe-lap-telemetry-cli',
      title: 'Sound null-safe race lap and split analyzer CLI',
      level: 'foundation',
      pitch:
        'Build a Dart CLI that parses raw lap-timing CSV files containing missing splits, DNS markers, and malformed numbers with zero ! or late escapes. Return summary metrics as Dart 3 Records and format anomalies via switch expressions.',
      skills: ['sound null safety', 'Dart 3 Records', 'switch expressions and dart test'],
      milestones: [
        'Parse and categorize valid, missing, and malformed lap splits without throwing',
        'Compute best lap, average, and consistency spread returned as a named Record',
        'Verify empty, all-missing, and edge-case fixtures under dart test and dart analyze',
      ],
    },
    {
      id: 'record-palette-contrast-tool',
      title: 'WCAG color-palette contrast and token generator',
      level: 'foundation',
      pitch:
        'Create a command-line utility using collection if/for, Records, and named required parameters to parse hex color palettes, compute WCAG 2.1 luminance contrast ratios, and emit accessible foreground/background pairs. Catch invalid hex formats cleanly at the input boundary.',
      skills: ['collection if/for and spreads', 'named required parameters', 'FormatException handling'],
      milestones: [
        'Validate 3- and 6-digit hex strings and convert RGB channels to relative luminance',
        'Generate AA/AAA compliance matrices using declarative collection for literals',
        'Export CSS variable snippets and cover boundary colors (#000000, #FFFFFF) in tests',
      ],
    },
    {
      id: 'sealed-json-pattern-validator',
      title: 'Exhaustive sealed-class protocol and JSON manifest validator',
      level: 'core',
      pitch:
        'Validate asset manifests and structured wire messages using Dart 3 JSON map patterns and a sealed class hierarchy of domain message variants. Enforce strict-casts, strict-inference, and strict-raw-types across a clean lib/ and lib/src/ package layout.',
      skills: ['sealed classes and JSON patterns', 'strict analysis_options.yaml', 'lib/src package layout'],
      milestones: [
        'Decode and validate nested JSON schemas exclusively through Dart 3 pattern matching',
        'Detect duplicate paths, invalid enums, and missing fields returning typed sealed errors',
        'Pass dart analyze --fatal-infos and full package:test unit suites',
      ],
    },
    {
      id: 'extension-type-unit-system',
      title: 'Zero-cost extension-type physical units and conversion library',
      level: 'core',
      pitch:
        'Design a compile-time-safe physical measurement library (Meters, Seconds, Kilograms, MetersPerSecond) built entirely with Dart 3.3 extension types so dimensional mismatches fail compilation with zero runtime wrapper allocation. Add operator overloading and formatted display extensions.',
      skills: ['Dart 3.3 extension types', 'operator overloading', 'generic bounds'],
      milestones: [
        'Define const extension types for length, time, mass, and velocity with safe arithmetic',
        'Verify dimensional conversions and compile-time rejection of mismatched additions',
        'Document zero runtime allocation overhead versus regular wrapper classes',
      ],
    },
    {
      id: 'streamlined-markdown-link-linter',
      title: 'Concurrent Markdown broken-link and anchor linter',
      level: 'core',
      pitch:
        'Walk documentation trees using dart:io streams, parse Markdown headings and relative links, and verify internal anchors and targets cleanly using Records and lazy Iterables. Report exact file/line diagnostics with non-zero exit codes for CI.',
      skills: ['lazy Iterable pipelines', 'dart:io file streaming', 'structured diagnostics'],
      milestones: [
        'Extract ATX headings, generated anchor slugs, and local links across directories',
        'Detect broken file paths, missing anchors, and duplicate heading slugs accurately',
        'Support JSON and human-readable CLI output tested against fixture repositories',
      ],
    },
    {
      id: 'backpressured-log-stream-replay',
      title: 'Pauseable telemetry Stream replayer with custom StreamTransformer',
      level: 'advanced',
      pitch:
        'Replay recorded timestamped event logs as a single-subscription Stream with real-time pause, resume, speed scaling, and cancel cleanup via StreamController callbacks. Compose a custom batching StreamTransformer and verify zero leaked timers on early cancel.',
      skills: ['StreamController lifecycle', 'custom StreamTransformer', 'StreamSubscription cleanup'],
      milestones: [
        'Wire onListen, onPause, onResume, and onCancel cleanly on the replay controller',
        'Implement a chunking/windowing StreamTransformer handling errors and flush-on-done',
        'Test exact event timing and cancellation cleanup deterministically with fake_async',
      ],
    },
    {
      id: 'isolate-parallel-mandelbrot-or-image',
      title: 'Multi-isolate parallel image filter and tile renderer',
      level: 'advanced',
      pitch:
        'Partition large pixel buffers across persistent worker Isolates (or Isolate.run pools) using Uint8List and TransferableTypedData for zero-copy chunk transfers, keeping the main isolate responsive for progress updates. Benchmark serial versus multi-core speedup in AOT mode.',
      skills: ['Isolate.run and SendPort pools', 'TransferableTypedData', 'Uint8List pixel buffers'],
      milestones: [
        'Implement serial and multi-isolate convolution or fractal-tile renderers with identical pixels',
        'Transfer tile buffers with TransferableTypedData to eliminate redundant byte copying',
        'Benchmark 1, 2, 4, and N isolates in dart compile exe release mode',
      ],
      stretch: 'Render the progressive tiles interactively in a Flutter Canvas or terminal half-block viewer.',
    },
    {
      id: 'binary-typeddata-packet-codec',
      title: 'Zero-copy TCP binary framing server and ByteData codec',
      level: 'advanced',
      pitch:
        'Build a length-prefixed binary RPC/telemetry codec with ByteData.sublistView, explicit Endian.big fields, CRC32 integrity checks, and a streaming dart:io TCP ServerSocket/Socket pair. Handle fragmented TCP chunks and clean SIGINT shutdown.',
      skills: ['ByteData and Endian views', 'BytesBuilder(copy: false)', 'dart:io TCP Socket streaming'],
      milestones: [
        'Specify a binary header + payload + checksum wire format with malformed-frame guards',
        'Implement a stateful StreamTransformer reassembling arbitrarily split TCP packets',
        'Fuzz with 1-byte and coalesced multi-packet chunks over loopback sockets',
      ],
    },
    {
      id: 'ffi-sqlite-or-crc-native-binding',
      title: 'dart:ffi native C/Rust library binding with ffigen and Arena',
      level: 'expert',
      pitch:
        'Wrap a real C or Rust native library (such as zlib, zstd, or a custom SIMD hashing kernel) using package:ffigen, dart:ffi, Arena temporary buffers, and NativeFinalizer safety nets. Expose an ergonomic, leak-free Dart API and benchmark against pure Dart.',
      skills: ['dart:ffi and package:ffigen', 'Arena memory scoping', 'NativeFinalizer + dispose'],
      milestones: [
        'Generate clean bindings from C headers with ffigen and wrap pointers in disposable classes',
        'Attach NativeFinalizer backups while verifying deterministic close() releases memory',
        'Benchmark native FFI throughput against a pure Dart implementation under AOT exe',
      ],
    },
    {
      id: 'cross-target-aot-wasm-protocol-pkg',
      title: 'Cross-target (AOT + WasmGC) telemetry package profiled in DevTools',
      level: 'expert',
      pitch:
        'Publish-grade Dart package implementing a streaming binary telemetry encoder/decoder that builds cleanly for both native AOT (dart compile exe) and WebAssembly (dart compile wasm) using conditional imports. Include DevTools heap-diff proof and a clean dart pub publish --dry-run report.',
      skills: ['AOT and WasmGC compilation', 'DevTools heap/CPU profiling', 'pub.dev packaging hygiene'],
      milestones: [
        'Share 100% of pure ByteData codec logic across VM AOT and Wasm targets via conditional exports',
        'Audit allocations in Dart DevTools and eliminate hot-loop temporary allocations',
        'Pass dart analyze --fatal-infos, dart doc, and dart pub publish --dry-run with zero issues',
      ],
    },
  ],
  books: [
    {
      title: 'Dart Apprentice: Fundamentals',
      author: 'Jonathan Sande and Matt Galloway',
      kind: 'book',
      note: 'Clear, modern introduction covering sound null safety, collections, classes, and Dart idioms.',
    },
    {
      title: 'Dart Apprentice: Beyond the Basics',
      author: 'Jonathan Sande',
      kind: 'book',
      note: 'Covers generics, extensions, asynchronous Streams, error handling, and Isolates cleanly.',
    },
    {
      title: 'Flutter Complete Reference (2nd Edition)',
      author: 'Alberto Miola',
      kind: 'book',
      note: 'Thorough deep dive into modern Dart 3 language features alongside Flutter rendering and state architecture.',
    },
  ],
  resources: [
    {
      title: 'Dart Official Documentation & Language Tour',
      url: 'https://dart.dev/language',
      kind: 'docs',
      free: true,
      note: 'Authoritative guide covering Dart 3 records, patterns, class modifiers, isolates, FFI, and Wasm.',
    },
    {
      title: 'Effective Dart Style & Design Guide',
      url: 'https://dart.dev/effective-dart',
      kind: 'docs',
      free: true,
      note: 'Official conventions for naming, documentation, null safety, and clean library API design.',
    },
    {
      title: 'DartPad',
      url: 'https://dartpad.dev/',
      kind: 'tool',
      free: true,
      note: 'Instant browser sandbox for testing Dart 3 syntax, patterns, Streams, and Flutter snippets.',
    },
    {
      title: 'pub.dev Package Repository',
      url: 'https://pub.dev/',
      kind: 'tool',
      free: true,
      note: 'Official Dart and Flutter package ecosystem with automated static-analysis and Wasm compatibility scores.',
    },
    {
      title: 'Exercism Dart Track',
      url: 'https://exercism.org/tracks/dart',
      kind: 'practice',
      free: true,
      note: 'Hands-on exercises with package:test suites and community mentoring.',
    },
  ],
}
