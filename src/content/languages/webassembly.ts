import type { Language } from '../schema'

export const language: Language = {
  id: 'webassembly',
  name: 'WebAssembly',
  family: 'web',
  year: 2017,
  creators: 'W3C WebAssembly Community Group (Luke Wagner, Andreas Rossberg, Ben Titzer, Alon Zakai, and browser teams)',
  paradigms: ['stack-machine', 'bytecode', 'portable compilation target', 'sandboxed'],
  typing: 'static, strong, low-level numeric & reference types',
  usedFor: ['near-native browser compute', 'sandboxed plugin systems', 'edge & serverless runtimes (WASI)', 'portable C/C++/Rust/Zig libraries'],
  tagline: 'A compact, formally specified, sandboxed binary instruction format that runs near-native code safely across browsers, servers, and plugin hosts.',
  hello: {
    lang: 'wasm',
    code: `(module
  (func (export "add") (param i32 i32) (result i32)
    local.get 0
    local.get 1
    i32.add))`,
    caption: 'Minimal WebAssembly Text (WAT) module exporting an i32 adder',
  },
  visual: 'vm-bytecode',
  stages: [
    {
      level: 'foundation',
      title: 'The Wasm stack machine, WAT syntax, and linear memory',
      goal: 'Read and write WebAssembly Text (WAT) by hand, understand typed stack validation, and load modules from JavaScript or Wasmtime.',
      checkpoint:
        'Hand-write a WAT module implementing iterative Fibonacci, a linear-memory string/array reducer, and a host-imported logger, compile it with `wat2wasm`, and execute it from both Node.js/browser and Wasmtime.',
      lessons: [
        {
          id: 'stack-machine-and-wat-basics',
          title: 'Typed stack machine and WAT S-expressions',
          summary:
            'WebAssembly is not a register machine like x86-64 or ARM64—it is a strictly typed virtual stack machine whose binary `.wasm` modules correspond 1-to-1 with human-readable S-expression text (`.wat`). Instructions like `i32.add` pop typed operands from an operand stack and push a typed result, and the validator verifies every stack height and type in a single linear pass before execution begins. Only four core numeric value types exist (`i32`, `i64`, `f32`, `f64`), plus `v128` SIMD and opaque reference types; signedness lives on the instructions (`i32.div_s` vs `i32.div_u`), not on the types.',
          topics: [
            'Core value types (`i32`, `i64`, `f32`, `f64`) and sign-agnostic integers',
            'Flat stack instructions vs folded S-expression WAT syntax',
            'Function parameters, `local.get`/`local.set`/`local.tee`, and globals',
            'Assembling and inspecting modules with WABT (`wat2wasm`, `wasm2wat`, `wasm-objdump`)',
            'Single-pass type validation preventing stack underflow or type confusion',
          ],
          snippet: {
            lang: 'wasm',
            code: `(module
  (func (export "clamp_u8") (param $x i32) (result i32)
    (if (result i32) (i32.lt_s (local.get $x) (i32.const 0))
      (then (i32.const 0))
      (else
        (if (result i32) (i32.gt_s (local.get $x) (i32.const 255))
          (then (i32.const 255))
          (else (local.get $x)))))))`,
            caption: 'Folded WAT syntax using signed comparisons and typed if-expressions',
          },
          practice:
            'Write a WAT module exporting `gcd(a, b)` and `popcnt(x)` (using `i32.popcnt`), assemble it with `wat2wasm`, and run it via `wasmtime --invoke gcd gcd.wasm 48 18`.',
        },
        {
          id: 'structured-control-flow',
          title: 'Structured control flow: block, loop, and br',
          summary:
            'Unlike native assembly, WebAssembly forbids arbitrary `goto` jumps to arbitrary bytecode offsets so browsers can validate and JIT-compile modules in one fast streaming pass. Instead, Wasm uses nested structured control blocks (`block`, `loop`, `if`) where `br N` jumps out of the N-th enclosing `block` (like `break`) or jumps back to the start of the N-th enclosing `loop` (like `continue`). Confusing `br` on a `block` (forward exit) versus `br` on a `loop` (backward restart) is the #1 tripwire when authoring WAT by hand.',
          topics: [
            '`block` (branch exits to end) vs `loop` (branch jumps to start)',
            'Conditional branching (`br_if`), multi-way switch tables (`br_table`), and `return`',
            'Typed block signatures `(result i32)` and multi-value returns',
            'Unreachable traps (`unreachable`) and deterministic division-by-zero traps',
            'Compiling arbitrary CFG loops cleanly into nested `block`/`loop` pairs',
          ],
          snippet: {
            lang: 'wasm',
            code: `(func (export "sum_to") (param $n i32) (result i32)
  (local $i i32) (local $acc i32)
  (block $done
    (loop $again
      (br_if $done (i32.gt_s (local.get $i) (local.get $n)))
      (local.set $acc (i32.add (local.get $acc) (local.get $i)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $again)))
  (local.get $acc))`,
            caption: 'Canonical nested block/loop pattern for a while loop in WAT',
          },
          practice:
            'Implement iterative factorial and a `br_table` 4-way calculator opcode dispatcher in pure WAT, verifying zero validation errors with `wasm-validate`.',
        },
        {
          id: 'linear-memory-and-pages',
          title: 'Linear memory, 64KiB pages, and little-endian loads/stores',
          summary:
            'WebAssembly isolates memory completely from the call stack and host process: a module’s data lives inside a contiguous, bounds-checked byte array called Linear Memory allocated in 64KiB pages (`(memory 1)` = 65,536 bytes) and expandable via `memory.grow`. Every load/store (`i32.load`, `i32.store8`) uses little-endian byte order and traps cleanly on out-of-bounds accesses rather than corrupting host RAM or overwriting return addresses. Because the execution stack is hidden from linear memory, classic stack-buffer-overflow ROP attacks cannot hijack Wasm control flow.',
          topics: [
            '64KiB page granularity, `memory.size`, `memory.grow`, and max page caps',
            'Little-endian loads/stores (`i32.load`, `i32.load8_u`, `i32.load8_s`, `i32.store`)',
            'Static initialization via `(data (i32.const 0) "hello")` segments',
            'Bulk memory operations (`memory.copy`, `memory.fill`)',
            'Why separating the hidden call stack from linear memory prevents ROP exploits',
          ],
          snippet: {
            lang: 'wasm',
            code: `(module
  (memory (export "mem") 1)
  (func (export "sum_i32") (param $ptr i32) (param $len i32) (result i32)
    (local $i i32) (local $sum i32)
    (block $exit (loop $lp
      (br_if $exit (i32.ge_u (local.get $i) (local.get $len)))
      (local.set $sum (i32.add (local.get $sum)
        (i32.load (i32.add (local.get $ptr) (i32.shl (local.get $i) (i32.const 2))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $lp)))
    (local.get $sum)))`,
            caption: 'Summing an i32 array directly out of Wasm linear memory',
          },
          practice:
            'Write a WAT module that reverses a UTF-8 ASCII byte slice in-place inside exported linear memory and test it from JavaScript using a `Uint8Array(instance.exports.mem.buffer)` view.',
        },
        {
          id: 'imports-exports-and-js-api',
          title: 'Module imports, exports, and the WebAssembly JavaScript API',
          summary:
            'A WebAssembly module starts with zero ambient capabilities—it cannot touch the DOM, filesystem, network, or even print a line unless the host explicitly passes imported functions, memories, tables, or globals at instantiation time. In browsers, prefer `WebAssembly.instantiateStreaming(fetch(url), imports)` so the engine compiles bytecode while it is still downloading over the network. Remember that calling `memory.grow()` detaches any existing JS `Uint8Array` / `DataView` over `memory.buffer`, so recreate views after growth.',
          topics: [
            'Declaring `(import "env" "log" (func $log (param i32)))` and `(export ...)`',
            'Streaming instantiation (`WebAssembly.instantiateStreaming`) vs `new WebAssembly.Module`',
            'Sharing `WebAssembly.Memory` between JS TypedArrays and Wasm linear memory',
            'The `memory.grow()` detached `ArrayBuffer` footgun in JavaScript',
            'Passing `i64` values as JavaScript `BigInt`',
          ],
          snippet: {
            lang: 'javascript',
            code: `const imports = { env: { log: (n) => console.log('wasm:', n) } }
const { instance } = await WebAssembly.instantiateStreaming(fetch('/mod.wasm'), imports)
const bytes = new Uint8Array(instance.exports.mem.buffer)
console.log(instance.exports.sum_i32(0, 4), bytes.byteLength)`,
            caption: 'Streaming Wasm instantiation with host imports and shared memory view',
          },
          practice:
            'Build a tiny browser or Node.js host that passes a `console.log` import and a shared `WebAssembly.Memory` into a WAT module, reads a string back via `TextDecoder`, and tests behavior after `memory.grow(1)`.',
        },
        {
          id: 'tables-and-indirect-calls',
          title: 'Function tables and type-checked indirect calls',
          summary:
            'Because Wasm hides code pointers from linear memory to preserve sandboxing, function pointers and virtual dispatch are implemented through typed `table` arrays of `funcref` indices invoked with `call_indirect`. Every `call_indirect` checks both table bounds AND exact function signature equality at runtime, trapping cleanly if an index is null or has the wrong signature. This prevents arbitrary jump-target forging even when a C/C++ program compiled to Wasm contains a heap buffer overflow.',
          topics: [
            'Declaring `(table N funcref)` and populating slots via `(elem (i32.const 0) $f0 $f1)`',
            'Signature type declarations `(type $binop (func (param i32 i32) (result i32)))`',
            'Runtime bounds + signature checking in `call_indirect`',
            'How C function pointers and C++/Rust vtables lower to Wasm tables',
            'Why Wasm tables enforce coarse-grained Control-Flow Integrity (CFI) automatically',
          ],
          snippet: {
            lang: 'wasm',
            code: `(module
  (type $op (func (param i32 i32) (result i32)))
  (table 2 funcref)
  (elem (i32.const 0) $add $sub)
  (func $add (type $op) (i32.add (local.get 0) (local.get 1)))
  (func $sub (type $op) (i32.sub (local.get 0) (local.get 1)))
  (func (export "dispatch") (param $idx i32) (param $a i32) (param $b i32) (result i32)
    (call_indirect (type $op) (local.get $a) (local.get $b) (local.get $idx))))`,
            caption: 'Type-checked indirect function dispatch via funcref table',
          },
          practice:
            'Extend the `dispatch` WAT module to four arithmetic ops and confirm that calling index 99 or a slot with a mismatched signature traps cleanly instead of executing garbage.',
        },
        {
          id: 'binary-format-and-leb128',
          title: 'The .wasm binary format, sections, and LEB128 encoding',
          summary:
            'Every valid `.wasm` binary begins with the 8-byte magic header `00 61 73 6D 01 00 00 00` (`\\0asm` version 1) followed by ordered length-prefixed sections (Type, Import, Function, Table, Memory, Global, Export, Element, Code, Data, Custom). All integers and lengths are encoded in compact variable-length LEB128 (Little-Endian Base 128), keeping Wasm binaries dramatically smaller over the wire than native executables. Inspecting sections with `wasm-objdump -x` or `twiggy` immediately tells you why a compiled `.wasm` file grew unexpectedly bloated.',
          topics: [
            'Magic header (`\\0asm`), version 1, and canonical section ID order (1..12)',
            'Unsigned and signed LEB128 variable-length integer encoding',
            'Custom sections (`name` debug symbols, `producers`, source maps)',
            'Inspecting real binaries with `wasm-objdump -x -d` and `twiggy top`',
            'Stripping debug/name sections and shrinking binaries with `wasm-opt -Oz`',
          ],
          snippet: {
            lang: 'bash',
            code: `# Inspect sections, disassemble opcodes, and optimize binary size
wasm-objdump -x -d add.wasm
wasm-opt -Oz --strip-debug add.wasm -o add.min.wasm`,
            caption: 'Inspecting `.wasm` binary structure and optimizing with Binaryen wasm-opt',
          },
          practice:
            'Hex-dump (`xxd`) a 40-byte `.wasm` file assembled by `wat2wasm` and manually annotate every single byte—magic header, Type section, Function section, Export section, and Code body.',
        },
      ],
    },
    {
      level: 'core',
      title: 'Compiling real languages to WebAssembly and optimizing interop',
      goal: 'Compile Rust, C/C++, and Zig cleanly to Wasm, minimize JS↔Wasm boundary overhead, and optimize binary size and throughput.',
      checkpoint:
        'Compile a Rust or C++ image/signal processing library to WebAssembly (<100KB optimized), wire zero-copy linear-memory buffer sharing with a web page, and benchmark it against pure JavaScript.',
      lessons: [
        {
          id: 'rust-to-wasm-and-wasm-bindgen',
          title: 'Compiling Rust to WebAssembly with wasm-bindgen',
          summary:
            'Rust is one of the strongest languages for WebAssembly because it has no heavy garbage collector, ships a tiny runtime, and offers `wasm-bindgen` + `wasm-pack` to generate ergonomic TypeScript bindings automatically. For tiny browser bundles, compile with `opt-level = "z"`, `lto = true`, `panic = "abort"`, and run `wasm-opt -Oz`. Avoid bouncing strings or small structs back and forth across the JS boundary inside hot loops—each UTF-8/UTF-16 string copy burns far more cycles than the Rust computation itself.',
          topics: [
            'Target triples: `wasm32-unknown-unknown` vs `wasm32-wasip1` / `wasm32-wasip2`',
            'Exporting structs and functions with `#[wasm_bindgen]` and generated `.d.ts`',
            'Zero-copy `&[u8]` / `Uint8Array` views vs copying strings across JS↔Wasm',
            'Binary size tuning: `opt-level = "z"`, `lto = true`, `panic = "abort"`, `wasm-opt -Oz`',
            'Diagnosing code bloat (formatting macros, regex, serde) using `twiggy`',
          ],
          snippet: {
            lang: 'rust',
            code: `use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn invert_rgba(pixels: &mut [u8]) {
    for px in pixels.chunks_exact_mut(4) {
        px[0] = 255 - px[0];
        px[1] = 255 - px[1];
        px[2] = 255 - px[2];
    }
}`,
            caption: 'Batch pixel processing in Rust minimizing JS-to-Wasm call overhead',
          },
          practice:
            'Compile a Rust crate targeting `wasm32-unknown-unknown`, measure its size before and after `lto = true` + `panic = "abort"` + `wasm-opt -Oz`, and profile remaining symbols with `twiggy`.',
        },
        {
          id: 'c-cpp-emscripten-and-clang',
          title: 'C, C++, and Zig to WebAssembly (Emscripten & bare Clang)',
          summary:
            'Porting existing C/C++ libraries (FFmpeg, SQLite, Bullet physics) to the web uses Emscripten (`emcc`), which supplies a virtual POSIX filesystem, SDL2/WebGL shims, and JS glue—whereas tiny standalone libraries compile cleanly with bare `clang --target=wasm32 -nostdlib` or `zig build-exe -target wasm32-freestanding` in just a few kilobytes. Understand `-Wl,--export-dynamic`, `-Wl,--no-entry`, and linear-memory allocator choices (`walloc`, `dlmalloc`) so you never pay for a bloated runtime you do not need.',
          topics: [
            'Standalone bare-metal C with `clang --target=wasm32 -nostdlib -Wl,--no-entry`',
            'Full POSIX/WebGL porting with Emscripten (`emcc`, `-sMODULARIZE`, `EMSCRIPTEN_KEEPALIVE`)',
            'Tiny freestanding Wasm binaries with Zig (`-target wasm32-freestanding`)',
            'Explicitly exporting `malloc`/`free` so hosts can allocate guest input buffers safely',
            'Shadow stack pointer (`__stack_pointer`) inside linear memory for C local addresses',
          ],
          snippet: {
            lang: 'bash',
            code: `# Compile pure C directly to a tiny dependency-free .wasm module
clang --target=wasm32 -O3 -nostdlib -Wl,--no-entry -Wl,--export-all \\
  filter.c -o filter.wasm`,
            caption: 'Zero-runtime bare-metal C-to-Wasm compilation with Clang',
          },
          practice:
            'Compile a C image-blur module with bare `clang --target=wasm32 -nostdlib` (or Zig), confirm the resulting binary is under 5KB, and invoke it directly from JS without Emscripten glue.',
        },
        {
          id: 'boundary-design-and-memory-abi',
          title: 'Designing fast host↔guest memory ABIs',
          summary:
            'Crossing the JS↔Wasm boundary repeatedly for tiny per-element calls ruins performance; fast Wasm architectures batch work into linear memory and cross the boundary once per frame or batch. A clean manual ABI exports `alloc(len) -> ptr` and `dealloc(ptr, len)`, lets the host write raw binary arrays directly into `new Uint8Array(memory.buffer, ptr, len)`, calls a single `process(ptr, len)` function, and reads the result slice out in place. Always free guest allocations in `try/finally` blocks so exceptions never leak linear memory.',
          topics: [
            'Batching work to amortize host↔Wasm marshaling costs',
            'Linear-memory alloc/dealloc protocol for passing buffers cleanly',
            'Struct-of-arrays binary layouts vs JSON serialization overhead',
            'Avoiding UTF-8/UTF-16 transcoding inside inner loops',
            'Preventing memory leaks when guest functions trap or host throws',
          ],
          snippet: {
            lang: 'javascript',
            code: `// Safe alloc -> write -> invoke -> free pattern across JS and Wasm
const ptr = exports.alloc(input.length)
try {
  new Uint8Array(exports.memory.buffer, ptr, input.length).set(input)
  const outLen = exports.process(ptr, input.length)
  return new Uint8Array(exports.memory.buffer, ptr, outLen).slice()
} finally {
  exports.dealloc(ptr, input.length)
}`,
            caption: 'Exception-safe zero-leak linear-memory host ABI pattern',
          },
          practice:
            'Benchmark calling a Wasm pixel-transform 1,000,000 times per-pixel vs once over a shared `Uint8ClampedArray` linear-memory buffer, recording the dramatic speedup.',
        },
        {
          id: 'web-workers-and-wasm-threads',
          title: 'Web Workers, SharedArrayBuffer, and Wasm atomics',
          summary:
            'Heavy Wasm workloads running on the browser’s main thread still freeze scrolling and UI painting. Move Wasm execution off the main thread into a Web Worker, or enable true multi-threaded shared-memory parallelism using Wasm Threads (`SharedArrayBuffer` + `memory.atomic.wait32`/`notify` + `-mattr=+atomics,+bulk-memory`). Remember browsers gate `SharedArrayBuffer` behind strict cross-origin isolation headers (`Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`) to mitigate Spectre attacks.',
          topics: [
            'Offloading heavy Wasm modules into dedicated Web Workers',
            'Shared linear memory via `SharedArrayBuffer` and Wasm atomic instructions',
            'Mandatory COOP + COEP HTTP headers for browser cross-origin isolation',
            'Why the browser main thread forbids blocking `memory.atomic.wait`',
            'Rayon / pthread thread-pool patterns in Rust and Emscripten Wasm',
          ],
          practice:
            'Move your Wasm image or Mandelbrot processor into a Web Worker passing an `ArrayBuffer` via `postMessage` transferables (zero-copy) so the UI stays at a locked 60fps.',
        },
        {
          id: 'wasm-simd-acceleration',
          title: 'Portable 128-bit WebAssembly SIMD (v128)',
          summary:
            'Standard WebAssembly SIMD adds a portable `v128` vector type and 200+ lane operations (`f32x4.mul`, `i32x4.add`, `i8x16.swizzle`) that JIT compilers lower directly to SSE/AVX on x86-64 and NEON on ARM64. Enabling `-C target-feature=+simd128` in Rust or `-msimd128` in Clang unlocks 2× to 4× speedups on video codecs, audio DSP, physics, and browser ML inference with zero platform-specific `#ifdef` branches.',
          topics: [
            '128-bit `v128` vector lanes (`i8x16`, `i16x8`, `i32x4`, `f32x4`, `f64x2`)',
            'Enabling LLVM auto-vectorization and explicit `core::arch::wasm32` / `wasm_simd128.h` intrinsics',
            'Horizontal reductions, byte shuffles (`i8x16.swizzle`), and relaxed SIMD',
            'Feature-detecting SIMD support and providing scalar fallbacks when needed',
            'Benchmarking scalar vs `v128` SIMD dot products and RGBA filters',
          ],
          snippet: {
            lang: 'wasm',
            code: `(func (export "add_f32x4") (param $a i32) (param $b i32) (param $out i32)
  (v128.store (local.get $out)
    (f32x4.add (v128.load (local.get $a)) (v128.load (local.get $b)))))`,
            caption: 'Portable 4-lane float32 addition using WebAssembly v128 SIMD',
          },
          practice:
            'Compile a matrix-vector multiply or RGBA grayscale filter with and without `+simd128`, disassemble with `wasm-objdump -d` to verify `f32x4`/`i16x8` instructions were emitted, and benchmark the speedup.',
        },
        {
          id: 'debugging-and-profiling-wasm',
          title: 'Debugging, DWARF symbols, and profiling Wasm modules',
          summary:
            'Debugging opaque Wasm traps (`RuntimeError: unreachable` or `memory access out of bounds`) feels blind until you wire up DWARF debug info, source maps, and function names. Keep the `name` section in dev builds so stack traces show real Rust/C function names instead of `wasm-function[42]`, inspect generated disassembly with `wasm-objdump`, and profile hot functions in Chrome DevTools Performance or Wasmtime’s `perfmap` / samply integration.',
          topics: [
            'Preserving the `name` custom section for readable stack traces in dev builds',
            'DWARF debugging in Chrome DevTools (C/C++ DevTools Support) and LLDB with Wasmtime',
            'Diagnosing traps: out-of-bounds memory, integer divide-by-zero, indirect call mismatch',
            'Profiling server-side Wasm with Wasmtime `--profile=perfmap` and Linux `perf`',
            'Auditing binary size contributors with `twiggy` and `wasm-opt` passes',
          ],
          practice:
            'Trigger an intentional out-of-bounds memory trap in a Rust or C Wasm module, compare stack traces with and without the `name` section, and profile a hot loop under DevTools or `wasmtime --profile=jitdump`.',
        },
      ],
    },
    {
      level: 'advanced',
      title: 'WASI, the Component Model, and sandboxed plugin hosts',
      goal: 'Run server-side Wasm safely outside the browser with WASI capabilities, compose polyglot modules via WIT, and embed Wasmtime/Wazero as a secure plugin engine.',
      checkpoint:
        'Build a host application (in Rust, Go, or JS) embedding Wasmtime/Wazero that loads untrusted third-party Wasm plugins with strict fuel/memory limits and a typed WIT interface.',
      lessons: [
        {
          id: 'wasi-and-capability-security',
          title: 'WASI and capability-based sandboxing',
          summary:
            'WebAssembly System Interface (WASI) brings Wasm outside the browser to CLIs, serverless edge workers, and embedded plugins without handing modules raw POSIX access to the host machine. Instead of ambient authority (where any dependency can silently read `~/.ssh/id_rsa`), WASI follows capability-based security: a guest can only read directories, open sockets, or read environment variables that the host explicitly pre-opened and granted (`wasmtime --dir=/tmp/sandbox`). Both WASI 0.1 (`wasip1`) and Component-Model WASI 0.2 (`wasip2`) are widely deployed across server runtimes.',
          topics: [
            'Ambient authority (POSIX) vs capability-based security (WASI pre-opened dirs)',
            'WASI Preview 1 (`wasm32-wasip1`) vs WASI Preview 2 (`wasm32-wasip2`, `wasi:http`, `wasi:cli`)',
            'Running standalone WASI binaries with Wasmtime, WasmEdge, and Wazero',
            'Cold-start latency (sub-millisecond) and density vs Linux containers',
            'Testing deny-by-default isolation by attempting unauthorized file access',
          ],
          snippet: {
            lang: 'bash',
            code: `# Run a WASI CLI granting read-only access to ONLY one directory
wasmtime --dir=./inputs::/data mod.wasm /data/report.csv`,
            caption: 'Granting narrow capability-scoped directory access in Wasmtime',
          },
          practice:
            'Compile a Rust or C CLI program to `wasm32-wasip1`, run it under `wasmtime` without `--dir` to confirm file reads fail with permission errors, then grant only a single scratch directory.',
        },
        {
          id: 'component-model-and-wit',
          title: 'The Wasm Component Model and WIT interfaces',
          summary:
            'Core WebAssembly only understands raw integers and floats—forcing every language to invent incompatible string/struct pointer ABIs over linear memory. The WebAssembly Component Model solves this with WIT (Wasm Interface Type) files defining high-level records, variants, lists, strings, and resources, plus a Canonical ABI that lets a Rust component call a Python, Go, or TypeScript component seamlessly without sharing linear memory! This makes true polyglot, sandboxed plugin ecosystems practical.',
          topics: [
            'Writing WIT packages, interfaces, worlds, records, variants, and resources',
            'Canonical ABI lifting and lowering across isolated component memories',
            'Generating bindings with `wit-bindgen` and `cargo-component` / `jco`',
            'Composing multiple components together with `wasm-tools compose`',
            'Inspecting component graphs and interfaces with `wasm-tools component wit`',
          ],
          snippet: {
            lang: 'wasm',
            code: `// filter.wit — language-agnostic plugin contract
package tracewise:plugin@0.1.0;

interface transform {
  record payload { tag: string, bytes: list<u8> }
  apply: func(input: payload) -> result<payload, string>;
}

world filter-plugin { export transform; }`,
            caption: 'WIT contract defining a strongly typed, language-agnostic Wasm plugin interface',
          },
          practice:
            'Define a small `.wit` world with one imported host log function and one exported transform function, implement it in Rust (or JS via `jco`), and inspect the built component with `wasm-tools component wit`.',
        },
        {
          id: 'embedding-wasm-plugin-hosts',
          title: 'Embedding Wasmtime/Wazero with fuel and memory limits',
          summary:
            'Embedding a Wasm runtime lets your database, proxy (like Envoy), game server, or SaaS platform execute user-supplied extensions safely at native speed. Running untrusted code safely requires bounding BOTH CPU and memory: configure Wasmtime’s `consume_fuel` (deterministic instruction metering) or epoch interruption (wall-clock timeout preemption) to kill infinite loops, and set a `StoreLimits` cap so a malicious plugin cannot `memory.grow` gigabytes of host RAM.',
          topics: [
            'Embedding Wasmtime (Rust/C/Python) or Wazero (pure Go, zero-CGo)',
            'CPU metering via deterministic fuel (`config.consume_fuel(true)`) vs epoch interruption',
            'Memory caps (`StoreLimitsBuilder`) and table/instance limits',
            'Pre-compiling modules (`Module::serialize`) and pooling allocators for sub-ms instantiation',
            'Handling guest traps cleanly without crashing the host server',
          ],
          snippet: {
            lang: 'rust',
            code: `let mut cfg = wasmtime::Config::new();
cfg.consume_fuel(true);
let engine = wasmtime::Engine::new(&cfg)?;
let mut store = wasmtime::Store::new(&engine, ());
store.set_fuel(100_000)?; // Deterministic trap if untrusted plugin loops`,
            caption: 'Enabling deterministic CPU fuel limits in an embedded Wasmtime host',
          },
          practice:
            'Embed Wasmtime (or Wazero) in a host program that executes a malicious WAT module containing `(loop (br 0))` and verify your fuel limit terminates it deterministically within milliseconds.',
        },
        {
          id: 'wasmgc-and-managed-languages',
          title: 'WasmGC, tail calls, and exception handling proposals',
          summary:
            'Early WebAssembly forced garbage-collected languages like Dart, Kotlin, Java, and OCaml to ship an entire duplicate GC inside linear memory—bloating binaries and leaking cross-boundary cycles with JS. The WasmGC standard adds typed heap `struct` and `array` references directly to the engine’s native garbage collector, while tail-call (`return_call`) and native exception-handling proposals unlock fast functional and OOP runtimes in compact modules.',
          topics: [
            'WasmGC typed heap structs, arrays, subtyping, and `ref.cast`',
            'Why WasmGC shrinks Dart/Flutter, Kotlin/Wasm, and OCaml bundles dramatically',
            'Proper tail calls (`return_call`, `return_call_indirect`) for functional languages and interpreters',
            'Native WebAssembly exception handling (`try_table`, `throw`) replacing slow JS-trampoline unwinding',
            'Checking standardized vs phase-3/4 feature support across engines',
          ],
          practice:
            'Explore a WasmGC struct example using `wat2wasm` / `wasm-tools parse` (or compile a tiny Kotlin/Dart/Scheme program targeting WasmGC) and inspect the emitted `struct.new` and `struct.get` instructions.',
        },
        {
          id: 'memory64-and-multi-memory',
          title: 'Multi-memory, Memory64, and large-data workloads',
          summary:
            'Standard WebAssembly addresses 32-bit linear memory (capped at 4GiB), which is plenty for most plugins but tight for in-memory analytics, LLMs, or large CAD engines. The Memory64 proposal extends linear memory pointers to `i64` (at a slight runtime bounds-check cost), while Multi-Memory lets a single module hold separate linear memories—ideal for keeping secret cryptographic keys or internal scratch arenas physically separated from a host-shared I/O buffer.',
          topics: [
            '32-bit 4GiB linear memory limit and virtual-memory guard-page bounds checks',
            'Multi-memory modules (`(memory $io 1) (memory $private 1)`) for intra-module isolation',
            'Memory64 (`i64` addressing) trade-offs vs 32-bit guard-page zero-overhead checks',
            'Component-Model isolation built atop multi-memory composition',
            'When to stream chunks through 32-bit memory instead of opting into Memory64',
          ],
          snippet: {
            lang: 'wasm',
            code: `(module
  (memory $io (export "io") 1)
  (memory $secret 1)
  (func (export "copy_out") (param $dst i32) (param $src i32) (param $len i32)
    (memory.copy $io $secret (local.get $dst) (local.get $src) (local.get $len))))`,
            caption: 'Multi-memory isolation keeping private guest data off the exported I/O memory',
          },
          practice:
            'Write a WAT module with two distinct memories—one exported for host I/O and one private—copying and transforming data between them using multi-memory `memory.copy` and `i32.load 1`.',
        },
        {
          id: 'wasm-security-model-and-pitfalls',
          title: 'WebAssembly security model and real-world vulnerabilities',
          summary:
            'WebAssembly’s sandbox protects the *host* from the guest, NOT a buggy C/C++ guest from itself! Inside a C/C++ Wasm module’s linear memory, there are no hardware ASLR, guard pages between stack and heap, or read-only data pages—so a classic buffer overflow inside linear memory can still overwrite adjacent heap structures, function-table indices, or string constants (and even trigger XSS if the host injects Wasm strings into `innerHTML`). Combine Wasm’s host isolation with memory-safe guest languages (Rust/Zig/bounds-checked code) and strict host-side input validation.',
          topics: [
            'What Wasm guarantees (host memory isolation, typed CFI) vs what it does NOT (guest linear-memory safety)',
            'Intra-memory C/C++ buffer overflows overwriting globals, heap metadata, or function-table indices',
            'Cross-boundary injection hazards (Wasm output flowing into DOM/SQL/shell)',
            'Spectre side-channel defenses (bounds masking, site isolation, COOP/COEP)',
            'Supply-chain signing and deterministic builds for third-party Wasm plugins',
          ],
          practice:
            'Demonstrate in a small C-to-Wasm demo how an out-of-bounds buffer write inside linear memory corrupts a neighboring global variable without trapping, then show how Rust or explicit bounds checks stop it.',
        },
      ],
    },
    {
      level: 'expert',
      title: 'Runtime internals, JIT compilers, and building a Wasm VM',
      goal: 'Build a spec-compliant WebAssembly decoder, validator, and interpreter from scratch, and understand Cranelift/V8 JIT compilation and sandboxing internals.',
      checkpoint:
        'Implement a standalone WebAssembly `.wasm` binary parser, stack-type validator, and bytecode interpreter (in Rust, C++, or TypeScript) that executes arithmetic, structured control flow, linear memory, and function calls from real compiled `.wasm` binaries.',
      lessons: [
        {
          id: 'parsing-and-validating-wasm',
          title: 'Writing a .wasm binary decoder and type validator',
          summary:
            'Because WebAssembly was co-designed with a formal mathematical specification, writing a real `.wasm` binary parser and single-pass validator is a remarkably clean engineering project. Decode the magic header, walk section IDs sequentially with LEB128 readers, parse each function’s locals and opcode stream, and run the W3C validation algorithm (maintaining a value-type stack and control-frame stack, handling polymorphic `unreachable`/`br` stacks properly) to guarantee no invalid bytecode ever reaches your evaluator.',
          topics: [
            'Streaming LEB128 decoder with strict overlong-encoding rejection',
            'Parsing Type, Function, Memory, Export, Global, Data, and Code sections',
            'The official W3C single-pass validation algorithm (value stack + control frames)',
            'Polymorphic stack handling after unconditional branches (`br`, `return`, `unreachable`)',
            'Testing your decoder/validator against the official WebAssembly spec testsuite',
          ],
          snippet: {
            lang: 'typescript',
            code: `function readUleb128(buf: Uint8Array, pos: { i: number }): number {
  let result = 0, shift = 0
  while (true) {
    const byte = buf[pos.i++]
    result |= (byte & 0x7f) << shift
    if ((byte & 0x80) === 0) return result >>> 0
    shift += 7
  }
}`,
            caption: 'Unsigned LEB128 decoder used throughout the `.wasm` binary format',
          },
          practice:
            'Write a `.wasm` binary parser in Rust, C++, or TypeScript that decodes Type, Function, Export, and Code sections and prints a clean human-readable disassembly matching `wasm-objdump`.',
        },
        {
          id: 'interpreting-structured-bytecode',
          title: 'Executing WebAssembly in a bytecode interpreter',
          summary:
            'Executing raw Wasm opcodes naively with a dynamic tree walker is slow because every `br` or `else` must scan forward for its matching `end`. Production interpreters (like `wasmi`) lower validated Wasm bytecode during load time into a compact linear IR with precomputed jump offsets, flat register/stack slots, and computed-goto or tail-call dispatch loops—boosting interpretation speed by 5×–10× while keeping memory footprint tiny for embedded devices.',
          topics: [
            'Call-frame layout: operand stack, local slots, and return arity',
            'Precomputing structured jump targets (`if`/`else`/`block`/`loop`/`end`) at load time',
            'Handling traps deterministically (integer overflow in `i32.div_s(INT_MIN, -1)`, OOB memory)',
            'Register-based IR lowering (how `wasmi` compiles stack bytecode to register ops)',
            'Running the official `.wast` spec test suite against your interpreter',
          ],
          practice:
            'Extend your `.wasm` parser into an executing interpreter supporting `i32`/`i64` arithmetic, `local`/`global`, `block`/`loop`/`if`/`br`/`br_if`, `call`, and linear memory, and run a real `clang`-compiled Fibonacci binary on it.',
        },
        {
          id: 'jit-compilation-and-cranelift',
          title: 'Tiered JIT compilation: Liftoff, TurboFan, and Cranelift',
          summary:
            'High-performance engines like V8 and Wasmtime achieve near-native speed through tiered compilation: a single-pass baseline compiler (V8 Liftoff / Wasmtime Winch) emits native x86-64 or ARM64 machine code in microseconds to avoid startup lag, while an optimizing SSA compiler (TurboFan / Cranelift) runs register allocation, instruction selection, and loop optimizations on hot functions. Because Wasm’s types are static and exact from byte zero, JITs skip JavaScript’s speculative deoptimization machinery completely.',
          topics: [
            'Single-pass baseline JITs (Liftoff, Winch) vs optimizing SSA JITs (Cranelift, TurboFan)',
            'Translating Wasm operand stack to virtual registers / SSA values',
            'Register allocation, instruction selection (ISLE in Cranelift), and ABI calling conventions',
            'AOT (Ahead-Of-Time) precompilation (`wasmtime compile`) for zero-JIT edge deployment',
            'Inspecting JIT-generated x86-64/ARM64 assembly with `wasmtime compile --emit-clif` or `objdump`',
          ],
          snippet: {
            lang: 'bash',
            code: `# Ahead-of-time compile a .wasm module and inspect its native disassembly
wasmtime compile -O opt-level=2 mod.wasm -o mod.cwasm
wasmtime --allow-precompiled mod.cwasm`,
            caption: 'AOT precompiling WebAssembly to native machine code with Wasmtime',
          },
          practice:
            'Run `wasmtime compile` on a small arithmetic `.wasm` module and inspect the emitted native assembly with `objdump -d` to see how Wasm’s stack ops collapse into register instructions.',
        },
        {
          id: 'hardware-sandboxing-and-guard-pages',
          title: 'Zero-cost bounds checking with virtual memory guard pages',
          summary:
            'Checking `addr + size <= mem_len` in software on every single load and store would slow Wasm down noticeably. On 64-bit CPUs, runtimes reserve a giant 4GiB–8GiB virtual address region via `mmap(PROT_NONE)` for each 32-bit Wasm linear memory, mark only the active pages read/write, and rely on the CPU’s MMU hardware: any out-of-bounds access hits an unmapped guard page, raises `SIGSEGV`, and the runtime’s signal handler converts that fault cleanly into a Wasm trap—making legal memory accesses zero-overhead!',
          topics: [
            'Software explicit bounds checks vs 64-bit `mmap(PROT_NONE)` guard-page sandboxing',
            'Why Wasm’s 32-bit index + 32-bit immediate offset fits cleanly inside an 8GiB guard zone',
            'Converting `SIGSEGV` / `SIGFPE` hardware signals into deterministic Wasm traps',
            'Explicit bounds checks on 32-bit hosts or Memory64 where guard pages cannot cover the space',
            'Spectre v1 index masking (`addr & mask`) for speculative-execution hardening',
          ],
          practice:
            'Inspect Wasmtime’s virtual memory mappings (`pmap` or `/proc/<pid>/maps` on Linux) while running a Wasm module to observe the multi-gigabyte `---p` guard region surrounding linear memory.',
        },
        {
          id: 'targeting-wasm-from-your-own-compiler',
          title: 'Writing a compiler backend targeting WebAssembly',
          summary:
            'Targeting WebAssembly from your own toy programming language is vastly easier than targeting x86-64 because you skip register allocation, calling-convention ABI quirks, and OS binary formats (ELF/Mach-O/PE) while immediately running your language in any browser or server. Emit clean WAT or raw binary `.wasm` directly from your AST/IR, implement a tiny bump or free-list heap in linear memory, and let V8 or Cranelift generate optimized native code for every CPU architecture.',
          topics: [
            'Lowering AST expressions directly to post-order Wasm stack instructions',
            'Managing local variables, closures (via function tables + env pointers), and linear-memory heaps',
            'Emitting binary `.wasm` directly vs generating WAT and invoking Binaryen',
            'Running Binaryen (`wasm-opt`) optimization passes as your compiler’s middle-end',
            'Shipping an interactive browser playground for your custom language',
          ],
          practice:
            'Write a tiny expression/statement compiler (in TypeScript, Python, or Rust) that parses arithmetic + `if` + `while` + functions and emits valid WAT or `.wasm` bytecode runnable in Node.js.',
        },
        {
          id: 'formal-semantics-and-standards-evolution',
          title: 'Formal specification, Mechanized proofs, and the Wasm roadmap',
          summary:
            'WebAssembly stands out among mainstream platforms because its entire type system and operational semantics were formally mechanized in Isabelle/Coq alongside the W3C standard—proving type soundness before shipping. Stay fluent in how the W3C Community Group phases proposals (Phase 1→5) across WASI 0.2/0.3 async streams, stack switching (fibers/coroutines), and shared-everything threads so you can adopt stable features confidently without betting production systems on moving drafts.',
          topics: [
            'W3C WebAssembly formal semantics and mechanized soundness proofs (Haas et al., PLDI 2017)',
            'W3C CG proposal phases (0–5) and engine feature tracking',
            'WASI 0.2/0.3 async/streams, stack switching, and shared-everything threads',
            'Using `wasm-tools` (`validate`, `smith` fuzzing, `shrink`) for runtime QA',
            'Benchmarking real workloads cleanly across V8, SpiderMonkey, JavaScriptCore, and Wasmtime',
          ],
          practice:
            'Read the original PLDI 2017 paper *"Bringing the Web up to Speed with WebAssembly"* and trace how its formal validation rules map directly to the W3C core spec.',
        },
      ],
    },
  ],
  projects: [
    {
      id: 'wasm-wat-math-library',
      title: 'Hand-Written WAT Math, Bitwise, and String Library',
      level: 'foundation',
      pitch:
        'Author a pure WebAssembly Text (`.wat`) library with zero external compilers implementing GCD, prime testing, base-10 integer-to-ASCII formatting in linear memory, and a `br_table` calculator. Assemble it with `wat2wasm` and validate every export from Node.js and Wasmtime.',
      skills: ['WAT syntax', 'structured `block`/`loop`', 'linear memory', '`br_table` dispatch'],
      milestones: [
        'Implement iterative math routines and verify zero validation warnings with `wasm-validate`.',
        'Write an in-memory integer-to-ASCII encoder returning `(ptr, len)` to the host.',
        'Test boundary inputs (`0`, `-1`, `INT32_MIN`) from JavaScript and Wasmtime.',
      ],
      stretch: 'Hand-assemble one 30-byte `.wasm` function directly from raw hex bytes without `wat2wasm`.',
    },
    {
      id: 'wasm-game-of-life-canvas',
      title: 'Zero-Copy Linear-Memory Game of Life on HTML5 Canvas',
      level: 'foundation',
      pitch:
        'Simulate a 512×512 Conway’s Game of Life grid directly inside Wasm linear memory using pure WAT or Rust. Blit the RGBA framebuffer onto an HTML5 `<canvas>` with `ImageData` sharing `memory.buffer` so frames render at 60fps with zero per-frame copies.',
      skills: ['shared linear memory', 'double buffering', 'HTML5 Canvas ImageData', 'streaming instantiation'],
      milestones: [
        'Lay out front and back cell grids plus an RGBA pixel buffer cleanly inside linear memory.',
        'Compute each generation in Wasm and wrap `memory.buffer` directly in `Uint8ClampedArray` for `putImageData`.',
        'Measure frame times in milliseconds and verify 60fps smooth interaction with pause/draw controls.',
      ],
      stretch: 'Pack 8 cells per byte (or 64 cells per `i64`) and compare step throughput.',
    },
    {
      id: 'wasm-audio-dsp-synth',
      title: 'Real-Time Browser Audio Synthesizer in Rust/C + Wasm AudioWorklet',
      level: 'core',
      pitch:
        'Compile a zero-allocation polyphonic subtractive synthesizer (oscillators, biquad low-pass filter, ADSR envelope) in Rust or C to WebAssembly. Run it inside a browser `AudioWorklet` at 48kHz to produce crisp sound with zero garbage-collection audio glitches.',
      skills: ['AudioWorklet integration', 'zero-allocation DSP', 'linear-memory ring buffers', 'binary size tuning'],
      milestones: [
        'Implement sawtooth/sine oscillators and a biquad filter producing 128-sample float32 blocks with zero heap allocations.',
        'Pass MIDI note events and filter-cutoff parameters safely across the AudioWorklet boundary.',
        'Keep the optimized `.wasm` binary under 30KB with `wasm-opt -Oz` and verify glitch-free playback.',
      ],
      stretch: 'Vectorize the multi-voice oscillator mixer with 128-bit Wasm SIMD (`f32x4`).',
    },
    {
      id: 'wasm-simd-image-studio',
      title: 'SIMD-Accelerated Browser Image Filter & Web Worker Engine',
      level: 'core',
      pitch:
        'Build an offline-first browser photo filter studio (Gaussian blur, Sobel edges, histogram equalization, color grading) compiled from Rust or C++ with `+simd128` running inside a Web Worker. Benchmark scalar JS vs scalar Wasm vs SIMD Wasm on 4K images.',
      skills: ['Wasm `v128` SIMD', 'Web Workers', 'zero-copy `ArrayBuffer` transfers', 'performance benchmarking'],
      milestones: [
        'Implement separable blur and Sobel edge kernels in Rust/C++ using explicit `v128` SIMD lanes.',
        'Run processing inside a Web Worker with transferable buffers so UI sliders stay responsive.',
        'Display live millisecond timings comparing pure JS, scalar Wasm, and SIMD Wasm side-by-side.',
      ],
      stretch: 'Enable `SharedArrayBuffer` + COOP/COEP headers to split 4K frames across 4 parallel Wasm worker threads.',
    },
    {
      id: 'wasm-binary-disassembler',
      title: 'Standalone `.wasm` Binary Inspector & Disassembler',
      level: 'core',
      pitch:
        'Build your own `wasm-objdump` clone from scratch in TypeScript, Rust, or Go to demystify compiled binaries. Decode the `.wasm` magic header, LEB128 integers, every canonical section, and core opcode bodies into readable disassembly.',
      skills: ['`.wasm` binary format', 'LEB128 decoding', 'opcode tables', 'differential testing'],
      milestones: [
        'Decode the magic header, unsigned/signed LEB128 readers, and all canonical section headers.',
        'Parse Type, Import, Function, Memory, Export, Global, Data, and Code instruction streams.',
        'Verify your disassembler cleanly decodes real modules produced by `wat2wasm`, `clang`, and `rustc`.',
      ],
      stretch: 'Add a section-size breakdown visualizer (like `twiggy`) highlighting which functions dominate binary size.',
    },
    {
      id: 'wasm-wasi-markdown-cli',
      title: 'Portable Capability-Sandboxed WASI CLI Tool',
      level: 'core',
      pitch:
        'Compile a useful file-processing CLI (such as a Markdown-to-HTML generator or CSV/JSON transformer) to `wasm32-wasip1`/`wasip2`. Run the single portable binary across Linux, macOS, and Windows under Wasmtime with strict directory sandboxing.',
      skills: ['WASI capability security', 'cross-platform distribution', 'pre-opened directories', 'Wasmtime CLI'],
      milestones: [
        'Compile the tool to WASI and execute it cleanly across Wasmtime and Wazero.',
        'Demonstrate strict capability isolation: reads outside `--dir` fail deterministically.',
        'Measure cold-start time and binary size compared to a native binary and Docker container.',
      ],
      stretch: 'Expose the same core logic as a WIT Component callable from both a CLI host and a browser page via `jco`.',
    },
    {
      id: 'wasm-sandboxed-plugin-host',
      title: 'Fuel-Metered Wasm Plugin Host Engine (Wasmtime / Wazero)',
      level: 'advanced',
      pitch:
        'Build a host service (such as an HTTP middleware router or log transformer) that hot-loads untrusted third-party `.wasm` plugins safely. Enforce strict CPU fuel budgets and RAM caps so infinite loops or memory bombs trap without harming the host.',
      skills: ['embedding Wasmtime/Wazero', 'CPU fuel metering', 'memory caps (`StoreLimits`)', 'host-function APIs'],
      milestones: [
        'Define a clean host/guest ABI (or WIT Component contract) for transforming incoming requests.',
        'Enforce per-invocation fuel caps and 4MB memory limits so infinite-loop and memory-bomb plugins trap cleanly.',
        'Write two plugins in DIFFERENT languages (e.g., Rust and C/Zig) running side-by-side in the same host.',
      ],
      stretch: 'Add pre-compiled module caching and an instance pool to push per-request overhead below 200 microseconds.',
    },
    {
      id: 'wasm-wit-polyglot-pipeline',
      title: 'Polyglot Component Model Pipeline with WIT Composition',
      level: 'advanced',
      pitch:
        'Compose a multi-language WebAssembly Component pipeline where a Rust tokenizer component, a JS/TypeScript rule component, and a WASI host snap together via WIT. Components exchange rich records and strings cleanly with zero manual pointer marshaling.',
      skills: ['Component Model', 'WIT interface design', '`wit-bindgen` / `jco`', 'component composition'],
      milestones: [
        'Author a clean `.wit` package defining shared records, results, and component worlds.',
        'Implement two components in distinct source languages and wire them with `wasm-tools compose`.',
        'Verify end-to-end execution under Wasmtime and inspect the composed WIT graph.',
      ],
      stretch: 'Run the exact same composed component both natively in Wasmtime and in the browser via `jco transpile`.',
    },
    {
      id: 'wasm-toy-lang-compiler',
      title: 'Custom Language Compiler Targeting WebAssembly',
      level: 'expert',
      pitch:
        'Design a small statically typed imperative or functional language supporting variables, functions, recursion, `if`/`while`, and arrays. Build a complete compiler emitting valid `.wasm` bytecode directly and ship a live browser REPL playground.',
      skills: ['compiler backend', 'post-order stack codegen', 'binary `.wasm` emission', 'linear-memory allocator'],
      milestones: [
        'Implement lexer, parser, and static type checker supporting `i32`/`f64`, functions, and loops.',
        'Emit valid `.wasm` binary modules directly (verified by `wasm-validate`) including structured `block`/`loop` codegen.',
        'Add a minimal bump allocator in linear memory for arrays/strings and ship a live browser runner.',
      ],
      stretch: 'Pipe your generated `.wasm` through Binaryen (`wasm-opt -O3`) and compare execution speed against C.',
    },
    {
      id: 'wasm-interpreter-from-scratch',
      title: 'Spec-Tested WebAssembly Validator & Bytecode VM from Scratch',
      level: 'expert',
      pitch:
        'Build your own WebAssembly runtime in Rust, C++, or Go implementing binary decoding, the official W3C single-pass type validator, and a precomputed-jump bytecode VM. Execute real compiled `.wasm` binaries and pass core spec tests.',
      skills: ['W3C single-pass validation', 'bytecode VM architecture', 'trap semantics', 'spec test compliance'],
      milestones: [
        'Implement the full binary decoder and W3C single-pass validator (including polymorphic stack frames).',
        'Build the execution engine with precomputed jump offsets, call frames, linear memory, and `call_indirect`.',
        'Execute real `clang`/`rustc`-compiled `.wasm` binaries and pass core arithmetic/control/memory spec tests.',
      ],
      stretch: 'Add deterministic fuel metering and lower stack ops into a fast register-based internal IR.',
    },
  ],
  books: [
    {
      title: 'WebAssembly: The Definitive Guide',
      kind: 'book',
      author: 'Brian Sletten',
      note: 'Thorough tour of WAT, linear memory, browser integration, Rust/C compilation, WASI, and security architecture.',
    },
    {
      title: 'Programming WebAssembly with Rust',
      kind: 'book',
      author: 'Kevin Hoffman',
      note: 'Hands-on guide to building fast Wasm modules, host integration, and sandboxed server-side Wasm runtimes.',
    },
    {
      title: 'WebAssembly in Action',
      kind: 'book',
      author: 'Gerard Gallant',
      note: 'Practical deep dive into C/C++ Emscripten workflows, memory sharing, Web Workers, and debugging.',
    },
  ],
  resources: [
    {
      title: 'W3C WebAssembly Core Specification',
      kind: 'docs',
      url: 'https://webassembly.github.io/spec/core/',
      free: true,
      note: 'The official formal specification of WebAssembly’s binary format, validation rules, and execution semantics.',
    },
    {
      title: 'MDN WebAssembly Documentation',
      kind: 'docs',
      url: 'https://developer.mozilla.org/en-US/docs/WebAssembly',
      free: true,
      note: 'Clear guides to WAT syntax, linear memory, streaming instantiation, and browser JS APIs.',
    },
    {
      title: 'Bytecode Alliance — The WebAssembly Component Model Book',
      kind: 'docs',
      url: 'https://component-model.bytecodealliance.org/',
      free: true,
      note: 'Official guide to WIT interfaces, WASI 0.2, `wit-bindgen`, and multi-language component composition.',
    },
    {
      title: 'Wasmtime Documentation',
      kind: 'docs',
      url: 'https://docs.wasmtime.dev/',
      free: true,
      note: 'Production-grade Cranelift-powered WebAssembly runtime for embedding, WASI, fuel metering, and profiling.',
    },
    {
      title: 'WABT — The WebAssembly Binary Toolkit',
      kind: 'tool',
      url: 'https://github.com/WebAssembly/wabt',
      free: true,
      note: 'Essential CLI tools (`wat2wasm`, `wasm2wat`, `wasm-objdump`, `wasm-validate`) for studying real Wasm binaries.',
    },
  ],
  related: ['rust', 'c', 'cpp', 'zig', 'javascript', 'typescript'],
}
