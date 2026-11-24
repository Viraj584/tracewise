import type { Language } from '../schema'

export const language: Language = {
  id: 'nim',
  name: 'Nim',
  family: 'systems',
  year: 2008,
  creators: 'Andreas Rumpf and the Nim community',
  paradigms: ['imperative', 'systems', 'metaprogramming (AST macros)', 'functional', 'generic'],
  typing: 'static, strong, inferred, effect-tracked',
  usedFor: [
    'fast standalone native CLIs, parsers, and developer utilities',
    'compilers, DSLs, and compile-time code generation via AST macros',
    'networking daemons, game engines, and C/C++ library wrappers',
    'cross-compiling compact binaries to Linux, Windows, macOS, JS, and embedded targets',
  ],
  tagline: 'Pair Python-like readability with Lisp-grade AST macros, deterministic ARC/ORC memory management, and direct C/C++ speed.',
  hello: {
    lang: 'nim',
    code: 'echo "Hello from Nim"',
  },
  visual: 'compile-pipeline',
  related: ['rust', 'c', 'cpp', 'python', 'pascal'],
  stages: [
    {
      level: 'foundation',
      title: 'Nim 2.x, bindings, ranges, UFCS, and expression-oriented control flow',
      goal: 'Compile native Nim 2.x programs using const/let/var, checked subranges and bitsets, sequences, and UFCS procedures.',
      lessons: [
        {
          id: 'nim-toolchain-const-let-var',
          title: 'Nim 2.x toolchain, const vs let vs var, and style-insensitivity',
          summary:
            'Nim compiles clean indentation-based code directly through C (or C++/JS) into tiny native executables via `nim c -r app.nim` (defaulting to Nim 2.0\'s deterministic ORC memory manager). Distinguish three binding keywords: `const` evaluates at **compile time** inside Nim\'s built-in VM (so you can precompute lookup tables at build time!), `let` binds a runtime immutable value, and `var` allows mutation. Note Nim\'s unique style-insensitivity rule: after the first character, underscores and capitalization are ignored (`my_var == myVar`), letting snake_case and camelCase libraries interoperate smoothly.',
          topics: ['nim c -r / -d:release / --mm:orc workflow', 'const (compile-time VM) vs let vs var', 'style-insensitive identifier equivalence', 'fixed numeric widths (int, int64, uint8, float64)', 'no implicit lossy float/int conversions'],
          snippet: {
            lang: 'nim',
            code: 'const TableSize = 16 * 4       # evaluated at compile time\nlet width = 8                  # immutable runtime binding\nvar total = width * TableSize  # mutable runtime binding\ninc total\necho "Total: ", total',
            caption: 'const runs arbitrary Nim code at compile time, baking results directly into the native binary.',
          },
          practice:
            'Compile a program with nim c -r that computes a 256-entry lookup table in a const expression at compile time and verifies let immutability by attempting a reassignment.',
        },
        {
          id: 'ranges-enums-and-bitsets',
          title: 'Checked ranges, enums, and Pascal-style native bitsets',
          summary:
            'Inheriting the best ideas from Ada and Pascal, Nim lets you declare constrained subranges (`range[0..100]`), strict enumerations (`enum`), and compact `set[TEnum]` bitsets compiled directly into single CPU registers (`if Read in perms:`). Use `0..<n` (half-open) for zero-based loops and `0..n` (inclusive) for closed intervals. Debug and default builds automatically insert runtime range and overflow checks, catching off-by-one bugs before they corrupt memory.',
          topics: ['inclusive (0..n) vs half-open (0..<n) slices/ranges', 'range[0..100] checked scalar subtypes', 'pure enum vs regular enum and ord()', 'set[T] bitmask operations (in, +, *, -, incl, excl)', 'compile-time and runtime RangeDefect / OverflowDefect checks'],
          snippet: {
            lang: 'nim',
            code: 'type\n  Perm = enum pRead, pWrite, pExec\n  Percent = range[0..100]\nvar\n  perms: set[Perm] = {pRead, pWrite}\n  load: Percent = 80\nif pWrite in perms: echo "Writable at ", load, "%"',
            caption: 'Native set[Perm] compiles down to fast bitwise instructions with full compile-time type safety.',
          },
          practice:
            'Model file permissions with set[Perm] and sensor readings with range[-40..125], verifying that assigning 150 triggers a RangeDefect in debug builds.',
        },
        {
          id: 'arrays-seqs-and-strings',
          title: 'Fixed arrays, dynamic seq[T], mutable strings, and strformat',
          summary:
            'Nim clearly separates fixed-length stack arrays (`array[4, int]` or `array[Perm, int]` indexed by an enum!) from heap-allocated growable sequences (`seq[int]`, constructed with `@[1, 2, 3]` or `newSeqOfCap[int](64)`). Unlike Python or Java, Nim `string` is a mutable UTF-8 byte sequence (`s.add("!")`) with O(1) length, and `std/strformat` provides compile-time checked string interpolation (`fmt"{name}: {val:.2f}"`) with zero runtime format-string parsing overhead.',
          topics: ['array[N, T] and enum-indexed arrays', 'seq[T] (@[...], newSeqOfCap, add, len)', 'mutable string vs std/unicode runes', 'std/strformat compile-time fmt"..." interpolation', 'backwards indexing with ^1 (s[^1]) and slicing (s[1..^2])'],
          snippet: {
            lang: 'nim',
            code: 'import std/strformat\nvar bins = @[2, 4, 8]\nbins.add 16\necho fmt"count={bins.len}, last={bins[^1]}, slice={bins[1..^2]}"',
            caption: '^1 indexes the final element cleanly without verbose bins[bins.len - 1] arithmetic.',
          },
          practice:
            'Build an enum-indexed counter array alongside a dynamic seq[string], slicing elements with ^1 and formatting aligned output via std/strformat fmt"...".',
        },
        {
          id: 'expressions-control-flow-and-discard',
          title: 'Expression-oriented if/case, exhaustive matching, and discard',
          summary:
            'In Nim, `if`, `case`, and `block` are expressions returning values cleanly, and `case` over enums, integers, or strings checks exhaustiveness (requiring an `else:` branch only when values remain uncovered). Nim forbids silently ignoring non-void return values—if you deliberately drop a return value, you MUST write `discard parseHeader(buf)`, catching ignored error codes and unused computations immediately at compile time.',
          topics: ['expression-oriented if/elif/else and case', 'exhaustive case over enums, ranges (1..5), and strings', 'named block exits (break outer)', 'mandatory discard for unused return values', 'for loops with items, pairs, and countdown'],
          snippet: {
            lang: 'nim',
            code: 'let code = 404\nlet label = case code\n  of 200..299: "ok"\n  of 400..499: "client-error"\n  of 500..599: "server-error"\n  else: "other"\necho label',
            caption: 'case expressions support ranges cleanly and require all branches to agree on the resulting type.',
          },
          practice:
            'Write a labeled nested grid search using block outer: / break outer and an HTTP status classifier using case expressions over ranges.',
        },
        {
          id: 'procs-funcs-result-and-ufcs',
          title: 'Procs, pure funcs, implicit result, and Uniform Function Call Syntax',
          summary:
            'Every Nim routine returning a value gets an implicit zero-initialized `result` variable (so you don\'t even need `return` at the end!). Prefer `func` over `proc` whenever a routine has no side effects—the compiler enforces purity automatically (`{.noSideEffect.}`). Nim\'s signature **Uniform Function Call Syntax (UFCS)** lets ANY procedure `f(a, b)` be called in method-chaining style as `a.f(b)`—meaning you can chain standard library functions (`text.strip().toLowerAscii().split(\',\')`) without bloated classes or monkey-patching!',
          topics: ['proc vs side-effect-free func', 'implicit result variable and early return', 'var mutable parameters vs read-only default', 'Uniform Function Call Syntax (a.f(b) == f(a, b))', 'named arguments and default parameter values'],
          snippet: {
            lang: 'nim',
            code: 'import std/strutils\n\nfunc clampPos(x, hi: int): int =\n  if x < 0: 0 elif x > hi: hi else: x\n\necho "  42  ".strip().parseInt().clampPos(30) # => 30',
            caption: 'UFCS turns ordinary standalone funcs into fluent, zero-boilerplate data pipelines.',
          },
          practice:
            'Write three pure funcs (normalize, clamp, bucket) and chain them via UFCS over text inputs, verifying that adding an echo inside a func triggers a compiler side-effect error.',
        },
        {
          id: 'modules-exports-and-std-essentials',
          title: 'Modules, export asterisks (*), and std/ library conventions',
          summary:
            'Every `.nim` file is a module: symbols are private by default and exported strictly by appending an asterisk (`proc parse*(s: string)` or `type Meter* = object`). Always prefix standard library imports with `std/` (`import std/[strutils, os, parseopt]`) so third-party packages never shadow stdlib modules, and use `from std/os import fileExists` or `import std/strutils as su` to keep namespaces crisp.',
          topics: ['file-per-module organization and export marker (*)', 'std/ prefix and grouped imports (import std/[...])', 'selective imports (from ... import ...) and aliases', 'std/os and std/parseopt CLI argument parsing', 'doc comments (##) and nim doc HTML generation'],
          practice:
            'Split a small CLI into a library module exporting only its public API with * and a main program using import std/[os, strutils, parseopt].',
        },
      ],
      checkpoint:
        'Compile a two-module Nim 2.x CLI with nim c that parses flags via std/parseopt, validates inputs using checked ranges and sets, transforms text via UFCS pure funcs, and formats aligned reports with std/strformat.',
    },
    {
      level: 'core',
      title: 'openArray, objects & variants, iterators, generics, and error handling',
      goal: 'Design idiomatic Nim libraries with openArray views, value/variant objects, zero-cost inline iterators, generics, tables, and structured error handling.',
      lessons: [
        {
          id: 'openarray-and-zero-copy-views',
          title: 'openArray[T], toOpenArray slices, and distinct newtypes',
          summary:
            'Accept `openArray[T]` instead of `seq[T]` in procedure parameters so one function works uniformly on fixed `array`s, dynamic `seq`s, and zero-copy sub-slices (`data.toOpenArray(lo, hi)`) without allocating! Pair `openArray` with `distinct` types (`type Millis = distinct int64`) to forbid accidentally mixing units or IDs at compile time—borrowing only the operators you permit via `{.borrow.}`.',
          topics: ['openArray[T] unifying array, seq, and string', 'zero-copy sub-slices via toOpenArray(first, last)', 'distinct zero-cost newtypes', '{.borrow.} selectively inheriting operators', 'avoiding unnecessary seq copies at API boundaries'],
          snippet: {
            lang: 'nim',
            code: 'type Millis* = distinct int64\nproc `+`*(a, b: Millis): Millis {.borrow.}\n\nfunc sumSlice(xs: openArray[int]): int =\n  for x in xs: result += x\n\nlet arr = [10, 20, 30, 40]\necho sumSlice(arr.toOpenArray(1, 2)) # => 50 (zero allocation)',
            caption: 'toOpenArray passes a contiguous pointer+length fat slice without copying a single element.',
          },
          practice:
            'Write a zero-copy sliding-window function taking openArray[float64] plus distinct Seconds and Meters types with borrowed +, confirming Seconds + Meters fails compilation.',
        },
        {
          id: 'objects-ref-objects-and-variants',
          title: 'Value objects, ref objects, and type-safe object variants',
          summary:
            'Nim defaults to stack-allocated value `object`s (fast, cache-friendly, zero pointer chasing) and uses `ref object` strictly when you need heap indirection, shared references, or recursive trees (`Node` pointing to `seq[Node]` or `ref Node`). Model algebraic sum types cleanly using **object variants** (`case kind: ExprKind of ...`), where Nim tracks the discriminant at runtime and raises `FieldDefect` if you access a field belonging to the wrong branch.',
          topics: ['value object vs heap ref object tradeoffs', 'exporting type vs individual fields (*)', 'object variants (case kind: Enum of ...)', 'FieldDefect runtime branch checking', 'tuple named value bundles and destructuring'],
          snippet: {
            lang: 'nim',
            code: 'type\n  ValKind = enum vkInt, vkStr\n  Value = object\n    case kind: ValKind\n    of vkInt: num: int64\n    of vkStr: text: string\n\nlet v = Value(kind: vkInt, num: 42)\necho case v.kind\n  of vkInt: $v.num\n  of vkStr: v.text',
            caption: 'Object variants store tagged unions inline on the stack with zero extra heap allocation.',
          },
          practice:
            'Model a JSON or arithmetic AST using an object variant with four branches (Int, Float, Str, List), write an exhaustive recursive evaluator, and test invalid branch access.',
        },
        {
          id: 'inline-vs-closure-iterators',
          title: 'Zero-cost inline iterators vs first-class closure iterators',
          summary:
            'Nim\'s default `iterator` (`yield`) is an **inline iterator**: the compiler literally inlines the iterator\'s loop body directly into the caller\'s `for` loop, achieving C-loop speed with zero state-machine allocation or indirect calls! When you need to store an iterator in a variable, pass it to another proc, or zip two streams dynamically, declare an `iterator ... {.closure.}` explicitly—knowing its heap-allocated state machine trades a tiny overhead for full first-class flexibility.',
          topics: ['inline iterator zero-overhead compile-time expansion', 'yielding values and mutable var yields (mitems)', 'closure iterators ({.closure.}) and finished()', 'std/sequtils (mapIt, filterIt, foldl) template helpers', 'when inline iterators beat intermediate seq allocations'],
          snippet: {
            lang: 'nim',
            code: 'iterator windowPairs[T](xs: openArray[T]): (T, T) =\n  for i in 0 ..< xs.len - 1:\n    yield (xs[i], xs[i + 1])\n\nfor a, b in windowPairs([3, 7, 11, 20]):\n  echo b - a',
            caption: 'windowPairs expands inline into a direct register loop with zero intermediate sequence allocation.',
          },
          practice:
            'Write an inline iterator streaming lines matching a prefix from a file without loading the whole file, plus a closure iterator generating Fibonacci numbers passed into a generic take() helper.',
        },
        {
          id: 'generics-concepts-and-collections',
          title: 'Generics, type classes, std/tables, std/sets, and std/options',
          summary:
            'Nim generics (`proc findMax[T: SomeNumber](xs: openArray[T]): T`) monomorphize into tight specialized native code for each concrete type, supporting union type classes (`int | float`), `typedesc[T]`, and duck-typed/structural concepts. Master the core collections: `std/tables` (`Table`, `OrderedTable`, `CountTable` for instant frequency tallying!), `std/sets` (`HashSet`), `std/deques`, and `std/options` (`Option[T]` with `some`/`none`/`isSome`/`get`) to make absence explicit.',
          topics: ['generic procs/types and type-class constraints (SomeNumber, Ordinal)', 'std/tables (Table, OrderedTable, CountTable, mgetOrPut)', 'std/sets (HashSet) and std/deques', 'std/options (Option[T], some, none, map)', 'std/algorithm (sort, binarySearch, lowerBound)'],
          snippet: {
            lang: 'nim',
            code: 'import std/[tables, options]\n\nvar freq = initCountTable[string]()\nfor w in ["nim", "rust", "nim", "ada"]: freq.inc(w)\necho freq.largest() # => ("nim", 2)',
            caption: 'std/tables CountTable handles frequency counting, sorting, and largest-key queries out of the box.',
          },
          practice:
            'Build a generic RingBuffer[T] backed by a seq[T] returning Option[T] on pop, and pair it with CountTable to summarize token frequencies from stdin.',
        },
        {
          id: 'exceptions-defects-and-defer',
          title: 'CatchableError vs Defect, defer cleanup, and file/JSON I/O',
          summary:
            'Nim splits failures cleanly into `CatchableError` (recoverable runtime problems like `IOError`, `ValueError`, `JsonParsingError`) and `Defect` (programmer bugs like `IndexDefect`, `RangeDefect`, `AssertionDefect`—which you should NOT catch in normal logic!). Guarantee file handles and locks close deterministically via `defer: f.close()` right after opening, and use `std/json` (`parseJson`, `to(MyObj)`) and `std/streams` for structured I/O.',
          topics: ['CatchableError vs unrecoverable Defect hierarchy', 'try / except / finally and getCurrentExceptionMsg()', 'defer: deterministic scope-exit cleanup', 'std/streams (FileStream, StringStream) binary/text I/O', 'std/json (parseJson, %*, json.to(MyObject))'],
          snippet: {
            lang: 'nim',
            code: 'import std/json\n\ntype Config = object\n  host: string\n  port: int\n\nlet cfg = parseJson("""{"host":"localhost","port":8080}""").to(Config)\necho cfg.host, ":", cfg.port',
            caption: 'std/json automatically deserializes JSON straight into typed Nim objects via .to(T).',
          },
          practice:
            'Write a config loader using open() + defer: f.close() and std/json .to(Config), catching IOError and JsonParsingError cleanly while letting AssertionDefect crash loudly.',
        },
        {
          id: 'testing-unittest-and-nimble-layout',
          title: 'Testing with std/unittest, assertions, and Nimble project layout',
          summary:
            'Organize real Nim libraries with `nimble init` (`src/`, `tests/`, `myproj.nimble`) and write expressive test suites using `std/unittest` (`suite`, `test`, `check`, `expect(ValueError): ...`) run via `nimble test` (or `testament` for large suites). Remember `assert` is stripped in `-d:release` builds, whereas `doAssert` stays active in release builds—use `doAssert` for invariants that must hold even in production!',
          topics: ['std/unittest (suite, test, check, require, expect)', 'assert (debug-only) vs doAssert (always active)', 'Nimble .nimble manifests and src/ + tests/ layout', 'Atlas lockfile-based workspace dependency management', 'running tests under --mm:orc and -d:release'],
          practice:
            'Initialize a Nimble package with src/ and tests/, write a std/unittest suite covering normal cases, Option none paths, and expect(ValueError) checks, and run nimble test.',
        },
      ],
      checkpoint:
        'Build a Nimble-structured library and CLI using openArray views, object variants, inline iterators, CountTable, std/json .to(T), defer cleanup, and a passing std/unittest suite.',
    },
    {
      level: 'advanced',
      title: 'Effect system, compile-time VM, templates, AST macros, and concurrency',
      goal: 'Enforce side-effect/exception contracts, execute code at compile time, write hygienic templates and AST macros, and build concurrent async and multithreaded Nim programs.',
      lessons: [
        {
          id: 'effect-system-raises-and-gcsafe',
          title: 'The effect system: func, {.raises: [].}, tags, and {.gcsafe.}',
          summary:
            'Nim tracks side effects and exceptions statically across call graphs! Annotating a proc `{.raises: [].}` proves at compile time that it (and everything it calls) can NEVER raise a `CatchableError`; `{.raises: [IOError].}` documents exact failure modes; and `{.gcsafe.}` proves a proc touches no unsynchronized thread-local globals so it is safe to run on worker threads. Turn on `--warningAsError:Effect` or use `func` widely to catch hidden global-state leaks at compile time.',
          topics: ['{.raises: [].} statically verified exception-free procs', '{.noSideEffect.} (func) purity checking', '{.gcsafe.} thread-safety global-access tracking', 'custom user-defined {.tags: [ReadIOEffect].}', 'debugEcho escape hatch for debugging inside funcs'],
          snippet: {
            lang: 'nim',
            code: 'func safeDiv(a, b: int): int {.raises: [].} =\n  if b == 0: 0 else: a div b\n\n# Calling parseInt (which raises ValueError) inside safeDiv is a compile error!',
            caption: '{.raises: [].} gives compile-time exception safety without runtime try/catch overhead.',
          },
          practice:
            'Annotate a parser core with {.raises: [ValueError].} and a math kernel with {.raises: [].}, intentionally call a file-reading proc inside it to observe the compiler\'s effect-tracking trace, and fix it.',
        },
        {
          id: 'compile-time-vm-static-and-when',
          title: 'Compile-time execution: static blocks, when, and staticRead',
          summary:
            'Nim embeds a full bytecode interpreter inside the compiler itself, letting you run ordinary Nim code (loops, parsers, string ops, file reads via `staticRead`) during compilation! Use `when defined(linux):` for zero-cost compile-time conditional compilation (far cleaner than C `#ifdef`), `static:` blocks for compile-time assertions and table generation, and `static[T]` parameters to specialize algorithms on compile-time constants.',
          topics: ['compile-time Nim VM execution in const and static:', 'when compile-time branching (defined(release), sizeof)', 'embedding assets/configs with staticRead and staticExec', 'static[int] compile-time parameter specialization', 'verifying struct sizes via static: doAssert sizeof(...)'],
          snippet: {
            lang: 'nim',
            code: 'func makeCrcTable(): array[256, uint32] =\n  for i in 0' + "'" + 'u32 .. 255' + "'" + 'u32:\n    var c = i\n    for _ in 0..7: c = if (c and 1) != 0: 0xEDB88320' + "'" + 'u32 xor (c shr 1) else: c shr 1\n    result[i] = c\n\nconst CrcTable = makeCrcTable() # computed once at compile time!',
            caption: 'One pure Nim function generates the entire 256-entry CRC-32 table at compile time with zero startup cost.',
          },
          practice:
            'Precompute a CRC-32 or sine lookup table at compile time using const + func, embed a test fixture with staticRead, and verify binary layout sizes inside a static: doAssert block.',
        },
        {
          id: 'hygienic-templates-and-untyped',
          title: 'Hygienic templates: typed vs untyped AST substitution',
          summary:
            'Templates are Nim\'s lightweight, zero-overhead syntax abstraction—substituting AST nodes (NOT raw text like C `#define`!) at compile time with automatic hygiene so template-local variables never collide with caller names (unless explicitly marked `{.inject.}`). Use `untyped` parameters for custom control-flow constructs (`withLock`, `benchmark`, `retry`), and ALWAYS bind a parameter used more than once to a `let` temporary so expressions like `max(expensiveCall(), 0)` aren\'t evaluated twice!',
          topics: ['template AST substitution vs C text macros', 'typed vs untyped template parameters', 'hygiene default (gensym) vs explicit {.inject.}', 'the double-evaluation trap (binding once with let)', 'building custom control-flow blocks (withTimer, withFile)'],
          snippet: {
            lang: 'nim',
            code: 'import std/monotimes\n\ntemplate timed(label: string; body: untyped) =\n  let t0 = getMonoTime()\n  body\n  echo label, ": ", getMonoTime() - t0\n\ntimed("work"):\n  var s = 0; for i in 1..10000: s += i',
            caption: 'Templates create zero-overhead custom block syntax that reads like built-in language statements.',
          },
          practice:
            'Write a withRetry(attempts, body) and a once-evaluating safeMax(a, b) template, demonstrating how an unguarded template evaluates side-effecting arguments twice before fixing it with let.',
        },
        {
          id: 'ast-macros-nimnode-and-quote-do',
          title: 'Lisp-grade AST macros: std/macros, NimNode, treeRepr, and quote do',
          summary:
            'When templates aren\'t enough, Nim `macro`s receive the full parsed AST as mutable `NimNode` trees and return transformed `NimNode` trees during compilation—powering zero-runtime-reflection JSON/binary serializers, SQL/HTML DSLs, enum-to-string tables, and state-machine generators. Always dump sample syntax with `echo treeRepr(body)` first, construct generated code cleanly via `quote do:` or `newStmtList`/`nnkCall`, emit exact source-located errors with `error("msg", node)`, and inspect output with `--expandMacro:myMacro`.',
          topics: ['std/macros and NimNode AST kinds (nnkIdent, nnkStmtList)', 'inspecting syntax with treeRepr and repr', 'quasiquoting with quote do: and backtick splicing', 'source-located compile errors via error("...", node)', 'debugging expansions with nim c --expandMacro:name'],
          snippet: {
            lang: 'nim',
            code: 'import std/macros\n\nmacro debugVars(args: varargs[typed]): untyped =\n  result = newStmtList()\n  for n in args:\n    let name = newLit(n.repr)\n    result.add quote do:\n      echo `name`, " = ", `n`\n\nlet x = 7; debugVars(x, x * 2) # prints: x = 7 \\n x * 2 = 14',
            caption: 'quote do: with backtick splicing builds hygienic AST code cleanly while preserving caller expressions.',
          },
          practice:
            'Author a macro generating a checked enum-lookup or unit-conversion table from a clean block DSL, reject duplicate keys at compile time with error(..., node), and inspect the expansion with --expandMacro.',
        },
        {
          id: 'async-io-and-network-services',
          title: 'Asynchronous I/O: async/await, Future[T], and async servers',
          summary:
            'Nim supports non-blocking event-loop concurrency via `{.async.}` procedures returning `Future[T]` and `await` (in `std/asyncdispatch` + `std/asyncnet` + `std/asynchttpserver`, or high-throughput production library `chronos`). Always handle or `asyncCheck` background futures so exceptions are never silently swallowed, avoid blocking synchronous file/sleep calls inside async procs (use `await sleepAsync(100)`), and bound concurrent client connections cleanly.',
          topics: ['std/asyncdispatch ({.async.}, await, Future[T], waitFor)', 'asyncCheck vs waitFor and exception propagation', 'std/asyncnet TCP sockets and std/asynchttpserver', 'avoiding blocking std/os.sleep inside the event loop', 'chronos production async ecosystem'],
          practice:
            'Build an async TCP line echo/key-value server with std/asyncdispatch and std/asyncnet handling multiple concurrent clients cleanly without blocking the event loop.',
        },
        {
          id: 'multithreading-orc-and-channels',
          title: 'Multithreading under ORC: typedthreads, atomics, and taskpools',
          summary:
            'Nim 2.0\'s ORC memory manager uses a shared heap with deterministic per-value ownership—eliminating the old Nim 1.x thread-local GC heap isolation headaches! Spawn OS threads via `std/typedthreads` (with `--threads:on`), pass owned values safely across threads via `Channel[T]` or lock-free `std/atomics`, protect shared state with `std/locks`, and reach for structured parallelism libraries like `taskpools` or `malebolgia` for CPU-bound work stealing.',
          topics: ['--threads:on and std/typedthreads (createThread, joinThread)', 'how Nim 2.0 ORC enables shared-heap multithreading', 'Channel[T], std/locks (withLock), and std/atomics', '{.gcsafe.} verification on thread entry procs', 'structured parallelism with taskpools / malebolgia'],
          practice:
            'Compile a multi-threaded parallel file-hasher or Mandelbrot generator with nim c --threads:on -d:release using std/typedthreads and Channel[T], verifying linear speedup across 4 cores.',
        },
      ],
      checkpoint:
        'Build a Nimble project combining a compile-time CRC/lookup table, a {.raises: [].} pure core, a custom AST macro verified with --expandMacro, and a concurrent async or multithreaded worker.',
    },
    {
      level: 'expert',
      title: 'ARC/ORC move semantics, C/C++ FFI, nimcache tuning, and multi-target shipping',
      goal: 'Master ARC/ORC destructors and move hooks, build rock-solid C/C++ FFI boundaries, inspect generated C in nimcache, and ship multi-target Nim binaries.',
      lessons: [
        {
          id: 'arc-orc-move-semantics-and-hooks',
          title: 'ARC/ORC internals: =destroy, =copy, =sink, sink, and lent',
          summary:
            'Nim 2.0 replaces tracing GC pauses with **ARC** (Automatic Reference Counting with compile-time move optimization) and **ORC** (ARC + a lightweight cycle collector for cyclic `ref` graphs—Nim 2.0\'s default!). Every type\'s lifetime is controlled by four customizable hooks (`=destroy`, `=copy`, `=sink`, `=wasMoved`), letting you write Rust/C++-style RAII handles and zero-copy move semantics. Pass owned inputs via `sink T` to move buffers in O(1) without copying, return borrowed views via `lent T`, and audit compiler-inserted copies/moves directly using `--expandArc:procName`!',
          topics: ['ARC (cycle-free real-time) vs ORC (with cycle collector)', 'lifetime hooks (=destroy, =copy, =sink, =wasMoved)', 'sink parameters (move semantics) and lent borrows', 'auditing exact moves/copies with --expandArc:procName', '{.acyclic.} pragma optimizing non-cyclic ref trees'],
          snippet: {
            lang: 'nim',
            code: 'type FileHandle = object\n  fd: cint\n\nproc `=copy`(dst: var FileHandle; src: FileHandle) {.error.}\nproc `=destroy`(h: FileHandle) =\n  if h.fd >= 0: discard close(h.fd)',
            caption: 'Marking =copy {.error.} creates a move-only RAII handle enforced at compile time, just like Rust or C++ unique_ptr.',
          },
          practice:
            'Build a non-copyable RAII resource wrapper using =copy {.error.} and =destroy, pass it into a sink parameter, and run nim c --expandArc:main to verify zero copies and deterministic destruction.',
        },
        {
          id: 'c-and-cpp-ffi-importc-exportc',
          title: 'Zero-overhead C/C++ FFI: importc, exportc, ptr, and UncheckedArray',
          summary:
            'Because Nim compiles directly to C and C++, calling C libraries requires zero FFI trampolines or serialization glue: declare `{.importc: "hypot", header: "<math.h>".}` and Nim emits the exact C `#include` and direct call! Use `cstring`, `ptr T`, and `ptr UncheckedArray[T]` for raw C buffers (always wrapping raw pointers inside a safe RAII `=destroy` object), bind entire C headers automatically with `futhark` or `c2nim`, and export Nim libraries to C/Python via `nim c --app:lib` + `{.exportc, dynlib.}` (calling `NimMain()` once from the host!).',
          topics: ['{.importc, header, cdecl.} direct C bindings', '{.passL: "-lz".} / {.passC.} linker and compiler pragmas', 'ptr T, UncheckedArray[T], and cstring lifetime safety', 'exporting C shared libraries (--app:lib, {.exportc.}, NimMain)', 'C++ interop via nim cpp and {.importcpp.}'],
          snippet: {
            lang: 'nim',
            code: 'proc cHypot(x, y: cdouble): cdouble {.importc: "hypot", header: "<math.h>".}\n\necho cHypot(3.0, 4.0) # => 5.0 (compiled straight to C hypot())',
            caption: 'Direct importc emits a literal C call with zero FFI marshaling overhead.',
          },
          practice:
            'Wrap a small C library (e.g., zlib or SQLite) in a move-only RAII Nim type using importc and =destroy, and compile a Nim --app:lib shared library called from a 15-line C test driver under ASan.',
        },
        {
          id: 'nimcache-c-backend-and-profiling',
          title: 'Inspecting nimcache C output, release vs danger, and profiling',
          summary:
            'When squeezing maximum speed out of Nim, inspect the actual generated C code inside `--nimcache:./build/cache`! Understand the critical difference between `-d:release` (optimizes with `-O3` while KEEPING bounds/overflow/nil safety checks!) and `-d:danger` (disables all runtime safety checks—use ONLY after profiling proves checks dominate a thoroughly tested hot path). Combine `--passC:-march=native`, `--passL:-flto`, Linux `perf record` / flamegraphs, and `valgrind --tool=massif` to profile native binaries scientifically.',
          topics: ['reading generated C files in --nimcache:dir', '-d:release (fast + safe) vs -d:danger (unchecked)', 'GCC/Clang LTO and -march=native via --passC/--passL', 'profiling with Linux perf, flamegraphs, and Valgrind Massif', 'measuring stack/heap allocations with getOccupiedMem()'],
          practice:
            'Compile a tight parsing or image-filter loop with --nimcache:./cache -d:release, locate the generated C loop in cache/, compare timings with -d:release vs -d:danger, and capture a perf stat report.',
        },
        {
          id: 'multi-backend-js-wasm-and-embedded',
          title: 'Multi-backend Nim: C, C++, JavaScript (nim js), WASM, and embedded',
          summary:
            'One Nim codebase can target native Linux/Windows/macOS (`nim c`), C++ libraries (`nim cpp`), Apple Objective-C (`nim objc`), browser/Node JavaScript (`nim js` with `std/dom`), WebAssembly (via Emscripten/Clang), and even bare-metal microcontrollers (`--mm:arc --os:standalone --cpu:arm --gc:none` with zero OS runtime!). Isolate target-specific code cleanly with `when defined(js): ... else: ...` so shared domain parsers and validators compile identically on server and browser.',
          topics: ['nim js compiling shared Nim modules to JavaScript', 'WebAssembly compilation via Emscripten/Clang', 'bare-metal embedded Nim (--mm:arc --os:standalone)', 'cross-compiling Linux -> Windows via mingw (--os:windows)', 'conditional platform code with when defined(...)'],
          practice:
            'Write one shared validator/parser module with when defined(js) boundaries and compile it both natively (nim c) and to JavaScript (nim js), verifying identical test results on both targets.',
        },
        {
          id: 'metaprogramming-architecture-and-compile-times',
          title: 'Macro hygiene at scale, compile-time budgets, and tooling (nimlsp/nph)',
          summary:
            'Nim\'s macro power is intoxicating—senior Nim engineers know WHEN NOT to write a macro! Prefer ordinary `proc`/`func` -> generics -> `template` -> `macro` (in that exact order) so error messages stay clear, stack traces remain readable, and compile times stay sub-second. Format code consistently with `nph` (or `nimpretty`), keep IDE completions snappy with `nimlangserver`, and write negative compile-fail tests via `compiles(...)` assertions to prove your macro rejects invalid DSL syntax cleanly.',
          topics: ['abstraction ladder: proc -> generic -> template -> macro', 'testing compile-time rejections with static: doAssert not compiles(...)', 'formatting with nph / nimpretty and nimlangserver LSP', 'keeping macro expansions readable with --expandMacro', 'diagnosing slow compile times with --profiler:on'],
          practice:
            'Add negative static: doAssert not compiles(...) tests to a macro or distinct-type module confirming invalid calls fail compilation cleanly, and verify formatting with nimpretty/nph.',
        },
        {
          id: 'packaging-atlas-nimble-and-release-ci',
          title: 'Shipping Nimble/Atlas packages, static binaries, and CI pipelines',
          summary:
            'Ship rock-solid native tools by pinning dependencies with **Atlas** (Nim\'s lockfile-based workspace manager) or `.nimble` version bounds, building fully static zero-dependency Linux binaries with musl (`--gcc.exe:musl-gcc --gcc.linkerexe:musl-gcc --passL:-static`), stripping release binaries, generating clean API docs with `nim doc --project`, and testing across `--mm:orc`, `--mm:arc`, and `-d:release` in CI.',
          topics: ['Atlas workspace lockfiles vs Nimble packages', 'building zero-dependency static Linux binaries with musl', 'generating browsable HTML API docs with nim doc --project', 'testing matrix across --mm:orc, --mm:arc, and -d:release', 'deterministic config.nims build profiles'],
          practice:
            'Configure a project-local config.nims defining debug, release, and test tasks, run nim doc --project to verify doc comments, and test compilation under both --mm:orc and --mm:arc.',
        },
      ],
      checkpoint:
        'Deliver a Nimble/Atlas-packaged native CLI or parser generator featuring move-only ARC/ORC RAII handles verified by --expandArc, a C FFI binding or macro DSL tested with not compiles(...), nimcache C inspection, and perf benchmarks.',
    },
  ],
  projects: [
    {
      id: 'bitset-tray-and-enum-cli',
      title: 'Range-checked tray occupancy & permission bitset CLI',
      level: 'foundation',
      pitch:
        'Model fixed-capacity warehouse trays and access flags using Nim checked range[0..63] subtypes, enum-indexed arrays, and native set[T] bitmasks. Format aligned terminal grids using std/strformat and verify zero-based 0..<n slicing.',
      skills: ['range[0..N] and set[Enum]', 'enum-indexed arrays', 'std/strformat and UFCS'],
      milestones: [
        'Declare checked subranges and bitset operations (+, *, -, in) with zero raw bit masks',
        'Chain pure UFCS funcs to parse commands and render grid occupancy tables',
        'Verify RangeDefect catches invalid tray slots cleanly in debug builds',
      ],
    },
    {
      id: 'compile-time-lookup-checksum',
      title: 'Compile-time precomputed CRC-32 & file checksum utility',
      level: 'foundation',
      pitch:
        'Harness Nim\'s compile-time VM by generating the 256-entry CRC-32 lookup table inside a const func at build time, then stream binary files in fixed stack chunks to compute checksums instantly via a standalone CLI.',
      skills: ['const compile-time VM evaluation', 'uint32 bit ops and arrays', 'std/parseopt and file streaming'],
      milestones: [
        'Generate the CRC-32 table at compile time and assert known standard vectors in a static: block',
        'Stream arbitrary files using a fixed 64 KB stack array without loading files into RAM',
        'Verify output matches standard cksum/zlib CRC-32 on empty and binary fixtures',
      ],
    },
    {
      id: 'zero-copy-log-histogram',
      title: 'Zero-copy openArray & inline-iterator log frequency indexer',
      level: 'core',
      pitch:
        'Build a fast streaming log analyzer using inline iterators, toOpenArray zero-copy line slicing, and std/tables CountTable to rank top endpoints and error codes without allocating intermediate token sequences.',
      skills: ['openArray and toOpenArray', 'inline iterators (yield)', 'CountTable and Option[T]'],
      milestones: [
        'Stream multi-megabyte log files line-by-line closing handles deterministically with defer:',
        'Parse fields using zero-copy slices and CountTable frequency tallying',
        'Verify edge cases (empty files, malformed rows, ties) in a std/unittest suite',
      ],
    },
    {
      id: 'variant-json-config-diff',
      title: 'Object-variant structural JSON diff & palette serializer',
      level: 'core',
      pitch:
        'Model configuration trees with Nim object variants, load JSON via std/json, and compute recursive structural diffs reporting exact JSON-pointer paths for added, removed, and type-changed keys. Add a compact binary round-trip serializer via std/streams.',
      skills: ['object variants (tagged unions)', 'std/json and std/streams', 'std/unittest and CatchableError'],
      milestones: [
        'Define an exhaustive recursive diff over object-variant nodes with distinct exit codes',
        'Serialize and deserialize variant trees through StringStream and FileStream',
        'Verify malformed JSON raises CatchableError cleanly without leaking file handles',
      ],
    },
    {
      id: 'distinct-units-physics-lib',
      title: 'Distinct-type dimensional analysis library with compile-fail tests',
      level: 'core',
      pitch:
        'Prevent unit-confusion bugs by wrapping Meters, Seconds, and MetersPerSecond in zero-cost distinct float64 types with selectively borrowed arithmetic and explicit dimensional operators. Prove invalid unit additions fail compilation via static: doAssert not compiles(...).',
      skills: ['distinct types and {.borrow.}', 'pure funcs and {.raises: [].}', 'not compiles(...) compile-fail tests'],
      milestones: [
        'Define distinct physical units with safe division/multiplication producing derived units',
        'Mark all math routines func {.raises: [].} with zero runtime overhead',
        'Verify at compile time that Meters + Seconds is rejected using not compiles(...)',
      ],
    },
    {
      id: 'compile-time-unit-dsl-macro',
      title: 'Compile-time AST macro DSL generating unit-conversion tables',
      level: 'advanced',
      pitch:
        'Author a hygienic Nim AST macro (std/macros + quote do:) that takes a declarative block of unit definitions and generates typed distinct structs, conversion funcs, and string parsers at compile time—rejecting duplicate unit names with source-located compiler errors.',
      skills: ['std/macros and NimNode', 'quote do: quasiquoting', '--expandMacro and error(..., node)'],
      milestones: [
        'Parse a clean declarative block DSL using treeRepr-guided AST inspection',
        'Emit compile-time errors pinpointing exact duplicate or invalid unit declarations',
        'Verify generated code with --expandMacro and std/unittest round-trip conversions',
      ],
    },
    {
      id: 'async-kv-tcp-broker',
      title: 'Concurrent async TCP key-value cache server (Redis-subset)',
      level: 'advanced',
      pitch:
        'Build a responsive asynchronous TCP server in Nim using std/asyncdispatch and std/asyncnet supporting GET, SET, DEL, EXPIRE, and STATS commands across dozens of simultaneous clients without blocking the event loop.',
      skills: ['std/asyncdispatch and async/await', 'std/asyncnet TCP framing', 'Table and monotonic TTL expiry'],
      milestones: [
        'Parse line-oriented protocol commands safely rejecting malformed frames per client',
        'Handle client disconnects cleanly via defer: without crashing other active connections',
        'Stress-test 50 concurrent async clients in an automated integration test',
      ],
    },
    {
      id: 'raii-c-library-wrapper',
      title: 'Move-only ARC/ORC RAII wrapper around a native C library',
      level: 'advanced',
      pitch:
        'Bind a real C library (such as zlib, SQLite, or liblz4) via {.importc, header.} and encapsulate raw C handles inside a move-only Nim object (=copy {.error.} + =destroy + sink) so resources never double-free or leak even on exceptions.',
      skills: ['importc C FFI and UncheckedArray', 'ARC/ORC =destroy / =copy / sink', '--expandArc ownership audit'],
      milestones: [
        'Expose an idiomatic openArray[byte] Nim API hiding all raw ptr/cstring marshaling',
        'Verify move-only semantics via not compiles(copy = handle) and --expandArc output',
        'Run normal and exception-abort test paths under Valgrind confirming zero leaked bytes',
      ],
    },
    {
      id: 'orc-binary-trace-indexer',
      title: 'High-speed binary trace indexer & parallel CLI audited in nimcache',
      level: 'expert',
      pitch:
        'Index and range-query multi-million-record binary event traces using memory-efficient value objects, multithreaded --threads:on ORC workers, and binary search over compact offset tables. Audit hot loops inside --nimcache C output, compare -d:release vs -d:danger, and profile with Linux perf.',
      skills: ['--threads:on ORC parallelism', 'nimcache C inspection', 'perf profiling and Nimble/Atlas'],
      milestones: [
        'Implement a zero-copy binary record decoder with CRC verification and binary-search range queries',
        'Parallelize multi-file indexing safely across threads using {.gcsafe.} and Channel[T]',
        'Document --expandArc, nimcache generated C, and perf timings in a reproducible benchmark',
      ],
    },
    {
      id: 'macro-peg-parser-generator',
      title: 'Compile-time AST macro grammar-to-native-parser generator',
      level: 'expert',
      pitch:
        'Write a Nim AST macro that compiles declarative PEG/grammar rules directly into zero-allocation recursive-descent native parsers with source-located syntax errors, compiling cleanly to both native C (nim c) and JavaScript (nim js). Verify expansions with --expandMacro and benchmark against hand-written parsers.',
      skills: ['advanced AST macro codegen', 'multi-backend nim c + nim js', 'C backend benchmarking'],
      milestones: [
        'Compile grammar combinators (seq, alt, rep, capture) directly into flat inlined Nim procedures',
        'Report exact line/column diagnostics on malformed inputs with zero regex dependencies',
        'Run identical std/unittest suites natively and under nim js, publishing throughput benchmarks',
      ],
      stretch: 'Export the generated parser as a C shared library (--app:lib) callable from Python or C.',
    },
  ],
  books: [
    {
      title: 'Mastering Nim',
      author: 'Andreas Rumpf',
      kind: 'book',
      note: 'Written by Nim\'s creator—deep, authoritative tour of Nim\'s type system, macros, ARC/ORC memory model, and compiler philosophy.',
    },
    {
      title: 'Nim in Action',
      author: 'Dominik Picheta',
      kind: 'book',
      note: 'Hands-on project-based introduction covering modules, async networking, C FFI, metaprogramming, and real-world tooling.',
    },
  ],
  resources: [
    {
      title: 'Nim Official Language Manual',
      kind: 'docs',
      url: 'https://nim-lang.org/docs/manual.html',
      free: true,
      note: 'Complete specification of Nim types, effect system, macros, pragmas, and C/C++ FFI.',
    },
    {
      title: 'Nim Standard Library Documentation',
      kind: 'docs',
      url: 'https://nim-lang.org/docs/lib.html',
      free: true,
      note: 'Searchable API reference for std/ modules including macros, tables, asyncdispatch, and json.',
    },
    {
      title: 'Nim Destructors and Move Semantics (ARC/ORC Guide)',
      kind: 'docs',
      url: 'https://nim-lang.org/docs/destructors.html',
      free: true,
      note: 'Official deep dive into =destroy, =copy, =sink, lent, and Nim 2.0\'s ARC/ORC memory model.',
    },
    {
      title: 'Exercism Nim Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/nim',
      free: true,
      note: 'Structured practice problems reinforcing Nim idioms, ranges, UFCS, and iterators.',
    },
  ],
}
