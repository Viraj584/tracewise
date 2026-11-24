import type { Language } from '../schema'

export const language: Language = {
  id: 'clojure',
  name: 'Clojure',
  family: 'jvm',
  year: 2007,
  creators: 'Rich Hickey',
  paradigms: ['functional', 'data-oriented', 'Lisp', 'concurrent'],
  typing: 'dynamic, strong (with optional spec/Malli schemas)',
  usedFor: ['data-intensive JVM backends', 'distributed analytics and stream processing', 'interactive REPL-driven tooling and CLIs (Babashka)', 'full-stack web apps with ClojureScript'],
  tagline: 'Model evolving software as pure transformations over persistent, structurally shared data at a live REPL.',
  hello: {
    lang: 'clojure',
    code: '(println "Hello from Clojure")',
  },
  visual: 'functional-pipeline',
  related: ['common-lisp', 'java', 'elixir', 'haskell', 'scala'],
  stages: [
    {
      level: 'foundation',
      title: 'REPL-driven S-expressions, persistent data, destructuring, and threading',
      goal: 'Evaluate forms interactively in a live REPL and transform immutable vectors, maps, and sets cleanly using destructuring and threading macros.',
      lessons: [
        {
          id: 'repl-s-expressions-and-truthiness',
          title: 'Prefix S-expressions, REPL-driven flow, and Clojure truthiness',
          summary:
            'Clojure programs are written directly as Lisp data structures (S-expressions) where the first element of a list names the function, macro, or special form—eliminating operator precedence ambiguity completely. Rather than restarting the JVM after every edit, connect your editor to a running nREPL process and evaluate individual forms live. Only nil and false are falsy in Clojure: 0, "", and empty collections []/{} are all truthy, so use (when (seq xs) ...) to test whether a collection has elements.',
          topics: ['prefix S-expressions and reader literals', 'live editor-connected REPL workflow', 'truthiness: only nil and false are falsy', 'if, when, cond, and case branching', 'do blocks for side effects'],
          snippet: {
            lang: 'clojure',
            code: '(defn classify-temp [c]\n  (cond\n    (<= c 0)  :freezing\n    (< c 25)  :mild\n    :else     :hot))\n\n(classify-temp 18) ; => :mild',
            caption: 'cond evaluates predicate-result pairs top-to-bottom with :else as a truthy keyword fallback.',
          },
          practice:
            'Start a Clojure REPL with clj, test truthiness of 0, "", [], {}, nil, and false using boolean, and write a multi-branch cond classifier returning namespaced keywords.',
        },
        {
          id: 'persistent-collections-and-keywords',
          title: 'Persistent vectors, maps, sets, lists, and namespaced keywords',
          summary:
            'Clojure elevates four immutable, structurally shared collections to literal syntax: vectors [1 2], hash maps {:a 1}, hash sets #{:x :y}, and lists \'(1 2), plus commas treated purely as whitespace. Keywords (:port, :user/email) double as lookup functions ((:port cfg 8080)), maps act as functions of keys, and sets act as membership predicates. Watch how conj adapts polymorphically for O(1) efficiency: it appends to the END of a vector but prepends to the FRONT of a list.',
          topics: ['vectors [], maps {}, sets #{}, lists \'()', 'namespaced keywords (:order/total)', 'keywords, maps, and sets as functions', 'conj polymorphic insertion (end vs front)', 'assoc, dissoc, get, get-in, contains?'],
          snippet: {
            lang: 'clojure',
            code: '(def cfg {:host "localhost" :port 5432})\n(:port cfg 8080)                  ; => 5432\n(conj [:north :east] :west)       ; => [:north :east :west]\n(conj \'(:north :east) :west)      ; => (:west :north :east)',
            caption: 'Every update returns a new persistent collection sharing unchanged internal nodes.',
          },
          practice:
            'Model a transit route catalog as a vector of maps with namespaced keywords, querying missing keys with defaults and confirming that conj/assoc leave original collections unchanged.',
        },
        {
          id: 'let-defn-and-destructuring',
          title: 'Lexical let bindings, multi-arity defn, and pervasive destructuring',
          summary:
            'Local bindings are introduced sequentially with let [a 3 b (* a 2)] and functions with defn, supporting multi-arity signatures and variadic & rest arguments. Clojure\'s destructuring works identically inside let, defn, and loop: unpack nested vectors positionally ([head & tail]) and extract map fields cleanly with {:keys [qty price] :or {qty 1} :as item} so functions declare exactly the keys they depend on while allowing extra data to pass untouched.',
          topics: ['sequential lexical let bindings', 'multi-arity and variadic (& args) defn', 'associative destructuring (:keys, :or, :as)', 'sequential destructuring ([a b & more])', 'namespaced keyword destructuring (:order/keys)'],
          snippet: {
            lang: 'clojure',
            code: '(defn line-total\n  [{:keys [qty price] :or {qty 1}}]\n  (* qty price))\n\n(line-total {:sku "A1" :price 12.5 :qty 3}) ; => 37.5',
            caption: 'Map destructuring reads only the keys it needs while providing clean defaults via :or.',
          },
          practice:
            'Write a multi-arity pricing function using :keys, :or defaults, and :as whole-map binding that computes line totals and applies optional discount coupons.',
        },
        {
          id: 'seq-abstraction-and-nil-punning',
          title: 'The uniform ISeq abstraction and idiomatic nil punning',
          summary:
            'Almost every sequence function in clojure.core (map, filter, remove, keep, some, take, drop, partition) operates on the single ISeq abstraction (first, rest, cons), letting the exact same pipeline process vectors, maps (as [k v] MapEntry pairs), sets, strings, and Java arrays uniformly. Embracing nil punning—where (seq []) returns nil and core functions tolerate nil gracefully—eliminates defensive null checks; remember to write (when (seq xs) ...) instead of (not (empty? xs)).',
          topics: ['ISeq (first, rest, next, seq)', 'nil punning and (when (seq xs) ...)', 'map, filter, remove, keep, mapcat', 'some as predicate search vs contains? trap', 'treating maps as sequences of [k v] entries'],
          snippet: {
            lang: 'clojure',
            code: '(defn active-emails [users]\n  (->> users\n       (filter :active?)\n       (keep :email)\n       (into #{})))\n\n(active-emails [{:active? true :email "a@x.io"} {:active? true}]) ; => #{"a@x.io"}',
            caption: 'keep maps and drops nil results in a single pass—cleaner than chaining map and filter.',
          },
          practice:
            'Demonstrate the classic (contains? [10 20 30] 20) index-vs-value trap in the REPL, then use sets and some to test membership and extract non-nil attributes with keep.',
        },
        {
          id: 'threading-macros-and-nested-updates',
          title: 'Threading pipelines (->, ->>, some->) and nested path updates',
          summary:
            'Deeply nested Lisp calls read inside-out, so Clojure provides threading macros that rewrite flat top-to-bottom pipelines at compile time: thread-first (->) inserts each result as the FIRST argument (matching map/record functions like assoc, update, dissoc), thread-last (->>) inserts as the LAST argument (matching sequence functions like filter, map, reduce), and some-> / some->> short-circuit cleanly on nil. Update deeply nested immutable maps cleanly with assoc-in and update-in.',
          topics: ['thread-first (->) for map/object transforms', 'thread-last (->>) for sequence pipelines', 'nil-short-circuiting some-> and some->>', 'as-> for mixed-position pipelines', 'assoc-in, update-in, and get-in path updates'],
          snippet: {
            lang: 'clojure',
            code: '(-> {:user {:name "ada" :visits 1}}\n    (update-in [:user :visits] inc)\n    (assoc-in [:user :role] :admin))\n\n(->> (range 1 10) (filter odd?) (map #(* % %)) vec)',
            caption: '-> fits map transformations cleanly while ->> aligns naturally with sequence operations.',
          },
          practice:
            'Rewrite a deeply nested 6-call expression into clean -> and ->> pipelines, then build a nil-safe lookup pipeline using some-> that handles missing nested keys without throwing.',
        },
        {
          id: 'reduce-frequencies-and-edn',
          title: 'Reductions (reduce, reduce-kv, group-by) and safe EDN reading',
          summary:
            'When building indexes, totals, or inverted maps in a single pass, reach for reduce, reduce-kv (avoiding MapEntry allocation on maps), reduced (early short-circuit exit), frequencies, and group-by—always supplying an explicit initial accumulator so empty inputs return a predictable value. Persist and read structured Clojure data as EDN (Extensible Data Notation) using clojure.edn/read-string, NEVER clojure.core/read-string on external input because core read-string supports code-executing reader macros.',
          topics: ['reduce, reduce-kv, and reduced early exit', 'group-by and frequencies single-pass aggregations', 'inverting mappings cleanly with reduce', 'EDN (Extensible Data Notation) format', 'clojure.edn/read-string vs unsafe core/read-string'],
          snippet: {
            lang: 'clojure',
            code: '(require \'[clojure.edn :as edn])\n\n(def events (edn/read-string "[{:site :east :n 3} {:site :west :n 5} {:site :east :n 2}]"))\n(reduce (fn [acc {:keys [site n]}] (update acc site (fnil + 0) n)) {} events)\n; => {:east 5, :west 5}',
            caption: 'fnil turns a missing-key nil into 0 automatically during immutable map accumulation.',
          },
          practice:
            'Read an EDN file of transit routes via clojure.edn/read-string and invert it into a stop -> #{routes} index using reduce and fnil.',
        },
      ],
      checkpoint:
        'Build a Clojure script that reads an EDN invoice-and-shipment dataset via clojure.edn/read-string, reconciles discrepancies using destructuring, threading macros, group-by, and reduce, and outputs canonical EDN.',
    },
    {
      level: 'core',
      title: 'loop/recur, laziness pitfalls, deps.edn, Java interop, and spec/Malli',
      goal: 'Build multi-namespace deps.edn projects with clojure.test, safe lazy I/O realization, clean JVM interop, and boundary data validation.',
      lessons: [
        {
          id: 'loop-recur-and-trampoline',
          title: 'Constant-stack recursion with loop/recur and trampoline',
          summary:
            'Because JVM bytecode has no native tail-call instruction, plain recursive calls consume a stack frame per step and throw StackOverflowError around ~10,000 frames. Clojure solves self-recursion cleanly with recur (targeting either the enclosing defn or an explicit loop [...] binding), which the compiler verifies is in true tail position and compiles down to a tight JVM jump loop. For mutually recursive state machines, return zero-arg thunks wrapped in (trampoline f args).',
          topics: ['JVM stack-limit and why recur exists', 'loop [...] / recur zero-stack iteration', 'compile-time tail-position verification', 'mutual recursion with trampoline', 'choosing reduce/transduce before raw loop/recur'],
          snippet: {
            lang: 'clojure',
            code: '(defn gcd [a b]\n  (loop [x (abs a) y (abs b)]\n    (if (zero? y)\n      x\n      (recur y (rem x y)))))\n\n(gcd 1071 462) ; => 21',
            caption: 'loop/recur compiles directly to a register-reusing JVM jump with zero stack growth.',
          },
          practice:
            'Implement an iterative binary search over a sorted vector using loop/recur plus a two-state mutually recursive parser driven by trampoline, testing on 500,000 steps.',
        },
        {
          id: 'lazy-seqs-chunking-and-with-open',
          title: 'Lazy sequences, head retention, chunking, and with-open safety',
          summary:
            'Core functions like map, filter, iterate, and line-seq produce lazy sequences computed on demand, letting you represent infinite streams cleanly—but watch three real-world traps. First, returning an unrealized lazy seq out of (with-open [r (io/reader path)] (map parse (line-seq r))) fails later with Stream closed; realize or reduce inside with-open using doall/into/reduce! Second, holding a local reference to the head of a huge lazy seq prevents GC from reclaiming consumed nodes (head retention). Third, Clojure evaluates many lazy seqs in 32-element chunks, so never rely on side effects firing strictly one element at a time.',
          topics: ['lazy-seq, iterate, cycle, line-seq', 'with-open + unrealized lazy seq Stream closed trap', 'avoiding head retention OOM leaks', '32-element chunked sequences and side effects', 'dorun, doall, and run! for eager side effects'],
          snippet: {
            lang: 'clojure',
            code: '(require \'[clojure.java.io :as io])\n\n(defn count-error-lines [path]\n  (with-open [r (io/reader path)]\n    (->> (line-seq r)\n         (filter #(clojure.string/includes? % "ERROR"))\n         count))) ; eager count finishes BEFORE with-open closes r',
            caption: 'Reducing eagerly with count or into inside with-open streams huge files in constant memory.',
          },
          practice:
            'Reproduce the Stream closed bug by returning a lazy line-seq outside with-open, then fix it by reducing inside with-open and verifying constant memory on a 500,000-line generated file.',
        },
        {
          id: 'deps-edn-namespaces-and-clojure-test',
          title: 'deps.edn, namespaces, clojure.test, and clj-kondo linting',
          summary:
            'Modern Clojure projects use tools.deps (deps.edn and the clj/clojure CLI) to declare Maven/Clojars and git-SHA dependencies alongside composable aliases (:test, :dev, :build). Structure each file around an (ns my-app.core (:require [clojure.string :as str])) form matching its directory path (underscores on disk, hyphens in namespace names!). Verify behavior with clojure.test (deftest, testing, is, are) and catch unused bindings, arity bugs, and shadowed vars instantly with clj-kondo.',
          topics: ['deps.edn :paths, :deps, and :aliases', 'ns :require (:as, :refer) and :import', 'file path underscores vs namespace hyphens', 'clojure.test (deftest, testing, is, are, use-fixtures)', 'clj-kondo fast static linting'],
          snippet: {
            lang: 'clojure',
            code: '(ns billing.core-test\n  (:require [clojure.test :refer [deftest is testing]]\n            [billing.core :as billing]))\n\n(deftest invoice-total-test\n  (testing "applies quantity defaults cleanly"\n    (is (= 25.0 (billing/line-total {:price 25.0})))))',
            caption: 'Keep tests in test/ mirroring src/ namespaces and run them live from the REPL or CLI.',
          },
          practice:
            'Create a deps.edn project with src/ and test/ trees, write two namespaces with a clojure.test suite using testing/are, and run clj-kondo to verify zero lint warnings.',
        },
        {
          id: 'higher-order-combinators',
          title: 'Higher-order composition: partial, comp, juxt, memoize, and fnil',
          summary:
            'Because Clojure functions take immutable data cleanly, small higher-order combinators eliminate repetitive anonymous lambdas: comp chains functions right-to-left, partial fixes leading arguments, juxt applies multiple functions to one input returning a vector of results (ideal for multi-key sort-by!), and fnil patches nil arguments safely. Keep pipelines legible—if a point-free chain becomes cryptic, a short named defn is always clearer.',
          topics: ['comp right-to-left function composition', 'partial leading-argument specialization', 'juxt multi-projection and multi-key sort-by', 'complement, constantly, identity, fnil', 'memoize tradeoffs and unbounded cache caution'],
          snippet: {
            lang: 'clojure',
            code: '(def tasks [{:prio 2 :name "b"} {:prio 1 :name "z"} {:prio 1 :name "a"}])\n(sort-by (juxt :prio :name) tasks)\n; => ({:prio 1 :name "a"} {:prio 1 :name "z"} {:prio 2 :name "b"})',
            caption: 'juxt builds multi-column sort keys cleanly in one declarative expression.',
          },
          practice:
            'Sort a vector of log records by severity rank, timestamp, and message using juxt, and build a composed string normalizer with comp and partial.',
        },
        {
          id: 'java-interop-and-ex-info',
          title: 'Seamless Java interop, doto, and structured ex-info errors',
          summary:
            'Clojure embraces its JVM host directly with zero wrapper tax: construct Java objects with (Instant/now) or (StringBuilder.), call methods via (.toLowerCase s) or (.. req getHeaders getFirst), and chain mutating Java builders cleanly using doto. Rather than defining dozens of Java Exception subclasses, throw structured data-carrying exceptions with (ex-info "Invalid rate" {:code :bad-rate :val r}) and inspect them cleanly via ex-data inside catch.',
          topics: ['constructors (Cls.), instance (.m obj), static (Cls/m)', 'doto for mutating Java builder APIs', 'java.time (Instant, Duration) native usage', 'ex-info and ex-data structured map exceptions', 'clojure.set and bean/into-array bridges'],
          snippet: {
            lang: 'clojure',
            code: '(import \'[java.time Instant Duration])\n\n(defn assert-positive! [field n]\n  (when-not (pos? n)\n    (throw (ex-info "Must be positive" {:field field :value n}))))\n\n(.plus (Instant/now) (Duration/ofMinutes 5))',
            caption: 'ex-info attaches ordinary queryable Clojure maps to standard JVM exceptions.',
          },
          practice:
            'Wrap java.time.Instant and java.security.MessageDigest in two small pure Clojure helpers, throwing structured ex-info maps on invalid inputs and verifying ex-data in clojure.test.',
        },
        {
          id: 'spec-and-malli-data-validation',
          title: 'Boundary validation with clojure.spec.alpha and Malli',
          summary:
            'Dynamically typed data-oriented systems stay maintainable by validating external inputs at the system edge rather than scattering nil-checks inside business logic. Both clojure.spec.alpha (bundled with Clojure, centered on globally namespaced attribute keys) and Malli (pure data schemas easy to serialize to JSON Schema/OpenAPI) validate nested maps, generate rich explain-data error paths, coerce JSON strings to typed values, and automatically synthesize realistic test data.',
          topics: ['open-map philosophy vs rigid closed classes', 'clojure.spec.alpha (s/def, s/keys, s/valid?, s/explain-data)', 's/conform parsing and s/exercise data generation', 'Malli data-driven schemas and coercion', 'validating strictly at HTTP/CLI/file boundaries'],
          snippet: {
            lang: 'clojure',
            code: '(require \'[clojure.spec.alpha :as s])\n\n(s/def :job/id pos-int?)\n(s/def :job/kind #{:email :webhook})\n(s/def :job/spec (s/keys :req [:job/id :job/kind]))\n(s/valid? :job/spec {:job/id 7 :job/kind :email :extra true}) ; => true',
            caption: 'Open map specs validate required namespaced keys while allowing downstream data growth cleanly.',
          },
          practice:
            'Define a clojure.spec.alpha (or Malli) schema for an order payload with nested line items, inspect s/explain-data on three malformed payloads, and sample valid examples with s/exercise.',
        },
      ],
      checkpoint:
        'Build a deps.edn library with clojure.spec.alpha edge validation, with-open constant-memory file streaming, Java time/crypto interop, ex-info errors, and a clojure.test suite passing clj-kondo.',
    },
    {
      level: 'advanced',
      title: 'Concurrency primitives (atom/STM/agent), transducers, protocols, core.async, and macros',
      goal: 'Coordinate concurrent state without locks, write allocation-free transducers, design extensible protocols/multimethods, and write hygienic macros.',
      lessons: [
        {
          id: 'atoms-stm-refs-and-agents',
          title: 'Managed state: atoms, coordinated STM refs (dosync), and agents',
          summary:
            'Clojure separates immutable values from mutable reference identities, providing explicit concurrency primitives with zero manual mutexes. Use atom (swap! / reset! / @a) for independent synchronous updates via lock-free compare-and-swap (CAS), ref inside (dosync (alter ...)) when multiple identities must change atomically together (Software Transactional Memory), and agent (send / send-off) for asynchronous background state transitions. Crucial rule: both swap! and dosync automatically retry on contention, so NEVER put side effects like HTTP calls or DB writes inside them!',
          topics: ['epochal time model: identity vs value', 'atom with lock-free CAS swap! and add-watch', 'STM ref, dosync, alter, commute, ensure', 'agent send (CPU pool) vs send-off (blocking I/O)', 'why swap!/dosync bodies MUST be pure'],
          snippet: {
            lang: 'clojure',
            code: '(defn transfer! [from-ref to-ref amount]\n  (dosync\n    (when (< @from-ref amount)\n      (throw (ex-info "Insufficient funds" {:bal @from-ref})))\n    (alter from-ref - amount)\n    (alter to-ref + amount)))',
            caption: 'dosync guarantees both account refs update atomically—readers never observe half-transferred money.',
          },
          practice:
            'Run 16 futures concurrently executing 10,000 opposing dosync transfers between two account refs and assert the total balance remains strictly conserved at every snapshot.',
        },
        {
          id: 'transducers-zero-allocation-pipelines',
          title: 'Transducers: source-agnostic, allocation-free pipeline composition',
          summary:
            'Ordinary (->> xs (filter p) (map f) (take n)) pipelines create an intermediate lazy seq object at every stage. Omitting the collection argument from filter, map, mapcat, take, or partition-all returns a transducer—a pure reducing-function transformer composed left-to-right with comp! One composed transducer runs with ZERO intermediate sequence allocations across vectors (into), scalar folds (transduce), lazy views (eduction), and core.async channels alike.',
          topics: ['1-arity transducer constructors (map f, filter p)', 'composing transducers left-to-right with comp', 'into, transduce, eduction, and sequence', 'writing stateful custom transducers (0/1/2-arity)', 'eliminating intermediate lazy-seq GC pressure'],
          snippet: {
            lang: 'clojure',
            code: '(def xf\n  (comp (filter :ok?)\n        (map :latency-ms)\n        (take 100)))\n\n(def samples [{:ok? true :latency-ms 12} {:ok? false :latency-ms 99} {:ok? true :latency-ms 18}])\n(transduce xf + 0 samples) ; => 30',
            caption: 'The exact same xf transducer works with transduce, into [], eduction, and core.async channels.',
          },
          practice:
            'Build a log-parsing transducer pipeline and execute the exact same xf against three targets: into [] for a vector, transduce + 0 for a sum, and eduction over a file stream.',
        },
        {
          id: 'protocols-records-and-multimethods',
          title: 'Polymorphism: defprotocol/defrecord vs defmulti/defmethod',
          summary:
            'Clojure solves the Expression Problem cleanly—extending existing types with new operations AND adding new types to existing operations without editing either—via two complementary tools. Use defprotocol + extend-protocol / defrecord / reify for fast JVM-interface single-type dispatch (ideal for storage backends, encoders, and components). Step up to defmulti / defmethod + derive hierarchies whenever dispatch depends on map values, multiple arguments, or arbitrary predicates.',
          topics: ['defprotocol and extend-protocol / extend-type', 'defrecord typed maps and reify anonymous impls', 'defmulti and defmethod arbitrary value dispatch', 'custom hierarchies via make-hierarchy and derive', 'choosing protocols (speed) vs multimethods (flexibility)'],
          snippet: {
            lang: 'clojure',
            code: '(defmulti render-event (juxt :format :type))\n(defmethod render-event [:text :click] [{:keys [id]}] (str "CLICK " id))\n(defmethod render-event [:json :click] [{:keys [id]}] (str "{\\"click\\":" id "}"))\n\n(render-event {:format :json :type :click :id 42})',
            caption: 'Multimethods dispatch cleanly on arbitrary combinations of map values without wrapper classes.',
          },
          practice:
            'Implement an extensible Storage protocol with InMemoryRecord and FileRecord implementations alongside a multimethod message formatter dispatching on [:format :version].',
        },
        {
          id: 'core-async-csp-and-go-blocks',
          title: 'CSP concurrency with clojure.core.async channels and go blocks',
          summary:
            'clojure.core.async brings Go-style CSP channels to Clojure and ClojureScript: decouple producers and consumers via bounded (chan 32), dropping-buffer, or sliding-buffer channels, attaching transducers directly to channels for in-flight transforms. Lightweight go blocks compile into state machines parking cleanly on <! and >! across a tiny fixed thread pool—so NEVER run blocking JDBC/HTTP I/O or <!! inside a go block! Offload blocking calls to (async/thread ...) or pipeline-blocking instead.',
          topics: ['chan, buffer, dropping-buffer, sliding-buffer', 'parking (<!, >!, alt!) inside go blocks', 'blocking (<!!, >!!) inside thread / pipeline-blocking', 'channel transducers and close! shutdown signals', 'why blocking inside go starves the dispatch pool'],
          snippet: {
            lang: 'clojure',
            code: '(require \'[clojure.core.async :as a :refer [chan go <! >! close!]])\n\n(let [ch (chan 4 (map inc))]\n  (go (>! ch 10) (>! ch 20) (close! ch))\n  [(a/<!! ch) (a/<!! ch) (a/<!! ch)]) ; => [11 21 nil]',
            caption: 'Attaching (map inc) directly to the channel transforms every message in flight with zero extra goroutines.',
          },
          practice:
            'Build a fan-out/fan-in worker pipeline with core.async/pipeline-blocking and a sliding-buffer metrics channel, proving clean termination when the input channel closes.',
        },
        {
          id: 'macros-syntax-quote-and-hygiene',
          title: 'Homoiconic macros: defmacro, syntax-quote (`), and auto-gensyms',
          summary:
            'Because Clojure code is written in its own persistent lists and vectors, defmacro receives unevaluated source forms at compile time and returns transformed code forms—enabling custom control flow, DSLs, and zero-overhead instrumentation. Use syntax-quote (`) to namespace-qualify symbols safely, ~ (unquote) and ~@ (unquote-splicing) to inject caller forms, and foo# auto-gensyms to prevent accidental variable capture and double-evaluation bugs. Always inspect expansions with macroexpand-1, and never write a macro when a higher-order function works.',
          topics: ['code-as-data homoiconicity', 'syntax-quote (`), unquote (~), splice (~@)', 'auto-gensym (val#) hygiene and single-evaluation', 'inspecting expansions with macroexpand-1', 'why functions compose better than macros'],
          snippet: {
            lang: 'clojure',
            code: '(defmacro with-timing [label & body]\n  `(let [start# (System/nanoTime)\n         res#   (do ~@body)\n         ms#    (/ (- (System/nanoTime) start#) 1e6)]\n     (println ~label (format "%.2f ms" ms#))\n     res#))\n\n(macroexpand-1 \'(with-timing "sum" (reduce + (range 1000))))',
            caption: 'Auto-gensyms (start#, res#, ms#) guarantee macro internals never collide with caller bindings.',
          },
          practice:
            'Write a macro that evaluates a form once, catches exceptions into {:ok val} / {:error ex}, inspect its output with macroexpand-1, and verify it does not double-evaluate side-effecting arguments.',
        },
        {
          id: 'ring-reitit-nextjdbc-and-integrant',
          title: 'Data-driven web & system architecture: Ring, next.jdbc, and Integrant',
          summary:
            'Clojure web backends avoid heavyweight annotation frameworks by modeling HTTP itself as plain maps: Ring handlers are pure functions (request-map -> response-map), Reitit routes are plain data vectors, and next.jdbc + HoneySQL execute data-driven SQL returning plain maps without ORM impedance mismatch. Wire stateful resources (DB pools, Jetty servers, schedulers) cleanly with Integrant or Component rather than global def singletons so you can reload your entire app in milliseconds at the REPL.',
          topics: ['Ring request/response map specification', 'Reitit data-driven routing and Malli coercion', 'next.jdbc and HoneySQL data-oriented SQL', 'Integrant / Component reloadable system lifecycle', 'avoiding global def state for clean REPL reloads'],
          practice:
            'Assemble a minimal Ring handler + middleware stack with an Integrant system map managing a fake in-memory store, testing full start/halt/reset cycles directly from the REPL.',
        },
      ],
      checkpoint:
        'Build a concurrent STM + core.async telemetry aggregator featuring composable transducers, extensible protocol/multimethod formatters, a hygienic timing macro, and a reloadable system boundary.',
    },
    {
      level: 'expert',
      title: 'Persistent HAMT internals, transients, JVM reflection/primitives, profiling, and deployment',
      goal: 'Understand HAMT structural sharing and transients, eliminate reflection and boxing on the JVM, profile with Criterium/async-profiler, and ship uberjars or Babashka/CLJS artifacts.',
      lessons: [
        {
          id: 'hamt-internals-and-transients',
          title: 'Persistent 32-way tries (HAMT), structural sharing, and transients',
          summary:
            'Clojure\'s persistent vectors and hash maps aren\'t magic—they are 32-way bit-partitioned trees (and Hash Array Mapped Tries) where updating an element copies only a thin path of ~2–6 small 32-element arrays while sharing 99% of the tree immutably, giving practical O(log32 n) ≈ O(1) performance. Inside a tight single-threaded reduction building millions of entries, switch to (transient coll) with conj!/assoc! and seal back with (persistent! t) to eliminate intermediate node allocations—always using the returned transient reference because transients can reallocate roots!',
          topics: ['32-way bit-partitioned persistent vector tries', 'HAMT (Hash Array Mapped Trie) structural sharing', 'transient, conj!, assoc!, and persistent!', 'why you MUST thread the return value of conj!/assoc!', 'when transients help vs premature optimization'],
          snippet: {
            lang: 'clojure',
            code: '(defn build-index-fast [xs]\n  (persistent!\n    (reduce (fn [m [k v]] (assoc! m k v))\n            (transient {})\n            xs)))',
            caption: 'Transients speed up local bulk construction while exposing a 100% immutable map to callers.',
          },
          practice:
            'Benchmark inserting 500,000 key-value pairs into a persistent map with assoc versus transient/assoc!/persistent! using Criterium, measuring both elapsed time and GC allocations.',
        },
        {
          id: 'reflection-type-hints-and-primitive-math',
          title: 'Eliminating JVM reflection, type hints, and unboxed primitive math',
          summary:
            'Whenever Clojure invokes a Java method whose receiver type is unknown at compile time, it falls back to Java Reflection—making a tight loop 50–100x slower! Enable (set! *warn-on-reflection* true) across every namespace and add targeted type hints (^String s, ^bytes buf) until zero reflection warnings remain. For numerical inner loops, enable (set! *unchecked-math* :warn-on-boxed) and annotate primitive ^long / ^double parameters and loop bindings so HotSpot compiles directly to unboxed CPU register instructions.',
          topics: ['(set! *warn-on-reflection* true) zero-warning discipline', 'targeted type hints (^String, ^bytes, ^longs)', '(set! *unchecked-math* :warn-on-boxed)', 'primitive loop/recur and ^long/^double fn args', 'deftype mutable unboxed fields for hot kernels'],
          snippet: {
            lang: 'clojure',
            code: '(set! *warn-on-reflection* true)\n(set! *unchecked-math* :warn-on-boxed)\n\n(defn sum-longs ^long [^longs arr]\n  (let [n (alength arr)]\n    (loop [i 0 acc 0]\n      (if (< i n) (recur (inc i) (+ acc (aget arr i))) acc))))',
            caption: 'Primitive ^longs + ^long hints compile sum-longs down to a zero-allocation unboxed JVM array loop.',
          },
          practice:
            'Turn on *warn-on-reflection* and *unchecked-math* :warn-on-boxed on a string-and-array kernel, eliminate every reflection and boxing warning, and measure the speedup.',
        },
        {
          id: 'criterium-benchmarking-and-async-profiler',
          title: 'Statistical JVM benchmarking (Criterium) and clj-async-profiler',
          summary:
            'Calling (time (dotimes ...)) once in a fresh REPL measures cold HotSpot bytecode interpretation and GC jitter rather than steady-state speed. Use Criterium (criterium.core/quick-bench) to run JIT warmup, GC stabilization, and outlier-aware statistical timing, and capture native CPU + heap allocation flamegraphs straight from a running REPL via clj-async-profiler (which reads JVM perf events without safepoint bias) to pinpoint exact allocation hotspots.',
          topics: ['why naive (time ...) misleads on HotSpot JVM', 'Criterium bench / quick-bench statistical timing', 'clj-async-profiler CPU and :alloc flamegraphs', 'Java Flight Recorder (JFR) production profiling', 'spotting hidden lazy-seq and boxing allocations'],
          practice:
            'Compare a lazy-seq pipeline, a transducer pipeline, and a primitive loop with Criterium quick-bench and generate an allocation flamegraph using clj-async-profiler.',
        },
        {
          id: 'test-check-generative-testing',
          title: 'Property-based generative testing with test.check and spec',
          summary:
            'Pure functions over immutable Clojure data are a dream for generative testing: clojure.test.check synthesizes hundreds of structured nested maps, Unicode strings, and boundary numbers via composable generators (gen/map, gen/fmap, gen/bind), automatically shrinking any counterexample to the tiniest failing input. Combine test.check with clojure.spec.alpha (s/fdef + stest/check) to test algebraic invariants—such as encoder/decoder round trips or STM conservation laws—directly against your function specs.',
          topics: ['clojure.test.check defspec and prop/for-all', 'composable generators (gen/fmap, gen/let, gen/such-that)', 'automatic counterexample shrinking', 's/fdef + stest/check automated spec fuzzing', 'stateful model-based testing of concurrent code'],
          snippet: {
            lang: 'clojure',
            code: '(require \'[clojure.test.check.generators :as gen]\n         \'[clojure.test.check.properties :as prop])\n\n(def prop-sort-idempotent\n  (prop/for-all [xs (gen/vector gen/small-integer)]\n    (= (sort xs) (sort (sort xs)))))',
            caption: 'test.check probes edge cases like empty vectors, duplicates, and negative integers automatically.',
          },
          practice:
            'Write three test.check properties verifying round-trip EDN/codec fidelity, sort idempotence, and transducer-vs-seq equivalence, confirming shrinking on an intentionally broken predicate.',
        },
        {
          id: 'tools-build-uberjars-and-babashka',
          title: 'Packaging uberjars (tools.build), AOT pitfalls, and Babashka',
          summary:
            'Ship production JVM services cleanly as self-contained uberjars using clojure.tools.build (build.clj calling b/compile-clj and b/uber), while NEVER shipping AOT-compiled .class files inside published Clojars libraries (which causes subtle version conflicts for downstream consumers). For instant-startup CLIs, DevOps scripts, and Lambda functions where 2-second JVM cold boots hurt, run Clojure natively in ~15 ms with Babashka (a GraalVM-compiled Clojure scripting binary) or compile your own app with GraalVM native-image.',
          topics: ['tools.build (build.clj) jar and uberjar scripts', 'AOT compilation for apps vs source-only libraries', 'JVM startup/heap flags (-XX:+UseZGC, -Xms/-Xmx)', 'Babashka (bb) instant-startup Clojure scripting', 'GraalVM native-image considerations (zero reflection)'],
          practice:
            'Write a build.clj script using tools.build that runs tests, AOT-compiles a main namespace, and emits a runnable standalone uberjar verified via java -jar.',
        },
        {
          id: 'clojurescript-and-cross-platform-cljc',
          title: 'Cross-platform .cljc code, ClojureScript, and shadow-cljs',
          summary:
            'Clojure\'s data-oriented core compiles cleanly to JavaScript via ClojureScript and shadow-cljs, letting full-stack teams share exact validation specs, domain calculators, and EDN/Transit codecs between JVM servers and browsers inside .cljc files using reader conditionals (#?(:clj ... :cljs ...)). Google Closure Compiler\'s advanced optimizations tree-shake unused stdlib code into compact production bundles powering reactive immutable UIs in Reagent and re-frame.',
          topics: ['.cljc shared namespaces and #?(:clj ... :cljs ...)', 'ClojureScript + shadow-cljs npm interop', 'Google Closure Compiler dead-code elimination', 'Transit / EDN wire format between CLJ and CLJS', 'Reagent / re-frame unidirectional immutable UIs'],
          practice:
            'Extract a pure domain validator and calculator into a .cljc namespace using #?(:clj ... :cljs ...) for timestamp parsing, verifying it passes clojure.test cleanly on the JVM.',
        },
      ],
      checkpoint:
        'Deliver a reflection-free, Criterium-benchmarked Clojure service packaged via tools.build uberjar featuring HAMT/transient bulk ingest, transducers, clojure.test.check properties, and a flamegraph allocation report.',
    },
  ],
  projects: [
    {
      id: 'edn-palette-lookup',
      title: 'EDN color palette & theme contrast checker',
      level: 'foundation',
      pitch:
        'Load design-system color palettes safely via clojure.edn/read-string, query tokens by namespaced keyword with fallbacks, and compute WCAG contrast ratios across foreground/background pairs. Practice pure map/vector pipelines and idiomatic nil punning.',
      skills: ['clojure.edn/read-string', 'namespaced keywords & maps', 'threading macros (->/->>)'],
      milestones: [
        'Parse nested EDN theme maps safely while rejecting invalid RGB ranges',
        'Compute pairwise contrast ratios using ->/->> pipelines and destructuring',
        'Emit a sorted accessibility compliance report as canonical EDN and Markdown',
      ],
    },
    {
      id: 'transit-network-inverter',
      title: 'Transit route graph & stop-transfer finder',
      level: 'foundation',
      pitch:
        'Model bus and rail lines as persistent vectors of stop keywords, invert the catalog into a stop -> #{routes} index via reduce and fnil, and find zero- and one-transfer journeys using clojure.set intersections. Cement set-as-function and reduce fluency.',
      skills: ['sets and clojure.set', 'reduce and fnil', 'destructuring and ISeq'],
      milestones: [
        'Invert route definitions into a stop-to-routes map in a single reduce pass',
        'Find direct routes and single-transfer hub stations via set intersection',
        'Verify disconnected stops, empty inputs, and circular routes in REPL tests',
      ],
    },
    {
      id: 'invoice-shipment-reconciler',
      title: 'Multi-shipment invoice reconciler with spec & clojure.test',
      level: 'core',
      pitch:
        'Build a deps.edn library that validates incoming order and shipment records with clojure.spec.alpha, groups partial shipments by order ID, and flags quantity shortages, price mismatches, and orphan shipments with structured ex-info errors. Back every rule with clojure.test and clj-kondo.',
      skills: ['clojure.spec.alpha', 'group-by and reduce-kv', 'deps.edn and clojure.test'],
      milestones: [
        'Define open namespaced specs for invoices and shipments with detailed explain-data failures',
        'Reconcile multi-line partial shipments purely, emitting deterministic discrepancy maps',
        'Pass full clojure.test edge-case suites and zero clj-kondo lint warnings',
      ],
    },
    {
      id: 'streaming-log-transducer-kit',
      title: 'Zero-allocation streaming log analyzer using transducers',
      level: 'core',
      pitch:
        'Stream large server logs inside with-open using line-seq paired with a reusable composed transducer (comp filter/map/partition) that computes per-endpoint latency percentiles and status counts without realizing intermediate lazy sequences. Reuse the exact same transducer over in-memory vectors and file streams.',
      skills: ['with-open safe realization', 'transducers (comp/transduce)', 'java.time interop'],
      milestones: [
        'Compose a source-agnostic transducer parsing timestamps, routes, and status codes',
        'Verify constant memory by streaming a 500,000-line fixture inside with-open',
        'Prove identical results running the same transducer via into [], transduce, and eduction',
      ],
    },
    {
      id: 'reusable-memo-rule-evaluator',
      title: 'Extensible multimethod & protocol rule dispatch engine',
      level: 'core',
      pitch:
        'Design a pluggable event-routing and pricing rule engine combining defprotocol codecs (EDN, CSV, JSON) with defmulti / derive hierarchical dispatch on [:region :event-type]. Validate inputs at the boundary and sort rule matches deterministically with juxt.',
      skills: ['defprotocol and defrecord', 'defmulti and derive hierarchies', 'juxt multi-key sorting'],
      milestones: [
        'Define an open FormatCodec protocol with two concrete defrecord implementations',
        'Dispatch domain rules via defmulti with a custom hierarchy supporting fallback defaults',
        'Extend both a new format and a new event subtype without modifying core engine code',
      ],
    },
    {
      id: 'stm-ledger-exchange',
      title: 'Concurrent STM double-entry ledger & exchange simulator',
      level: 'advanced',
      pitch:
        'Simulate a multi-threaded token exchange where dozens of concurrent futures execute atomic multi-account transfers using Clojure STM refs (dosync/alter) while background audit watchers snapshot consistent balances. Prove zero lost funds and zero deadlocks under heavy contention.',
      skills: ['STM (ref, dosync, alter)', 'atom watchers and futures', 'invariant conservation testing'],
      milestones: [
        'Model accounts as refs and implement atomic multi-leg transfers with balance validation',
        'Stress-test 20 concurrent threads executing 50,000 opposing transfers simultaneously',
        'Assert strict sum conservation on every concurrent snapshot and verify pure retry safety',
      ],
    },
    {
      id: 'core-async-webhook-dispatcher',
      title: 'Backpressured core.async webhook fan-out worker pool',
      level: 'advanced',
      pitch:
        'Build a resilient event dispatcher using clojure.core.async bounded channels, channel transducers, and pipeline-blocking workers that keep blocking I/O strictly off the go pool. Route failed deliveries to a dead-letter channel and verify graceful channel-close draining.',
      skills: ['core.async chan and alt!', 'pipeline-blocking vs go pool', 'backpressure and graceful drain'],
      milestones: [
        'Attach parsing and deduplication transducers directly onto bounded ingest channels',
        'Execute simulated blocking delivery calls on dedicated threads via pipeline-blocking',
        'Verify clean backpressure, timeout via a/timeout + alt!, and zero dropped messages on close!',
      ],
      stretch: 'Expose live queue metrics and worker health via a Ring/Reitit HTTP endpoint managed by Integrant.',
    },
    {
      id: 'hygienic-query-macro-dsl',
      title: 'Hygienic compile-time validation & tracing macro toolkit',
      level: 'advanced',
      pitch:
        'Author a small library of idiomatic Clojure macros—including a single-evaluation timing probe, a defensive try-result pipeline macro, and a declarative state-transition DSL—using syntax-quote, unquote-splicing, and auto-gensyms. Verify expansions with macroexpand-1 and clojure.test.',
      skills: ['defmacro and syntax-quote', 'auto-gensym hygiene', 'macroexpand-1 inspection'],
      milestones: [
        'Guarantee zero variable capture and single argument evaluation across all macros',
        'Keep macro bodies thin by delegating runtime work to ordinary testable functions',
        'Write tests verifying both runtime behavior and expected macroexpand-1 shapes',
      ],
    },
    {
      id: 'immutable-temporal-catalog',
      title: 'Bi-temporal event-sourced catalog with HAMT snapshots & test.check',
      level: 'expert',
      pitch:
        'Leverage Clojure\'s persistent HAMT structural sharing to build a Datomic-inspired immutable catalog that retains every historical revision as a cheap value. Support time-travel queries as of any transaction ID, transient bulk replay, and generative test.check verification.',
      skills: ['persistent HAMT structural sharing', 'transients for bulk replay', 'clojure.test.check properties'],
      milestones: [
        'Design an append-only EDN transaction log and persistent index sharing structure across revisions',
        'Accelerate cold-start log replay using transient/assoc!/persistent! without mutating exposed snapshots',
        'Prove query-at-revision invariants with test.check and profile retained memory via Criterium',
      ],
    },
    {
      id: 'reflection-free-telemetry-uberjar',
      title: 'High-throughput telemetry ingest service profiled & shipped via tools.build',
      level: 'expert',
      pitch:
        'Build a Ring, Integrant, and transducer telemetry service enforcing zero *warn-on-reflection* and zero *unchecked-math* :warn-on-boxed warnings. Benchmark throughput with Criterium and clj-async-profiler flamegraphs, then package a standalone uberjar via tools.build.',
      skills: ['*warn-on-reflection* & primitive math', 'Criterium & clj-async-profiler', 'tools.build uberjar packaging'],
      milestones: [
        'Eliminate every reflection and primitive-boxing warning across all core ingest namespaces',
        'Capture before/after Criterium timings and clj-async-profiler allocation flamegraphs',
        'Package an AOT-compiled standalone uberjar via build.clj and verify clean startup and drain',
      ],
    },
  ],
  books: [
    {
      title: 'The Joy of Clojure (2nd Edition)',
      author: 'Michael Fogus and Chris Houser',
      kind: 'book',
      note: 'Deep exploration of the "why" behind Clojure: immutability, laziness, persistent data structures, concurrency, and macros.',
    },
    {
      title: 'Programming Clojure (3rd Edition)',
      author: 'Alex Miller, Stuart Halloway, and Aaron Bedra',
      kind: 'book',
      note: 'Written by core Clojure maintainers; clear, modern coverage including spec, transducers, protocols, and state.',
    },
    {
      title: 'Clojure for the Brave and True',
      author: 'Daniel Higginbotham',
      kind: 'book',
      free: true,
      url: 'https://www.braveclojure.com/',
      note: 'Accessible, fun, exercise-filled beginner-to-intermediate book available free online.',
    },
    {
      title: 'Elements of Clojure',
      author: 'Zachary Tellman',
      kind: 'book',
      note: 'Thoughtful senior-level guide to naming, idioms, abstraction boundaries, and performance in production Clojure.',
    },
  ],
  resources: [
    {
      title: 'Clojure Official Reference & Guides',
      kind: 'docs',
      url: 'https://clojure.org/guides/getting_started',
      free: true,
      note: 'Authoritative docs for reader syntax, deps.edn, spec, transducers, STM, and Java interop.',
    },
    {
      title: 'ClojureDocs',
      kind: 'docs',
      url: 'https://clojuredocs.org/',
      free: true,
      note: 'Community-curated quick reference with runnable examples and "see also" links for every clojure.core function.',
    },
    {
      title: 'Clojars',
      kind: 'tool',
      url: 'https://clojars.org/',
      free: true,
      note: 'Primary community Maven/deps.edn repository for Clojure and ClojureScript libraries.',
    },
    {
      title: 'clj-kondo',
      kind: 'tool',
      url: 'https://github.com/clj-kondo/clj-kondo',
      free: true,
      note: 'Blazing-fast static linter for Clojure, ClojureScript, and EDN that catches bugs without starting a JVM.',
    },
    {
      title: 'Exercism Clojure Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/clojure',
      free: true,
      note: 'Curated exercises with automated clojure.test suites for sharpening sequences, destructuring, and recursion.',
    },
  ],
}
