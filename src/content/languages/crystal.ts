import type { Language } from '../schema'

export const language: Language = {
  id: 'crystal',
  name: 'Crystal',
  family: 'systems',
  year: 2014,
  creators: 'Ary Borenszweig, Juan Wajnerman, Brian Cardiff, and the Crystal community',
  paradigms: ['object-oriented', 'concurrent (CSP fibers)', 'generic', 'metaprogramming (macros)'],
  typing: 'static, strong, globally inferred, union-typed, nil-safe',
  usedFor: [
    'high-throughput native web APIs and microservices (Kemal, Lucky, Amber, Athena)',
    'fast standalone developer CLIs with Ruby-like readability and C-like speed',
    'network proxies, stream processors, and systems utilities',
    'wrapping C libraries cleanly without writing glue extensions',
  ],
  tagline: 'Enjoy Ruby-clean syntax with compile-time nil safety, union types, lightweight CSP fibers, and native LLVM performance.',
  hello: {
    lang: 'crystal',
    code: 'puts "Hello from Crystal"',
  },
  visual: 'type-checker',
  related: ['ruby', 'rust', 'go', 'nim', 'elixir'],
  stages: [
    {
      level: 'foundation',
      title: 'LLVM compilation, union types, compile-time nil safety, and blocks',
      goal: 'Compile native Crystal programs using explicit integer widths, nil-safe unions, tuples, blocks, and Enumerable pipelines.',
      lessons: [
        {
          id: 'crystal-cli-and-type-inference',
          title: 'Crystal toolchain, global type inference, and typeof()',
          summary:
            'Crystal looks strikingly like Ruby, but compiles ahead-of-time via LLVM into fast native machine code (`crystal run`, `crystal build --release`, `crystal tool format`, `crystal spec`). Instead of requiring verbose type annotations on every local variable, Crystal infers types globally across your program—and `typeof(expr)` prints the exact compile-time type of any expression without executing side effects. Always check `crystal build --release` when benchmarking, because default dev builds skip LLVM optimizations for fast iteration.',
          topics: ['crystal run / build --release / spec / tool format', 'global type inference and typeof(expr)', 'String interpolation ("#{val}") and immutable UTF-8 Strings', 'Char (\'a\') vs String ("a") distinction', 'Symbol (:ok) compile-time interned constants'],
          snippet: {
            lang: 'crystal',
            code: 'name = "Crystal"\nport = 8080\nputs "#{name} listening on :#{port} (#{typeof(port)})"\n# => Crystal listening on :8080 (Int32)',
            caption: 'Unlike Ruby, single quotes (\'a\') denote a single Unicode Char, while double quotes ("a") denote a String.',
          },
          practice:
            'Initialize a project with crystal init app trace_cli, run crystal tool format, inspect typeof(...) on five expressions, and compare runtime of crystal run vs crystal build --release.',
        },
        {
          id: 'numeric-widths-and-overflow-safety',
          title: 'Integer widths, checked overflow, floats, and BigDecimal',
          summary:
            'Every integer in Crystal has an explicit fixed bit width (`Int8`..`Int128`, `UInt8`..`UInt64`, defaulting to `Int32`; add suffixes like `1_000_000_i64` or `255_u8` for other widths). By default, integer arithmetic checks for overflow at runtime and raises `OverflowError` instead of silently wrapping around like C! Use explicit wrapping operators (`&+`, `&-`, `&*`) only when wrap-around bit math is intentional, and import `big` (`BigInt`/`BigDecimal`) for arbitrary-precision or financial math.',
          topics: ['Int32 default vs explicit suffixes (_i64, _u8, _f64)', 'default checked overflow (OverflowError) vs wrapping (&+, &*)', 'integer division (//) vs floating-point division (/)', 'BigInt and BigDecimal (require "big")', 'explicit conversions (.to_i64, .to_f64)'],
          snippet: {
            lang: 'crystal',
            code: 'blocks = 500_000_i64\nblock_size = 4096_i64\ntotal = blocks * block_size # checked Int64 multiplication\nwrapped = 250_u8 &+ 10_u8   # explicit wrap-around => 4_u8\nputs "#{total} bytes, wrapped=#{wrapped}"',
            caption: 'Distinct // (floor integer division) and / (float division) plus checked overflow catch silent math bugs.',
          },
          practice:
            'Write a tick-duration calculator using Int64 suffixes, test both OverflowError on Int8::MAX + 1 and explicit &+ wrapping, and compute exact currency sums with BigDecimal.',
        },
        {
          id: 'nil-safety-and-union-narrowing',
          title: 'Union types, compile-time Nil safety, and narrowing rules',
          summary:
            'Crystal eliminates Ruby\'s infamous `NoMethodError for nil:NilClass` at compile time: fallible methods ending in `?` (like `"42".to_i?`, `arr[0]?`, `hash["k"]?`) return a union type such as `Int32 | Nil` (`Int32?`), and calling `+` on an `Int32?` refuses to compile until you prove it is not `nil`! Use `if x`, `x.try(&.upcase)`, `x || default`, or `not_nil!` (only when guaranteed). Watch one crucial rule: Crystal narrows **local variables** inside `if x`, NOT instance variables (`@x`), because another fiber could mutate `@x`—bind `if x = @x` to narrow cleanly!',
          topics: ['union types (Int32 | String | Nil) and T? shorthand', 'non-raising ? methods (to_i?, [], fetch)', 'flow-sensitive narrowing with if x, is_a?, and case', 'why @ivar does not narrow directly (bind if x = @x)', 'try(&.method) and || fallback idioms'],
          snippet: {
            lang: 'crystal',
            code: 'def parse_port(raw : String?) : Int32\n  if raw && (n = raw.to_i?) && (1..65535).includes?(n)\n    n\n  else\n    8080\n  end\nend',
            caption: 'Assigning n = raw.to_i? inside if narrows n cleanly from Int32? to Int32 with zero runtime overhead.',
          },
          practice:
            'Write a config parser reading environment variables (ENV["PORT"]?) and narrowing @port safely via local assignment, verifying that calling .abs on an un-narrowed Int32? fails compilation.',
        },
        {
          id: 'arrays-hashes-tuples-and-named-tuples',
          title: 'Arrays, Hashes, stack Tuples, and NamedTuples',
          summary:
            'Crystal distinguishes heap-allocated dynamic collections (`Array(T)`, `Hash(K, V)`, `Set(T)`—empty literals must declare their element types like `[] of String` or `{} of String => Int32`) from stack-allocated, fixed-layout value tuples (`{1, "ok"}` of type `Tuple(Int32, String)` and `{host: "local", port: 80}` of type `NamedTuple(host: String, port: Int32)`). Because tuple shapes and types are known statically at compile time, returning `{ok, value}` allocates ZERO heap memory!',
          topics: ['typed Array(T), Hash(K, V), Set(T) and empty-literal syntax', 'non-raising lookup (hash[k]?, array[i]?) vs raising []', 'stack-allocated Tuple and NamedTuple zero-allocation returns', 'Hash.new(0) default values and merge/transform_values', 'Range (1..5 inclusive, 1...5 exclusive)'],
          snippet: {
            lang: 'crystal',
            code: 'counts = Hash(String, Int32).new(0)\n["ada", "nim", "ada"].each { |w| counts[w] += 1 }\n\ndef divmod_pair(a : Int32, b : Int32)\n  {quot: a // b, rem: a % b} # stack NamedTuple, zero heap allocation\nend',
            caption: 'NamedTuples provide lightweight, named multi-value returns with zero GC pressure.',
          },
          practice:
            'Build a word-frequency counter with Hash(String, Int32).new(0) returning a NamedTuple summary ({total:, unique:, top:}), testing empty inputs and missing keys with []?.',
        },
        {
          id: 'blocks-enumerable-and-lazy-iterators',
          title: 'Zero-overhead inlined blocks, Enumerable, and lazy Iterators',
          summary:
            'Ruby developers love blocks (`items.select(&.odd?).map { |n| n * n }`), and in Crystal **yielded blocks are completely inlined at compile time**—meaning `arr.each { ... }` compiles to the exact same tight LLVM loop as a C `for` loop with zero closure allocation! Chain `Enumerable` helpers (`map`, `select`, `reject`, `compact_map`, `group_by`, `tally`, `reduce`), and switch to `.each.select { ... }.map { ... }` (lazy `Iterator`) when transforming massive streams without allocating intermediate arrays.',
          topics: ['zero-overhead compile-time block inlining (yield)', 'short block syntax (&.strip, &.upcase)', 'Enumerable pipelines (compact_map, group_by, tally, partition)', 'lazy Iterator chains (.each.select.map.first(5))', 'captured Proc blocks (&block : T -> U) vs inlined yield'],
          snippet: {
            lang: 'crystal',
            code: 'lines = [" 10 ", "bad", " 25 ", " 30 "]\nnums = lines.compact_map(&.strip.to_i?)\nputs nums.sum # => 65 (compact_map filters out nil automatically!)',
            caption: 'compact_map pairs naturally with ? methods, dropping nils and narrowing the resulting Array(Int32).',
          },
          practice:
            'Process a 1-million-element Range lazily via (1..1_000_000).each.select(&.odd?).map { |n| n * n }.first(10).to_a and compare memory usage against eager Array chaining.',
        },
        {
          id: 'control-flow-case-and-exceptions',
          title: 'Exhaustive case matching, method overloading, and exceptions',
          summary:
            'Crystal\'s `case` statement matches values, ranges (`200..299`), regexes (`/^ERR/`), types (`when String`), and tuples (`case {a, b}`), and checks exhaustiveness automatically over enums and union types! Crystal also supports **method overloading** by parameter count and type (`def format(x : Int32)` vs `def format(x : String)`), compiling static multi-dispatch cleanly. Use `?` / union returns for expected parse/lookup misses and reserve `raise` / `begin ... rescue ... ensure` for exceptional failures.',
          topics: ['case matching values, ranges, types, regex, and tuples', 'exhaustive case on Enums (case ... in ...)', 'static method overloading by arity and type', 'begin / rescue / ensure exception handling', 'choosing T? union returns vs raising exceptions'],
          snippet: {
            lang: 'crystal',
            code: 'enum Status; Ok; Retry; Fail; end\n\ndef label(s : Status) : String\n  case s\n  in .ok?    then "ready"\n  in .retry? then "backoff"\n  in .fail?  then "halted"\n  end\nend',
            caption: 'Using case ... in ... (instead of when) instructs Crystal to fail compilation if an enum member is missed.',
          },
          practice:
            'Model a 4-member PacketStatus enum with case ... in ... exhaustive dispatch, add overloaded describe(x : Int32) and describe(x : String) methods, and test begin/rescue/ensure cleanup.',
        },
      ],
      checkpoint:
        'Build a Crystal CLI compiled with --release that reads a text fixture, parses optional numbers safely with compact_map(&.to_i?), classifies entries via exhaustive enum case ... in ..., and outputs a NamedTuple summary.',
    },
    {
      level: 'core',
      title: 'Classes vs structs, modules, generics, IO streaming, JSON, and specs',
      goal: 'Architect idiomatic Crystal libraries choosing struct vs class deliberately, writing generic types and modules, streaming IO without excess allocations, and testing with spec.',
      lessons: [
        {
          id: 'classes-structs-and-value-semantics',
          title: 'Classes vs structs, initialize(@x), and getter/property macros',
          summary:
            'Choosing `struct` vs `class` is a key Crystal design decision: a `class` is a heap-allocated reference type (supports inheritance and shared identity), whereas a `struct` is a stack-allocated, passed-by-value type with zero GC allocation overhead—ideal for immutable value records (`Point`, `Money`, `Token`, `Event`). Use shorthand constructor ivar assignment (`def initialize(@name : String, @zone : Int32); end`) and built-in `getter`, `setter`, `property`, and `record` macros to eliminate boilerplate cleanly.',
          topics: ['struct (stack value type) vs class (heap reference type)', 'shorthand initialize(@field : Type) syntax', 'getter, getter?, setter, property, and record macros', 'def_equals_and_hash structural equality', 'why mutating a copied struct does not mutate the original'],
          snippet: {
            lang: 'crystal',
            code: 'record Station, name : String, zone : Int32 do\n  def label\n    "#{name} (Z#{zone})"\n  end\nend\n\ns = Station.new("West", 2)\nputs s.label',
            caption: 'The record macro defines a stack-allocated immutable struct with initialize, getters, ==, and hash in one line.',
          },
          practice:
            'Define an immutable record Token and a mutable class Catalog, demonstrating value-copy semantics on a struct vs reference sharing on a class inside a spec file.',
        },
        {
          id: 'modules-mixins-and-abstract-types',
          title: 'Modules, include/extend mixins, and abstract classes',
          summary:
            'Crystal uses `module`s both as namespaces (`module MyApp::Parser`) and as mixins (`include Enumerable(T)` or `include Comparable(T)`—implement one `#each` or `#<=>` method and inherit dozens of standard methods automatically!). Use `abstract class` and `abstract def` to declare polymorphic interfaces checked at compile time without needing separate interface keywords, and understand that Crystal\'s compiler devirtualizes calls whenever only one concrete subtype is reachable.',
          topics: ['module namespaces and include / extend mixins', 'implementing Enumerable(T) and Comparable(T)', 'abstract class / abstract struct / abstract def contracts', 'virtual dispatch across union types and class hierarchies', 'private and protected visibility rules'],
          snippet: {
            lang: 'crystal',
            code: 'struct Reading\n  include Comparable(Reading)\n  getter value : Float64\n  def initialize(@value); end\n  def <=>(other : Reading); value <=> other.value; end\nend\n# Automatically gains <, <=, >, >=, ==, clamp, and Array#sort!',
            caption: 'Including Comparable(T) and defining <=> unlocks all comparison operators and sorting automatically.',
          },
          practice:
            'Implement a custom BoundedQueue(T) including Enumerable(T) (defining #each) and a Version struct including Comparable(Version), verifying sorting and Enumerable chains in spec.',
        },
        {
          id: 'generics-and-type-restrictions',
          title: 'Generic classes/structs, free variables (forall T), and type aliases',
          summary:
            'Write reusable data structures with generic type parameters (`class RingBuffer(T)`), and restrict generic methods cleanly using free variables (`def first_pair(xs : Indexable(T)) : Tuple(T, T) forall T`) so Crystal captures the element type `T` at the call site cleanly. Use `alias` for readable recursive data types (`alias JsonVal = Nil | Bool | Int64 | Float64 | String | Array(JsonVal) | Hash(String, JsonVal)`).',
          topics: ['generic classes/structs (class Cache(K, V))', 'method type restrictions and forall T free variables', 'Indexable(T) and Enumerable(T) abstract parameter types', 'recursive type aliases (alias JsonVal = ...)', 'how Crystal monomorphizes generic instantiations'],
          snippet: {
            lang: 'crystal',
            code: 'class Boxed(T)\n  getter value : T\n  def initialize(@value : T); end\n  def map(& : T -> U) : Boxed(U) forall U\n    Boxed(U).new(yield @value)\n  end\nend\nputs Boxed.new(21).map { |n| n * 2 }.value # => 42',
            caption: 'forall U infers the block\'s output type automatically while keeping the return type statically checked.',
          },
          practice:
            'Implement a generic Result(T, E) struct (or generic LRUCache(K, V)) with map and unwrap_or methods using forall U, verifying type safety across multiple instantiations.',
        },
        {
          id: 'io-streaming-and-zero-alloc-serialization',
          title: 'Crystal\'s IO abstraction, String.build, and zero-alloc to_s(io)',
          summary:
            'Crystal\'s `IO` hierarchy (`File`, `IO::Memory`, `TCPSocket`, `Compress::Gzip::Writer`, `STDOUT`) is one of the cleanest in any language: instead of building temporary intermediate strings with `+` inside loops, ALWAYS implement `def to_s(io : IO) : Nil` (which `io << obj` calls directly!) and assemble strings via `String.build { |io| ... }`. Streaming through fixed `Bytes` (`Slice(UInt8)`) buffers lets Crystal hash or transform multi-gigabyte files in kilobytes of RAM.',
          topics: ['IO base class (File, IO::Memory, STDOUT, TCPSocket)', 'overriding to_s(io : IO) instead of allocating Strings', 'String.build { |io| ... } single-buffer string assembly', 'File.open block form guaranteeing deterministic close', 'streaming fixed Bytes (Slice(UInt8)) chunks with read/write'],
          snippet: {
            lang: 'crystal',
            code: 'def copy_upper(src : IO, dst : IO)\n  buf = Bytes.new(4096)\n  while (n = src.read(buf)) > 0\n    dst.write(buf[0, n])\n  end\nend',
            caption: 'Reusing one 4 KB Bytes slice streams arbitrarily large files or sockets with O(1) memory.',
          },
          practice:
            'Write a streaming SHA-256 or line-counting file tool using File.open and fixed 8 KB Bytes buffers, plus a custom to_s(io : IO) formatter tested via IO::Memory.',
        },
        {
          id: 'json-yaml-serializable-and-annotations',
          title: 'JSON::Serializable, YAML::Serializable, and @[JSON::Field]',
          summary:
            'Crystal\'s standard library ships macro-powered compile-time serialization (`include JSON::Serializable` and `include YAML::Serializable`) with zero runtime reflection! Declare typed properties (marking optional fields `String? = nil`), customize wire names or custom converters with `@[JSON::Field(key: "created_at", emit_null: false)]`, and call `Route.from_json(io)` / `route.to_json(io)` directly on streams for blazing-fast, type-safe API payloads.',
          topics: ['include JSON::Serializable and YAML::Serializable', 'from_json / to_json directly over IO streams', '@[JSON::Field(key:, ignore:, emit_null:, converter:)]', 'handling optional/nullable fields and strict mode (JSON::Serializable::Strict)', 'JSON::PullParser for ultra-low-memory streaming parsing'],
          snippet: {
            lang: 'crystal',
            code: 'require "json"\n\nstruct Route\n  include JSON::Serializable\n  getter id : Int32\n  @[JSON::Field(key: "station_name")]\n  getter name : String\n  getter note : String? = nil\nend\nr = Route.from_json(%({"id":7,"station_name":"West"}))',
            caption: 'JSON::Serializable generates specialized streaming pull-parser code at compile time.',
          },
          practice:
            'Model a nested API response using JSON::Serializable and @[JSON::Field], handle missing optional fields vs invalid types (rescuing JSON::SerializableError), and round-trip via IO::Memory.',
        },
        {
          id: 'spec-testing-and-shards-packaging',
          title: 'BDD testing with spec and dependency management with Shards',
          summary:
            'Crystal includes an RSpec-inspired testing library (`require "spec"`, `describe`, `it`, `should eq(...)`, `expect_raises(...)`) and the **Shards** dependency manager (`shard.yml` + pinned `shard.lock`, `shards install`, `shards build --release`). Structure packages cleanly with `crystal init lib`, place specs under `spec/`, test error and `nil` branches explicitly, and use `crystal tool format --check` in CI.',
          topics: ['require "spec" (describe, context, it, should, expect_raises)', 'crystal spec filtering by file/line and --order=random', 'shard.yml targets, dependencies, and shard.lock pinning', 'crystal init lib / app standard directory layout', 'OptionParser (require "option_parser") for clean CLIs'],
          snippet: {
            lang: 'crystal',
            code: 'require "spec"\n\ndescribe "parsing" do\n  it "returns nil on non-numeric text" do\n    "west".to_i?.should be_nil\n  end\n  it "raises on strict conversion" do\n    expect_raises(ArgumentError) { "west".to_i }\n  end\nend',
            caption: 'crystal spec runs fast compiled native test binaries with clean BDD failure diffs.',
          },
          practice:
            'Create a shard library with crystal init lib, wire up OptionParser for a CLI binary target in shard.yml, and write a spec suite covering happy paths, nil returns, and expect_raises cases.',
        },
      ],
      checkpoint:
        'Build a Shards-packaged Crystal library and CLI with immutable record structs, generic types, IO/Bytes streaming, JSON::Serializable codecs, OptionParser flags, and a full crystal spec suite.',
    },
    {
      level: 'advanced',
      title: 'CSP fibers & channels, HTTP servers, compile-time macros, and C FFI',
      goal: 'Build concurrent Fiber/Channel pipelines and HTTP services, write and expand compile-time AST macros, and wrap native C libraries safely.',
      lessons: [
        {
          id: 'fibers-channels-and-select',
          title: 'CSP concurrency: spawn, Fibers, Channels, and select',
          summary:
            'Crystal implements Go-inspired Communicating Sequential Processes (CSP): `spawn` creates a lightweight green **Fiber** (~4 KB stack, multiplexed over an event-driven non-blocking I/O loop using `epoll`/`kqueue`), and typed `Channel(T)` passes ownership cleanly between fibers with zero manual locks. Use bounded channels (`Channel(Job).new(32)`) for backpressure, `channel.close` + `channel.receive?` to signal clean stream completion, and `select ... when msg = ch.receive ... when timeout(2.seconds)` to race channels against deadlines.',
          topics: ['spawn lightweight Fibers and Fiber.yield', 'unbuffered vs buffered Channel(T) backpressure', 'channel.close and non-raising receive? shutdown protocol', 'select across multiple channels and timeout(duration)', 'why fibers avoid data races via message passing'],
          snippet: {
            lang: 'crystal',
            code: 'ch = Channel(Int32).new(4)\nspawn do\n  (1..4).each { |i| ch.send(i * 10) }\n  ch.close\nend\nwhile (v = ch.receive?)\n  puts v\nend',
            caption: 'Closing a channel and looping on receive? drains every buffered item cleanly before exiting.',
          },
          practice:
            'Build a bounded fan-out/fan-in worker pool using spawn, a buffered jobs Channel(T), a results Channel(U), and select with timeout cancellation, verifying clean shutdown with zero hung fibers.',
        },
        {
          id: 'http-server-client-and-sockets',
          title: 'Built-in HTTP::Server, HTTP::Client, WebSockets, and TCP',
          summary:
            'Crystal\'s standard library includes a production-grade concurrent `HTTP::Server` (each connection handled in its own Fiber automatically!), middleware handlers (`HTTP::Handler` chains for logging, compression, routing), `HTTP::Client` with connection pooling and timeouts, `HTTP::WebSocket`, and `TCPServer`/`TCPSocket`. Always configure `read_timeout` and `connect_timeout` on `HTTP::Client` and bind `Signal::INT.trap` / `Signal::TERM.trap` to call `server.close` cleanly on shutdown.',
          topics: ['HTTP::Server concurrent fiber-per-connection architecture', 'composable HTTP::Handler middleware chains', 'HTTP::Client timeouts and persistent connections', 'HTTP::WebSocket and raw TCPServer / TCPSocket', 'Signal::INT / TERM traps for graceful server shutdown'],
          snippet: {
            lang: 'crystal',
            code: 'require "http/server"\n\nserver = HTTP::Server.new do |ctx|\n  ctx.response.content_type = "application/json"\n  ctx.response.print %({"status":"ok"})\nend\naddr = server.bind_tcp("127.0.0.1", 8080)\nputs "Listening on http://#{addr}"',
            caption: 'HTTP::Server writes directly into the response IO stream without building giant intermediate Strings.',
          },
          practice:
            'Build a multi-endpoint JSON HTTP::Server with custom request-logging HTTP::Handler middleware, JSON::Serializable request/response bodies, and an automated spec suite hitting an ephemeral port (bind_unused_port).',
        },
        {
          id: 'compile-time-macros-and-tool-expand',
          title: 'Compile-time AST macros, annotations, and crystal tool expand',
          summary:
            'Crystal replaces Ruby\'s slow runtime `define_method` / `method_missing` metaprogramming with compile-time **macros** (`macro ... end`, `{{ expression }}`, `{% for ivar in @type.instance_vars %}`) that run during compilation and emit normal statically type-checked Crystal code—giving you zero runtime reflection overhead! Combine macros with custom **Annotations** (`annotation Route; end`, `@[Route(path: "/health")]`) to build frameworks like Lucky, Kemal, and Athena, and ALWAYS debug expansions with `crystal tool expand`.',
          topics: ['macro definitions, {{ interpolation }}, and {% control %}', 'compile-time type hooks (@type.instance_vars, @type.methods)', 'custom Annotations (@[MyAttr(...)]) inspected in macros', 'special hooks (inherited, included, method_missing)', 'inspecting generated source via crystal tool expand'],
          snippet: {
            lang: 'crystal',
            code: 'macro define_counter(name)\n  @{{name.id}} : Int64 = 0_i64\n  def inc_{{name.id}}; @{{name.id}} += 1; end\n  def {{name.id}}; @{{name.id}}; end\nend\n\nclass Metrics\n  define_counter hits\nend',
            caption: 'Macros expand straight into typed Crystal source verifiable with crystal tool expand.',
          },
          practice:
            'Write a compile-time macro inspecting @type.instance_vars and custom @[Validate(min: 0)] annotations to generate a zero-reflection #validate! method, inspecting its exact output via crystal tool expand.',
        },
        {
          id: 'c-bindings-lib-fun-and-pointers',
          title: 'Native C FFI: lib, fun, @[Link], Pointer(T), and Slice',
          summary:
            'Calling any C library in Crystal requires zero C wrapper files: declare `@[Link("z")] lib LibZ` with `fun` signatures using `LibC::Int`, `LibC::SizeT`, `Pointer(UInt8)`, and C `struct`/`union` layouts, and Crystal links and calls the C symbol directly via LLVM! Always convert `String` via `.to_unsafe` (guaranteed NUL-terminated!) when passing `UInt8*`, wrap raw C pointers inside a safe Crystal class implementing `finalize` (or deterministic `close` + block pattern!), and guard against C buffers escaping GC tracking.',
          topics: ['@[Link("lib")] lib ... fun ... C ABI declarations', 'LibC standard C types and C struct / union layouts', 'Pointer(T) vs bounds-checked Slice(T) / Bytes', 'String#to_unsafe NUL-terminated C interop', 'wrapping opaque C pointers safely with close and finalize'],
          snippet: {
            lang: 'crystal',
            code: '@[Link("m")]\nlib LibMath\n  fun hypot(x : LibC::Double, y : LibC::Double) : LibC::Double\nend\n\nputs LibMath.hypot(3.0, 4.0) # => 5.0',
            caption: 'Crystal calls C symbols straight through LLVM with zero FFI bridge boilerplate.',
          },
          practice:
            'Write a safe Crystal wrapper around a C library function (e.g., libc strftime/realpath or zlib compressBound/compress) converting raw Pointer(UInt8) into safe Slice(UInt8) and testing error codes.',
        },
        {
          id: 'database-sql-and-connection-pooling',
          title: 'Crystal DB abstraction, connection pooling, and parameterized SQL',
          summary:
            'The official `crystal-db` shard (`db` + `sqlite3` / `pg` / `mysql`) provides a unified, fiber-safe connection pool and parameterized query API across databases (`DB.open`, `db.query_all`, `db.exec`, `DB::Serializable`). Never interpolate variables into SQL strings—always use positional placeholders (`?` or `$1`)—and always close `ResultSet`s via block forms so connections return promptly to the pool without starving waiting fibers.',
          topics: ['DB.open built-in fiber-safe connection pooling', 'parameterized queries (exec, query_one?, query_all)', 'include DB::Serializable typed row mapping', 'transactions (db.transaction { |tx| ... })', 'preventing connection-pool exhaustion via block scopes'],
          practice:
            'Build a SQLite-backed repository using crystal-db (or an IO-backed transactional store) with parameterized queries, DB::Serializable row mapping, and transactional rollback tests.',
        },
        {
          id: 'error-boundaries-and-streaming-parsers',
          title: 'Defensive parsing: JSON::PullParser, CSV, and Regex safety',
          summary:
            'When ingesting gigabyte JSON or CSV feeds, loading an entire `JSON::Any` DOM into RAM triggers massive GC pressure. Use `JSON::PullParser` to stream objects token-by-token in O(1) memory, `CSV.each_row(io)` for streaming tabular data, and precompile constant `Regex` patterns (`PATTERN = /^...$/`) outside loops—avoiding catastrophic backtracking on untrusted inputs.',
          topics: ['JSON::PullParser O(1)-memory streaming parsing', 'CSV.each_row streaming reader and CSV.build writer', 'constant Regex patterns and MatchData narrowing', 'designing typed error hierarchies vs union results', 'validating untrusted payloads at IO boundaries'],
          practice:
            'Stream-parse a 100,000-row JSON array using JSON::PullParser to aggregate totals without allocating a full Array, comparing peak memory against JSON.parse.',
        },
      ],
      checkpoint:
        'Build a concurrent Crystal HTTP/TCP service combining bounded Fiber/Channel worker pipelines, HTTP::Handler middleware, JSON::Serializable + PullParser streaming, a compile-time validation macro, and a C FFI binding.',
    },
    {
      level: 'expert',
      title: 'LLVM codegen, Boehm GC profiling, multithreading, and production shipping',
      goal: 'Eliminate GC allocation bottlenecks, inspect LLVM IR, understand Crystal multithreading and execution contexts, and ship static hardened release binaries.',
      lessons: [
        {
          id: 'boehm-gc-and-allocation-profiling',
          title: 'Boehm GC internals, GC.stats, Benchmark.ips, and allocation tuning',
          summary:
            'Crystal uses the conservative Boehm-Demers-Weiser mark-and-sweep garbage collector: it has fast allocation and zero write-barrier overhead, so your #1 performance lever is **allocating less on hot paths**! Replace temporary `String` concatenation with `IO` / `String.build`, convert hot small classes into stack-allocated `struct`s, reuse `Bytes` buffers and `IO::Memory#clear`, measure throughput with `Benchmark.ips`, and monitor live heap pressure via `GC.stats` (total bytes, heap size, free bytes).',
          topics: ['Boehm GC conservative mark-and-sweep behavior', 'measuring live heap and allocations with GC.stats', 'Benchmark.ips (iterations per second) microbenchmarking', 'converting hot heap classes to stack structs', 'buffer reuse (IO::Memory#clear, Slice(UInt8), Deque)'],
          snippet: {
            lang: 'crystal',
            code: 'require "benchmark"\n\nBenchmark.ips do |x|\n  x.report("String#+") { s = ""; 100.times { |i| s += i.to_s } }\n  x.report("String.build") { String.build { |io| 100.times { |i| io << i } } }\nend',
            caption: 'Benchmark.ips makes measuring GC-allocation speedups across implementations effortless.',
          },
          practice:
            'Benchmark an allocating JSON/CSV serializer against a streaming IO + stack-struct version with Benchmark.ips and GC.stats, documenting the exact reduction in allocated bytes and speedup.',
        },
        {
          id: 'llvm-codegen-release-and-compile-times',
          title: 'LLVM backend, --release, --emit llvm-ir, and managing compile times',
          summary:
            'Crystal performs whole-program type inference and monomorphization before handing LLVM IR to LLVM for aggressive inlining, SIMD vectorization, and native machine code generation (`--release` enables `-O3`, `--mcpu=native` tunes for the host CPU, and `--emit llvm-ir` or `--emit asm` lets you audit the exact instructions emitted!). Because whole-program specialization instantiates methods per union combination, avoid wide heterogeneous unions (`A | B | C | D | E | F`) across hot signatures—use an `abstract class` or `module` base type instead to keep both compile times and binary size lean.',
          topics: ['whole-program type inference and union specialization', '--release, --no-debug, --mcpu=native, and --lto=thin', 'auditing output with --emit llvm-ir and --emit asm', 'how overly wide union types slow compilation (prefer abstract bases)', 'profiling compiler phases with crystal build --stats'],
          practice:
            'Build a tight numeric kernel with crystal build --release --emit llvm-ir --stats, inspect the generated .ll IR for inlining and loop vectorization, and compare build time and binary size with --stats.',
        },
        {
          id: 'multithreading-execution-contexts-and-atomics',
          title: 'Multithreading: ExecutionContext, -Dpreview_mt, Mutex, and Atomics',
          summary:
            'By default, Crystal schedules all fibers cooperatively on one OS thread (giving simple, lock-free single-core concurrency). To harness multiple CPU cores, Crystal provides multithreaded fiber scheduling (`-Dpreview_mt` and Crystal 1.15+\'s modern `Fiber::ExecutionContext` with `Parallel` and `Isolated` worker pools), alongside `Atomic(T)` for lock-free counters, `Mutex`, and `Sync::RWLock`. Remember that under multithreading, shared mutable `Hash` or `Array` access across fibers requires a `Channel` or `Mutex`—never share unsynchronized mutable containers across parallel contexts!',
          topics: ['single-threaded cooperative fibers vs multithreaded scheduling', '-Dpreview_mt and modern Fiber::ExecutionContext', 'Atomic(T) memory operations and Mutex synchronization', 'sharing data safely via Channels instead of shared mutable Hashes', 'preventing CPU-bound loops from starving I/O fibers'],
          practice:
            'Parallelize a CPU-bound hashing or ray-tracing workload across worker fibers using Channels and Atomic(Int64) (tested under both default single-thread and -Dpreview_mt / ExecutionContext) and measure multicore scaling.',
        },
        {
          id: 'compiler-internals-macros-and-type-system',
          title: 'Advanced macros, AST nodes, and Crystal\'s self-hosted compiler',
          summary:
            'Crystal\'s compiler is written entirely in Crystal itself! Understanding its pipeline—Lexer -> Parser -> Semantic/Macro Expansion -> Global Type Inference -> Codegen (LLVM) -> Linker—makes subtle compiler errors easy to diagnose. Use `crystal tool hierarchy` to visualize class/struct layouts and byte sizes, `crystal tool implementations` to trace virtual dispatches, and `{% debug %}` inside macros to print expanded ASTs during compilation.',
          topics: ['self-hosted Crystal compiler pipeline (AST -> Semantic -> LLVM)', 'crystal tool hierarchy inspecting object/struct byte layouts', 'crystal tool expand and {% debug %} macro debugging', 'Compile-time AST node methods (ArrayLiteral, TypeNode, Def)', 'building zero-overhead DSLs without runtime reflection'],
          practice:
            'Run crystal tool hierarchy on your project to audit struct vs class field sizes and alignment padding, and shrink one oversized struct by reordering fields or choosing narrower integer widths.',
        },
        {
          id: 'profiling-native-tools-and-memory-safety',
          title: 'Native profiling (perf, flamegraphs) and auditing unsafe C/Pointer code',
          summary:
            'Because Crystal produces standard ELF/Mach-O native binaries with DWARF debug symbols, every Linux/macOS native profiler works straight out of the box: run `perf record -g` + flamegraphs on `--release` binaries (without `--no-debug` so symbols stay intact!) to see exact Crystal method stacks, and audit any `Pointer(T)` / `lib` C FFI module carefully for bounds safety, null pointers, and GC rooting (passing a Crystal pointer into C while dropping all Crystal references lets Boehm GC free it unless kept rooted!).',
          topics: ['Linux perf record -g and flamegraphs on Crystal --release binaries', 'keeping DWARF symbols vs --no-debug stripping', 'Pointer(T) and C FFI GC-rooting hazards', 'bounds-checked Slice(T) preventing raw pointer overruns', 'diagnosing fiber deadlocks and stuck channels'],
          practice:
            'Build a release binary with debug symbols preserved, capture a Linux perf stat / perf record profile under realistic load, identify the hottest Crystal function, and verify your optimization reduces CPU cycles.',
        },
        {
          id: 'static-binaries-docker-and-shard-publishing',
          title: 'Shipping static musl binaries, tiny Docker images, and Shards releases',
          summary:
            'Crystal shines in cloud and CLI distribution because `crystal build --release --static --no-debug` on Alpine Linux (musl) produces a single ~2–5 MB statically linked binary with ZERO runtime dependencies—dropping straight into a `FROM scratch` Docker container with millisecond cold starts! Publish reusable shards cleanly with semantic Git tags (`v1.0.0`), complete `crystal docs` API documentation, `crystal tool format --check`, Ameba linter checks, and multi-platform CI.',
          topics: ['static musl linking (--release --static --no-debug) on Alpine', 'distroless / FROM scratch container images (~5 MB)', 'Ameba static code linter and crystal tool format --check', 'crystal docs HTML documentation generation', 'semantic versioning tags and Shards ecosystem hygiene'],
          practice:
            'Run crystal tool format --check, crystal docs, and a clean crystal build --release build on your project, verify ldd dependencies (or static linking in Alpine), and check binary startup latency.',
        },
      ],
      checkpoint:
        'Deliver a Shards-packaged, Ameba/format-clean Crystal native service or CLI featuring bounded Fiber/Channel backpressure, streaming IO/PullParser hot paths, Benchmark.ips + GC.stats allocation audit, LLVM/hierarchy inspection, and reproducible release builds.',
    },
  ],
  projects: [
    {
      id: 'nil-safe-station-parser',
      title: 'Nil-safe station tag parser and validator CLI',
      level: 'foundation',
      pitch:
        'Ingest dirty station identifier feeds using Crystal\'s non-raising ? methods (to_i?, []?), compact_map, and exhaustive enum case ... in ... matching so nil values and malformed rows are eliminated statically without exceptions.',
      skills: ['union narrowing (T?)', 'compact_map and Enumerable', 'exhaustive enum case ... in'],
      milestones: [
        'Parse mixed valid/malformed station rows into typed record structs without not_nil! hacks',
        'Classify rejection reasons with an exhaustive enum and NamedTuple counters',
        'Verify zero runtime crashes across empty, nil, and overflow integer fixtures',
      ],
    },
    {
      id: 'checked-color-frequency-cli',
      title: 'Overflow-safe frequency counter & terminal bar-chart CLI',
      level: 'foundation',
      pitch:
        'Tally categorical datasets with Hash(String, Int64).new(0) and Enumerable#tally, sort descending with stack-allocated tuples, and render aligned Unicode terminal histograms using String.build without intermediate string concatenation.',
      skills: ['Hash(K, V) and tally', 'String.build IO formatting', 'Int64 checked arithmetic'],
      milestones: [
        'Stream stdin/files line-by-line counting normalized keys case-insensitively',
        'Render deterministic sorted histograms scaling bar widths cleanly to terminal width',
        'Test empty inputs, single-item inputs, and Unicode labels in crystal spec',
      ],
    },
    {
      id: 'streaming-json-route-validator',
      title: 'JSON::Serializable & PullParser route catalog validator',
      level: 'core',
      pitch:
        'Build a dual-mode JSON validator using JSON::Serializable with @[JSON::Field] annotations for structured config files and JSON::PullParser for O(1)-memory streaming verification of massive newline/array feeds.',
      skills: ['JSON::Serializable and annotations', 'JSON::PullParser streaming', 'crystal spec testing'],
      milestones: [
        'Model nullable optional fields vs strict required fields with clear error reporting',
        'Stream-aggregate 100,000+ JSON records via JSON::PullParser in flat memory',
        'Verify round-trip serialization and malformed JSON error cases in spec',
      ],
    },
    {
      id: 'generic-lru-cache-shard',
      title: 'Generic LRU cache shard with Comparable & Enumerable mixins',
      level: 'core',
      pitch:
        'Implement a reusable, O(1) generic LRUCache(K, V) shard backed by a Hash and doubly linked nodes, including Enumerable({K, V}), non-raising get?(k) -> V?, and capacity eviction stats. Document and package cleanly with shard.yml and crystal docs.',
      skills: ['generic classes (K, V) and forall', 'Enumerable mixin', 'Shards layout and crystal spec'],
      milestones: [
        'Support O(1) get?, put, delete, and automatic least-recently-used eviction',
        'Provide both get?(k) : V? and fetch(k) { ... } ergonomic nil-safe lookup APIs',
        'Pass randomized crystal spec --order=random property checks and crystal tool format --check',
      ],
    },
    {
      id: 'fiber-pipeline-checksum-indexer',
      title: 'Concurrent Fiber/Channel streaming file checksum indexer',
      level: 'core',
      pitch:
        'Walk directory trees and hash files concurrently across a bounded pool of Crystal Fibers reading fixed 64 KB Bytes slices (never loading full files into RAM), aggregating digests through a typed Channel into a sorted JSON manifest.',
      skills: ['spawn Fibers and bounded Channels', 'Bytes (Slice(UInt8)) IO streaming', 'channel.close / receive? shutdown'],
      milestones: [
        'Bound worker concurrency and channel capacity to cap peak RAM and open file descriptors',
        'Handle unreadable files and symlinks as typed error variants over the results channel',
        'Verify deterministic sorted manifest output regardless of fiber completion order',
      ],
    },
    {
      id: 'http-rate-limited-kv-service',
      title: 'Concurrent HTTP::Server REST key-value & webhook relay',
      level: 'advanced',
      pitch:
        'Build a fast native JSON HTTP microservice using Crystal\'s stdlib HTTP::Server, composable HTTP::Handler middleware (logging, bearer auth, token-bucket rate limiting), JSON::Serializable payloads, and graceful SIGINT/SIGTERM shutdown.',
      skills: ['HTTP::Server and HTTP::Handler', 'Fiber/Channel async webhook queue', 'Signal graceful shutdown'],
      milestones: [
        'Compose auth, structured JSON logging, and rate-limiting middleware handlers cleanly',
        'Offload outbound webhook retries to a bounded background Fiber queue with select timeouts',
        'Test every endpoint against an ephemeral port (bind_unused_port) using HTTP::Client in spec',
      ],
    },
    {
      id: 'annotation-validation-macro-shard',
      title: 'Compile-time @[Validate] AST macro & CLI schema generator',
      level: 'advanced',
      pitch:
        'Author a zero-reflection validation library using Crystal macros and custom @[Validate(min:, max:, pattern:)] annotations that inspects @type.instance_vars at compile time to generate fast #valid? and #errors methods. Audit every expansion with crystal tool expand.',
      skills: ['compile-time AST macros', 'custom Annotations and @type reflection', 'crystal tool expand verification'],
      milestones: [
        'Inspect instance variables and annotation arguments at compile time to emit typed checks',
        'Emit clear compile-time errors (raise inside macro) for invalid annotation arguments',
        'Verify zero runtime reflection overhead and clean crystal tool expand output',
      ],
    },
    {
      id: 'c-native-compression-shard',
      title: 'Safe Crystal C-FFI shard wrapping zlib / liblz4 with Slice(UInt8)',
      level: 'advanced',
      pitch:
        'Bind a native C compression or image-metadata library directly via @[Link] lib / fun declarations without writing a single line of C glue, exposing an idiomatic IO-streaming and Slice(UInt8) Crystal API with guaranteed resource cleanup.',
      skills: ['@[Link] lib / fun C FFI', 'Pointer(T) -> Slice(UInt8) safety', 'deterministic close & finalize'],
      milestones: [
        'Declare exact LibC types, C structs, and error-code translations cleanly',
        'Wrap raw C handles with block-scoped open/close plus finalize fallback',
        'Test corrupted buffers, zero-length inputs, and GC stress loops in crystal spec',
      ],
    },
    {
      id: 'bounded-backpressure-feed-broker',
      title: 'Backpressured multi-stage Fiber feed broker audited with GC.stats',
      level: 'expert',
      pitch:
        'Engineer a multi-stage streaming ingestion broker (ingest -> parse -> enrich -> sink) connected by bounded typed Channels with select timeouts, slow-consumer backpressure, and graceful drain on SIGTERM. Optimize allocations with stack structs, IO buffer reuse, Benchmark.ips, and GC.stats.',
      skills: ['bounded CSP backpressure and select', 'GC.stats and Benchmark.ips tuning', 'zero-alloc IO/struct hot paths'],
      milestones: [
        'Prove peak memory stays strictly bounded when a slow consumer stalls downstream',
        'Eliminate per-message String allocations using stack structs and reusable IO::Memory',
        'Publish Benchmark.ips throughput, GC.stats heap metrics, and shutdown drain tests',
      ],
    },
    {
      id: 'native-archive-search-engine',
      title: 'LLVM-tuned static native archive indexer & query server',
      level: 'expert',
      pitch:
        'Build a blazing-fast native search CLI and HTTP server that indexes large text/JSON archives into a compact offset-and-posting store using zero-allocation Bytes scanning, audited with crystal tool hierarchy, --emit llvm-ir, Linux perf, and static musl release builds.',
      skills: ['LLVM --release / --emit llvm-ir audit', 'crystal tool hierarchy & perf profiling', 'static musl release packaging'],
      milestones: [
        'Audit struct/class byte sizes via crystal tool hierarchy to maximize CPU cache density',
        'Stream-index gigabyte fixtures with flat GC.stats memory and sub-10ms query latency',
        'Build and benchmark a stripped static release binary with full spec, Ameba, and crystal docs checks',
      ],
      stretch: 'Parallelize index shard building across CPU cores using Crystal\'s ExecutionContext / -Dpreview_mt.',
    },
  ],
  books: [
    {
      title: 'Crystal Programming: A Practical Guide to Fast, Safe, and Concurrent Native Code',
      author: 'George Dietrich and Guilherme Bernal',
      kind: 'book',
      note: 'Modern, thorough guide covering Crystal 1.x types, structs vs classes, macros, fibers/channels, C bindings, and production tooling.',
    },
    {
      title: 'Programming Crystal: Create High-Performance, Safe, Concurrent Apps',
      author: 'Ivo Balbaert and Simon St. Laurent',
      kind: 'book',
      note: 'Accessible hands-on introduction guiding Ruby and web developers into Crystal\'s static type system, unions, and concurrency.',
    },
  ],
  resources: [
    {
      title: 'Crystal Official Language Reference & Book',
      kind: 'docs',
      url: 'https://crystal-lang.org/reference/',
      free: true,
      note: 'Comprehensive official documentation for Crystal syntax, type system, macros, concurrency, and C bindings.',
    },
    {
      title: 'Crystal Standard Library API Documentation',
      kind: 'docs',
      url: 'https://crystal-lang.org/api/',
      free: true,
      note: 'Searchable API reference covering Enumerable, IO, HTTP::Server, JSON::Serializable, Channel, and Fiber.',
    },
    {
      title: 'Shardbox (Crystal Shards Directory)',
      kind: 'tool',
      url: 'https://shardbox.org/',
      free: true,
      note: 'Curated directory of Crystal community shards, web frameworks, database drivers, and tools.',
    },
    {
      title: 'Exercism Crystal Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/crystal',
      free: true,
      note: 'Mentored spec-tested exercises building fluency with nil safety, unions, and idiomatic Crystal.',
    },
  ],
}
