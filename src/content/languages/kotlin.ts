import type { Language } from '../schema'

export const language: Language = {
  id: 'kotlin',
  name: 'Kotlin',
  family: 'jvm',
  year: 2011,
  creators: 'JetBrains',
  paradigms: ['object-oriented', 'functional', 'multiplatform'],
  typing: 'static, strong, inferred, null-safe',
  usedFor: ['Android applications', 'JVM backend services (Ktor, Spring)', 'Kotlin Multiplatform libraries', 'Gradle build DSLs'],
  tagline: 'Combine sound null safety, expressive algebraic types, and structured coroutines across JVM and native targets.',
  hello: {
    lang: 'kotlin',
    code: 'fun main() {\n    println("Hello from Kotlin")\n}',
  },
  visual: 'type-checker',
  related: ['java', 'scala', 'swift', 'dart', 'c-sharp'],
  stages: [
    {
      level: 'foundation',
      title: 'Expressions, null safety, functions, and collections',
      goal: 'Write clean Gradle-built Kotlin programs using immutable bindings, compile-time null safety, exhaustive when expressions, and collection pipelines.',
      lessons: [
        {
          id: 'gradle-val-var-and-expressions',
          title: 'Gradle setup, val vs var, and expression-oriented code',
          summary:
            'Kotlin treats if, when, and try as expressions that return values rather than statements that force mutable scratch variables. Prefer val for read-only references and remember that val prevents reassigning the variable itself—not mutating the object it points to (such as adding to a MutableList). Always distinguish structural equality (==, calling equals) from referential identity (===) so value comparisons work cleanly.',
          topics: ['Gradle Kotlin DSL (build.gradle.kts)', 'val vs var reference semantics', 'if and try as expressions', 'string templates ($x, ${expr})', '== structural vs === referential equality'],
          snippet: {
            lang: 'kotlin',
            code: 'val score = 88\nval grade = if (score >= 90) "A" else if (score >= 80) "B" else "C"\n\nval items = mutableListOf("cpu") // val reference, mutable contents\nitems.add("ram")\nprintln("Grade=$grade, count=${items.size}")',
            caption: 'if returns a value directly, letting grade remain a single read-only val.',
          },
          practice:
            'Initialize a Kotlin JVM console project with gradle init, write three expression-based classifiers with zero var declarations, and verify structural versus referential equality on strings and lists.',
        },
        {
          id: 'null-safety-and-smart-casts',
          title: 'Compile-time null safety, Elvis, and smart casts',
          summary:
            'Kotlin eliminates most NullPointerExceptions at compile time by separating non-null types (String) from nullable types (String?). Handle absence locally with safe calls (?.), Elvis fallbacks (?:), and early return guards (val host = env["HOST"] ?: return), after which the compiler automatically smart-casts the local val to non-null. Avoid the not-null assertion operator (!!) outside quick prototypes—use requireNotNull or checkNotNull with a clear message when asserting an invariant.',
          topics: ['T vs T? nullable types', 'safe call (?.) and Elvis (?:)', 'smart casts on local vals and is checks', 'why !! breaks null safety', 'requireNotNull and checkNotNull'],
          snippet: {
            lang: 'kotlin',
            code: 'fun portFromEnv(env: Map<String, String>): Int {\n    val raw = env["PORT"] ?: return 8080\n    return raw.trim().toIntOrNull() ?: error("Invalid PORT: $raw")\n}',
            caption: 'Elvis with return or error() narrows nullable values early without nested ifs.',
          },
          practice:
            'Write a configuration reader taking Map<String, String?> that validates host, port, and timeout with zero !! operators, returning descriptive errors for blank or malformed inputs.',
        },
        {
          id: 'functions-defaults-and-named-args',
          title: 'Functions, default parameters, named arguments, and Nothing',
          summary:
            'Default parameter values and named call-site arguments replace verbose builder patterns and telescoping Java method overloads while keeping call sites self-documenting. Single-expression functions (= expr) stay concise, though public API functions should still declare explicit return types to prevent accidental binary breaks. Learn the difference between Unit (a normal singleton return meaning no meaningful value) and Nothing (a subtype of every type returned by error() or TODO() that tells the compiler execution never continues).',
          topics: ['single-expression functions', 'default and named parameters', 'vararg and spread operator (*)', 'Unit vs Nothing bottom type', 'top-level functions and imports'],
          snippet: {
            lang: 'kotlin',
            code: 'fun retryDelayMs(\n    attempt: Int,\n    baseMs: Long = 100L,\n    maxMs: Long = 5_000L,\n): Long = (baseMs shl attempt.coerceAtMost(10)).coerceAtMost(maxMs)\n\nval wait = retryDelayMs(attempt = 3, maxMs = 2_000L)',
            caption: 'Named and default parameters clarify numeric arguments without extra overload boilerplate.',
          },
          practice:
            'Refactor a four-overload Java-style HTTP client helper into a single Kotlin function with named default parameters and an explicit Nothing-returning fail() helper.',
        },
        {
          id: 'control-flow-ranges-and-when',
          title: 'when expressions, ranges, and open-ended ..<',
          summary:
            'Kotlin\'s when expression replaces C-style switch with arbitrary predicates, type checks (is), range tests (in 200..299), and comma-separated branches with zero fall-through bugs. For numeric loops, prefer the modern open-ended range operator 0..<list.size (replacing the older until infix) or list.indices to eliminate off-by-one IndexOutOfBoundsExceptions. Remember that 1..10 is inclusive on both ends, while 10 downTo 1 step 2 handles reverse strides cleanly.',
          topics: ['when with ranges, types, and predicates', 'inclusive (..) vs open-ended (..<)', 'downTo, step, and indices/withIndex()', 'destructuring in for loops', 'labeled break and continue'],
          snippet: {
            lang: 'kotlin',
            code: 'fun classifyHttp(status: Int): String = when (status) {\n    in 200..<300 -> "success"\n    in 300..<400 -> "redirect"\n    401, 403     -> "auth-error"\n    in 400..<500 -> "client-error"\n    in 500..<600 -> "server-error"\n    else         -> "unknown"\n}',
            caption: 'Open-ended ranges (200..<300) make half-open interval boundaries unmistakable.',
          },
          practice:
            'Build an ASCII calendar formatter using ..<, chunked(7), and when expressions that handles leap years and arbitrary starting weekdays without off-by-one errors.',
        },
        {
          id: 'collections-read-only-vs-mutable',
          title: 'Read-only vs mutable collections and standard transformations',
          summary:
            'The Kotlin standard library splits collections into read-only interfaces (List, Set, Map) and mutable interfaces (MutableList, MutableSet, MutableMap) backed by standard JVM ArrayList and LinkedHashMap classes. Exposing List<T> in public signatures prevents accidental mutation by callers, though keep in mind a read-only view can still change if someone retains a MutableList reference—call toList() to make a defensive snapshot. Master mapNotNull, flatMap, associateBy, groupBy, groupingBy/eachCount, and fold to replace imperative accumulator loops.',
          topics: ['List/Set/Map vs Mutable variants', 'defensive snapshots with toList()', 'mapNotNull, filterIsInstance, flatMap', 'groupBy vs groupingBy().eachCount()', 'associateBy and fold/reduce'],
          snippet: {
            lang: 'kotlin',
            code: 'val raw = listOf("12", "bad", "7", "12")\nval freq: Map<Int, Int> = raw\n    .mapNotNull { it.toIntOrNull() }\n    .groupingBy { it }\n    .eachCount() // {12=2, 7=1}',
            caption: 'mapNotNull and groupingBy().eachCount() parse and count valid entries in one clean pipeline.',
          },
          practice:
            'Parse a multi-line CSV of sales transactions into grouped per-category totals and top-3 items using mapNotNull, groupBy, and sortedByDescending.',
        },
        {
          id: 'classes-properties-and-constructors',
          title: 'Classes, properties, backing fields, and visibility',
          summary:
            'Kotlin classes are final by default (encouraging composition over fragile inheritance unless explicitly marked open or abstract) and declare constructor parameters and properties together in a concise primary constructor. Properties compile to JVM getters/setters automatically and can customize validation using the backing field identifier or enforce invariants inside init { require(...) }. Unlike Java package-private, Kotlin\'s internal modifier scopes visibility to the entire Gradle module.',
          topics: ['primary constructor and init blocks', 'custom getters/setters and backing field', 'final-by-default vs open classes', 'internal module visibility', 'object singletons and companion objects'],
          snippet: {
            lang: 'kotlin',
            code: 'class BoundedPort(val value: Int) {\n    init {\n        require(value in 1..65535) { "Port out of range: $value" }\n    }\n    val isPrivileged: Boolean get() = value < 1024\n}',
            caption: 'Validating invariants inside init ensures invalid objects can never be constructed.',
          },
          practice:
            'Model a bank account or thermostat class using primary constructor properties, init require checks, a computed property, and a companion factory method.',
        },
      ],
      checkpoint:
        'Build a Gradle Kotlin CLI tool that parses key=value and CSV configuration files with strict null safety (zero !!), validates every field via init/require, aggregates metrics with collection pipelines, and prints a formatted summary.',
    },
    {
      level: 'core',
      title: 'Algebraic domain modeling, extensions, generics, and testing',
      goal: 'Design type-safe domain models with data/value/sealed classes, write idiomatic extensions and sequences, control generic variance, and test cleanly with JUnit 5.',
      lessons: [
        {
          id: 'data-classes-and-value-classes',
          title: 'Data classes, shallow copy pitfalls, and @JvmInline value classes',
          summary:
            'A data class auto-generates equals, hashCode, toString, copy, and positional componentN destructuring from its primary constructor properties—making immutable value modeling effortless. Watch two subtle pitfalls: copy() is shallow (nested mutable lists remain shared), and ByteArray/IntArray fields compare by reference unless you override equals/hashCode using contentEquals. For single-field domain wrappers like UserId(val raw: Long), annotate @JvmInline value class so the JVM erases the wrapper object at runtime and passes the raw primitive without heap allocation.',
          topics: ['data class generated methods', 'shallow copy() and Array equals trap', 'positional destructuring caveats', '@JvmInline value class zero-cost wrappers', 'data object singletons'],
          snippet: {
            lang: 'kotlin',
            code: '@JvmInline value class UserId(val value: Long)\n\ndata class Account(val id: UserId, val email: String, val active: Boolean = true)\n\nval updated = Account(UserId(42), "a@b.dev").copy(active = false)',
            caption: '@JvmInline value class prevents mixing UserId with arbitrary Longs at zero allocation cost.',
          },
          practice:
            'Create @JvmInline value classes for OrderId and Cents, embed them inside a data class Order, and write a JUnit test demonstrating why wrapping a ByteArray inside a data class needs custom contentEquals.',
        },
        {
          id: 'sealed-hierarchies-and-exhaustive-when',
          title: 'Sealed hierarchies and compiler-checked state machines',
          summary:
            'A sealed interface or sealed class restricts all direct subtypes to the same package and compilation module, turning Kotlin\'s when expression into an exhaustive algebraic sum-type match. Never add a lazy else -> branch when matching a sealed hierarchy: omitting else guarantees a compile error the moment someone adds a new subtype later. Prefer sealed interface over sealed class when variants do not need shared constructor state, allowing variants to implement multiple hierarchies or reuse data object singletons.',
          topics: ['sealed interface vs sealed class', 'exhaustive when without else', 'modeling finite state machines', 'typed domain error hierarchies', 'data object for stateless branches'],
          snippet: {
            lang: 'kotlin',
            code: 'sealed interface ParseResult {\n    data class Ok(val value: Int) : ParseResult\n    data class BadSyntax(val line: Int, val msg: String) : ParseResult\n    data object Empty : ParseResult\n}\n\nfun render(r: ParseResult): String = when (r) {\n    is ParseResult.Ok        -> "val=${r.value}"\n    is ParseResult.BadSyntax -> "line ${r.line}: ${r.msg}"\n    ParseResult.Empty        -> "<empty>"\n}',
            caption: 'Omitting else forces the compiler to catch every unhandled case whenever ParseResult grows.',
          },
          practice:
            'Model a checkout or transit-ticket state machine with a sealed interface for states and another for events, writing a pure transition(state, event) reducer with exhaustive when matching.',
        },
        {
          id: 'extensions-and-scope-functions',
          title: 'Extension functions, static dispatch, and scope functions',
          summary:
            'Extension functions let you add utility methods onto types you do not own (even nullable types like String?.orBlank()) without subclassing. Keep in mind that extensions are resolved statically on the declared compile-time receiver type—not dynamically overridden like virtual member functions. Kotlin\'s five scope functions (let, run, with, apply, also) differ cleanly by context reference (this vs it) and return value (lambda result vs receiver): use apply to configure a new object, also for side-effect logging, and let for scoped null-safe transforms—and never nest two it blocks.',
          topics: ['extension functions and properties', 'static receiver resolution (not virtual)', 'nullable receiver extensions', 'let, run, with, apply, also matrix', 'avoiding nested scope-function clutter'],
          snippet: {
            lang: 'kotlin',
            code: 'fun String.slugify(): String =\n    trim().lowercase().replace(Regex("[^a-z0-9]+"), "-").trim(\'-\')\n\nval headers = mutableMapOf<String, String>().apply {\n    put("Accept", "application/json")\n    put("User-Agent", "tracewise/1.0")\n}.also { println("Configured ${it.size} headers") }',
            caption: 'apply configures and returns the receiver; also inspects it for side effects without altering the chain.',
          },
          practice:
            'Write a small test proving static dispatch of an extension function on Base vs Derived references, and refactor a verbose builder block cleanly using apply and let.',
        },
        {
          id: 'lambdas-sam-and-functional-pipelines',
          title: 'Higher-order functions, lambdas, and lazy Sequences',
          summary:
            'Kotlin supports first-class function types, trailing lambda syntax, function references (::parseInt), and SAM conversion for Java functional interfaces. Standard List operations like map and filter are eager—each chained step allocates a fresh intermediate ArrayList. When chaining three or more transformations over large collections or reading streams/infinite generators, switch to asSequence() or generateSequence so elements flow one at a time and short-circuit immediately on first() or take(n).',
          topics: ['trailing lambdas and function types', 'callable references (::fn, Type::prop)', 'eager List vs lazy Sequence', 'generateSequence and sequence { yield(...) }', 'when Sequence is slower on tiny lists'],
          snippet: {
            lang: 'kotlin',
            code: 'val firstFiveLargePrimes = generateSequence(1_000_003) { it + 2 }\n    .filter { n -> (3..kotlin.math.sqrt(n.toDouble()).toInt() step 2).none { n % it == 0 } }\n    .take(5)\n    .toList()',
            caption: 'Sequences compute elements lazily on demand, stopping the instant take(5) is satisfied.',
          },
          practice:
            'Compare allocation and runtime of a four-step filter/map/flatMap/take(20) pipeline over 500,000 log lines using eager List versus lazy asSequence().',
        },
        {
          id: 'generics-variance-and-delegation',
          title: 'Declaration-site variance (in/out) and property delegation',
          summary:
            'Instead of repeating Java\'s verbose ? extends T and ? super T wildcards at every call site, Kotlin declares variance right on the type definition: out T marks a producer (covariant, like List<out T>) and in T marks a consumer (contravariant, like Comparable<in T>). Kotlin also builds delegation directly into the language: interface implementation delegation (class LoggingRepo(private val inner: Repo) : Repo by inner) avoids fragile inheritance, while property delegates (by lazy, by observable) encapsulate reusable getter/setter patterns.',
          topics: ['out T covariance (producers)', 'in T contravariance (consumers)', 'use-site projections and star (*)', 'class delegation (by inner)', 'property delegates (by lazy, Delegates)'],
          snippet: {
            lang: 'kotlin',
            code: 'interface Producer<out T> { fun next(): T }\ninterface Consumer<in T> { fun accept(item: T) }\n\nclass CachingStore(private val backing: MutableMap<String, Int>) :\n    MutableMap<String, Int> by backing {\n    val compiledPattern: Regex by lazy { Regex("^[a-z]+$") }\n}',
            caption: 'Declaration-site out/in variance and by delegation remove huge amounts of JVM boilerplate.',
          },
          practice:
            'Build a decorator wrapping a custom KeyValueStore interface via class delegation (by) that logs writes and uses a thread-safe by lazy initializer for its formatter.',
        },
        {
          id: 'error-modeling-and-junit-testing',
          title: 'Typed errors, Result pitfalls, and JUnit 5 testing',
          summary:
            'Kotlin does not have Java checked exceptions, which keeps lambdas clean but shifts discipline onto your API design: reserve exceptions for unexpected failures and return sealed domain outcomes or kotlin.Result<T> for expected validation or I/O failures. Be extremely careful with runCatching inside coroutines because it catches Throwable—including CancellationException—breaking structured cancellation unless you rethrow it. Pair JUnit 5 (or Kotest) with pure domain logic so core state transitions test in milliseconds.',
          topics: ['unchecked exceptions vs sealed results', 'kotlin.Result<T> and mapCatching', 'runCatching CancellationException trap', 'JUnit 5 @Test and @ParameterizedTest', 'kotlin.test assertions'],
          practice:
            'Write a JUnit 5 parameterized test suite exercising valid, boundary, and malformed inputs against a sealed ParseResult parser, confirming zero uncaught exceptions leak out.',
        },
      ],
      checkpoint:
        'Build a tested Kotlin library modeling a versioned ledger or booking engine using @JvmInline value classes, sealed state/event hierarchies, lazy Sequence analytics, class delegation, and a JUnit 5 test suite.',
    },
    {
      level: 'advanced',
      title: 'Structured concurrency, coroutines, Flow, and DSLs',
      goal: 'Write leak-free concurrent programs with Kotlin coroutines and Flow, control inline/reified abstractions, and craft type-safe Kotlin DSLs.',
      lessons: [
        {
          id: 'suspend-functions-and-dispatchers',
          title: 'Suspend functions, CPS continuations, and dispatchers',
          summary:
            'Marking a function suspend lets it pause execution without blocking an OS thread: the Kotlin compiler transforms it into a finite state machine taking a hidden Continuation<T> callback. Dispatchers determine which thread pool runs the resumed work—Dispatchers.Default for CPU-bound work (sized to core count), Dispatchers.IO for blocking file/network calls, and Dispatchers.Main for UI threads. Follow the main-safety rule: any suspend function that performs blocking disk or heavy CPU work should wrap that call in withContext(Dispatchers.IO) or withContext(Dispatchers.Default) internally so callers never have to guess.',
          topics: ['suspend CPS state-machine compilation', 'Dispatchers.Default, IO, Main', 'limitedParallelism(n) custom views', 'withContext main-safety convention', 'never calling Thread.sleep inside coroutines'],
          snippet: {
            lang: 'kotlin',
            code: 'import kotlinx.coroutines.*\nimport java.io.File\n\nsuspend fun readLinesSafe(path: String): List<String> =\n    withContext(Dispatchers.IO) {\n        File(path).readLines()\n    }',
            caption: 'Wrapping blocking file I/O in withContext(Dispatchers.IO) makes the suspend function safe from any caller.',
          },
          practice:
            'Demonstrate launching 10,000 concurrent coroutines using delay(50) on Dispatchers.Default versus blocking Thread.sleep, measuring wall time and active OS thread count.',
        },
        {
          id: 'structured-concurrency-and-cancellation',
          title: 'Structured concurrency, Job trees, and cooperative cancellation',
          summary:
            'Structured concurrency guarantees that every coroutine lives inside a CoroutineScope whose Job waits for all children and cancels sibling jobs automatically if any child fails—eliminating leaked background threads. Use coroutineScope when all sibling tasks must succeed together, and supervisorScope when independent children should fail in isolation without tearing down peers. Cancellation is cooperative: CPU loops must check ensureActive() or yield(), cleanup blocks needing suspension must wrap in withContext(NonCancellable), and catching Exception must ALWAYS rethrow CancellationException.',
          topics: ['coroutineScope vs supervisorScope', 'launch vs async/await', 'cooperative cancellation (ensureActive, yield)', 'rethrowing CancellationException', 'why GlobalScope leaks work'],
          snippet: {
            lang: 'kotlin',
            code: 'import kotlinx.coroutines.*\n\nsuspend fun fetchDashboard(id: String): Pair<String, String> = coroutineScope {\n    val profile = async { loadProfile(id) }\n    val alerts  = async { loadAlerts(id) }\n    profile.await() to alerts.await() // if one fails, the sibling is cancelled\n}',
            caption: 'coroutineScope ties both async calls together so neither can outlive or leak past fetchDashboard.',
          },
          practice:
            'Write a concurrent fan-out fetcher with withTimeout and coroutineScope, verify sibling cancellation when one task throws, and confirm that catching CancellationException naively breaks timeouts.',
        },
        {
          id: 'cold-flows-operators-and-backpressure',
          title: 'Cold Flow streams, flowOn, and backpressure policies',
          summary:
            'A Kotlin Flow<T> is a cold asynchronous stream: nothing executes until a terminal operator (collect, first, toList) subscribes, and each collector triggers an independent execution. Switch the upstream producer\'s dispatcher cleanly with flowOn(Dispatchers.IO)—never call withContext inside a flow { } builder directly, which violates context preservation and throws at runtime. When producers emit faster than collectors process, choose an explicit backpressure strategy: buffer() decouples producer/consumer coroutines, conflate() drops intermediate values, and collectLatest cancels stale work on new emissions.',
          topics: ['cold flow { emit(...) } builder', 'flowOn upstream context switching', 'buffer, conflate, and collectLatest', 'flatMapConcat, flatMapMerge, flatMapLatest', 'catch and onCompletion operators'],
          snippet: {
            lang: 'kotlin',
            code: 'import kotlinx.coroutines.flow.*\nimport kotlinx.coroutines.Dispatchers\n\nfun sensorReadings(): Flow<Double> = flow {\n    for (i in 1..100) emit(i * 0.5)\n}.flowOn(Dispatchers.IO)\n .conflate() // slow collector skips stale intermediate samples',
            caption: 'flowOn moves upstream emission onto Dispatchers.IO while conflate protects slow collectors.',
          },
          practice:
            'Create a fast producer Flow emitting every 10 ms and a slow collector taking 60 ms, comparing total runtime and received values across default sequential collection, buffer(16), conflate(), and collectLatest.',
        },
        {
          id: 'hot-stateflow-sharedflow-and-channels',
          title: 'Hot streams: StateFlow, SharedFlow, and Channels',
          summary:
            'Hot streams stay active independently of individual collectors: StateFlow<T> always holds a current state value and replays the latest distinct value to new subscribers (ideal for UI or service state), while SharedFlow<T> broadcasts one-shot events with configurable replay and BufferOverflow policies. Use stateIn or shareIn to convert a cold upstream Flow into a single shared hot stream inside a long-lived CoroutineScope. For point-to-point work queues where each item should be processed by exactly one worker coroutine, reach for a bounded Channel<T>.',
          topics: ['MutableStateFlow and StateFlow', 'MutableSharedFlow replay and extraBufferCapacity', 'stateIn / shareIn SharingStarted policies', 'Channel bounded producer-consumer queues', 'choosing Flow vs Channel'],
          snippet: {
            lang: 'kotlin',
            code: 'import kotlinx.coroutines.flow.*\n\nclass CounterModel {\n    private val _count = MutableStateFlow(0)\n    val count: StateFlow<Int> = _count.asStateFlow()\n    fun increment() { _count.update { it + 1 } } // atomic CAS update\n}',
            caption: 'MutableStateFlow.update performs an atomic compare-and-set loop safe across concurrent coroutines.',
          },
          practice:
            'Build a worker pool of 4 coroutines pulling jobs from a bounded Channel<JobItem>(capacity = 16) while publishing live progress snapshots over a StateFlow.',
        },
        {
          id: 'inline-noinline-crossinline-and-reified',
          title: 'inline functions, non-local returns, and reified generics',
          summary:
            'Marking a higher-order function inline instructs the compiler to paste both the function body and its lambda bytecode directly into every call site, eliminating Function object allocations and enabling non-local returns. Inlining also unlocks reified type parameters (inline fun <reified T>), preserving the concrete Class<T> at runtime despite JVM type erasure for clean JSON parsing or service lookup. Use noinline when a lambda must be stored in a variable, crossinline when a lambda runs inside another execution context (like a callback) where non-local return is illegal, and avoid inlining huge function bodies that bloat bytecode.',
          topics: ['inline zero-allocation lambdas', 'reified T overcoming JVM type erasure', 'non-local return semantics', 'noinline and crossinline modifiers', 'bytecode size vs allocation trade-off'],
          snippet: {
            lang: 'kotlin',
            code: 'inline fun <reified T> List<*>.filterExact(): List<T> =\n    buildList {\n        for (item in this@filterExact) if (item is T) add(item)\n    }\n\nval names: List<String> = listOf(1, "a", 2, "b").filterExact()',
            caption: 'reified T lets item is T execute at runtime without passing String::class manually.',
          },
          practice:
            'Write a measureTimedValue inline utility and a reified type-safe registry lookup, then inspect the compiled class file with javap -c to confirm zero Function0 allocation at the call site.',
        },
        {
          id: 'type-safe-builders-and-dslmarker',
          title: 'Lambdas with receiver and @DslMarker type-safe builders',
          summary:
            'Kotlin\'s receiver lambdas (T.() -> Unit), trailing lambda syntax, and operator overloading (unaryPlus, invoke) power declarative DSLs like Gradle build scripts, Ktor routing, and kotlinx.html. Without safeguards, nested builder blocks expose outer receivers implicitly—allowing a child tag block to accidentally mutate a parent block. Annotating your builder base class with a custom @DslMarker meta-annotation restricts implicit receiver resolution strictly to the innermost scope.',
          topics: ['lambdas with receiver (T.() -> Unit)', 'operator overloading (+, invoke, get)', 'buildList / buildMap / buildString patterns', '@DslMarker preventing outer scope leakage', 'Ktor / Gradle DSL design idioms'],
          snippet: {
            lang: 'kotlin',
            code: '@DslMarker annotation class HtmlDsl\n\n@HtmlDsl class Tag(val name: String) {\n    val children = mutableListOf<Tag>()\n    fun child(name: String, block: Tag.() -> Unit) {\n        children += Tag(name).apply(block)\n    }\n}\nfun html(block: Tag.() -> Unit): Tag = Tag("html").apply(block)',
            caption: '@DslMarker keeps nested DSL blocks from accidentally calling methods on outer receivers.',
          },
          practice:
            'Design a small type-safe SQL or HTML builder DSL with @DslMarker and verify that calling a parent-only method directly inside a nested child block fails compilation.',
        },
      ],
      checkpoint:
        'Build a concurrent Kotlin service or CLI that fans out HTTP/file work with coroutineScope, streams results via cold Flow with flowOn and conflate/buffer backpressure, exposes status over StateFlow, and configures routes or pipelines via a @DslMarker builder.',
    },
    {
      level: 'expert',
      title: 'JVM bytecode, Java interop, K2/KSP, Multiplatform, and profiling',
      goal: 'Audit compiled JVM bytecode, engineer seamless Java interop, leverage K2/KSP and Kotlin Multiplatform, and verify coroutine timing and throughput under profilers.',
      lessons: [
        {
          id: 'bytecode-inspection-and-javap',
          title: 'Reading Kotlin bytecode with javap and spotting hidden allocations',
          summary:
            'Every Kotlin abstraction lowers cleanly to JVM bytecode—and checking it with javap -c -p (or IntelliJ\'s Show Kotlin Bytecode -> Decompile) separates fact from folklore. Bytecode inspection reveals Intrinsics.checkNotNullParameter guards at public boundaries, synthetic bridge methods for @JvmInline value classes, hidden Integer boxing inside generic List<Int> or () -> Int lambdas, and the exact label switch table generated for suspend functions. Auditing hot loops in bytecode catches accidental boxing or companion-object overhead before users feel it.',
          topics: ['javap -c -p disassembly', 'Intrinsics.checkNotNullParameter', 'primitive boxing in List<Int> vs IntArray', 'suspend Continuation switch state machine', '@JvmInline name mangling in bytecode'],
          snippet: {
            lang: 'kotlin',
            code: '// Compare bytecode via: kotlinc Demo.kt && javap -c -p DemoKt\nfun sumBoxed(xs: List<Int>): Int = xs.sum()       // iterates boxed Integer\nfun sumPrimitive(xs: IntArray): Int {             // raw int[] iload loop\n    var acc = 0; for (x in xs) acc += x; return acc\n}',
            caption: 'IntArray avoids per-element Integer heap objects that generic List<Int> allocates on the JVM.',
          },
          practice:
            'Compile both a generic List<Int> reduction and an IntArray reduction with kotlinc, disassemble both with javap -c, and count checkcast/intValue unboxing instructions.',
        },
        {
          id: 'idiomatic-java-interop',
          title: 'Designing bidirectional Java interop and taming platform types',
          summary:
            'Kotlin\'s killer JVM strength is seamless Java interop, but careless boundaries leak ugly FooKt.INSTANCE calls to Java or silent NullPointerExceptions from Java into Kotlin. Java declarations without @Nullable/@NotNull annotations appear in Kotlin as platform types (String!), disabling compile-time null checks—always assign explicit Kotlin types at the Java boundary and enable JSpecify/JSR-305 strict checking (-Xjsr305=strict). For libraries consumed from Java, apply @JvmName, @JvmStatic, @JvmOverloads, @JvmField, and @Throws, and test the compiled JAR from an actual Java source file.',
          topics: ['platform types (T!) and boundary sanitization', '-Xjsr305=strict and JSpecify annotations', '@JvmStatic, @JvmOverloads, @JvmName, @JvmField', '@Throws checked exception exposure for Java', 'testing public APIs from Java callers'],
          snippet: {
            lang: 'kotlin',
            code: '@file:JvmName("RetryPolicy")\npackage demo\n\nclass Backoff @JvmOverloads constructor(\n    @JvmField val baseMs: Long = 100L,\n    @JvmField val maxAttempts: Int = 5,\n) {\n    companion object {\n        @JvmStatic fun default(): Backoff = Backoff()\n    }\n}',
            caption: '@JvmOverloads, @JvmStatic, and @JvmField make Kotlin classes feel completely native from Java.',
          },
          practice:
            'Expose a Kotlin library class with default parameters, companion factory, and top-level helpers, then compile and run a pure Java consumer verifying clean call syntax without Companion or Kt noise.',
        },
        {
          id: 'k2-compiler-and-compiler-plugins',
          title: 'K2 compiler architecture (FIR/IR), KSP, and zero-reflection codegen',
          summary:
            'Kotlin 2.0 introduced the K2 compiler built around a unified Frontend Intermediate Representation (FIR) feeding a shared IR backend across JVM, Native, JS, and Wasm—delivering dramatically faster incremental builds and sharper smart casts. Modern Kotlin avoids slow runtime reflection (kotlin-reflect adds startup overhead and binary bloat) in favor of compile-time plugins: kotlinx.serialization generates typed serializers directly in IR, while KSP (Kotlin Symbol Processing) generates source code up to twice as fast as legacy Java kapt annotation processing.',
          topics: ['K2 FIR frontend and shared IR backend', 'kotlinx.serialization compile-time codecs', 'KSP vs legacy kapt annotation processing', 'avoiding kotlin-reflect startup overhead', 'binary-compatibility-validator API dumps'],
          snippet: {
            lang: 'kotlin',
            code: 'import kotlinx.serialization.*\nimport kotlinx.serialization.json.Json\n\n@Serializable\ndata class Metric(val name: String, val ms: Double)\n\nval encoded = Json.encodeToString(Metric("db_query", 4.2))',
            caption: '@Serializable generates a reflection-free serializer at compile time via a Kotlin compiler plugin.',
          },
          practice:
            'Replace a reflection-based JSON mapper with kotlinx.serialization in a small Gradle project and compare startup latency and fat-JAR size.',
        },
        {
          id: 'kotlin-multiplatform-architecture',
          title: 'Kotlin Multiplatform (KMP): source sets and expect/actual',
          summary:
            'Kotlin Multiplatform lets you compile shared domain logic, networking (Ktor), serialization, and SQLite persistence (SQLDelight/Room) across JVM, Android, iOS/macOS via Kotlin/Native, and WebAssembly while keeping native UIs. Structure Gradle projects with pure portable interfaces in commonMain and isolate OS-specific bindings (clocks, secure storage, file paths) inside thin expect/actual declarations or injected interfaces in jvmMain and iosMain. Remember Kotlin/Native uses an automatic tracing GC with frozen-free multithreading, but interoperating with Swift requires careful modeling of sealed classes, generics, and suspend functions.',
          topics: ['commonMain, jvmMain, nativeMain source sets', 'expect and actual vs interface injection', 'Kotlin/Native memory model and Swift interop', 'Ktor + kotlinx.serialization + kotlinx-datetime', 'Wasm/JS targets in KMP'],
          practice:
            'Set up a two-target Kotlin Multiplatform Gradle project (jvm and linuxX64 or js) sharing a pure validation/codec module in commonMain with platform-specific clock implementations tested on both targets.',
        },
        {
          id: 'coroutine-testing-and-debugging',
          title: 'Deterministic coroutine testing, Turbine, and DebugProbes',
          summary:
            'Never test coroutines with real Thread.sleep or fragile wall-clock delays: kotlinx-coroutines-test provides runTest and StandardTestDispatcher, which execute delay() calls in virtual time so a 10-minute retry backoff test finishes in 2 milliseconds. Always inject CoroutineDispatcher via constructors so production code uses Dispatchers.IO while tests substitute TestDispatcher cleanly, and use Cash App\'s Turbine library for crisp step-by-step Flow assertions. In staging or debugging deadlocks, enable -Dkotlinx.coroutines.debug or DebugProbes.dumpCoroutines() to inspect every suspended coroutine stack trace.',
          topics: ['runTest and virtual time (advanceTimeBy)', 'StandardTestDispatcher vs UnconfinedTestDispatcher', 'dispatcher injection for testability', 'Turbine awaitItem() Flow testing', 'DebugProbes and -Dkotlinx.coroutines.debug'],
          snippet: {
            lang: 'kotlin',
            code: 'import kotlinx.coroutines.test.*\nimport kotlinx.coroutines.delay\nimport kotlin.test.*\n\n@Test fun retryCompletesInVirtualTime() = runTest {\n    var done = false\n    val job = backgroundScope.launch { delay(60_000); done = true }\n    advanceTimeBy(60_000); runCurrent()\n    assertTrue(done); job.cancel()\n}',
            caption: 'runTest advances a 60-second coroutine delay instantaneously without slowing down CI.',
          },
          practice:
            'Write a debounced search view-model using Flow.debounce and flatMapLatest, and test rapid typing, cancellation, and error recovery deterministically using runTest and advanceTimeBy.',
        },
        {
          id: 'profiling-jmh-and-production-tuning',
          title: 'Benchmarking with kotlinx-benchmark and profiling with async-profiler',
          summary:
            'Because JVM JIT warm-up and dead-code elimination invalidate naive measureTimeMillis loops, always benchmark hot Kotlin code with kotlinx-benchmark (backed by JMH on JVM) using Blackhole sinks. Profile live services with Java Flight Recorder (JFR) or async-profiler (-e alloc and -e cpu flamegraphs) to pinpoint coroutine context-switching churn, excessive boxing, or dispatcher starvation from blocking calls mistakenly run on Dispatchers.Default. Track public ABI surface with Kotlin\'s binary-compatibility-validator plugin before publishing libraries.',
          topics: ['kotlinx-benchmark / JMH warm-up and Blackhole', 'async-profiler CPU and allocation flamegraphs', 'Java Flight Recorder (JFR) in production', 'detecting blocking calls on Dispatchers.Default', 'binary-compatibility-validator (.api files)'],
          practice:
            'Run a JMH / kotlinx-benchmark comparison of IntArray vs List<Int> vs Sequence<Int> across 100 and 100,000 elements, and capture an async-profiler allocation flamegraph.',
        },
      ],
      checkpoint:
        'Publish a profiled, Java-interoperable (or KMP) Kotlin library with @JvmInline value classes, kotlinx.serialization codecs, deterministic runTest coroutine tests, javap bytecode audit notes, and a JMH/async-profiler report.',
    },
  ],
  projects: [
    {
      id: 'cli-expense-ledger',
      title: 'Null-safe CLI expense splitter and ledger',
      level: 'foundation',
      pitch:
        'Build a Gradle Kotlin CLI that parses CSV expense entries using strict null safety, computes per-person balances in integer cents, and outputs minimal settlement transfers. Practice expression-oriented control flow and collection grouping with zero !! assertions.',
      skills: ['null safety (?. / ?:)', 'collection pipelines', 'Gradle Kotlin DSL'],
      milestones: [
        'Parse and validate CSV lines into immutable records reporting exact line errors',
        'Aggregate balances per participant in integer cents using groupingBy and fold',
        'Compute minimal debt-settlement transfers and verify zero-sum invariants',
      ],
    },
    {
      id: 'null-safe-env-config-parser',
      title: 'Typed environment and .env configuration validator',
      level: 'foundation',
      pitch:
        'Create a reusable configuration loader that merges .env files and environment variables, distinguishes missing keys from blank values, and validates ports, URLs, and durations cleanly. Print all configuration errors together rather than failing on the first one.',
      skills: ['when expressions and ranges', 'classes and init require', 'string parsing'],
      milestones: [
        'Parse quoted values, comments, and multiline entries without throwing on bad lines',
        'Validate port ranges, booleans, and durations with descriptive error messages',
        'Test missing, blank, and out-of-range fixtures with automated assertions',
      ],
    },
    {
      id: 'sealed-order-state-machine',
      title: 'Exhaustive sealed-hierarchy order workflow engine',
      level: 'core',
      pitch:
        'Model an e-commerce or transit-ticketing lifecycle using @JvmInline value classes for IDs/money and sealed interfaces for states, commands, and domain events. Keep the state transition reducer 100% pure and verify every valid and invalid transition in JUnit 5.',
      skills: ['sealed interfaces and exhaustive when', '@JvmInline value classes', 'JUnit 5 parameterized tests'],
      milestones: [
        'Define Draft, Paid, Shipped, Cancelled, and Refunded states as a sealed hierarchy',
        'Implement a pure reduce(state, command) returning a sealed TransitionResult',
        'Write parameterized JUnit 5 tests covering illegal transitions and idempotent replays',
      ],
    },
    {
      id: 'dsl-markdown-html-builder',
      title: 'Type-safe HTML and SVG report builder DSL',
      level: 'core',
      pitch:
        'Design a declarative Kotlin builder DSL using lambdas with receiver, operator overloading, and @DslMarker to render escaped HTML tables and inline SVG sparklines from structured metrics. Guarantee automatic HTML entity escaping by construction.',
      skills: ['receiver lambdas (T.() -> Unit)', '@DslMarker scoping', 'extension functions'],
      milestones: [
        'Implement nested tag builders with @DslMarker preventing invalid outer-scope calls',
        'Escape attribute and text nodes automatically to prevent HTML injection',
        'Generate a complete multi-chart HTML report from sample benchmark JSON',
      ],
    },
    {
      id: 'sequence-log-analytics-cli',
      title: 'Lazy Sequence streaming server-log analyzer',
      level: 'core',
      pitch:
        'Process gigabyte-scale HTTP access logs in constant memory using File.useLines and Kotlin Sequence pipelines to compute p50/p95/p99 latencies, error rates, and top slow routes. Compare heap usage against an eager List implementation.',
      skills: ['Sequence lazy pipelines', 'resource safety (useLines)', 'collection aggregations'],
      milestones: [
        'Stream log lines via useLines and parse status, route, and latency with mapNotNull',
        'Compute per-endpoint histograms and percentiles without loading the whole file',
        'Benchmark peak heap memory against an eager readLines() baseline',
      ],
    },
    {
      id: 'structured-crawler-coroutines',
      title: 'Structured concurrent link checker and rate-limited crawler',
      level: 'advanced',
      pitch:
        'Build an async website link validator using Kotlin coroutines, Semaphore/limitedParallelism concurrency caps, per-host rate limiting, and cooperative cancellation on Ctrl-C or global timeouts. Ensure zero leaked coroutines on error or abort.',
      skills: ['coroutineScope and supervisorScope', 'cooperative cancellation', 'Channel work queues'],
      milestones: [
        'Fan out bounded worker coroutines over a Channel with visited-URL deduplication',
        'Enforce per-request withTimeout and graceful shutdown on cancellation signals',
        'Verify cancellation propagation and retry backoff in milliseconds via runTest',
      ],
    },
    {
      id: 'flow-live-metrics-aggregator',
      title: 'Backpressured Flow telemetry window aggregator',
      level: 'advanced',
      pitch:
        'Ingest high-frequency simulated sensor events over a cold Flow, apply flowOn(Dispatchers.Default), rolling window statistics, and conflate/buffer policies, and broadcast live alerts via StateFlow and SharedFlow. Verify stream behavior deterministically with Turbine.',
      skills: ['Flow, StateFlow, SharedFlow', 'flowOn and backpressure', 'Turbine and runTest'],
      milestones: [
        'Implement tumbling and sliding time-window reducers using Flow operators',
        'Demonstrate buffer vs conflate vs collectLatest under simulated slow consumers',
        'Test bursty emissions and alert thresholds deterministically with runTest and Turbine',
      ],
      stretch: 'Expose the live StateFlow stream over Server-Sent Events (SSE) using Ktor.',
    },
    {
      id: 'ktor-typed-rest-service',
      title: 'Ktor async REST API with kotlinx.serialization and SQLite',
      level: 'advanced',
      pitch:
        'Build a production-structured Ktor HTTP service featuring type-safe routing, reflection-free kotlinx.serialization JSON codecs, coroutine-safe SQLite/PostgreSQL persistence, and structured error mapping. Test every route end-to-end with Ktor\'s testApplication.',
      skills: ['Ktor routing and plugins', 'kotlinx.serialization', 'withContext(Dispatchers.IO)'],
      milestones: [
        'Define versioned JSON DTOs with @Serializable and strict validation errors',
        'Isolate blocking JDBC queries on Dispatchers.IO with proper connection pooling',
        'Write integration tests with Ktor testApplication covering concurrency and 4xx/5xx cases',
      ],
    },
    {
      id: 'kmp-offline-sync-engine',
      title: 'Kotlin Multiplatform offline-first sync engine',
      level: 'expert',
      pitch:
        'Architect a KMP library in commonMain implementing an outbox sync queue with idempotency keys, exponential backoff, conflict resolution, and deterministic virtual-time tests, targeting both JVM and Kotlin/Native (or JS). Provide thin expect/actual storage and clock bindings.',
      skills: ['Kotlin Multiplatform source sets', 'expect/actual abstractions', 'coroutines and runTest'],
      milestones: [
        'Keep 100% of sync state machine and retry scheduling pure inside commonMain',
        'Implement platform storage/clock bindings and verify identical behavior across targets',
        'Simulate dropped packets, process restarts, and duplicate server deliveries in runTest',
      ],
    },
    {
      id: 'zero-reflection-ksp-validator',
      title: 'Compile-time KSP bean validator with Java interop & JMH benchmarks',
      level: 'expert',
      pitch:
        'Write a Kotlin Symbol Processing (KSP) compiler plugin that inspects custom annotations (@Min, @NotBlank, @Pattern) on data classes at build time and generates zero-reflection validator functions callable cleanly from both Kotlin and Java. Benchmark against reflection via JMH.',
      skills: ['KSP symbol processing', 'Java interop (@JvmStatic)', 'JMH and javap auditing'],
      milestones: [
        'Implement a KSP SymbolProcessor generating typed validate() extension functions',
        'Verify clean Java consumption and inspect generated bytecode with javap -c',
        'Benchmark generated validators vs kotlin-reflect using kotlinx-benchmark/JMH',
      ],
    },
  ],
  books: [
    {
      title: 'Kotlin in Action (2nd Edition)',
      author: 'Sebastian Aigner, Roman Elizarov, Svetlana Isakova, and Dmitry Jemerov',
      kind: 'book',
      note: 'Updated authoritative guide co-authored by Kotlin team leads, covering coroutines, Flow, and modern idioms.',
    },
    {
      title: 'Effective Kotlin (2nd Edition)',
      author: 'Marcin Moskala',
      kind: 'book',
      note: 'Item-by-item engineering best practices covering safety, readability, inline performance, and API design.',
    },
    {
      title: 'Kotlin Coroutines: Deep Dive',
      author: 'Marcin Moskala',
      kind: 'book',
      note: 'Focused deep dive into CPS internals, structured concurrency, cancellation, Flow, channels, and testing.',
    },
    {
      title: 'Functional Programming in Kotlin',
      author: 'Marco Vermeulen, Rúnar Bjarnason, and Paul Chiusano',
      kind: 'book',
      note: 'Teaches pure functional architecture, algebraic data types, and principled error handling in Kotlin.',
    },
  ],
  resources: [
    {
      title: 'Kotlin Official Documentation',
      url: 'https://kotlinlang.org/docs/home.html',
      kind: 'docs',
      free: true,
      note: 'Complete language specification, coroutines guide, K2 migration docs, and Kotlin Multiplatform handbook.',
    },
    {
      title: 'Kotlin Coroutines Guide',
      url: 'https://kotlinlang.org/docs/coroutines-guide.html',
      kind: 'docs',
      free: true,
      note: 'Official structured concurrency, Flow, channels, and exception-handling reference.',
    },
    {
      title: 'Kotlin Playground & Koans',
      url: 'https://play.kotlinlang.org/',
      kind: 'practice',
      free: true,
      note: 'Interactive browser REPL and guided Koans exercises covering idiomatic Kotlin features.',
    },
    {
      title: 'Exercism Kotlin Track',
      url: 'https://exercism.org/tracks/kotlin',
      kind: 'practice',
      free: true,
      note: 'Hands-on exercises with automated Gradle test suites and idiomatic mentoring.',
    },
    {
      title: 'Ktor Documentation',
      url: 'https://ktor.io/docs/',
      kind: 'docs',
      free: true,
      note: 'Official guide for building asynchronous Kotlin servers and multiplatform HTTP clients.',
    },
  ],
}
