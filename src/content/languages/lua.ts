import type { Language } from '../schema'

export const language: Language = {
  id: 'lua',
  name: 'Lua',
  family: 'scripting',
  year: 1993,
  creators: 'Roberto Ierusalimschy, Luiz Henrique de Figueiredo, and Waldemar Celes',
  paradigms: ['procedural', 'functional', 'prototype-based', 'embeddable'],
  typing: 'dynamic, strong (8 core types)',
  usedFor: ['embedded game scripting (Love2D, Roblox, Defold)', 'editor and server extensions (Neovim, Redis, Nginx/OpenResty)', 'lightweight configuration DSLs', 'high-speed C-embedded runtimes'],
  tagline: 'Master a tiny, razor-fast register VM where tables, closures, metatables, and coroutines build any paradigm.',
  hello: {
    lang: 'lua',
    code: 'print("Hello from Lua")',
  },
  visual: 'vm-bytecode',
  related: ['c', 'javascript', 'python', 'ruby', 'zig'],
  stages: [
    {
      level: 'foundation',
      title: 'Lexical locals, truthiness, strings, and tables',
      goal: 'Write clean Lua chunks using lexical locals, 1-based sequences, hash tables, and Lua pattern matching.',
      lessons: [
        {
          id: 'lua-repl-locals-and-globals',
          title: 'Chunks, lexical local variables, and avoiding accidental globals',
          summary:
            'Every variable in Lua is global by default unless declared with local, meaning a single typo silently writes into the _ENV global table and costs a hash lookup on every access. Always declare variables and helper functions local so they live in fast VM registers scoped to the enclosing do ... end block or chunk. Run luacheck (or lua-language-server) on every file to catch accidental global reads and writes immediately.',
          topics: ['lua CLI and interactive REPL', 'local lexical scope vs _ENV globals', 'do ... end explicit block scoping', 'why locals are faster than globals', 'luacheck static global-leak checking'],
          snippet: {
            lang: 'lua',
            code: 'local rate = 60\ndo\n  local rate = 120 -- shadows outer local cleanly\n  print("inner:", rate)\nend\nprint("outer:", rate)',
            caption: 'Lexical local bindings stay isolated to their enclosing block and compile to VM register ops.',
          },
          practice:
            'Write a small Lua script with one intentional undeclared assignment, inspect _G to see the leaked global key, and eliminate it using local and luacheck.',
        },
        {
          id: 'types-truthiness-and-numbers',
          title: 'Lua\'s eight types, truthiness rules, and int64/float64 numbers',
          summary:
            'Lua has exactly eight runtime types: nil, boolean, number, string, table, function, thread, and userdata—inspectable via type(x). Only false and nil are falsy; both 0 and the empty string "" evaluate as true, which surprises programmers coming from C or Python. Since Lua 5.3, number has two internal subtypes—64-bit signed integers and IEEE-754 doubles (check with math.type)—with // for floor division and explicit bitwise operators (&, |, ~, <<, >>).',
          topics: ['the 8 core types and type()', 'truthiness: only false and nil are falsy', 'Lua 5.3+ integer vs float subtypes (math.type)', 'floor division (//) and bitwise ops', 'and/or default idiom pitfall with false values'],
          snippet: {
            lang: 'lua',
            code: 'local function describe(v)\n  if v then return "truthy: " .. tostring(v) end\n  return "falsy: " .. tostring(v)\nend\n\nprint(describe(0), describe(""), describe(false))',
            caption: 'Both 0 and "" are truthy in Lua—only false and nil take the falsy branch.',
          },
          practice:
            'Write a helper comparing (x and y or z) when y is false against an explicit if/else, and verify integer vs float subtype promotion across /, //, and bitwise shifts using math.type.',
        },
        {
          id: 'strings-immutability-and-patterns',
          title: 'Immutable strings, table.concat, and Lua pattern matching',
          summary:
            'Lua strings are immutable, interned byte sequences (8-bit clean, safely holding arbitrary binary data or UTF-8). Concatenating strings with .. inside a loop creates O(n^2) intermediate copies—collect pieces in a table and join once with table.concat instead. Rather than shipping a massive regex engine, Lua provides a compact, ultra-fast pattern language (string.match, gmatch, gsub) featuring %d, %a, captures (...), balanced delimiters %b(), and frontier sets %f[...].',
          topics: ['immutable 8-bit clean strings', 'table.concat vs O(n^2) loop concatenation', 'string.match, string.gmatch, string.gsub', 'character classes (%d, %s, %w) and captures', 'balanced %b() and frontier %f[...] patterns'],
          snippet: {
            lang: 'lua',
            code: 'local line = "host=db01 port=5432"\nlocal pairs_out = {}\nfor k, v in line:gmatch("(%w+)=(%w+)") do\n  pairs_out[#pairs_out + 1] = k .. ":" .. v\nend\nprint(table.concat(pairs_out, ", "))',
            caption: 'string.gmatch captures key-value pairs cleanly while table.concat joins results in linear time.',
          },
          practice:
            'Parse a bracketed nested expression using %b() and extract all key=value tokens from a log line with string.gmatch, formatting the output using table.concat.',
        },
        {
          id: 'tables-arrays-and-sequences',
          title: 'Tables as 1-based sequences and the # length operator',
          summary:
            'Tables are Lua\'s sole compound data structure, internally split into a contiguous array part for dense integer keys starting at 1 and a hash part for everything else. The length operator #t returns a border index in O(log n) time, but ONLY on proper sequences without nil holes—storing nil in the middle turns #t unpredictable and makes ipairs stop early. Use table.pack (which stores exact count in .n) or explicit false sentinels whenever an array needs empty slots.',
          topics: ['1-based array indexing convention', 'hybrid array + hash internal representation', '#t border semantics and nil-hole hazards', 'numeric for (1, #t) vs ipairs', 'table.insert, table.remove, table.move, table.sort'],
          snippet: {
            lang: 'lua',
            code: 'local beats = { "kick", false, "snare", "hat" }\nfor i = 1, #beats do\n  print(i, beats[i] or "rest")\nend',
            caption: 'Using false instead of nil for empty slots preserves a proper sequence for #beats and ipairs.',
          },
          practice:
            'Create a table with an intentional nil hole at index 3, compare #t, ipairs, and pairs output, then redesign it using false sentinels or an explicit .n field.',
        },
        {
          id: 'tables-as-maps-and-records',
          title: 'Tables as dictionaries, records, sets, and reference semantics',
          summary:
            'Any non-nil, non-NaN value can serve as a table key—strings, integers, booleans, even functions or other tables—with t.name acting as syntactic sugar for t["name"]. Assigning t[k] = nil deletes the entry from the hash table, and tables are always passed by reference so mutating a table parameter updates the caller\'s table. Remember that pairs(t) visits keys in arbitrary hash order; copy and table.sort the keys whenever output must be deterministic.',
          topics: ['dot syntax (t.k) vs bracket syntax (t[k])', 'deleting entries by assigning nil', 'representing sets as {[item] = true}', 'reference semantics vs shallow/deep copy', 'pairs(t) non-deterministic ordering'],
          snippet: {
            lang: 'lua',
            code: 'local counts = { red = 3, blue = 1, green = 5 }\nlocal keys = {}\nfor k in pairs(counts) do keys[#keys + 1] = k end\ntable.sort(keys)\nfor _, k in ipairs(keys) do print(k, counts[k]) end',
            caption: 'Collecting and sorting keys guarantees deterministic output over hash-backed tables.',
          },
          practice:
            'Build a word-frequency counter using a table as a map plus a stopword set ({[word] = true}), printing the top 10 words in deterministic sorted order.',
        },
        {
          id: 'control-flow-and-multiple-returns',
          title: 'Control flow, multiple returns, and expression-position adjustment',
          summary:
            'Lua functions can return any number of values (return lo, hi) without allocating temporary tuples or wrapper structs. Watch how Lua adjusts return counts by syntactic position: a call in the last slot of a list or return passes all its results through, whereas a call inside an argument list before another argument—or wrapped in extra parentheses like (f())—is truncated to exactly one result. Mastering this rule eliminates mysterious dropped values in table constructors and return statements.',
          topics: ['if/elseif/else, while, repeat ... until', 'multiple assignment and variable swap (a, b = b, a)', 'multiple return values without allocation', 'result adjustment in last vs non-last position', 'forcing single return with (f())'],
          snippet: {
            lang: 'lua',
            code: 'local function minmax(t)\n  local lo, hi = t[1], t[1]\n  for i = 2, #t do\n    if t[i] < lo then lo = t[i] end\n    if t[i] > hi then hi = t[i] end\n  end\n  return lo, hi\nend\nlocal min_v, max_v = minmax({ 9, 2, 7, 4 })',
            caption: 'Returning multiple scalars passes values directly in VM registers with zero table allocation.',
          },
          practice:
            'Predict and then verify in the lua REPL the contents of {minmax({3, 8, 1})}, {minmax({3, 8, 1}), 99}, and {(minmax({3, 8, 1}))}.',
        },
      ],
      checkpoint:
        'Build a standalone Lua CSV/key-value log normalizer using lexical locals, string.gmatch patterns, table.concat, deterministic sorted output, and zero global leaks under luacheck.',
    },
    {
      level: 'core',
      title: 'Closures, tail calls, modules, iterators, and error boundaries',
      goal: 'Structure modular Lua libraries using closures, varargs, custom iterators, protected error handling, and Lua 5.4 deterministic file cleanup.',
      lessons: [
        {
          id: 'closures-upvalues-and-tail-calls',
          title: 'First-class closures, upvalues, and proper tail calls (PTC)',
          summary:
            'Functions in Lua are first-class lexical closures that capture enclosing locals as upvalues—allowing stateful factories, private state, and callbacks without classes. Notice a classic recursion pitfall: local f = function(n) return f(n-1) end looks up global f because local f isn\'t in scope yet; always write local function f(n) ... end (or pre-declare local f). Lua also guarantees proper tail calls: return next_state(x) reuses the current stack frame so state machines run forever in O(1) stack space—provided nothing follows the call (no return 1 + f() or return (f())).',
          topics: ['lexical closures and upvalue sharing', 'local function f() recursion scoping rule', 'proper tail calls (return f(x))', 'state machines via mutual tail recursion', 'operations that break tail-call elimination'],
          snippet: {
            lang: 'lua',
            code: 'local function make_counter(start)\n  local n = start or 0\n  return function(step)\n    n = n + (step or 1)\n    return n\n  end\nend\nlocal c = make_counter(10)\nprint(c(), c(5)) -- 11, 16',
            caption: 'Each factory invocation creates a fresh closure with its own private upvalue n.',
          },
          practice:
            'Implement a three-state finite automaton (idle -> active -> done) using mutually tail-recursive local functions and prove it survives 2,000,000 transitions without stack overflow.',
        },
        {
          id: 'varargs-table-pack-and-select',
          title: 'Variadic functions (...), table.pack, and select',
          summary:
            'Variadic functions accept arbitrary arguments through ..., which can be forwarded directly to another call with zero allocation. Never wrap varargs in {...} if callers may pass nil arguments, because nil holes break #args; instead use table.pack(...) paired with table.unpack(t, 1, t.n), or iterate zero-allocation with select("#", ...) and select(i, ...).',
          topics: ['vararg syntax (...) and forwarding', 'why {...} breaks on nil arguments', 'table.pack(...) .n field and table.unpack', 'select("#", ...) and select(i, ...)', 'zero-allocation variadic wrappers'],
          snippet: {
            lang: 'lua',
            code: 'local function count_non_nil(...)\n  local total = 0\n  for i = 1, select("#", ...) do\n    if select(i, ...) ~= nil then total = total + 1 end\n  end\n  return total\nend\nprint(count_non_nil(1, nil, 3, nil)) -- 2',
            caption: 'select("#", ...) preserves exact argument count even when nil values appear in the middle.',
          },
          practice:
            'Write a memoizing wrapper function that forwards arbitrary variadic arguments (including nil arguments) and preserves all multiple return values via table.pack and table.unpack.',
        },
        {
          id: 'modules-require-and-luarocks',
          title: 'Module design, require caching, LuaRocks, and Busted tests',
          summary:
            'Idiomatic Lua modules declare local M = {}, attach public functions to M, keep helpers local, and end with return M—never mutating globals or using the obsolete Lua 5.1 module() function. Calling require("foo.bar") searches package.path and package.cpath and caches the returned value in package.loaded["foo.bar"] so each module executes once. Manage third-party libraries with LuaRocks (luarocks) and automate unit specs with Busted alongside luacheck linting.',
          topics: ['returning a local M table from modules', 'package.path, package.cpath, package.loaded', 'avoiding global pollution and circular requires', 'LuaRocks rockspec packaging', 'Busted unit testing and luacheck CI checks'],
          snippet: {
            lang: 'lua',
            code: '-- mathx.lua\nlocal M = {}\n\nlocal function square(x) return x * x end\n\nfunction M.hypot(a, b)\n  return math.sqrt(square(a) + square(b))\nend\n\nreturn M',
            caption: 'Returning a local table exposes a clean API while hiding private helpers inside the file chunk.',
          },
          practice:
            'Split a utility into two Lua modules under src/ with a rockspec or test script that sets package.path, verifies require caching via package.loaded, and passes luacheck.',
        },
        {
          id: 'iterators-and-generic-for',
          title: 'Generic for protocol and stateless vs stateful iterators',
          summary:
            'The generic for loop (for k, v in expr do) expects three values from expr: an iterator function f, an invariant state s, and an initial control variable var, calling f(s, var) repeatedly until the first return value is nil. Closure-based iterators are concise for one-off generators, while stateless iterators like ipairs pass all state through (s, var) so the loop allocates zero closures per traversal—crucial in hot game loops.',
          topics: ['generic for (f, s, var) three-value protocol', 'stateless zero-allocation iterators', 'closure-based generator iterators', 'writing sorted_pairs and reverse_ipairs', 'combining iterators with Lua 5.4 <close> handles'],
          snippet: {
            lang: 'lua',
            code: 'local function rev_step(t, i)\n  i = i - 1\n  if i >= 1 then return i, t[i] end\nend\n\nlocal function ripairs(t)\n  return rev_step, t, #t + 1\nend\n\nfor i, v in ripairs({ "a", "b", "c" }) do print(i, v) end',
            caption: 'ripairs is completely stateless: it allocates zero closures every time the loop runs.',
          },
          practice:
            'Write a stateless sliding-window iterator windows(t, k) yielding overlapping slices of length k without allocating a closure per call.',
        },
        {
          id: 'error-handling-pcall-xpcall-close',
          title: 'Expected failures (nil, err), pcall/xpcall, and <close> variables',
          summary:
            'Lua separates expected operational failures from programmer bugs: I/O and parsers return nil, err_msg (letting callers compose with assert(f()) when fatal), while invariant violations raise exceptions with error(msg, level). Catch exceptions across plugin or request boundaries using pcall or xpcall(fn, debug.traceback) so full stack traces survive. In Lua 5.4, mark file or lock locals with <close> (local f <close> = assert(io.open(...))) to guarantee __close runs automatically even when an error unwinds the block.',
          topics: ['nil, err return convention vs error()', 'assert(v, msg) pass-through idiom', 'pcall vs xpcall with debug.traceback', 'error(msg, 2) blaming the caller frame', 'Lua 5.4 <close> to-be-closed deterministic cleanup'],
          snippet: {
            lang: 'lua',
            code: 'local function read_first_line(path)\n  local f <close>, err = io.open(path, "r")\n  if not f then return nil, err end\n  return f:read("l")\nend\n\nlocal ok, res = xpcall(function() return assert(read_first_line("missing.txt")) end, debug.traceback)\nif not ok then print(res) end',
            caption: 'Lua 5.4 <close> closes the file handle on both normal returns and uncaught errors.',
          },
          practice:
            'Write a protected plugin runner using xpcall and debug.traceback that catches structured error tables (with code and message fields) while guaranteeing open handles close via <close>.',
        },
        {
          id: 'io-binary-pack-and-utf8',
          title: 'File I/O, binary framing (string.pack), and the utf8 library',
          summary:
            'Standard io.open streams lines cleanly with f:lines() or chunked reads f:read(65536) without loading whole files into memory. For network protocols and binary formats, Lua 5.3+ includes string.pack and string.unpack with explicit endianness (< little, > big) and integer widths (I2, I4, s2), eliminating manual bit-shifting. Remember that #s and string.sub operate on raw bytes, so always use the standard utf8 library (utf8.len, utf8.codes, utf8.offset) when indexing Unicode code points.',
          topics: ['chunked io.open and f:lines() streaming', 'string.pack / string.unpack binary codecs', 'endianness specifiers (<, >, I2, I4, z, s2)', 'utf8.len, utf8.codes, utf8.offset', 'os.clock() CPU timing vs os.time()'],
          snippet: {
            lang: 'lua',
            code: 'local packet = string.pack(">I2s1", 4096, "ping")\nlocal seq, payload, next_pos = string.unpack(">I2s1", packet)\nprint(seq, payload, next_pos - 1 == #packet)',
            caption: 'string.pack/unpack encodes big-endian integers and length-prefixed strings directly in stdlib.',
          },
          practice:
            'Write a binary record writer/reader using string.pack(">I4I2s2", ...) and chunked io.open with <close>, verifying round-trip decoding on UTF-8 strings.',
        },
      ],
      checkpoint:
        'Build a multi-module Lua 5.4 binary-log toolkit with a stateless iterator, string.pack framing, <close>-guarded file handles, xpcall diagnostics, and automated Busted or assert tests.',
    },
    {
      level: 'advanced',
      title: 'Metatables, prototype OOP, coroutines, sandboxing, and weak caches',
      goal: 'Customize object semantics with metatables, build cooperative coroutine schedulers, sandbox untrusted Lua plugins safely, and manage GC retention.',
      lessons: [
        {
          id: 'metatables-and-metamethods',
          title: 'Metatables, __index/__newindex, operators, and rawget/rawset',
          summary:
            'Every Lua table (and full userdata) can attach a metatable defining hooks—metamethods—for missing-key lookup (__index), new-key assignment (__newindex), arithmetic (__add, __mul), equality (__eq), string formatting (__tostring), and callable tables (__call). Remember a classic trap: __newindex only fires when a key is currently nil in the table; to intercept ALL writes (such as building a read-only proxy), wrap an empty proxy table whose metatable forwards to a hidden backing table using rawget/rawset to prevent infinite recursion.',
          topics: ['setmetatable / getmetatable and __metatable protection', '__index (table delegation vs function hook)', '__newindex and read-only proxy tables', 'rawget, rawset, rawequal bypassing metamethods', 'operator metamethods (__add, __eq, __tostring, __call)'],
          snippet: {
            lang: 'lua',
            code: 'local Vec2 = {}\nVec2.__index = Vec2\nfunction Vec2.new(x, y) return setmetatable({ x = x, y = y }, Vec2) end\nfunction Vec2.__add(a, b) return Vec2.new(a.x + b.x, a.y + b.y) end\nfunction Vec2.__tostring(v) return ("(%g, %g)"):format(v.x, v.y) end\nprint(Vec2.new(1, 2) + Vec2.new(3, 4))',
            caption: 'Attaching Vec2 as its own __index metatable gives instances both methods and + / tostring operators.',
          },
          practice:
            'Implement a read_only(tbl) wrapper using an empty proxy table, __index, __newindex (raising error("read-only", 2)), and __pairs, testing that updates fail even on existing keys.',
        },
        {
          id: 'prototypes-oop-and-colon-sugar',
          title: 'Prototype inheritance, colon method syntax, and encapsulation',
          summary:
            'Lua has no built-in class keyword; instead, prototype inheritance emerges naturally from __index delegation plus colon syntax (obj:move(dx) is pure sugar for obj.move(obj, dx)). Share one metatable per prototype so creating 100,000 objects allocates only tiny field tables rather than duplicating method closures. Keep inheritance hierarchies flat (1–2 levels) because every missing-key lookup walks the __index chain at runtime.',
          topics: ['colon syntax (obj:m(x) == obj.m(obj, x))', 'prototype chains via setmetatable(Sub, Base)', 'shared metatable memory efficiency', 'composition over deep __index hierarchies', 'closure-based private objects vs metatable classes'],
          snippet: {
            lang: 'lua',
            code: 'local Entity = { speed = 1 }\nEntity.__index = Entity\nfunction Entity:new(o)\n  return setmetatable(o or {}, self)\nend\nfunction Entity:advance(dt) self.x = (self.x or 0) + self.speed * dt end\nlocal Fast = Entity:new({ speed = 5 }); Fast.__index = Fast',
            caption: 'Any prototype table can spawn specialized sub-prototypes that inherit defaults and override fields.',
          },
          practice:
            'Build an Entity -> Enemy prototype hierarchy supporting per-instance overrides and shared methods, measuring memory delta via collectgarbage("count") for 50,000 instances.',
        },
        {
          id: 'coroutines-cooperative-scheduling',
          title: 'Stackful coroutines and cooperative event/frame schedulers',
          summary:
            'Lua coroutines are first-class stackful threads that suspend cleanly from anywhere inside nested function calls via coroutine.yield(...) and resume via coroutine.resume(co, ...), passing values in both directions with zero OS thread locks or race conditions. Because coroutines are cooperative, a coroutine never loses control unexpectedly—making them ideal for game cutscenes, AI state machines, and non-blocking I/O frameworks like OpenResty. Always inspect the boolean status returned by coroutine.resume, because uncaught errors inside a coroutine return false, err instead of propagating automatically.',
          topics: ['coroutine.create, resume, yield, status, wrap', 'bidirectional data exchange across yield/resume', 'nested-call yielding (stackful advantage)', 'building a cooperative task/frame scheduler', 'handling coroutine errors vs coroutine.wrap'],
          snippet: {
            lang: 'lua',
            code: 'local function cutscene()\n  coroutine.yield("fade_in")\n  local choice = coroutine.yield("ask_player")\n  return "ending:" .. choice\nend\nlocal co = coroutine.create(cutscene)\nprint(coroutine.resume(co))           -- true, fade_in\nprint(coroutine.resume(co))           -- true, ask_player\nprint(coroutine.resume(co, "accept")) -- true, ending:accept',
            caption: 'Arguments passed to resume become the return values of the matching yield inside the coroutine.',
          },
          practice:
            'Write a cooperative tick scheduler running four coroutines that yield {wait = N} frame counts, resuming each only when its deadline arrives and logging any failing coroutine safely.',
        },
        {
          id: 'sandboxing-env-load-and-hooks',
          title: 'Sandboxing untrusted scripts with _ENV, load("t"), and debug.sethook',
          summary:
            'When embedding Lua for user mods or rule engines, run untrusted code inside a restricted environment passed as the fourth argument to load(src, name, "t", sandbox_env). Always pass "t" as the mode so attackers cannot supply crafted binary bytecode chunks that bypass VM verification, omit os, io, debug, and loadfile from the sandbox table, and attach debug.sethook(co, quota_fn, "", 100000) to abort infinite loops after a fixed instruction budget.',
          topics: ['_ENV lexical environments (Lua 5.2+)', 'load(src, name, "t", env) blocking bytecode injection', 'curating safe stdlib whitelists (string, math, table)', 'guarding string.rep / pattern DoS hazards', 'instruction quotas with debug.sethook'],
          snippet: {
            lang: 'lua',
            code: 'local function run_sandboxed(src)\n  local env = { math = math, tonumber = tonumber }\n  local fn, err = load(src, "user_rule", "t", env)\n  if not fn then return nil, err end\n  local co = coroutine.create(fn)\n  debug.sethook(co, function() error("CPU quota exceeded") end, "", 50000)\n  return coroutine.resume(co)\nend',
            caption: 'Combining mode "t", a minimal env table, and an instruction hook contains both I/O access and infinite loops.',
          },
          practice:
            'Build a sandboxed expression/rule runner and test three adversarial scripts: an infinite while true do end loop, an os.execute attempt, and a binary bytecode string.',
        },
        {
          id: 'weak-tables-ephemerons-and-gc',
          title: 'Weak tables, ephemerons, memoization, and GC modes',
          summary:
            'Strong table references keep keys and values alive forever, turning naive caches into memory leaks. Setting a metatable with __mode = "v" (weak values), "k" (weak keys), or "kv" lets the garbage collector reclaim entries once no other strong reference exists—and Lua 5.2+ treats weak-key tables as ephemerons so a value referencing its own key does not accidentally pin the entry alive. Use collectgarbage("count") to monitor live kilobytes and test generational vs incremental GC modes in Lua 5.4.',
          topics: ['__mode = "k", "v", "kv" weak tables', 'ephemeron semantics for object-keyed caches', 'weak-value memoization caches', 'collectgarbage("count") and step/collect control', 'Lua 5.4 generational vs incremental GC'],
          snippet: {
            lang: 'lua',
            code: 'local cache = setmetatable({}, { __mode = "v" })\n\nlocal function intern_color(r, g, b)\n  local key = r .. ":" .. g .. ":" .. b\n  local obj = cache[key]\n  if not obj then\n    obj = { r = r, g = g, b = b }\n    cache[key] = obj\n  end\n  return obj\nend',
            caption: 'Weak values automatically evict cached color tables once callers drop all references to them.',
          },
          practice:
            'Populate a weak-value cache with 10,000 temporary tables, drop external references, call collectgarbage("collect"), and verify the cache empties completely.',
        },
        {
          id: 'hot-loop-optimization-idioms',
          title: 'Writing fast Lua: locals, table reuse, and avoiding allocations',
          summary:
            'Most slow Lua code comes from unnecessary allocations and repeated table lookups inside tight loops rather than interpreter overhead. Cache frequently called globals or library functions in file-scope locals (local floor = math.floor), reuse scratch tables instead of constructing {} every frame, avoid creating throwaway closures per tick, and avoid string concatenation inside loops. Measure every optimization with os.clock() and collectgarbage("count") before and after.',
          topics: ['upvalue caching of stdlib functions (local abs = math.abs)', 'reusing scratch tables to cut GC pauses', 'avoiding per-frame closure allocations', 'hash rehash avoidance via pre-populated constructors', 'microbenchmarking time and KB allocated'],
          practice:
            'Benchmark a 1,000,000-iteration vector update loop before and after caching math.sqrt locally and reusing output tables, recording both wall time and GC memory delta.',
        },
      ],
      checkpoint:
        'Build a cooperative coroutine-driven plugin engine with metatable-based prototype entities, a sandboxed load("t") + debug.sethook script loader, and a weak-table resource cache.',
    },
    {
      level: 'expert',
      title: 'The C API, userdata, register VM bytecode, LuaJIT FFI, and host architecture',
      goal: 'Embed Lua cleanly inside C/C++/Zig hosts, bind native handles via userdata, read luac register bytecode, and optimize LuaJIT FFI or GC-tuned production runtimes.',
      lessons: [
        {
          id: 'lua-c-api-and-virtual-stack',
          title: 'Embedding Lua: lua_State and virtual stack discipline',
          summary:
            'Lua\'s C API communicates exclusively through a per-state virtual stack (lua_State *L), keeping host code decoupled from Lua\'s internal GC representation. Positive indices count up from the stack bottom (1, 2, ...), negative indices count down from the top (-1 is most recent), and luaL_checkstack ensures space before pushing many values. Every C binding MUST document its net stack delta and preserve stack balance across all branches—leaking even one slot per frame eventually overflows the C stack.',
          topics: ['luaL_newstate / luaL_openlibs / lua_close', 'positive vs negative stack indices', 'lua_gettop / lua_settop stack-balance assertions', 'lua_pcall error handling and LUA_REGISTRYINDEX', 'registering C modules via luaL_newlib'],
          snippet: {
            lang: 'c',
            code: '/* C host binding: int l_hypot(lua_State *L) */\nstatic int l_hypot(lua_State *L) {\n    double a = luaL_checknumber(L, 1);\n    double b = luaL_checknumber(L, 2);\n    lua_pushnumber(L, hypot(a, b));\n    return 1; /* number of return values pushed */\n}',
            caption: 'luaL_checknumber validates argument types and raises a clean Lua error with argument position on mismatch.',
          },
          practice:
            'Write a 40-line C program embedding liblua that registers two C functions via luaL_Reg, calls a Lua function with lua_pcall, and asserts lua_gettop(L) == 0 before exiting.',
        },
        {
          id: 'userdata-metatables-and-finalizers',
          title: 'Full userdata, type-safe metatables, __gc, and __close',
          summary:
            'Wrap C structs, file descriptors, or GPU handles in full userdata allocated via lua_newuserdatauv so Lua\'s garbage collector manages their lifetime, while storing type-identifying metatables in the registry with luaL_newmetatable("my.handle") and validating every method call with luaL_checkudata. Always expose an explicit close() method (plus __close for Lua 5.4 <close>) alongside a defensive __gc finalizer that null-checks the handle to prevent double-free.',
          topics: ['full userdata vs light userdata (void*)', 'luaL_newmetatable and luaL_checkudata type safety', '__gc finalizers and idempotent double-close guards', '__close deterministic release in Lua 5.4', 'userdata user values (lua_setiuservalue)'],
          practice:
            'Expose a C struct handle to Lua as full userdata with methods, an explicit close(), and a __gc finalizer, testing both normal close() and GC reclamation under Valgrind or ASan.',
        },
        {
          id: 'register-vm-and-luac-bytecode',
          title: 'Reading Lua\'s register-based VM bytecode with luac -l -l',
          summary:
            'Unlike stack-based bytecode VMs (CPython, JVM), Lua compiles into a compact 32-bit register-based instruction set where instructions address local registers directly—reducing instruction dispatch count dramatically. Running luac -l -l script.lua prints every instruction (GETTABUP, LOADI, ADD, CALL, TAILCALL, FORLOOP), constants table, and upvalue list so you can verify tail-call elimination, spot accidental global lookups (GETTABUP _ENV), and inspect closure capture costs directly.',
          topics: ['register-based vs stack-based VM architecture', 'luac -l -l disassembly and constant pools', 'spotting GETTABUP _ENV global lookups', 'verifying TAILCALL emission in bytecode', 'open vs closed upvalues on the Lua stack'],
          practice:
            'Compile two versions of a tight math loop (one using global math.sin, one using local sin = math.sin) with luac -l -l and compare the exact VM opcodes emitted inside the loop body.',
        },
        {
          id: 'luajit-tracing-jit-and-ffi',
          title: 'LuaJIT: tracing JIT compilation, NYI aborts, and the FFI library',
          summary:
            'LuaJIT compiles hot Lua loops directly to native machine code using a tracing JIT, often matching C speeds—especially when paired with its ffi library (ffi.cdef, ffi.new, ffi.C) to operate on raw unboxed C structs and call shared libraries with zero C-API marshaling overhead. Keep hot traces clean: hitting NYI (Not Yet Implemented) operations like pairs() or pcall() inside an inner loop aborts trace compilation and falls back to the interpreter—diagnose aborts immediately with luajit -jv and -jdump.',
          topics: ['LuaJIT trace compiler and hot-loop detection', 'diagnosing NYI trace aborts with -jv / -jdump', 'ffi.cdef, ffi.new, ffi.typeof unboxed C structs', 'calling C libraries via ffi.load without C glue', 'FFI cdata GC finalizers (ffi.gc) and pointer lifetime rules'],
          snippet: {
            lang: 'lua',
            code: '-- LuaJIT FFI: zero-overhead native struct array\nlocal ffi = require("ffi")\nffi.cdef[[ typedef struct { double x, y; } vec2_t; ]]\nlocal pts = ffi.new("vec2_t[?]", 1000)\npts[0].x, pts[0].y = 3.0, 4.0',
            caption: 'LuaJIT FFI allocates a flat contiguous C array of structs with zero per-element Lua table overhead.',
          },
          practice:
            'Write a 10-million-element dot product in LuaJIT using plain Lua tables versus ffi.new("double[?]", N), running luajit -jv to verify hot trace compilation and measure speedup.',
        },
        {
          id: 'embedding-architecture-and-custom-alloc',
          title: 'Host-runtime architecture, custom lua_Alloc, and memory caps',
          summary:
            'Production hosts (Redis, Nginx/OpenResty, game engines, Neovim) treat Lua as a controlled subsystem rather than an unchecked runtime. Pass a custom lua_Alloc function to lua_newstate to enforce hard per-tenant memory quotas (returning NULL triggers clean LUA_ERRMEM rather than crashing the host), isolate one lua_State per worker thread because states are not thread-safe, and version your host API so older user scripts fail gracefully.',
          topics: ['custom lua_Alloc memory-budget enforcement', 'thread isolation: one lua_State per worker thread', 'hot-reloading script modules safely', 'exposing declarative config vs imperative hooks', 'API versioning and backward compatibility'],
          practice:
            'Attach a custom lua_Alloc wrapper to lua_newstate enforcing a strict 256 KB ceiling and verify that a runaway table-growing script exits cleanly with LUA_ERRMEM without crashing C.',
        },
        {
          id: 'profiling-memory-and-gc-tuning',
          title: 'Profiling CPU hotspots, retention leaks, and GC tuning',
          summary:
            'In latency-sensitive hosts like 60 FPS games or high-QPS OpenResty proxies, uncontrolled GC spikes cause visible frame drops or p99 tail latency. Measure per-frame allocation rate via collectgarbage("count"), step the incremental collector explicitly per frame (collectgarbage("step", k)) or tune Lua 5.4 generational mode (collectgarbage("generational", minormul, majormul)), and find CPU hotspots with sampling profilers like LuaJIT jit.p or lightweight C-level hook profilers.',
          topics: ['measuring per-frame KB allocation rate', 'manual per-frame GC stepping vs auto pause/stepmul', 'Lua 5.4 generational GC tuning parameters', 'finding leaks by traversing _G and registry tables', 'LuaJIT jit.p and C-hook sampling profilers'],
          practice:
            'Write a frame-loop harness running 5,000 ticks that measures worst-case single-frame pause time under default GC, Lua 5.4 generational GC, and manual collectgarbage("step") budgets.',
        },
      ],
      checkpoint:
        'Ship a C/Zig host embedding Lua with a custom memory-capped lua_Alloc, type-safe userdata handles with __gc/__close, sandboxed script reloading, and a luac/GC-pause benchmark report.',
    },
  ],
  projects: [
    {
      id: 'ansi-palette-matcher',
      title: 'Nearest-color RGB palette lookup and pattern parser',
      level: 'foundation',
      pitch:
        'Parse hex and rgb(...) color strings using Lua pattern captures into structured tables and find the nearest named palette color by Euclidean distance. Practice lexical locals, deterministic sorted output, and handling unknown inputs cleanly.',
      skills: ['tables and records', 'string.match patterns', 'table.concat formatting'],
      milestones: [
        'Parse #RRGGBB and rgb(r,g,b) formats using Lua pattern captures with strict range checks',
        'Compute nearest palette colors without mutating input tables or leaking globals',
        'Render a deterministically sorted lookup report passing luacheck with zero warnings',
      ],
    },
    {
      id: 'step-sequencer-pattern-engine',
      title: 'Step-sequencer rhythm notation engine',
      level: 'foundation',
      pitch:
        'Encode multi-track drum patterns as 1-based sequences using explicit false rests instead of nil holes, supporting Euclidean rhythm generation and ASCII timeline rendering. Cement Lua truthiness and sequence border (#t) semantics.',
      skills: ['1-based sequences and #t', 'truthiness and false rests', 'numeric and generic loops'],
      milestones: [
        'Represent kick, snare, and hi-hat lanes as proper sequences with explicit false rests',
        'Implement rotation, accent velocities, and Euclidean step distribution',
        'Verify sequence lengths and multi-bar playback output with self-checking assertions',
      ],
    },
    {
      id: 'closure-timer-scheduler',
      title: 'Independent closure-based timer and debounce bank',
      level: 'core',
      pitch:
        'Build a reusable Lua module exposing one-shot, repeating, and debounced timers driven by closure upvalues and a clean M module table. Prove complete isolation between timer instances and handle callback errors via xpcall.',
      skills: ['closures and upvalues', 'Lua module pattern (require)', 'xpcall error containment'],
      milestones: [
        'Expose M.after, M.every, and M.cancel returning opaque timer handles',
        'Advance simulated dt ticks cleanly while isolating exceptions raised inside user callbacks',
        'Verify independent instances and require caching across automated test specs',
      ],
    },
    {
      id: 'binary-tlv-pack-toolkit',
      title: 'Binary telemetry frame encoder/decoder with string.pack',
      level: 'core',
      pitch:
        'Implement a streaming binary archive reader and writer using Lua 5.3+ string.pack/unpack, stateless iterators, and Lua 5.4 <close> file handles. Validate CRC/length integrity and handle truncated records with clean nil, err returns.',
      skills: ['string.pack / string.unpack', 'stateless iterators', 'Lua 5.4 <close> cleanup'],
      milestones: [
        'Encode typed telemetry records with big-endian headers and length-prefixed UTF-8 payloads',
        'Expose a stateless generic-for iterator streaming records from disk without loading full files',
        'Test truncated frames, corrupt lengths, and deterministic file closure on error',
      ],
    },
    {
      id: 'ini-toml-subset-module',
      title: 'Pure-Lua INI/config parser and serializer package',
      level: 'core',
      pitch:
        'Parse sectioned configuration files with typed booleans, integers, floats, and arrays using Lua pattern matching and clean nil, err diagnostics carrying line numbers. Package as a reusable module with deterministic sorted serialization.',
      skills: ['Lua pattern matching', 'nil, err error conventions', 'deterministic table sorting'],
      milestones: [
        'Parse sections, comments, quoted escapes, and typed scalars with line-numbered errors',
        'Serialize tables back to canonical sorted text using table.concat',
        'Verify round-trip parse(dump(cfg)) equality across nested fixture files',
      ],
    },
    {
      id: 'coroutine-dialogue-runner',
      title: 'Coroutine-driven branching scene and cutscene scheduler',
      level: 'advanced',
      pitch:
        'Drive interactive game dialogue and multi-step cutscenes with stackful Lua coroutines that yield wait, speak, and choice commands back to a cooperative host loop. Isolate broken scene scripts without crashing the scheduler.',
      skills: ['coroutine.create/resume/yield', 'cooperative scheduling', 'error isolation'],
      milestones: [
        'Design a clean yielded command protocol (wait frames, emit dialogue, await player choice)',
        'Run multiple concurrent scene coroutines advancing deterministically per simulation tick',
        'Surface script runtime errors with full debug.traceback while keeping sibling scenes alive',
      ],
      stretch: 'Add hot-reloading of scene files from disk without restarting the running scheduler.',
    },
    {
      id: 'metatable-reactive-ecs',
      title: 'Prototype entity model with read-only proxies and weak caches',
      level: 'advanced',
      pitch:
        'Build a game-ready prototype entity system using __index inheritance, read-only __newindex configuration proxies, operator-overloaded Vec2/Rect math types, and weak-table asset memoization. Measure GC behavior under heavy spawn/despawn churn.',
      skills: ['metatables (__index/__newindex)', 'prototype OOP', 'weak tables and GC'],
      milestones: [
        'Implement Vec2 math with __add/__sub/__tostring and flat prototype entity inheritance',
        'Protect shared blueprint tables with read-only __newindex proxies using rawget/rawset',
        'Prove weak-value asset caches release unreferenced entries after collectgarbage("collect")',
      ],
    },
    {
      id: 'sandboxed-rule-engine',
      title: 'Sandboxed user-script rule evaluator with CPU quotas',
      level: 'advanced',
      pitch:
        'Execute untrusted user-authored pricing or webhook filter rules safely inside isolated _ENV sandboxes loaded in text-only ("t") mode and bounded by debug.sethook instruction counters. Log deterministic verdicts and reject malicious payloads.',
      skills: ['_ENV sandboxing', 'load("t") bytecode blocking', 'debug.sethook quotas'],
      milestones: [
        'Construct a curated read-only stdlib whitelist blocking io, os, debug, and package',
        'Abort infinite loops and runaway recursion cleanly via instruction-count hooks',
        'Pass an adversarial test suite covering bytecode injection, global mutation, and timeouts',
      ],
    },
    {
      id: 'embedded-c-scriptable-engine',
      title: 'C/Zig host with embedded Lua, userdata handles, and memory cap',
      level: 'expert',
      pitch:
        'Embed liblua inside a small C or Zig host application exposing native grid/canvas buffers as full userdata with type-checked metatables, __gc/__close finalizers, and a hard memory-limiting lua_Alloc. Verify zero stack leaks and clean OOM recovery.',
      skills: ['Lua C API and stack balance', 'full userdata and __gc/__close', 'custom lua_Alloc budgets'],
      milestones: [
        'Bind a host buffer struct with luaL_newmetatable, luaL_checkudata, and deterministic close()',
        'Enforce a strict memory ceiling via custom lua_Alloc and assert lua_gettop(L) == 0 everywhere',
        'Run an automated Valgrind/ASan suite covering normal runs, script errors, and OOM aborts',
      ],
    },
    {
      id: 'luajit-ffi-image-pipeline',
      title: 'LuaJIT FFI zero-copy image filter benchmarked with -jv and luac',
      level: 'expert',
      pitch:
        'Implement a PPM/RGBA convolution and blur pipeline twice—once in idiomatic standard Lua (audited with luac -l -l) and once using LuaJIT FFI contiguous C struct buffers verified trace-clean with luajit -jv. Publish throughput and GC-pause comparisons.',
      skills: ['LuaJIT FFI (ffi.cdef/ffi.new)', 'trace auditing (-jv)', 'luac bytecode and GC tuning'],
      milestones: [
        'Implement a clean baseline filter in standard Lua and eliminate GETTABUP lookups via luac -l -l',
        'Port the pixel kernel to LuaJIT FFI unboxed arrays and eliminate every NYI trace abort',
        'Document megapixels/sec and max GC pause across standard Lua 5.4 and LuaJIT FFI',
      ],
    },
  ],
  books: [
    {
      title: 'Programming in Lua (4th Edition)',
      author: 'Roberto Ierusalimschy',
      kind: 'book',
      note: 'Written by Lua\'s chief architect; the definitive guide from tables and closures through metatables, coroutines, and the C API.',
    },
    {
      title: 'Lua Programming Gems',
      author: 'Luiz Henrique de Figueiredo, Waldemar Celes, and Roberto Ierusalimschy (editors)',
      kind: 'book',
      note: 'Curated essays by veteran Lua engineers covering performance tuning, data structures, sandboxing, and embedding architecture.',
    },
    {
      title: 'Beginning Lua Programming',
      author: 'Kurt Jung and Aaron Brown',
      kind: 'book',
      note: 'Hands-on, example-rich walkthrough of Lua libraries, error handling, pattern matching, and host integration.',
    },
    {
      title: 'Lua Quick Start Guide',
      author: 'Gabor Szauer',
      kind: 'book',
      note: 'Concise practical guide focused on game scripting, metatables, and embedding Lua inside C/C++ engines.',
    },
  ],
  resources: [
    {
      title: 'Lua 5.4 Reference Manual',
      kind: 'docs',
      url: 'https://www.lua.org/manual/5.4/',
      free: true,
      note: 'Remarkably short, crystal-clear official specification of the entire language, standard libraries, and C API.',
    },
    {
      title: 'Programming in Lua (1st Edition, Online)',
      kind: 'book',
      url: 'https://www.lua.org/pil/',
      free: true,
      note: 'Free online classic (covers Lua 5.0, still valuable for core idioms like closures, iterators, and metatables).',
    },
    {
      title: 'LuaJIT Official FFI Documentation',
      kind: 'docs',
      url: 'https://luajit.org/ext_ffi.html',
      free: true,
      note: 'Authoritative reference for LuaJIT\'s FFI library, cdata semantics, and performance guidance.',
    },
    {
      title: 'LuaRocks Package Registry',
      kind: 'tool',
      url: 'https://luarocks.org/',
      free: true,
      note: 'Primary package manager and repository for Lua modules, Busted, luacheck, and native C rocks.',
    },
    {
      title: 'Exercism Lua Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/lua',
      free: true,
      note: 'Structured exercises backed by Busted test suites for practicing idiomatic tables, patterns, and closures.',
    },
  ],
}
