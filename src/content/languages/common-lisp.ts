import type { Language } from '../schema'

export const language: Language = {
  id: 'common-lisp',
  name: 'Common Lisp',
  family: 'functional',
  year: 1984,
  creators: 'ANSI X3J13 Committee (Guy L. Steele Jr., Kent Pitman, Richard P. Gabriel, et al.)',
  paradigms: ['multi-paradigm', 'functional', 'object-oriented (CLOS)', 'macro-based (homoiconic)'],
  typing: 'dynamic, strong (with optional static SBCL compiler declarations)',
  usedFor: ['symbolic computation, AI, and theorem provers', 'interactive compilers and programmable CAD/audio engines', 'high-speed numeric backends (SBCL native code)', 'long-lived extensible image-based applications'],
  tagline: 'Build, inspect, and evolve a live native-compiled image with macros, CLOS multiple dispatch, and restartable conditions.',
  hello: {
    lang: 'common-lisp',
    code: '(format t "Hello from Common Lisp~%")',
  },
  visual: 'recursion-stack',
  related: ['clojure', 'racket', 'smalltalk', 'haskell', 'ocaml'],
  stages: [
    {
      level: 'foundation',
      title: 'SBCL & SLIME/Sly, S-expressions, cons cells, numeric tower, and bindings',
      goal: 'Drive a live SBCL image interactively, manipulate cons cells and exact numbers, and distinguish lexical bindings from special dynamic variables.',
      lessons: [
        {
          id: 'sbcl-slime-and-s-expressions',
          title: 'SBCL, SLIME/Sly image workflow, evaluation rules, and quote',
          summary:
            'Common Lisp development revolves around a live native-compiled Lisp image (typically SBCL) connected to your editor via SLIME or Sly—compile individual functions in milliseconds and inspect errors directly in an interactive debugger without losing program state. Every list (op arg1 arg2) evaluates as a function call, macro, or special operator unless preceded by quote (\'(a b c)) to preserve it as literal data. Only NIL (also written ()) is false; every other object, including 0 and "", is truthy (canonical true is T).',
          topics: ['SBCL native compiler and SLIME / Sly REPL', 'evaluation rules: atoms, symbols, lists', 'quote (\') keeping code forms as data', 'NIL vs T truthiness rules', 'symbol case-folding in the standard reader'],
          snippet: {
            lang: 'common-lisp',
            code: '(+ 2 (* 3 4))           ; => 14\n\'(bolt nut washer)      ; => (BOLT NUT WASHER)\n(null \'())              ; => T',
            caption: 'Quoting suppresses evaluation so the exact same list syntax represents both code and data.',
          },
          practice:
            'Launch SBCL (ideally via SLIME/Sly or rlwrap sbcl), inspect the reader\'s evaluation of quoted vs unquoted lists, and verify truthiness of NIL, (), 0, and "" with if.',
        },
        {
          id: 'cons-cells-lists-and-equality',
          title: 'Cons cells, proper lists vs dotted pairs, and equality predicates',
          summary:
            'A Common Lisp list is built from two-slot cons cells accessed with car/first and cdr/rest, terminated by NIL—a cons whose cdr is a non-list atom forms a dotted pair like (A . 42). Choosing the right equality predicate prevents subtle bugs: eq tests pointer identity (safe for symbols, NOT portable for numbers), eql tests identity plus same-type numbers/chars, equal compares structural lists and strings, and equalp ignores case and int/float type differences.',
          topics: ['cons, car/first, cdr/rest, list, append', 'proper lists vs dotted pairs (a . b)', 'eq vs eql vs equal vs equalp predicates', 'copy-list vs shared tail structure', 'avoiding destructive nconc/nreverse on quoted literals'],
          snippet: {
            lang: 'common-lisp',
            code: '(cons :red \'(:blue :green)) ; => (:RED :BLUE :GREEN)\n(cons :key 42)              ; => (:KEY . 42) dotted pair\n(equal "lisp" "lisp")       ; => T\n(equalp "Lisp" "lisp")      ; => T',
            caption: 'Never mutate a quoted literal list with nreverse or rplaca—it is undefined behavior in ANSI CL.',
          },
          practice:
            'Write a recursive printer that distinguishes proper lists from dotted pairs, and compare eq, eql, equal, and equalp across symbols, integers, strings, and nested lists in SBCL.',
        },
        {
          id: 'numeric-tower-and-format',
          title: 'The exact numeric tower (ratios, bignums, complex) and FORMAT',
          summary:
            'Common Lisp ships a full mathematical numeric tower out of the box: arbitrary-precision bignums, exact rational ratios ((+ 1/3 1/6) evaluates to exact 1/2 with zero floating-point drift!), IEEE single/double floats, and complex numbers (#C(3 4)). Format output with the remarkably expressive format mini-language: destination t prints to *standard-output*, nil returns a freshly allocated string, and directives like ~a (aesthetic), ~s (readable), ~d, ~,2f, ~%, and ~{~a~^, ~} handle tables and list iteration cleanly.',
          topics: ['fixnums, arbitrary-precision bignums, exact ratios', 'single-float vs double-float (1.0d0) and #C(r i)', 'floor, ceiling, truncate, round (returning quotient + remainder)', 'format destinations (t, nil, stream)', 'format directives (~a, ~s, ~d, ~,2f, ~%, ~{...~})'],
          snippet: {
            lang: 'common-lisp',
            code: '(+ 1/3 1/6) ; => 1/2 (exact ratio)\n(format nil "Items: ~{~a~^, ~} (~,2f)" \'(:a :b :c) 3.14159)\n; => "Items: A, B, C (3.14)"',
            caption: 'FORMAT iteration (~{...~^, ~}) joins arbitrary lists with separators in one declarative control string.',
          },
          practice:
            'Compute exact factorial of 100 and exact harmonic sum 1 + 1/2 + ... + 1/20 as a Common Lisp ratio, then render an aligned inventory table using format column directives.',
        },
        {
          id: 'lexical-let-vs-dynamic-special-vars',
          title: 'Lexical let/let* bindings vs dynamic special variables (*earmuffs*)',
          summary:
            'Common Lisp supports BOTH lexical scope (let binds variables in parallel, let* binds sequentially so later initializers see earlier bindings) AND dynamic scope via special variables declared with defparameter or defvar—universally named with *earmuffs* like *standard-output* or *debug-mode*. Rebinding a special variable inside a let temporarily overrides it for the entire dynamic call stack below and automatically restores the outer value when the block exits (even on errors!), powering clean thread-safe context passing.',
          topics: ['let parallel binding vs let* sequential binding', 'defvar (initializes once) vs defparameter (always resets)', 'dynamic special variables and *earmuffs* convention', 'temporarily rebinding *standard-output* via let', 'lexical closures capturing local let bindings'],
          snippet: {
            lang: 'common-lisp',
            code: '(defparameter *tax-rate* 0.08)\n\n(defun with-tax (price) (* price (+ 1 *tax-rate*)))\n\n(let ((*tax-rate* 0.20)) ; dynamically shadowed for callee\n  (with-tax 100))        ; => 120.0',
            caption: 'Dynamic special variables let callers override context like *tax-rate* or streams safely across calls.',
          },
          practice:
            'Write a helper reading a dynamic *log-prefix* special variable, override it inside a nested let, and verify the outer value restores cleanly after the let exits.',
        },
        {
          id: 'lisp2-functions-and-lambda-lists',
          title: 'Lisp-2 namespaces (#\'fn), defun, and rich lambda lists',
          summary:
            'Unlike Scheme or Clojure (Lisp-1), Common Lisp is a Lisp-2 with separate value and function namespaces—letting you name a parameter list without shadowing the list function, while requiring sharp-quote (#\'1+) and explicit funcall/apply when passing or invoking function objects. Common Lisp lambda lists are extraordinarily expressive, supporting &optional defaults with supplied-p flags, &key named arguments, &rest variadics, and docstring metadata directly in defun.',
          topics: ['Lisp-2 value vs function namespaces', 'function quotation (#\'fn), funcall, and apply', 'lambda anonymous functions and closures', '&optional, &key, &rest, and supplied-p flags', 'inline docstrings and (documentation \'fn \'function)'],
          snippet: {
            lang: 'common-lisp',
            code: '(defun scale (n &key (factor 2) (offset 0))\n  "Multiply N by FACTOR and add OFFSET."\n  (+ (* n factor) offset))\n\n(mapcar (lambda (x) (scale x :factor 10 :offset 1)) \'(1 2 3))\n; => (11 21 31)',
            caption: 'Keyword parameters with defaults make public Common Lisp APIs self-documenting and extensible.',
          },
          practice:
            'Define a configurable text-padding function using &key width, align, and char (with a supplied-p flag), and apply it across a list of strings using mapcar and funcall.',
        },
        {
          id: 'control-flow-setf-and-multiple-values',
          title: 'Conditionals, generalized places (setf), and multiple return values',
          summary:
            'Master cond, case, ecase (which signals an error on unhandled keys!), when, and unless alongside Common Lisp\'s unified mutation abstraction setf—which updates lexical variables, array elements, hash entries, struct slots, and car/cdr places through one consistent interface. Functions can also return multiple zero-allocation values via (values a b), captured cleanly with multiple-value-bind—essential for gethash (value + found-p) and floor (quotient + remainder).',
          topics: ['if, when, unless, cond, case, ecase, typecase', 'setf generalized places and incf/decf/push/pop', 'values and multiple-value-bind / multiple-value-list', 'gethash returning (values val present-p)', 'why ecase/etypecase catch missing variants early'],
          snippet: {
            lang: 'common-lisp',
            code: '(let ((tbl (make-hash-table :test #\'equal)))\n  (setf (gethash "flag" tbl) nil)\n  (multiple-value-bind (val found-p) (gethash "flag" tbl)\n    (list val found-p))) ; => (NIL T)',
            caption: 'multiple-value-bind distinguishes a stored NIL value from a missing key cleanly.',
          },
          practice:
            'Write a safe lookup helper using multiple-value-bind over gethash that distinguishes stored NIL from absent keys, plus an ecase command dispatcher that rejects unknown keywords.',
        },
      ],
      checkpoint:
        'Build a Common Lisp inventory and exact-rational expression calculator in SBCL using cons cells, keyword lambda lists, multiple-value-bind, dynamic formatting parameters, and FORMAT tables.',
    },
    {
      level: 'core',
      title: 'Hash tables, sequences, LOOP, structs, streams, and packages/ASDF',
      goal: 'Write clean modular Common Lisp systems using generic sequences, hash tables, LOOP, packages, streams, and ASDF/Quicklisp.',
      lessons: [
        {
          id: 'hash-tables-alists-and-plists',
          title: 'Hash tables (:test #\'equal), alists, plists, and structs',
          summary:
            'The #1 beginner Common Lisp bug is calling (make-hash-table) with string keys and wondering why lookups always miss: default hash tables compare keys with eql (pointer identity for strings!), so ALWAYS pass :test #\'equal for string or list keys. Know when lightweight association lists (alists like \'((:a . 1) (:b . 2))) and property lists (plists) beat hash tables for tiny lookup maps (< 20 entries), and use defstruct for fast, compact fixed-slot records with auto-generated accessors and predicates.',
          topics: ['make-hash-table :test #\'eql vs #\'equal vs #\'equalp', 'gethash, remhash, maphash, hash-table-count', 'alists (assoc) and plists (getf) for tiny maps', 'defstruct accessors, predicates, and :type options', 'choosing hash tables vs alists vs defstruct'],
          snippet: {
            lang: 'common-lisp',
            code: '(defun count-tokens (tokens)\n  (let ((counts (make-hash-table :test #\'equal)))\n    (dolist (tok tokens counts)\n      (incf (gethash tok counts 0)))))\n\n(gethash "lisp" (count-tokens \'("lisp" "c" "lisp"))) ; => 2, T',
            caption: 'Supplying a default of 0 to gethash lets incf insert and increment in a single setf-place expression.',
          },
          practice:
            'Demonstrate the string-key bug with default (make-hash-table), fix it with :test #\'equal, and build a word-line concordance storing line-number lists per normalized word.',
        },
        {
          id: 'generic-sequences-and-arrays',
          title: 'Generic sequence functions, adjustable vectors, and strings',
          summary:
            'Common Lisp\'s sequence library operates uniformly across BOTH linked lists and 1D vectors (including strings!): find, position, count, remove-if, sort, subseq, reduce, and map accept rich keyword modifiers like :key, :test, :from-end, :start, and :end. Notice a classic trap: sort and delete are DESTRUCTIVE (they may reuse and scramble the input list), so always pass copy-seq or capture their return value! For dynamic appendable buffers, create adjustable vectors with :fill-pointer 0 :adjustable t and vector-push-extend.',
          topics: ['unified sequence API across lists, vectors, strings', ':key, :test, :start, :end, :from-end modifiers', 'destructive sort/delete trap (always capture return!)', 'adjustable vectors with fill-pointer and vector-push-extend', 'reduce with :initial-value and map-into'],
          snippet: {
            lang: 'common-lisp',
            code: '(let ((rows (list \'(:b 2) \'(:a 5) \'(:c 1))))\n  (sort (copy-list rows) #\'< :key #\'second))\n; => ((:C 1) (:B 2) (:A 5))',
            caption: 'copy-list protects the original list while :key #\'second extracts sort keys without lambdas.',
          },
          practice:
            'Use reduce, remove-if-not, and sort with :key and :start/:end on both lists and strings, and build a dynamically growing log buffer using make-array with :fill-pointer 0 :adjustable t.',
        },
        {
          id: 'loop-macro-and-iteration',
          title: 'Mastering the LOOP macro, dolist, dotimes, and iterate',
          summary:
            'While mapcar and reduce shine for functional transforms, Common Lisp\'s built-in LOOP macro is a remarkably readable, zero-overhead iteration DSL that compiles straight to tight machine jumps. LOOP cleanly combines parallel stepping (for x in xs for i from 0), destructuring (for (k . v) in alist), hash-table traversal (being the hash-keys of tbl using (hash-value v)), filtering (when/unless), and simultaneous accumulation (collect, sum, maximize, count, into named-acc).',
          topics: ['loop for/in/across/from/to/below stepping', 'loop hash-table traversal (being the hash-keys)', 'collect, append, sum, count, maximize, minimize', 'multiple named accumulators with into', 'dolist and dotimes for simple loops'],
          snippet: {
            lang: 'common-lisp',
            code: '(loop for x in \'(3 -1 7 0 4)\n      when (plusp x)\n        collect (* x x) into squares\n        and sum x into total\n      finally (return (values squares total)))\n; => (9 49 16), 14',
            caption: 'One single-pass LOOP computes both filtered squares and their sum without intermediate lists.',
          },
          practice:
            'Write three single-pass LOOP expressions: inverting a hash table, finding the longest string and its index in a vector, and grouping records into an alist.',
        },
        {
          id: 'files-streams-and-unwind-protect',
          title: 'File I/O, string streams, with-open-file, and unwind-protect',
          summary:
            'Common Lisp abstracts files, sockets, strings, and standard I/O uniformly behind streams. Always wrap files in with-open-file (which uses unwind-protect underneath to guarantee close runs even on non-local exits or errors!), read lines safely via (read-line s nil nil) without tripping END-OF-FILE errors, and build strings efficiently in memory using with-output-to-string instead of repeated concatenate calls.',
          topics: ['with-open-file (:direction, :if-exists, :element-type)', 'safe (read-line stream nil nil) EOF sentinel', 'with-output-to-string and with-input-from-string', 'unwind-protect deterministic cleanup primitive', 'safe data reading with *read-eval* bound to NIL'],
          snippet: {
            lang: 'common-lisp',
            code: '(defun read-lines (path)\n  (with-open-file (in path :direction :input :external-format :utf-8)\n    (loop for line = (read-line in nil nil)\n          while line collect line)))',
            caption: 'with-open-file guarantees the stream closes cleanly on normal return, EOF, or errors.',
          },
          practice:
            'Write a safe S-expression config reader that binds *read-eval* to nil inside with-open-file so untrusted files cannot execute #. reader macros, and assemble formatted output with with-output-to-string.',
        },
        {
          id: 'packages-symbols-and-namespaces',
          title: 'Symbol packages: defpackage, in-package, exports, and hygiene',
          summary:
            'Common Lisp packages map symbol names to unique symbol objects at READ time—NOT runtime—allowing large systems to combine dozens of libraries with zero naming collisions. Define each module\'s API cleanly with defpackage (:use #:cl, :export #:public-fn, :local-nicknames ((#:str #:str)) in modern SBCL/UIOP) and start every source file with (in-package #:my-pkg). Always quote package and symbol names inside defpackage with uninterned #:keywords so you don\'t pollute the current package.',
          topics: ['read-time symbol interning and packages', 'defpackage (:use, :export, :import-from, :shadow)', 'package-local nicknames (:local-nicknames)', 'external (pkg:sym) vs internal (pkg::sym) access', 'uninterned #:name convention in defpackage'],
          snippet: {
            lang: 'common-lisp',
            code: '(defpackage #:ledger.core\n  (:use #:cl)\n  (:export #:make-entry #:balance))\n\n(in-package #:ledger.core)',
            caption: 'Using uninterned #: symbols in defpackage avoids interning stray symbols into CL-USER.',
          },
          practice:
            'Split a two-file utility into separate #:calc.core and #:calc.cli packages, verifying that internal helpers require :: while exported symbols resolve cleanly with single :.',
        },
        {
          id: 'asdf-quicklisp-and-fiveam',
          title: 'ASDF system definitions (.asd), Quicklisp, and FiveAM testing',
          summary:
            'ASDF (Another System Definition Facility, bundled with SBCL) declares your project\'s components, dependency loading order (:serial t), external libraries (:depends-on), and test runner hook (:in-order-to ((test-op ...))) inside a declarative .asd file. Manage community libraries cleanly via Quicklisp (ql:quickload) or reproducible project-local snapshots via ocicl / qlot, and verify code with FiveAM (def-suite, test, is, signals) or Rove.',
          topics: ['ASDF defsystem (.asd) and :serial t ordering', 'wiring :in-order-to ((test-op ...)) for asdf:test-system', 'Quicklisp (ql:quickload) and ocicl/qlot pinning', 'FiveAM (def-suite, test, is, signals, run!)', 'loading local systems via ~/common-lisp/'],
          practice:
            'Create an ASDF system with separate main and test systems wired through test-op, write a FiveAM test suite asserting both return values and signaled conditions, and run (asdf:test-system :my-sys).',
        },
      ],
      checkpoint:
        'Build an ASDF-packaged Common Lisp library with clean defpackage exports, equal hash tables, single-pass LOOP analytics, safe *read-eval*-disabled file loading, and passing FiveAM test-op suites.',
    },
    {
      level: 'advanced',
      title: 'Macros, CLOS multiple dispatch, Conditions & Restarts, and live evolution',
      goal: 'Extend Common Lisp syntax cleanly with hygienic defmacro, model extensible architectures with CLOS, and build restartable fault-tolerant pipelines.',
      lessons: [
        {
          id: 'defmacro-backquote-and-gensym',
          title: 'Homoiconic macros: defmacro, backquote, gensym, and once-only',
          summary:
            'Common Lisp macros run arbitrary full-powered Lisp code at compile time to transform AST lists into new Lisp code—letting you invent control structures, domain DSLs, and zero-overhead resource guards (with-*) indistinguishable from built-in operators. Master backquote (`), comma (,), splice (,@), and guarding against the two cardinal macro bugs: variable capture (always bind macro-local variables with (gensym)!) and multiple evaluation (evaluate each caller expression once into a gensymmed let!). Inspect every macro with macroexpand-1.',
          topics: ['defmacro compile-time AST transformation', 'backquote (`), unquote (,), unquote-splicing (,@)', 'preventing variable capture with gensym', 'preventing double-evaluation (once-only idiom)', 'debugging expansions with macroexpand-1'],
          snippet: {
            lang: 'common-lisp',
            code: '(defmacro with-elapsed ((var) &body body)\n  (let ((start (gensym "START")))\n    `(let ((,start (get-internal-real-time)))\n       (multiple-value-prog1 (progn ,@body)\n         (setf ,var (- (get-internal-real-time) ,start))))))',
            caption: 'multiple-value-prog1 preserves ALL return values of body while gensym prevents capturing caller names.',
          },
          practice:
            'Write a hygienic once-only macro and a with-retry macro using gensym and multiple-value-prog1, verifying expansions with macroexpand-1 and testing side-effecting expressions.',
        },
        {
          id: 'clos-classes-and-multiple-dispatch',
          title: 'CLOS: defclass, generic functions, and true multiple dispatch',
          summary:
            'The Common Lisp Object System (CLOS) decouples data from behavior completely: defclass defines slots (:initarg, :initform, :accessor, :reader), while methods belong to generic functions (defgeneric / defmethod) rather than living inside classes! Because CLOS dispatches on the runtime classes of ALL specialized arguments simultaneously (plus exact-value (eql :json) specializers!), cross-cutting operations like (defmethod render ((doc invoice) (out pdf-stream)) ...) require zero Visitor-pattern gymnastics.',
          topics: ['defclass slots (:initarg, :initform, :accessor, :reader)', 'defgeneric and defmethod multiple dispatch', 'eql specializers for value-based dispatch', 'multiple inheritance and C3/CLOS precedence list', 'make-instance and initialize-instance :after'],
          snippet: {
            lang: 'common-lisp',
            code: '(defclass note () ((pitch :initarg :pitch :reader pitch)))\n(defgeneric render (event target))\n\n(defmethod render ((n note) (target (eql :text)))\n  (format nil "NOTE(~a)" (pitch n)))\n(defmethod render ((n note) (target (eql :midi)))\n  (list :note-on (pitch n)))',
            caption: 'Multiple dispatch with eql specializers lets you add new event types OR render targets independently.',
          },
          practice:
            'Model two shape classes (circle, rect) and two output backends (:svg, :ascii) using defclass and multi-dispatched defmethod, adding a third backend without touching shape definitions.',
        },
        {
          id: 'clos-method-combinations-and-live-redefinition',
          title: 'CLOS method combinations (:before/:after/:around) and live evolution',
          summary:
            'CLOS standard method combination composes behavior cleanly across inheritance chains via auxiliary qualifiers: :around methods wrap the entire call and explicitly invoke (call-next-method) (perfect for caching, auth, or transaction scopes), :before methods run most-specific-first before primary methods, and :after methods run least-specific-first afterward. Even more remarkable: redefining a defclass live in a running image automatically migrates existing instances in memory via update-instance-for-redefined-class!',
          topics: [':before, :after, and :around method qualifiers', 'call-next-method and next-method-p', 'custom method combinations (+, list, progn, and)', 'live class redefinition on running instances', 'update-instance-for-redefined-class migration hooks'],
          snippet: {
            lang: 'common-lisp',
            code: '(defmethod render :around (event target)\n  (let ((res (call-next-method)))\n    (format t "~&Rendered ~a -> ~s~%" target res)\n    res))',
            caption: 'An :around method instruments every render combination cleanly without duplicating logging inside primaries.',
          },
          practice:
            'Add a new slot to a defclass while live instances already exist in your SBCL REPL, implement update-instance-for-redefined-class to populate it from old slots, and inspect the migrated objects.',
        },
        {
          id: 'conditions-and-restarts-protocol',
          title: 'Conditions & Restarts: recovering WITHOUT unwinding the stack',
          summary:
            'Common Lisp\'s Condition System goes far beyond try/catch exceptions by separating three roles cleanly: low-level code DETECTS a problem and signals a condition (define-condition / error / signal), intermediate code OFFERS concrete recovery strategies via restart-case (skip-row, use-value, retry) while the call stack is STILL INTACT, and high-level policy code chooses a restart via handler-bind + invoke-restart without destroying local state! Use handler-case only when you genuinely want traditional stack-unwinding catch behavior.',
          topics: ['define-condition custom condition hierarchies', 'restart-case establishing low-level recovery strategies', 'handler-bind + invoke-restart (non-unwinding recovery!)', 'handler-case (unwinding catch) vs handler-bind', 'interactive SLIME/Sly debugger choosing live restarts'],
          snippet: {
            lang: 'common-lisp',
            code: '(define-condition bad-row (error) ((raw :initarg :raw :reader bad-row-raw)))\n\n(defun parse-int-row (s)\n  (restart-case (or (parse-integer s :junk-allowed nil) (error \'bad-row :raw s))\n    (use-value (v) :report "Supply replacement int" v)\n    (skip-row ()   :report "Skip malformed row" nil)))\n\n(handler-bind ((bad-row (lambda (c) (declare (ignore c)) (invoke-restart \'skip-row))))\n  (mapcar #\'parse-int-row \'("10" "oops" "25"))) ; => (10 NIL 25)',
            caption: 'handler-bind selects skip-row at the policy layer while parse-int-row stays completely decoupled from policy.',
          },
          practice:
            'Build a multi-file CSV importer offering skip-row, use-value, and retry-file restarts, testing two separate high-level handler-bind policies (strict abort vs log-and-skip).',
        },
        {
          id: 'reader-macros-and-compiler-macros',
          title: 'Readtables, reader macros, and zero-cost compiler macros',
          summary:
            'Common Lisp exposes not just the macro expander, but the READER itself via set-macro-character and set-dispatch-macro-character (always isolating customizations in named-readtables so you never corrupt global syntax!). For library performance without changing caller syntax, define-compiler-macro lets you optimize specific call patterns at compile time (such as constant-folding format strings or specializing literal regexes) while preserving the ordinary function for funcall and apply.',
          topics: ['readtables and copy-readtable isolation', 'set-dispatch-macro-character custom literal syntax', 'named-readtables safe per-file syntax scoping', 'define-compiler-macro compile-time call specialization', 'preserving first-class function compatibility'],
          practice:
            'Write a define-compiler-macro for a binary power or string-join helper that folds constant arguments at compile time, verifying the optimization using disassemble in SBCL.',
        },
        {
          id: 'bordeaux-threads-and-practical-ecosystem',
          title: 'Portable concurrency (Bordeaux Threads, lparallel) and modern CL libraries',
          summary:
            'Although ANSI CL predates multicore CPUs, modern SBCL runs true OS POSIX threads mapped across cores, standardized portably through bordeaux-threads (make-thread, make-lock, with-lock-held, condition variables) and lparallel (pmap, futures, channels, and work-stealing kernels). Know the battle-tested modern ecosystem: Alexandria (essential utilities), UIOP (portable OS/path/subprocess layer bundled with ASDF), cl-ppcre (blazingly fast compiled regexes), Hunchentoot/Clack (HTTP), and Dexador.',
          topics: ['bordeaux-threads portable OS threads & locks', 'lparallel pmap, futures, and thread pools', 'Alexandria utilities and UIOP portable OS helpers', 'cl-ppcre compiled native-speed regexes', 'thread-safe special variable bindings in SBCL'],
          practice:
            'Parallelize a CPU-bound batch task across cores using lparallel:pmap (or bordeaux-threads with a lock-guarded queue), confirming dynamic special-variable isolation across threads.',
        },
      ],
      checkpoint:
        'Build an ASDF application combining CLOS multiple dispatch + :around instrumentation, a hygienic once-only macro DSL, and a multi-restart Condition-System importer tested under multiple handler-bind policies.',
    },
    {
      level: 'expert',
      title: 'SBCL native compiler, type declarations, specialized arrays, CFFI, MOP, and executables',
      goal: 'Achieve near-C native performance in SBCL via disassemble and type declarations, call C via CFFI, use the CLOS MOP, and ship standalone executables.',
      lessons: [
        {
          id: 'sbcl-compiler-declarations-and-disassemble',
          title: 'SBCL Python compiler, type declarations, notes, and disassemble',
          summary:
            'SBCL\'s native compiler (descended from CMU CL\'s "Python" compiler) performs sophisticated flow-sensitive type inference and emits direct x86_64/ARM64 machine code—not bytecode! In hot loops, add (declare (optimize (speed 3) (safety 1))) and exact type declarations ((type fixnum n), (type (simple-array double-float (*)) v)) to replace boxed generic arithmetic with raw unboxed CPU instructions, reading SBCL\'s compiler optimization notes and (disassemble #\'my-fn) to verify every generic call vanished. Keep safety >= 1 unless thoroughly audited—safety 0 disables bounds and type checks completely.',
          topics: ['(declare (optimize (speed 3) (safety 1) (debug 1)))', 'reading SBCL compiler efficiency notes', '(disassemble #\'fn) verifying x86_64/ARM64 codegen', 'fixnum, (unsigned-byte 64), and double-float unboxing', 'why safety 0 is dangerous on untrusted inputs'],
          snippet: {
            lang: 'common-lisp',
            code: '(defun dot-f64 (a b)\n  (declare (optimize (speed 3) (safety 1))\n           (type (simple-array double-float (*)) a b))\n  (loop for i fixnum below (min (length a) (length b))\n        sum (* (aref a i) (aref b i)) double-float))',
            caption: 'With simple-array double-float declarations, SBCL compiles dot-f64 into tight unboxed SSE/AVX instructions.',
          },
          practice:
            'Compare (disassemble #\'dot-naive) against (disassemble #\'dot-f64) in SBCL, verifying that GENERIC-* and GENERIC-+ calls disappear and measuring speedup with (time ...).',
        },
        {
          id: 'specialized-arrays-memory-and-sb-sprof',
          title: 'Specialized arrays, consing reduction, GC, and sb-sprof profiling',
          summary:
            'A general Lisp vector stores boxed pointers to heap objects, whereas a specialized array ((make-array n :element-type \'(unsigned-byte 8)) or \'double-float) packs unboxed bytes/doubles contiguously with zero per-element GC overhead. Measure both runtime and bytes consed with (time ...) and (room), and pinpoint real hotspots in large SBCL applications using SBCL\'s built-in statistical profiler sb-sprof (sb-sprof:with-profiling (:report :flat :loop nil) ...) or FlameGraph export—avoiding premature micro-optimization outside measured hot loops.',
          topics: ['(simple-array (unsigned-byte 8) (*)) flat storage', 'eliminating inner-loop consing and float boxing', '(time ...) consed-bytes audit and (room) heap summary', 'sb-sprof statistical CPU & allocation profiling', 'SBCL generational GC (gencgc) tuning and dynamic-space-size'],
          practice:
            'Process a 10 MB byte buffer using a general vector versus (simple-array (unsigned-byte 8) (*)), profiling both with (time ...) and sb-sprof:with-profiling.',
        },
        {
          id: 'cffi-foreign-memory-and-callbacks',
          title: 'Portable C interoperability with CFFI and pinned arrays',
          summary:
            'Call any C shared library (SQLite, Raylib, libz, OpenSSL) from Common Lisp portably across SBCL, CCL, and ECL using CFFI (define-foreign-library, use-foreign-library, defcfun, defcstruct). Manage foreign allocations deterministically with with-foreign-object / with-foreign-string (automatically freed on unwind), pass Lisp specialized arrays zero-copy via cffi:with-pointer-to-vector-data (pinning them against GC movement during the C call!), and export Lisp callbacks cleanly with defcallback.',
          topics: ['CFFI define-foreign-library and defcfun', 'defcstruct and foreign-slot-value layouts', 'with-foreign-object / with-foreign-string RAII cleanup', 'zero-copy GC-pinned cffi:with-pointer-to-vector-data', 'defcallback passing Lisp functions to C libraries'],
          snippet: {
            lang: 'common-lisp',
            code: ';; With CFFI:\n;; (cffi:defcfun ("hypot" c-hypot) :double (x :double) (y :double))\n;; (c-hypot 3.0d0 4.0d0) ; => 5.0d0',
            caption: 'CFFI generates direct native foreign calls across SBCL, CCL, and ECL with zero C wrapper files.',
          },
          practice:
            'Bind two functions from libm or zlib via CFFI defcfun, pass a pinned (unsigned-byte 8) Lisp vector via with-pointer-to-vector-data, and verify memory safety across repeated GC cycles.',
        },
        {
          id: 'clos-mop-metaobject-protocol',
          title: 'The Metaobject Protocol (MOP): programming the object system itself',
          summary:
            'CLOS is itself implemented in CLOS via the Metaobject Protocol (standardized portably by closer-mop): classes are instances of standard-class, slots are slot-definition metaobjects, and generic functions are standard-generic-function instances. By subclassing standard-class and specializing validate-superclass, compute-slots, or slot-value-using-class, you can build ORM persistence classes, observable reactive slots, or automatic JSON-schema introspection in fewer than 50 lines—without modifying the compiler.',
          topics: ['closer-mop portable MOP layer', 'metaclasses (subclassing standard-class)', 'validate-superclass and finalize-inheritance', 'slot introspection via class-direct-slots / class-slots', 'intercepting reads/writes with slot-value-using-class'],
          practice:
            'Use closer-mop to inspect a class\'s slots and build a generic to-alist/from-alist serializer that automatically converts any CLOS instance without hand-written boilerplate.',
        },
        {
          id: 'saving-standalone-executables-and-delivery',
          title: 'Delivering standalone native binaries with sb-ext:save-lisp-and-die',
          summary:
            'Deploy Common Lisp applications cleanly without requiring users to install SBCL or Quicklisp by dumping a self-contained native executable via (sb-ext:save-lisp-and-die "my-cli" :toplevel #\'my-pkg:main :executable t :compression t) or ASDF\'s program-op (asdf:make :my-sys). Ensure clean startup by parsing CLI flags with uiop:command-line-arguments, handling Ctrl-C (sb-sys:interactive-interrupt), closing sockets/threads before dumping the image, and setting deterministic exit codes via uiop:quit.',
          topics: ['sb-ext:save-lisp-and-die :executable t :compression t', 'ASDF build-operation "program-op" and :entry-point', 'uiop:command-line-arguments and uiop:quit', 'closing threads/files before image dump', 'handling sb-sys:interactive-interrupt cleanly'],
          snippet: {
            lang: 'common-lisp',
            code: ';; Build script (build.lisp):\n;; (asdf:load-system :my-app)\n;; (sb-ext:save-lisp-and-die "my-app"\n;;   :toplevel #\'my-app:main\n;;   :executable t\n;;   :compression t)',
            caption: 'One call dumps the compiled Lisp image and runtime into a single self-contained native binary.',
          },
          practice:
            'Configure :build-operation "program-op" and :entry-point in an .asd file, build a compressed standalone SBCL executable with asdf:make, and run it outside any Lisp environment.',
        },
        {
          id: 'debugging-reproducibility-and-production-ops',
          title: 'Live production Swank/Slynk ops, reproducible builds, and hygiene',
          summary:
            'Long-running Common Lisp servers can even expose an SSH-tunneled Swank/Slynk REPL port for live inspection, thread dumps, and hot-patching functions on running processes—always binding strictly to 127.0.0.1! Keep deployments reproducible with pinned Quicklisp dists or ocicl/qlot lockfiles, compile with strict warnings ((setq *compile-file-warnings-behaviour* :error) in CI), and audit thread safety and memory retention under sustained load before shipping.',
          topics: ['SSH-tunneled localhost Swank/Slynk live inspection', 'CI strict warning gating (asdf:compile-system)', 'reproducible dependency pinning with ocicl / qlot', 'SBCL --dynamic-space-size and --non-interactive CI flags', 'structured logging and signal handling in daemons'],
          practice:
            'Run a headless CI build command (sbcl --non-interactive --eval ...) that compiles your ASDF system with warnings treated as failures, executes FiveAM tests, and exits with status 0 or 1.',
        },
      ],
      checkpoint:
        'Deliver a compressed standalone SBCL executable built via ASDF program-op featuring a disassembled, zero-consing specialized-array kernel, sb-sprof profile report, MOP or CFFI integration, and automated FiveAM CI tests.',
    },
  ],
  projects: [
    {
      id: 'sexp-inventory-formatter',
      title: 'Exact-rational invoice & S-expression label formatter',
      level: 'foundation',
      pitch:
        'Read inventory items represented as quoted lists and alists, compute line totals and taxes using Common Lisp exact rational ratios with zero floating-point drift, and emit aligned receipts via FORMAT table and list-iteration directives. Practice dynamic *tax-rate* binding and keyword lambda lists.',
      skills: ['exact ratios & numeric tower', 'FORMAT directives', 'dynamic special variables'],
      milestones: [
        'Calculate discounts and taxes strictly in exact ratios before formatting final currency',
        'Render aligned columns and comma-separated tags using ~{~} and padding directives',
        'Verify tax-rate overrides via dynamic let rebinding and edge-case empty inventories',
      ],
    },
    {
      id: 'cons-cell-tree-inspector',
      title: 'Cons-cell visualizer and dotted-pair structure inspector',
      level: 'foundation',
      pitch:
        'Recursively traverse arbitrary Lisp S-expressions to render box-and-pointer ASCII diagrams distinguishing proper lists, dotted pairs, cycles (*print-circle*), and shared tails. Cement eq/eql/equal semantics and car/cdr recursion.',
      skills: ['cons, car, cdr & dotted pairs', 'eq vs equal identity', 'structural recursion'],
      milestones: [
        'Classify atoms, proper lists, and dotted pairs cleanly with recursive helpers',
        'Detect shared cons cells using an eq hash table so shared structure is clearly annotated',
        'Test deeply nested expressions, empty lists, and shared tails in SBCL',
      ],
    },
    {
      id: 'asdf-text-concordance',
      title: 'ASDF-packaged multi-file text concordance & query CLI',
      level: 'core',
      pitch:
        'Index a directory of UTF-8 documents into an :equal hash table mapping normalized words to line-number lists using single-pass LOOP forms and with-open-file streaming. Organize cleanly into defpackage namespaces with an ASDF test-op FiveAM suite.',
      skills: ['make-hash-table :test #\'equal', 'LOOP & with-open-file', 'ASDF, defpackage & FiveAM'],
      milestones: [
        'Stream files safely with (read-line s nil nil) and accumulate inverted postings via incf/push',
        'Support boolean AND/OR queries using sorted sequence operations without destructive sort bugs',
        'Package cleanly in .asd with exported symbols and passing (asdf:test-system :concordance)',
      ],
    },
    {
      id: 'dimensional-sexp-evaluator',
      title: 'Unit-checked symbolic measurement evaluator',
      level: 'core',
      pitch:
        'Build an interactive calculator evaluating S-expression physics formulas like (+ (12 :m) (50 :cm)) while catching dimensional mismatches (adding meters to seconds) cleanly using multiple values and structured defstruct quantities. Protect external input loading with *read-eval* bound to NIL.',
      skills: ['defstruct & ecase dispatch', 'safe *read-eval* NIL reading', 'multiple-value-bind'],
      milestones: [
        'Represent dimensional exponents cleanly and normalize compatible units automatically',
        'Reject mixed incompatible dimensions and unknown operators via structured errors',
        'Verify evaluation across nested formulas and malicious #. reader payloads in FiveAM',
      ],
    },
    {
      id: 'macro-pipeline-and-table-tests',
      title: 'Hygienic threading, once-only, and table-test macro library',
      level: 'core',
      pitch:
        'Author a concise utility package of rock-solid Common Lisp macros—including Clojure-style ->/->>, once-only, with-gensyms, and a declarative deftest-cases table runner—passing strict hygiene and single-evaluation checks. Verify expansions cleanly with macroexpand-1.',
      skills: ['defmacro & backquote/splice', 'gensym & once-only hygiene', 'macroexpand-1 testing'],
      milestones: [
        'Guarantee zero variable capture and single evaluation across side-effecting test arguments',
        'Preserve multiple return values accurately using multiple-value-prog1 where appropriate',
        'Document expansions and pass FiveAM tests verifying both results and expanded forms',
      ],
    },
    {
      id: 'restartable-csv-etl-importer',
      title: 'Condition-and-Restart interactive/batch CSV ETL engine',
      level: 'advanced',
      pitch:
        'Build a fault-tolerant data importer that signals rich custom conditions on malformed rows while offering skip-row, replace-value, and coerce-default restarts right inside the inner parser. Demonstrate three decoupled handler-bind policies—abort-fast, auto-skip with audit log, and interactive operator repair—without rewriting a line of parser code.',
      skills: ['define-condition & restart-case', 'handler-bind & invoke-restart', 'decoupled error policy'],
      milestones: [
        'Establish named restarts with human-readable :report functions at the row-parse boundary',
        'Implement strict, tolerant-audit, and fallback-value callers using handler-bind',
        'Verify in FiveAM that restarts recover in-place without losing accumulated valid rows',
      ],
    },
    {
      id: 'clos-multi-backend-engraver',
      title: 'CLOS multiple-dispatch musical score & diagram renderer',
      level: 'advanced',
      pitch:
        'Model notes, chords, rests, and dynamics as CLOS classes rendered across multiple independent backends (ASCII piano roll, SVG vector output, MIDI event stream) using true multiple dispatch and :around instrumentation methods. Support live class redefinition seamlessly in SBCL.',
      skills: ['CLOS defclass & multiple dispatch', ':before/:after/:around qualifiers', 'live class evolution'],
      milestones: [
        'Dispatch (render event backend) across 4 event classes and 3 output backends cleanly',
        'Use :around and :before methods to enforce transposition and timing-audit invariants',
        'Demonstrate adding a velocity slot live to running instances via update-instance-for-redefined-class',
      ],
      stretch: 'Use closer-mop slot introspection to serialize any CLOS score automatically to/from S-expressions.',
    },
    {
      id: 'lparallel-log-query-engine',
      title: 'Multicore parallel log search engine with lparallel & cl-ppcre',
      level: 'advanced',
      pitch:
        'Combine bordeaux-threads/lparallel worker pools with cl-ppcre compiled regexes to scan large log directories concurrently across CPU cores. Aggregate per-file matches deterministically while preserving clean Condition-System error reporting for unreadable files.',
      skills: ['lparallel / bordeaux-threads', 'cl-ppcre compiled regexes', 'Condition System recovery'],
      milestones: [
        'Pre-compile regex scanners once outside hot loops and distribute file shards across workers',
        'Handle unreadable or binary files via restarts rather than aborting sibling worker threads',
        'Benchmark 1..8 worker scaling and verify identical sorted output across runs',
      ],
    },
    {
      id: 'symbolic-rule-rewriter-dsl',
      title: 'Macro-compiled symbolic algebra & rule-rewriting engine',
      level: 'expert',
      pitch:
        'Build a pattern-matching symbolic differentiator and algebraic simplifier whose rewrite rules compile via defmacro into direct nested conditional code—complete with a step-by-step trace debugger, exact rational arithmetic, and a MOP-extensible operator table. Ship as an ASDF system with FiveAM proofs.',
      skills: ['macro-compiled pattern DSLs', 'exact symbolic algebra', 'closer-mop & ASDF'],
      milestones: [
        'Compile declarative rewrite rules (defrule (+ ?x 0) => ?x) into fast Lisp functions',
        'Implement symbolic differentiation, constant folding, and interactive step-trace inspection',
        'Verify algebraic identities and non-termination cycle guards across a FiveAM suite',
      ],
    },
    {
      id: 'sbcl-native-numerical-cli',
      title: 'Disassembled zero-consing SBCL numerical engine & standalone binary',
      level: 'expert',
      pitch:
        'Implement a 2D image-convolution or particle-physics kernel in SBCL using (simple-array double-float (*)) storage and targeted type declarations audited via (disassemble ...) and sb-sprof until inner-loop consing hits 0 bytes. Package into a compressed standalone executable via ASDF program-op and optionally compare against a CFFI C kernel.',
      skills: ['SBCL type declarations & disassemble', 'zero-consing specialized arrays', 'sb-sprof & save-lisp-and-die'],
      milestones: [
        'Build an unoptimized idiomatic reference and a declared specialized-array hot kernel',
        'Verify zero inner-loop consing via (time ...), (disassemble ...), and sb-sprof reports',
        'Deliver a compressed standalone executable via ASDF program-op passing headless CI tests',
      ],
    },
  ],
  books: [
    {
      title: 'Practical Common Lisp',
      author: 'Peter Seibel',
      kind: 'book',
      free: true,
      url: 'https://gigamonkeys.com/book/',
      note: 'The best modern introduction—covers REPL workflow, macros, CLOS, conditions/restarts, and real practical projects.',
    },
    {
      title: 'Paradigms of Artificial Intelligence Programming (PAIP)',
      author: 'Peter Norvig',
      kind: 'book',
      free: true,
      note: 'Masterpiece of software engineering and idiomatic Common Lisp: symbolic compilers, pattern matchers, logic engines, and efficiency.',
    },
    {
      title: 'On Lisp',
      author: 'Paul Graham',
      kind: 'book',
      free: true,
      note: 'Classic deep dive into bottom-up programming, advanced macro design, anaphoric macros, and embedded languages.',
    },
    {
      title: 'Common Lisp Recipes',
      author: 'Edmund Weitz',
      kind: 'book',
      note: 'Pragmatic senior-level problem/solution reference covering packages, CLOS, MOP, conditions, optimization, and delivery.',
    },
  ],
  resources: [
    {
      title: 'Common Lisp HyperSpec (CLHS)',
      kind: 'docs',
      url: 'https://www.lispworks.com/documentation/HyperSpec/Front/',
      free: true,
      note: 'Complete browsable ANSI Common Lisp standard—the authoritative reference for every operator, format directive, and edge case.',
    },
    {
      title: 'The Common Lisp Cookbook',
      kind: 'docs',
      url: 'https://lispcookbook.github.io/cl-cookbook/',
      free: true,
      note: 'Up-to-date community guide to modern SBCL, ASDF, Quicklisp, CLOS, threads, web dev, and building standalone binaries.',
    },
    {
      title: 'Practical Common Lisp (Free Online)',
      kind: 'book',
      url: 'https://gigamonkeys.com/book/',
      free: true,
      note: 'Complete free web edition of Peter Seibel\'s acclaimed Common Lisp textbook.',
    },
    {
      title: 'SBCL User Manual',
      kind: 'docs',
      url: 'https://www.sbcl.org/manual/',
      free: true,
      note: 'Official guide to SBCL\'s native compiler, efficiency notes, type declarations, sb-sprof profiler, and save-lisp-and-die.',
    },
    {
      title: 'Exercism Common Lisp Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/common-lisp',
      free: true,
      note: 'Curated exercises with automated test suites covering cons cells, LOOP, CLOS, macros, and conditions.',
    },
  ],
}
