import type { Language } from '../schema'

export const language: Language = {
  id: 'scala',
  name: 'Scala',
  family: 'jvm',
  year: 2004,
  creators: 'Martin Odersky',
  paradigms: ['functional', 'object-oriented', 'concurrent'],
  typing: 'static, strong, inferred, higher-kinded',
  usedFor: ['distributed data engineering', 'concurrent backend services', 'type-safe DSLs', 'compilers and financial systems'],
  tagline: 'Unify principled functional programming with JVM performance, expressive types, and scalable concurrency.',
  hello: {
    lang: 'scala',
    code: '@main def hello(): Unit =\n  println("Hello from Scala 3")',
  },
  visual: 'vm-bytecode',
  related: ['java', 'kotlin', 'haskell', 'clojure'],
  stages: [
    {
      level: 'foundation',
      title: 'Expressions, values, and Scala 3 basics',
      goal: 'Write immutable, expression-oriented Scala 3 programs with algebraic data types and safe error values.',
      lessons: [
        {
          id: 'scala3-tooling-and-syntax',
          title: 'Set up Scala 3 with scala-cli and sbt',
          summary:
            'Scala 3 (formerly Dotty) modernized the language with clean indentation-based syntax, @main entry points, and redesigned contextual abstractions while interoperating with JVM bytecode. Use scala-cli for fast single-file scripts and prototypes, and sbt or Mill for multi-module builds. A frequent beginner mistake is adding a Scala 2.13 library with %% instead of verifying binary compatibility across Scala 3 artifacts.',
          topics: ['scala-cli run and repl', 'sbt build.sbt and CrossVersion', 'significant indentation vs braces', '@main entry points', 'scalac warnings'],
          snippet: {
            lang: 'scala',
            code: '//> using scala 3.5.0\n@main def greet(name: String, count: Int): Unit =\n  for i <- 1 to count do\n    println(s"[$i] Hello, $name")',
            caption: 'scala-cli directives let a single file declare its compiler version and dependencies.',
          },
          practice:
            'Run a parameterized CLI script with scala-cli that accepts a filename and flag, then inspect its compiled bytecode directory inside .scala-build.',
        },
        {
          id: 'values-types-and-expressions',
          title: 'Values, expressions, and the unified type hierarchy',
          summary:
            'In Scala almost every construct—including if/else, match, and blocks—is an expression that evaluates to a value rather than a void statement. Prefer immutable val bindings over mutable var, and understand the difference between val (evaluated once eagerly), lazy val (evaluated once on first access with thread-safe locking), and def (evaluated on every call). Every type sits under Any, branching into AnyVal (primitives) and AnyRef (JVM objects), with Nothing as the bottom type.',
          topics: ['val vs var vs def vs lazy val', 'expression-oriented if/else', 'Any, AnyVal, AnyRef, Nothing', 'string interpolation (s, f, raw)', 'referential transparency'],
          snippet: {
            lang: 'scala',
            code: 'def classifyLatency(ms: Double): String =\n  if ms < 50.0 then "fast"\n  else if ms < 250.0 then "nominal"\n  else f"slow ($ms%.1f ms)"',
            caption: 'Functions return the value of their last expression without explicit return statements.',
          },
          practice:
            'Write a small benchmark script comparing eager val, lazy val, and def with side-effecting log lines so you can trace exact evaluation order.',
        },
        {
          id: 'immutable-collections-and-complexity',
          title: 'Immutable collections and structural sharing',
          summary:
            'Scala defaults to immutable collections in scala.collection.immutable—List, Vector, Map, and Set—that reuse untouched tree or cons nodes via structural sharing. Knowing collection complexity prevents hidden O(n^2) loops: List prepends (::) in O(1) but appends (:+) and indexes in O(n), whereas Vector provides effectively constant-time append, prepend, and random indexing. Reach for foldLeft, map, flatMap, and groupMapReduce instead of mutating buffers.',
          topics: ['List vs Vector complexity', 'Map and Set structural sharing', 'map, flatMap, filter, foldLeft', 'groupMapReduce', 'View for lazy pipelines'],
          snippet: {
            lang: 'scala',
            code: 'val events = Vector("ok", "err", "ok", "timeout", "ok")\nval counts: Map[String, Int] =\n  events.groupMapReduce(identity)(_ => 1)(_ + _)\nval errors = counts.getOrElse("err", 0)',
            caption: 'groupMapReduce fuses grouping, mapping, and reduction into a single pass.',
          },
          practice:
            'Benchmark appending 50,000 integers to a List with :+ versus prepending with :: and reversing versus appending to a Vector, and record the timing gap.',
        },
        {
          id: 'case-classes-enums-and-matching',
          title: 'Case classes, Scala 3 enums, and exhaustive matching',
          summary:
            'Algebraic data types in Scala 3 are concise: case classes model product types with structural equality, immutability, and copy methods, while enum models closed sum types with constructor payloads. Pattern matching deconstructs nested trees cleanly and checks exhaustiveness at compile time whenever the hierarchy is closed. Omitting sealed on a trait hierarchy disables exhaustiveness warnings and allows runtime MatchError crashes when a new subtype is added later.',
          topics: ['case class equality and copy', 'Scala 3 parameterized enum', 'exhaustive match and guards', 'nested destructuring', 'sealed traits and -Werror'],
          snippet: {
            lang: 'scala',
            code: 'enum Expr:\n  case Lit(value: Int)\n  case Add(left: Expr, right: Expr)\n  case Neg(inner: Expr)\n\ndef eval(e: Expr): Int = e match\n  case Expr.Lit(n)    => n\n  case Expr.Add(a, b) => eval(a) + eval(b)\n  case Expr.Neg(x)    => -eval(x)',
            caption: 'Scala 3 enum defines a sealed ADT that the compiler verifies for exhaustiveness.',
          },
          practice:
            'Extend the Expr enum with Mul and Div, handle division by zero safely without throwing, and verify that omitting a case triggers a compiler warning.',
        },
        {
          id: 'option-either-and-for-comprehensions',
          title: 'Option, Either, Try, and for-comprehensions',
          summary:
            'Idiomatic Scala banishes null and unchecked exceptions from domain logic by encoding absence with Option[A], typed domain failures with Either[E, A], and caught JVM exceptions with Try[A]. Chaining dependent steps with a for-comprehension simply desugars into nested flatMap, map, and withFilter calls, keeping the happy path linear while short-circuiting on the first failure. Calling .get on an Option or Either throws at runtime and defeats the entire safety guarantee.',
          topics: ['Option[A] and Option(nullable)', 'Either[E, A] right-biased chaining', 'Try[A] at Java boundaries', 'for-comprehension desugaring', 'avoiding .get and null'],
          snippet: {
            lang: 'scala',
            code: 'def parsePort(raw: String): Either[String, Int] =\n  raw.toIntOption.toRight(s"Not an int: $raw")\n    .filterOrElse(p => p >= 1 && p <= 65535, s"Out of range: $raw")\n\nval endpoint = for\n  host <- Option("api.local").toRight("Missing host")\n  port <- parsePort("8080")\nyield s"$host:$port"',
            caption: 'for-comprehensions thread Either values cleanly and short-circuit on the first Left.',
          },
          practice:
            'Rewrite a 4-step nested if/null configuration loader into a for-comprehension over Either[ConfigError, AppConfig] with zero calls to .get or null checks.',
        },
        {
          id: 'functions-currying-and-byname',
          title: 'First-class functions, currying, and by-name parameters',
          summary:
            'Functions in Scala are values (Function1, Function2, …) that can be stored, passed, and partially applied, with methods automatically lifted via eta-expansion. Defining multiple parameter lists—def retry[A](times: Int)(block: => A)—improves left-to-right type inference and lets call sites pass brace-delimited code blocks like built-in control structures. By-name parameters (=> A) defer evaluation until referenced inside the body, avoiding wasted work for disabled logs or retry loops.',
          topics: ['FunctionN values and lambdas', 'multiple parameter lists (currying)', 'type inference across parameter groups', 'by-name parameters (=> A)', 'partial functions (PartialFunction)'],
          snippet: {
            lang: 'scala',
            code: 'def timed[A](label: String)(block: => A): A =\n  val start = System.nanoTime()\n  val result = block\n  val ms = (System.nanoTime() - start) / 1e6\n  println(f"$label took $ms%.2f ms")\n  result',
            caption: 'Currying plus a by-name parameter lets timed("parse") { ... } read like native syntax.',
          },
          practice:
            'Implement a generic retry[A](maxAttempts: Int)(op: => Either[String, A]): Either[String, A] helper and verify that op is re-evaluated on each failed attempt.',
        },
      ],
      checkpoint:
        'Build a scala-cli CLI tool that parses a CSV expense ledger into case classes, validates every row with Either, aggregates spending by category using immutable collections, and prints a formatted summary report.',
    },
    {
      level: 'core',
      title: 'Traits, variance, contextual abstractions, and testing',
      goal: 'Design polymorphic Scala 3 libraries using traits, variance, given/using type classes, opaque types, Futures, and property-based tests.',
      lessons: [
        {
          id: 'traits-companions-and-extractors',
          title: 'Traits, linearization, companions, and extractors',
          summary:
            'Scala traits support concrete methods, fields, and Scala 3 constructor parameters, enabling modular mixin composition linearized deterministically from right to left to avoid the C++ diamond problem. Pairing a class or trait with a companion object of the same name in the same file shares private access and hosts factory apply methods and custom unapply pattern extractors. Overusing deep inheritance where composition or export clauses suffice makes linearization harder to reason about.',
          topics: ['trait parameters in Scala 3', 'stackable trait linearization', 'companion objects and apply', 'custom unapply extractors', 'export clauses for delegation'],
          snippet: {
            lang: 'scala',
            code: 'object Email:\n  def unapply(raw: String): Option[(String, String)] =\n    raw.split("@") match\n      case Array(user, host) if user.nonEmpty && host.contains(".") => Some((user, host))\n      case _ => None\n\nval domain = "ada@example.org" match\n  case Email(_, host) => host\n  case _              => "invalid"',
            caption: 'Custom unapply extractors plug domain validation directly into pattern matching.',
          },
          practice:
            'Define a SemVer companion object with both a validated parse factory and an unapply extractor, then match against major/minor/patch tuples in a compatibility checker.',
        },
        {
          id: 'generics-variance-and-bounds',
          title: 'Generics, variance annotations, and type bounds',
          summary:
            'Variance tells the compiler how subtyping of generic containers relates to subtyping of their element types: immutable producers like List[+A] are covariant, consumers like Function1[-A, +B] are contravariant in inputs and covariant in outputs, and mutable containers like Array[A] must stay invariant. When a covariant class exposes a method taking an element—like List.prepended—a lower type bound [B >: A] preserves soundness without losing precision. Ignoring variance forces awkward casts or breaks substitutability.',
          topics: ['invariance [A], covariance [+A], contravariance [-A]', 'upper (<:) and lower (>:) bounds', 'mutable container invariance', 'Function1[-A, +R] intuition', 'wildcards (?)'],
          snippet: {
            lang: 'scala',
            code: 'trait Sink[-A]:\n  def consume(value: A): Unit\n\ntrait Box[+A]:\n  def value: A\n  def orElse[B >: A](fallback: => B): B',
            caption: 'Contravariant sinks accept supertypes; covariant boxes widen safely with lower bounds.',
          },
          practice:
            'Create a covariant immutable Stack[+A] with push[B >: A](x: B): Stack[B] and confirm why declaring push(x: A) fails to compile.',
        },
        {
          id: 'given-using-and-typeclasses',
          title: 'Type classes with given, using, and extension methods',
          summary:
            'Scala 3 replaces Scala 2 overloaded implicit syntax with clear intent: given provides canonical instances, using declares contextual parameters, and extension attaches methods to existing types without inheritance or wrapper allocations. Together they power ad-hoc polymorphism—defining Ordering, Show, or JsonEncoder for types you do not own. Always place canonical given instances in the type class or data type companion object; orphan instances scattered across utility objects cause confusing ambiguous-given errors.',
          topics: ['given instances and context bounds [A: Show]', 'using clauses and summon[T]', 'extension methods', 'implicit search precedence', 'avoiding orphan instances'],
          snippet: {
            lang: 'scala',
            code: 'trait JsonEncoder[A]:\n  extension (a: A) def toJson: String\n\ngiven JsonEncoder[Int] with\n  extension (n: Int) def toJson: String = n.toString\n\ngiven [A: JsonEncoder]: JsonEncoder[List[A]] with\n  extension (xs: List[A]) def toJson: String =\n    xs.map(_.toJson).mkString("[", ",", "]")',
            caption: 'Context bounds and recursive givens compose encoders automatically for nested lists.',
          },
          practice:
            'Implement a Show[A] type class with given instances for primitives, Option[A], and Map[String, A], then call .show via an extension method on nested values.',
        },
        {
          id: 'union-intersection-and-opaque-types',
          title: 'Union, intersection, and zero-cost opaque types',
          summary:
            'Scala 3 introduces first-class union types (Int | String) for ad-hoc alternatives without wrapper allocations and intersection types (Closeable & Flushable) for combined capabilities. Opaque type aliases (opaque type UserId = Long) give you distinct compile-time types that erase completely to the underlying primitive at runtime, eliminating the heap boxing cost of wrapper case classes. Remember that inside the defining scope the alias is transparent, so isolate opaque types in a dedicated companion object.',
          topics: ['union types (A | B)', 'intersection types (A & B)', 'opaque type aliases', 'zero-allocation domain modeling', 'Matchable and runtime type checks'],
          snippet: {
            lang: 'scala',
            code: 'object Domain:\n  opaque type Millis = Long\n  object Millis:\n    def apply(n: Long): Either[String, Millis] =\n      Either.cond(n >= 0, n, "Negative duration")\n  extension (m: Millis) def toSeconds: Double = m / 1000.0',
            caption: 'Millis is a distinct type outside Domain yet compiles to a raw JVM long.',
          },
          practice:
            'Replace raw Long and String identifiers in an order-processing model with opaque types (OrderId, Cents, Currency) and verify that swapping arguments fails compilation.',
        },
        {
          id: 'futures-and-execution-contexts',
          title: 'Asynchronous computation with Future and ExecutionContext',
          summary:
            'scala.concurrent.Future represents an eagerly started asynchronous computation scheduled on an ExecutionContext thread pool. Because a Future starts running the instant it is created, the most common mistake is instantiating two futures inside a for-comprehension—which forces them to run sequentially—instead of starting them beforehand or using Future.traverse. Never block inside the global ForkJoinPool without wrapping blocking I/O in scala.concurrent.blocking or dedicating a separate thread pool.',
          topics: ['Future and Promise', 'ExecutionContext pools', 'eager evaluation vs sequential for trap', 'Future.traverse and Future.sequence', 'blocking {} and dedicated I/O pools'],
          snippet: {
            lang: 'scala',
            code: 'import scala.concurrent.{ExecutionContext, Future}\n\ndef fetchBoth(using ExecutionContext): Future[(Int, Int)] =\n  val f1 = Future { 20 + 1 } // started immediately\n  val f2 = Future { 20 + 1 } // runs concurrently with f1\n  for a <- f1; b <- f2 yield (a, b)',
            caption: 'Create independent Futures before the for-comprehension so they actually run in parallel.',
          },
          practice:
            'Write a concurrent URL status checker using Future.traverse with bounded batching, comparing wall-clock time against an accidental sequential for-comprehension.',
        },
        {
          id: 'testing-munit-and-scalacheck',
          title: 'Unit and property-based testing with MUnit and ScalaCheck',
          summary:
            'Reliable Scala engineering separates pure domain logic from thin I/O shells so tests run in milliseconds without mocks. Pair MUnit (or ScalaTest) for crisp example assertions with ScalaCheck (munit-scalacheck) to verify algebraic invariants—like codec round-trips, sort idempotency, or conservation laws—across hundreds of generated inputs with automatic counterexample shrinking. Writing custom Gen[T] generators ensures edge cases like empty collections, negative numbers, and Unicode strings are tested every build.',
          topics: ['MUnit FunSuite', 'ScalaCheck Prop.forAll', 'custom Gen and Arbitrary', 'counterexample shrinking', 'sbt ~testOnly watch loop'],
          snippet: {
            lang: 'scala',
            code: 'import org.scalacheck.Prop.forAll\n\nval reverseInvolution = forAll { (xs: List[Int]) =>\n  xs.reverse.reverse == xs\n}\nval sortIdempotent = forAll { (xs: List[Int]) =>\n  xs.sorted.sorted == xs.sorted\n}',
            caption: 'Property tests verify universal laws across hundreds of randomized cases and shrink failures.',
          },
          practice:
            'Write an MUnit + ScalaCheck suite for a custom JSON or URL-query encoder/decoder, proving that decode(encode(x)) == Right(x) for arbitrary nested generators.',
        },
      ],
      checkpoint:
        'Build an sbt library with a zero-cost opaque-type domain model, Scala 3 given/using JSON codecs, and an MUnit + ScalaCheck suite verifying round-trip properties on generated nested structures.',
    },
    {
      level: 'advanced',
      title: 'Effect systems, streaming, actors, and metaprogramming',
      goal: 'Build leak-free concurrent services with Cats Effect or ZIO, constant-memory FS2 streams, typed actors, and Scala 3 compile-time macros.',
      lessons: [
        {
          id: 'higher-kinded-types-and-cats',
          title: 'Higher-kinded types and algebraic abstractions in Cats',
          summary:
            'Scala supports higher-kinded type constructors like F[_], letting you write polymorphic algorithms over any Functor, Applicative, Monad, or Traverse without committing to Option, Future, or IO. Understanding the distinction between Applicative and Monad pays off immediately: Monad sequences dependent steps and short-circuits on the first error, whereas Applicative (via Cats ValidatedNel and parMapN) combines independent checks to accumulate every validation error at once.',
          topics: ['type constructors F[_]', 'Functor, Applicative, Monad, Traverse', 'ValidatedNel error accumulation', 'tagless final pattern', 'Cats syntax imports'],
          snippet: {
            lang: 'scala',
            code: 'import cats.data.ValidatedNel\nimport cats.syntax.all.*\n\ndef validateUser(name: String, age: Int): ValidatedNel[String, (String, Int)] =\n  val vName = Validated.condNel(name.nonEmpty, name, "Name required")\n  val vAge  = Validated.condNel(age >= 13, age, "Must be 13+")\n  (vName, vAge).mapN((_, _))',
            caption: 'ValidatedNel with mapN accumulates all independent validation failures in one pass.',
          },
          practice:
            'Refactor a form validator from Either (which stops at the first error) to Cats ValidatedNel and verify that submitting three invalid fields returns all three messages.',
        },
        {
          id: 'effect-systems-cats-effect-zio',
          title: 'Structured concurrency with Cats Effect IO and Resource',
          summary:
            'Unlike eager Future, functional effect types such as cats.effect.IO (or ZIO) describe side effects as immutable values that only run at the edge of the program (IOApp). This enables compositional retries, timeouts, lightweight fibers (millions per JVM), and Resource[IO, A] brackets that guarantee sockets, files, and connection pools close even on cancellation or crashes. Coordinate shared state safely with Ref, Deferred, and Semaphore instead of synchronized locks.',
          topics: ['cats.effect.IO and IOApp', 'Resource[IO, A] leak-free cleanup', 'Fiber cancellation and parTupled', 'Ref, Deferred, and Semaphore', 'ZIO environment and typed errors'],
          snippet: {
            lang: 'scala',
            code: 'import cats.effect.{IO, Ref, Resource}\n\ndef countWithPool(pool: Resource[IO, String], tasks: List[Int]): IO[Int] =\n  pool.use { conn =>\n    for\n      done <- Ref.of[IO, Int](0)\n      _    <- tasks.parTraverse_(_ => done.update(_ + 1))\n      n    <- done.get\n    yield n\n  }',
            caption: 'Resource guarantees cleanup and Ref + parTraverse_ provide lock-free structured concurrency.',
          },
          practice:
            'Build an IOApp worker pool backed by a Resource-managed file writer and a Semaphore limiting concurrency to 8 fibers, verifying clean shutdown on SIGINT.',
        },
        {
          id: 'functional-streaming-fs2',
          title: 'Constant-memory streaming pipelines with FS2',
          summary:
            'FS2 models potentially infinite, effectful data streams (Stream[IO, O]) using pull-based chunks that process gigabytes of logs, files, or HTTP bodies in constant heap memory with built-in backpressure. Operations like parEvalMap(maxConcurrent) bound downstream concurrency automatically, while fs2.io.file and http4s integrate streaming end-to-end. Avoid calling .compile.toList on large or unbounded streams, as materializing every element defeats streaming and triggers OutOfMemoryError.',
          topics: ['Stream[IO, O] pull architecture', 'Chunk batching for throughput', 'backpressured parEvalMap', 'fs2.io.file and text.utf8.decode', 'http4s streaming services'],
          snippet: {
            lang: 'scala',
            code: 'import cats.effect.IO\nimport fs2.{Stream, text}\nimport fs2.io.file.{Files, Path}\n\ndef countErrors(path: Path): IO[Long] =\n  Files[IO].readAll(path)\n    .through(text.utf8.decode)\n    .through(text.lines)\n    .filter(_.contains("ERROR"))\n    .compile.count',
            caption: 'FS2 pipelines stream multi-gigabyte files through UTF-8 decoding in constant memory.',
          },
          practice:
            'Stream a 200 MB synthetic log file through FS2 with a fixed -Xmx64m JVM heap, filtering and writing compressed gzip output while monitoring peak heap usage.',
        },
        {
          id: 'typed-actors-pekko',
          title: 'Message-passing concurrency with Apache Pekko Typed',
          summary:
            'The actor model encapsulates mutable state behind isolated mailboxes where each actor processes one typed message at a time, eliminating data races by construction. Apache Pekko Typed (the open-source continuation of Akka) enforces protocol safety via Behavior[Command] and ActorRef[Command], pairing supervision trees with backpressured Pekko Streams. Never close over an actor mutable field inside a Future callback—always pipe async results back to self via context.pipeToSelf.',
          topics: ['Behavior[Cmd] and ActorRef[T]', 'immutable state transitions via Behaviors.receive', 'supervision strategies (restart, backoff)', 'context.pipeToSelf for async safety', 'event sourcing with Pekko Persistence'],
          practice:
            'Implement a typed rate-limiting proxy actor using Pekko Typed that buffers bursts up to a bounded queue, forwards async responses via pipeToSelf, and restarts cleanly on child failure.',
        },
        {
          id: 'scala3-metaprogramming-macros',
          title: 'Scala 3 inline, Mirror derivation, and quoted macros',
          summary:
            'Scala 3 replaces fragile Scala 2 runtime reflection and blackbox macros with principled compile-time metaprogramming: inline guarantees zero-overhead expansion, Mirror.ProductOf and Mirror.SumOf let you derive type classes automatically for any case class or enum, and staged quotes \'{ ... } with splices ${ ... } construct type-checked ASTs. Because derived code is expanded at compile time, invalid codecs or field mismatches fail the build rather than crashing in production.',
          topics: ['inline def and inline match', 'scala.deriving.Mirror (ProductOf/SumOf)', 'compiletime.summonInline and constValue', 'scala.quoted Quotes and Expr[T]', 'zero-reflection codec derivation'],
          snippet: {
            lang: 'scala',
            code: 'import scala.compiletime.{constValueTuple, erasedValue, summonInline}\nimport scala.deriving.Mirror\n\ninline def fieldNames[P <: Product](using m: Mirror.ProductOf[P]): List[String] =\n  constValueTuple[m.MirroredElemLabels].toList.map(_.toString)',
            caption: 'Mirror.ProductOf extracts case class field names at compile time with zero reflection.',
          },
          practice:
            'Write a compile-time CSVRow[A] type class with a derived[A](using Mirror.ProductOf[A]) method that encodes arbitrary flat case classes without using reflection.',
        },
        {
          id: 'jvm-interop-and-erasure',
          title: 'Java interoperability, serialization, and type erasure',
          summary:
            'Scala seamlessly consumes the entire Java ecosystem, using scala.jdk.CollectionConverters (.asScala / .asJava) and @targetName to expose clean JVM signatures for overloaded or symbolic methods. Because JVM bytecode erases generic type parameters at runtime, pattern matching on List[Int] checks only List[_] unless you carry a ClassTag or Scala 3 TypeTest. At service boundaries, avoid Java Serialization (a security and versioning hazard) in favor of Circe JSON, Borer CBOR, or ScalaPB Protobuf.',
          topics: ['scala.jdk.CollectionConverters', '@targetName and Option(javaNullable)', 'JVM type erasure and ClassTag', 'Scala 3 TypeTest', 'Circe and ScalaPB schemas'],
          snippet: {
            lang: 'scala',
            code: 'import scala.jdk.CollectionConverters.*\n\ndef envMap(): Map[String, String] =\n  System.getenv().asScala.toMap\n\ndef readProp(key: String): Option[String] =\n  Option(System.getProperty(key))',
            caption: 'Wrap nullable Java calls in Option() immediately at the boundary.',
          },
          practice:
            'Wrap a Java NIO or java.time API in a small idiomatic Scala facade using Option for null returns, CollectionConverters, and a TypeTest-safe generic extractor.',
        },
      ],
      checkpoint:
        'Build an http4s + Cats Effect + FS2 streaming HTTP service that ingests newline-delimited JSON payloads, derives codecs via Scala 3 Mirror or Circe, validates inputs with ValidatedNel, and passes integration tests.',
    },
    {
      level: 'expert',
      title: 'Bytecode, TASTy internals, profiling, and cross-target builds',
      goal: 'Audit JVM bytecode and Dotty compiler phases, profile allocations with JMH and async-profiler, scale distributed data jobs, and ship binary-compatible multi-target libraries.',
      lessons: [
        {
          id: 'bytecode-erasure-and-boxing',
          title: 'JVM bytecode, primitive boxing, and @tailrec',
          summary:
            'High-abstraction Scala compiles down to standard JVM bytecode, which you should inspect with javap -c -p whenever latency matters. Generic collections like List[Int] box primitives into java.lang.Integer on the heap, whereas opaque types, specialized arrays, and JVM invokedynamic lambdas avoid unnecessary allocations. Annotate recursive loops with @tailrec so scalac guarantees compilation into a constant-stack JVM goto jump rather than risking StackOverflowError.',
          topics: ['javap -c -p bytecode inspection', 'primitive boxing vs Array[Double]', '@tailrec JVM loop compilation', 'LambdaMetafactory invokedynamic', 'escape analysis and scalar replacement'],
          snippet: {
            lang: 'scala',
            code: 'import scala.annotation.tailrec\n\ndef sumArray(xs: Array[Double]): Double =\n  @tailrec def loop(i: Int, acc: Double): Double =\n    if i >= xs.length then acc else loop(i + 1, acc + xs(i))\n  loop(0, 0.0)',
            caption: '@tailrec compiles this functional loop to zero-allocation bytecode identical to a while loop.',
          },
          practice:
            'Compile a boxed List[Int] sum and an unboxed @tailrec Array[Int] loop, run javap -c on both .class files, and identify the boxing calls (BoxesRunTime.boxToInteger).',
        },
        {
          id: 'tasty-and-dotty-compiler-phases',
          title: 'Inspecting Dotty compiler phases and TASTy trees',
          summary:
            'Scala 3 stores full high-level typed syntax trees alongside .class files in the TASTy binary format, decoupling Scala type signatures from erased JVM bytecode. You can inspect how scalac desugars enums, givens, inlines, and pattern matches by running scalac -Xprint:typer,inlining,erasure on any source file. TASTy also powers semantic tools like Metals, Scalafix, and tasty-inspector so tooling reads exact compiler trees without re-parsing.',
          topics: ['scalac -Xprint:typer,erasure', 'TASTy binary format', 'inline expansion phase', 'tasty-inspector programmatic analysis', 'TASTy cross-version binary compatibility'],
          practice:
            'Compile a Scala 3 file containing an enum, an opaque type, and an inline method with scalac -Xprint:typer,erasure and trace how each feature lowers to JVM classes.',
        },
        {
          id: 'jvm-profiling-jmh-and-gc',
          title: 'Microbenchmarking with sbt-jmh and profiling with async-profiler',
          summary:
            'Naive System.nanoTime loops on the JVM lie because of JIT warmup, tier-4 C2 inlining, and dead-code elimination; always use sbt-jmh (OpenJDK JMH) with Blackhole consumption for microbenchmarks. For whole-service performance, capture CPU and allocation flamegraphs with async-profiler or JDK Flight Recorder (jfr) to pinpoint short-lived closure or Option allocations. Pair allocation-heavy FP workloads with ZGC or tuned G1GC to keep p99 pause times flat.',
          topics: ['sbt-jmh and Blackhole', 'JIT warmup and C2 inlining', 'async-profiler CPU and alloc flamegraphs', 'JDK Flight Recorder (jcmd JFR.start)', 'G1GC vs ZGC tuning'],
          snippet: {
            lang: 'scala',
            code: 'import org.openjdk.jmh.annotations.*\nimport java.util.concurrent.TimeUnit\n\n@BenchmarkMode(Array(Mode.AverageTime))\n@OutputTimeUnit(TimeUnit.MICROSECONDS)\n@State(Scope.Benchmark)\nclass ParseBench:\n  val data: Vector[Int] = (1 to 10000).toVector\n  @Benchmark def sumFold: Long = data.foldLeft(0L)(_ + _)',
            caption: 'JMH isolates warmup, measurement forks, and dead-code elimination reliably.',
          },
          practice:
            'Create an sbt-jmh benchmark comparing List, Vector, and Array reductions, then run async-profiler in allocation mode (-e alloc) to inspect bytes allocated per operation.',
        },
        {
          id: 'distributed-data-with-spark',
          title: 'Distributed datasets with Apache Spark in Scala',
          summary:
            'Scala is the native language of Apache Spark, offering strongly typed Dataset[T] pipelines optimized by the Catalyst query planner and executed on off-heap Tungsten binary memory. Understanding the split between driver code and serialized executor closures prevents the classic Task not serializable error caused by capturing an unserializable outer class reference. Monitor stage shuffles, partition skew, and broadcast join thresholds in the Spark UI rather than tuning flags blindly.',
          topics: ['Dataset[T] and Encoders', 'Catalyst logical/physical plans', 'Tungsten off-heap execution', 'closure serialization pitfalls', 'shuffle skew and broadcast joins'],
          practice:
            'Run a local Spark Scala job reading Parquet files, call .explain(true) to compare Catalyst physical plans with and without a broadcast hint, and eliminate a redundant shuffle.',
        },
        {
          id: 'scala-js-and-scala-native',
          title: 'Cross-compiling for Scala.js and Scala Native',
          summary:
            'With sbt-crossproject, the same pure Scala 3 domain models, parsers, and property tests can compile to JVM bytecode, dead-code-eliminated JavaScript via Scala.js, and LLVM ahead-of-time native binaries via Scala Native. Scala Native eliminates JVM startup latency and provides Zone-scoped manual memory and @extern C FFI bindings for systems CLIs. Keeping I/O behind clean abstractions lets 90% of a codebase stay platform-agnostic.',
          topics: ['sbt-crossproject shared sources', 'Scala.js @js.native and bundler', 'Scala Native LLVM AOT compilation', 'Zone memory and @extern C interop', 'platform-specific facades'],
          practice:
            'Cross-compile a pure Scala 3 parser library to both JVM and Scala Native (or Scala.js), run the identical MUnit test suite on both targets, and compare cold startup time.',
        },
        {
          id: 'production-builds-and-mima',
          title: 'Multi-module builds, MiMa binary compatibility, and strict flags',
          summary:
            'Maintaining a production Scala library or monorepo requires disciplined compiler hygiene: enable -Werror, -Wunused:all, and -deprecation, format deterministically with scalafmt, and enforce binary compatibility between minor releases using MiMa (Migration Manager). For fast CI feedback on large repos, evaluate Mill or sbt with cached compilation (Zinc) and Coursier mirrors. When packaging JVM services as GraalVM native images, prefer compile-time Scala 3 derivation over runtime reflection.',
          topics: ['sbt multi-project and Mill builds', 'MiMa binary compatibility checks', 'strict scalac flags (-Werror, -Wunused)', 'scalafmt and Scalafix rules', 'GraalVM native-image readiness'],
          practice:
            'Configure a two-module sbt build with strict scalac flags and MiMa enabled, intentionally change a public method signature, and verify that mimaReportBinaryIssues catches the break.',
        },
      ],
      checkpoint:
        'Deliver a JMH-benchmarked, cross-compiled or MiMa-checked Scala 3 project with async-profiler allocation flamegraphs and documented bytecode/TASTy optimizations.',
    },
  ],
  projects: [
    {
      id: 'algebraic-expr-simplifier',
      title: 'Symbolic expression evaluator and simplifier',
      level: 'foundation',
      pitch:
        'Model arithmetic and boolean expressions with Scala 3 enums and write recursive evaluators, algebraic simplifiers (x * 0 -> 0, x + 0 -> x), and symbolic differentiation. Experience why exhaustive pattern matching makes compiler-checked tree rewrites joyful.',
      skills: ['Scala 3 enums', 'exhaustive pattern matching', 'recursion and Either'],
      milestones: [
        'Define AST enums covering literals, variables, unary, and binary operations',
        'Implement safe evaluation returning Either[EvalError, Double] for unbound vars and zero division',
        'Add bottom-up algebraic simplification rules and pretty-printing with minimal parentheses',
      ],
    },
    {
      id: 'cli-ledger-analyzer',
      title: 'Immutable CLI budget and ledger analyzer',
      level: 'foundation',
      pitch:
        'Parse multi-currency transaction CSVs using scala-cli into case classes, validate every line into Either errors, and report monthly category rollups and anomalies. Build a clean, zero-mutation data pipeline from scratch.',
      skills: ['immutable collections', 'case classes', 'for-comprehensions'],
      milestones: [
        'Ingest CSV rows with detailed line-numbered validation errors',
        'Aggregate monthly spend, savings rate, and top merchants via groupMapReduce',
        'Support CLI filters for date ranges and export reports as Markdown tables',
      ],
    },
    {
      id: 'typeclass-json-codec',
      title: 'Type-safe JSON AST, parser, and given codec library',
      level: 'core',
      pitch:
        'Write a zero-dependency JSON AST, recursive-descent parser, and type-class encoder/decoder powered by Scala 3 given, using, and extension methods. Prove parser and printer fidelity with ScalaCheck round-trip properties over randomly generated JSON trees.',
      skills: ['given/using type classes', 'extension methods', 'ScalaCheck property testing'],
      milestones: [
        'Implement a complete RFC 8259 JSON parser with line/column error reporting',
        'Provide composable JsonEncoder and JsonDecoder givens for primitives, collections, and Options',
        'Verify round-trip and whitespace-invariance laws with MUnit and ScalaCheck',
      ],
      stretch: 'Add automatic case-class codec derivation using Scala 3 Mirror.ProductOf.',
    },
    {
      id: 'concurrent-link-auditor',
      title: 'Bounded concurrent sitemap and link auditor',
      level: 'core',
      pitch:
        'Crawl a local documentation site or sitemap concurrently using scala.concurrent.Future and a dedicated blocking I/O ExecutionContext to detect broken links, redirect chains, and slow pages. Respect per-host concurrency caps and timeouts.',
      skills: ['Future and ExecutionContext', 'opaque types', 'error recovery'],
      milestones: [
        'Model URLs, status codes, and durations with zero-cost opaque types',
        'Execute bounded parallel HTTP HEAD/GET probes without starving the global pool',
        'Emit a sorted JSON and terminal audit report with deterministic exit codes',
      ],
    },
    {
      id: 'typed-lru-cache',
      title: 'Generic TTL-aware LRU cache with variance and tests',
      level: 'core',
      pitch:
        'Implement an O(1) Least Recently Used cache supporting per-entry TTL expiration, hit/miss metrics, and opaque-type keys, backed by both an immutable functional API and a thread-safe concurrent wrapper. Verify eviction invariants with stateful ScalaCheck tests.',
      skills: ['generics and variance', 'companion factories', 'MUnit and ScalaCheck'],
      milestones: [
        'Implement O(1) lookup, insertion, and eviction with injected Clock for deterministic TTL tests',
        'Expose hit-rate statistics and bounded capacity enforcement',
        'Verify cache invariants against a simple reference model using ScalaCheck commands',
      ],
    },
    {
      id: 'http4s-fs2-log-ingestor',
      title: 'Streaming HTTP log ingestion service with http4s and FS2',
      level: 'advanced',
      pitch:
        'Build a resilient HTTP service using Cats Effect 3, http4s, and FS2 that accepts chunked NDJSON log streams, validates batches with ValidatedNel, and flushes compressed partitions to disk in constant memory. Guarantee zero resource leaks under client disconnects.',
      skills: ['Cats Effect IO and Resource', 'FS2 constant-memory streaming', 'http4s and ValidatedNel'],
      milestones: [
        'Stream request bodies directly through FS2 text/JSON pipes without buffering full payloads',
        'Manage file handles and background flush fibers cleanly with Resource and Ref',
        'Test concurrent clients, backpressure, and cancellation under a constrained -Xmx128m heap',
      ],
      stretch: 'Add a Server-Sent Events (SSE) live tail endpoint broadcasting filtered log lines via fs2.concurrent.Topic.',
    },
    {
      id: 'mirror-codec-derivation-kit',
      title: 'Compile-time CSV and config derivation library',
      level: 'advanced',
      pitch:
        'Author a Scala 3 metaprogramming library that uses inline, Mirror.ProductOf, and Mirror.SumOf to derive type-safe CSV and environment-variable decoders at compile time with zero runtime reflection. Provide helpful compiletime.error diagnostics for unsupported field types.',
      skills: ['Scala 3 inline and Mirror', 'scala.quoted macros', 'type-class derivation'],
      milestones: [
        'Derive product encoders/decoders mapping case class field names to CSV headers',
        'Support sealed sum types (enums) and nested optional fields automatically',
        'Verify invalid derivations fail compilation using scala.compiletime.testing.typeChecks',
      ],
    },
    {
      id: 'pekko-typed-chat-broker',
      title: 'Typed pub-sub broker with Apache Pekko Typed',
      level: 'advanced',
      pitch:
        'Design a multi-room message broker where rooms, client sessions, and presence trackers are modeled as isolated Pekko Typed actors with explicit command protocols. Implement bounded mailboxes, supervision backoff, and graceful room passivation.',
      skills: ['Apache Pekko Typed', 'actor supervision', 'typed message protocols'],
      milestones: [
        'Model Room, Session, and Registry protocols as sealed Scala 3 enums',
        'Implement bounded backpressure and supervisor restart policies for failing sessions',
        'Verify message ordering and crash recovery using ActorTestKit',
      ],
    },
    {
      id: 'cats-effect-raft-kv',
      title: 'Simulated Raft consensus KV store with Cats Effect fibers',
      level: 'expert',
      pitch:
        'Implement leader election, log replication, and snapshotting for a Raft key-value cluster running atop Cats Effect 3 fibers and an injectable simulated network capable of packet drops, delays, and partitions. Profile allocation rates with async-profiler under heavy commit load.',
      skills: ['Cats Effect fibers and Ref', 'distributed consensus', 'async-profiler and JFR'],
      milestones: [
        'Implement deterministic leader election and AppendEntries log matching over virtual transport',
        'Inject network partitions and node restarts to prove linearizability and safety invariants',
        'Capture async-profiler CPU and allocation flamegraphs and cut hot-path heap churn',
      ],
      stretch: 'Expose a real TCP client API over fs2-io sockets alongside the deterministic simulator.',
    },
    {
      id: 'cross-compiled-columnar-query-engine',
      title: 'Cross-compiled columnar query engine with JMH benchmarks',
      level: 'expert',
      pitch:
        'Build an in-memory columnar filter/aggregate engine for numeric tables cross-compiled for both JVM and Scala Native, comparing idiomatic boxed Scala collections against unboxed Array/@tailrec execution. Document bytecode differences with javap and throughput with sbt-jmh.',
      skills: ['JVM bytecode and boxing', 'sbt-jmh benchmarking', 'Scala Native / cross-building'],
      milestones: [
        'Implement SQL-like filter, project, and group-by operators over columnar arrays',
        'Audit compiled bytecode with javap -c to eliminate boxing in inner aggregation loops',
        'Publish sbt-jmh throughput tables and compare JVM vs Scala Native cold-start latency',
      ],
    },
  ],
  books: [
    {
      title: 'Programming in Scala (5th Edition)',
      author: 'Martin Odersky, Lex Spoon, Bill Venners, and Frank Sommers',
      kind: 'book',
      note: 'Authoritative Scala 3 reference covering the type system, contextual abstractions, and language design.',
    },
    {
      title: 'Functional Programming in Scala (2nd Edition)',
      author: 'Michael Pilquist, Rúnar Bjarnason, and Paul Chiusano',
      kind: 'book',
      note: 'Updated for Scala 3; teaches pure functional design, property testing, parsers, and streaming from first principles.',
    },
    {
      title: 'Essential Effects',
      author: 'Adam Rosien',
      kind: 'book',
      note: 'Practical deep dive into Cats Effect IO, fibers, structured concurrency, and Resource management.',
    },
    {
      title: 'Hands-on Scala Programming',
      author: 'Li Haoyi',
      kind: 'book',
      note: 'Pragmatic project-oriented guide to building CLIs, web servers, parsers, and build pipelines in Scala.',
    },
  ],
  resources: [
    {
      title: 'Scala 3 official documentation',
      kind: 'docs',
      url: 'https://docs.scala-lang.org/',
      free: true,
      note: 'Official Scala 3 book, language reference, migration guide, and metaprogramming manuals.',
    },
    {
      title: 'Scala CLI documentation',
      kind: 'tool',
      url: 'https://scala-cli.virtuslab.org/',
      free: true,
      note: 'Fast command-line runner, REPL, script packager, and native/JS launcher for Scala.',
    },
    {
      title: 'Typelevel Cats Effect documentation',
      kind: 'docs',
      url: 'https://typelevel.org/cats-effect/',
      free: true,
      note: 'Guides on IO, fibers, cancellation, Ref/Deferred concurrency primitives, and Resource safety.',
    },
    {
      title: 'Exercism Scala track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/scala',
      free: true,
      note: 'Curated exercises with automated tests and idiomatic functional mentoring.',
    },
  ],
}
