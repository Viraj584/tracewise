import type { Language } from '../schema'

export const language: Language = {
  id: 'ocaml',
  name: 'OCaml',
  family: 'functional',
  year: 1996,
  creators: 'Xavier Leroy, Jérôme Vouillon, Damien Doligez, Didier Rémy, et al. (Inria)',
  paradigms: ['functional', 'modular', 'imperative', 'multicore concurrent'],
  typing: 'static, strong, Hindley-Milner inferred (strict evaluation)',
  usedFor: ['compilers, type checkers, and static analyzers (Coq, Semgrep, Hack, Flow)', 'low-latency trading and financial systems', 'high-assurance infrastructure and unikernels (MirageOS)', 'theorem provers and formal verification'],
  tagline: 'Combine Hindley-Milner inference, a world-class module system, native speed, and OCaml 5 multicore effects.',
  hello: {
    lang: 'ocaml',
    code: 'let () = print_endline "Hello from OCaml"',
  },
  visual: 'type-checker',
  related: ['f-sharp', 'haskell', 'rust', 'elm', 'scala'],
  stages: [
    {
      level: 'foundation',
      title: 'utop, Hindley-Milner inference, variants, recursion, and options',
      goal: 'Evaluate typed expressions in utop, model domains with variants and records, and write total recursive functions over lists and options.',
      lessons: [
        {
          id: 'opam-utop-and-explicit-numerics',
          title: 'opam/utop workflow, let expressions, and explicit int vs float operators',
          summary:
            'Manage compiler switches and libraries with opam and explore code interactively in utop (ending REPL phrases with ;; and inspecting modules via #show). OCaml is expression-oriented: let x = 3 in x * x scopes x strictly to the body, and rebinding shadows safely without mutation. Crucially, OCaml never silently widens int to float—integer arithmetic uses +, -, *, / whereas floating-point arithmetic requires dotted operators (+., -., *., /.) and explicit float_of_int conversion.',
          topics: ['opam switches and utop (#show, ;;)', 'let ... in lexical scoping and shadowing', 'strict int (+, /) vs float (+., /.) operators', 'float_of_int and int_of_float conversions', 'unit value () and expression sequencing (;)'],
          snippet: {
            lang: 'ocaml',
            code: 'let ratio hits total =\n  let pct = float_of_int hits /. float_of_int total in\n  pct *. 100.0\n\nlet () = Printf.printf "%.1f%%\\n" (ratio 7 8)',
            caption: 'Distinct float operators (+., /., *.) preserve complete type inference without type-class ambiguity.',
          },
          practice:
            'Launch utop, inspect Stdlib.List with #show List, and write three temperature and ratio conversion helpers verifying every int/float boundary.',
        },
        {
          id: 'currying-labels-and-pipelines',
          title: 'Hindley-Milner inference, currying, labeled arguments, and |>',
          summary:
            'OCaml infers complete polymorphic types globally (\'a -> \'b) without mandatory annotations, catching mismatched types at compile time. Every multi-parameter function is curried by default so supplying early arguments specializes reusable functions effortlessly, while labeled (~width:w) and optional (?step:(s = 1)) arguments prevent positional parameter mix-ups. Chain transformations left-to-right cleanly using the reverse-application pipe operator (|>).',
          topics: ['Hindley-Milner global type inference', 'currying and partial application', 'labeled (~arg) and optional (?arg) parameters', 'forward pipe operator (|>) and @@', 'polymorphic type variables (\'a, \'b)'],
          snippet: {
            lang: 'ocaml',
            code: 'let scale ~factor ?(offset = 0) x = (x * factor) + offset\n\nlet result =\n  [1; 2; 3; 4]\n  |> List.map (scale ~factor:10)\n  |> List.fold_left ( + ) 0',
            caption: 'Labeled and optional arguments make partial application self-documenting inside |> pipelines.',
          },
          practice:
            'Define a clamp ~lo ~hi ?(inclusive = true) x function and test partial application across List.map and |> pipelines in utop.',
        },
        {
          id: 'tuples-records-and-algebraic-variants',
          title: 'Tuples, immutable records, algebraic variants, and exhaustive match',
          summary:
            'OCaml models data concisely with tuples, named records (updated non-destructively via { r with count = r.count + 1 }), and algebraic variant types whose constructors carry distinct typed payloads. Pattern matching via match (or shorthand function) destructures nested constructors cleanly, and the compiler enforces exhaustiveness—immediately warning whenever you add a new variant case and forget to update a handler. Avoid catch-all _ wildcards on domain variants so compiler exhaustiveness keeps protecting you as code evolves.',
          topics: ['tuples and destructuring let (a, b) = pair', 'records and functional update { r with ... }', 'algebraic variants (type t = A | B of int)', 'exhaustive match, function, and when guards', 'avoiding blind _ wildcards on sum types'],
          snippet: {
            lang: 'ocaml',
            code: 'type fare = Free | Single of int | Pass of { rides : int; zone : int }\n\nlet describe = function\n  | Free -> "free"\n  | Single cents -> Printf.sprintf "%d cents" cents\n  | Pass { rides; zone } -> Printf.sprintf "%d rides (zone %d)" rides zone',
            caption: 'Inline record payloads inside variants combine named fields with exhaustive sum-type safety.',
          },
          practice:
            'Model a simple arithmetic AST (Lit, Neg, Add, Mul, Div) as a recursive variant and write both an evaluator and a parenthesized pretty-printer with zero wildcard _ arms.',
        },
        {
          id: 'lists-recursion-and-tail-calls',
          title: 'Lists, structural recursion, tail calls, and [@tail_mod_cons]',
          summary:
            'OCaml list literals separate elements with SEMICOLONS ([1; 2; 3])—a classic beginner mistake is writing [1, 2, 3], which creates a 1-element list containing a 3-tuple! Recursive functions require explicit let rec, and long loops over lists must be tail-recursive (accumulating and reversing, or using List.fold_left) so they run in O(1) stack space. Since OCaml 4.14, annotating a list-building function with [@tail_mod_cons] lets the compiler automatically transform natural cons recursion into O(1)-stack tail calls.',
          topics: ['semicolon list syntax [1; 2; 3] vs comma tuple trap', 'cons (x :: xs) and structural recursion (let rec)', 'tail-call optimization with accumulators', 'OCaml 4.14+ [@tail_mod_cons] optimization', 'List.map, filter, filter_map, fold_left'],
          snippet: {
            lang: 'ocaml',
            code: 'let[@tail_mod_cons] rec map_double = function\n  | [] -> []\n  | x :: xs -> (x * 2) :: map_double xs\n\nlet sum xs = List.fold_left ( + ) 0 xs',
            caption: '[@tail_mod_cons] gives clean cons-style list recursion O(1) stack usage with zero reversal pass.',
          },
          practice:
            'Implement a list zipper (moving left, right, and updating focus) plus a tail-recursive run-length encoder verified on a 500,000-element list.',
        },
        {
          id: 'option-result-and-let-operators',
          title: 'Handling absence and errors with option, result, and let* operators',
          summary:
            'OCaml eliminates null-pointer crashes by encoding optional values explicitly as \'a option (Some x | None) and typed failures as (\'a, \'e) result (Ok x | Error e), with modern stdlib helpers like List.find_opt, int_of_string_opt, Option.map, and Result.bind. Rather than nesting five levels of match expressions across fallible steps, define a 1-line binding operator (let ( let* ) = Result.bind) to write clean, flat, type-checked error-propagating blocks.',
          topics: ['\'a option and _opt safe stdlib functions', '(\'a, \'e) result typed error propagation', 'Option.map, Option.value, Result.bind', 'custom binding operators (let*, let+)', 'making illegal states unrepresentable'],
          snippet: {
            lang: 'ocaml',
            code: 'let ( let* ) = Result.bind\n\nlet parse_port raw =\n  let* n = Option.to_result ~none:"not an int" (int_of_string_opt raw) in\n  if n >= 1 && n <= 65535 then Ok n else Error "port out of range"',
            caption: 'A one-line let* binding operator turns Result.bind into flat, early-returning error handling.',
          },
          practice:
            'Write a three-step config parser (parse host, port, and positive timeout) using let* over result and verify every distinct Error case cleanly.',
        },
        {
          id: 'equality-strings-seq-and-arrays',
          title: 'Structural (=) vs physical (==) equality, Bytes, Arrays, and Seq',
          summary:
            'Be careful with OCaml\'s equality operators: single = compares deep structural value equality (what you want 99% of the time), whereas double == compares physical memory addresses (pointer identity—so "hi" == ("h" ^ "i") is false!). Immutable strings and mutable Bytes.t are distinct types for safety, contiguous Array.t provides O(1) random access with bounds checks, and Stdlib.Seq gives lazy pull-based sequences for streaming data without allocating intermediate lists.',
          topics: ['structural (=, <>) vs physical (==, !=) equality', 'type-safe Printf.printf format strings', 'immutable string vs mutable Bytes.t and Buffer', 'contiguous Array.t random access', 'lazy Stdlib.Seq pipelines'],
          snippet: {
            lang: 'ocaml',
            code: 'let first_five_squares =\n  Seq.ints 1\n  |> Seq.map (fun n -> n * n)\n  |> Seq.take 5\n  |> List.of_seq (* [1; 4; 9; 16; 25] *)',
            caption: 'Stdlib.Seq pipelines stream infinite or file-backed sequences lazily in constant memory.',
          },
          practice:
            'Compare = vs == on strings and fresh records in utop, then write a lazy Seq pipeline that filters and sums the first 100 matching lines of a file.',
        },
      ],
      checkpoint:
        'Build a standalone OCaml expression parser and evaluator using algebraic variants, records, let* result propagation, and [@tail_mod_cons] list transformations with zero partial functions or wildcard _ matches.',
    },
    {
      level: 'core',
      title: 'Dune builds, modules & .mli interfaces, functors, controlled mutation, and Menhir',
      goal: 'Architect multi-module Dune projects with opaque .mli signatures, functors, disciplined imperative internals, Alcotest/QCheck tests, and Menhir parsers.',
      lessons: [
        {
          id: 'dune-opam-alcotest-and-qcheck',
          title: 'Dune build graphs, opam files, Alcotest, and QCheck properties',
          summary:
            'Dune is OCaml\'s blazing-fast, declarative build system: a concise dune-project and per-directory dune files compile libraries, native executables, inline/Alcotest tests (dune runtest), and auto-generate .opam metadata cleanly. Pair unit specs in Alcotest with generative property tests in QCheck (shrinking failing counterexamples automatically) and keep formatting uniform across teams with ocamlformat (dune fmt).',
          topics: ['dune-project and dune (library, executable, test)', 'dune build, dune exec, dune runtest, dune fmt', 'Alcotest testable assertions and suites', 'QCheck random generators and shrinking', 'opam switch and dune-generated .opam files'],
          practice:
            'Initialize a Dune project (dune init proj), organize a library + executable + Alcotest/QCheck test suite, and verify round-trip properties pass dune runtest.',
        },
        {
          id: 'modules-signatures-and-abstract-types',
          title: 'Modules, .mli interface files, and opaque abstract types',
          summary:
            'Every .ml file in OCaml defines a module, and a matching .mli file defines its public signature—hiding helper functions AND letting you publish abstract types (type t) whose concrete representation is completely invisible outside the module. By exposing only validated smart constructors (val of_string : string -> (t, string) result), the type checker guarantees NO caller anywhere in the codebase can ever forge an invalid Email, Port, or SortedList value.',
          topics: ['.ml implementation vs .mli public signature', 'abstract types (type t) enforcing invariants', 'private types (type t = private int) read-only views', 'module type contracts and local open M.(...)', 'preventing representation leakage across boundaries'],
          snippet: {
            lang: 'ocaml',
            code: '(* port.mli *)\ntype t\nval of_int : int -> (t, string) result\nval to_int : t -> int\n\n(* port.ml *)\ntype t = int\nlet of_int n = if n >= 1 && n <= 65535 then Ok n else Error "bad port"\nlet to_int p = p',
            caption: 'Because port.mli leaves type t abstract, no external module can construct an invalid Port.',
          },
          practice:
            'Implement a NonEmptyString or Email module backed by an abstract type in a .mli file, verify that trying to pass a raw string fails to compile, and expose clean accessors.',
        },
        {
          id: 'functors-map-set-and-sharing',
          title: 'Functors, Map.Make / Set.Make, and with-type sharing constraints',
          summary:
            'OCaml\'s functors are functions from modules to modules: pass any module satisfying a signature (such as OrderedType) and receive a specialized, statically checked module back—the mechanism powering Map.Make, Set.Make, and Hashtbl.Make in Stdlib. Master sharing constraints (S with type key = K.t) so the compiler knows the functor\'s output key type matches your input type instead of sealing it opaquely, and use include to extend existing modules cleanly without boilerplate.',
          topics: ['module F (X : S) = struct ... end functors', 'Map.Make and Set.Make instantiation', 'sharing constraints (with type t = ... and :=)', 'include for clean module composition', 'swapping interchangeable storage backends'],
          snippet: {
            lang: 'ocaml',
            code: 'module StringMap = Map.Make (String)\n\nlet count_words words =\n  List.fold_left\n    (fun acc w ->\n      StringMap.update w (function None -> Some 1 | Some n -> Some (n + 1)) acc)\n    StringMap.empty words',
            caption: 'Map.Make (String) generates a specialized balanced binary tree keyed by String.compare.',
          },
          practice:
            'Define an INDEX signature and build a functor Dictionary (K : Map.OrderedType) plus two concrete implementations (list-backed and Map.Make-backed) interchangeable under one .mli.',
        },
        {
          id: 'controlled-imperative-and-buffers',
          title: 'Controlled mutation: ref, mutable fields, Hashtbl, and Buffer',
          summary:
            'Unlike Haskell, OCaml permits local imperative state whenever it yields cleaner or faster code—references (let r = ref 0; incr r; !r), mutable record fields, resizable Hashtbl hash tables, and Buffer.t for O(n) string building (avoiding O(n^2) ^ concatenation in loops!). The idiomatic OCaml rule is "mutable inside, pure outside": confine localized mutation inside small functions or behind an abstract .mli signature so callers reason about pure APIs.',
          topics: ['ref cells (!r, r := v, incr, decr)', 'mutable record fields for state machines/caches', 'Hashtbl.create, find_opt, replace', 'Buffer.t linear-time string assembly', 'encapsulating local mutation behind pure interfaces'],
          snippet: {
            lang: 'ocaml',
            code: 'let join_csv rows =\n  let buf = Buffer.create 256 in\n  List.iteri (fun i row ->\n    if i > 0 then Buffer.add_char buf \'\\n\';\n    Buffer.add_string buf (String.concat "," row)) rows;\n  Buffer.contents buf',
            caption: 'Localizing a mutable Buffer inside join_csv keeps the external signature completely pure.',
          },
          practice:
            'Implement a memoized Fibonacci or graph topological sort using a private local Hashtbl hidden inside a pure function signature, and benchmark Buffer.t vs ^ concatenation on 20,000 lines.',
        },
        {
          id: 'exceptions-fun-protect-and-channels',
          title: 'Exceptions, Fun.protect cleanup, and In_channel / Out_channel I/O',
          summary:
            'Reserve exceptions for programmer invariants or breaking out of deep search rather than routine expected errors (which belong in option/result). Use modern In_channel.with_open_bin and Out_channel.with_open_bin (which close descriptors deterministically on both normal return and exceptions) or Fun.protect ~finally for any custom resource. Remember that OCaml\'s match expr with | v -> ... | exception Exn -> ... handles exceptions raised ONLY by expr, not inside the success handler.',
          topics: ['exception declarations and Printexc.to_string', 'match ... with | exception E -> ... precision', 'Fun.protect ~finally RAII-style resource cleanup', 'In_channel / Out_channel.with_open_bin', 'converting boundary exceptions into result'],
          snippet: {
            lang: 'ocaml',
            code: 'let count_lines path =\n  In_channel.with_open_text path (fun ic ->\n    let rec loop n =\n      match In_channel.input_line ic with\n      | None -> n\n      | Some _ -> loop (n + 1)\n    in loop 0)',
            caption: 'In_channel.with_open_text guarantees the OS file descriptor closes even if reading raises.',
          },
          practice:
            'Write a line-streaming file filter using In_channel.with_open_text and Out_channel.with_open_text that returns (int, string) result on I/O failures without leaking file descriptors.',
        },
        {
          id: 'menhir-ocamllex-and-format-boxes',
          title: 'Compiler engineering essentials: ocamllex, Menhir, and Format',
          summary:
            'OCaml is legendary for writing compilers, linters, and DSLs because algebraic ASTs pair effortlessly with ocamllex (regex-based lexers) and Menhir (a modern LR(1) parser generator with incremental error diagnostics and zero shift/reduce mystery via --explain). Combine Menhir with the standard Format module\'s pretty-printing boxes (@[<hov 2>... @]) to render indented source code and error snippets cleanly at any terminal width.',
          topics: ['ocamllex token rules and Lexing.position tracking', 'Menhir .mly grammars and precedence rules', 'dune (ocamllex) and (menhir) stanza integration', 'Menhir --explain conflict diagnostics', 'Format pretty-printing boxes and breakpoints'],
          practice:
            'Wire a minimal ocamllex + Menhir parser in Dune for a JSON or arithmetic-with-let grammar, tracking source line/column spans and pretty-printing the AST with Format.',
        },
      ],
      checkpoint:
        'Build a multi-module Dune project featuring an abstract .mli domain library, a parameterized functor index, a Menhir/ocamllex expression parser, and Alcotest + QCheck test suites passing dune runtest.',
    },
    {
      level: 'advanced',
      title: 'Polymorphic variants, GADTs, first-class modules, PPX, and OCaml 5 Multicore & Effects',
      goal: 'Master OCaml\'s advanced type and module features alongside OCaml 5 parallel Domains and algebraic effect handlers.',
      lessons: [
        {
          id: 'polymorphic-variants-and-error-composition',
          title: 'Polymorphic variants (`Tag) and composable typed error unions',
          summary:
            'Unlike regular variants that belong to one declared type, polymorphic variants (written with a backtick like `Parse_err of int or `Io_err of string) are structurally typed and inferred on the fly, letting independent modules compose open error unions ([> `Io_err of string]) seamlessly without wrapper boilerplate. Close the union at the top-level handler with exhaustive pattern matching, keeping in mind that polymorphic variants hash tag names at runtime and produce noisier type errors if overused in deep recursion.',
          topics: ['backtick constructors (`Tag payload)', 'open [> ...] vs closed [< ...] row bounds', 'composing cross-module result error unions', 'coercing subtypes explicitly via (:>)', 'tradeoffs vs nominal algebraic variants'],
          snippet: {
            lang: 'ocaml',
            code: 'let check_nonempty s = if s = "" then Error `Empty else Ok s\nlet parse_num s =\n  match int_of_string_opt s with Some n -> Ok n | None -> Error (`Bad_int s)\n\nlet pipeline s =\n  Result.bind (check_nonempty s) parse_num\n(* inferred: string -> (int, [> `Bad_int of string | `Empty ]) result *)',
            caption: 'OCaml automatically merges error tags from independent steps into one exact polymorphic union.',
          },
          practice:
            'Compose three fallible validation functions returning distinct polymorphic variant errors (`Empty, `Too_long, `Invalid_char) and handle all three exhaustively in a single match.',
        },
        {
          id: 'gadts-and-locally-abstract-types',
          title: 'GADTs, locally abstract types, and existential packing',
          summary:
            'Generalized Algebraic Data Types (GADTs) let each constructor specialize its type parameter independently—so pattern matching refines types per branch and makes ill-typed ASTs, mismatched printf formats, or invalid protocol states impossible to construct. Functions consuming GADTs require locally abstract type annotations (let rec eval : type a. a expr -> a = ...), and GADTs also unlock clean existential types (type any_show = Pack : \'a * (\'a -> string) -> any_show) for heterogeneous containers.',
          topics: ['GADT constructor return refinement', 'locally abstract types (type a. a expr -> a)', 'type-safe embedded DSLs and interpreters', 'existential types packing heterogeneous values', 'combining GADTs with exhaustive matching'],
          snippet: {
            lang: 'ocaml',
            code: 'type _ expr =\n  | Int : int -> int expr\n  | Bool : bool -> bool expr\n  | Add : int expr * int expr -> int expr\n  | If : bool expr * \'a expr * \'a expr -> \'a expr\n\nlet rec eval : type a. a expr -> a = function\n  | Int n -> n | Bool b -> b\n  | Add (x, y) -> eval x + eval y\n  | If (c, t, e) -> if eval c then eval t else eval e',
            caption: 'eval returns an unboxed int or bool directly with zero runtime type-tag checks.',
          },
          practice:
            'Extend the GADT expression language with Eq : int expr * int expr -> bool expr and Pair, confirming mismatched branch types fail compilation.',
        },
        {
          id: 'first-class-modules-and-plugins',
          title: 'First-class modules, runtime dispatch, and extensible architectures',
          summary:
            'OCaml lets you pack any module conforming to a signature into a regular runtime value ((module MyImpl : S)) and unpack it back into a module inside a function (let module M = (val impl) in ...). This bridges static module abstraction with dynamic runtime configuration—letting you store heterogeneous lists of drivers, select hash/compression algorithms from CLI flags, or inject mock HTTP clients cleanly without needing OO class hierarchies.',
          topics: ['packing (module M : S) as first-class values', 'unpacking via (val m : S) and let module', 'heterogeneous (module S) lists and registries', 'choosing first-class modules vs OCaml objects', 'combining first-class modules with locally abstract types'],
          snippet: {
            lang: 'ocaml',
            code: 'module type CODEC = sig val name : string val encode : string -> string end\n\nlet run_codec (module C : CODEC) payload =\n  Printf.sprintf "[%s] %s" C.name (C.encode payload)',
            caption: 'First-class modules pass entire type-checked module implementations as ordinary function arguments.',
          },
          practice:
            'Build a pluggable text-transformer registry storing three distinct (module TRANSFORM) implementations inside a Hashtbl keyed by CLI flag name.',
        },
        {
          id: 'ppx-derivers-and-ecosystem',
          title: 'PPX syntax rewriters ([@@deriving]) and Stdlib vs Base/Core',
          summary:
            'Because OCaml lacks Haskell-style automatic type classes, compile-time AST rewriters called PPXs eliminate mechanical serialization and printing code: annotating a record with [@@deriving show, eq, yojson] generates pretty-printers, structural comparators, and JSON codecs automatically in Dune via (preprocess (pps ppx_deriving.show ...)). Know the two standard ecosystems—modern OCaml 5 Stdlib (lightweight, portable) versus Jane Street\'s Base/Core (uniform, label-rich, opinionated)—and keep PPX counts disciplined for crisp build times.',
          topics: ['(preprocess (pps ...)) Dune configuration', 'ppx_deriving (show, eq, ord) and ppx_yojson_conv', 'inspecting expanded code via dune describe pp', 'OCaml 5 Stdlib vs Jane Street Base/Core', 'keeping PPX chains lean for build speed'],
          practice:
            'Add ppx_deriving.show and ppx_deriving.eq to a small Dune library, derive printers for a nested AST variant, and inspect the generated OCaml code using dune describe pp.',
        },
        {
          id: 'ocaml5-domains-and-multicore',
          title: 'OCaml 5 Multicore: Domains, Atomic, Mutex, and Domainslib',
          summary:
            'OCaml 5 abolished the decades-old Global Runtime Lock, introducing true shared-memory parallelism via Domain.spawn and Domain.join (each Domain maps to an OS thread executing OCaml code simultaneously across cores!). Share mutable state safely with lock-free Atomic.t (compare_and_set, fetch_and_add) or Mutex/Condition, keep per-domain scratch data in Domain.DLS, and reach for Domainslib.Task work-stealing pools rather than spawning hundreds of raw OS Domains (keep Domain count <= CPU cores).',
          topics: ['Domain.spawn, Domain.join, Domain.recommended_domain_count', 'Domain.DLS domain-local storage', 'Atomic.make, get, set, fetch_and_add, compare_and_set', 'OCaml 5 memory model (DRF-SC guarantees)', 'Domainslib.Task parallel_for and work-stealing pools'],
          snippet: {
            lang: 'ocaml',
            code: 'let parallel_sum arr =\n  let mid = Array.length arr / 2 in\n  let sum_range lo hi =\n    let acc = ref 0 in\n    for i = lo to hi - 1 do acc := !acc + arr.(i) done; !acc\n  in\n  let d = Domain.spawn (fun () -> sum_range 0 mid) in\n  sum_range mid (Array.length arr) + Domain.join d',
            caption: 'Domain.spawn runs both halves simultaneously across two physical CPU cores with shared read access.',
          },
          practice:
            'Parallelize a prime sieve or document tokenizer across 1, 2, 4, and 8 Domains using Domainslib (or raw Domain.spawn with partitioned slices) and measure speedup.',
        },
        {
          id: 'algebraic-effect-handlers-and-eio',
          title: 'OCaml 5 Algebraic Effect Handlers and direct-style Eio concurrency',
          summary:
            'OCaml 5 introduces native one-shot algebraic effect handlers (Effect.Deep): code deep in a call stack performs an effect (Effect.perform (Yield x)), suspending its stack segment as a first-class continuation k that an enclosing handler can inspect and resume with Effect.Deep.continue k reply. This mechanism powers direct-style concurrent I/O libraries like Eio (io_uring/kqueue fibers with structured Switch cancellation), eliminating the callback hell and async/sync function coloring of Lwt and Async.',
          topics: ['type _ Effect.t += ... extensible effect declarations', 'Effect.perform and Effect.Deep.match_with', 'one-shot delimited continuations (continue / discontinue)', 'implementing cooperative schedulers and generators', 'Eio direct-style structured concurrency and Switch'],
          snippet: {
            lang: 'ocaml',
            code: 'type _ Effect.t += Ask : int Effect.t\n\nlet compute () = Effect.perform Ask + Effect.perform Ask\n\nlet run_with v f =\n  Effect.Deep.try_with f ()\n    { effc = fun (type a) (eff : a Effect.t) ->\n        match eff with\n        | Ask -> Some (fun (k : (a, _) Effect.Deep.continuation) -> Effect.Deep.continue k v)\n        | _ -> None }',
            caption: 'Effect handlers intercept Ask anywhere in compute () and resume execution directly with v.',
          },
          practice:
            'Implement a tiny cooperative round-robin fiber scheduler in ~40 lines using Effect.Deep with Yield and Fork effects, running three interleaved counter tasks cleanly.',
        },
      ],
      checkpoint:
        'Build a multicore OCaml 5 application combining a GADT-typed query or expression engine, polymorphic-variant error composition, first-class module plugins, and parallel Domain + Effect.Deep concurrency.',
    },
    {
      level: 'expert',
      title: 'Value representation, OCaml 5 GC, Flambda/ocamlopt, C FFI, and production systems',
      goal: 'Reason about OCaml\'s 63-bit tagged memory layout and GC barriers, optimize native Flambda assembly, write GC-safe C bindings, and ship verified production binaries.',
      lessons: [
        {
          id: 'runtime-value-representation-and-boxing',
          title: 'Uniform value representation: 63-bit tagged ints, heap blocks, and floats',
          summary:
            'Every OCaml runtime value fits in a single 64-bit machine word: integers, chars, booleans, and constant constructors are stored unboxed with least-significant bit = 1 (giving 63-bit signed ints with zero heap allocation!), while pointers to heap blocks have LSB = 0 and point to a payload preceded by a 1-word header (size, GC color, tag). Watch float boxing: standalone float values are heap-allocated (16 bytes), though float arrays and all-float records use a special flat unboxed layout—measure real allocation counts with Gc.quick_stat and Memtrace.',
          topics: ['LSB=1 immediate 63-bit tagged integers', 'LSB=0 heap block layout (1-word header + fields)', 'boxed float vs flat unboxed float arrays/records', 'memory footprint of lists vs arrays vs Bigarray', 'auditing live allocations with Gc.quick_stat and Memtrace'],
          practice:
            'Measure exact words allocated via Gc.allocated_bytes () before and after building 100,000 int tuples, float arrays, and flat records, reconciling the byte count with OCaml\'s block header formula.',
        },
        {
          id: 'ocaml5-gc-minor-major-and-tuning',
          title: 'OCaml 5 GC architecture: per-domain minor heaps and concurrent major GC',
          summary:
            'OCaml achieves astonishing allocation throughput because every Domain owns a private bump-pointer minor heap: allocating a fresh record or cons cell is literally a single pointer increment! Short-lived objects die almost for free during minor collections, while survivors promote to a shared concurrent mark-and-sweep major heap. Mutating a field in a major-heap block pointing into a minor heap triggers a write barrier—one reason functional updates can beat mutation in OCaml! Tune GC behavior via OCAMLRUNPARAM (minor heap size s=, space overhead o=).',
          topics: ['per-domain bump-pointer minor heap allocation', 'shared concurrent mark-and-sweep major heap', 'write barriers when mutating old-gen objects', 'OCAMLRUNPARAM tuning (s=, o=, v=)', 'preventing promotion spikes and fragmentation'],
          practice:
            'Run a high-allocation workload with OCAMLRUNPARAM="v=0x400" and compare minor/major collections and throughput across minor heap sizes s=256k, s=2M, and s=8M.',
        },
        {
          id: 'ocamlopt-flambda-and-profiling',
          title: 'Native compiler pipeline (ocamlopt, Flambda), assembly, and perf',
          summary:
            'ocamlopt compiles OCaml through Typedtree -> Lambda -> Clambda (or Flambda for aggressive cross-module inlining, closure elimination, and float unboxing) -> Cmm -> native x86_64/ARM64 assembly with zero JIT warmup delay. Inspect intermediate IR with -dlambda and emitted assembly with -S, benchmark accurately using Bechamel or Core_bench (measuring both nanoseconds and minor/major words allocated per call!), and capture CPU flamegraphs directly with Linux perf.',
          topics: ['ocamlopt pipeline (Lambda -> Flambda -> Cmm -> ASM)', 'cross-module inlining and unboxing with Flambda', 'inspecting -dlambda and -S native assembly', 'Bechamel / Core_bench time + allocation benchmarks', 'Linux perf flamegraphs on native OCaml binaries'],
          practice:
            'Compile a tight float-loop module with ocamlopt -S, inspect the assembly for boxed vs unboxed float instructions, and benchmark time + minor words per iteration.',
        },
        {
          id: 'c-ffi-ctypes-and-bigarray',
          title: 'GC-safe C FFI: Ctypes, raw C stubs (CAMLparam), and Bigarray',
          summary:
            'Prefer the declarative Ctypes library for binding C shared libraries without writing risky manual C glue. When writing raw C stubs directly against <caml/mlvalues.h>, follow OCaml\'s GC-root discipline religiously: register every incoming and local value with CAMLparamN / CAMLlocalN and exit via CAMLreturn—forgetting one root lets a minor GC move a block out from under your C pointer! Release the domain lock with caml_release_runtime_system() around blocking C calls, and use Bigarray for zero-copy C/SIMD buffers.',
          topics: ['Ctypes declarative type-safe C bindings', 'raw C stubs: CAMLparam, CAMLlocal, CAMLreturn rules', 'caml_release_runtime_system for blocking C I/O', 'Bigarray zero-copy shared native memory', 'testing C bindings under AddressSanitizer'],
          snippet: {
            lang: 'c',
            code: '/* GC-safe OCaml C stub skeleton */\n#include <caml/mlvalues.h>\n#include <caml/memory.h>\n\nCAMLprim value caml_add_one(value v_n) {\n    CAMLparam1(v_n);\n    CAMLreturn(Val_long(Long_val(v_n) + 1));\n}',
            caption: 'Val_long and Long_val convert between OCaml\'s 63-bit tagged integer and native C long.',
          },
          practice:
            'Expose a small C function operating on a Bigarray.Array1 buffer to OCaml via Dune foreign_stubs, verifying GC safety by forcing Gc.full_major () around calls.',
        },
        {
          id: 'js-of-ocaml-melange-and-wasm',
          title: 'Beyond native: js_of_ocaml, Melange, and wasm_of_ocaml',
          summary:
            'The same type-checked OCaml compiler, parser, or domain library can target browsers and edge runtimes without rewriting logic in TypeScript. js_of_ocaml compiles OCaml bytecode with whole-program dead-code elimination, Melange emits clean one-file-per-module JavaScript interoperating naturally with npm/React, and wasm_of_ocaml targets WebAssembly GC directly—all orchestrated cleanly inside a single Dune workspace.',
          topics: ['js_of_ocaml bytecode-to-JS whole-program compilation', 'Melange idiomatic ES-module JS output', 'wasm_of_ocaml targeting WebAssembly GC', 'sharing pure .ml core libraries across native and web', 'Dune (modes byte exe js) multi-target builds'],
          practice:
            'Configure a pure OCaml parser library in Dune to compile both a native executable and a js_of_ocaml JavaScript bundle from the exact same source files.',
        },
        {
          id: 'production-hygiene-lockfiles-and-dscheck',
          title: 'Strict warnings, opam lockfiles, static binaries, and concurrency testing',
          summary:
            'Production OCaml builds treat warnings as errors by default in Dune (dune build --profile release) and tighten warning flags to catch partial matches, unused opens, and fragile pattern matching. Lock exact dependency versions with opam lock, build single-file static Linux binaries with musl switches, generate cross-linked API docs via odoc, and test lock-free Atomic algorithms exhaustively for subtle interleaving bugs using DSCheck.',
          topics: ['Dune dev vs release profiles and strict warning flags', 'opam lock reproducible dependency builds', 'static musl Linux native binaries', 'odoc cross-referenced library documentation', 'DSCheck systematic concurrency model checking'],
          practice:
            'Enable strict warning flags in a Dune workspace, generate an opam lockfile, render HTML API docs via dune build @doc (odoc), and verify clean release builds.',
        },
      ],
      checkpoint:
        'Ship a native OCaml 5 Dune project combining a Menhir/GADT core or multicore index, Flambda/Gc allocation benchmarks, C FFI or js_of_ocaml target, odoc docs, and passing Alcotest + QCheck suites.',
    },
  ],
  projects: [
    {
      id: 'typed-transit-fare-engine',
      title: 'Exhaustive transit fare & zone calculator',
      level: 'foundation',
      pitch:
        'Model rider passes, peak surcharges, and zone transfers using OCaml algebraic variants, inline records, and let* result pipelines with zero wildcard _ arms. Verify every constructor and boundary condition interactively in utop and unit tests.',
      skills: ['algebraic variants and records', 'exhaustive pattern matching', 'result and let* pipelines'],
      milestones: [
        'Represent tickets, rider discounts, and journey legs as exact sum and product types',
        'Calculate total cents strictly using integers to avoid floating-point rounding drift',
        'Verify compiler exhaustiveness flags missing cases when adding a new ticket variant',
      ],
    },
    {
      id: 'immutable-list-zipper-editor',
      title: 'Pure functional list-zipper text line editor',
      level: 'foundation',
      pitch:
        'Implement a cursor-focused single-line editor using a classic OCaml list zipper (reversed left context, cursor focus, right context) supporting O(1) insert, delete, move-left, move-right, and undo history snapshots. Practice structural recursion and option safety.',
      skills: ['list zippers and cons (::)', 'option safety', '[@tail_mod_cons] recursion'],
      milestones: [
        'Implement total O(1) cursor movements and edits returning option at buffer endpoints',
        'Maintain an immutable undo/redo stack leveraging structural list sharing',
        'Test empty buffers, endpoint clamping, and 100,000-char buffers with zero stack overflow',
      ],
    },
    {
      id: 'abstract-functor-dictionary',
      title: 'Interchangeable functor dictionary under one opaque .mli',
      level: 'core',
      pitch:
        'Design an abstract DICTIONARY module signature and build two interchangeable functor implementations—an association-list reference and a balanced Map.Make backend—sharing one Alcotest and QCheck equivalence test suite. Enforce strict invariant hiding via .mli.',
      skills: ['.mli abstract types', 'functors and with-type sharing', 'Alcotest and QCheck'],
      milestones: [
        'Define an opaque .mli exposing only safe lookup, insert, delete, and fold operations',
        'Instantiate both implementations over case-insensitive strings and integer keys',
        'Prove identical semantics between both backends across 1,000 QCheck random operation sequences',
      ],
    },
    {
      id: 'menhir-json-pretty-printer',
      title: 'Menhir & ocamllex JSON/config parser with Format pretty-printer',
      level: 'core',
      pitch:
        'Build a clean Dune library using ocamllex and Menhir to parse JSON (or an S-expression config language) into a recursive variant AST with source-line error diagnostics. Format nested structures cleanly at arbitrary column widths using Stdlib.Format boxes.',
      skills: ['ocamllex and Menhir', 'Format pretty-printing boxes', 'Dune library & tests'],
      milestones: [
        'Write an ocamllex lexer tracking exact line and column offsets across escaped strings',
        'Implement a conflict-free Menhir grammar emitting actionable syntax error locations',
        'Verify QCheck round-trip property parse (pretty_print v) = Ok v on generated nested ASTs',
      ],
    },
    {
      id: 'incremental-dag-build-engine',
      title: 'Incremental build-dependency walker and cycle detector',
      level: 'core',
      pitch:
        'Model target build graphs using Map.Make and Set.Make, compute reverse dependencies and topological rebuild plans when an input file changes, and report exact cycle paths cleanly as typed results. Encapsulate graph traversal internals behind an abstract .mli.',
      skills: ['Map.Make and Set.Make', 'graph cycle detection', 'controlled local mutation'],
      milestones: [
        'Construct forward and reverse dependency indexes from declarative target rules',
        'Detect and report exact dependency cycles without hanging or raising uncaught exceptions',
        'Compute minimal affected rebuild subsets and test diamond DAGs with Alcotest',
      ],
    },
    {
      id: 'gadt-typed-query-engine',
      title: 'GADT-typed in-memory table query & filter DSL',
      level: 'advanced',
      pitch:
        'Construct a statically typed query AST using OCaml GADTs and locally abstract types so comparing a string column against an integer literal or summing a boolean column fails at compile time. Compose runtime filter errors cleanly using polymorphic variants.',
      skills: ['GADTs and locally abstract types', 'polymorphic variant errors', 'existential wrappers'],
      milestones: [
        'Define GADT column schemas and typed expression constructors (Eq, Lt, And, Add)',
        'Write a zero-tag-check evaluator executing typed predicates over record sequences',
        'Pack heterogeneous output columns using existential GADT wrappers for table rendering',
      ],
    },
    {
      id: 'effect-cooperative-scheduler',
      title: 'OCaml 5 algebraic-effect fiber scheduler & channel runtime',
      level: 'advanced',
      pitch:
        'Write a mini Go-style goroutine and bounded-channel runtime in pure OCaml 5 using Effect.Deep delimited continuations—supporting Fork, Yield, Send, and Recv effects without a single callback or monad transformer. Verify deterministic scheduling and deadlock detection.',
      skills: ['Effect.Deep delimited continuations', 'cooperative fiber scheduling', 'Queue and state machines'],
      milestones: [
        'Define extensible Fork, Yield, Send, and Recv effects handled by a FIFO ready queue',
        'Park blocked sender/receiver continuations on bounded channels and wake them cleanly',
        'Run a multi-producer/multi-consumer pipeline verifying zero dropped items and clean exit',
      ],
      stretch: 'Add a Sleep effect integrated with a priority timer wheel for non-blocking timeouts.',
    },
    {
      id: 'first-class-module-log-router',
      title: 'Plugin-extensible log router with first-class modules & PPX',
      level: 'advanced',
      pitch:
        'Build a structured log processor where parsers, filters, and output sinks are packed as first-class modules selected dynamically from a JSON config file. Use ppx_deriving for clean codecs and Stdlib.Seq pipelines to keep file streaming constant-memory.',
      skills: ['first-class modules ((module S))', 'PPX derivers', 'lazy Stdlib.Seq streaming'],
      milestones: [
        'Define PARSER, FILTER, and SINK module signatures and pack implementations in a registry',
        'Stream large files lazily via In_channel + Seq with Fun.protect handle safety',
        'Test custom user-registered plugins and inspect PPX output via dune describe pp',
      ],
    },
    {
      id: 'mini-ml-bytecode-compiler',
      title: 'Statically typed mini-ML compiler to stack bytecode VM',
      level: 'expert',
      pitch:
        'Build a complete compiler pipeline in OCaml—ocamllex lexer, Menhir parser, Hindley-Milner type inferrer with let-polymorphism, closure-converting compiler, and a stack bytecode VM with disassembler. Verify semantic soundness across generated programs with QCheck.',
      skills: ['Menhir & Hindley-Milner inference', 'closure conversion & bytecode VM', 'QCheck soundness tests'],
      milestones: [
        'Implement parsing and Algorithm W type inference with clear source-span type errors',
        'Compile typed ASTs with closures and tail calls into a compact bytecode instruction set',
        'Verify bytecode VM results match a reference tree-walk interpreter on QCheck test programs',
      ],
    },
    {
      id: 'multicore-parallel-corpus-indexer',
      title: 'OCaml 5 multicore full-text indexer audited with Gc & perf',
      level: 'expert',
      pitch:
        'Partition a multi-thousand-document corpus across OCaml 5 Domains using domain-local hash accumulators and deterministic postings merges, eliminating cross-domain write-barrier contention. Benchmark 1..8 core scaling with Gc.quick_stat, OCAMLRUNPARAM tuning, and Linux perf flamegraphs.',
      skills: ['OCaml 5 Domains & DLS', 'GC / write-barrier optimization', 'perf & Bechamel profiling'],
      milestones: [
        'Process document shards in parallel Domains using isolated domain-local accumulators',
        'Merge shard postings deterministically and expose fast boolean query evaluation',
        'Publish multi-core speedup, minor/major GC words, and OCAMLRUNPARAM tuning results',
      ],
    },
  ],
  books: [
    {
      title: 'Real World OCaml (2nd Edition)',
      author: 'Yaron Minsky and Anil Madhavapeddy',
      kind: 'book',
      free: true,
      url: 'https://dev.realworldocaml.org/',
      note: 'Practical, industrial-grade guide written by Jane Street and Cambridge engineers covering modules, GADTs, runtime layout, and GC.',
    },
    {
      title: 'OCaml Programming: Correct + Efficient + Beautiful',
      author: 'Michael R. Clarkson et al. (Cornell CS 3110)',
      kind: 'book',
      free: true,
      url: 'https://cs3110.github.io/textbook/',
      note: 'Superb free university textbook teaching algebraic types, modules, functors, testing, and functional data structures.',
    },
    {
      title: 'OCaml from the Very Beginning',
      author: 'John Whitington',
      kind: 'book',
      note: 'Crisp, approachable beginner book building clean intuition for pattern matching, recursion, and types.',
    },
    {
      title: 'More OCaml: Algorithms, Methods, and Diversions',
      author: 'John Whitington',
      kind: 'book',
      note: 'Hands-on intermediate book covering lazy streams, bit-level I/O, compression, and practical algorithms in OCaml.',
    },
  ],
  resources: [
    {
      title: 'OCaml Official Documentation & Manual',
      kind: 'docs',
      url: 'https://ocaml.org/docs',
      free: true,
      note: 'Official tutorials, OCaml 5 Multicore/Effects guides, language reference manual, and searchable package docs.',
    },
    {
      title: 'Real World OCaml (Free Online)',
      kind: 'book',
      url: 'https://dev.realworldocaml.org/',
      free: true,
      note: 'Full free web edition of the acclaimed production OCaml textbook.',
    },
    {
      title: 'Cornell CS 3110 OCaml Textbook',
      kind: 'book',
      url: 'https://cs3110.github.io/textbook/',
      free: true,
      note: 'Free interactive textbook covering standard OCaml from zero knowledge through modules, interpreters, and verification.',
    },
    {
      title: 'Dune Build System Documentation',
      kind: 'tool',
      url: 'https://dune.readthedocs.io/',
      free: true,
      note: 'Reference for Dune libraries, executables, Menhir/ocamllex stanzas, C stubs, PPX, and js_of_ocaml builds.',
    },
    {
      title: 'Exercism OCaml Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/ocaml',
      free: true,
      note: 'Progressive exercises backed by OUnit/Alcotest suites for building fluency with variants, modules, and recursion.',
    },
  ],
}
