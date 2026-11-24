import type { Language } from '../schema'

export const language: Language = {
  id: 'racket',
  name: 'Racket',
  family: 'functional',
  year: 1995,
  creators: 'PLT research group led by Matthias Felleisen, Matthew Flatt, and Robert Bruce Findler',
  paradigms: ['functional', 'language-oriented', 'multi-paradigm', 'metaprogramming'],
  typing: 'dynamic, strong, with gradual static typing via Typed Racket',
  usedFor: ['domain-specific languages', 'compilers and interpreters', 'programming language research', 'computer science education'],
  tagline: 'Build custom languages whose syntax, type rules, and error messages fit the exact problem you are solving.',
  hello: {
    lang: 'racket',
    code: '#lang racket\n(displayln "Hello from Racket")',
  },
  visual: 'compile-pipeline',
  related: ['common-lisp', 'clojure', 'haskell', 'ocaml'],
  stages: [
    {
      level: 'foundation',
      title: 'S-expressions, exact numbers, structs, and recursion',
      goal: 'Write pure recursive functions, algebraic structs, and sequence comprehensions in DrRacket or the raco CLI.',
      lessons: [
        {
          id: 'lang-line-drracket-and-sexprs',
          title: 'The #lang line, DrRacket, and prefix S-expressions',
          summary:
            'Every Racket source file begins with a #lang declaration (such as #lang racket or #lang racket/base) that selects both the reader syntax and the module bindings. Expressions use uniform prefix notation inside parentheses—so (+ 2 (* 3 4)) never suffers from operator-precedence surprises—and square brackets [] are interchangeable with () by convention in cond or let clauses. A frequent beginner mistake is wrapping a variable in extra parentheses like (x), which tells Racket to invoke x as a function.',
          topics: ['#lang racket vs #lang racket/base', 'DrRacket and racket / raco CLI', 'prefix S-expressions and evaluation order', 'define for values and functions', 'square-bracket readability conventions'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n\n(define (hypotenuse a b)\n  (sqrt (+ (* a a) (* b b))))\n\n(displayln (hypotenuse 3 4))',
            caption: 'Prefer #lang racket/base in libraries and scripts for faster startup and explicit imports.',
          },
          practice:
            'Create a #lang racket/base file with three geometry helpers, run it from the terminal via racket file.rkt, and intentionally parenthesize a bare number to read the application error.',
        },
        {
          id: 'exact-numeric-tower-and-booleans',
          title: 'The exact numeric tower, cond, and truthiness',
          summary:
            'Racket implements Scheme\'s full numeric tower: arbitrary-precision integers, exact rationals (1/3 + 1/6 evaluates to 1/2 with zero rounding error), complex numbers, and IEEE 754 floating-point flonums. Mixing an exact rational with an inexact float like 0.5 taints the result inexact—watch for exact? and inexact->exact when precision matters. Remember that in Racket conditionals (if, cond, and, or), only #f is false; 0, "", and the empty list \'() are all truthy.',
          topics: ['exact integers, rationals, and complex numbers', 'exact? vs inexact flonums', 'if, cond, and else clauses', 'only #f is falsy (unlike Python or C)', 'equal?, eqv?, and eq? equality predicates'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(define share (+ 1/3 1/6)) ; exact 1/2\n\n(define (fare age)\n  (cond [(< age 5) 0]\n        [(< age 65) 7/2]\n        [else 2]))',
            caption: 'Exact rationals keep financial and fractional calculations free from binary float drift.',
          },
          practice:
            'Write a currency-splitting function using exact rationals, verify (+ 1/10 2/10) equals 3/10 with equal?, and compare it against (+ 0.1 0.2) in the REPL.',
        },
        {
          id: 'structs-immutability-and-data-design',
          title: 'Structs, transparency, and How to Design Programs',
          summary:
            'Racket structs define lightweight nominal records with an automatic constructor, type predicate (stop?), and field accessors (stop-name, stop-zone). Structs are immutable and opaque by default—adding #:transparent makes them printable and structurally comparable with equal?, while struct-copy produces updated copies without mutating the original. Following the How to Design Programs (HtDP) discipline, write down your data definitions first so function templates mirror the shape of your data.',
          topics: ['struct constructors, predicates, and accessors', '#:transparent vs opaque encapsulation', 'functional updates with struct-copy', 'keyword and optional arguments', 'HtDP data-driven design recipe'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(struct stop (name zone) #:transparent)\n\n(define west (stop "West" 2))\n(define express (struct-copy stop west [zone 1]))\n(displayln (list (stop-name express) (stop-zone express)))',
            caption: 'struct-copy clones a struct while overriding only named fields, preserving immutability.',
          },
          practice:
            'Define transparent structs for a 2D point and a rectangle, write a bounding-box union function using struct-copy, and confirm that omitting #:transparent makes equal? compare by identity.',
        },
        {
          id: 'lists-pairs-and-tail-recursion',
          title: 'Cons lists, structural recursion, and proper tail calls',
          summary:
            'Lists are singly linked chains of immutable cons pairs terminated by \'() (empty), decomposed with first/rest (or car/cdr) and built with cons or list. Racket guarantees proper tail-call optimization (TCO) in the specification, so a tail-recursive helper—often written cleanly with named let—runs in O(1) stack space even over millions of elements. A common pitfall is accumulating elements with cons in a tail loop and forgetting to reverse the result at the end.',
          topics: ['cons, null?, first/rest vs car/cdr', 'quote (\') vs quasiquote (`) and unquote (,)', 'structural recursion over lists and trees', 'proper tail-call optimization (TCO)', 'named let loops with accumulators'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(define (sum-list xs)\n  (let loop ([remaining xs] [acc 0])\n    (if (null? remaining)\n        acc\n        (loop (cdr remaining) (+ acc (car remaining))))))',
            caption: 'Named let compiles a tail-recursive loop into a tight jump with zero stack growth.',
          },
          practice:
            'Write both a naive recursive and a tail-recursive named-let version of list reversal and run-length encoding, testing both on a 500,000-element list built with build-list.',
        },
        {
          id: 'higher-order-functions-and-closures',
          title: 'First-class functions, closures, and foldl argument order',
          summary:
            'Functions are ordinary values created with lambda (or λ), capturing enclosing lexical bindings as closures and composing cleanly with curry, compose, map, filter, and foldl/foldr. Watch out for a notorious Racket quirk: unlike Haskell or OCaml, Racket\'s foldl passes the element first and the accumulator second—(lambda (elem acc) ...)—matching foldr\'s callback signature. Passing arguments in the reverse order causes puzzling type errors or backwards results.',
          topics: ['lambda and lexical closures', 'map, filter, and andmap/ormap', 'foldl vs foldr callback argument order', 'compose, curry, and negate', 'apply for variadic dispatch'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(define (running-weighted-sum pairs)\n  (foldl (lambda (pair acc)\n           (+ acc (* (car pair) (cdr pair))))\n         0\n         pairs))',
            caption: 'In Racket, foldl calls its reducer with (element accumulator), not (accumulator element).',
          },
          practice:
            'Implement a closure-based moving-average filter factory and rewrite three explicit recursive list helpers using map, filter, and foldl.',
        },
        {
          id: 'for-comprehensions-and-sequences',
          title: 'Iteration with for/list, for/fold, and sequence generators',
          summary:
            'Instead of chaining temporary lists through map and filter, idiomatic Racket uses the for comprehension family: for/list builds lists, for/vector builds vectors, for/hash builds immutable hash tables, and for/fold threads accumulators across arbitrary sequences. Wrapping iterables in typed sequence forms like in-list, in-range, in-vector, or in-hash lets the compiler eliminate generic dispatch overhead inside hot loops. Adding #:when filters elements before constructing output.',
          topics: ['for/list, for/vector, for/hash, for/sum', 'for/fold multi-accumulator loops', 'in-range, in-list, in-vector, in-hash', 'parallel clauses vs for* nested loops', '#:when, #:unless, and #:break guards'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(define odd-squares\n  (for/list ([n (in-range 1 12)]\n             #:when (odd? n))\n    (* n n)))\n\n(define lookup\n  (for/hash ([k (in-list \'(a b c))] [v (in-naturals 1)])\n    (values k v)))',
            caption: 'for/hash and for/list fuse filtering and sequence iteration without intermediate lists.',
          },
          practice:
            'Rewrite a nested loop that builds a multiplication table and a word-frequency hash map using for*/list and for/fold with in-list and in-range.',
        },
      ],
      checkpoint:
        'Build a #lang racket/base CLI tool that parses an S-expression arithmetic AST with exact rational evaluation, variable bindings via an immutable hash, and zero runtime crashes on division by zero.',
    },
    {
      level: 'core',
      title: 'Pattern matching, modules, RackUnit, contracts, and Typed Racket',
      goal: 'Organize multi-module Racket projects with exhaustive match, immutable data structures, RackUnit tests, module contracts, and gradual typing.',
      lessons: [
        {
          id: 'pattern-matching-with-match',
          title: 'Structural pattern matching with racket/match',
          summary:
            'racket/match destructures lists, structs, vectors, hash tables, regular expressions, and nested quasiquote trees in one expressive form. Patterns support ellipsis repetition (list xs ...), predicate guards (? number? n), and and/or combinators, making AST passes and JSON traversals dramatically cleaner than nested car/cdr checks. Failing to cover all shapes raises an exn:misc:match error at runtime, so include explicit fallback clauses or validate inputs at module boundaries.',
          topics: ['match on lists, structs, and hash-table', 'ellipsis patterns (list x ...)', 'predicate (? pred? x) and app patterns', 'quasiquote (`) AST matching', 'match-define and match-lambda'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(require racket/match)\n\n(define (eval-expr e)\n  (match e\n    [(? number? n) n]\n    [`(+ ,a ,b) (+ (eval-expr a) (eval-expr b))]\n    [`(* ,a ,b) (* (eval-expr a) (eval-expr b))]\n    [_ (error \'eval-expr "unknown form: ~s" e)]))',
            caption: 'Quasiquote patterns in match read like the grammar of the AST being interpreted.',
          },
          practice:
            'Extend eval-expr with subtraction, unary negation, let bindings, and constant-folding algebraic simplification rules using racket/match.',
        },
        {
          id: 'collections-hashes-sets-vectors',
          title: 'Immutable hashes, sets, vectors, strings, and bytes',
          summary:
            'Choosing the right data structure avoids O(n^2) list traps: use immutable hash tables (hash, hash-set, hash-ref) backed by persistent HAMTs for key-value maps, racket/set for membership and set algebra, vectors for O(1) indexed arrays, and bytes for binary protocols. Note that hash uses equal? by default, while hasheq compares keys by pointer identity (eq?) and is much faster for symbols. Never mutate literal quoted lists or vectors like \'(1 2 3)—they are immutable constants in Racket.',
          topics: ['immutable hash, hasheq, and hash-update', 'racket/set (set, set-union, set-intersect)', 'vectors and vector-ref vs lists', 'UTF-8 strings vs raw bytes', 'immutability of quoted literals'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(define (word-counts words)\n  (for/fold ([counts (hash)])\n            ([w (in-list words)])\n    (hash-update counts w add1 0)))\n\n(displayln (word-counts \'("a" "b" "a" "c" "a")))',
            caption: 'hash-update initializes missing keys with a default (0) and increments in one functional step.',
          },
          practice:
            'Build an inverted index over a list of tagged documents using immutable hashes and racket/set, supporting AND/OR tag queries without mutating any table.',
        },
        {
          id: 'modules-submodules-and-rackunit',
          title: 'Modules, submodules (module+ test/main), and RackUnit',
          summary:
            'Every file in Racket is a module whose exports are controlled strictly by provide and imports by require (with rename-in, prefix-in, and only-in). Submodules are a signature Racket superpower: placing (module+ test ...) inside a source file lets tests access private helper functions without exporting them, while (module+ main ...) runs only when the file is executed directly. Running raco test ./... discovers and executes every test submodule across a project automatically.',
          topics: ['provide and require combinators', 'module+ test for co-located unit tests', 'module+ main CLI entrypoints', 'rackunit check-equal?, check-exn, test-case', 'raco test discovery and execution'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(provide clamp)\n(define (clamp lo hi x) (max lo (min hi x)))\n\n(module+ test\n  (require rackunit)\n  (check-equal? (clamp 0 10 15) 10)\n  (check-equal? (clamp 0 10 -3) 0))',
            caption: 'module+ test keeps tests next to private helpers and is stripped from normal imports.',
          },
          practice:
            'Split a small project into two modules with explicit provide lists, add a module+ test suite using rackunit check-equal? and check-exn, and verify it passes under raco test.',
        },
        {
          id: 'ports-io-and-custodians',
          title: 'Ports, structured I/O, exceptions, and custodians',
          summary:
            'Racket unifies files, pipes, TCP sockets, and in-memory strings/bytes under input and output ports, allowing pure parsers to be tested against open-input-string without touching disk. Always wrap file access in call-with-input-file or call-with-output-file so handles close even when exceptions unwind via with-handlers. For long-lived services or plugin sandboxes, custodians group all opened ports, threads, and sockets so a single custodian-shutdown-all reclaims every resource deterministically.',
          topics: ['input/output ports and open-input-string', 'call-with-input-file and port->lines', 'with-handlers and exn:fail hierarchy', 'dynamic-wind cleanup guarantees', 'custodians and custodian-shutdown-all'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(require racket/port)\n\n(define (count-nonempty-lines in-port)\n  (for/sum ([line (in-lines in-port)]\n            #:when (positive? (string-length line)))\n    1))\n\n(count-nonempty-lines (open-input-string "a\\n\\nb\\n"))',
            caption: 'Accepting an input-port lets the same function run on files, sockets, and unit-test strings.',
          },
          practice:
            'Write a streaming CSV line-filter that accepts any input-port and output-port, handles malformed lines via with-handlers, and verifies cleanup under a dedicated custodian.',
        },
        {
          id: 'module-contracts-and-blame',
          title: 'Higher-order module contracts and blame assignment',
          summary:
            'Racket pioneered higher-order behavioral contracts (racket/contract), letting a module export rich specifications via (provide (contract-out [f (-> positive? (listof string?))])) that check arbitrary predicates—even on callback arguments and return values. When a contract fails, Racket assigns precise blame: blaming the caller if a bad argument crossed into the module, or blaming the module itself if it returned an invalid result. Watch out for contract overhead inside tight recursive functions—attach contracts at module boundaries rather than inner loops.',
          topics: ['contract-out and -> / ->i dependent contracts', 'listof, hash/c, and struct/c combinators', 'higher-order callback contracts', 'positive vs negative blame assignment', 'boundary placement to avoid inner-loop overhead'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(require racket/contract)\n\n(provide\n (contract-out\n  [deposit (-> (and/c real? positive?) real? real?)]))\n\n(define (deposit amount balance)\n  (+ balance amount))',
            caption: 'contract-out enforces invariants at module boundaries and pinpoints which party broke the deal.',
          },
          practice:
            'Export a binary-search function with a dependent ->i contract requiring a sorted vector and returning either #f or an index whose element matches the target, then trigger both caller and server blame.',
        },
        {
          id: 'typed-racket-and-occurrence-typing',
          title: 'Gradual static typing with Typed Racket',
          summary:
            'Switching the top line to #lang typed/racket opts a module into a rich static type system featuring union types (U Integer String False), parametric polymorphism, and occurrence typing—where an if branch testing (string? x) automatically narrows x to String in the true branch and excludes String in the false branch. Typed modules interoperate directly with untyped Racket modules, with the compiler automatically synthesizing runtime contracts at the boundary. Beware crossing typed/untyped boundaries in hot loops, because boundary contracts can dominate runtime.',
          topics: ['#lang typed/racket and : type annotations', 'union types (U A B) and Option patterns', 'occurrence typing narrowing via predicates', 'All parametric polymorphism', 'typed/untyped boundary contract cost'],
          snippet: {
            lang: 'racket',
            code: '#lang typed/racket\n\n(: label-length (-> (U String Integer False) Natural))\n(define (label-length x)\n  (cond [(string? x) (string-length x)]\n        [(integer? x) (string-length (number->string x))]\n        [else 0]))',
            caption: 'Occurrence typing tracks predicate tests in cond so each branch accesses type-safe operations.',
          },
          practice:
            'Port a 40-line untyped AST evaluator to #lang typed/racket using define-type unions and struct annotations, then import it from an untyped module and observe boundary contract checks.',
        },
      ],
      checkpoint:
        'Build a multi-module RackUnit-tested S-expression query engine with match-based evaluation, immutable hash indexing, boundary contract-out specs, and one interoperable #lang typed/racket module.',
    },
    {
      level: 'advanced',
      title: 'Continuations, concurrency, hygienic macros, syntax/parse, and phases',
      goal: 'Master Racket\'s control operators, green-thread concurrency with sync events, hygienic macro authoring with syntax/parse, and compile-time phase separation.',
      lessons: [
        {
          id: 'continuations-generators-and-control',
          title: 'Delimited continuations, prompts, and lazy generators',
          summary:
            'Racket exposes first-class delimited continuations (racket/control: call-with-continuation-prompt and call-with-composable-continuation), which capture a slice of the call stack as an ordinary invocable value. Rather than wrestling with raw call/cc—which captures the entire program and often leaks dynamic state—reach for delimited prompts or standard abstractions built on them, such as racket/generator (yield) and web-server send/suspend. Delimited control lets you implement coroutines, backtracking search, and algebraic effects directly in user libraries.',
          topics: ['call/cc vs delimited continuations', 'call-with-continuation-prompt and abort', 'racket/generator and yield', 'coroutines and backtracking search', 'dynamic parameters (make-parameter, parameterize)'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(require racket/generator)\n\n(define (in-tree-leaves tree)\n  (in-generator\n   (let walk ([t tree])\n     (if (pair? t) (begin (walk (car t)) (walk (cdr t))) (yield t)))))\n\n(for/list ([x (in-tree-leaves \'((1 . 2) . (3 . 4)))]) x)',
            caption: 'in-generator suspends a recursive tree walk on every yield without materializing an intermediate list.',
          },
          practice:
            'Implement a same-fringe comparison for two arbitrarily nested binary trees using two generators from racket/generator that terminates on the first mismatched leaf.',
        },
        {
          id: 'concurrency-threads-channels-sync-places',
          title: 'Green threads, channels, synchronizable events, and places',
          summary:
            'Racket provides lightweight green threads scheduled cooperatively/preemptively inside a single OS thread, coordinated via CML-style synchronizable events (sync, wrap-evt, alarm-evt, channel-put-evt, thread-dead-evt). Because every blocking operation is a first-class event, sync cleanly races a channel receive against a timeout or cancellation signal without busy waiting. When you need true multicore CPU parallelism across OS cores, spawn places (racket/place), which run isolated Racket VMs communicating via message channels.',
          topics: ['thread, channel, and async-channel', 'CML synchronizable events (sync, handle-evt)', 'alarm-evt timeouts and race patterns', 'semaphores and custodians for thread cleanup', 'racket/place for multicore parallelism'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(define ch (make-channel))\n(thread (lambda () (sleep 0.05) (channel-put ch \'done)))\n\n(define res\n  (sync (handle-evt ch (lambda (v) (list \'ok v)))\n        (handle-evt (alarm-evt (+ (current-inexact-milliseconds) 200))\n                    (lambda (_) \'timeout))))',
            caption: 'sync composes channel I/O and deadline timers into a single non-polling wait.',
          },
          practice:
            'Build a bounded worker pool using threads, channels, and sync with per-job alarm-evt timeouts and a clean shutdown event.',
        },
        {
          id: 'hygienic-macros-syntax-rules',
          title: 'Hygienic macros with syntax-rules and syntax objects',
          summary:
            'Unlike C preprocessor text substitution or unhygienic Lisp defmacro, Racket macros transform syntax objects that carry lexical scope metadata and source line/column locations. define-syntax-rule and syntax-rules rewrite patterns declaratively while preserving hygiene automatically—variables introduced inside a macro expansion never accidentally capture caller bindings, and free references inside the macro always resolve to the macro\'s definition site. Inspect expansions directly in DrRacket\'s Macro Stepper or via expand in the REPL.',
          topics: ['define-syntax-rule and syntax-rules', 'syntax objects and source-location tracking', 'lexical hygiene preventing variable capture', 'ellipsis (...) pattern and template matching', 'DrRacket Macro Stepper and syntax->datum'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(define-syntax-rule (while cond-expr body ...)\n  (let loop ()\n    (when cond-expr\n      body ...\n      (loop))))\n\n(let ([n 3])\n  (while (> n 0) (displayln n) (set! n (sub1 n))))',
            caption: 'Hygiene ensures the internal identifier loop cannot shadow a caller\'s variable named loop.',
          },
          practice:
            'Write hygienic syntax-rules macros for unless, or-default, and a swap! form, verifying with a caller variable named tmp that no variable capture occurs.',
        },
        {
          id: 'industrial-macros-syntax-parse',
          title: 'Industrial macro authoring with syntax/parse',
          summary:
            'When macros grow beyond simple templates, syntax/parse (from syntax/parse/define) replaces brittle syntax-case error checks with declarative grammar specifications and reusable syntax classes (id, expr, nat, keyword). A single syntax/parse definition validates structure, rejects duplicate keywords, and emits pinpoint syntax errors highlighting the exact offending sub-expression in the user\'s editor. Treating macro inputs like a formal grammar is what makes Racket DSLs feel like built-in language features.',
          topics: ['define-syntax-parse-rule and syntax-parse', 'built-in syntax classes (id, expr, nat, str)', 'custom define-syntax-class definitions', 'keyword (~seq, ~optional, ~once) patterns', 'automatic source-pinned syntax errors'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(require (for-syntax racket/base syntax/parse))\n\n(define-syntax (define-enum stx)\n  (syntax-parse stx\n    [(_ name:id (variant:id ...+))\n     #\'(define name \'(variant ...))]))\n\n(define-enum color (red green blue))',
            caption: 'syntax/parse rejects non-identifiers or empty variant lists at compile time with exact spans.',
          },
          practice:
            'Write a syntax/parse macro define-record that checks field names are distinct identifiers, accepts an optional #:mutable keyword, and reports clear compile-time errors on invalid forms.',
        },
        {
          id: 'phase-separation-and-for-syntax',
          title: 'Phase separation: compile-time vs run-time bindings',
          summary:
            'Racket enforces strict phase separation: runtime code lives at phase 0, macro transformers execute at phase 1 (imported via (require (for-syntax ...)) and defined via begin-for-syntax), and macros that generate macros live at phase 2. Separating phases guarantees that compiling a module produces deterministic, reproducible bytecode independent of prior REPL state or module load order. A classic error is calling a regular phase-0 helper inside a macro body—move compile-time helpers into begin-for-syntax or a separate module required for-syntax.',
          topics: ['phase 0 (runtime) vs phase 1 (compile time)', '(require (for-syntax ...))', 'begin-for-syntax helper definitions', 'separate compilation determinism', 'define-for-syntax and syntax-local-value'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(require (for-syntax racket/base))\n\n(begin-for-syntax\n  (define (loud-id stx)\n    (datum->syntax stx (string->symbol (string-upcase (symbol->string (syntax-e stx)))))))\n\n(define-syntax (def-loud stx)\n  (syntax-case stx () [(_ id val) #`(define #,(loud-id #\'id) val)]))',
            caption: 'Helper functions called during macro expansion must live at phase 1 via begin-for-syntax.',
          },
          practice:
            'Build a compile-time lookup table in a phase-1 helper module that a macro queries via syntax-local-value to validate field names during compilation.',
        },
        {
          id: 'generics-classes-and-units',
          title: 'Extensible polymorphism with racket/generic, classes, and units',
          summary:
            'Beyond functional ADTs, Racket offers three distinct modularity tools: racket/generic (define-generics) attaches protocol methods directly to structs via #:methods gen:foo without wrapping; racket/class provides single-inheritance classes, interfaces, and mixins powering DrRacket\'s GUI toolkit; and racket/unit implements first-class, linkable components with explicit import/export signatures. Reach for racket/generic first for clean, extensible data protocols like custom printing (gen:custom-write) or dictionary behavior (gen:dict).',
          topics: ['racket/generic and define-generics', 'gen:custom-write, gen:equal+hash, gen:dict', 'racket/class, interface, and mixins', 'racket/unit first-class linked components', 'choosing structs + generics over deep OOP'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(require racket/generic)\n\n(define-generics area-able (area area-able))\n\n(struct circle (r) #:transparent\n  #:methods gen:area-able\n  [(define (area c) (* 3.14159 (circle-r c) (circle-r c)))])',
            caption: 'racket/generic dispatches polymorphically across any struct implementing the generic interface.',
          },
          practice:
            'Define a gen:serializable generic interface implemented by two structs plus a custom gen:custom-write printer, testing polymorphic dispatch across a heterogeneous list.',
        },
      ],
      checkpoint:
        'Build a concurrent task-pipeline DSL using syntax/parse for declarative stage wiring, racket/generator for streaming stages, and sync/channel/alarm-evt for bounded timeouts and shutdown.',
    },
    {
      level: 'expert',
      title: 'Language-oriented programming, expander internals, Chez CS, profiling, and FFI',
      goal: 'Author complete #lang languages with custom readers, understand sets-of-scopes expansion, profile and unbox hot paths on Racket CS, bind C libraries, and ship raco packages.',
      lessons: [
        {
          id: 'building-custom-langs-reader-expander',
          title: 'Building a #lang: custom readers, #%module-begin, and #%app',
          summary:
            'A #lang in Racket is simply a collection providing a reader (converting characters into syntax objects via read-syntax) and an expander module exporting core interposition points: #%module-begin wraps the entire file, #%app intercepts every function call, #%datum wraps literals, and #%top handles unbound identifiers. By overriding just those four hooks—often with syntax/module-reader—you can turn arbitrary text (a circuit netlist, a state machine, or a typed arithmetic syntax) into a first-class language with DrRacket syntax checking and source-level stack traces.',
          topics: ['syntax/module-reader and read-syntax', '#%module-begin whole-module transformation', '#%app, #%datum, and #%top interposition points', 'brag / parser-tools lexers and parsers', 'DrRacket colorer and Check Syntax integration'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(provide (except-out (all-from-out racket/base) #%module-begin)\n         (rename-out [my-module-begin #%module-begin]))\n\n(define-syntax-rule (my-module-begin expr ...)\n  (#%plain-module-begin (displayln expr) ...))',
            caption: 'Overriding #%module-begin lets a custom #lang intercept and rewrite every top-level form.',
          },
          practice:
            'Create a minimal #lang calc collection using syntax/module-reader that overrides #%module-begin and #%datum to print each expression alongside its evaluated result with accurate source spans.',
        },
        {
          id: 'expander-sets-of-scopes-and-local-expand',
          title: 'Macro expander internals: sets of scopes and local-expand',
          summary:
            'Racket\'s macro expander (designed by Matthew Flatt) tracks binding hygiene via "sets of scopes": every binding site and macro introduction paints syntax objects with a fresh scope tag, and an identifier resolves to the binding whose scope set is the largest subset of the identifier\'s own scopes. Understanding scopes, make-syntax-introducer, and local-expand lets you write type checkers (like Turnstile), whole-module static analyzers, and mutually recursive DSL blocks that cooperate seamlessly with ordinary Racket macros.',
          topics: ['sets-of-scopes hygiene model', 'make-syntax-introducer and syntax-local-introduce', 'local-expand partial expansion', 'define-syntax + syntax-local-value metadata', 'macro-based type checking (Turnstile pattern)'],
          practice:
            'Use local-expand inside a custom #%module-begin macro to expand a block of definitions, collect all bound variable names at compile time, and reject unused bindings as a syntax error.',
        },
        {
          id: 'racket-cs-chez-bytecode-and-decompile',
          title: 'Racket CS (Chez Scheme backend) and inspecting compiled code',
          summary:
            'Modern Racket runs on Racket CS, compiling expanded core Racket through the linklet layer down to Chez Scheme and native machine code (x86-64, ARM64, RISC-V). Running raco make precompiles modules to .zo bytecode, and raco decompile lets you inspect the optimized core/linklet representation to confirm whether closures were inlined, contracts were hoisted, or arithmetic stayed generic. Remember that macro expansion happens once during raco make, so heavy compile-time computation pays zero runtime cost.',
          topics: ['Racket CS architecture (expander -> linklets -> Chez Scheme)', 'raco make bytecode compilation (.zo)', 'raco decompile inspecting lowered forms', 'inlining, closure conversion, and cross-module optimization', 'compile-time expansion cost vs runtime speed'],
          practice:
            'Compile two variants of a numeric loop (generic + vs racket/flonum fl+) with raco make, inspect both via raco decompile, and identify the exact primitive operations emitted.',
        },
        {
          id: 'profiling-flonums-and-unboxed-performance',
          title: 'Profiling with raco profile, contract-profile, and flonum unboxing',
          summary:
            'Before micro-optimizing Racket, profile with raco profile (statistical sampling) or contract-profile (to spot expensive higher-order contract wrappers), and disable errortrace when benchmarking because instrumentation adds steep overhead. In numerical kernels, switching generic arithmetic and lists to racket/flonum (fl+, fl*, flvector) or racket/fixnum (fx+, fxvector) lets Chez Scheme keep IEEE floats and fixnums unboxed in CPU registers—often delivering an order-of-magnitude speedup while preserving safety.',
          topics: ['raco profile statistical CPU profiler', 'contract-profile diagnosing boundary bottlenecks', 'racket/flonum and flvector unboxing', 'racket/fixnum (fx+) and unsafe-ops hazards', 'time macro (cpu, real, gc milliseconds)'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(require racket/flonum)\n\n(define (dot-product a b)\n  (for/fold ([acc 0.0])\n            ([i (in-range (flvector-length a))])\n    (fl+ acc (fl* (flvector-ref a i) (flvector-ref b i)))))',
            caption: 'flvector and fl+/fl* allow Racket CS to unbox floating-point loops directly into registers.',
          },
          practice:
            'Benchmark a 1,000,000-element dot product using lists, generic vectors, and flvectors via (time ...) and raco profile, comparing cpu time and GC pause milliseconds.',
        },
        {
          id: 'c-ffi-unsafe-and-memory-lifetimes',
          title: 'Foreign Function Interface (ffi/unsafe) and GC lifetimes',
          summary:
            'Racket\'s ffi/unsafe library binds shared C libraries (.so/.dylib/.dll) directly from Racket code using libffi—requiring zero C glue code or compilation step. Declare C signatures with (_fun _double _double -> _double) and struct layouts with define-cstruct, using ffi-lib and define-ffi-definer. Pay close attention to memory ownership: pointers passed to C may be moved by Racket\'s generational copying GC unless allocated with \'atomic-interior or \'raw and freed explicitly via register-finalizer.',
          topics: ['ffi/unsafe, ffi-lib, and define-ffi-definer', '_fun signatures and _cstruct layouts', 'GC moving pointers vs atomic-interior / raw allocation', 'register-finalizer and custodians for C handles', 'blocking C calls and #:blocking? #t'],
          snippet: {
            lang: 'racket',
            code: '#lang racket/base\n(require ffi/unsafe ffi/unsafe/define)\n\n(define-ffi-definer define-m (ffi-lib "libm" \'("6" #f)))\n(define-m c-hypot (_fun _double _double -> _double)\n  #:c-id hypot)\n\n(displayln (c-hypot 3.0 4.0))',
            caption: 'ffi/unsafe calls C shared-library symbols directly with no external C wrapper file.',
          },
          practice:
            'Bind two functions from libc or libm (or a tiny compiled C shared library) using define-ffi-definer, passing a _cstruct and verifying clean release with a finalizer.',
        },
        {
          id: 'packages-raco-pkg-and-scribble',
          title: 'Packaging with raco pkg, info.rkt, and Scribble documentation',
          summary:
            'Production Racket code ships as collections configured by info.rkt (declaring deps, build-deps, scribblings, and raco subcommands) and installed locally via raco pkg install --link. Racket\'s documentation language, Scribble (#lang scribble/manual), renders cross-linked HTML and PDF manuals directly from prose mixed with @racket[...] code references that link automatically into official API docs. Run raco setup --check-pkg-deps to catch missing dependency declarations before publishing to pkgs.racket-lang.org.',
          topics: ['info.rkt collection metadata and deps', 'raco pkg install --link and raco setup', 'raco setup --check-pkg-deps auditing', '#lang scribble/manual prose and @defproc', 'raco exe and raco distribute standalone binaries'],
          practice:
            'Turn a multi-module project into a local package with info.rkt, write a short Scribble manual documenting two exported functions with @defproc, and verify raco setup --check-pkg-deps passes cleanly.',
        },
      ],
      checkpoint:
        'Ship a raco-installable package implementing a custom #lang DSL with syntax/parse source-located diagnostics, RackUnit tests, Scribble docs, and a raco profile performance check.',
    },
  ],
  projects: [
    {
      id: 'exact-rational-recipe-scaler',
      title: 'Exact rational recipe and unit converter CLI',
      level: 'foundation',
      pitch:
        'Scale ingredient ratios and unit conversions using Racket\'s exact rational numeric tower so 1/3 cup doubled or divided by 4 never drifts into 0.3333333. Format output cleanly as mixed fractions and validate negative inputs.',
      skills: ['exact rationals', 'structs and cond', 'formatted I/O'],
      milestones: [
        'Model ingredients with transparent structs holding exact rational quantities and unit symbols',
        'Implement exact unit conversions and mixed-fraction formatting (e.g., 7/4 -> 1 3/4)',
        'Reject invalid fractions and zero/negative serving counts with clean error messages',
      ],
    },
    {
      id: 'symbolic-differentiator',
      title: 'Symbolic algebra differentiator and simplifier',
      level: 'foundation',
      pitch:
        'Represent mathematical expressions as S-expression trees and write recursive rules for product, chain, and power differentiation followed by algebraic simplification. Print step-by-step reductions in the REPL.',
      skills: ['S-expressions', 'structural recursion', 'higher-order helpers'],
      milestones: [
        'Implement derivative rules for constants, variables, sums, products, and powers',
        'Write a fixed-point simplifier eliminating (+ x 0), (* x 1), and (* x 0)',
        'Test equivalence by numerically evaluating original and simplified derivatives at sample points',
      ],
    },
    {
      id: 'match-json-parser-formatter',
      title: 'Recursive-descent JSON parser and pretty-printer',
      level: 'core',
      pitch:
        'Parse UTF-8 JSON directly from any Racket input-port into native hashes, lists, strings, booleans, and exact/inexact numbers, then pretty-print it with configurable indentation. Verify round-trip fidelity in module+ test with RackUnit.',
      skills: ['input ports', 'racket/match', 'RackUnit testing'],
      milestones: [
        'Tokenize and parse strings with Unicode escapes, arrays, objects, and numbers from a port',
        'Report exact line and column numbers on malformed JSON using port-next-location',
        'Add a module+ test suite checking valid fixtures, edge numbers, and error cases under raco test',
      ],
    },
    {
      id: 'contracted-markdown-site-gen',
      title: 'Contracted static site generator with immutable indexes',
      level: 'core',
      pitch:
        'Convert a directory of Markdown notes with metadata headers into linked HTML pages using immutable hashes, racket/set tag indexes, and strict contract-out module boundaries. Keep rendering pure and isolate filesystem I/O.',
      skills: ['contract-out boundaries', 'immutable hashes and sets', 'multi-module layout'],
      milestones: [
        'Separate pure frontmatter/body parsing from filesystem reading via ports',
        'Attach contract-out specifications to the renderer and index builder modules',
        'Verify broken metadata triggers clear caller blame and passes raco test across fixtures',
      ],
    },
    {
      id: 'typed-racket-ledger',
      title: 'Gradually typed double-entry accounting ledger',
      level: 'core',
      pitch:
        'Model accounts, postings, and balanced transactions in #lang typed/racket using exact rationals and occurrence typing, while exposing an untyped CLI driver module. Prove every committed transaction sums to zero.',
      skills: ['Typed Racket', 'occurrence typing', 'exact arithmetic'],
      milestones: [
        'Encode posting types and validation errors as Typed Racket union types',
        'Enforce zero-sum transaction balance and multi-currency conversion rules',
        'Wire an untyped CLI entrypoint and verify boundary contracts reject malformed postings',
      ],
    },
    {
      id: 'delimited-coroutine-scheduler',
      title: 'Cooperative coroutine scheduler with delimited continuations',
      level: 'advanced',
      pitch:
        'Build a tiny round-robin task scheduler and async-style yield/await library from scratch using racket/control prompts and composable continuations. Demonstrate non-blocking interleaved producer/consumer tasks without OS threads.',
      skills: ['delimited continuations', 'racket/control prompts', 'queues and closures'],
      milestones: [
        'Implement spawn, yield, and run-scheduler using call-with-continuation-prompt',
        'Add cooperative message channels that suspend senders/receivers inside the scheduler',
        'Test deterministic interleaving and exception propagation inside a RackUnit suite',
      ],
    },
    {
      id: 'concurrent-sync-crawler',
      title: 'Concurrent link checker with sync events and custodians',
      level: 'advanced',
      pitch:
        'Crawl local HTML trees or mock HTTP endpoints concurrently using Racket green threads, bounded channels, and sync with alarm-evt deadlines. Isolate each crawl session under its own custodian so cancellation leaks zero sockets or threads.',
      skills: ['green threads and channels', 'sync and alarm-evt', 'custodians'],
      milestones: [
        'Implement a bounded worker pool deduplicating visited URLs via a coordinator thread',
        'Race fetch operations against per-request alarm-evt timeouts using sync',
        'Verify custodian-shutdown-all terminates runaway workers cleanly in automated tests',
      ],
    },
    {
      id: 'syntax-parse-fsm-dsl',
      title: 'Compile-time validated state-machine macro DSL',
      level: 'advanced',
      pitch:
        'Use syntax/parse and phase-1 helpers to define a declarative define-fsm macro that checks all transition targets exist at compile time and compiles states into tail-recursive functions. Emit editor-pinned syntax errors for unreachable or undefined states.',
      skills: ['syntax/parse', 'phase-1 validation', 'tail-call compilation'],
      milestones: [
        'Design syntax classes for states, events, and transitions with duplicate detection',
        'Validate at compile time that every transition references a declared state',
        'Generate tail-recursive dispatch code and test compile-time failures with syntax/macro-testing',
      ],
      stretch: 'Emit a Graphviz DOT diagram of the validated state machine automatically at expansion time.',
    },
    {
      id: 'custom-lang-circuit-sim',
      title: 'Custom #lang digital circuit description and simulator',
      level: 'expert',
      pitch:
        'Author a complete #lang circuit language with a custom reader and #%module-begin expander that parses gate netlists, rejects combinational cycles or duplicate pin names at expansion time, and simulates signal propagation. Package it with info.rkt and Scribble docs.',
      skills: ['#lang reader and expander', 'syntax/parse diagnostics', 'raco pkg and Scribble'],
      milestones: [
        'Implement read-syntax and #%module-begin preserving exact source spans on every wire',
        'Detect duplicate pins and illegal feedback loops during macro expansion',
        'Package with info.rkt, RackUnit language tests, and a Scribble manual verified by raco setup',
      ],
    },
    {
      id: 'flvector-ffi-signal-bench',
      title: 'Unboxed flvector DSP kernel with C FFI verification',
      level: 'expert',
      pitch:
        'Implement an FFT or FIR audio filter in pure Racket using flvectors and fl+/fl*, audit the lowered code with raco decompile, and cross-check outputs and speed against a C library bound via ffi/unsafe. Document CPU and GC profiles with raco profile.',
      skills: ['racket/flonum unboxing', 'raco decompile and profile', 'ffi/unsafe'],
      milestones: [
        'Write both a naive list implementation and an unboxed flvector implementation',
        'Bind a reference C implementation through ffi/unsafe with safe memory handling',
        'Compare raco profile, GC time, and raco decompile output across all three versions',
      ],
    },
  ],
  books: [
    {
      title: 'How to Design Programs (2nd Edition)',
      author: 'Matthias Felleisen, Robert Bruce Findler, Matthew Flatt, and Shriram Krishnamurthi',
      kind: 'book',
      free: true,
      url: 'https://htdp.org/',
      note: 'Foundational systematic program design text built around Racket teaching languages.',
    },
    {
      title: 'The Racket Guide',
      author: 'Matthew Flatt and PLT',
      kind: 'book',
      free: true,
      url: 'https://docs.racket-lang.org/guide/',
      note: 'Official, thorough tour covering modules, contracts, continuations, macros, and custom #langs.',
    },
    {
      title: 'Beautiful Racket',
      author: 'Matthew Butterick',
      kind: 'book',
      free: true,
      url: 'https://beautifulracket.com/',
      note: 'Hands-on guide to language-oriented programming: building readers, expanders, and DSLs in Racket.',
    },
    {
      title: 'Realm of Racket',
      author: 'Matthias Felleisen, Conrad Barski, et al.',
      kind: 'book',
      note: 'Accessible, game-driven introduction to functional programming, recursion, and structs in Racket.',
    },
  ],
  resources: [
    {
      title: 'Racket official documentation',
      kind: 'docs',
      url: 'https://docs.racket-lang.org/',
      free: true,
      note: 'Complete searchable Reference, Guide, Typed Racket docs, and syntax/parse manuals.',
    },
    {
      title: 'Racket Package Catalog',
      kind: 'tool',
      url: 'https://pkgs.racket-lang.org/',
      free: true,
      note: 'Community package index installable via raco pkg install.',
    },
    {
      title: 'Exercism Racket track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/racket',
      free: true,
      note: 'Progressive exercises with RackUnit suites and functional mentoring.',
    },
  ],
}
