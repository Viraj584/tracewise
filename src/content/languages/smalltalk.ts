import type { Language } from '../schema'

export const language: Language = {
  id: 'smalltalk',
  name: 'Smalltalk',
  family: 'legacy',
  year: 1972,
  creators: 'Alan Kay, Dan Ingalls, Adele Goldberg, and the Xerox PARC Learning Research Group',
  paradigms: ['pure object-oriented', 'message-passing', 'reflective', 'live image-based'],
  typing: 'dynamic, strong',
  usedFor: [
    'live moldable programming and software archaeology (Pharo, Glamorous Toolkit)',
    'rapid domain modeling, live debugging, and DSL environments',
    'high-throughput object databases and financial/logistics systems (GemStone/S, VAST)',
    'studying pure OOP, metaclasses, and JIT virtual machine design (Cog/Spur)',
  ],
  tagline: 'Enter a live object world where syntax fits on a postcard, control flow is message passing, and you edit code inside the debugger.',
  hello: {
    lang: 'smalltalk',
    code: 'Transcript show: \'Hello from Smalltalk\'; cr.',
  },
  visual: 'vm-bytecode',
  related: ['ruby', 'objective-c', 'common-lisp', 'elixir', 'python'],
  stages: [
    {
      level: 'foundation',
      title: 'Pharo image, postcard syntax, message precedence, and literals',
      goal: 'Evaluate expressions in a live Pharo Playground, predict unary/binary/keyword precedence accurately, and inspect live objects.',
      lessons: [
        {
          id: 'pharo-image-and-live-playground',
          title: 'The live image: Pharo Launcher, Playground, and Inspector',
          summary:
            'Smalltalk is not a text-file compiler—it is a live, persistent virtual machine image (managed cleanly today via Pharo Launcher) where every class, method, window, and stack frame is a live object you can inspect and modify while running. Start in the Playground: evaluate expressions with Do It (Cmd/Ctrl+D), Print It (Cmd/Ctrl+P), and Inspect It (Cmd/Ctrl+I) to open an interactive object inspector. Never forget that saving the image snapshots your live heap, while real source code is exported via Iceberg/Git.',
          topics: ['Pharo Launcher and .image / .changes / .sources files', 'Playground Do It, Print It, and Inspect It', 'everything is an object (numbers, booleans, classes, stack frames)', 'Transcript output and live object inspection', 'comments in double quotes ("...") vs strings in single quotes (\'...\')'],
          snippet: {
            lang: 'smalltalk',
            code: '"Double quotes are comments; single quotes are Strings."\n| greeting |\ngreeting := \'Hello, Pharo!\'.\nTranscript show: greeting; cr.\ngreeting asUppercase',
            caption: 'Local temporaries sit between | bars |, assignment is :=, and periods separate statements.',
          },
          practice:
            'Open a Pharo 12 image via Pharo Launcher, evaluate five expressions in Playground with Print It and Inspect It, and inspect the live SmallInteger class object itself.',
        },
        {
          id: 'three-message-kinds-and-precedence',
          title: 'Unary, binary, and keyword messages (and the 3 + 4 * 2 rule)',
          summary:
            'Smalltalk\'s entire syntax fits on a postcard because there are only three message forms, always evaluated strictly left-to-right in one fixed precedence order: **unary** (`4 squared`) first, **binary** (`+`, `*`, `,`, `@`) second, and **keyword** (`copyFrom: 1 to: 3`) last! Because ALL binary operators share equal precedence, `3 + 4 * 2` evaluates to `14` (NOT `11`!)—one of the first surprises for every newcomer. Use parentheses whenever mathematical precedence matters.',
          topics: ['unary messages (no arguments: \'west\' asUppercase)', 'binary messages (+, *, <, =, , concatenation, @ Point)', 'keyword messages (selector split by colons: at:put:)', 'strict precedence: parentheses > unary > binary > keyword', 'why 3 + 4 * 2 equals 14 in Smalltalk'],
          snippet: {
            lang: 'smalltalk',
            code: '3 + 4 * 2.                 "=> 14 (left-to-right binary!)"\n3 + (4 * 2).               "=> 11 (parentheses override)"\n\'station\' copyFrom: 1 to: 4. "=> \'stat\' (1-based indexing)"\n10@20 x.                   "=> 10 (unary x binds to 20? No: 10@(20 x)!)"',
            caption: 'Remember unary binds tighter than binary: write (10@20) x to extract the x coordinate of a Point.',
          },
          practice:
            'Predict the exact evaluation order and result of eight mixed unary/binary/keyword expressions on paper first, then verify each one in Pharo Playground using Print It.',
        },
        {
          id: 'cascades-and-yourself',
          title: 'Message cascades (;) and why yourself exists',
          summary:
            'Sending a semicolon `;` sends multiple consecutive messages to the SAME receiver without introducing a temporary variable. A classic subtle bug occurs when the final cascaded message returns its argument rather than the collection—for example `OrderedCollection new add: 3; add: 5` returns `5`, NOT the collection! Always end mutating cascades with `; yourself` (defined on `Object` simply as `^ self`) so the whole expression evaluates to the receiver itself.',
          topics: ['cascading messages with semicolon (;)', 'what add: returns vs what you expect', 'the ; yourself idiom on Object', 'chaining builders and Transcript writes cleanly', 'identifying the exact cascade receiver'],
          snippet: {
            lang: 'smalltalk',
            code: '| list |\nlist := OrderedCollection new\n    add: \'West\';\n    add: \'East\';\n    yourself.\nlist size. "=> 2"',
            caption: 'Without ; yourself, list would be bound to the String \'East\' instead of the OrderedCollection.',
          },
          practice:
            'Compare OrderedCollection new add: 10; add: 20 against OrderedCollection new add: 10; add: 20; yourself in Playground, and format a 4-line Transcript summary using a single cascade.',
        },
        {
          id: 'numbers-fractions-symbols-and-arrays',
          title: 'Exact Fractions, LargeIntegers, Symbols, and Array literals',
          summary:
            'Smalltalk\'s numeric tower automatically promotes `SmallInteger` to arbitrary-precision `LargePositiveInteger` (`100 factorial` never overflows!) and represents exact rational `Fraction` values natively (`(1/3) + (1/6)` evaluates to exact `1/2`, not `0.5000000000000001`). Distinguish `\'abc\'` (mutable/distinct `String`) from `#abc` (interned unique `Symbol`, where `#foo == #foo` is always true), and `#(1 2 3)` (compile-time literal Array) from `{ 1 + 2 . 3 + 4 }` (runtime-evaluated dynamic Array).',
          topics: ['SmallInteger auto-promotion to LargeInteger', 'exact Fraction arithmetic (1/3 + 1/6)', 'String (\'a\') vs interned Symbol (#a) and Character ($a)', 'literal arrays #(...) vs dynamic brace arrays { a . b }', '1-based indexing across all Smalltalk collections'],
          snippet: {
            lang: 'smalltalk',
            code: '(1 / 3) + (1 / 6).        "=> (1/2) exact Fraction"\n50 factorial.             "=> exact 65-digit LargeInteger"\n{ 2 + 2 . \'hi\' size }.   "=> #(4 2) evaluated at runtime"\n#zone == #zone.           "=> true (interned Symbol identity)"',
            caption: 'Exact Fractions and arbitrary-precision integers work automatically without importing any math library.',
          },
          practice:
            'Compute exact harmonic sums up to 1/20 using Fraction arithmetic in Playground, compare them against Float equivalents, and inspect the difference between #(1 + 2) and { 1 + 2 }.',
        },
        {
          id: 'blocks-and-message-based-control-flow',
          title: 'Block closures ([ ... ]) and why Smalltalk has no if/while keywords',
          summary:
            'Smalltalk has ZERO built-in `if`, `else`, `while`, or `for` keywords! Instead, square-bracket blocks (`[ :x | x * 2 ]`) defer evaluation as first-class lexical closures, and `True` and `False` are ordinary classes that implement `ifTrue:ifFalse:` differently (`True` evaluates the first block; `False` evaluates the second!). Loops are simply messages sent to blocks (`[ count < 5 ] whileTrue: [ ... ]`) or integers (`5 timesRepeat: [ ... ]`, `1 to: 10 do: [ :i | ... ]`).',
          topics: ['block closures ([ :arg | body ]) and value / value:', 'True and False implementing ifTrue:ifFalse: polymorphically', 'whileTrue:, whileFalse:, timesRepeat:, and to:do:', 'lexical capture and non-local returns (^ inside a block)', 'inspecting BlockClosure objects live'],
          snippet: {
            lang: 'smalltalk',
            code: '| square sum |\nsquare := [ :n | n * n ].\nsum := 0.\n1 to: 5 do: [ :i | sum := sum + (square value: i) ].\nsum. "=> 55"',
            caption: 'Even counted loops (to:do:) are ordinary keyword messages sent to an Integer with a Block argument.',
          },
          practice:
            'Browse the actual source code of True>>ifTrue:ifFalse: and False>>ifTrue:ifFalse: in Pharo\'s System Browser, then write a custom integer helper method ifEven:ifOdd: taking two blocks.',
        },
        {
          id: 'methods-self-and-explicit-return',
          title: 'Anatomy of a method: self, implicit return, and ^ caret return',
          summary:
            'Every Smalltalk method belongs to a class, begins with its selector signature (`deposit: anAmount`), optionally declares local temps (`| oldBalance |`), and executes statements. Crucially, if you omit the caret return (`^`), a Smalltalk method implicitly returns `self`—never the last expression! Conversely, a caret `^` inside a block performs a **non-local return** from the enclosing home method, which makes early returns inside `ifTrue: [ ^ 0 ]` work naturally.',
          topics: ['method header (unary, binary, keyword)', 'implicit return of self vs explicit ^ return', 'non-local return (^ inside nested blocks)', 'super message lookup starting in the superclass', 'method protocols (accessing, testing, printing, private)'],
          practice:
            'Create a small Counter class in Pharo\'s System Browser with increment, value, and printOn: methods organized into proper protocols, verifying what increment returns with and without ^.',
        },
      ],
      checkpoint:
        'Using Pharo Playground and System Browser, build and test a small Money or Rational calculator class that exercises exact Fractions, cascades with yourself, block control flow, and clean method protocols.',
    },
    {
      level: 'core',
      title: 'Collection protocol, Streams, equality/hashing, and SUnit TDD',
      goal: 'Compose expressive collection pipelines, build streaming formatters, maintain equality/hash laws, and practice live test-first development in SUnit.',
      lessons: [
        {
          id: 'collection-protocol-higher-order',
          title: 'The Collection protocol: collect:, select:, reject:, detect:, inject:',
          summary:
            'Smalltalk invented the functional collection vocabulary later borrowed by Ruby, Python, and Java Streams: `collect:` (map), `select:` (filter), `reject:` (inverse filter), `detect:ifNone:` (find first with fallback block), `anySatisfy:` / `allSatisfy:`, `groupedBy:`, `flatCollect:`, and `inject:into:` (fold/reduce). Every collection returns the most appropriate species (selecting from a `Set` returns a `Set`; from a `String` returns a `String`), and `ifNone:` takes a lazy block so default work never runs on a hit.',
          topics: ['do:, collect:, select:, reject:, flatCollect:', 'detect:ifNone: safe element search', 'inject:into: accumulator folds', 'groupedBy: and sum: / max / min', 'collection species preservation across Array, Set, OrderedCollection'],
          snippet: {
            lang: 'smalltalk',
            code: '| nums total |\nnums := #(3 8 2 9 4).\ntotal := (nums select: [ :n | n > 3 ])\n    inject: 0 into: [ :acc :n | acc + (n * n) ].\ntotal. "=> 161"',
            caption: 'Rich higher-order messages replace manual index loops across every collection class uniformly.',
          },
          practice:
            'Solve three data-transformation tasks over a collection of association/record objects using select:, groupedBy:, collect:, and inject:into:, verifying empty-collection edge cases.',
        },
        {
          id: 'dictionaries-sets-and-bags',
          title: 'Dictionaries, Sets, Bags, and lazy at:ifAbsentPut:',
          summary:
            'Master Smalltalk\'s associative and hashed collections: `Dictionary` (maps keys via `=` and `hash`), `IdentityDictionary` (maps keys by pointer identity `==`), `Set` (unique elements), and `Bag` (multiset frequency counter—`#(a b a c a) asBag occurrencesOf: #a` gives `3` in one line!). Use `dict at: key ifAbsent: [ default ]` and `dict at: key ifAbsentPut: [ expensiveInit ]` so missing-key lookups stay concise, safe, and lazy.',
          topics: ['Dictionary at:ifAbsent: and at:ifAbsentPut:', 'keysAndValuesDo: iteration', 'Bag built-in frequency multiset', 'Set deduplication and union:/intersection:', 'IdentityDictionary (==) vs Dictionary (=)'],
          snippet: {
            lang: 'smalltalk',
            code: '| groups |\ngroups := Dictionary new.\n#(\'ada\' \'apl\' \'cobol\') do: [ :w |\n    (groups at: w first ifAbsentPut: [ OrderedCollection new ]) add: w ].\ngroups at: $a. "=> an OrderedCollection(\'ada\' \'apl\')"',
            caption: 'at:ifAbsentPut: initializes bucket collections lazily only on the first key hit.',
          },
          practice:
            'Build a word-frequency and first-letter concordance using Bag and Dictionary at:ifAbsentPut:, and inspect the live resulting objects in the Pharo Inspector.',
        },
        {
          id: 'streams-and-filesystem-io',
          title: 'Streams (String streamContents:) and Pharo FileSystem',
          summary:
            'Concatenating strings in a loop with `,` copies the entire prefix every time (O(n²)). Always assemble strings and reports via `String streamContents: [ :stream | ... ]`, which writes into a buffered `WriteStream` and returns the final `String` cleanly—the exact same protocol (`nextPutAll:`, `cr`, `print:`) used by `Object>>printOn:`. For files and directories, Pharo\'s modern `FileSystem` API (`\'notes.txt\' asFileReference readStreamDo: [ :s | ... ]`) closes handles deterministically via block guards.',
          topics: ['String streamContents: [ :s | ... ] O(n) building', 'ReadStream and WriteStream (next, nextPut:, nextPutAll:, upTo:)', 'overriding printOn: aStream for readable inspection', 'FileSystem (\'path\' asFileReference, readStreamDo:, writeStreamDo:)', 'avoiding O(n^2) string comma concatenation in loops'],
          snippet: {
            lang: 'smalltalk',
            code: 'String streamContents: [ :s |\n    #(\'Ada\' \'Smalltalk\' \'APL\') do: [ :name | s nextPutAll: name ]\n        separatedBy: [ s nextPutAll: \', \' ] ]',
            caption: 'do:separatedBy: paired with String streamContents: eliminates trailing-comma edge cases completely.',
          },
          practice:
            'Override printOn: on a custom ReceiptLine class and build a CSV exporter using String streamContents: and FileReference writeStreamDo:, comparing speed against repeated , concatenation.',
        },
        {
          id: 'equality-identity-and-hash-contract',
          title: 'Equality (=), identity (==), and the hash invariant',
          summary:
            'In Smalltalk, `==` tests whether two references point to the exact same object in memory (never override `==`!), while `=` tests value equality. Whenever you override `=` on a value object (like `Money` or `Station`), you MUST also override `hash` so that `a = b` ALWAYS implies `a hash = b hash`—otherwise `Set` and `Dictionary` silently lose your objects! Also never mutate fields participating in `hash` while the object is stored as a `Dictionary` key or `Set` member.',
          topics: ['== object identity vs = value equality', 'mandatory invariant: a = b implies a hash = b hash', 'implementing = safely (self == other, self species = other species)', 'combining field hashes with bitXor:', 'consequences of mutating a hashed key inside a Set'],
          snippet: {
            lang: 'smalltalk',
            code: '= anObject\n    self == anObject ifTrue: [ ^ true ].\n    self class = anObject class ifFalse: [ ^ false ].\n    ^ currency = anObject currency and: [ amount = anObject amount ]\n\nhash\n    ^ currency hash bitXor: amount hash',
            caption: 'Matching = and hash implementations make custom value objects first-class Set and Dictionary keys.',
          },
          practice:
            'Implement = and hash on a Money(amount, currency) class, test storing duplicate Money instances inside a Set, and deliberately break hash to witness Set lookup failing.',
        },
        {
          id: 'sunit-and-debugger-driven-development',
          title: 'SUnit (the original xUnit) and Debugger-Driven Development',
          summary:
            'Kent Beck wrote SUnit in Smalltalk, birthing the entire xUnit family (JUnit, NUnit, pytest). In Pharo, TDD feels radically different from file-based languages: write a `TestCase` calling a method or class that does not exist yet, run it, let the live **Debugger** open on `MessageNotUnderstood`, click **Create** right inside the Debugger to define the method while inspecting the live receiver and arguments, press **Proceed**, and watch the test turn green without restarting the program!',
          topics: ['TestCase subclasses and test* method convention', 'setUp / tearDown and assert:, assert:equals:, should:raise:', 'live edit-and-continue Debugger-Driven Development', 'clicking Create inside MessageNotUnderstood frames', 'green/red test icons directly in the System Browser'],
          snippet: {
            lang: 'smalltalk',
            code: 'MoneyTest >> testSameCurrencyAddition\n    | sum |\n    sum := (Money usd: 10) + (Money usd: 15).\n    self assert: sum equals: (Money usd: 25).\n    self should: [ (Money usd: 10) + (Money eur: 5) ] raise: Error',
            caption: 'SUnit tests live directly in the image and run in milliseconds with zero compile-link-restart wait.',
          },
          practice:
            'Practice Debugger-Driven Development: write MoneyTest first before creating the Money class, run the test, create the class and methods live from inside the Pharo Debugger, and proceed to green.',
        },
        {
          id: 'exceptions-resumable-and-ensure',
          title: 'Exceptions: on:do:, ensure:, and resumable signaling',
          summary:
            'Smalltalk exceptions are rich objects (not mere stack-unwinding jumps): wrap risky blocks with `[ ... ] on: ZeroDivide do: [ :ex | ... ]` and guarantee cleanup with `[ ... ] ensure: [ stream close ]` (the equivalent of `try/finally`) or `ifCurtailed:` (cleanup ONLY on abnormal exit). Uniquely, Smalltalk exceptions execute handler blocks BEFORE unwinding the stack—so a handler can call `ex resume: fallbackValue` to continue right where the error was signaled, or `ex retry` / `ex pass`!',
          topics: ['Error, Notification, Warning, and custom Exception subclasses', 'on:do: handling and ensure: / ifCurtailed: cleanup', 'unwinding vs resumable exceptions (ex resume: val)', 'ex return:, ex retry, and ex pass control actions', 'signaling with MyError signal: \'message\''],
          snippet: {
            lang: 'smalltalk',
            code: '| safeRatio |\nsafeRatio := [ 10 / 0 ]\n    on: ZeroDivide\n    do: [ :ex | ex resume: 0 ].\nsafeRatio. "=> 0"',
            caption: 'Because the stack has not unwound yet, ex resume: supplies a substitute result directly to the failing send.',
          },
          practice:
            'Define a custom CurrencyMismatchError subclass of Error, write a resumable Notification handler that supplies an exchange rate dynamically via ex resume:, and protect a resource with ensure:.',
        },
      ],
      checkpoint:
        'Develop a complete SUnit-tested Money & Portfolio package in Pharo using Debugger-Driven Development, proper = / hash contracts, String streamContents: reports, and custom resumable/recoverable exceptions.',
    },
    {
      level: 'advanced',
      title: 'Metaclasses, reflection, doesNotUnderstand:, design patterns, and moldable UI',
      goal: 'Navigate the Class/Metaclass protocol, build dynamic proxies via doesNotUnderstand:, apply polymorphic Smalltalk patterns, and craft custom moldable Inspector views.',
      lessons: [
        {
          id: 'classes-metaclasses-and-class-side',
          title: 'Classes as objects, Metaclasses, and class-side constructors',
          summary:
            'In Smalltalk, classes themselves are first-class live objects: `Point` is the sole instance of `Point class` (its metaclass), which inherits in parallel from `Object class`, closing neatly in a clean reflective loop (`Metaclass` -> `ClassDescription` -> `Behavior`). Use the **class side** for factory constructors (`Station named: \'West\' zone: 2`) and shared constants rather than exposing half-initialized `new` instances, and remember `self new` inside a class-side constructor dispatches polymorphically to subclasses!',
          topics: ['instance side vs class side in the System Browser', 'the parallel Class / Metaclass inheritance hierarchy', 'class-side factory constructors using self new', 'class variables (shared across subclasses) vs class instance variables (per class)', 'avoiding hard-coding class names inside factory methods'],
          snippet: {
            lang: 'smalltalk',
            code: '"Class-side constructor on Station class:"\nnamed: aString zone: anInteger\n    ^ self new\n        name: aString;\n        zone: anInteger;\n        yourself',
            caption: 'Calling self new (instead of Station new) ensures subclasses inherit the factory constructor cleanly.',
          },
          practice:
            'Trace Point class, Point class class, and Point class superclass in Playground Inspector, and build a class-side factory on a base Vehicle class inherited cleanly by a Train subclass.',
        },
        {
          id: 'reflection-senders-and-live-queries',
          title: 'Introspection, perform:, senders/implementors, and live archaeology',
          summary:
            'Because the entire IDE and standard library live as queryable objects in the same image, you can script codebase queries directly in Playground: `Object allSubclasses`, `Point selectors`, `aClass allInstances`, `obj perform: #asUppercase`, and `CompiledMethod>>senders`. Learning to navigate via **Senders** (`Cmd/Ctrl+N`), **Implementors** (`Cmd/Ctrl+M`), and **Spotter** (`Shift+Enter`) turns understanding a 100,000-line codebase into seconds of live exploration rather than fragile text grepping.',
          topics: ['perform:, perform:with:, respondsTo:, isKindOf:', 'querying allSubclasses, selectors, instVarNames, allInstances', 'Senders (Cmd+N), Implementors (Cmd+M), and References', 'Smalltalk globals system dictionary', 'live refactoring browser (rename method/extract method)'],
          snippet: {
            lang: 'smalltalk',
            code: '"Find every class in Collection with more than 40 methods:"\n(Collection withAllSubclasses select: [ :c | c methodDictionary size > 40 ])\n    collect: [ :c | c name -> c methodDictionary size ]',
            caption: 'In Smalltalk, analyzing your own architecture is just a one-line collection query over live class objects.',
          },
          practice:
            'Write three reflective Playground queries: find all subclasses of Exception, list all methods in your package without senders, and dynamically dispatch a method table using perform:with:.',
        },
        {
          id: 'doesnotunderstand-proxies-and-metaprogramming',
          title: 'Dynamic proxies with doesNotUnderstand: and ProtoObject',
          summary:
            'When an object receives a message not found anywhere in its superclass chain, the VM invokes `doesNotUnderstand: aMessage` with a first-class `Message` object (`selector`, `arguments`, `sendTo:`). By subclassing `ProtoObject` (the minimal superclass above `Object` with almost no methods), you can build transparent logging proxies, lazy-loading object-database stubs (exactly how GemStone/S works!), and remote RPC proxies in 15 lines of Smalltalk. Always guard against infinite recursion if your proxy accidentally sends an unknown message to itself!',
          topics: ['doesNotUnderstand: aMessage runtime hook', 'Message objects (selector, arguments, sendTo:)', 'subclassing ProtoObject for minimal transparent proxies', 'logging, lazy-loading, and remote RPC proxy patterns', 'guarding against infinite DNU recursion'],
          snippet: {
            lang: 'smalltalk',
            code: 'LoggingProxy >> doesNotUnderstand: aMessage\n    log add: aMessage selector.\n    ^ aMessage sendTo: target',
            caption: 'Intercepting every send via ProtoObject + doesNotUnderstand: builds a zero-boilerplate tracing proxy.',
          },
          practice:
            'Implement a ProtoObject-based LoggingProxy that records every selector and argument sent to a target OrderedCollection, delegates via aMessage sendTo: target, and verifies recorded calls in SUnit.',
        },
        {
          id: 'polymorphism-double-dispatch-and-patterns',
          title: 'Best Practice Patterns: eliminating conditionals with double dispatch',
          summary:
            'Smalltalk shaped modern OO design (the Gang of Four book and Kent Beck\'s *Smalltalk Best Practice Patterns* come straight from Smalltalk). Instead of writing `if (x isKindOf: Euro)` chains across a codebase, push behavior onto the objects themselves using **Double Dispatch** (e.g., `a + b` sends `b addToMoney: self` so both receiver and argument types dispatch polymorphically!), **Null Object** patterns eliminating `ifNil:` clutter, and **Command** objects for undoable edits.',
          topics: ['replacing type-checks with polymorphism', 'Double Dispatch (exact numeric/currency coercion)', 'Null Object pattern eliminating nil checks', 'Command pattern with do/undo history stacks', 'Kent Beck\'s composed-method and intention-revealing selector style'],
          practice:
            'Implement Double Dispatch between scalar Money and multi-currency MoneyBag objects so Money + MoneyBag and MoneyBag + Money both work with zero isKindOf: type checks.',
        },
        {
          id: 'moldable-inspector-and-spec2-morphic',
          title: 'Moldable development: custom Inspector views, Spec2, and Morphic',
          summary:
            'Modern Pharo and **Glamorous Toolkit (GT)** pioneer **Moldable Development**: instead of staring at raw instance variables while debugging a domain object (like a graph, transit schedule, or parser AST), you add a 6-line `<inspectorPresentationOrder: 1 title: \'Timeline\'>` method right on your domain class so the Inspector renders a custom table, tree, or Roassal visualization live! Build interactive desktop tools cleanly with Pharo\'s **Spec2** presenter framework (separating UI widgets from domain models) or direct-manipulation **Morphic** canvases.',
          topics: ['<inspectorPresentationOrder:title:> custom Pharo Inspector extensions', 'Glamorous Toolkit (GT) moldable tools philosophy', 'Spec2 presenter-based UI architecture', 'Morphic direct-manipulation graphical objects', 'Roassal agile data visualization inside the image'],
          practice:
            'Add a custom <inspectorPresentationOrder: 1 title: \'Items\'> table view to your Portfolio or TransitSchedule class in Pharo, inspect a live instance, and verify the new custom tab renders live data.',
        },
        {
          id: 'seaside-zinc-ston-and-neojson',
          title: 'Modern I/O & Web: Zinc HTTP, NeoJSON, STON, and Seaside',
          summary:
            'Pharo ships an extraordinarily clean networking and serialization stack: **Zinc HTTP Components** (`ZnClient` / `ZnServer`—pure Smalltalk HTTP/1.1 client and server), **STON** (Smalltalk Object Notation—JSON extended with class tags and circular-reference preservation), **NeoJSON** for typed JSON mapping, and **Seaside**, the pioneering continuation-based web framework where multi-step web workflows compose like ordinary method calls (`self call: editor`).',
          topics: ['ZnClient HTTP requests and ZnServer embedded web endpoints', 'NeoJSONReader / NeoJSONWriter typed JSON mapping', 'STON object serialization preserving graphs and types', 'Seaside stateful component & continuation web architecture', 'building REST microservices in Pharo'],
          snippet: {
            lang: 'smalltalk',
            code: '| response |\nresponse := ZnClient new\n    url: \'https://httpbin.org/json\';\n    get.\nNeoJSONReader fromString: response',
            caption: 'Zinc HTTP and NeoJSON let live Smalltalk images query and serve modern REST/JSON APIs effortlessly.',
          },
          practice:
            'Spin up a local ZnServer endpoint in Pharo returning JSON serialized via NeoJSON (or STON), query it with ZnClient inside an SUnit test, and shut the server down cleanly in tearDown.',
        },
      ],
      checkpoint:
        'Build a Pharo domain workbench featuring class-side factories, Double Dispatch, a ProtoObject logging proxy, a custom moldable Inspector tab, and a Zinc/NeoJSON API verified by SUnit.',
    },
    {
      level: 'expert',
      title: 'Cog/Spur VM internals, profiling, concurrency, and Iceberg/Metacello shipping',
      goal: 'Understand the Cog JIT and Spur GC, profile message/allocation hotspots, build concurrent Smalltalk processes, and ship reproducible Git-backed packages via Iceberg and Metacello.',
      lessons: [
        {
          id: 'cog-spur-vm-bytecode-and-become',
          title: 'Cog JIT, Spur object memory, OpalCompiler, and atomic become:',
          summary:
            'Modern Pharo, Squeak, and Cuis run on the **OpenSmalltalk Cog/Spur VM**—a fast native x86_64/ARM64 JIT compiler with Polymorphic Inline Caches (PICs) that turns dynamic message sends into near-direct calls, backed by Spur\'s generational scavenging + mark-compact garbage collector and immediate tagged objects (`SmallInteger`, `Character`, 64-bit `SmallFloat64`). Inspect compiled bytecode right inside the image via `(Point >> #+) symbolicBytecodes`, and understand Smalltalk\'s mind-bending `a become: b` primitive—which atomically swaps object identities across the entire heap (used for live schema migration and lazy proxies)!',
          topics: ['OpalCompiler AST -> bytecode -> CompiledMethod inspection', 'Cog JIT and Polymorphic Inline Caches (PICs)', 'Spur 64-bit object headers and immediate tagged types', 'Spur generational scavenger + old-space GC', 'become: / becomeForward: atomic object identity migration'],
          snippet: {
            lang: 'smalltalk',
            code: '"Inspect the exact VM bytecodes of SmallInteger>>+ or Point>>x:"\n(Point >> #x) symbolicBytecodes.\n(Point >> #x) literals.',
            caption: 'Even the compiler (OpalCompiler) and bytecode objects are live Smalltalk instances inspectable at runtime.',
          },
          practice:
            'Inspect symbolicBytecodes and AST nodes (ast) of three methods in Pharo, and test becomeForward: on two temporary objects to watch all existing references switch atomically.',
        },
        {
          id: 'profiling-timeprofiler-and-spacetally',
          title: 'Profiling CPU and heap: TimeProfiler, bench, and SpaceTally',
          summary:
            'Before tuning Smalltalk, measure inside the live image using `[ expr ] bench` (iterations per second), `TimeProfiler spyOn: [ ... ]` (sampling call tree with exact millisecond percentages), and `SpaceTally` (instance counts and bytes per class across the entire heap). Typical bottlenecks include allocating intermediate collections on every `select:`/`collect:` step in tight inner loops, O(n²) `,` string joins, or accidental memory retention via leaked `Announcement` subscriptions or class-variable caches (diagnose with `PointerFinder`).',
          topics: ['BlockClosure>>bench quick throughput timing', 'TimeProfiler spyOn: CPU sampling call trees', 'SpaceTally heap byte and instance counts per class', 'PointerFinder tracing why an object is not garbage collected', 'fusing intermediate collections and using WriteStream on hot paths'],
          snippet: {
            lang: 'smalltalk',
            code: 'TimeProfiler spyOn: [\n    10000 timesRepeat: [\n        (1 to: 200) select: #even thenCollect: #squared ] ]',
            caption: 'select:thenCollect: fuses filter + map into a single pass, eliminating an entire intermediate array allocation.',
          },
          practice:
            'Profile a heavy text-indexing workload with TimeProfiler spyOn:, replace chained select:/collect: + string , loops with fused iteration and WriteStream, and record the before/after bench numbers.',
        },
        {
          id: 'green-processes-semaphores-and-scheduling',
          title: 'Green Processes, priorities, Semaphores, and SharedQueue',
          summary:
            'Smalltalk schedules lightweight green `Process`es inside the VM using priority-based preemptive scheduling across priorities (and cooperative within the same priority via `Processor yield`). Spawn background work with `[ ... ] fork` or `forkAt: Processor userBackgroundPriority`, synchronize safely via `Semaphore forMutualExclusion` (`critical: [ ... ]`) or `SharedQueue`, pause cleanly with `(Delay forMilliseconds: 50) wait`, and NEVER block the UI process (`Processor userSchedulingPriority`) with long synchronous network calls.',
          topics: ['Process creation (fork, forkAt:, terminate)', 'ProcessorScheduler priorities and cooperative yield', 'Semaphore forMutualExclusion and critical: blocks', 'SharedQueue thread-safe producer-consumer handoff', 'Delay waiting and Process Browser live debugging'],
          snippet: {
            lang: 'smalltalk',
            code: '| queue |\nqueue := SharedQueue new.\n[ 1 to: 5 do: [ :i | queue nextPut: i * 10 ] ] fork.\n(1 to: 5) collect: [ :_ | queue next ] "=> #(10 20 30 40 50)"',
            caption: 'SharedQueue coordinates green producer and consumer processes cleanly without manual mutex plumbing.',
          },
          practice:
            'Build a producer-consumer pipeline of forked Pharo Processes communicating over SharedQueue with clean termination via ensure:, and inspect live processes in the Process Browser.',
        },
        {
          id: 'iceberg-tonel-metacello-and-ci',
          title: 'Reproducible shipping: Iceberg (Git), Tonel, Metacello, and smalltalkCI',
          summary:
            'A historic knock against Smalltalk was "my code is trapped inside a binary image." Modern Pharo solved this completely: **Iceberg** syncs packages directly with Git repositories in the clean **Tonel** file-per-class text format (reviewable in ordinary GitHub pull requests!), **Metacello** `BaselineOfMyApp` classes declare exact package dependencies and load groups, and **smalltalkCI** spins up a fresh headless Pharo image in GitHub Actions to load your Baseline from scratch and run every SUnit test automatically.',
          topics: ['Iceberg Git integration (commits, branches, PRs)', 'Tonel human-readable file-per-class source format', 'Metacello BaselineOf* dependency specifications', 'loading cleanly into a brand-new Pharo image', 'automated headless CI with smalltalkCI on GitHub Actions'],
          snippet: {
            lang: 'smalltalk',
            code: 'BaselineOfMyApp >> baseline: spec\n    <baseline>\n    spec for: #common do: [\n        spec package: \'MyApp-Core\'.\n        spec package: \'MyApp-Tests\' with: [ spec requires: #(\'MyApp-Core\') ] ]',
            caption: 'A Metacello Baseline guarantees anyone (or CI) can reconstruct your entire system in a fresh image.',
          },
          practice:
            'Create a BaselineOf* package for your project, commit it to a local Git repository via Iceberg in Tonel format, download a brand-new clean Pharo image, and load + pass all SUnit tests from scratch.',
        },
        {
          id: 'unified-ffi-and-headless-deployment',
          title: 'UnifiedFFI (calling C libraries) and headless CLI deployment',
          summary:
            'Pharo\'s **UnifiedFFI (uFFI)** calls native C shared libraries (`.so`/`.dylib`/`.dll`) directly from live Smalltalk methods using `<ffiCall: ...>` pragmas—zero C compiler needed! And Pharo is not limited to desktop GUIs: run headless server and CLI workloads via `pharo --headless MyApp.image eval ...` or custom `Clap` CLI command handlers, stripping development tools when shipping compact runtime images.',
          topics: ['UnifiedFFI (FFILibrary, ffiCall:module:) live C interop', 'marshaling C structs (FFIExternalStructure) and pointers', 'running headless Pharo images (--headless eval / Clap CLI)', 'building lean deployment images with Metacello scripts', 'integrating Pharo services inside Docker containers'],
          practice:
            'Write a UnifiedFFI binding calling a standard C math or libc function (such as hypot or abs) directly from a Pharo method, and invoke a headless Pharo CLI command evaluating an expression from the terminal.',
        },
        {
          id: 'modern-smalltalk-ecosystem-and-lineage',
          title: 'Modern Smalltalk today: Pharo, Glamorous Toolkit, GemStone/S, and Cuis',
          summary:
            'Smalltalk remains deeply relevant both practically and intellectually: **Pharo** drives active industrial and academic systems with modern Git/CI/FFI tooling; **Glamorous Toolkit (GT)** reimagines software engineering around moldable inspectors and executable notebooks for analyzing huge polyglot codebases; **Cuis** keeps a razor-clean, minimal pure Smalltalk kernel; **GemStone/S** powers petabyte-scale multi-user persistent Smalltalk object servers in finance and shipping; and Smalltalk\'s DNA lives directly inside Ruby, Objective-C, Swift, JVM HotSpot (originally Strongtalk!), and V8.',
          topics: ['Pharo modern open-source ecosystem and consortium', 'Glamorous Toolkit moldable notebooks and code analysis', 'GemStone/S distributed transactional Smalltalk OODB', 'Squeak and Cuis lightweight clean-kernel dialects', 'Smalltalk\'s direct engineering lineage (HotSpot JIT, Strongtalk, SUnit, Refactoring)'],
          practice:
            'Research and compare one feature (package format, UI toolkit, or persistence model) across Pharo, Glamorous Toolkit, and Cuis, documenting how each preserves live-object development while solving deployment.',
        },
      ],
      checkpoint:
        'Ship a Git/Tonel-versioned Pharo package with a Metacello BaselineOf*, clean-image load verification, TimeProfiler/SpaceTally optimization report, custom moldable Inspector views, and passing SUnit suite.',
    },
  ],
  projects: [
    {
      id: 'precedence-expression-trainer',
      title: 'Interactive Smalltalk message-precedence quiz & tracer',
      level: 'foundation',
      pitch:
        'Build a Playground and SUnit workbench that generates unary, binary, and keyword expressions, explains step-by-step evaluation order (including left-to-right binary 3 + 4 * 2), and verifies learner predictions dynamically via Compiler evaluate:.',
      skills: ['unary/binary/keyword precedence', 'cascades and yourself', 'Fraction and LargeInteger literals'],
      milestones: [
        'Construct 20 graded expressions covering unary-over-binary and parenthesized overrides',
        'Build a formatted report via String streamContents: showing expected vs actual results',
        'Verify every test case automatically inside an SUnit TestCase',
      ],
    },
    {
      id: 'exact-fraction-recipe-scaler',
      title: 'Exact-Fraction recipe & unit-ratio scaler',
      level: 'foundation',
      pitch:
        'Leverage Smalltalk\'s built-in exact Fraction arithmetic so scaling 1/3 cup by 3/2 yields exact 1/2 cup without ugly 0.499999 floats. Format cascaded receipts cleanly to Transcript and WriteStreams.',
      skills: ['Fraction arithmetic', 'String streamContents:', 'blocks and to:do:'],
      milestones: [
        'Model IngredientLine objects holding exact Fraction quantities and Symbol units',
        'Scale recipes up/down and print mixed fractions cleanly (e.g., 1 1/2)',
        'Test exact round-trip scaling (scale by 7/3 then 3/7 equals original) in SUnit',
      ],
    },
    {
      id: 'catalog-protocol-explorer',
      title: 'Higher-order collection & Bag query engine',
      level: 'core',
      pitch:
        'Load a dataset of books or transit stations into Pharo and implement composable queries using select:, reject:, groupedBy:, inject:into:, Bag frequency counts, and lazy Dictionary at:ifAbsentPut: indexing.',
      skills: ['Collection protocol', 'Bag and Dictionary at:ifAbsentPut:', 'FileSystem and NeoJSON/CSV'],
      milestones: [
        'Parse fixtures via FileReference readStreamDo: without leaving open file handles',
        'Implement grouped summaries, top-N frequency counts via Bag, and empty-input safety',
        'Verify every query with SUnit assertions on normal and empty collections',
      ],
    },
    {
      id: 'double-dispatch-currency-model',
      title: 'Double-dispatch multi-currency Money & MoneyBag (Kent Beck style)',
      level: 'core',
      pitch:
        'Re-create and extend Smalltalk\'s famous TDD Money & MoneyBag model using Debugger-Driven Development, exact Fraction exchange rates, strict = / hash value contracts, and polymorphic Double Dispatch with zero isKindOf: checks.',
      skills: ['Debugger-Driven SUnit TDD', '= and hash invariants', 'Double Dispatch polymorphism'],
      milestones: [
        'Add Money + Money (same/different currencies) and Money + MoneyBag via Double Dispatch',
        'Verify Money equality and hashing inside Sets and Dictionaries',
        'Support custom resumable MissingRateNotification handling for dynamic exchange lookup',
      ],
    },
    {
      id: 'undoable-command-sketchpad',
      title: 'Undoable Command-pattern vector drawing model',
      level: 'core',
      pitch:
        'Model vector shapes and canvas edits (AddShape, MoveShape, RecolorShape) as first-class Command objects with do/undo stacks and macro composite commands. Verify multi-step undo/redo invariants cleanly in SUnit before attaching any UI.',
      skills: ['Command pattern and polymorphism', 'OrderedCollection undo stacks', 'printOn: and SUnit'],
      milestones: [
        'Implement reversible primitive and composite macro commands with clean history truncation',
        'Export canvas state to SVG via String streamContents:',
        'Prove arbitrary execute -> undo -> redo sequences restore exact shape equality in SUnit',
      ],
    },
    {
      id: 'moldable-transit-inspector',
      title: 'Moldable live transit schedule workbench with custom Inspector tabs',
      level: 'advanced',
      pitch:
        'Build a domain model of routes, stops, and live vehicle updates inside Pharo, and enrich each domain class with custom <inspectorPresentationOrder:title:> tabs so inspecting a Route renders an interactive stop timeline and delay chart right inside the Pharo Inspector.',
      skills: ['custom Inspector presentations', 'class-side constructors', 'collaborating domain objects'],
      milestones: [
        'Model Route, Stop, and Vehicle objects with clean protocols and SUnit coverage',
        'Add custom Inspector table and summary views directly onto Route and Fleet classes',
        'Demonstrate live state updates reflecting immediately in open Inspector tabs',
      ],
    },
    {
      id: 'protoobject-tracing-proxy',
      title: 'ProtoObject doesNotUnderstand: call-recorder & lazy-loading proxy',
      level: 'advanced',
      pitch:
        'Subclass ProtoObject and implement doesNotUnderstand: to create both a non-invasive method-call profiler proxy and a transparent lazy-initializing proxy that materializes an object from STON on first message send.',
      skills: ['ProtoObject and doesNotUnderstand:', 'Message sendTo: reflection', 'STON serialization'],
      milestones: [
        'Intercept arbitrary unary, binary, and keyword sends without colliding with Object methods',
        'Record selector counts and timings while preserving transparent return values and exceptions',
        'Test lazy STON hydration and verify zero infinite DNU recursion edge cases',
      ],
    },
    {
      id: 'zinc-rest-task-service',
      title: 'Zinc HTTP & NeoJSON REST service with green-process worker queue',
      level: 'advanced',
      pitch:
        'Serve a live REST/JSON task API directly from Pharo using ZnServer and NeoJSON, decoupling HTTP request handling from background job execution via SharedQueue and forked green Processes protected by ensure: cleanup.',
      skills: ['ZnServer / ZnClient and NeoJSON', 'SharedQueue and forked Processes', 'ensure: lifecycle teardown'],
      milestones: [
        'Expose GET/POST JSON endpoints with proper HTTP status codes and NeoJSON mapping',
        'Dispatch async work through SharedQueue to background Processes without blocking requests',
        'Run end-to-end ZnClient integration tests starting and cleanly stopping the server in SUnit',
      ],
    },
    {
      id: 'live-object-schema-migrator',
      title: 'Live image object-migration workbench using becomeForward: & Metacello',
      level: 'expert',
      pitch:
        'Demonstrate Smalltalk\'s unique live-object capabilities by migrating a graph of v1 domain objects (with circular references) to v2 instances in place using allInstances, STON snapshots, and atomic becomeForward:, then version the entire package cleanly via Iceberg/Tonel and a Metacello BaselineOf*.',
      skills: ['becomeForward: and reflection', 'Iceberg/Tonel and Metacello Baseline', 'clean-image reproducibility'],
      milestones: [
        'Build a cyclic v1 object graph fixture and migrate all live instances atomically via becomeForward:',
        'Verify object references, identity invariants, and STON round-trips after migration',
        'Load the Tonel repository via Metacello BaselineOf* into a fresh Pharo image and pass 100% of SUnit tests',
      ],
    },
    {
      id: 'profiled-morphic-score-studio',
      title: 'Profiled Spec2/Morphic interactive score editor with TimeProfiler & SpaceTally audit',
      level: 'expert',
      pitch:
        'Create an interactive music-score or grid-sequencer workbench in Pharo with a clean Spec2/Morphic UI, custom Inspector tabs, background Process playback timing via Delay, and a documented TimeProfiler + SpaceTally optimization pass eliminating hot-loop intermediate collections.',
      skills: ['Spec2 / Morphic UI', 'TimeProfiler and SpaceTally profiling', 'Process/Delay timing & Metacello'],
      milestones: [
        'Separate pure Score/Measure domain model and SUnit tests from the Spec2/Morphic view',
        'Profile playback and rendering with TimeProfiler and SpaceTally, removing allocation hotspots',
        'Ship an Iceberg/Tonel repo with BaselineOf* reproducible in a clean Pharo image',
      ],
      stretch: 'Call a native C audio synthesis function live through UnifiedFFI.',
    },
  ],
  books: [
    {
      title: 'Smalltalk Best Practice Patterns',
      author: 'Kent Beck',
      kind: 'book',
      note: 'Timeless masterclass on clear naming, composed methods, polymorphism, collections, and idioms that improved all of OO engineering.',
    },
    {
      title: 'Pharo by Example 9',
      author: 'Stéphane Ducasse, Gordana Rakić, Sebastián Jordan Montaño, and Guillermo Polito',
      kind: 'book',
      free: true,
      note: 'Free modern hands-on guide to Pharo syntax, SUnit, Debugger-Driven Development, streams, and Iceberg/Git.',
    },
    {
      title: 'Smalltalk-80: The Language and Its Implementation',
      author: 'Adele Goldberg and David Robson',
      kind: 'book',
      note: 'The legendary "Blue Book" from Xerox PARC—including the complete formal specification of the Smalltalk bytecode virtual machine.',
    },
  ],
  resources: [
    {
      title: 'Pharo Official Documentation & Free Books',
      kind: 'docs',
      url: 'https://pharo.org/documentation',
      free: true,
      note: 'Official hub for Pharo Launcher, Pharo by Example, Deep into Pharo, and Enterprise Pharo.',
    },
    {
      title: 'Pharo MOOC (Live Object Programming)',
      kind: 'course',
      url: 'https://mooc.pharo.org/',
      free: true,
      note: 'Free university-grade video and exercise course covering Pharo, live debugging, metaclasses, and web apps.',
    },
    {
      title: 'Glamorous Toolkit Documentation',
      kind: 'tool',
      url: 'https://gtoolkit.com/',
      free: true,
      note: 'Modern moldable development environment built on Pharo showcasing live domain-specific inspectors and notebooks.',
    },
    {
      title: 'Exercism Pharo Smalltalk Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/pharo-smalltalk',
      free: true,
      note: 'Interactive SUnit-tested exercises for sharpening Smalltalk message and collection fluency.',
    },
  ],
}
