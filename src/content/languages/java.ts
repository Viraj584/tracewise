import type { Language } from '../schema'

export const language: Language = {
  id: 'java',
  name: 'Java',
  family: 'jvm',
  year: 1995,
  creators: 'James Gosling and the Sun Microsystems team',
  paradigms: ['object-oriented', 'generic', 'imperative', 'functional'],
  typing: 'static, strong, nominal, local inference (var)',
  usedFor: ['high-scale backend microservices', 'distributed data systems (Kafka, Flink, Elasticsearch)', 'financial and enterprise platforms', 'developer tooling and Android'],
  tagline: 'Build long-lived, observable services on a battle-tested JIT compiler and modern Virtual Threads.',
  hello: {
    lang: 'java',
    code: 'public class Hello {\n    public static void main(String[] args) {\n        System.out.println("Hello from Java");\n    }\n}',
  },
  visual: 'vm-bytecode',
  related: ['kotlin', 'scala', 'c-sharp', 'go', 'groovy'],
  stages: [
    {
      level: 'foundation',
      title: 'JDK toolchain, primitives, strings, records, and safe I/O',
      goal: 'Compile modern Java 21 programs, avoid boxing and overflow pitfalls, model data with records, and close resources deterministically.',
      lessons: [
        {
          id: 'jdk-javac-and-jvm-model',
          title: 'The JDK, javac bytecode, jshell, and local var inference',
          summary:
            'Java source files compile via javac into platform-neutral .class bytecode executed by the Java Virtual Machine (java), while jshell gives you an instant REPL to test APIs interactively. Organize classes into reverse-domain packages matching directory paths, and use var for local variables when the right-hand side makes the type obvious (var map = new HashMap<String, Integer>()). Note that Java 21+ can even launch single-file scripts directly with java Hello.java during early learning.',
          topics: ['javac -> .class bytecode -> JVM execution', 'jshell interactive REPL', 'packages and classpath basics', 'var local type inference (Java 10+)', 'public static void main entry point'],
          snippet: {
            lang: 'java',
            code: 'package demo;\n\npublic class Start {\n    public static void main(String[] args) {\n        var message = "JVM ready: " + Runtime.version();\n        System.out.println(message);\n    }\n}',
            caption: 'var reduces local type noise while keeping full compile-time static typing.',
          },
          practice:
            'Launch jshell to explore Math and String methods, then compile a packaged .java file with javac -d out and run it with java -cp out.',
        },
        {
          id: 'primitives-widening-and-boxing',
          title: 'Primitives, silent overflow, BigDecimal, and autoboxing traps',
          summary:
            'Java separates eight stack-friendly primitives (int, long, double, boolean, etc.) from heap-allocated reference objects. Integer arithmetic silently wraps on overflow—always widen with an L suffix (3_000_000L * 1024) or use Math.multiplyExact when overflow should throw, and represent money with BigDecimal constructed from a String (new BigDecimal("0.10")), never from a binary double! Beware autoboxing equality: Integer caches values from -128 to 127, so Integer.valueOf(128) == Integer.valueOf(128) evaluates false while 127 == 127 evaluates true.',
          topics: ['eight primitive types and numeric underscores', 'silent int overflow vs Math.addExact / multiplyExact', 'BigDecimal("0.10") exact decimal arithmetic', 'autoboxing overhead and Integer(-128..127) == trap', 'comparing boxed values with .equals()'],
          snippet: {
            lang: 'java',
            code: 'import java.math.BigDecimal;\n\nlong totalBytes = 3_000_000L * 1024; // L widens before multiplying\nvar price = new BigDecimal("19.99");\nvar tax   = new BigDecimal("0.08");\nvar total = price.add(price.multiply(tax));',
            caption: 'Construct BigDecimal from String literals to avoid binary IEEE-754 representation drift.',
          },
          practice:
            'Test Integer == comparison at 127 vs 128 in jshell, then write a transit fare calculator using integer cents or BigDecimal with Math.multiplyExact overflow guards.',
        },
        {
          id: 'strings-utf16-and-text-blocks',
          title: 'Immutable Strings, .equals(), UTF-16 code points, and text blocks',
          summary:
            'Java Strings are immutable objects backed internally by compact byte arrays, so comparing two strings with == tests reference identity rather than character contents—always compare with a.equals(b) or null-safe Objects.equals(a, b). Because String.length() counts UTF-16 code units rather than Unicode characters, emoji like "🚀" have length 2; iterate true Unicode scalar values via str.codePoints(). Use StringBuilder inside loops instead of repeated += concatenation, and use triple-quoted text blocks (""") for readable JSON or SQL.',
          topics: ['String immutability and Objects.equals(a, b)', 'StringBuilder in loops vs O(n^2) concatenation', 'UTF-16 char vs String.codePoints() for Unicode', 'Java 15+ multiline text blocks (""")', 'String.formatted() template formatting'],
          snippet: {
            lang: 'java',
            code: 'import java.util.Objects;\n\nString s = "Go 🚀";\nint units = s.length();                  // 5 UTF-16 code units\nlong points = s.codePoints().count();    // 4 Unicode code points\nboolean same = Objects.equals("ok", new String("ok")); // true',
            caption: 'Use codePoints() for accurate Unicode counts and Objects.equals() for null-safe equality.',
          },
          practice:
            'Write a CLI that compares .length(), .codePoints().count(), and UTF-8 byte length across ASCII, accented Latin, CJK, and emoji strings.',
        },
        {
          id: 'arrays-lists-and-control-flow',
          title: 'Arrays, unmodifiable List.of, and modern switch expressions',
          summary:
            'Fixed arrays (int[]) offer raw contiguous speed for primitives, whereas ArrayList<T> handles resizable object sequences. Java 9+ factory methods List.of(...), Set.of(...), and Map.of(...) create compact, immutable collections that forbid null elements and throw UnsupportedOperationException if mutated—prefer them over mutable arrays for constants. Java 14+ arrow switch expressions (case "A" -> 1;) return values directly, enforce exhaustiveness, and eliminate C-style accidental fallthrough completely.',
          topics: ['fixed primitive arrays vs ArrayList<T>', 'immutable List.of / Set.of / Map.of (no nulls)', 'enhanced for loops', 'arrow switch expressions (->) with zero fallthrough', 'yield inside multi-statement switch blocks'],
          snippet: {
            lang: 'java',
            code: 'int zoneFareCents(int zone) {\n    return switch (zone) {\n        case 1 -> 250;\n        case 2, 3 -> 400;\n        default -> throw new IllegalArgumentException("Unknown zone: " + zone);\n    };\n}',
            caption: 'Arrow switch expressions cannot fall through and are checked for exhaustiveness by javac.',
          },
          practice:
            'Build a zone-fare lookup table using immutable List.of/Map.of and an arrow switch expression, verifying IllegalArgumentException on out-of-range zones.',
        },
        {
          id: 'classes-records-and-encapsulation',
          title: 'Immutable records, compact constructors, and rich enums',
          summary:
            'Historically Java required 60 lines of getters, equals, hashCode, and toString for a simple data carrier. Modern Java 16+ replaces all of it with one line: record Reading(int channel, double volts) {}, generating immutable final fields, value equality, and clean formatting automatically—and allowing a compact constructor to validate invariants before assignment. Pair records with rich enum types (which can carry fields, constructors, and methods) instead of integer or string constants.',
          topics: ['Java 16+ record syntax and generated methods', 'compact constructors for invariant validation', 'final fields and defensive immutability', 'enums with fields, methods, and EnumSet/EnumMap', 'static factory methods vs public constructors'],
          snippet: {
            lang: 'java',
            code: 'public record Reading(int channel, double volts) {\n    public Reading {\n        if (channel < 0) throw new IllegalArgumentException("negative channel");\n        if (!Double.isFinite(volts)) throw new IllegalArgumentException("non-finite volts");\n    }\n}',
            caption: 'Compact record constructors validate invariants cleanly without repeating field assignments.',
          },
          practice:
            'Model an accession catalog item using a validated record and a Status enum with display labels, testing value equality and invalid-input rejections.',
        },
        {
          id: 'exceptions-and-try-with-resources',
          title: 'Checked vs unchecked exceptions, NIO Files, and try-with-resources',
          summary:
            'Java distinguishes checked exceptions (IOException, which callers must handle or declare) from unchecked RuntimeExceptions (IllegalArgumentException, NullPointerException) signaling programming errors or unrecoverable conditions. Always wrap AutoCloseable streams, files, and JDBC connections in try-with-resources: Java closes every resource deterministically even when exceptions throw, and attaches close failures as suppressed exceptions instead of masking the primary error. Prefer java.nio.file.Path and Files over legacy java.io.File.',
          topics: ['checked vs unchecked (RuntimeException) hierarchy', 'try-with-resources and AutoCloseable', 'suppressed exceptions (Throwable.getSuppressed)', 'java.nio.file.Path and Files.newBufferedReader', 'wrapping exceptions with cause preservation'],
          snippet: {
            lang: 'java',
            code: 'import java.io.IOException;\nimport java.nio.charset.StandardCharsets;\nimport java.nio.file.Files;\nimport java.nio.file.Path;\n\nlong countLines(Path path) throws IOException {\n    try (var lines = Files.lines(path, StandardCharsets.UTF_8)) {\n        return lines.count();\n    }\n}',
            caption: 'Files.lines holds an open OS file descriptor—always close it via try-with-resources.',
          },
          practice:
            'Write a line-by-line file importer using try-with-resources and Files.newBufferedReader that reports line-numbered parse failures and proves the handle closes on error.',
        },
      ],
      checkpoint:
        'Build a Java 21 transit-fare and Unicode analyzer CLI using validated records, BigDecimal, arrow switch expressions, codePoints(), and try-with-resources over java.nio.file.Path.',
    },
    {
      level: 'core',
      title: 'Collections, sealed hierarchies, generics, streams, and builds',
      goal: 'Design idiomatic Java 21 packages with sealed ADTs, PECS-safe generics, Stream pipelines, java.time, and JUnit 5 test suites.',
      lessons: [
        {
          id: 'collections-equals-and-hashcode',
          title: 'Collections Framework and the equals/hashCode contract',
          summary:
            'Choose data structures intentionally: ArrayList for random access, ArrayDeque for stacks and queues (never legacy synchronized Stack or pointer-heavy LinkedList), HashMap with .merge() and .computeIfAbsent() for O(1) indexing, and EnumMap/EnumSet for bitmask-fast enum keys. Always uphold the equals/hashCode contract—if a.equals(b) is true, a.hashCode() MUST equal b.hashCode(), and never mutate a field used in hashCode while the object sits as a key inside a HashMap or HashSet, or it becomes permanently lost.',
          topics: ['ArrayList vs ArrayDeque vs LinkedList', 'HashMap.merge and computeIfAbsent idioms', 'TreeMap / TreeSet sorted views and Comparator.comparing', 'the equals/hashCode consistency contract', 'why mutable HashMap keys corrupt lookups'],
          snippet: {
            lang: 'java',
            code: 'import java.util.HashMap;\nimport java.util.List;\n\nvar counts = new HashMap<String, Integer>();\nfor (var tag : List.of("jvm", "gc", "jvm")) {\n    counts.merge(tag, 1, Integer::sum);\n}',
            caption: 'Map.merge handles both first insertion and increment atomically in one hash lookup.',
          },
          practice:
            'Build an accession catalog backed by HashMap and TreeMap using record keys, then write a failing demo proving how mutating a mutable key\'s hashCode breaks HashMap.get.',
        },
        {
          id: 'interfaces-composition-and-sealed-hierarchies',
          title: 'Composition, sealed interfaces, and exhaustive pattern matching',
          summary:
            'Prefer small, focused interfaces and object composition over deep class inheritance hierarchies that couple subclasses tightly to base-class internals. Modern Java 17–21 brings full algebraic data types to the JVM: declare a sealed interface permitting a fixed set of record implementations, and match them exhaustively with Java 21 pattern-matching switch (including record deconstruction and when guards)—so javac flags every switch that misses a permitted subtype without needing a catch-all default.',
          topics: ['composition over inheritance', 'sealed interface ... permits ...', 'record pattern deconstruction in switch', 'guarded patterns (when clause)', 'compile-time exhaustiveness without default'],
          snippet: {
            lang: 'java',
            code: 'sealed interface Expr permits Num, Add {}\nrecord Num(int v) implements Expr {}\nrecord Add(Expr l, Expr r) implements Expr {}\n\nint eval(Expr e) {\n    return switch (e) {\n        case Num(var v) -> v;\n        case Add(var l, var r) -> eval(l) + eval(r);\n    };\n}',
            caption: 'Sealed interfaces plus record patterns give Java exhaustive algebraic data types.',
          },
          practice:
            'Extend Expr with Mul and Neg permitted records, add a simplify(Expr) pass using guarded when patterns, and verify javac flags any switch missing a variant.',
        },
        {
          id: 'generics-erasure-and-pecs',
          title: 'Generics, type erasure, and the PECS wildcard rule',
          summary:
            'Java generics provide compile-time type safety and erase type parameters to Object (or their upper bound) in bytecode for backwards compatibility—which is why new T() and obj instanceof List<String> are illegal at runtime. Because generic collections are invariant (List<Integer> is NOT a subtype of List<Number>), follow Joshua Bloch\'s PECS rule when writing reusable library APIs: Producer Extends (Collection<? extends T> to read from) and Consumer Super (Collection<? super T> to write into).',
          topics: ['generic classes, methods, and bounds (<T extends Comparable<T>>)', 'type erasure consequences at runtime', 'invariance of List<T> vs covariant arrays', 'PECS: Producer extends, Consumer super', 'avoiding raw types and unchecked casts'],
          snippet: {
            lang: 'java',
            code: 'import java.util.Collection;\n\nstatic <T> void copyAll(Collection<? extends T> src, Collection<? super T> dst) {\n    for (T item : src) {\n        dst.add(item);\n    }\n}',
            caption: 'PECS allows copying a List<Integer> cleanly into a List<Number> or Collection<Object>.',
          },
          practice:
            'Write a generic maxBy(Collection<? extends T>, Comparator<? super T>) utility and verify it accepts List<Integer> with a Comparator<Number>.',
        },
        {
          id: 'lambdas-optional-and-streams',
          title: 'Lambdas, Optional discipline, and Stream pipelines',
          summary:
            'Streams express declarative, lazy data pipelines (filter, map, flatMap, sorted) that do zero work until a terminal operation (.toList(), collect(Collectors.groupingBy(...)), reduce) executes. Never mutate external shared collections inside a Stream lambda—especially with .parallel()—and treat Optional<T> strictly as a method return type signaling absence (never as a class field or method parameter, and avoid bare .get() in favor of .orElseThrow() or .map()).',
          topics: ['functional interfaces and method references (::)', 'lazy intermediate vs terminal Stream ops', 'Collectors (groupingBy, counting, mapping, toMap)', 'Optional<T> best practices (avoiding bare .get())', 'side-effect-free pipelines and parallelStream cautions'],
          snippet: {
            lang: 'java',
            code: 'import java.util.List;\nimport java.util.Map;\nimport java.util.stream.Collectors;\n\nrecord Sale(String region, int cents) {}\n\nMap<String, Integer> totalsByRegion(List<Sale> sales) {\n    return sales.stream().collect(\n        Collectors.groupingBy(Sale::region, Collectors.summingInt(Sale::cents)));\n}',
            caption: 'Collectors.groupingBy + summingInt aggregates cleanly without mutating external maps.',
          },
          practice:
            'Write a sales-dataset analyzer using Streams and Collectors.groupingBy / summarizingInt, then verify it handles duplicate keys and empty streams cleanly.',
        },
        {
          id: 'java-time-and-modern-io',
          title: 'Immutable java.time, injectable Clock, and HttpClient',
          summary:
            'Never use legacy mutable java.util.Date or Calendar in new code—java.time (JSR-310) provides immutable, thread-safe types separating machine timestamps (Instant), calendar dates (LocalDate), time-zoned moments (ZonedDateTime), and elapsed amounts (Duration). Always inject java.time.Clock into services instead of calling Instant.now() directly so unit tests can travel through time deterministically with Clock.fixed(). Pair java.time with standard java.net.http.HttpClient for HTTP/2 and explicit connect/request timeouts.',
          topics: ['Instant, LocalDate, ZonedDateTime, Duration, Period', 'injecting java.time.Clock for deterministic tests', 'ISO-8601 DateTimeFormatter parsing', 'java.net.http.HttpClient with timeouts', 'avoiding legacy Date/SimpleDateFormat bugs'],
          snippet: {
            lang: 'java',
            code: 'import java.time.Clock;\nimport java.time.Duration;\nimport java.time.Instant;\n\nboolean isExpired(Instant createdAt, Duration ttl, Clock clock) {\n    return createdAt.plus(ttl).isBefore(clock.instant());\n}',
            caption: 'Passing Clock lets unit tests verify expiry boundaries instantaneously without Thread.sleep.',
          },
          practice:
            'Build an expiry-checking service accepting a Clock parameter and test edge cases using Clock.fixed and Clock.offset in JUnit 5.',
        },
        {
          id: 'maven-gradle-junit5-and-logging',
          title: 'Maven/Gradle builds, JUnit 5 testing, and SLF4J logging',
          summary:
            'Real Java projects use Maven (pom.xml) or Gradle (build.gradle.kts) with standard src/main/java and src/test/java layouts, reproducible wrapper scripts (./mvnw or ./gradlew), and explicit Java toolchain pins. Write crisp JUnit 5 suites using @ParameterizedTest (@CsvSource / @MethodSource), @TempDir for isolated file tests, and AssertJ fluent assertions. Log through SLF4J with parameterized placeholders (log.warn("retry {} for {}", n, id)) rather than System.out.println or eager string concatenation.',
          topics: ['Maven (pom.xml) and Gradle (build.gradle.kts) wrappers', 'standard src/main/java and src/test/java layout', 'JUnit 5 @ParameterizedTest, @TempDir, assertThrows', 'SLF4J parameterized logging vs System.out', 'Checkstyle / SpotBugs / Error Prone static checks'],
          practice:
            'Create a Maven or Gradle project with JUnit 5 @ParameterizedTest and @TempDir tests for a CSV importer, running ./mvnw test or ./gradlew test cleanly.',
        },
      ],
      checkpoint:
        'Build a Maven/Gradle Java 21 expression evaluator and streaming CSV importer using sealed interfaces, pattern-matching switch, PECS generics, java.time.Clock, try-with-resources, and JUnit 5 parameterized tests.',
    },
    {
      level: 'advanced',
      title: 'Java Memory Model, concurrency, Virtual Threads, and modern APIs',
      goal: 'Write race-free concurrent JVM systems using happens-before guarantees, Executors, Java 21 Virtual Threads, NIO, and JPMS modules.',
      lessons: [
        {
          id: 'jmm-visibility-volatile-and-atomics',
          title: 'The Java Memory Model, volatile, Atomic*, and LongAdder',
          summary:
            'Without synchronization, the JVM and CPU may reorder instructions or cache fields in registers so Thread B never observes Thread A\'s write! The Java Memory Model (JMM) defines happens-before edges established by monitor lock/unlock, volatile write/read, final-field safe publication, and thread start/join. Remember volatile guarantees visibility and ordering—NOT atomicity of compound read-modify-write ops like count++—so use AtomicLong, compareAndSet, or striped LongAdder for high-contention concurrent counters.',
          topics: ['JMM happens-before visibility rules', 'volatile reads/writes vs compound count++ race', 'AtomicLong, AtomicReference, and CAS loops', 'LongAdder striped counters under high contention', 'safe publication via final fields'],
          snippet: {
            lang: 'java',
            code: 'import java.util.concurrent.atomic.LongAdder;\n\nfinal class Metrics {\n    private volatile boolean accepting = true;\n    private final LongAdder requests = new LongAdder();\n\n    void record() { if (accepting) requests.increment(); }\n    void stop()   { accepting = false; }\n    long total()  { return requests.sum(); }\n}',
            caption: 'LongAdder stripes updates across cache cells, outperforming AtomicLong under heavy thread contention.',
          },
          practice:
            'Demonstrate a broken unsynchronized counter incremented across 8 threads losing updates, then fix and compare throughput between synchronized, AtomicLong, and LongAdder.',
        },
        {
          id: 'locks-executors-and-completablefuture',
          title: 'Executors, BlockingQueue, ConcurrentHashMap, and interruption',
          summary:
            'Never spawn unbounded raw new Thread() instances per request—delegate task execution to ExecutorService (which implements AutoCloseable in Java 19+ for clean try-with-resources shutdown) and decouple producers from consumers with bounded ArrayBlockingQueue backpressure. Use ConcurrentHashMap\'s atomic compute/merge methods rather than check-then-act sequences, compose async pipelines with CompletableFuture, and ALWAYS handle InterruptedException properly by restoring the interrupt flag (Thread.currentThread().interrupt()) if you cannot rethrow it.',
          topics: ['ExecutorService and try-with-resources shutdown', 'ArrayBlockingQueue bounded backpressure', 'ConcurrentHashMap atomic compute vs check-then-act', 'CompletableFuture (supplyAsync, thenCompose, allOf)', 'InterruptedException hygiene (restoring interrupt flag)'],
          snippet: {
            lang: 'java',
            code: 'import java.util.concurrent.Executors;\n\ntry (var exec = Executors.newFixedThreadPool(4)) {\n    var f1 = exec.submit(() -> "digest-a");\n    var f2 = exec.submit(() -> "digest-b");\n    System.out.println(f1.get() + ", " + f2.get());\n}',
            caption: 'Java 19+ ExecutorService AutoCloseable awaits submitted tasks and shuts down pools cleanly.',
          },
          practice:
            'Build a parallel file-checksum pipeline with a fixed ExecutorService and bounded ArrayBlockingQueue, testing clean cancellation and InterruptedException propagation.',
        },
        {
          id: 'virtual-threads-and-project-loom',
          title: 'Java 21 Virtual Threads (Project Loom) and avoiding pinning',
          summary:
            'Java 21 Virtual Threads (Executors.newVirtualThreadPerTaskExecutor()) are cheap, JVM-scheduled user-mode threads multiplexed onto a small pool of OS carrier threads: whenever a virtual thread blocks on a socket, HttpClient, or JDBC call, the JVM automatically unmounts its continuation stack so the carrier thread immediately runs another task. This enables 100,000+ concurrent I/O requests with straightforward blocking code and readable stack traces—just avoid pooling virtual threads, bound downstream concurrency with a Semaphore, and on Java 21 prefer ReentrantLock over synchronized around blocking I/O to avoid carrier-thread pinning.',
          topics: ['Executors.newVirtualThreadPerTaskExecutor()', 'M:N mounting/unmounting on ForkJoinPool carriers', 'using Semaphore (not thread pools) to rate-limit virtual threads', 'carrier-thread pinning on synchronized (Java 21) vs ReentrantLock', 'Java 24+ JEP 491 unpinning awareness and StructuredTaskScope'],
          snippet: {
            lang: 'java',
            code: 'import java.util.concurrent.Executors;\nimport java.util.concurrent.Semaphore;\n\nvar limit = new Semaphore(16);\ntry (var exec = Executors.newVirtualThreadPerTaskExecutor()) {\n    for (int i = 0; i < 1000; i++) {\n        int id = i;\n        exec.submit(() -> {\n            limit.acquireUninterruptibly();\n            try { fetchRemote(id); } finally { limit.release(); }\n        });\n    }\n}',
            caption: 'One virtual thread per task + Semaphore gives high concurrency without overwhelming downstream DBs.',
          },
          practice:
            'Benchmark 2,000 simulated 50 ms I/O tasks on a 16-thread platform pool versus Executors.newVirtualThreadPerTaskExecutor(), inspecting thread dumps and pinning events via -Djdk.tracePinnedThreads=full.',
        },
        {
          id: 'reflection-annotations-and-proxies',
          title: 'Annotations, reflection, dynamic proxies, and MethodHandles',
          summary:
            'Java\'s enterprise ecosystem (Spring, Jackson, JUnit, Hibernate) leans on runtime @Retention(RetentionPolicy.RUNTIME) annotations, reflection (java.lang.reflect), and dynamic interface proxies (Proxy.newProxyInstance) to wire DI, serialization, and transactional interceptors. Understand how dynamic proxies work under the hood, know that MethodHandles / VarHandles offer faster, strongly typed alternatives to legacy reflection, and appreciate why modern frameworks shift reflection work to compile-time annotation processors or AOT generation for faster startup.',
          topics: ['custom annotations and @Retention / @Target', 'Class/Method reflection and access rules', 'Proxy.newProxyInstance InvocationHandler', 'MethodHandle and VarHandle', 'compile-time annotation processing vs runtime reflection'],
          practice:
            'Create a @Timed annotation and a Proxy.newProxyInstance wrapper that logs method durations for any interface implementation without modifying the target class.',
        },
        {
          id: 'nio-bytebuffer-and-ffm-api',
          title: 'Java NIO ByteBuffers and the Foreign Function & Memory API',
          summary:
            'High-performance Java servers (Netty, Kafka) bypass stream copying using java.nio.ByteBuffer (tracking position, limit, and capacity—don\'t forget .flip() before reading and .clear() before reusing!) and FileChannel.transferTo zero-copy sends. For native C interop and off-heap memory, Java 22+ standardizes the Foreign Function & Memory (FFM) API (Arena, MemorySegment, Linker), replacing fragile C JNI glue and deprecated sun.misc.Unsafe with deterministic arena lifetimes and bounds-checked off-heap access.',
          topics: ['ByteBuffer (position, limit, capacity, flip/clear)', 'direct off-heap buffers and FileChannel.transferTo', 'Java 22+ FFM API (Arena, MemorySegment, Linker)', 'deterministic off-heap cleanup via Arena.ofConfined()', 'migrating away from JNI and sun.misc.Unsafe'],
          snippet: {
            lang: 'java',
            code: 'import java.lang.foreign.Arena;\nimport java.lang.foreign.ValueLayout;\n\ntry (Arena arena = Arena.ofConfined()) {\n    var seg = arena.allocate(ValueLayout.JAVA_INT, 4);\n    seg.setAtIndex(ValueLayout.JAVA_INT, 0, 42);\n    int first = seg.getAtIndex(ValueLayout.JAVA_INT, 0);\n}',
            caption: 'Arena.ofConfined() guarantees deterministic off-heap deallocation and bounds checking on exit.',
          },
          practice:
            'Write a binary framing codec using ByteBuffer with explicit ByteOrder.BIG_ENDIAN, and experiment with Arena.ofConfined() MemorySegment slicing on Java 22+.',
        },
        {
          id: 'immutability-defensive-design-and-modules',
          title: 'Defensive copying, JPMS modules, ServiceLoader, and jlink',
          summary:
            'Keep domain invariants airtight by defensively copying mutable inputs (List.copyOf(items)) in constructors so callers cannot mutate your internal state after construction. For large libraries and deployable apps, the Java Platform Module System (module-info.java) enforces strong encapsulation—exporting only public API packages while hiding internal packages—and supports pluggable architectures via uses/provides + ServiceLoader. Pair JPMS with jlink to assemble stripped-down custom JRE images containing only the JDK modules your app actually uses.',
          topics: ['defensive copies (List.copyOf) in record constructors', 'module-info.java (requires, exports, opens)', 'plugin discovery with ServiceLoader (uses/provides)', 'building slim custom runtimes with jlink', 'strong encapsulation of JDK internals'],
          practice:
            'Split a small document extractor into api, provider, and app JPMS modules wired through ServiceLoader, then package a standalone trimmed runtime using jlink.',
        },
      ],
      checkpoint:
        'Build a Java 21 Virtual-Thread concurrent HTTP aggregator or JPMS ServiceLoader plugin indexer using ConcurrentHashMap/LongAdder, Semaphore rate limits, defensive immutability, and interrupt-safe shutdown tests.',
    },
    {
      level: 'expert',
      title: 'Bytecode, HotSpot JIT, GC internals, JFR, JMH, and tuning',
      goal: 'Read JVM bytecode, diagnose JIT and GC bottlenecks with JFR and async-profiler, run rigorous JMH benchmarks, and optimize container deployments.',
      lessons: [
        {
          id: 'bytecode-javap-and-classloading',
          title: 'Disassembling bytecode with javap and classloader mechanics',
          summary:
            'Running javap -c -p -v MyClass.class reveals exactly what javac emitted for the JVM\'s operand stack: primitive ops (iadd), virtual dispatch (invokevirtual), and invokedynamic (used by lambdas and modern StringConcatFactory to avoid generating anonymous inner classes or extra StringBuilders). Understand parent-first classloader delegation (Bootstrap -> Platform -> Application) and why retaining static references or ThreadLocal values in plugin/app-server environments prevents classloaders from unloading and triggers OutOfMemoryError: Metaspace.',
          topics: ['javap -c -p -v bytecode disassembly', 'operand stack vs local variable table', 'invokevirtual, invokeinterface, and invokedynamic', 'classloader delegation (Bootstrap/Platform/App)', 'Metaspace leaks from ThreadLocal / static retainers'],
          practice:
            'Run javap -c -v on a class containing a lambda, a record, and string concatenation, tracing the invokedynamic bootstrap methods and synthetic record bytecode.',
        },
        {
          id: 'hotspot-jit-inlining-and-escape',
          title: 'HotSpot tiered JIT, inlining, and escape-analysis scalar replacement',
          summary:
            'HotSpot starts in the interpreter to collect branch and receiver-type profiles, then compiles hot methods through C1 (fast client JIT) and C2 (aggressive server optimizing JIT). C2\'s two biggest superpowers are speculative inlining (turning monomorphic interface calls into direct inline code—which degrades if a call site turns megamorphic with 3+ implementations) and Escape Analysis, which proves short-lived objects like records or iterators never escape a method and performs Scalar Replacement—splitting fields straight into CPU registers with ZERO heap allocation!',
          topics: ['tiered compilation (Interpreter -> C1 -> C2)', 'monomorphic, bimorphic, and megamorphic call sites', 'method inlining budgets (-XX:MaxInlineSize)', 'Escape Analysis and Scalar Replacement (zero-alloc)', 'inspecting with -XX:+PrintCompilation and JITWatch'],
          practice:
            'Run a hot loop allocating a short-lived Point record with and without -XX:-DoEscapeAnalysis while observing allocation rate in JFR or JMH -prof gc.',
        },
        {
          id: 'garbage-collectors-g1-zgc-shenandoah',
          title: 'JVM garbage collectors: TLABs, G1, Generational ZGC, and logs',
          summary:
            'Most Java allocations are practically a single pointer bump inside each thread\'s private Thread-Local Allocation Buffer (TLAB), and generational collectors exploit the weak generational hypothesis (most objects die young). Choose the right GC for your SLA: G1 GC (default) balances throughput and pause targets (-XX:MaxGCPauseMillis), Generational ZGC (-XX:+UseZGC) delivers sub-millisecond pauses even on 64 GB+ heaps via colored pointers and load barriers, and Parallel GC maximizes batch throughput. Always inspect real behavior via unified logging (-Xlog:gc*:file=gc.log).',
          topics: ['TLAB fast bump-pointer allocation', 'generational hypothesis (Eden, Survivor, Old)', 'G1 GC regions and pause-time goals', 'Generational ZGC (-XX:+UseZGC) sub-ms pauses', 'reading unified -Xlog:gc* diagnostics'],
          practice:
            'Run an allocation-heavy workload under G1 GC and Generational ZGC with -Xlog:gc*, comparing p99 latency, GC pause durations, and total CPU overhead.',
        },
        {
          id: 'jfr-async-profiler-and-heap-dumps',
          title: 'Production diagnostics: JFR, async-profiler, and heap dumps',
          summary:
            'JDK Flight Recorder (JFR) is built directly into OpenJDK with roughly 1% overhead, letting you record live CPU, allocation, lock-contention, GC, and Virtual-Thread pinning events in production via jcmd <pid> JFR.start and inspect them in JDK Mission Control. Complement JFR with async-profiler for safepoint-bias-free CPU, wall-clock, and allocation flamegraphs, and configure -XX:+HeapDumpOnOutOfMemoryError so OOM crashes capture an .hprof snapshot whose dominator tree you can inspect in Eclipse MAT.',
          topics: ['JDK Flight Recorder (jcmd JFR.start / JFR.dump)', 'JDK Mission Control (JMC) event analysis', 'async-profiler flamegraphs (avoiding safepoint bias)', 'jstack / jcmd Thread.dump_to_file -format=json', '-XX:+HeapDumpOnOutOfMemoryError and Eclipse MAT'],
          practice:
            'Start a local service with -XX:StartFlightRecording=filename=app.jfr, drive load against it, and inspect top allocation sites, lock waits, and GC pauses in JFR (jfr summary / jfr print).',
        },
        {
          id: 'jmh-microbenchmarking-discipline',
          title: 'Scientific JVM benchmarking with OpenJDK JMH',
          summary:
            'Hand-rolled System.nanoTime() loops on the JVM almost always measure nonsense: without proper warmup, you measure interpreter/C1 cold code; without returning or consuming results, C2 dead-code elimination deletes the entire loop! Use OpenJDK JMH (@Benchmark, @Warmup, @Measurement, @Fork, Blackhole.consume) and run with -prof gc (measuring exact B/op allocation rates) or -prof perfasm (correlating hot bytecode with emitted x86-64/ARM64 assembly).',
          topics: ['why naive nanoTime() JVM loops mislead', 'JMH @Benchmark, @Warmup, @Measurement, @Fork', 'Blackhole.consume and @State preventing DCE/folding', 'JMH -prof gc allocation-rate profiling', 'JMH -prof perfasm assembly hotspot analysis'],
          snippet: {
            lang: 'java',
            code: '// OpenJDK JMH benchmark skeleton:\n// @BenchmarkMode(Mode.AverageTime)\n// @OutputTimeUnit(TimeUnit.NANOSECONDS)\n// @Warmup(iterations = 3) @Measurement(iterations = 5) @Fork(2)\n// public void sumLoop(Blackhole bh) {\n//     bh.consume(computeSum(data));\n// }',
            caption: 'JMH isolates JIT warmup, runs multiple JVM forks, and prevents dead-code elimination.',
          },
          practice:
            'Write a JMH benchmark comparing a Stream pipeline, an enhanced for loop, and an indexed array loop with -prof gc, verifying allocation rate (B/op) alongside throughput.',
        },
        {
          id: 'containers-cds-aot-and-native-image',
          title: 'Container sizing, AppCDS/AOT caching, and GraalVM Native Image',
          summary:
            'In Docker/Kubernetes, modern JVMs detect cgroup CPU and memory quotas automatically—configure -XX:MaxRAMPercentage=75.0 (leaving headroom for Metaspace, code cache, thread stacks, and direct ByteBuffers so the kernel OOM-killer never kills your pod). Slash microservice cold-start times using Application Class-Data Sharing (AppCDS / Project Leyden AOT caches), or compile CLIs and serverless functions ahead-of-time with GraalVM Native Image—weighing millisecond startup and tiny RSS against lower peak C2 JIT throughput and closed-world reflection configuration.',
          topics: ['cgroup awareness and -XX:MaxRAMPercentage', 'off-heap RSS budget (Metaspace, CodeCache, Direct)', 'AppCDS / Project Leyden AOT class caching', 'GraalVM Native Image startup vs peak throughput', 'Native Memory Tracking (-XX:NativeMemoryTracking=summary)'],
          practice:
            'Inspect a running JVM\'s native memory breakdown with -XX:NativeMemoryTracking=summary and jcmd <pid> VM.native_memory summary, then test recording and replaying an AppCDS archive.',
        },
      ],
      checkpoint:
        'Deliver a bounded high-throughput JVM event ingestion service with JMH (-prof gc) benchmarks, JFR/async-profiler flamegraph analysis, G1 vs Generational ZGC pause comparison, and container memory sizing notes.',
    },
  ],
  projects: [
    {
      id: 'unicode-codepoint-analyzer',
      title: 'Unicode code-point and text-block encoding inspector',
      level: 'foundation',
      pitch:
        'Analyze UTF-8 files and multilingual text blocks to compare Java UTF-16 char length, Unicode codePoints() count, and UTF-8 byte length side by side. Practice immutable Strings, StringBuilder formatting, and try-with-resources file reading.',
      skills: ['String.codePoints() and UTF-16', 'StringBuilder and text blocks', 'Files.newBufferedReader'],
      milestones: [
        'Inspect each code point\'s hex scalar, Unicode character name (Character.getName), and UTF-16 width',
        'Flag surrogate pairs and combining marks clearly in formatted tabular output',
        'Test ASCII, CJK, accented Latin, and emoji files with clean IOException handling',
      ],
    },
    {
      id: 'exact-transit-fare-engine',
      title: 'Exact BigDecimal transit fare and transfer rule calculator',
      level: 'foundation',
      pitch:
        'Compute multi-zone transit fares, peak surcharges, and daily spending caps using validated Java records, arrow switch expressions, and exact BigDecimal arithmetic instead of floating-point doubles. Reject malformed fare schedules cleanly.',
      skills: ['BigDecimal exact arithmetic', 'Java 16+ validated records', 'arrow switch expressions'],
      milestones: [
        'Model zones, rider tiers (enum), and tap events as immutable records with compact validation',
        'Evaluate transfer windows and daily caps using exact BigDecimal rounding rules',
        'Verify boundary zone transitions and invalid tap sequences with automated test cases',
      ],
    },
    {
      id: 'sealed-ast-expression-eval',
      title: 'Sealed ADT expression parser, simplifier, and evaluator',
      level: 'core',
      pitch:
        'Build an algebraic arithmetic and boolean expression language modeled with Java 21 sealed interfaces and immutable records. Implement constant folding, variable binding, and evaluation via exhaustive pattern-matching switch expressions with zero default catch-alls.',
      skills: ['sealed interfaces and records', 'Java 21 pattern-matching switch', 'JUnit 5 parameterized tests'],
      milestones: [
        'Parse infix expressions with precedence into a sealed Expr hierarchy of immutable records',
        'Write an exhaustive simplify(Expr) pass using record deconstruction and guarded when patterns',
        'Test evaluation, division-by-zero errors, and simplification laws in Maven/Gradle + JUnit 5',
      ],
    },
    {
      id: 'delimited-csv-importer',
      title: 'Streaming CSV validator and ledger importer with JUnit 5',
      level: 'core',
      pitch:
        'Stream large delimited data files through Files.lines inside try-with-resources without loading the entire file into heap memory. Validate schema columns, ISO-8601 java.time timestamps, and BigDecimal amounts while collecting line-numbered errors cleanly.',
      skills: ['try-with-resources and NIO', 'java.time and BigDecimal', 'JUnit 5 @TempDir and @ParameterizedTest'],
      milestones: [
        'Parse quoted fields and validate column counts, dates, and numeric bounds row by row',
        'Inject java.time.Clock to flag future-dated or stale records deterministically in tests',
        'Verify stream closure on exceptions and suppressed-exception handling with JUnit 5',
      ],
    },
    {
      id: 'immutable-specimen-catalog',
      title: 'Accession specimen catalog with PECS generics and Streams',
      level: 'core',
      pitch:
        'Index museum or lab specimens in HashMap and TreeMap structures keyed by validated record IDs, offering PECS-safe generic filter/export helpers and Stream Collectors summaries. Enforce defensive copying so internal catalog state can never be mutated externally.',
      skills: ['HashMap/TreeMap and equals/hashCode', 'PECS wildcards (? extends / ? super)', 'Stream Collectors'],
      milestones: [
        'Implement immutable record keys with verified equals/hashCode and defensive List.copyOf fields',
        'Add Stream grouping summaries by department, acquisition year, and condition enum',
        'Write generic PECS import/export utilities accepting subtype collections and supertype sinks',
      ],
    },
    {
      id: 'virtual-thread-http-aggregator',
      title: 'Java 21 Virtual Threads concurrent HTTP feed aggregator',
      level: 'advanced',
      pitch:
        'Fetch and aggregate hundreds of HTTP/JSON endpoints concurrently using Executors.newVirtualThreadPerTaskExecutor(), java.net.http.HttpClient timeouts, and a Semaphore concurrency cap. Track live throughput using LongAdder and verify zero carrier-thread pinning.',
      skills: ['Java 21 Virtual Threads', 'HttpClient and Semaphore rate limits', 'LongAdder and pinning audits'],
      milestones: [
        'Dispatch per-endpoint Virtual Threads bounded by a Semaphore and per-request HttpClient timeouts',
        'Record latency/status metrics with LongAdder and ReentrantLock (no synchronized around I/O)',
        'Run under -Djdk.tracePinnedThreads=full and test partial upstream failures cleanly',
      ],
    },
    {
      id: 'parallel-checksum-queue',
      title: 'Bounded ExecutorService parallel file-checksum pipeline',
      level: 'advanced',
      pitch:
        'Walk large directory trees and compute SHA-256 digests in parallel across a fixed ExecutorService fed through a bounded ArrayBlockingQueue for backpressure. Propagate per-file failures cleanly via CompletableFuture and handle interruption without losing worker shutdown.',
      skills: ['ExecutorService and ArrayBlockingQueue', 'CompletableFuture composition', 'InterruptedException hygiene'],
      milestones: [
        'Feed file paths into a bounded ArrayBlockingQueue so directory scanning never exhausts RAM',
        'Hash files via MessageDigest in reusable ByteBuffers and collect results or errors deterministically',
        'Verify clean worker termination on Ctrl-C / Thread.interrupt without hanging the JVM',
      ],
    },
    {
      id: 'stream-replay-analytics',
      title: 'Custom Collector sliding-window event replay engine',
      level: 'advanced',
      pitch:
        'Build a deterministic event-replay engine over java.time-stamped sales or telemetry streams featuring custom Collector implementations for rolling percentiles and sessionization. Compare sequential versus parallel Stream results to prove associative combiner correctness.',
      skills: ['custom Collector (combiner laws)', 'java.time Duration windows', 'concurrent correctness verification'],
      milestones: [
        'Implement an associative custom Collector tracking min, max, count, sum, and histograms',
        'Verify identical outputs between sequential and parallel streams on shuffled large datasets',
        'Eliminate shared mutable state and benchmark with realistic skewed event distributions',
      ],
    },
    {
      id: 'jpms-plugin-search-index',
      title: 'Modular JPMS document indexer with ServiceLoader and jlink',
      level: 'expert',
      pitch:
        'Architect a multi-module JPMS application (core API, Markdown/JSON extractor provider modules, CLI app) discovering document extractors dynamically through ServiceLoader and module-info.java uses/provides declarations. Ship a slim standalone runtime via jlink.',
      skills: ['JPMS module-info.java', 'ServiceLoader plugin architecture', 'jlink custom runtime images'],
      milestones: [
        'Encapsulate implementation packages inside JPMS modules exporting only the clean SPI package',
        'Drop in a third extractor JAR on the module path and confirm automatic ServiceLoader discovery',
        'Package a self-contained custom runtime with jlink and verify startup time and image size',
      ],
    },
    {
      id: 'jfr-jmh-event-ingestion',
      title: 'High-throughput JVM event ingestion service tuned with JFR and JMH',
      level: 'expert',
      pitch:
        'Build a bounded HTTP/TCP batched event ingestion server using Virtual Threads, ByteBuffer framing, and backpressure queues, then optimize hot parsing paths using OpenJDK JMH (-prof gc) and JDK Flight Recorder. Publish a tuning report comparing G1 GC against Generational ZGC.',
      skills: ['OpenJDK JMH (-prof gc)', 'JFR and async-profiler analysis', 'G1 vs Generational ZGC tuning'],
      milestones: [
        'Implement batched binary/JSON ingestion with explicit queue caps and 429 backpressure responses',
        'Write JMH benchmarks eliminating hot inner-loop allocations verified via -prof gc',
        'Capture JFR recordings and -Xlog:gc* under sustained load comparing G1 and Generational ZGC p99',
      ],
      stretch: 'Measure cold startup improvement by generating and replaying an AppCDS archive.',
    },
  ],
  books: [
    {
      title: 'Effective Java (3rd Edition)',
      author: 'Joshua Bloch',
      kind: 'book',
      note: 'The essential 90-item bible of Java API design, equals/hashCode, generics PECS, streams, and concurrency.',
    },
    {
      title: 'Java Concurrency in Practice',
      author: 'Brian Goetz, Tim Peierls, Joshua Bloch, Joseph Bowbeer, David Holmes, and Doug Lea',
      kind: 'book',
      note: 'Timeless deep dive into the Java Memory Model, happens-before, locks, executors, and thread safety.',
    },
    {
      title: 'Modern Java in Action',
      author: 'Raoul-Gabriel Urma, Mario Fusco, and Alan Mycroft',
      kind: 'book',
      note: 'Thorough, practical guide to lambdas, Streams, custom Collectors, Optional, CompletableFuture, and JPMS.',
    },
    {
      title: 'Optimizing Java',
      author: 'Benjamin J. Evans, James Gough, and Chris Newland',
      kind: 'book',
      note: 'Practical JVM engineering guide to bytecode, HotSpot JIT compilation, GC mechanics, JMH, and profiling.',
    },
  ],
  resources: [
    {
      title: 'Dev.java Official Learning Portal',
      kind: 'docs',
      url: 'https://dev.java/learn/',
      free: true,
      note: 'Modern Oracle-maintained tutorials covering Java 21+ records, pattern matching, Virtual Threads, and APIs.',
    },
    {
      title: 'JDK 21 API Specification',
      kind: 'docs',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/',
      free: true,
      note: 'Authoritative Javadoc reference for java.base, java.util.concurrent, java.time, NIO, and HttpClient.',
    },
    {
      title: 'Inside.java',
      kind: 'article',
      url: 'https://inside.java/',
      free: true,
      note: 'Direct engineering deep dives from OpenJDK developers on Project Loom, Panama, Valhalla, ZGC, and Leyden.',
    },
    {
      title: 'OpenJDK JMH (Java Microbenchmark Harness)',
      kind: 'tool',
      url: 'https://github.com/openjdk/jmh',
      free: true,
      note: 'Official source repository and annotated benchmark samples for scientific JVM performance testing.',
    },
    {
      title: 'Exercism Java track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/java',
      free: true,
      note: 'Progressive Java exercises backed by Gradle/JUnit test suites and community mentoring.',
    },
  ],
}
