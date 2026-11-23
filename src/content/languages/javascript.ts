import type { Language } from '../schema'

export const language: Language = {
  id: 'javascript',
  name: 'JavaScript',
  family: 'web',
  year: 1995,
  creators: 'Brendan Eich',
  paradigms: ['event-driven', 'prototype-based', 'functional', 'imperative'],
  typing: 'dynamic, weak (coercive)',
  usedFor: ['interactive web applications', 'Node.js, Deno, and Bun services', 'edge workers and CLI tools', 'browser extensions and desktop apps'],
  tagline: 'Master the event loop, prototypes, and async streams powering both browsers and server runtimes.',
  hello: {
    lang: 'javascript',
    code: 'console.log("Hello from JavaScript");',
  },
  visual: 'event-loop',
  related: ['typescript', 'python', 'rust', 'go'],
  stages: [
    {
      level: 'foundation',
      title: 'Values, bindings, coercion, functions, and collections',
      goal: 'Predict JavaScript value semantics, avoid implicit coercion bugs, and transform collections cleanly with modern ES2023+ syntax.',
      lessons: [
        {
          id: 'values-types-and-const-let',
          title: 'Primitives, IEEE-754 numbers, and const versus let',
          summary:
            'JavaScript has seven primitive types (string, number, bigint, boolean, undefined, symbol, null) plus objects. Every number is an IEEE-754 64-bit float—meaning 0.1 + 0.2 !== 0.3 and integers lose precision past Number.MAX_SAFE_INTEGER (use BigInt for exact large integers or store money in integer cents). Default to const and use let only when rebinding, avoiding legacy var whose function scoping and hoisting cause subtle bugs; remember const locks the binding, not the contents of an array or object.',
          topics: ['seven primitives vs objects', 'IEEE-754 floats, NaN, and BigInt', 'const/let block scope and Temporal Dead Zone', 'const binding vs object mutability', 'typeof quirks (typeof null === "object")'],
          snippet: {
            lang: 'javascript',
            code: 'const ports = [80, 443];\nports.push(8080); // valid: array mutates, binding stays fixed\n\nconst cents = 10 + 20; // exact integer math instead of 0.1 + 0.2\nconst bigId = 9007199254740993n;\nconsole.log(ports.length, cents, typeof bigId);',
            caption: 'Use integer cents or BigInt whenever exact precision matters.',
          },
          practice:
            'Open Node or DevTools Console and test typeof on every primitive (including null), compare 0.1 + 0.2 with 0.3, and observe the ReferenceError thrown inside a let Temporal Dead Zone.',
        },
        {
          id: 'equality-coercion-and-nullish-ops',
          title: 'Strict equality, coercion traps, and nullish operators',
          summary:
            'Loose equality (==) triggers complex implicit type coercions (making "" == 0 and "0" == false true), so always use strict equality (===) or Object.is() when distinguishing NaN or -0. When supplying fallback values, prefer nullish coalescing (??) over logical OR (||): || treats valid values like 0, false, and "" as missing, whereas ?? falls back strictly on null or undefined. Combine ?? with optional chaining (?.) to navigate sparse nested payloads concisely without TypeError crashes.',
          topics: ['=== and Object.is vs coercive ==', 'falsy values (0, "", NaN, null, undefined, false)', 'nullish coalescing (??) vs ||', 'optional chaining (?., ?.[], ?.())', 'explicit Number() / String() conversion'],
          snippet: {
            lang: 'javascript',
            code: 'const reading = { sensor: { offset: 0 } };\nconst bad  = reading?.sensor?.offset || 10; // 10 (bug: 0 is falsy!)\nconst good = reading?.sensor?.offset ?? 10; // 0 (preserves valid zero)\nconsole.log({ bad, good });',
            caption: 'Always reach for ?? when zero, false, or empty string are legitimate domain values.',
          },
          practice:
            'Write a config normalizer that reads nested optional fields (retries, timeoutMs, prefix) using ?. and ??, with unit assertions proving 0 and "" are preserved.',
        },
        {
          id: 'control-flow-and-functions',
          title: 'Functions, arrows, destructuring, and rest/spread syntax',
          summary:
            'Functions are first-class values expressible as declarations (hoisted), expressions, or concise arrow functions. Destructuring unpacks object properties and array slots cleanly in parameters and assignments, while rest (...args) collects remaining items and spread (...arr) shallow-clones arrays or merges objects immutably. Know the key difference between regular and arrow functions: arrows inherit lexical this from their enclosing scope and cannot be invoked with new.',
          topics: ['declarations vs expressions vs arrow functions', 'default parameters and object destructuring', 'rest (...args) and shallow spread (...obj)', 'for...of vs for...in pitfalls', 'short-circuiting and guard clauses'],
          snippet: {
            lang: 'javascript',
            code: 'function connect({ host = "localhost", port = 5432, ...extra } = {}) {\n  return { url: `postgres://${host}:${port}`, options: extra };\n}\n\nconsole.log(connect({ port: 5433, ssl: true }));',
            caption: 'Defaulting the whole options object to = {} lets callers omit arguments safely.',
          },
          practice:
            'Write an immutable state-update helper using object/array spread and destructuring that updates nested settings without mutating the original input object.',
        },
        {
          id: 'arrays-and-higher-order-methods',
          title: 'Array pipelines and non-mutating ES2023+ transformations',
          summary:
            'Higher-order methods—map, filter, reduce, flatMap, find, some, and every—express data transformations declaratively without index bugs. Two classic array traps bite even experienced developers: Array.prototype.sort() converts numbers to strings and sorts lexicographically ([10, 2].sort() yields [10, 2]) unless you pass a comparator (a, b) => a - b, and sort/reverse/splice mutate the array in place. Prefer non-mutating ES2023 methods (toSorted, toReversed, with) whenever you share arrays across state.',
          topics: ['map, filter, reduce, flatMap', 'find, some, every short-circuiting', 'numeric comparator (a, b) => a - b', 'toSorted, toReversed, toSpliced, with', 'avoiding O(n^2) spread inside reduce'],
          snippet: {
            lang: 'javascript',
            code: 'const latencies = [120, 14, 85, 3, 42];\nconst fastestThree = latencies\n  .toSorted((a, b) => a - b)\n  .slice(0, 3);\n// latencies remains unchanged: [120, 14, 85, 3, 42]',
            caption: 'toSorted with a numeric comparator avoids both in-place mutation and lexicographic sorting.',
          },
          practice:
            'Transform an array of raw transaction objects into per-category totals sorted descending using filter, Map/reduce, and toSorted without mutating the source array.',
        },
        {
          id: 'objects-maps-and-sets',
          title: 'Objects versus Map, Set, and structuredClone',
          summary:
            'Plain objects ({}) work well for fixed-shape records, but they make leaky dynamic dictionaries because keys are coerced to strings and inherited Object.prototype properties like "constructor" or "toString" can collide with untrusted keys. Reach for Map when keys are dynamic, non-string, or frequently added/deleted, and Set for O(1) membership and deduplication (including ES2025 Set methods like union and intersection). Use built-in structuredClone(val) instead of JSON.parse(JSON.stringify(val)) to deep-copy Dates, Maps, Sets, and cyclic graphs.',
          topics: ['plain objects vs Map/Set tradeoffs', 'prototype-key collisions and Object.create(null)', 'Object.entries / Object.fromEntries / Object.groupBy', 'structuredClone deep copies', 'Set deduplication and O(1) lookups'],
          snippet: {
            lang: 'javascript',
            code: 'const index = new Map();\nfor (const tag of ["js", "web", "js", "constructor"]) {\n  index.set(tag, (index.get(tag) ?? 0) + 1);\n}\nconst uniqueTags = new Set(index.keys());\nconsole.log(index.get("constructor"), uniqueTags.size);',
            caption: 'Map handles arbitrary keys like "constructor" safely without colliding with Object.prototype.',
          },
          practice:
            'Build an inverted tag index using Map<string, Set<string>> and verify it handles adversarial keys like "__proto__", "toString", and "constructor" safely.',
        },
        {
          id: 'strings-regex-and-errors',
          title: 'Unicode strings, RegExp flags, and Error cause chains',
          summary:
            'JavaScript strings are immutable sequences of UTF-16 code units, so "🚀".length is 2 and naive slicing can split a surrogate pair in half; iterate code points with for...of or split user-perceived characters accurately with Intl.Segmenter. Enable the /u (Unicode) flag on regular expressions, and remember /g regexes are stateful via lastIndex—reusing one across calls produces flaky bugs. Throw real Error subclasses and attach lower-level failures via new Error("msg", { cause: err }) so diagnostics retain full context.',
          topics: ['UTF-16 code units vs code points and Intl.Segmenter', 'template literals and String methods', 'RegExp /u flag and stateful /g lastIndex trap', 'custom Error subclasses and { cause }', 'try / catch / finally semantics'],
          snippet: {
            lang: 'javascript',
            code: 'function parseConfig(raw) {\n  try {\n    return JSON.parse(raw);\n  } catch (err) {\n    throw new Error("Malformed JSON configuration", { cause: err });\n  }\n}',
            caption: 'Error { cause } preserves the original SyntaxError without losing the domain message.',
          },
          practice:
            'Compare .length, [...str].length, and Intl.Segmenter grapheme counts on strings containing ASCII, accented letters, and ZWJ family emoji.',
        },
      ],
      checkpoint:
        'Build a Node.js CLI lap-split and text statistics tool using strict equality, nullish coalescing, Map/Set, Intl.Segmenter, and Error cause chains, tested on malformed and Unicode fixtures.',
    },
    {
      level: 'core',
      title: 'Closures, prototypes, ES modules, DOM events, and Promises',
      goal: 'Architect modular browser and Node.js applications using closures, classes, ES modules, accessible DOM delegation, and cancelable async/await flows.',
      lessons: [
        {
          id: 'closures-lexical-scope-and-this',
          title: 'Closures, lexical environments, and how this is bound',
          summary:
            'A closure is a function bundled with references to variables from its defining lexical scope—enabling private state factories, memoization, and event handlers without classes. Unlike lexical variables, a regular function\'s this is determined dynamically at the call site (method receiver, explicit .call/.apply/.bind, new, or undefined in strict mode). Passing an unbound method directly as a callback (btn.addEventListener("click", counter.inc)) strips its receiver and crashes; bind it explicitly or wrap in an arrow function.',
          topics: ['lexical scope and closure lifetimes', 'encapsulating private state with closures', 'four rules of this binding', '.bind, .call, .apply', 'lexical this in arrow functions'],
          snippet: {
            lang: 'javascript',
            code: 'function createRateLimiter(limit) {\n  let count = 0;\n  return () => {\n    if (count >= limit) return false;\n    count += 1;\n    return true;\n  };\n}\nconst allow = createRateLimiter(2); // true, true, false',
            caption: 'count is genuinely unreachable from outside except through the returned closure.',
          },
          practice:
            'Implement a memoize(fn) wrapper using a closure and Map, then reproduce and fix a detached-this bug when passing a class method to setTimeout.',
        },
        {
          id: 'prototypes-classes-and-private-fields',
          title: 'Prototype delegation, ES classes, and #private fields',
          summary:
            'Underneath JavaScript\'s class syntax lies prototype delegation: every object links to a prototype (Object.getPrototypeOf), and property lookup walks that chain until found or null. Class methods live once on ClassName.prototype so thousands of instances share one function object rather than allocating copies per instance. Modern #private fields and methods provide true language-enforced encapsulation—throwing a SyntaxError on outside access—while WeakMap attaches metadata to external objects without preventing garbage collection.',
          topics: ['prototype chain lookup ([[Prototype]])', 'class syntax, extends, super', 'true #private fields and methods', 'getters/setters and static blocks', 'WeakMap and WeakSet garbage-collected keys'],
          snippet: {
            lang: 'javascript',
            code: 'class RingBuffer {\n  #buf; #head = 0;\n  constructor(size) { this.#buf = new Array(size); }\n  push(item) {\n    this.#buf[this.#head] = item;\n    this.#head = (this.#head + 1) % this.#buf.length;\n  }\n  snapshot() { return this.#buf.filter((x) => x !== undefined); }\n}',
            caption: '#buf and #head are strictly private to RingBuffer and cannot be mutated externally.',
          },
          practice:
            'Walk the prototype chain of a custom subclass instance using Object.getPrototypeOf up to null, confirming methods are shared on the prototype while #private fields are isolated per instance.',
        },
        {
          id: 'es-modules-and-bundling-basics',
          title: 'ES Modules, live bindings, dynamic import(), and tree-shaking',
          summary:
            'ES Modules (import/export) are the native module system across both browsers and Node.js ("type": "module"), always running in strict mode with their own module scope. Unlike CommonJS require() which copies exported values dynamically at runtime, ESM imports are statically analyzable live read-only bindings—letting bundlers eliminate dead exports (tree-shaking) accurately. Use dynamic import("./heavy.js") to lazy-load optional code paths on demand, and avoid circular module dependencies that trigger TDZ errors during evaluation.',
          topics: ['named vs default exports', 'live read-only ESM bindings', 'static analysis and tree-shaking', 'dynamic import() lazy loading', 'ESM vs CommonJS interop in Node.js'],
          snippet: {
            lang: 'javascript',
            code: '// math.js\nexport const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));\n\n// app.js\nimport { clamp } from "./math.js";\nconsole.log(clamp(12, 0, 10));',
            caption: 'Named exports keep refactoring clean and allow bundlers to drop unused helpers.',
          },
          practice:
            'Split a small CLI into three ES modules with "type": "module" in package.json, including one lazily loaded formatter invoked via await import(...) only when --format=html is passed.',
        },
        {
          id: 'dom-events-delegation-and-accessibility',
          title: 'DOM events, delegation, AbortSignal cleanup, and accessibility',
          summary:
            'Browser events travel down during capture, fire on the target, and bubble back up through ancestors. Instead of attaching 500 individual click listeners to list items, attach one delegated listener on the container and resolve the actionable element with event.target.closest("button[data-action]"). Pass an AbortController\'s signal to addEventListener({ signal }) so calling controller.abort() tears down every listener in one line, and always use native <button> or <a> elements so keyboard Enter/Space focus works automatically.',
          topics: ['capture, target, and bubble phases', 'event delegation with event.target.closest', 'addEventListener({ signal }) batch cleanup', 'textContent vs innerHTML XSS prevention', 'keyboard-accessible native HTML controls'],
          snippet: {
            lang: 'javascript',
            code: 'const ac = new AbortController();\nlistEl.addEventListener("click", (e) => {\n  const btn = e.target.closest("button[data-id]");\n  if (!btn) return;\n  handleSelect(btn.dataset.id);\n}, { signal: ac.signal });\n// Later teardown removes all listeners sharing ac.signal:\n// ac.abort();',
            caption: 'Event delegation plus AbortSignal scales to large dynamic lists with leak-free teardown.',
          },
          practice:
            'Build an interactive filterable list in vanilla HTML/JS using one delegated click/keydown listener on the container, textContent updates only, and a teardown button powered by AbortController.',
        },
        {
          id: 'promises-async-await-and-combinators',
          title: 'Promises, async/await, and concurrent combinators',
          summary:
            'A Promise represents the eventual fulfillment or rejection of an asynchronous operation, and async/await lets you write linear control flow with try/catch over Promise chains. The single most common async performance mistake is awaiting independent requests sequentially inside a loop instead of launching them together via Promise.all or Promise.allSettled (when partial failures should not abort siblings). Always handle or return every Promise—floating rejected promises trigger unhandledRejection crashes in Node.js.',
          topics: ['Promise lifecycle (pending, fulfilled, rejected)', 'async/await and try/catch error flow', 'Promise.all vs Promise.allSettled vs Promise.race vs Promise.any', 'eliminating sequential await waterfalls', 'avoiding unhandled promise rejections'],
          snippet: {
            lang: 'javascript',
            code: 'async function loadDashboard(userId) {\n  const [profile, alerts] = await Promise.all([\n    fetchJson(`/api/users/${userId}`),\n    fetchJson(`/api/users/${userId}/alerts`),\n  ]);\n  return { profile, alerts };\n}',
            caption: 'Promise.all overlaps independent network latencies instead of stacking them end to end.',
          },
          practice:
            'Compare total elapsed time of five simulated 100 ms async calls run sequentially with await versus concurrently with Promise.all and Promise.allSettled with one deliberate rejection.',
        },
        {
          id: 'fetch-abortcontroller-and-testing',
          title: 'Resilient fetch, AbortController timeouts, and node:test',
          summary:
            'The Fetch API only rejects on network failures or aborts—an HTTP 404 or 500 still resolves normally, so you must check response.ok before parsing JSON. Combine AbortController (to cancel superseded requests when a user types quickly) with AbortSignal.timeout(ms) and AbortSignal.any([...]) so requests can neither hang forever nor paint stale responses out of order. Verify pure logic and async modules with Node\'s built-in node:test and node:assert/strict without external test runners.',
          topics: ['checking response.ok and response.status', 'canceling stale fetches with AbortController', 'AbortSignal.timeout and AbortSignal.any', 'distinguishing AbortError from real failures', 'unit testing with node:test and node:assert/strict'],
          snippet: {
            lang: 'javascript',
            code: 'async function fetchWithTimeout(url, ms = 3000) {\n  const res = await fetch(url, { signal: AbortSignal.timeout(ms) });\n  if (!res.ok) {\n    throw new Error(`HTTP ${res.status} for ${url}`);\n  }\n  return res.json();\n}',
            caption: 'Check res.ok explicitly and always bound network waits with AbortSignal.timeout.',
          },
          practice:
            'Write a search client with AbortController cancellation and AbortSignal.timeout, plus a node:test suite mocking slow and 500 responses to prove stale results never overwrite newer ones.',
        },
      ],
      checkpoint:
        'Build a multi-module browser or Node.js bookmark search and live-fetch tool with delegated accessible events, Map/Set indexing, AbortController race prevention, and a passing node:test suite.',
    },
    {
      level: 'advanced',
      title: 'Event loop internals, streams, iterators, binary data, and workers',
      goal: 'Predict microtask/render scheduling, stream large data with backpressure, parse binary formats with TypedArrays, and run parallel Web Workers.',
      lessons: [
        {
          id: 'event-loop-microtasks-and-rendering',
          title: 'Event loop mechanics: tasks, microtasks, and browser rendering',
          summary:
            'JavaScript executes on a single main thread per realm, pulling one task (timer, click, I/O callback) at a time from the task queue—and after every task finishes, it drains the ENTIRE microtask queue (Promise reactions and queueMicrotask) before painting a frame or starting the next task. Consequently, a recursive microtask loop freezes the UI completely, whereas yielding via setTimeout or scheduler.yield() lets the browser handle input and run requestAnimationFrame before painting.',
          topics: ['call stack, task queue, and microtask queue', 'Promise.then and queueMicrotask priority', 'requestAnimationFrame and browser paint cycle', 'microtask starvation bugs', 'yielding long loops to keep input responsive'],
          snippet: {
            lang: 'javascript',
            code: 'console.log("1 sync");\nsetTimeout(() => console.log("4 task"), 0);\nPromise.resolve().then(() => console.log("3 microtask"));\nconsole.log("2 sync");\n// Output: 1 sync -> 2 sync -> 3 microtask -> 4 task',
            caption: 'Microtasks always drain immediately after the current call stack empties, ahead of timers.',
          },
          practice:
            'Trace and verify execution order across nested Promise.then, queueMicrotask, setTimeout(..., 0), and async/await resumption points, explaining each step from the spec.',
        },
        {
          id: 'iterators-generators-and-async-iteration',
          title: 'Iteration protocols, generators, and async generators',
          summary:
            'Any object implementing [Symbol.iterator]() works seamlessly with for...of, spread, and destructuring, while [Symbol.asyncIterator]() integrates with for await...of for paginated APIs or event streams. Generator functions (function*) and async generators (async function*) synthesize lazy pull-based sequences with clean try/finally resource cleanup whenever a consumer breaks out of a loop early. Modern Iterator helpers (.map, .filter, .take) let you pipeline lazy sequences without allocating intermediate arrays.',
          topics: ['Symbol.iterator and Symbol.asyncIterator', 'function* generators and yield*', 'async function* and for await...of', 'early-break cleanup via generator finally', 'lazy Iterator helpers (.map, .filter, .take)'],
          snippet: {
            lang: 'javascript',
            code: 'async function* paginate(fetchPage) {\n  let cursor = null;\n  do {\n    const page = await fetchPage(cursor);\n    yield* page.items;\n    cursor = page.nextCursor;\n  } while (cursor);\n}',
            caption: 'Callers can break out of for await (const item of paginate(...)) without fetching extra pages.',
          },
          practice:
            'Implement an async generator that paginates a mock cursor API and stops fetching immediately when a caller takes the first 15 matching items.',
        },
        {
          id: 'web-streams-and-backpressure',
          title: 'WHATWG Streams, TransformStream, and backpressure',
          summary:
            'Loading a 500 MB HTTP download or log file into a single string crashes tabs and containers; WHATWG Streams (ReadableStream, WritableStream, TransformStream) process chunks incrementally across both browsers and Node.js. Composing response.body.pipeThrough(new TextDecoderStream()).pipeThrough(lineSplitter) propagates backpressure automatically—slowing reads when the downstream consumer is busy so memory stays flat. Always handle cancellation and flush trailing partial lines in TransformStream\'s flush() hook.',
          topics: ['ReadableStream, WritableStream, TransformStream', 'pipeThrough and pipeTo composition', 'TextDecoderStream and CompressionStream', 'backpressure and desiredSize queuing strategy', 'handling partial chunk boundaries and flush()'],
          snippet: {
            lang: 'javascript',
            code: 'function lineSplitStream() {\n  let carry = "";\n  return new TransformStream({\n    transform(chunk, ctrl) {\n      const lines = (carry + chunk).split("\\n");\n      carry = lines.pop() ?? "";\n      for (const line of lines) ctrl.enqueue(line);\n    },\n    flush(ctrl) { if (carry) ctrl.enqueue(carry); },\n  });\n}',
            caption: 'Buffering the trailing fragment in carry handles lines split arbitrarily across TCP packets.',
          },
          practice:
            'Pipe a chunked ReadableStream containing multi-byte UTF-8 characters split mid-character through TextDecoderStream and lineSplitStream, verifying every line arrives intact.',
        },
        {
          id: 'typed-arrays-buffers-and-binary-data',
          title: 'ArrayBuffer, TypedArrays, DataView, and binary parsing',
          summary:
            'JavaScript handles raw binary protocols, audio buffers, WebGL textures, and cryptography through ArrayBuffer (a fixed-length block of raw bytes) viewed via TypedArrays (Uint8Array, Float32Array) or DataView. TypedArrays use the host CPU\'s native endianness, which silently corrupts network or file headers on mismatched architectures; use DataView whenever parsing binary formats with explicit littleEndian flags (getUint32(off, false) for big-endian). Use TextEncoder/TextDecoder to convert UTF-8 cleanly between strings and Uint8Array.',
          topics: ['ArrayBuffer and slice vs subarray views', 'Uint8Array, Int32Array, Float32Array', 'DataView explicit endianness decoding', 'TextEncoder and TextDecoder', 'SharedArrayBuffer and Atomics overview'],
          snippet: {
            lang: 'javascript',
            code: 'function readPngDimensions(bytes) {\n  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);\n  const width  = view.getUint32(16, false); // big-endian IHDR width\n  const height = view.getUint32(20, false); // big-endian IHDR height\n  return { width, height };\n}',
            caption: 'Always include bytes.byteOffset and bytes.byteLength when wrapping a Uint8Array slice in DataView.',
          },
          practice:
            'Write a binary header reader using DataView that validates the 8-byte PNG signature and extracts width, height, bit depth, and color type from the IHDR chunk.',
        },
        {
          id: 'proxies-reflect-and-symbols',
          title: 'Metaprogramming with Proxy, Reflect, and well-known Symbols',
          summary:
            'A Proxy wraps a target object to intercept fundamental operations—property reads (get), writes (set), existence checks (has), and calls (apply)—powering modern reactive state libraries (Vue 3, Immer) and validation wrappers. Always forward default behavior through Reflect (Reflect.get(target, prop, receiver)) rather than target[prop] so getters bind this to the proxy receiver properly. Well-known symbols like Symbol.toStringTag and Explicit Resource Management (Symbol.dispose with using) integrate custom objects with language syntax.',
          topics: ['Proxy traps (get, set, has, deleteProperty)', 'Reflect forwarding and receiver preservation', 'reactive dependency tracking mechanics', 'Symbol.toPrimitive and Symbol.toStringTag', 'Symbol.dispose and deterministic cleanup'],
          snippet: {
            lang: 'javascript',
            code: 'function observe(obj, onChange) {\n  return new Proxy(obj, {\n    set(target, prop, value, receiver) {\n      const ok = Reflect.set(target, prop, value, receiver);\n      if (ok) onChange(String(prop), value);\n      return ok;\n    },\n  });\n}',
            caption: 'Reflect.set preserves prototype setter behavior and returns the boolean trap result Proxy expects.',
          },
          practice:
            'Extend observe() into a minimal reactive store that records which properties an effect function reads during get traps and re-runs only affected subscribers on set.',
        },
        {
          id: 'web-workers-transferables-and-storage',
          title: 'Web Workers, transferable buffers, and offline IndexedDB',
          summary:
            'Heavy image filters, cryptography, or syntax parsing on the main thread cause janky frames and frozen buttons; move CPU-bound tasks into a Web Worker (or Node worker_threads) communicating over message passing. Standard postMessage copies payloads via structured clone, which stalls on 50 MB pixel buffers—pass the underlying ArrayBuffer in the transfer list (worker.postMessage(buf, [buf])) to hand off ownership in O(1) zero-copy time (detaching it from the sender). Persist structured offline app state transactionally in IndexedDB rather than synchronous localStorage.',
          topics: ['Web Workers and Node worker_threads', 'structured clone vs zero-copy Transferables', 'detaching transferred ArrayBuffers', 'request/response RPC correlation IDs', 'IndexedDB transactions vs blocking localStorage'],
          practice:
            'Benchmark transferring a 32 MB Uint8Array to a Worker (or Node worker_thread) with structured clone versus transferring the ArrayBuffer in the transfer list, confirming byteLength drops to 0 on the sender.',
        },
      ],
      checkpoint:
        'Build a streaming binary or WebVTT parser and a Proxy-based reactive viewer or Worker-backed processor that maintains constant memory across split chunks and never blocks the main thread.',
    },
    {
      level: 'expert',
      title: 'V8 JIT internals, heap profiling, runtime tuning, and security',
      goal: 'Diagnose V8 deoptimizations and memory leaks, eliminate layout thrashing, tune Node.js services, harden against web attacks, and ship universal ESM packages.',
      lessons: [
        {
          id: 'v8-hidden-classes-and-inline-caches',
          title: 'V8 JIT pipeline, Hidden Classes, and Inline Caches',
          summary:
            'Modern JS engines like V8 execute code in tiers—from the Ignition bytecode interpreter up to optimizing compilers (Maglev and TurboFan)—speculating on object shapes called Hidden Classes (Maps). Initializing object fields in a consistent order keeps Inline Caches monomorphic (a single offset load), whereas dynamically adding or deleting properties (delete obj.x) creates polymorphic/megamorphic lookups or dictionary-mode objects that are orders of magnitude slower. Similarly, avoid sparse arrays with holes or mixing floats/objects into packed integer (PACKED_SMI_ELEMENTS) arrays.',
          topics: ['Ignition -> Sparkplug -> Maglev -> TurboFan tiers', 'Hidden Classes (Shapes/Maps) and transitions', 'monomorphic vs polymorphic vs megamorphic ICs', 'PACKED_SMI vs HOLEY_ELEMENTS array kinds', 'inspecting with node --trace-opt --trace-deopt'],
          snippet: {
            lang: 'javascript',
            code: '// Consistent shape keeps property access monomorphic in V8:\nfunction makePoint(x, y, tag = null) {\n  return { x, y, tag };\n}\n// Avoid: conditionally attaching obj.tag = ... later or using delete obj.tag',
            caption: 'Initialize every expected field upfront (using null if absent) so instances share one Hidden Class.',
          },
          practice:
            'Run a tight summation loop over uniform-shape objects versus inconsistently shaped objects using node --trace-deopt and compare timings and deoptimization logs.',
        },
        {
          id: 'garbage-collection-and-heap-snapshots',
          title: 'Generational GC, WeakRef, and hunting leaks with heap snapshots',
          summary:
            'V8 collects short-lived objects rapidly in a young-generation nursery (Scavenger) and promotes survivors to old space (Mark-Sweep-Compact). Memory leaks happen when unintended references—detached DOM trees kept in arrays, unremoved event listeners, unbounded module-level caches, or closures capturing large outer variables—keep dead objects reachable from GC roots. Diagnose leaks systematically with the three-snapshot technique in DevTools Memory (or node --heapsnapshot-signal): capture baseline, repeat the suspected action, capture again, and inspect Objects Allocated Between Snapshots.',
          topics: ['Scavenger (young gen) vs Mark-Sweep-Compact (old gen)', 'detached DOM nodes and closure retainers', 'three-snapshot heap diff workflow', 'WeakRef and FinalizationRegistry caveats', 'node --inspect and --max-old-space-size'],
          practice:
            'Create a small script that leaks closures into an array on repeated actions, capture two V8 heap snapshots, trace the exact retainer path in DevTools, and verify flat heap size after fixing.',
        },
        {
          id: 'main-thread-tracing-and-long-tasks',
          title: 'Performance tracing, Long Tasks, and avoiding layout thrashing',
          summary:
            'Smooth 60 Hz UI requires completing JavaScript, style recalculation, layout, and paint within 16.6 ms; any main-thread slice over 50 ms registers as a Long Task that degrades Interaction to Next Paint (INP). Instrument critical paths with performance.mark() and performance.measure() so custom spans appear directly inside Chrome DevTools Performance flame charts. A classic rendering bottleneck is layout thrashing—interleaving DOM writes (el.style.width = ...) with synchronous geometric reads (el.offsetHeight) inside a loop; batch all reads before all writes.',
          topics: ['16.6 ms frame budget and Long Tasks (> 50 ms)', 'performance.mark and performance.measure', 'forced synchronous layout (layout thrashing)', 'batching DOM reads vs writes', 'compositor-only animations (transform, opacity)'],
          snippet: {
            lang: 'javascript',
            code: 'performance.mark("parse:start");\nconst records = parseDataset(rawInput);\nperformance.mark("parse:end");\nconst { duration } = performance.measure("parse", "parse:start", "parse:end");\nconsole.log(`Parsed ${records.length} rows in ${duration.toFixed(2)} ms`);',
            caption: 'User Timing marks show up directly as labeled tracks in DevTools Performance recordings.',
          },
          practice:
            'Write a demo that updates 500 DOM boxes with interleaved offsetHeight reads vs batched reads-then-writes, recording both in DevTools Performance to compare layout time.',
        },
        {
          id: 'nodejs-runtime-libuv-and-diagnostics',
          title: 'Node.js architecture, libuv, AsyncLocalStorage, and profiling',
          summary:
            'Node.js pairs V8 with libuv, running JS on one thread while delegating filesystem ops, DNS lookups, and crypto to libuv\'s threadpool (default size 4, tunable via UV_THREADPOOL_SIZE). Monitor event-loop lag with perf_hooks.monitorEventLoopDelay() so accidental synchronous JSON/crypto bottlenecks surface immediately, and propagate request IDs cleanly across async calls with AsyncLocalStorage instead of threading context parameters everywhere. Capture low-overhead production profiles with node --cpu-prof and drain open HTTP servers cleanly on SIGTERM.',
          topics: ['libuv event-loop phases and UV_THREADPOOL_SIZE', 'perf_hooks.monitorEventLoopDelay', 'AsyncLocalStorage per-request context', 'node --cpu-prof flamegraph analysis', 'graceful SIGTERM server drain'],
          snippet: {
            lang: 'javascript',
            code: 'import { AsyncLocalStorage } from "node:async_hooks";\n\nconst reqStore = new AsyncLocalStorage();\nfunction log(msg) {\n  const id = reqStore.getStore()?.reqId ?? "none";\n  console.log(`[${id}] ${msg}`);\n}\nreqStore.run({ reqId: "r-42" }, () => setTimeout(() => log("done"), 10));',
            caption: 'AsyncLocalStorage follows async continuations automatically without manual parameter threading.',
          },
          practice:
            'Instrument a tiny Node HTTP server with AsyncLocalStorage request IDs, monitorEventLoopDelay, and a /slow route, then capture and inspect a --cpu-prof profile under load.',
        },
        {
          id: 'security-xss-prototype-pollution-and-csp',
          title: 'Security: XSS, prototype pollution, ReDoS, and Web Crypto',
          summary:
            'JavaScript runs at the trust boundary in browsers and APIs alike. Prevent Cross-Site Scripting (XSS) by rendering untrusted text via textContent rather than innerHTML and enforcing a strict Content-Security-Policy; prevent prototype pollution in recursive object-merge helpers by rejecting "__proto__", "constructor", and "prototype" keys or storing dictionaries in Map / Object.create(null). Watch out for catastrophic regex backtracking (ReDoS) on untrusted input, and use Web Crypto (crypto.subtle) or node:crypto timingSafeEqual for tokens and signatures.',
          topics: ['XSS prevention (textContent, CSP, Trusted Types)', 'prototype pollution defense in deep merges', 'catastrophic regex backtracking (ReDoS)', 'Web Crypto API (crypto.subtle) and randomUUID', 'timing-safe secret comparison'],
          practice:
            'Audit an intentionally vulnerable recursive merge() helper that allows {"__proto__": {"isAdmin": true}} pollution, write a failing security test, and harden it completely.',
        },
        {
          id: 'package-exports-dual-esm-and-runtimes',
          title: 'Modern package exports, tree-shaking, and cross-runtime APIs',
          summary:
            'When publishing a reusable JavaScript library, define an explicit "exports" map in package.json so consumers can only import your public entry points and internal files stay encapsulated. Set "sideEffects": false when modules are pure so bundlers like Vite and Rollup can tree-shake unused exports aggressively. Prefer WinterCG standard Web APIs (fetch, URL, ReadableStream, TextEncoder, crypto.subtle) over Node-only legacy APIs so your package runs identically across browsers, Node.js, Deno, Bun, and edge workers.',
          topics: ['package.json "exports" subpath encapsulation', 'conditional exports (import, browser, node)', '"sideEffects": false tree-shaking contract', 'Web-standard cross-runtime APIs', 'pack-and-install verification (npm pack)'],
          practice:
            'Author a small utility library with package.json "exports" and "sideEffects": false, run npm pack, install the tarball into a separate clean directory, and verify public vs blocked private imports.',
        },
      ],
      checkpoint:
        'Deliver a Worker-accelerated or Node.js streaming application with DevTools/cpu-prof performance traces, three-snapshot heap-leak verification, security tests against prototype pollution, and a cleanly packaged ESM export map.',
    },
  ],
  projects: [
    {
      id: 'lap-split-analyzer',
      title: 'Precision lap split and pace analyzer',
      level: 'foundation',
      pitch:
        'Compute individual lap durations, rolling pace averages, and personal-best deltas from cumulative millisecond timestamps using integer math to avoid IEEE-754 drift. Format readable durations and reports using Intl.NumberFormat.',
      skills: ['integer millisecond arithmetic', 'toSorted and array pipelines', 'nullish coalescing'],
      milestones: [
        'Parse cumulative checkpoint timestamps and validate monotonic non-negative ordering',
        'Derive per-lap splits, fastest/slowest laps, and rolling 3-lap averages without mutating inputs',
        'Test zero-length laps, missing optional metadata, and invalid inputs with clear Error causes',
      ],
    },
    {
      id: 'unicode-text-inspector',
      title: 'Unicode grapheme, UTF-16, and UTF-8 byte inspector',
      level: 'foundation',
      pitch:
        'Inspect arbitrary multilingual strings and emoji sequences, displaying grapheme clusters via Intl.Segmenter alongside UTF-16 code units, Unicode code points, and UTF-8 byte encodings via TextEncoder. Demystify why .length surprises developers on emoji.',
      skills: ['Intl.Segmenter graphemes', 'TextEncoder UTF-8 bytes', 'Map and Set grouping'],
      milestones: [
        'Break input strings into grapheme clusters, code points, and raw hex UTF-8 bytes',
        'Flag surrogate pairs, combining marks, and zero-width joiners clearly in tabular output',
        'Verify output on ASCII, CJK, accented Latin, and multi-codepoint emoji fixtures',
      ],
    },
    {
      id: 'accessible-web-audio-pad',
      title: 'Keyboard-accessible Web Audio synthesizer pad',
      level: 'core',
      pitch:
        'Build a polyphonic browser tone and drum pad driven by the Web Audio API (OscillatorNode, GainNode ADSR envelopes) with one delegated pointer/keyboard controller on native buttons. Use AbortController for clean preset switching with zero leaked listeners.',
      skills: ['DOM event delegation', 'Web Audio API envelopes', 'AbortController cleanup'],
      milestones: [
        'Map keyboard rows and native <button> pads to musical frequencies with smooth attack/release',
        'Handle delegated mouse, touch, and keyboard events cleanly while updating aria-pressed state',
        'Support preset teardown and re-binding via AbortController without duplicate audio triggers',
      ],
    },
    {
      id: 'esm-bookmark-indexer',
      title: 'Modular full-text bookmark and tag search engine',
      level: 'core',
      pitch:
        'Organize a multi-module ES project that indexes local bookmark JSON files into Map/Set inverted indices supporting tag filters, prefix search, and ranked matches. Verify behavior with Node\'s built-in node:test runner and strict assertions.',
      skills: ['ES modules', 'Map and Set inverted index', 'node:test unit suites'],
      milestones: [
        'Normalize URLs and tags safely into Maps immune to __proto__/constructor key collisions',
        'Implement boolean tag filtering and relevance-ranked prefix queries without mutating index state',
        'Write comprehensive node:test suites covering empty queries, duplicates, and malformed imports',
      ],
    },
    {
      id: 'cancelable-live-gallery',
      title: 'Race-free live search and image gallery with AbortController',
      level: 'core',
      pitch:
        'Create a responsive search gallery that queries paginated manifests over fetch, immediately aborting stale in-flight requests on every keystroke and enforcing hard latency caps with AbortSignal.timeout. Render safely using textContent and DOM nodes only.',
      skills: ['fetch and res.ok validation', 'AbortController and AbortSignal.any', 'safe DOM rendering'],
      milestones: [
        'Combine user-cancellation AbortController with AbortSignal.timeout via AbortSignal.any',
        'Distinguish intentional AbortError cancellations from real HTTP 4xx/5xx or network failures',
        'Stress-test rapid query switching against randomized server delays so stale views never flash',
      ],
    },
    {
      id: 'streaming-webvtt-parser',
      title: 'WHATWG TransformStream WebVTT and NDJSON streaming parser',
      level: 'advanced',
      pitch:
        'Stream large subtitle (WebVTT) or newline-delimited JSON files through chained ReadableStream and TransformStream stages with TextDecoderStream, emitting parsed cues incrementally via for await...of in constant memory. Handle chunks split mid-UTF-8 sequence and mid-line.',
      skills: ['WHATWG TransformStream', 'async generators (for await)', 'backpressure and chunk framing'],
      milestones: [
        'Implement a line-framing TransformStream with proper carry buffering and flush() handling',
        'Parse WebVTT cue timestamps, settings, and multi-line payloads incrementally as cues arrive',
        'Test arbitrary 1-byte and 7-byte chunk splits across UTF-8 characters to prove exact equivalence',
      ],
    },
    {
      id: 'proxy-reactive-engine',
      title: 'Fine-grained Proxy reactive signals and computed graph',
      level: 'advanced',
      pitch:
        'Implement the core reactivity engine behind modern JS frameworks: Proxy-wrapped reactive stores with Reflect forwarding, automatic dependency tracking, topological memoized computed values, and cycle/glitches protection. Clean up subscriptions deterministically.',
      skills: ['Proxy and Reflect', 'dependency graph tracking', 'WeakMap metadata storage'],
      milestones: [
        'Track property reads inside active effects using a WeakMap<object, Map<PropertyKey, Set<Effect>>>',
        'Implement lazy computed getters that invalidate downstream dependents without redundant runs',
        'Support effect disposal and verify zero retained references when effects unsubscribe',
      ],
      stretch: 'Add a tiny tagged-template DOM binder that patches only text nodes whose signals changed.',
    },
    {
      id: 'binary-png-chunk-inspector',
      title: 'Zero-dependency binary PNG and ZIP header decoder',
      level: 'advanced',
      pitch:
        'Decode binary PNG chunk trees (IHDR, tEXt, IDAT, IEND) and verify IEEE CRC-32 checksums directly on ArrayBuffer slices using DataView and Uint8Array without any third-party packages. Decompress textual zTXt chunks via built-in DecompressionStream.',
      skills: ['ArrayBuffer and DataView', 'bitwise CRC-32 verification', 'DecompressionStream'],
      milestones: [
        'Validate magic headers and walk length-prefixed big-endian chunks safely against buffer bounds',
        'Compute and verify CRC-32 checksums per chunk and decode UTF-8/Latin-1 metadata',
        'Decompress zlib chunks via DecompressionStream and test truncated/corrupted binary fixtures',
      ],
    },
    {
      id: 'worker-pixel-workbench',
      title: 'Off-thread Web Worker image convolution workbench',
      level: 'expert',
      pitch:
        'Build a browser image-processing studio (blur, Sobel edge detect, histogram equalize) that dispatches pixel buffers to a pool of Web Workers via zero-copy Transferable ArrayBuffers so UI sliders stay locked at 60 fps. Profile both main thread and worker execution with User Timing marks.',
      skills: ['Web Workers and Transferables', 'TypedArray pixel kernels', 'DevTools Performance tracing'],
      milestones: [
        'Design a cancelable worker RPC protocol transferring ImageData ArrayBuffers with zero copying',
        'Implement tiled multi-worker convolution filters and verify exact pixel parity vs serial mode',
        'Record DevTools Performance traces proving zero Long Tasks (> 50 ms) during rapid slider drags',
      ],
    },
    {
      id: 'offline-local-first-journal',
      title: 'Local-first IndexedDB and Service Worker field journal',
      level: 'expert',
      pitch:
        'Engineer an offline-resilient study journal storing versioned entries transactionally in IndexedDB, caching the app shell via a Service Worker, and synchronizing queued mutations on reconnect. Audit repeated view mounts with DevTools three-snapshot heap diffs for zero leaks.',
      skills: ['IndexedDB transactions and upgrades', 'Service Worker caching', 'heap snapshot leak auditing'],
      milestones: [
        'Implement versioned IndexedDB schema migrations, transactional writes, and full-text search',
        'Add Service Worker offline shell caching and conflict-safe background sync replay',
        'Verify zero detached DOM nodes or retained listeners across 50 mount/unmount heap snapshots',
      ],
    },
  ],
  books: [
    {
      title: 'Eloquent JavaScript (4th Edition)',
      author: 'Marijn Haverbeke',
      kind: 'book',
      free: true,
      note: 'Hands-on modern guide progressing from core language semantics through async I/O, Canvas, and Node.js.',
    },
    {
      title: 'JavaScript: The Definitive Guide (7th Edition)',
      author: 'David Flanagan',
      kind: 'book',
      note: 'Exhaustive reference covering prototypes, iterators, TypedArrays, modules, browser APIs, and Node.js.',
    },
    {
      title: 'You Don\'t Know JS Yet: Scope & Closures',
      author: 'Kyle Simpson',
      kind: 'book',
      free: true,
      note: 'Sharp deep dive into lexical environments, hoisting, TDZ, closures, and the module pattern.',
    },
    {
      title: 'Secrets of the JavaScript Ninja (2nd Edition)',
      author: 'John Resig, Bear Bibeault, and Josip Maras',
      kind: 'book',
      note: 'Clear mental models for execution contexts, prototypes, generators, proxies, and the event loop.',
    },
  ],
  resources: [
    {
      title: 'MDN Web Docs — JavaScript',
      kind: 'docs',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
      free: true,
      note: 'The gold-standard reference for every ECMAScript built-in, Web API, and browser compatibility table.',
    },
    {
      title: 'The Modern JavaScript Tutorial (javascript.info)',
      kind: 'course',
      url: 'https://javascript.info/',
      free: true,
      note: 'Thorough, example-rich curriculum spanning fundamentals, DOM events, Promises, and binary data.',
    },
    {
      title: 'ECMAScript Language Specification (ECMA-262)',
      kind: 'docs',
      url: 'https://tc39.es/ecma262/',
      free: true,
      note: 'The official TC39 specification defining exact evaluation, coercion, and Promise job rules.',
    },
    {
      title: 'V8 Developer Blog',
      kind: 'article',
      url: 'https://v8.dev/blog',
      free: true,
      note: 'Engineering deep dives from the V8 team on Hidden Classes, Ignition/TurboFan, and GC internals.',
    },
    {
      title: 'Node.js Official Documentation',
      kind: 'docs',
      url: 'https://nodejs.org/en/docs',
      free: true,
      note: 'Authoritative docs for streams, worker_threads, AsyncLocalStorage, node:test, and diagnostics.',
    },
  ],
}
