import type { Language } from '../schema'

export const language: Language = {
  id: 'groovy',
  name: 'Groovy',
  family: 'jvm',
  year: 2003,
  creators: 'James Strachan, Bob McWhirter, Guillaume Laforge, Paul King, and the Apache Groovy community',
  paradigms: ['object-oriented', 'dynamic', 'functional', 'declarative (DSLs)'],
  typing: 'optional: dynamic by default with @TypeChecked / @CompileStatic static mode',
  usedFor: [
    'Gradle build automation, custom build plugins, and JVM tooling',
    'Spock specification testing for Java, Kotlin, and Groovy codebases',
    'Jenkins CI/CD pipelines and enterprise Shared Libraries',
    'embedded domain-specific languages (DSLs) and JVM scripting',
  ],
  tagline: 'Supercharge the JVM with concise closures, expressive Spock tests, Gradle/Jenkins DSLs, and optional @CompileStatic speed.',
  hello: {
    lang: 'groovy',
    code: 'println "Hello from Apache Groovy"',
  },
  visual: 'vm-bytecode',
  related: ['java', 'kotlin', 'scala', 'ruby', 'clojure'],
  stages: [
    {
      level: 'foundation',
      title: 'JVM scripts, GStrings, BigDecimal, Groovy truth, and collections',
      goal: 'Run Apache Groovy 4 scripts on the JVM using GStrings, collection literals, Groovy truth, safe operators, and power assertions.',
      lessons: [
        {
          id: 'sdkman-groovy-and-bigdecimal-defaults',
          title: 'Apache Groovy 4, groovysh, def vs types, and BigDecimal literals',
          summary:
            'Apache Groovy compiles directly to JVM bytecode and integrates seamlessly with every Java class on the classpath—install it via SDKMAN (`sdk install groovy`) and explore interactively in `groovysh` or run standalone `.groovy` scripts directly. Unlike Java, decimal literals such as `0.1` and `0.2` default to exact `java.math.BigDecimal`, so `0.1 + 0.2 == 0.3` evaluates to `true` with zero floating-point drift! Note that `==` calls `.equals()` safely (null-safe!), while `.is()` checks object identity.',
          topics: ['groovy / groovyc / groovysh CLI via SDKMAN', 'def dynamic typing vs explicit static types', 'BigDecimal default for decimal literals', 'null-safe == (.equals) vs .is() reference identity', 'Groovy 4 switch expressions and Java 17/21 compatibility'],
          snippet: {
            lang: 'groovy',
            code: 'def price = 0.1 + 0.2\nassert price == 0.3\nassert price instanceof BigDecimal\nprintln "Exact total: $price"',
            caption: 'Decimal literals default to BigDecimal and power assert prints a full visual diff on failure.',
          },
          practice:
            'Run a script comparing 0.1d + 0.2d (double) vs 0.1 + 0.2 (BigDecimal), intentionally fail a multi-clause power assert to see Groovy\'s diagnostic tree, and check null-safe == comparisons.',
        },
        {
          id: 'strings-gstrings-and-map-key-trap',
          title: 'Strings, GString interpolation, slashy regex, and the Map key trap',
          summary:
            'Groovy distinguishes plain `java.lang.String` (`\'single\'`) from interpolated `groovy.lang.GString` (`"Hello $name"` or `"${items.size()}"`), plus slashy strings (`/\\d{4}-\\d{2}/`) that eliminate double-backslash regex noise. Watch a notorious Groovy pitfall: `GString` and `String` have DIFFERENT `hashCode()` values! Putting `"key_$id"` as a key into a `Map` and looking it up with a plain `String` silently returns `null`—always call `.toString()` or use single quotes for Map keys.',
          topics: ['single-quoted String vs double-quoted GString', 'lazy closure interpolation ("${-> count}")', 'triple-quoted multiline and slashy /regex/ strings', 'the GString vs String Map-key hashCode pitfall', 'regex match (~ / ==~ / =~) operators'],
          snippet: {
            lang: 'groovy',
            code: 'def env = \'prod\'\ndef key = "service_$env"\nassert key instanceof GString\n// Convert GString to String before storing as a Map key:\ndef cfg = [(key.toString()): 8080]\nassert cfg[\'service_prod\'] == 8080',
            caption: 'Always convert interpolated GStrings with .toString() before using them as Map keys or Java API arguments.',
          },
          practice:
            'Reproduce the GString Map-key mismatch bug in a 6-line script, fix it with .toString(), and extract version tags from log lines using slashy regex strings and the =~ matcher operator.',
        },
        {
          id: 'lists-maps-ranges-and-spread',
          title: 'List/Map literals, ranges, spread (*.), and negative indexing',
          summary:
            'Groovy turns verbose Java collection setup into clean literals: `[1, 2, 3]` creates an `ArrayList`, `[name: \'West\', zone: 2]` creates a `LinkedHashMap` (note: unquoted map keys are string literals, so wrap a variable key in parens `[(k): v]`), and `1..10` / `1..<10` create inclusive/exclusive ranges. Index from the end with negative subscripts (`xs[-1]`), slice ranges (`xs[1..3]`), and project a property across every item with the spread-dot operator (`stations*.name`).',
          topics: ['ArrayList and LinkedHashMap literals', 'dynamic map key syntax [(var): val]', 'inclusive (..) and half-open (..<) ranges', 'negative indexing (list[-1]) and slicing', 'spread-dot (*.) projection operator'],
          snippet: {
            lang: 'groovy',
            code: 'def stops = [[name: \'West\', zone: 1], [name: \'East\', zone: 2]]\nassert stops*.name == [\'West\', \'East\']\nassert stops[-1].zone == 2\nassert (1..<5).toList() == [1, 2, 3, 4]',
            caption: 'Spread-dot (*.name) replaces boilerplate mapping loops when projecting fields from collections.',
          },
          practice:
            'Build a script manipulating a list of build-artifact maps using dynamic keys [(k): v], negative slicing, spread-dot projection, and range membership checks.',
        },
        {
          id: 'groovy-truth-safe-nav-and-elvis',
          title: 'Groovy truth, safe navigation (?.), and Elvis (?:) nuances',
          summary:
            'Groovy truth treats `null`, empty strings `""`, empty collections `[]`/`[:]`, `0`, and `false` as falsy inside `if` conditions and the Elvis operator (`x ?: fallback`). Pair safe navigation (`user?.profile?.email`) with Elvis (`?: \'unknown\'`) to collapse nested null checks into one readable line—but watch out when `0` or `""` is a valid configured value! Using `port ?: 8080` replaces an intentional `0` (ephemeral port) with `8080`; check `port != null ? port : 8080` instead.',
          topics: ['Groovy truth rules (null, empty, 0, Matcher)', 'safe navigation (?.) and safe indexing (?[])', 'Elvis (?:) and Elvis assignment (?=)', 'the zero-is-falsy pitfall with Elvis', 'spaceship (<=>) three-way comparator'],
          snippet: {
            lang: 'groovy',
            code: 'def cfg = [host: \'  api.local  \', port: 0]\ndef host = cfg.host?.trim() ?: \'localhost\'\n// Careful: 0 is falsy in Groovy truth, so check != null for numeric defaults:\ndef port = cfg.port != null ? cfg.port : 8080\nassert host == \'api.local\' && port == 0',
            caption: 'Elvis shines for non-empty strings, while explicit != null protects valid 0 or false settings.',
          },
          practice:
            'Write a config-normalizer function handling null maps, whitespace-only strings, and legitimate 0/false flags, verifying every edge case with power assert.',
        },
        {
          id: 'powerful-switch-and-control-flow',
          title: 'Polymorphic switch (types, ranges, regex, closures) and loops',
          summary:
            'Groovy\'s `switch` delegates matching to each case\'s `isCase()` method, letting a single `switch` dispatch cleanly on exact values, numeric ranges (`1..10`), lists (`[200, 201]`), classes (`Integer`), regular expressions (`~/^ERR.*/`), and predicate closures (`{ it > 100 }`). Combine this with Groovy 4\'s arrow `switch` expressions (`case ... -> value`) for concise, fall-through-free classification.',
          topics: ['switch isCase() polymorphic dispatch', 'matching ranges, lists, Class, Pattern, and Closures', 'Groovy 4 switch expressions (-> arrow syntax)', 'for (x in iterable) and times/upto/step loops', 'multi-assignment destructuring (def (a, b) = pair)'],
          snippet: {
            lang: 'groovy',
            code: 'def classify = { val ->\n    switch (val) {\n        case 200..299 -> \'ok\'\n        case ~/^5\\d\\d$/ -> \'server-error\'\n        case List -> "batch(${val.size()})"\n        default -> \'other\'\n    }\n}\nassert classify(204) == \'ok\' && classify(\'503\') == \'server-error\'',
            caption: 'Groovy 4 switch expressions combine pattern-like isCase matching with zero fall-through bugs.',
          },
          practice:
            'Build an HTTP status and payload classifier using Groovy 4 arrow switch expressions covering integer ranges, regex strings, collections, and predicate closures.',
        },
        {
          id: 'grab-and-standalone-jvm-scripts',
          title: 'Zero-setup scripts with @Grab, File GDK, and Process execution',
          summary:
            'Groovy is a superb replacement for fragile 300-line Bash scripts whenever you have a JVM: `@Grab(\'org.apache.commons:commons-csv:1.11.0\')` downloads Maven artifacts automatically at script startup without a Gradle/Maven project, and Groovy\'s GDK enriches `java.io.File` and `Process` with `.text`, `.eachLine`, `.eachFileRecurse`, and `[\'git\', \'rev-parse\', \'HEAD\'].execute().text.trim()`. Always pass command arguments as a `List` (`[\'grep\', pattern, path].execute()`) rather than a space-split string so paths with spaces never break.',
          topics: ['@Grab Grape Maven dependency resolution', 'File GDK (.text, .eachLine, .eachFileRecurse)', 'Process execution via List.execute() avoiding shell-splitting bugs', 'waitForProcessOutput(stdout, stderr) preventing buffer deadlocks', 'CliBuilder ergonomic CLI option parsing'],
          practice:
            'Write a standalone Groovy script that traverses a project directory via eachFileRecurse, runs [\'git\', \'status\', \'--short\'].execute() safely capturing stdout and stderr, and prints a formatted file-extension breakdown.',
        },
      ],
      checkpoint:
        'Write a standalone Groovy 4 script using BigDecimal, GStrings (safely converted for Map keys), switch expressions, safe navigation, and File GDK traversal to validate and summarize a directory of build manifests.',
    },
    {
      level: 'core',
      title: 'Closures, GDK pipelines, traits, AST transforms, JSON/XML, and Java interop',
      goal: 'Write clean modular Groovy libraries using closures, GDK collection pipelines, traits, compile-time AST transforms, JSON/XML APIs, and seamless Java interoperability.',
      lessons: [
        {
          id: 'closures-currying-and-memoization',
          title: 'Closures, implicit it, currying, trampolines, and memoization',
          summary:
            'Closures (`{ x -> x * 2 }`) are first-class objects (`groovy.lang.Closure`) that sit at the heart of Groovy, Gradle, and Spock. A single-parameter closure receives an implicit `it` argument (write `{ -> ... }` for a strict zero-arg closure so accidental arguments fail fast!). Master built-in closure combinators: `.curry(...)` / `.rcurry(...)` for partial application, `>>` / `<<` for function composition, `.memoize()` / `.memoizeAtMost(n)` for automatic caching, and `.trampoline()` for stack-safe tail recursion on the JVM.',
          topics: ['Closure syntax, implicit it, and zero-arg { -> }', 'passing trailing closures outside parentheses', 'curry / rcurry / ncurry partial application', 'composition (>> and <<) and memoizeAtMost', 'trampoline() stack-safe tail recursion'],
          snippet: {
            lang: 'groovy',
            code: 'def scale = { BigDecimal rate, BigDecimal amt -> (amt * rate).setScale(2, java.math.RoundingMode.HALF_UP) }\ndef withVat = scale.curry(1.20)\nassert withVat(50.00) == 60.00',
            caption: 'Currying turns general calculators into reusable domain functions without extra wrapper classes.',
          },
          practice:
            'Implement a stack-safe recursive factorial or tree-depth function using trampoline() and a cached pricing pipeline combining curry(), >> composition, and memoizeAtMost(100).',
        },
        {
          id: 'gdk-collection-pipelines',
          title: 'GDK collection pipelines: collect, findAll, groupBy, and inject',
          summary:
            'The Groovy Development Kit (GDK) adds rich functional methods directly onto standard `java.util.Collection` and `java.util.Map` classes: `collect` (map), `collectMany` (flatMap), `findAll` (filter), `find` (first match), `groupBy` (partition into a Map of lists), `collectEntries` (build/transform Maps), `countBy`, and `inject` (fold/reduce). When chaining 4+ steps over huge collections, note that eager GDK methods allocate an intermediate `ArrayList` at each stage—use `.stream()` (Java Streams) or `.iterator()` for lazy processing on million-element inputs.',
          topics: ['collect, collectMany, findAll, find, any, every', 'groupBy, countBy, and collectEntries', 'inject(initial) { acc, elem -> ... } fold', 'sorting with sort(false) non-mutating vs mutating sort()', 'when to switch to Java .stream() for lazy pipelines'],
          snippet: {
            lang: 'groovy',
            code: 'def files = [[ext: \'groovy\', kb: 12], [ext: \'java\', kb: 30], [ext: \'groovy\', kb: 8]]\ndef totalsByExt = files\n    .groupBy { it.ext }\n    .collectEntries { ext, list -> [(ext): list.sum { it.kb }] }\nassert totalsByExt == [groovy: 20, java: 30]',
            caption: 'Beware list.sort() which mutates in place—pass false (list.sort(false) { ... }) for a pure sorted copy.',
          },
          practice:
            'Transform a list of synthetic CI build events using groupBy, collectEntries, findAll, and inject to compute per-stage total duration, failure rate, and slowest job without mutating the input list.',
        },
        {
          id: 'classes-properties-and-traits',
          title: 'PGOs, auto-properties, named-arg constructors, and traits',
          summary:
            'Plain Groovy Objects (PGOs) eliminate Java getter/setter boilerplate automatically: declaring `String name` generates a private field plus public `getName()`/`setName()`, accessible with concise dot syntax (`obj.name`) while still letting you override a getter/setter with validation later without breaking callers. Groovy `trait`s go beyond Java default interfaces by supporting private/public fields, stateful mixins, multiple inheritance with deterministic conflict resolution, and runtime `as` trait stacking.',
          topics: ['Groovy properties vs private fields and auto-accessors', 'default map/named-argument constructors', 'traits with state, properties, and multiple composition', 'operator overloading (plus, minus, getAt, leftShift)', 'avoiding stack overflow by using @field inside custom getters'],
          snippet: {
            lang: 'groovy',
            code: 'trait Timestamped {\n    final java.time.Instant createdAt = java.time.Instant.now()\n}\nclass BuildArtifact implements Timestamped {\n    String name\n    String version\n}\ndef a = new BuildArtifact(name: \'core\', version: \'1.2.0\')',
            caption: 'Traits compose reusable stateful behavior cleanly while named-arg constructors make setup readable.',
          },
          practice:
            'Design two composable traits (Auditable and TagHolder) implemented by a BuildArtifact class with a custom validated setter (using @field access) and verify behavior in a script.',
        },
        {
          id: 'ast-transforms-immutable-canonical-builder',
          title: 'Built-in AST transformations: @Immutable, @Canonical, @Builder, @Slf4j',
          summary:
            'Groovy\'s compile-time AST transformations generate clean, zero-reflection bytecode before `.class` emission—giving you Lombok-like ergonomics built directly into the language. Reach for `@Immutable` (generates final fields, defensive copies, `equals`/`hashCode`/`toString`, and `copyWith`), `@Canonical` / `@TupleConstructor`, `@Builder`, `@Memoized`, `@Lazy`, and `@Slf4j` (injects a static `log` field with lazy guard checks). Unlike runtime reflection frameworks, these transforms work cleanly with `@CompileStatic` and have zero startup cost.',
          topics: ['@Immutable (copyWith, defensive copying, equals/hashCode)', '@Canonical, @ToString, @EqualsAndHashCode', '@Builder fluent object construction', '@Memoized and @Lazy thread-safe initialization', '@Slf4j and Groovy 4 native record syntax'],
          snippet: {
            lang: 'groovy',
            code: 'import groovy.transform.Immutable\n\n@Immutable(copyWith = true)\nclass Release {\n    String artifact\n    String version\n}\ndef r1 = new Release(\'cli\', \'1.0.0\')\ndef r2 = r1.copyWith(version: \'1.1.0\')',
            caption: '@Immutable(copyWith = true) generates thread-safe value objects with structural equality and copy helpers.',
          },
          practice:
            'Model an immutable configuration graph using @Immutable(copyWith = true), @Builder, and a @Memoized derived calculation, and verify structural equality and defensive list copying.',
        },
        {
          id: 'json-xml-slurpers-and-builders',
          title: 'JsonSlurper, JsonOutput, XmlSlurper, and MarkupBuilder',
          summary:
            'Groovy makes JSON and XML effortless with zero third-party boilerplate: `JsonSlurper` parses JSON into navigable Maps and Lists (`JsonParserType.LAX` or default `INDEX_OVERLAY` for speed), `JsonOutput.prettyPrint(JsonOutput.toJson(data))` serializes cleanly, `XmlSlurper` navigates XML via GPath (`doc.service.@name`, `doc.depthFirst()`), and `MarkupBuilder` emits clean indented XML/HTML from nested closures. Always validate expected field types on untrusted JSON instead of assuming every nested key exists.',
          topics: ['JsonSlurper and JsonGenerator / JsonOutput', 'XmlSlurper GPath traversal (.@attr, **)', 'MarkupBuilder and StreamingMarkupBuilder', 'writing MarkupBuilder output to StringWriter for testing', 'validating parsed JSON/XML shapes safely'],
          snippet: {
            lang: 'groovy',
            code: 'import groovy.xml.MarkupBuilder\n\ndef writer = new StringWriter()\nnew MarkupBuilder(writer).manifest(version: \'2\') {\n    artifact(name: \'core\', sha: \'9f86d0\')\n    artifact(name: \'cli\',  sha: \'4b2277\')\n}\nassert writer.toString().contains(\'name=\\\'core\\\'\')',
            caption: 'Passing a StringWriter to MarkupBuilder makes generated XML deterministic and easy to assert in tests.',
          },
          practice:
            'Parse a JSON build manifest with JsonSlurper, validate required keys and numeric types, and emit a structured JUnit-style XML report via MarkupBuilder backed by StringWriter.',
        },
        {
          id: 'java-interop-and-overload-resolution',
          title: 'Seamless Java interoperability, SAM coercion, and overload traps',
          summary:
            'Every Groovy class IS a Java class and vice versa: Groovy automatically coerces closures into Java single-abstract-method (SAM) functional interfaces (`Runnable`, `Comparator`, `Function`), wraps checked exceptions so you aren\'t forced to catch or redeclare them everywhere, and imports `java.util.*`, `java.io.*`, and `java.math.*` by default. Watch one subtle interop snag: calling an overloaded Java method with `null` or a dynamically typed `def` variable can throw `Ambiguous method overloading`—disambiguate explicitly with `(String) null` or `val as File`.',
          topics: ['closure -> Java SAM functional interface coercion', 'unchecked wrapping of Java checked exceptions', 'disambiguating Java method overloads with casts / as', 'Groovy calling Java Streams, java.time, and java.nio.file', 'calling Groovy classes cleanly from Java code'],
          practice:
            'Use java.nio.file.Files.walk and java.time.Duration with Groovy closures coerced to Java Stream predicates/comparators, and intentionally trigger and fix a Java overload ambiguity.',
        },
      ],
      checkpoint:
        'Build a Gradle-managed Groovy 4 library combining @Immutable models, traits, GDK pipelines, JsonSlurper/MarkupBuilder transformation, and clean Java java.time/java.nio.file interoperability.',
    },
    {
      level: 'advanced',
      title: 'Closure DSLs, @CompileStatic, Spock testing, Gradle, and Jenkins',
      goal: 'Author type-checked closure DSLs, expressive Spock test suites, incremental Gradle plugins, and CPS-safe Jenkins pipelines.',
      lessons: [
        {
          id: 'closure-delegation-and-custom-dsls',
          title: 'Closure delegation (this/owner/delegate) and @DelegatesTo DSLs',
          summary:
            'Groovy\'s signature superpower is building readable nested DSLs (like Gradle\'s `build.gradle` and Jenkinsfiles) via closure delegation. Every closure carries three references: `this` (enclosing class), `owner` (enclosing class or outer closure), and `delegate` (configurable target object, defaulting to `owner`). Set `body.resolveStrategy = Closure.DELEGATE_FIRST` and `body.delegate = builder` before calling `body()`, and ALWAYS annotate the DSL parameter with `@DelegatesTo(strategy = Closure.DELEGATE_FIRST, value = MyBuilder)` so both `@CompileStatic` and IDEs validate DSL methods and autocomplete them!',
          topics: ['this vs owner vs delegate resolution chain', 'resolveStrategy (OWNER_FIRST vs DELEGATE_FIRST vs DELEGATE_ONLY)', '@DelegatesTo compile-time checking and IDE completion', 'nested builder DSLs with methodMissing rejection', 'calling closure.rehydrate() for thread-safe reuse'],
          snippet: {
            lang: 'groovy',
            code: 'class ServerSpec {\n    String host = \'localhost\'; int port = 8080\n    void host(String h) { this.host = h }\n    void port(int p) { this.port = p }\n}\nstatic ServerSpec server(@DelegatesTo(strategy = Closure.DELEGATE_FIRST, value = ServerSpec) Closure body) {\n    def spec = new ServerSpec()\n    body.resolveStrategy = Closure.DELEGATE_FIRST; body.delegate = spec; body()\n    return spec\n}\ndef cfg = server { host \'0.0.0.0\'; port 9090 }',
            caption: '@DelegatesTo turns a dynamic closure DSL into a statically verified, IDE-autocompleted API.',
          },
          practice:
            'Design a nested Pipeline/Stage/Step closure DSL using @DelegatesTo(DELEGATE_ONLY) that rejects unknown properties cleanly and compiles under @CompileStatic.',
        },
        {
          id: 'typechecked-and-compilestatic',
          title: '@TypeChecked vs @CompileStatic and static compilation boundaries',
          summary:
            'Groovy gives you the best of both worlds: dynamic flexibility in DSL/test scripts and Java-equivalent performance and compile-time safety in production cores. `@TypeChecked` verifies method names, property access, and argument types at compile time while keeping dynamic MOP dispatch at runtime; `@CompileStatic` goes further, compiling method calls straight into direct `invokevirtual` bytecode—matching Java speed and catching typos before tests even run. Apply `@CompileStatic` to all core business/algorithmic classes and reserve dynamic mode for thin DSL/Spock layers.',
          topics: ['@TypeChecked compile-time validation with dynamic runtime', '@CompileStatic direct JVM bytecode generation', 'flow typing (automatic narrowing after instanceof)', '@CompileStatic(TypeCheckingMode.SKIP) targeted escapes', 'custom TypeCheckingExtension scripts for DSL validation'],
          snippet: {
            lang: 'groovy',
            code: 'import groovy.transform.CompileStatic\n\n@CompileStatic\nlong sumSquares(int n) {\n    long acc = 0L\n    for (int i = 1; i <= n; i++) acc += (long) i * i\n    return acc\n}',
            caption: '@CompileStatic compiles tight numeric loops into the exact same primitive JVM bytecode as javac.',
          },
          practice:
            'Annotate a core library package with @CompileStatic, trigger compile errors for a misspelled method and a mismatched return type, and benchmark a numeric loop with and without @CompileStatic.',
        },
        {
          id: 'spock-bdd-and-data-driven-specs',
          title: 'Spock testing: given/when/then, where: tables, and mocks/stubs',
          summary:
            'Many Java and Kotlin teams adopt Groovy exclusively for Spock—arguably the clearest testing framework in the JVM ecosystem. A `Specification` uses readable labeled blocks (`given:`, `when:`, `then:`, `expect:`), pipes data-driven test matrices through `where:` tables (`a | b || expected`) with automatic failure diffs, checks exceptions cleanly (`thrown(IllegalArgumentException)`), and supports concise interaction-based mocks (`1 * gateway.charge(100) >> true`).',
          topics: ['Specification lifecycle (setup, cleanup, setupSpec)', 'given / when / then / expect / and blocks', 'data-driven where: tables and #var test naming', 'Stub() return values vs Mock() call-count assertions (1 * svc.call(_))', 'thrown(Exception) and notThrown(Exception) assertions'],
          snippet: {
            lang: 'groovy',
            code: 'class DiscountSpec extends spock.lang.Specification {\n    def "computes #pct% discount on #price"() {\n        expect:\n        price * (1 - pct / 100.0) == expected\n        where:\n        price | pct || expected\n        100.0 | 10  || 90.0\n        250.0 | 20  || 200.0\n    }\n}',
            caption: 'Spock where: tables turn boundary-case matrices into living, self-documenting specifications.',
          },
          practice:
            'Write a Spock Specification for a billing or parser class featuring a where: data table covering null/empty/zero/boundary inputs, a thrown() assertion, and a Mock() interaction count check.',
        },
        {
          id: 'gradle-groovy-dsl-and-lazy-providers',
          title: 'Gradle Groovy DSL: lazy task registration, Providers, and build cache',
          summary:
            'Millions of Android and JVM repositories still run on Groovy `build.gradle` scripts and custom Gradle plugins. Modern Gradle demands configuration avoidance and cacheability: ALWAYS use `tasks.register(\'name\', MyTask) { ... }` (lazy) instead of `tasks.create(...)` (eager), model task inputs and outputs with `Property<T>` / `RegularFileProperty` annotated with `@Input`, `@InputFiles`, `@PathSensitive(PathSensitivity.RELATIVE)`, and `@OutputDirectory` so Gradle\'s up-to-date checks and build cache skip redundant work safely.',
          topics: ['tasks.register (lazy) vs tasks.create (eager) configuration avoidance', 'Property<T>, ListProperty<T>, and Provider<T> lazy wiring', '@Input, @InputFile, @OutputDirectory, and @CacheableTask', 'Project extension DSLs (extensions.create)', 'Gradle configuration-cache compatibility rules'],
          snippet: {
            lang: 'groovy',
            code: 'abstract class GenerateManifestTask extends DefaultTask {\n    @Input abstract Property<String> getVersion()\n    @OutputFile abstract RegularFileProperty getOutputFile()\n    @TaskAction void run() {\n        outputFile.get().asFile.text = "version=${version.get()}\\n"\n    }\n}',
            caption: 'Declaring Property inputs and RegularFileProperty outputs unlocks incremental builds and remote build caching.',
          },
          practice:
            'Write a custom Gradle task class with @Input and @OutputFile properties registered lazily via tasks.register, run it twice to observe UP-TO-DATE skipping, then change one input to observe re-execution.',
        },
        {
          id: 'jenkins-pipelines-and-cps-gotchas',
          title: 'Jenkins Pipelines (Jenkinsfile), Shared Libraries, and @NonCPS',
          summary:
            'Jenkins CI/CD pipelines (`Jenkinsfile`) and enterprise Shared Libraries (`vars/*.groovy`, `src/...`) run Groovy through a Continuation-Passing Style (CPS) bytecode transformer so pipelines can survive Jenkins controller restarts mid-build. Because CPS checkpoints every local variable onto disk, storing a non-serializable Java object (like a `java.util.regex.Matcher` or `Iterator`) across a pipeline step throws `java.io.NotSerializableException`! Isolate pure non-step data crunching inside `@NonCPS` helper methods (which MUST never call Jenkins steps like `sh` or `echo`!).',
          topics: ['Declarative vs Scripted Jenkinsfile pipelines', 'Jenkins Shared Libraries (vars/ steps and src/ classes)', 'CPS serialization and NotSerializableException traps', '@NonCPS helpers (and why calling sh/echo inside @NonCPS breaks)', 'unit testing Jenkins pipelines with JenkinsPipelineUnit / Spock'],
          practice:
            'Refactor a simulated pipeline script so regex extraction and JSON aggregation live in pure @NonCPS-safe helper methods returning plain serializable Maps/Lists, tested independently with Spock.',
        },
        {
          id: 'xml-builders-and-template-engines',
          title: 'Template engines (GStringTemplateEngine) and streaming builders',
          summary:
            'Groovy ships four built-in template engines (`SimpleTemplateEngine`, `GStringTemplateEngine`, `StreamingTemplateEngine`, and `MarkupTemplateEngine`—which compiles HTML/XML templates statically at `@CompileStatic` speed with auto-escaping!). Combine `MarkupTemplateEngine` or `StreamingMarkupBuilder` with `@CompileStatic` models to generate reports, Kubernetes manifests, or static documentation without pulling in external templating frameworks.',
          topics: ['SimpleTemplateEngine vs StreamingTemplateEngine', 'MarkupTemplateEngine compiled auto-escaping HTML/XML', 'StreamingMarkupBuilder low-memory XML output', 'separating template data models from rendering', 'testing rendered outputs deterministically'],
          practice:
            'Generate an HTML build-metrics dashboard from parsed JSON data using MarkupTemplateEngine (or SimpleTemplateEngine) with automatic escaping verified against HTML-injection test strings.',
        },
      ],
      checkpoint:
        'Build a Gradle-managed Groovy 4 project with a @CompileStatic core, a @DelegatesTo closure DSL, a Spock test suite with where: tables and Mocks, and a custom cacheable Gradle task.',
    },
    {
      level: 'expert',
      title: 'JVM invokedynamic, MOP, custom AST transforms, TestKit, and profiling',
      goal: 'Inspect Groovy invokedynamic bytecode, scope MOP/extension modules safely, write compile-time AST transforms, test Gradle plugins with TestKit, and profile JVM performance.',
      lessons: [
        {
          id: 'invokedynamic-and-javap-bytecode-audits',
          title: 'Inspecting groovyc bytecode: invokedynamic vs @CompileStatic',
          summary:
            'Groovy 4 compiles all dynamic call sites exclusively using JVM `invokedynamic` (`indy`) instructions backed by `MethodHandles`, letting the HotSpot JIT inline hot dynamic call sites after warmup—but dynamic dispatch still allocates call-site overhead, boxing, and `ScriptBytecodeAdapter` conversions that matter in tight loops. Compile small classes with `groovyc` and inspect `javap -c -p` side-by-side with and without `@CompileStatic` to see exactly where `invokedynamic` collapses into raw `iadd`/`invokevirtual` JVM instructions.',
          topics: ['groovyc bytecode emission and javap -c -p inspection', 'invokedynamic (indy) and MethodHandle call-site caching', 'comparing dynamic vs @CompileStatic bytecode instruction-by-instruction', 'boxing overhead on primitive int/long loops in dynamic Groovy', 'JMH microbenchmarking on the JVM'],
          snippet: {
            lang: 'groovy',
            code: '// Compile with groovyc and inspect with: javap -c -p Bench.class\n// Dynamic version emits invokedynamic; @CompileStatic emits direct iload/iadd:\n@groovy.transform.CompileStatic\nint dot(int[] a, int[] b) {\n    int s = 0; for (int i = 0; i < a.length; i++) s += a[i] * b[i]; return s\n}',
            caption: 'javap -c immediately proves whether a hot method compiles to primitive instructions or dynamic call sites.',
          },
          practice:
            'Compile the same dot-product method with and without @CompileStatic, run javap -c on both .class files to compare instruction counts, and time 10 million iterations on the JVM.',
        },
        {
          id: 'mop-categories-and-extension-modules',
          title: 'Meta-Object Protocol (MOP): scoping metaprogramming safely',
          summary:
            'Groovy\'s Meta-Object Protocol (`GroovyObject`, `MetaClass`, `methodMissing`, `propertyMissing`) enables breathtaking flexibility, but mutating global `String.metaClass.foo = ...` leaks unpredictably across unrelated classes and parallel tests—a maintenance nightmare! Whenever you want to add methods to existing JDK/library types, prefer lexically scoped `use(MyCategory) { ... }` blocks or compile-time **Groovy Extension Modules** (`META-INF/groovy/org.codehaus.groovy.runtime.ExtensionModule`), which are statically discoverable by `@CompileStatic` and IDEs with zero global mutation.',
          topics: ['GroovyObject dispatch (invokeMethod, methodMissing, propertyMissing)', 'why mutating global ExpandoMetaClass leaks across tests', 'lexically scoped Category blocks (use(TimeCategory))', 'compiled Groovy Extension Modules (ExtensionModule descriptor)', 'integrating Extension Modules cleanly with @CompileStatic'],
          practice:
            'Implement a compiled Groovy Extension Module adding two domain helpers onto java.time.Duration (or String), register it in META-INF/groovy, and verify it compiles cleanly inside a @CompileStatic caller.',
        },
        {
          id: 'custom-ast-transformations',
          title: 'Authoring compile-time AST transformations (Macro & AstBuilder)',
          summary:
            'When built-in transforms like `@Canonical` are not enough, Groovy lets you hook directly into `groovyc` compiler phases (`CompilePhase.SEMANTIC_ANALYSIS`, `CANONICALIZATION`) via `@GroovyASTTransformation` and `@GroovyASTTransformationClass` annotations. Build new AST nodes cleanly with `org.codehaus.groovy.ast.tools.GeneralUtils` or `macro { ... }` (Groovy\'s quasiquoting macro syntax!), emit crisp compile-time errors with `sourceUnit.addError(...)`, and test generated bytecode with `GroovyShell` / `assertScript` in Spock.',
          topics: ['GroovyASTTransformation and CompilePhase lifecycle', 'local annotation-driven vs global AST transformations', 'constructing AST nodes with GeneralUtils and macro { ... }', 'reporting source-located compile errors via SourceUnit', 'testing AST transforms with Spock and GroovyTestCase/assertScript'],
          practice:
            'Write a local @Timed AST transformation that wraps annotated methods with System.nanoTime() logging at compile time, and verify the transformed behavior with a Spock specification.',
        },
        {
          id: 'gradle-plugin-testing-with-testkit',
          title: 'Production Gradle plugins: TestKit, build cache, and configuration cache',
          summary:
            'Writing a Gradle plugin is only half the battle—proving it works incrementally, caches properly, and passes Gradle\'s strict configuration cache (`--configuration-cache`) is what separates hobby scripts from production build engineering. Use **Gradle TestKit** (`GradleRunner.create()`) inside Spock specs with `@TempDir` to spin up isolated consumer builds, assert `TaskOutcome.SUCCESS` on run 1, `TaskOutcome.UP_TO_DATE` on run 2, `TaskOutcome.FROM_CACHE` after cleaning, and re-execution when one declared `@Input` changes.',
          topics: ['java-gradle-plugin and plugin descriptor packaging', 'GradleRunner TestKit functional tests in Spock', 'verifying TaskOutcome (SUCCESS, UP_TO_DATE, FROM_CACHE)', 'testing --configuration-cache compatibility', 'separating plugin configuration from Worker API execution'],
          snippet: {
            lang: 'groovy',
            code: 'def result = org.gradle.testkit.runner.GradleRunner.create()\n    .withProjectDir(testProjectDir)\n    .withPluginClasspath()\n    .withArguments(\'genManifest\', \'--configuration-cache\')\n    .build()\nassert result.task(\':genManifest\').outcome == TaskOutcome.SUCCESS',
            caption: 'TestKit exercises your plugin inside a real isolated Gradle daemon with configuration caching enabled.',
          },
          practice:
            'Write a Spock + Gradle TestKit functional test suite verifying your custom task produces SUCCESS -> UP_TO_DATE -> FROM_CACHE -> SUCCESS (after modifying one input) under --configuration-cache.',
        },
        {
          id: 'jvm-concurrency-profiling-and-virtual-threads',
          title: 'JVM concurrency, Virtual Threads (JDK 21), and async-profiler',
          summary:
            'Modern Apache Groovy 4 runs smoothly on JDK 21, giving Groovy scripts and services direct access to `CompletableFuture`, `Executors.newVirtualThreadPerTaskExecutor()`, and `StructuredTaskScope` alongside classic `GPars` parallel collections. Profile CPU flamegraphs and heap allocations with `async-profiler` or JDK Flight Recorder (`jfr`), watching specifically for closure allocations, `GString` formatting inside disabled log calls, and unintended dynamic dispatch inside inner loops.',
          topics: ['JDK 21 Virtual Threads and CompletableFuture in Groovy', 'JDK Flight Recorder (JFR) and async-profiler flamegraphs', 'eliminating GString evaluation overhead with @Slf4j', 'memory leaks from unbounded @Memoized caches', 'tuning JVM GC flags for short-lived build tools vs servers'],
          practice:
            'Profile a Groovy data-processing pipeline with JDK Flight Recorder (java -XX:StartFlightRecording=filename=run.jfr) before and after adding @CompileStatic and bounding a memoized cache, comparing CPU and allocation hotspots.',
        },
        {
          id: 'groovy-4-migration-and-polyglot-jvm-hygiene',
          title: 'Groovy 4 upgrades, Java records, and polyglot JVM governance',
          summary:
            'Upgrading enterprise repos from Groovy 2.5/3.x to Apache Groovy 4 requires knowing key breaking changes: Maven coordinates moved from `org.codehaus.groovy` to `org.apache.groovy`, split-package conflicts were cleaned up for JPMS, `invokedynamic` is now the sole bytecode engine, and Groovy 4 adds native `record` classes, `sealed` hierarchies, and GINQ (Groovy-Integrated Query, SQL-like syntax over collections!). Keep polyglot Java/Kotlin/Groovy repos maintainable with CodeNarc static linting and clear boundaries for where Groovy adds maximum leverage.',
          topics: ['org.codehaus.groovy -> org.apache.groovy Groovy 4 coordinates', 'Groovy 4 native records, sealed classes, and GINQ queries', 'CodeNarc static analysis and formatting in Gradle', 'coexisting cleanly with Java and Kotlin in multi-module builds', 'choosing Groovy DSLs vs Kotlin DSLs pragmatically'],
          practice:
            'Configure CodeNarc in a Gradle Groovy 4 project, refactor a DTO hierarchy to Groovy 4 native record syntax, and query a dataset using Groovy 4 GINQ (GQ { from ... where ... select ... }).',
        },
      ],
      checkpoint:
        'Deliver a published-grade Gradle plugin or JVM build-analysis tool written in @CompileStatic Apache Groovy 4 with an Extension Module or AST transform, Spock + Gradle TestKit incremental-cache tests, javap bytecode audit, and CodeNarc clean pass.',
    },
  ],
  projects: [
    {
      id: 'release-artifact-labeler',
      title: 'SemVer artifact labeler and changelog formatter CLI',
      level: 'foundation',
      pitch:
        'Parse Git tag strings and build metadata maps using Groovy slashy regexes, safe navigation (?.), and switch expressions to compute next SemVer versions and formatted release labels. Avoid GString Map-key bugs and falsy-zero Elvis traps.',
      skills: ['slashy regex and switch expressions', 'GString vs String Map keys', 'safe navigation and Groovy truth'],
      milestones: [
        'Parse major/minor/patch/prerelease components cleanly with regex matchers',
        'Handle missing prerelease tags and legitimate 0 version numbers without Elvis bugs',
        'Verify 15 edge cases with power assert diagnostics',
      ],
    },
    {
      id: 'git-workspace-auditor',
      title: 'Multi-repo Git & disk-usage auditor script',
      level: 'foundation',
      pitch:
        'Replace brittle Bash scripts with a clean Groovy CLI using File.eachFileRecurse and List.execute() to scan local repositories for uncommitted changes, unpushed branches, and oversized artifacts, printing an aligned BigDecimal size summary.',
      skills: ['File GDK traversal', 'safe List.execute() process I/O', 'BigDecimal and range formatting'],
      milestones: [
        'Invoke git commands via argument Lists so directory paths containing spaces work safely',
        'Capture stdout/stderr via waitForProcessOutput without process-buffer deadlocks',
        'Group repository sizes and dirty counts into a concise terminal table',
      ],
    },
    {
      id: 'json-manifest-validator',
      title: 'Schema-checked JSON manifest validator & JUnit XML reporter',
      level: 'core',
      pitch:
        'Parse software bill-of-materials or deployment JSON manifests with JsonSlurper, validate field types and semver constraints using GDK pipelines and @Immutable models, and emit a CI-ready JUnit XML report via MarkupBuilder.',
      skills: ['JsonSlurper and MarkupBuilder', '@Immutable models', 'GDK groupBy and collectEntries'],
      milestones: [
        'Validate required fields, nested types, and checksum formats collecting all errors cleanly',
        'Generate deterministic JUnit XML output into a StringWriter verified by XmlSlurper',
        'Cover valid, partial, and malformed JSON fixtures in automated tests',
      ],
    },
    {
      id: 'trait-based-etl-script',
      title: 'Composable trait-and-closure CSV/JSON data transformer',
      level: 'core',
      pitch:
        'Build a modular data transformer using Groovy stateful traits, curried closure pipelines, memoized lookup tables, and java.nio.file / java.time interop to clean and aggregate transactional feeds without mutating source collections.',
      skills: ['stateful traits', 'curried and memoized closures', 'Java NIO and java.time interop'],
      milestones: [
        'Compose validation, timestamping, and tagging traits onto record classes',
        'Chain pure GDK transformations (non-mutating sort(false), groupBy, inject)',
        'Benchmark eager GDK pipelines vs lazy Java .stream() on 200,000 rows',
      ],
    },
    {
      id: 'spock-java-compatibility-suite',
      title: 'Data-driven Spock specification suite for a Java library',
      level: 'core',
      pitch:
        'Demonstrate Groovy\'s premier role in Java engineering by writing an exhaustive Spock test suite targeting a Java service class—using where: data tables, Mock/Stub interaction verification, thrown() assertions, and edge-case overload coverage.',
      skills: ['Spock where: data tables', 'Spock Mock/Stub verification', 'Java-Groovy interop'],
      milestones: [
        'Exercise boundary, null, empty, and overflow inputs in readable where: matrices',
        'Verify exact collaborator call counts (1 * repo.save(_), 0 * notifier.send(_))',
        'Generate clear HTML test reports via Gradle with 100% deterministic runs',
      ],
    },
    {
      id: 'typed-fixture-generator-dsl',
      title: '@CompileStatic closure DSL for declarative test fixtures',
      level: 'advanced',
      pitch:
        'Create a fluent, nested closure DSL (users { user("ada") { role "admin"; quota 500 } }) annotated with @DelegatesTo(DELEGATE_FIRST) so both @CompileStatic and IDEs verify every nested block and reject unknown attributes at compile time.',
      skills: ['@DelegatesTo closure DSLs', '@CompileStatic validation', 'nested builder composition'],
      milestones: [
        'Design multi-level builder delegates using Closure.DELEGATE_ONLY / DELEGATE_FIRST',
        'Ensure scripts using the DSL compile cleanly under @CompileStatic with zero reflection errors',
        'Add Spock specs confirming unknown properties/methods fail cleanly with clear errors',
      ],
    },
    {
      id: 'cps-safe-pipeline-library',
      title: 'Spock-tested Jenkins Shared Library with @NonCPS separation',
      level: 'advanced',
      pitch:
        'Architect a realistic CI/CD Shared Library (`vars/` + `src/`) modeling matrix builds, changelog parsing, and artifact promotion with strict separation between serializable step orchestration and pure @NonCPS data helpers, verified offline via Spock.',
      skills: ['Jenkins Shared Library structure', '@NonCPS serialization hygiene', 'Spock mocking of pipeline steps'],
      milestones: [
        'Isolate regex/JSON parsing in pure helpers returning only serializable Maps and Lists',
        'Simulate Jenkins sh/echo/error steps in Spock to test failure, retry, and dry-run paths',
        'Enforce CodeNarc rules across every library file in Gradle',
      ],
    },
    {
      id: 'compiled-extension-and-template-cli',
      title: 'Groovy Extension Module + MarkupTemplateEngine static doc builder',
      level: 'advanced',
      pitch:
        'Package a compiled Groovy Extension Module adding ergonomic path/duration helpers without polluting global MetaClass, and use it inside a @CompileStatic MarkupTemplateEngine static-site generator that renders Markdown/JSON metadata into escaped HTML.',
      skills: ['Groovy Extension Modules', 'MarkupTemplateEngine auto-escaping', '@CompileStatic libraries'],
      milestones: [
        'Register compiled extension methods via META-INF/groovy descriptor and verify static typing',
        'Render auto-escaped HTML dashboards via MarkupTemplateEngine from @Immutable models',
        'Verify XSS-like input strings are escaped cleanly in Spock tests',
      ],
    },
    {
      id: 'incremental-gradle-codegen-plugin',
      title: 'Cacheable Gradle schema-to-code plugin tested with TestKit',
      level: 'expert',
      pitch:
        'Build and test a production-quality Gradle plugin in Groovy 4 that reads declarative JSON/DSL schema files and generates typed JVM source classes using lazy tasks.register, Provider/Property wiring, and @CacheableTask. Prove incremental UP_TO_DATE, FROM_CACHE, and --configuration-cache behavior via Spock + Gradle TestKit.',
      skills: ['Gradle Provider/Property API', 'Gradle TestKit functional tests', '--configuration-cache & build cache'],
      milestones: [
        'Expose a typed Gradle extension DSL wiring lazy Property inputs into a @CacheableTask',
        'Verify SUCCESS -> UP_TO_DATE -> FROM_CACHE -> re-run on input edit in GradleRunner TestKit',
        'Pass strict --configuration-cache and CodeNarc checks with zero warnings',
      ],
      stretch: 'Execute code generation concurrently using Gradle\'s Worker API.',
    },
    {
      id: 'ast-transform-and-build-trace-profiler',
      title: 'Compile-time @Profiled AST transform & JVM build-trace analyzer',
      level: 'expert',
      pitch:
        'Author a custom compile-time @GroovyASTTransformation (`@Profiled`) that injects nanosecond timing hooks into methods at compilation, paired with a @CompileStatic critical-path build-trace analyzer audited with javap -c bytecode comparison and JDK Flight Recorder profiling.',
      skills: ['custom GroovyASTTransformation', 'javap invokedynamic vs @CompileStatic', 'JFR / JVM profiling'],
      milestones: [
        'Implement a local AST transformation using GeneralUtils/macro with SourceUnit error reporting',
        'Build a @CompileStatic DAG critical-path analyzer over archived build JSON events',
        'Compare javap -c bytecode and JFR allocation profiles between dynamic and @CompileStatic builds',
      ],
    },
  ],
  books: [
    {
      title: 'Groovy in Action (2nd Edition)',
      author: 'Dierk König, Paul King, Guillaume Laforge, Hamlet D\'Arcy, Cédric Champeau, Erik Pragt, and Jon Skeet',
      kind: 'book',
      note: 'The definitive encyclopedia of Groovy covering closures, GDK, MOP, AST transformations, @CompileStatic, and DSL engineering.',
    },
    {
      title: 'Java Testing with Spock',
      author: 'Konstantinos Kapelonis',
      kind: 'book',
      note: 'Practical, deep guide to mastering Spock specifications, data-driven tables, and interaction mocking on the JVM.',
    },
    {
      title: 'Programming Groovy 2',
      author: 'Venkat Subramaniam',
      kind: 'book',
      note: 'Concise, idiomatic handbook for Java developers adopting Groovy scripting, closures, builders, and metaprogramming.',
    },
  ],
  resources: [
    {
      title: 'Apache Groovy Official Documentation',
      kind: 'docs',
      url: 'https://groovy-lang.org/documentation.html',
      free: true,
      note: 'Complete language reference covering Groovy 4, GDK APIs, @CompileStatic, DSLs, and AST transformations.',
    },
    {
      title: 'Spock Framework Reference Documentation',
      kind: 'docs',
      url: 'https://spockframework.org/spock/docs/',
      free: true,
      note: 'Official reference for BDD blocks, data-driven where: tables, and Mock/Stub interaction testing.',
    },
    {
      title: 'Gradle User Manual (Plugin & Build Authoring)',
      kind: 'docs',
      url: 'https://docs.gradle.org/current/userguide/userguide.html',
      free: true,
      note: 'Authoritative guide to lazy Provider APIs, incremental tasks, build caching, and TestKit.',
    },
    {
      title: 'Exercism Groovy Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/groovy',
      free: true,
      note: 'Hands-on exercises reinforcing closures, GDK collections, and Spock testing.',
    },
  ],
}
