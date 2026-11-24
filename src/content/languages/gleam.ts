import type { Language } from '../schema'

export const language: Language = {
  id: 'gleam',
  name: 'Gleam',
  family: 'functional',
  year: 2016,
  creators: 'Louis Pilfold',
  paradigms: ['functional', 'concurrent', 'type-safe'],
  typing: 'static, strong, Hindley-Milner inferred',
  usedFor: ['fault-tolerant BEAM backends', 'type-safe web services', 'cross-target Erlang and JavaScript libraries', 'browser SPAs with Lustre'],
  tagline: 'Combine ML-grade static type safety and friendly compiler errors with the fault-tolerant Erlang BEAM runtime and JavaScript.',
  hello: {
    lang: 'gleam',
    code: 'import gleam/io\n\npub fn main() {\n  io.println("Hello from Gleam")\n}',
  },
  visual: 'type-checker',
  related: ['erlang', 'elixir', 'elm', 'rust', 'ocaml'],
  stages: [
    {
      level: 'foundation',
      title: 'Toolchain, expressions, custom types, and Result',
      goal: 'Build and test Gleam modules using immutable bindings, pipelines, exhaustive case matching, and Result error handling.',
      lessons: [
        {
          id: 'gleam-cli-expressions-and-immutability',
          title: 'Gleam CLI workflow, expressions, and immutable bindings',
          summary:
            'The single gleam binary handles project creation (gleam new), compilation (gleam check), execution (gleam run), testing (gleam test), and formatting (gleam format). Every block in Gleam is an expression that evaluates to its final line—there is no return keyword and no mutable variable reassignment, only lexical shadowing with let. Keep code formatted automatically with gleam format so diffs stay minimal and readable.',
          topics: ['gleam new, check, run, test, format', 'expression-oriented blocks (no return keyword)', 'immutable let bindings and shadowing', 'type inference and explicit annotations', 'discarding values cleanly with _'],
          snippet: {
            lang: 'gleam',
            code: 'import gleam/io\n\npub fn clamp(value: Int, hi: Int) -> Int {\n  let capped = case value > hi {\n    True -> hi\n    False -> value\n  }\n  capped\n}',
            caption: 'Gleam has no if statement—case expressions cover every branch cleanly and return a value.',
          },
          practice:
            'Create a project with gleam new, implement three pure arithmetic helpers in src/, format them with gleam format, and verify compilation via gleam check.',
        },
        {
          id: 'numeric-operators-strings-and-bit-arrays',
          title: 'Strict numeric operators, UTF-8 Strings, and BitArrays',
          summary:
            'Gleam refuses to mix Int and Float silently: integer arithmetic uses +, -, *, / whereas floating-point arithmetic uses +., -., *., /.—catching precision bugs at compile time. Strings are immutable UTF-8 text concatenated with <> (never +), and BitArrays (<<a:size(4), b:size(4)>>) inherit Erlang\'s compact binary syntax for network packets and file formats. Beware integer division by zero: on BEAM and JS, Gleam defines 1 / 0 as 0 rather than throwing an exception, so validate divisors explicitly.',
          topics: ['Int (+, *, /) vs Float (+., *., /.)', 'int.to_float and float.truncate conversions', 'UTF-8 String concatenation (<>)', 'BitArray literals (<<...>>) and byte sizes', 'safe zero-divisor behavior (1 / 0 == 0)'],
          snippet: {
            lang: 'gleam',
            code: 'import gleam/int\n\npub fn format_ratio(hits: Int, total: Int) -> String {\n  let pct = int.to_float(hits) *. 100.0 /. int.to_float(total)\n  int.to_string(hits) <> "/" <> int.to_string(total) <> " (" <> float_str(pct) <> ")"\n}\n\nfn float_str(x: Float) -> String { int.to_string(float_round(x)) <> "%" }',
            caption: 'Distinct float operators (*., /.) make numeric conversions explicit at every call site.',
          },
          practice:
            'Write a helper that formats byte counts into KB/MB strings using explicit float operators and packs a 16-bit header plus payload into a BitArray.',
        },
        {
          id: 'functions-labels-captures-and-pipes',
          title: 'Functions, labelled arguments, captures, and the pipe operator',
          summary:
            'Gleam functions support labelled parameters (fn slice(from start: Int, take count: Int)) so call sites remain self-documenting without allocating a wrapper struct. Anonymous functions use fn(x) { ... }, function capture syntax (list.map(_, double)) builds single-argument lambdas concisely, and the pipe operator |> threads a value into the first argument (or a _ capture slot) of the next call. Remember that Gleam has no method syntax—always pipe into module-qualified functions like text |> string.trim |> string.lowercase.',
          topics: ['pub fn vs private fn', 'labelled arguments and shorthand puns', 'anonymous functions and _ captures', 'pipe operator (|>) evaluation rules', 'module-qualified function style'],
          snippet: {
            lang: 'gleam',
            code: 'import gleam/list\nimport gleam/string\n\npub fn normalize_tags(raw: String) -> List(String) {\n  raw\n  |> string.split(",")\n  |> list.map(string.trim)\n  |> list.filter(fn(s) { s != "" })\n}',
            caption: 'Pipelines read top-to-bottom and pair naturally with first-class module functions.',
          },
          practice:
            'Write a multi-step text normalizer using |>, labelled arguments, and one _ capture placeholder where the piped value is the second parameter.',
        },
        {
          id: 'tuples-lists-and-tail-recursion',
          title: 'Tuples, singly linked Lists, and accumulator tail recursion',
          summary:
            'Tuples (#(Int, String)) hold fixed heterogeneous values unpacked with let #(a, b) = pair, whereas List(a) is an immutable singly linked list whose elements share one type. Prepending ([x, ..xs]) is O(1) with structural sharing, while appending to the tail costs O(n)—so never build lists by repeated list.append inside loops. Because Gleam has no for or while loops, express iteration with gleam/list higher-order functions or a tail-recursive helper accumulating in reverse and calling list.reverse once at the end.',
          topics: ['tuples #(a, b) and destructuring', 'immutable List(a) and cons spread [x, ..xs]', 'structural sharing vs O(n) append pitfall', 'tail-call optimization (TCO) with accumulators', 'gleam/list (map, filter, fold, filter_map)'],
          snippet: {
            lang: 'gleam',
            code: 'import gleam/list\n\npub fn double_all(xs: List(Int)) -> List(Int) {\n  do_double(xs, [])\n}\n\nfn do_double(xs: List(Int), acc: List(Int)) -> List(Int) {\n  case xs {\n    [] -> list.reverse(acc)\n    [first, ..rest] -> do_double(rest, [first * 2, ..acc])\n  }\n}',
            caption: 'Accumulating via prepend and calling list.reverse once guarantees O(n) time and O(1) stack.',
          },
          practice:
            'Implement run-length encoding on List(a) using a tail-recursive helper with an accumulator, verifying it runs cleanly on a 100,000-element list.',
        },
        {
          id: 'custom-types-records-and-exhaustive-case',
          title: 'Custom types, record updates, and exhaustive case matching',
          summary:
            'Custom types unify structs and tagged sum types: a single-variant custom type acts like a record with named fields and spread updates (User(..user, active: True)), while multi-variant types model domain states cleanly. The compiler enforces exhaustive case matching on every custom type—adding a new variant immediately points out every call site that needs updating. Avoid catch-all _ branches on your own domain enums so future refactors never silently swallow a new state.',
          topics: ['pub type sum and product variants', 'labelled constructor fields and dot access', 'record update syntax Type(..old, field: val)', 'exhaustive case checking without wildcards', 'generic custom types (Box(a))'],
          snippet: {
            lang: 'gleam',
            code: 'pub type JobStatus {\n  Queued(attempts: Int)\n  Running(worker: String)\n  Failed(reason: String)\n}\n\npub fn can_retry(status: JobStatus) -> Bool {\n  case status {\n    Queued(attempts) -> attempts < 3\n    Running(_) -> False\n    Failed(_) -> True\n  }\n}',
            caption: 'Custom types carry variant-specific payloads and guarantee every state is handled.',
          },
          practice:
            'Model a checkout workflow (EmptyCart, Reviewing, Paid, Refunded) as a custom type with labelled fields and write total state-transition functions without any wildcard _ arm.',
        },
        {
          id: 'result-option-and-no-exceptions',
          title: 'Errors as values with Result, Option, and avoiding let assert',
          summary:
            'Gleam has no null and no try/catch exceptions: fallible operations return Result(value, error) (Ok or Error) and optional lookups return Option(value) (Some or None). Standard library functions like int.parse and dict.get return Result(..., Nil) so callers must handle failure explicitly or chain operations with result.try and result.map_error. Resist using let assert Ok(x) = ... in production logic—it crashes the process on mismatch and belongs only in tests or proven-impossible invariants.',
          topics: ['Result(a, e): Ok and Error', 'Option(a): Some and None', 'gleam/result (try, map, map_error, unwrap)', 'why Nil is used as the unit error value', 'when let assert is appropriate vs dangerous'],
          snippet: {
            lang: 'gleam',
            code: 'import gleam/int\nimport gleam/result\n\npub fn parse_port(raw: String) -> Result(Int, String) {\n  int.parse(raw)\n  |> result.replace_error("not an integer")\n  |> result.try(fn(n) {\n    case n >= 1 && n <= 65_535 {\n      True -> Ok(n)\n      False -> Error("port out of range")\n    }\n  })\n}',
            caption: 'Chaining result.replace_error and result.try turns raw failures into typed domain errors.',
          },
          practice:
            'Write a CLI configuration parser that validates host, port, and timeout strings into a typed Config record, returning distinct custom Error variants for each failure case.',
        },
      ],
      checkpoint:
        'Build a tested Gleam project that parses raw key=value config text into typed domain custom types using pipelines, tail recursion, and exhaustive Result error handling with zero let assert in src/.',
    },
    {
      level: 'core',
      title: 'Pattern matching, opaque modules, use expressions, stdlib, and gleeunit',
      goal: 'Design encapsulated Gleam packages with opaque invariants, flat use pipelines, BitArray parsers, core collections, and gleeunit test suites.',
      lessons: [
        {
          id: 'deep-pattern-matching-and-bit-arrays',
          title: 'Nested patterns, guards, aliases, and BitArray binary parsing',
          summary:
            'Gleam\'s case expression matches across multiple values simultaneously (case a, b { ... }), binds sub-patterns with as, applies pure guards with if, matches string prefixes ("Bearer " <> token), and slices binary protocols directly with BitArray patterns (<<version:8, length:16-big, body:bytes-size(length), rest:bytes>>). Binary pattern matching turns tedious bit-shifting parsers into declarative, bounds-checked one-liners on both BEAM and JavaScript.',
          topics: ['multi-subject case matching (case x, y)', 'pattern guards (if) and as bindings', 'string prefix matching ("prefix" <> rest)', 'BitArray bit-level and endianness patterns', 'matching list heads and exact lengths'],
          snippet: {
            lang: 'gleam',
            code: 'pub type Frame { Frame(kind: Int, payload: BitArray) }\n\npub fn parse_frame(bin: BitArray) -> Result(#(Frame, BitArray), Nil) {\n  case bin {\n    <<kind:8, len:16-big, body:bytes-size(len), rest:bytes>> ->\n      Ok(#(Frame(kind:, payload: body), rest))\n    _ -> Error(Nil)\n  }\n}',
            caption: 'BitArray patterns validate header lengths and extract exact byte slices in one branch.',
          },
          practice:
            'Implement a framed binary TLV (Type-Length-Value) stream decoder using BitArray pattern matching and tail recursion that rejects truncated packets cleanly.',
        },
        {
          id: 'modules-opaque-types-and-smart-constructors',
          title: 'Modules, pub opaque types, and smart-constructor invariants',
          summary:
            'Gleam organizes code into flat modules under src/ imported by path (import myapp/auth.{type User, User}). Marking a type pub opaque type Email { Email(String) } exports the type name while hiding its constructor and fields outside the defining module—forcing all callers to create values through your validated parse(raw) smart constructor. Once validated, downstream functions accept Email directly and never repeat validation checks.',
          topics: ['module file paths and qualified imports', 'unqualified type/value imports and aliases', 'pub opaque type hiding constructors', '@internal annotation for package-private APIs', 'smart-constructor invariant enforcement'],
          snippet: {
            lang: 'gleam',
            code: 'import gleam/string\n\npub opaque type NonEmptyText { NonEmptyText(String) }\n\npub fn from_string(raw: String) -> Result(NonEmptyText, Nil) {\n  case string.trim(raw) {\n    "" -> Error(Nil)\n    trimmed -> Ok(NonEmptyText(trimmed))\n  }\n}\n\npub fn to_string(text: NonEmptyText) -> String {\n  let NonEmptyText(s) = text\n  s\n}',
            caption: 'Because NonEmptyText is opaque, no external module can construct an empty instance.',
          },
          practice:
            'Create an opaque Email and PositiveMoney module enforcing domain invariants at construction, and confirm attempting to pattern-match the constructor from another module fails compilation.',
        },
        {
          id: 'use-expressions-and-flat-control-flow',
          title: 'Flattening callbacks and early returns with use expressions',
          summary:
            'Gleam replaces monadic do-notation and early return statements with a single general syntactic sugar: use. Writing `use user <- result.try(find_user(id))` passes everything below that line as an anonymous callback argument to `result.try`—turning deeply nested case pyramids into flat, readable top-to-bottom pipelines. It works identically with bool.guard for early exits, option.then, HTTP middleware in Wisp, and resource cleanup wrappers. Beware overusing use when a plain |> pipe is already clear.',
          topics: ['use expression desugaring rules', 'use x <- result.try(...) error short-circuiting', 'bool.guard and bool.lazy_guard early exits', 'composing HTTP middleware with use', 'deciding between |> pipes and use'],
          snippet: {
            lang: 'gleam',
            code: 'import gleam/bool\nimport gleam/int\nimport gleam/result\n\npub fn divide_strings(a: String, b: String) -> Result(Int, String) {\n  use x <- result.try(int.parse(a) |> result.replace_error("bad a"))\n  use y <- result.try(int.parse(b) |> result.replace_error("bad b"))\n  use <- bool.guard(when: y == 0, return: Error("division by zero"))\n  Ok(x / y)\n}',
            caption: 'use eliminates nested case pyramids while remaining 100% ordinary higher-order function calls.',
          },
          practice:
            'Refactor a three-level nested case validation function into a flat sequence using result.try and bool.guard with use, then manually desugar it once to verify how the compiler rewrites it.',
        },
        {
          id: 'stdlib-dict-set-and-string-tree',
          title: 'Core data structures: Dict, Set, and StringTree builders',
          summary:
            'The gleam_stdlib package supplies persistent hash-based Dict(k, v) and Set(a) alongside gleam/list, gleam/string, gleam/order, and gleam/string_tree. Notice that Gleam has no type classes or traits, so sorting or keying uses explicit comparator functions (list.sort(xs, by: int.compare)) rather than implicit interfaces. When assembling large HTML, CSV, or log outputs, build a StringTree (or BytesTree) instead of repeatedly concatenating Strings with <> to avoid O(n^2) memory copying.',
          topics: ['gleam/dict (get, insert, upsert, merge)', 'gleam/set set algebra operations', 'explicit comparator functions (Order: Lt, Eq, Gt)', 'gleam/string_tree and gleam/bytes_tree builders', 'gleam/option and gleam/pair helpers'],
          snippet: {
            lang: 'gleam',
            code: 'import gleam/dict.{type Dict}\nimport gleam/list\nimport gleam/option.{None, Some}\n\npub fn frequencies(items: List(a)) -> Dict(a, Int) {\n  list.fold(items, dict.new(), fn(acc, item) {\n    dict.upsert(acc, item, fn(existing) {\n      case existing { Some(n) -> n + 1 None -> 1 }\n    })\n  })\n}',
            caption: 'dict.upsert updates or initializes a key in a single lookup without mutating the map.',
          },
          practice:
            'Build a log-line aggregator using Dict, Set, and StringTree that groups counts by status code, sorts rows with int.compare, and renders a formatted table in O(n) time.',
        },
        {
          id: 'testing-with-gleeunit-and-docs',
          title: 'Testing with gleeunit, doc comments, and gleam docs build',
          summary:
            'Tests live under test/ in modules ending in _test.gleam, where any public zero-argument function ending in _test is discovered automatically by gleeunit when running gleam test. Prefer clean assertions (should.equal, should.be_ok, should.be_error) or Gleam\'s built-in assert keyword in tests to get rich failure diffs. Document every public module with //// module comments and every exported function with /// doc comments, then run gleam docs build to verify generated HTML docs.',
          topics: ['test/ directory and *_test naming convention', 'gleeunit and gleeunit/should assertions', 'built-in assert expressions in tests', '/// function docs and //// module docs', 'gleam docs build verification'],
          snippet: {
            lang: 'gleam',
            code: 'import gleeunit\nimport gleeunit/should\n\npub fn main() { gleeunit.main() }\n\npub fn clamp_caps_upper_bound_test() {\n  should.equal(clamp(150, 100), 100)\n  should.equal(clamp(40, 100), 40)\n}',
            caption: 'gleeunit discovers every public *_test function automatically when running gleam test.',
          },
          practice:
            'Write a comprehensive gleeunit suite covering happy paths, empty inputs, and boundary errors for an opaque-type parser module, and generate local docs with gleam docs build.',
        },
        {
          id: 'gleam-toml-hex-and-project-structure',
          title: 'Package layout, gleam.toml, manifest.toml, and Hex dependencies',
          summary:
            'Every Gleam project is configured by gleam.toml (name, version, target, dependencies, dev-dependencies) and locked to exact reproducible versions in manifest.toml—always commit manifest.toml for applications. Add packages from Hex with gleam add gleam_json (or --dev for test-only deps) and upgrade cleanly via gleam update. Keep pure domain modules free of runtime I/O so they remain easy to test and portable between Erlang and JavaScript targets.',
          topics: ['gleam.toml configuration and target field', 'manifest.toml reproducible lockfile', 'gleam add, gleam remove, and gleam deps download', 'pure core vs I/O shell module boundaries', 'zero-config incremental compilation'],
          practice:
            'Inspect gleam.toml and manifest.toml after adding gleam_json and gleam_stdlib, and structure a project with pure domain modules separated from a thin CLI entrypoint.',
        },
      ],
      checkpoint:
        'Build a multi-module Gleam library and CLI with opaque validated types, BitArray packet decoding, flat use pipelines, StringTree output, and a passing gleeunit test suite with generated docs.',
    },
    {
      level: 'advanced',
      title: 'Dynamic decoders, BEAM actors, OTP supervision, Wisp/Lustre, and FFI',
      goal: 'Decode untyped external data safely, build fault-tolerant OTP actors and supervisors on BEAM, ship Wisp/Lustre web apps, and isolate Erlang/JS FFI.',
      lessons: [
        {
          id: 'dynamic-decoding-and-gleam-json',
          title: 'Runtime-safe JSON and Dynamic decoding with gleam/dynamic/decode',
          summary:
            'Values arriving from JSON, HTTP requests, or Erlang/JS FFI enter Gleam as opaque Dynamic data that must be validated into typed domain records at the boundary. Modern Gleam uses gleam/dynamic/decode with use expressions (use name <- decode.field("name", decode.string)) to compose decoders that collect structured path-aware DecodeError lists without panicking. Pair it with gleam_json for fast encoding and decoding.',
          topics: ['Dynamic type boundary safety', 'gleam/dynamic/decode composable decoders', 'decode.field, decode.optional_field, decode.list', 'decoding custom sum types with decode.then', 'gleam_json encoding and decoding pipelines'],
          snippet: {
            lang: 'gleam',
            code: 'import gleam/dynamic/decode\n\npub type User { User(id: Int, name: String) }\n\npub fn user_decoder() -> decode.Decoder(User) {\n  use id <- decode.field("id", decode.int)\n  use name <- decode.field("name", decode.string)\n  decode.success(User(id:, name:))\n}',
            caption: 'use-based decoders mirror the record constructor and report exact failing JSON field paths.',
          },
          practice:
            'Write composable gleam/dynamic/decode decoders for a nested JSON webhook payload containing optional fields and a tagged event union, testing malformed payloads with gleeunit.',
        },
        {
          id: 'beam-processes-subjects-and-selectors',
          title: 'Typed BEAM concurrency: processes, Subjects, and Selectors',
          summary:
            'On the Erlang target, gleam_erlang wraps BEAM\'s millions of isolated lightweight processes with a typed mailbox abstraction called Subject(message). Sending a message to a Subject(Msg) is verified at compile time so a process can never receive an unexpected message shape from Gleam code. Use process.call(subject, waiting: 1000, sending: fn(reply) { Get(reply) }) for synchronous request-reply with explicit timeouts, and process.Selector to wait across multiple typed Subjects or process monitor events simultaneously.',
          topics: ['BEAM lightweight processes and isolated heaps', 'Subject(msg) typed message channels', 'request-reply pattern with reply Subject', 'process.call timeouts and crash isolation', 'Selector multiplexing messages and monitors'],
          snippet: {
            lang: 'gleam',
            code: 'import gleam/erlang/process.{type Subject}\n\npub type CounterMsg {\n  Inc(by: Int)\n  Get(reply_with: Subject(Int))\n}\n\npub fn fetch_count(counter: Subject(CounterMsg)) -> Int {\n  process.call(counter, waiting: 1000, sending: Get)\n}',
            caption: 'Embedding a reply Subject(Int) inside Get makes request-reply protocols completely type-safe.',
          },
          practice:
            'Implement a typed worker process using Subject and Selector that handles work requests, reports stats via process.call, and monitors a child process for unexpected exit signals.',
        },
        {
          id: 'gleam-otp-actors-and-supervision',
          title: 'Fault-tolerant actors and supervision trees with gleam_otp',
          summary:
            'Rather than writing raw receive loops, production BEAM services use gleam_otp\'s actor module (equivalent to Erlang\'s gen_server) and static_supervisor to build self-healing supervision trees. An actor defines a pure handler receiving state and a typed message and returning actor.continue(next_state) or actor.stop(). Place actors under a supervisor with OneForOne or RestForOne restart strategies so a transient crash restarts only the affected subsystem cleanly while callers handle timeouts explicitly.',
          topics: ['gleam_otp/actor state-transition loop', 'actor.continue, actor.stop, and selectors', 'static_supervisor child specs and startup order', 'OneForOne vs RestForOne restart strategies', 'designing for "let it crash" plus typed boundaries'],
          snippet: {
            lang: 'gleam',
            code: 'import gleam/erlang/process.{type Subject}\nimport gleam/otp/actor\n\npub type Msg { Add(Int) Read(Subject(Int)) }\n\nfn handle(state: Int, msg: Msg) -> actor.Next(Int, Msg) {\n  case msg {\n    Add(n) -> actor.continue(state + n)\n    Read(reply) -> { process.send(reply, state) actor.continue(state) }\n  }\n}',
            caption: 'gleam_otp actors keep state transitions pure and statically typed on top of OTP.',
          },
          practice:
            'Build an in-memory TTL cache actor under a gleam_otp static_supervisor, intentionally crash the worker in a test, and observe supervision recovery.',
        },
        {
          id: 'web-backends-wisp-mist-and-lustre',
          title: 'Web services with Mist/Wisp and interactive UIs with Lustre',
          summary:
            'Gleam\'s web stack pairs mist (a pure-Gleam concurrent HTTP/WebSocket server on BEAM) with wisp (a functional web framework whose middleware composes via use expressions—logging, CSRF checks, static files, and error recovery all become single lines). On the frontend, lustre brings The Elm Architecture (Model-Update-View + Effects) to Gleam on JavaScript and even server-side components over WebSockets—letting backend and frontend share the exact same domain types and decoders.',
          topics: ['mist concurrent BEAM HTTP/WebSocket server', 'wisp routing via case wisp.path_segments(req)', 'wisp middleware composition with use', 'lustre MVU architecture (init, update, view, Effect)', 'sharing domain types across BEAM backend and JS UI'],
          snippet: {
            lang: 'gleam',
            code: 'import wisp.{type Request, type Response}\n\npub fn handle_request(req: Request) -> Response {\n  use <- wisp.log_requests(req)\n  use <- wisp.rescue_crashes\n  case wisp.path_segments(req) {\n    ["health"] -> wisp.ok()\n    _ -> wisp.not_found()\n  }\n}',
            caption: 'Wisp uses plain pattern matching for routing and use expressions for composable middleware.',
          },
          practice:
            'Build a two-endpoint JSON API with mist and wisp using gleam/dynamic/decode for request bodies and wisp.testing to test handlers without binding a TCP port.',
        },
        {
          id: 'external-ffi-erlang-and-javascript',
          title: 'Isolating Erlang and JavaScript FFI with @external',
          summary:
            'Gleam interoperates directly with Erlang/Elixir and JavaScript via @external(erlang, "module", "function") and @external(javascript, "./ffi.mjs", "fn") declarations. Because the Gleam compiler trusts every @external type signature without checking the foreign code, a wrong type annotation can break runtime soundness—keep FFI wrappers tiny, validate untyped foreign outputs with gleam/dynamic/decode, and use @target(erlang) or @target(javascript) when a function exists on only one runtime.',
          topics: ['@external(erlang, ...) and @external(javascript, ...)', 'trust boundary and runtime soundness risks', 'representing opaque foreign handles (pub type Ref)', 'target-specific code with @target(...)', 'testing FFI shims on both targets'],
          snippet: {
            lang: 'gleam',
            code: '@external(erlang, "os", "system_time")\nfn erlang_now_ms(unit: Atom) -> Int\n\n@external(javascript, "./clock_ffi.mjs", "nowMs")\npub fn now_ms() -> Int {\n  erlang_now_ms(millisecond_atom())\n}',
            caption: 'One Gleam function can provide an Erlang fallback body alongside a JS @external binding.',
          },
          practice:
            'Write a small dual-target monotonic-clock or UUID module backed by Erlang :crypto/:erlang and a 5-line JS .mjs module, verifying identical behavior under both gleam test --target erlang and --target javascript.',
        },
        {
          id: 'phantom-types-and-domain-invariants',
          title: 'Phantom types, builders, and compile-time state machines',
          summary:
            'Even without higher-kinded types or type classes, Gleam\'s parametric custom types support phantom type parameters (pub opaque type Query(state)) to encode protocol states, units, or sanitization guarantees at compile time. For example, distinguishing RawHtml from EscapedHtml or Unauthenticated from Authenticated sessions in type parameters ensures an unescaped string can never reach a renderer with zero runtime tag overhead.',
          topics: ['phantom type parameters (Type(state))', 'zero-cost marker types (pub type Verified)', 'compile-time state transitions with opaque types', 'type-safe query and HTML builders', 'keeping API ergonomics simple for callers'],
          practice:
            'Design an opaque Request(auth_state) builder with Unauthed and Authed phantom marker types so send_private_request only compiles after authenticate() has been called.',
        },
      ],
      checkpoint:
        'Build a supervised mist + wisp HTTP service backed by a gleam_otp actor cache, strict gleam/dynamic/decode request validation, and automated wisp + gleeunit tests.',
    },
    {
      level: 'expert',
      title: 'Compiler codegen, BEAM performance, OTP interop, releases, and Hex',
      goal: 'Inspect generated Erlang and JS code, optimize BEAM memory and iolist throughput, bridge OTP libraries cleanly, deploy erlang-shipments, and publish cross-target Hex packages.',
      lessons: [
        {
          id: 'compiler-codegen-erlang-and-js',
          title: 'Inspecting generated Erlang (.erl) and JavaScript (.mjs/.d.ts)',
          summary:
            'Gleam\'s Rust-written compiler emits clean, readable Erlang source files (compiled to BEAM bytecode via erlc) and modern ES modules (.mjs) plus TypeScript .d.ts type declarations—making it easy to audit exact runtime representations inside build/dev/. Inspecting generated code shows how single-variant records map to Erlang tuples, how Bool becomes atoms true/false, how tail recursion compiles to JS while loops on the JavaScript target, and where closures allocate.',
          topics: ['Gleam Rust compiler pipeline', 'reading build/dev/erlang .erl output', 'reading build/dev/javascript .mjs and .d.ts', 'record and custom-type runtime representation', 'JS tail-call elimination via loop lowering'],
          practice:
            'Compile a module with a custom type and a tail-recursive function for both --target erlang and --target javascript, then inspect the generated .erl, .mjs, and .d.ts files in build/dev/.',
        },
        {
          id: 'beam-memory-iolists-and-performance',
          title: 'BEAM performance: StringTree/BytesTree iolists and binary refs',
          summary:
            'On BEAM, StringTree and BytesTree compile directly to Erlang iolists—nested trees of binaries that sockets and files write out using scatter-gather I/O without flattening or copying intermediate buffers. Beware two classic BEAM traps: repeatedly concatenating strings with <> copies the entire string each step (O(n^2)), and retaining a tiny sub-binary slice of a large 10 MB BitArray keeps the entire 10 MB refc binary alive until you copy the slice explicitly with bit_array.copy (or Erlang :binary.copy).',
          topics: ['iolists via StringTree and BytesTree', 'O(n^2) <> string concatenation trap', 'BEAM refc binaries (> 64 bytes) and sub-binary retention', 'tail recursion vs body recursion on modern BEAM', 'profiling with :eprof, :fprof, and :observer'],
          snippet: {
            lang: 'gleam',
            code: 'import gleam/list\nimport gleam/string_tree.{type StringTree}\n\npub fn render_csv_rows(rows: List(List(String))) -> StringTree {\n  list.fold(rows, string_tree.new(), fn(acc, cols) {\n    acc\n    |> string_tree.append_tree(string_tree.from_strings(list.intersperse(cols, ",")))\n    |> string_tree.append("\\n")\n  })\n}',
            caption: 'StringTree builds an Erlang iolist in O(n) without reallocating prior rows on each append.',
          },
          practice:
            'Benchmark building a 50,000-line CSV document using <> string concatenation versus StringTree, measuring wall time and heap allocations on BEAM.',
        },
        {
          id: 'erlang-elixir-otp-ecosystem-interop',
          title: 'Deep BEAM interop with Erlang, Elixir, and ETS',
          summary:
            'Because Gleam compiles to standard BEAM modules, a Gleam service can depend directly on Hex Erlang and Elixir packages (such as ETS, :crypto, :mnesia, pg distributed process groups, or Elixir libraries) while exposing a clean, typed Gleam wrapper module. Pay careful attention to data representation differences: Gleam Strings are UTF-8 binaries (matching Elixir Strings, not Erlang charlists!), Result(a, e) maps to {ok, A} | {error, E}, and Gleam Nil maps to the Erlang atom nil (not undefined).',
          topics: ['calling Erlang/Elixir Hex packages from Gleam', 'UTF-8 binary strings vs Erlang charlists', 'mapping {ok, V} / {error, E} and nil atoms', 'wrapping ETS tables behind opaque Gleam APIs', 'distributed BEAM nodes and pg process groups'],
          practice:
            'Wrap Erlang\'s :ets table (:ets.new, :ets.insert, :ets.lookup) behind a small, type-safe opaque Table(k, v) Gleam module and test concurrent reads from multiple processes.',
        },
        {
          id: 'production-releases-and-beam-observability',
          title: 'Deploying BEAM releases with gleam export erlang-shipment',
          summary:
            'Never deploy a production server by running gleam run inside a container—it invokes the build tool and ships dev dependencies. Instead, run gleam export erlang-shipment to produce a self-contained build/erlang-shipment directory with an entrypoint.sh runner that starts the BEAM VM directly in a slim Erlang runtime image. In production, wire structured JSON logging, health probes, graceful SIGTERM draining, and BEAM telemetry (process counts, mailbox lengths, and scheduler utilization).',
          topics: ['gleam export erlang-shipment artifact', 'multi-stage Docker builds (gleam -> erlang slim)', 'graceful SIGTERM shutdown on BEAM', 'monitoring mailbox queues and memory leaks', 'remote shell diagnostics and recon'],
          practice:
            'Package a small mist/wisp server with gleam export erlang-shipment, run it via build/erlang-shipment/entrypoint.sh run, and verify clean shutdown on SIGTERM.',
        },
        {
          id: 'javascript-target-and-typescript-interop',
          title: 'JavaScript target engineering, Lustre SSR, and TypeScript consumers',
          summary:
            'Targeting JavaScript (gleam build --target javascript) lets Gleam libraries run in browsers, Node.js, Deno, Cloudflare Workers, or inside existing TypeScript apps with zero runtime framework overhead and auto-generated .d.ts type declarations (enable typescript_declarations = true in gleam.toml). Understand async interop via gleam_javascript/promise, bundle sizes, and how custom types and Gleam Lists look to TypeScript callers so mixed codebases stay ergonomic.',
          topics: ['--target javascript and runtime selection (node/deno/bun)', 'typescript_declarations = true (.d.ts generation)', 'gleam_javascript/promise async pipelines', 'Lustre server-side rendering and hydration', 'exposing JS-friendly facade functions'],
          practice:
            'Enable typescript_declarations = true in gleam.toml, build a pure validation library for --target javascript, and inspect or import its generated .d.ts from a small TypeScript caller.',
        },
        {
          id: 'publishing-cross-target-hex-packages',
          title: 'Designing and publishing cross-target Hex libraries',
          summary:
            'Well-crafted Gleam libraries maximize portability by keeping core logic target-agnostic (depending only on gleam_stdlib) and pushing Erlang or JavaScript specifics into thin adapters. Before running gleam publish to Hex, verify formatting (gleam format --check), docs (gleam docs build), and tests on both targets (gleam test --target erlang && gleam test --target javascript), and follow strict SemVer—because Gleam\'s strong type checker turns even minor signature changes into compile errors for downstream users.',
          topics: ['target-agnostic core library architecture', 'CI matrix: format --check, docs, erlang + js tests', 'Hex package metadata and licences in gleam.toml', 'gleam publish and HexDocs hosting', 'SemVer discipline for typed APIs'],
          practice:
            'Prepare a small pure-Gleam library for publication: verify gleam format --check, gleam docs build, and dual-target tests pass with zero warnings.',
        },
      ],
      checkpoint:
        'Deliver a production-ready cross-target Gleam package or BEAM erlang-shipment service with audited generated code, StringTree/BytesTree performance benchmarks, and dual-target automated tests.',
    },
  ],
  projects: [
    {
      id: 'unit-safe-converter-cli',
      title: 'Type-safe scientific unit converter CLI',
      level: 'foundation',
      pitch:
        'Build a command-line converter for temperature, length, and data-size units where distinct custom types prevent accidentally adding Celsius to Fahrenheit or bits to bytes. Format output cleanly with explicit Float operators and handle bad arguments with Result.',
      skills: ['custom types', 'Float operators', 'Result pipelines'],
      milestones: [
        'Define custom types for unit families and exhaustive conversion functions',
        'Parse CLI arguments safely without using let assert',
        'Verify boundary cases including absolute zero and invalid unit strings in gleeunit',
      ],
    },
    {
      id: 'bitarray-packet-inspector',
      title: 'Binary protocol header inspector with BitArrays',
      level: 'foundation',
      pitch:
        'Decode simplified DNS, PNG chunk, or custom telemetry headers directly from BitArrays using Gleam\'s bit-level pattern matching and endianness qualifiers. Print human-readable field summaries and structured error messages for truncated packets.',
      skills: ['BitArray pattern matching', 'exhaustive case', 'String formatting'],
      milestones: [
        'Match multi-byte big-endian headers, bitflags, and length-prefixed payloads',
        'Detect truncated frames and checksum mismatches using custom Error variants',
        'Test valid, boundary-length, and corrupted binary fixtures in gleeunit',
      ],
    },
    {
      id: 'opaque-env-config-validator',
      title: 'Smart-constructor .env and config validator library',
      level: 'core',
      pitch:
        'Parse .env and key=value files into a validated configuration record backed by pub opaque types (Port, NonEmptyUrl, DurationMs) and flat use/result.try validation chains. Report every invalid line with its line number rather than stopping on the first error.',
      skills: ['pub opaque types', 'use expressions', 'Dict and List folds'],
      milestones: [
        'Implement line-by-line parser supporting comments, quotes, and escape sequences',
        'Enforce domain invariants exclusively through opaque smart constructors',
        'Accumulate and format structured per-line validation errors verified by gleeunit',
      ],
    },
    {
      id: 'pure-markdown-link-auditor',
      title: 'Markdown heading and link analyzer with StringTree',
      level: 'core',
      pitch:
        'Scan Markdown documents into a typed AST using tail-recursive line parsers, validate heading hierarchy and internal anchor links using Set and Dict, and emit a formatted report via StringTree. Keep the core 100% pure so it runs on both Erlang and JavaScript.',
      skills: ['tail recursion', 'Dict and Set', 'StringTree builders'],
      milestones: [
        'Parse ATX headings, fenced code blocks, and inline Markdown links',
        'Detect duplicate heading slugs and broken internal #anchor references',
        'Render a Markdown/CSV audit table via StringTree and test on both targets',
      ],
    },
    {
      id: 'expression-language-interpreter',
      title: 'Typed expression lexer, parser, and evaluator',
      level: 'core',
      pitch:
        'Implement a small arithmetic and boolean expression language with variables, let bindings, and clear syntax/evaluation error types. Separate lexing, recursive-descent parsing, and environment evaluation into clean modules with full /// documentation.',
      skills: ['recursive-descent parsing', 'custom AST types', 'gleeunit and docs'],
      milestones: [
        'Tokenize numbers, identifiers, and operators while tracking byte offsets',
        'Parse operator precedence cleanly into a recursive Expr custom type',
        'Evaluate with a scoped Dict environment and test error diagnostics with gleeunit',
      ],
    },
    {
      id: 'supervised-otp-rate-limiter',
      title: 'Supervised OTP sliding-window rate limiter',
      level: 'advanced',
      pitch:
        'Build a concurrent token-bucket or sliding-window rate limiter on BEAM using gleam_otp actors, typed Subjects, periodic cleanup timers, and a static_supervisor. Prove crash resilience and low-latency concurrent checks under heavy load.',
      skills: ['gleam_otp actors', 'Subject and process.call', 'static_supervisor'],
      milestones: [
        'Model CheckLimit, ResetKey, and SweepExpired messages on a typed Subject',
        'Supervise the limiter actor alongside a periodic sweep worker under static_supervisor',
        'Test burst exhaustion, window refill, and supervised restart recovery',
      ],
    },
    {
      id: 'wisp-mist-bookmark-api',
      title: 'Type-safe JSON bookmark API with Mist, Wisp, and decode',
      level: 'advanced',
      pitch:
        'Ship a concurrent REST API on BEAM using mist and wisp, validating every incoming JSON body with gleam/dynamic/decode and persisting state through a typed actor or SQLite adapter. Compose request logging, auth, and error handling cleanly with use middleware.',
      skills: ['mist and wisp', 'gleam/dynamic/decode', 'use middleware'],
      milestones: [
        'Implement CRUD routes with pattern-matched wisp.path_segments and typed decoders',
        'Protect write routes with custom use authentication and JSON error middleware',
        'Verify every status code and malformed payload via wisp.testing suites',
      ],
      stretch: 'Add a live Lustre frontend sharing the exact Bookmark type and JSON codecs.',
    },
    {
      id: 'lustre-pomodoro-kanban',
      title: 'Interactive Lustre MVU workspace board',
      level: 'advanced',
      pitch:
        'Create a responsive browser task board using Lustre\'s Model-Update-View loop, keyboard shortcuts, localStorage persistence via a tiny JS @external FFI module, and strict opaque task IDs. Keep all state transitions pure and unit-tested.',
      skills: ['Lustre MVU', 'JavaScript @external FFI', 'phantom/opaque types'],
      milestones: [
        'Model board columns, task states, and edit dialogs as exhaustive custom types',
        'Persist and decode board JSON across reloads using gleam/dynamic/decode and a tiny JS shim',
        'Test every update transition purely in gleeunit on the JavaScript target',
      ],
    },
    {
      id: 'cross-target-schema-codec',
      title: 'Cross-target binary & JSON schema library for BEAM and TypeScript',
      level: 'expert',
      pitch:
        'Author a target-agnostic Hex library defining composable schema validators that compile to both Erlang/BEAM and JavaScript with generated .d.ts TypeScript declarations. Audit generated .erl and .mjs output and run identical fixture matrices on both runtimes.',
      skills: ['dual-target codegen', 'TypeScript .d.ts interop', 'Hex packaging'],
      milestones: [
        'Implement composable primitive, object, union, and BitArray codecs with zero runtime deps',
        'Verify identical error paths on BEAM, Node.js, and a small TypeScript consumer',
        'Run gleam format --check, gleam docs build, and inspect emitted .erl/.mjs for hot paths',
      ],
    },
    {
      id: 'erlang-shipment-event-broker',
      title: 'Production pub/sub event broker shipped as an erlang-shipment',
      level: 'expert',
      pitch:
        'Build a multi-room WebSocket/TCP event broker on BEAM with supervised topic actors, ETS-backed metrics via Erlang FFI, StringTree/BytesTree zero-copy frame serialization, and graceful shutdown. Package with gleam export erlang-shipment and benchmark throughput.',
      skills: ['gleam export erlang-shipment', 'ETS Erlang FFI', 'BytesTree iolists'],
      milestones: [
        'Supervise dynamic topic actors and handle subscriber disconnect monitors cleanly',
        'Wrap Erlang :ets counters behind an opaque typed Gleam metrics module',
        'Benchmark BytesTree framing vs naive concatenation and deploy via erlang-shipment',
      ],
    },
  ],
  books: [
    {
      title: 'The Gleam Language Tour',
      author: 'Louis Pilfold and the Gleam contributors',
      kind: 'book',
      free: true,
      url: 'https://tour.gleam.run/',
      note: 'Official interactive tour covering every language feature, custom types, use expressions, and FFI.',
    },
    {
      title: 'Designing for Scalability with Erlang/OTP',
      author: 'Francesco Cesarini and Steve Vinoski',
      kind: 'book',
      note: 'Essential companion for understanding BEAM scheduling, supervision trees, and fault-tolerant architecture behind gleam_otp.',
    },
    {
      title: 'Learn You Some Erlang for Great Good!',
      author: 'Fred Hebert',
      kind: 'book',
      free: true,
      url: 'https://learnyousomeerlang.com/',
      note: 'Accessible deep dive into BEAM processes, monitors, OTP behaviors, and binary pattern matching.',
    },
  ],
  resources: [
    {
      title: 'Gleam official documentation',
      kind: 'docs',
      url: 'https://gleam.run/documentation/',
      free: true,
      note: 'Language guides, target references, cheatsheets, and release notes.',
    },
    {
      title: 'Gleam Standard Library on HexDocs',
      kind: 'docs',
      url: 'https://hexdocs.pm/gleam_stdlib/',
      free: true,
      note: 'Searchable API documentation for gleam/list, gleam/dict, gleam/result, and gleam/dynamic/decode.',
    },
    {
      title: 'Exercism Gleam track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/gleam',
      free: true,
      note: 'Structured Gleam exercises covering custom types, pipelines, BitArrays, and recursion.',
    },
  ],
}
