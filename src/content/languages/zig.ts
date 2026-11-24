import type { Language } from '../schema'

export const language: Language = {
  id: 'zig',
  name: 'Zig',
  family: 'systems',
  year: 2016,
  creators: 'Andrew Kelley and the Zig Software Foundation',
  paradigms: ['systems', 'imperative', 'generic (comptime)', 'data-oriented'],
  typing: 'static, strong, explicit conversions, comptime-duck-typed',
  usedFor: ['systems tools and native libraries', 'cross-compilation and C/C++ toolchains', 'embedded firmware and OS kernels', 'high-performance databases and game engines'],
  tagline: 'Control every allocation, failure path, and compile-time decision with zero hidden control flow.',
  hello: {
    lang: 'zig',
    code: 'const std = @import("std");\n\npub fn main() void {\n    std.debug.print("Hello from Zig\\n", .{});\n}',
  },
  visual: 'compile-pipeline',
  related: ['c', 'rust', 'cpp', 'nim', 'webassembly'],
  stages: [
    {
      level: 'foundation',
      title: 'Toolchain, exact integers, control flow, and slices',
      goal: 'Compile and test Zig programs, choose exact numeric widths, and manipulate arrays and slices without hidden coercions.',
      lessons: [
        {
          id: 'zig-toolchain-const-var-and-blocks',
          title: 'The zig CLI, const vs var, and labeled block expressions',
          summary:
            'The single zig binary bundles compiler, formatter (zig fmt), test runner (zig test), and build system (zig build) with zero external runtime dependencies. Bindings default to const and the compiler rejects unused locals or var declarations that are never mutated, forcing intent to stay explicit. Labeled blocks (blk: { ... break :blk val; }) turn any multi-step initialization into an expression so you rarely need uninitialized mutable variables.',
          topics: ['zig run, zig test, zig build, zig fmt', 'const vs var and unused-variable errors', 'labeled block expressions (blk: { break :blk })', 'std.debug.print vs buffered stdout', 'undefined values and Debug-mode 0xaa poisoning'],
          snippet: {
            lang: 'zig',
            code: 'const std = @import("std");\n\npub fn main() void {\n    const limit = blk: {\n        const base: u32 = 16;\n        break :blk base * 4;\n    };\n    std.debug.print("limit = {d}\\n", .{limit});\n}',
            caption: 'Labeled blocks compute complex const initializers without leaking temporary mutable state.',
          },
          practice:
            'Create a small program with zig init, format it with zig fmt --check, and rewrite a mutable accumulator initialization using a labeled block expression.',
        },
        {
          id: 'exact-widths-and-overflow-operators',
          title: 'Arbitrary-width integers, explicit casts, and overflow semantics',
          summary:
            'Zig supports arbitrary bit-width integers from u1 and u7 up to u65535 alongside usize, isize, and comptime_int for lossless compile-time literals. Implicit narrowing conversions are rejected at compile time—use @intCast, @as, and @truncate explicitly so precision loss is always visible at the call site. Standard arithmetic (+, -, *) traps on overflow in Debug and ReleaseSafe builds; whenever wrapping or saturating arithmetic is intentional, use explicit operators (+%, -%, *% for wrap and +|, -|, *| for saturation).',
          topics: ['u8..u128, arbitrary bit widths (u3, i24)', 'comptime_int and peer type resolution', '@intCast, @as, @truncate, @floatFromInt', 'trapping (+), wrapping (+%), saturating (+|)', 'std.math.add / mul checked overflow'],
          snippet: {
            lang: 'zig',
            code: 'const std = @import("std");\n\nfn mixHash(state: u32, byte: u8) u32 {\n    return (state *% 16777619) ^ @as(u32, byte);\n}\n\nfn clampSub(a: u16, b: u16) u16 {\n    return a -| b; // saturates at 0 instead of trapping\n}',
            caption: 'Wrapping (*%) and saturating (-|) operators document overflow intent right in the expression.',
          },
          practice:
            'Write a fixed-point audio sample mixer using i16 saturating arithmetic (+|, -|) and verify that plain + traps on overflow under zig test while +| clamps cleanly.',
        },
        {
          id: 'arrays-slices-and-sentinels',
          title: 'Fixed arrays, fat slices, pointers, and sentinel-terminated buffers',
          summary:
            'A fixed array [N]T embeds its length in the type, while a slice []T (or immutable []const T) is a two-word fat pointer carrying pointer plus length with runtime bounds checks in safe modes. Distinguish single-item pointers (*T), many-item pointers ([*]T, no length), and sentinel-terminated slices ([:0]const u8), which are how Zig string literals bridge cleanly to C NUL-terminated strings. Beginners often copy arrays by value accidentally when passing [1024]u8 instead of []const u8.',
          topics: ['[N]T arrays vs []const T slices', '*T, [*]T, *[N]T pointer distinctions', 'sentinel-terminated slices ([:0]const u8)', 'multi-object for loops with indices', 'std.mem.eql, splitScalar, and trim'],
          snippet: {
            lang: 'zig',
            code: 'const std = @import("std");\n\nfn countMatches(haystack: []const u8, needle: u8) usize {\n    var hits: usize = 0;\n    for (haystack) |ch| {\n        if (ch == needle) hits += 1;\n    }\n    return hits;\n}',
            caption: 'Accepting []const u8 works uniformly on string literals, stack arrays, and heap buffers.',
          },
          practice:
            'Write a zero-allocation tokenizer using std.mem.splitScalar over a [:0]const u8 string literal and compare slices safely with std.mem.eql rather than ==.',
        },
        {
          id: 'optionals-and-payload-captures',
          title: 'Optionals (?T), orelse, and payload capture control flow',
          summary:
            'Non-optional pointers and values in Zig can never be null; nullable data must be typed explicitly as ?T. Unwrap optionals safely using orelse for defaults, if (opt) |val| { ... } for conditional branches, or while (iter.next()) |item| { ... } for iterator loops—and use pointer capture |*item| when mutating elements in place. Reserve .? (force unwrap) only for proven invariants, because it triggers safety-checked unreachable behavior on null.',
          topics: ['?T optional types and null safety', 'orelse fallback and orelse return', 'if/while payload capture (|val| and |*ptr|)', 'optional pointers (?*T) zero-overhead ABI', 'why .? panics on null in safe modes'],
          snippet: {
            lang: 'zig',
            code: 'fn findFirstEven(nums: []const i32) ?i32 {\n    for (nums) |n| {\n        if (@mod(n, 2) == 0) return n;\n    }\n    return null;\n}\n\nfn evenOrZero(nums: []const i32) i32 {\n    return findFirstEven(nums) orelse 0;\n}',
            caption: 'Optional returns force callers to handle missing results with orelse or if-capture.',
          },
          practice:
            'Implement a slice iterator struct exposing next(*Self) ?[]const u8 that yields non-empty trimmed lines, consuming it with a while (it.next()) |line| loop.',
        },
        {
          id: 'structs-enums-and-tagged-unions',
          title: 'Structs, enums, tagged unions (union(enum)), and switch',
          summary:
            'Zig structs act as both data records and namespaces holding methods, constants, and nested types—with zero hidden vtables or inheritance hierarchies. Combine enums with payloads via union(enum) to build algebraic sum types, then dispatch with exhaustive switch expressions that refuse to compile if a variant is forgotten. Remember that default struct field layout is compiler-optimized for padding; never assume C layout without extern struct or bit-exact layout without packed struct.',
          topics: ['struct methods, namespaces, and default fields', 'enum integer backing types (enum(u8))', 'tagged unions (union(enum))', 'exhaustive switch with payload captures', 'packed struct bitfields vs regular struct'],
          snippet: {
            lang: 'zig',
            code: 'const Token = union(enum) {\n    number: i64,\n    ident: []const u8,\n    eof,\n\n    pub fn isLiteral(self: Token) bool {\n        return switch (self) {\n            .number, .ident => true,\n            .eof => false,\n        };\n    }\n};',
            caption: 'union(enum) pairs tagged payloads with exhaustive compile-time checked switch dispatch.',
          },
          practice:
            'Define a packed struct(u16) representing a hardware status register alongside a union(enum) command dispatcher, writing tests that verify exact @bitSizeOf and exhaustive switch handling.',
        },
        {
          id: 'inline-unit-tests-and-std-testing',
          title: 'Colocated test blocks and std.testing assertions',
          summary:
            'Tests in Zig live directly beside the functions they verify inside test "name" { ... } blocks and are compiled out completely of regular executable builds. Use std.testing.expectEqual, expectEqualStrings, expectError, and expectEqualSlices so failures print crisp diffs rather than bare boolean failures. Note that zig test only runs tests reachable from the root file unless referenced via std.testing.refAllDecls(@This()).',
          topics: ['colocated test "description" blocks', 'std.testing.expectEqual and expectEqualStrings', 'std.testing.expectError for failure paths', 'zig test --test-filter selection', 'std.testing.refAllDecls lazy analysis caveat'],
          snippet: {
            lang: 'zig',
            code: 'const std = @import("std");\n\nfn clampByte(x: i32) u8 {\n    return @intCast(std.math.clamp(x, 0, 255));\n}\n\ntest "clampByte bounds" {\n    try std.testing.expectEqual(@as(u8, 0), clampByte(-12));\n    try std.testing.expectEqual(@as(u8, 255), clampByte(900));\n}',
            caption: 'Colocated test blocks run directly via zig test with zero external test framework setup.',
          },
          practice:
            'Write a module with six colocated test blocks covering boundary integers, slice comparisons, and expected error returns, running targeted tests with zig test --test-filter.',
        },
      ],
      checkpoint:
        'Build a zero-allocation binary TLV (Type-Length-Value) decoder using slices, packed structs, union(enum), and colocated std.testing suites verifying truncated, overflowing, and malformed frames.',
    },
    {
      level: 'core',
      title: 'Error unions, defer/errdefer, explicit allocators, and standard containers',
      goal: 'Design allocation-transparent APIs with leak-checked std.testing.allocator, deterministic cleanup, and standard collections.',
      lessons: [
        {
          id: 'error-sets-try-catch-and-traces',
          title: 'Error unions (!T), try, catch, and error return traces',
          summary:
            'Zig handles recoverable failures as values via error unions (ErrorSet!T) with zero heap-allocated exception unwinding. Propagate failures up the stack with try, handle them locally with catch |err| switch (err) { ... }, and let the compiler infer or merge error sets cleanly across boundaries. In Debug and ReleaseSafe builds, Zig maintains a tiny zero-allocation Error Return Trace showing every try site an error passed through before reaching the caller.',
          topics: ['named error sets (error{Overflow, Invalid})', 'inferred error sets (!T) vs explicit API sets', 'try propagation and catch |err| handling', 'Error Return Traces on stderr', 'anyerror type erasure tradeoffs'],
          snippet: {
            lang: 'zig',
            code: 'const ParseError = error{ EmptyInput, OutOfRange };\n\nfn parsePort(s: []const u8) ParseError!u16 {\n    if (s.len == 0) return error.EmptyInput;\n    const n = std.fmt.parseInt(u16, s, 10) catch return error.OutOfRange;\n    if (n == 0) return error.OutOfRange;\n    return n;\n}\nconst std = @import("std");',
            caption: 'Explicit error sets document every failure mode callers must handle at compile time.',
          },
          practice:
            'Write a multi-stage config parser returning a merged error set, handle each error case exhaustively in a switch, and inspect the Error Return Trace when an error propagates three calls deep.',
        },
        {
          id: 'defer-and-errdefer-cleanup',
          title: 'Deterministic cleanup with defer and transactional errdefer',
          summary:
            'Without destructors or RAII, Zig keeps cleanup completely visible right beside resource acquisition using defer (which runs in LIFO order whenever the current scope exits) and errdefer (which runs ONLY if the function returns an error). Pairing every allocation or file open with an immediate defer or errdefer makes multi-step initialization atomic: if step three fails, steps one and two unwind automatically with zero leaked handles. Avoid returning from inside a defer block, which the compiler forbids.',
          topics: ['defer LIFO execution at scope exit', 'errdefer rollback on error returns', 'errdefer |err| capturing error values for logging', 'atomic multi-resource initialization pattern', 'comparing explicit defer vs implicit C++/Rust RAII'],
          snippet: {
            lang: 'zig',
            code: 'const std = @import("std");\n\nfn duplicateWithHeader(alloc: std.mem.Allocator, body: []const u8) ![]u8 {\n    const buf = try alloc.alloc(u8, body.len + 4);\n    errdefer alloc.free(buf);\n    if (body.len == 0) return error.EmptyBody;\n    @memcpy(buf[0..4], "HDR:");\n    @memcpy(buf[4..], body);\n    return buf;\n}',
            caption: 'errdefer frees buf on EmptyBody while keeping buf alive when returning normally.',
          },
          practice:
            'Write a two-buffer builder function guarded by errdefer and verify with std.testing.FailingAllocator that injecting an OOM failure on every allocation index leaks zero bytes.',
        },
        {
          id: 'allocator-interface-and-strategies',
          title: 'The std.mem.Allocator interface and choosing allocation strategies',
          summary:
            'Zig has no hidden global allocator: every allocating function accepts a std.mem.Allocator parameter, making memory ownership and OOM failure points unmistakable in function signatures. Swap strategies per workload without rewriting callers: use GeneralPurposeAllocator / DebugAllocator for leak and use-after-free detection, ArenaAllocator for bulk request-lifetime cleanup in one deinit(), FixedBufferAllocator for stack-backed zero-heap work, and std.testing.allocator in every unit test to fail automatically on leaks.',
          topics: ['std.mem.Allocator vtable interface', 'GeneralPurposeAllocator / DebugAllocator leak checks', 'ArenaAllocator bulk lifetime free', 'FixedBufferAllocator zero-heap buffers', 'std.testing.allocator and FailingAllocator OOM testing'],
          snippet: {
            lang: 'zig',
            code: 'const std = @import("std");\n\ntest "arena frees batch allocations at once" {\n    var arena = std.heap.ArenaAllocator.init(std.testing.allocator);\n    defer arena.deinit();\n    const a = arena.allocator();\n    const msg = try std.fmt.allocPrint(a, "id={d}", .{42});\n    try std.testing.expectEqualStrings("id=42", msg);\n}',
            caption: 'Backing ArenaAllocator with std.testing.allocator proves zero bytes escape the arena.',
          },
          practice:
            'Run the same JSON or log-line parser against FixedBufferAllocator (on a 4 KB stack buffer), ArenaAllocator, and std.testing.allocator, testing behavior when the fixed buffer runs out of space.',
        },
        {
          id: 'arraylist-hashmap-and-unmanaged',
          title: 'ArrayList, StringHashMap, AutoHashMap, and Unmanaged containers',
          summary:
            'Standard Zig containers come in managed variants (storing an Allocator field inside the struct) and Unmanaged variants (std.ArrayListUnmanaged, std.StringHashMapUnmanaged) that save 16 bytes per instance by accepting the allocator on mutating calls—ideal when embedding thousands of small lists inside structs. Master getOrPut() on hash maps to perform single-probe insert-or-update, and remember that StringHashMap does NOT own its key slices unless you explicitly allocate and free them.',
          topics: ['ArrayList vs ArrayListUnmanaged', 'AutoHashMap and StringHashMap', 'getOrPut single-lookup update pattern', 'key slice lifetime ownership pitfall', 'ensureTotalCapacity and toOwnedSlice'],
          snippet: {
            lang: 'zig',
            code: 'const std = @import("std");\n\ntest "word count with StringHashMap" {\n    var counts = std.StringHashMap(u32).init(std.testing.allocator);\n    defer counts.deinit();\n    for ([_][]const u8{ "zig", "c", "zig" }) |w| {\n        const gop = try counts.getOrPut(w);\n        gop.value_ptr.* = if (gop.found_existing) gop.value_ptr.* + 1 else 1;\n    }\n    try std.testing.expectEqual(@as(?u32, 2), counts.get("zig"));\n}',
            caption: 'getOrPut hashes the key once and returns a mutable pointer for atomic count updates.',
          },
          practice:
            'Build an inverted word index using StringHashMapUnmanaged with owned duped keys, freeing every key and value list in deinit() and verifying zero leaks under std.testing.allocator.',
        },
        {
          id: 'files-buffered-io-and-formatting',
          title: 'Files, buffered readers/writers, and custom format methods',
          summary:
            'Unbuffered std.fs.File reads and writes trigger a kernel syscall per call; always wrap file or stdout handles in std.io.bufferedWriter and std.io.bufferedReader (remembering to call bw.flush() before exiting!) for orders-of-magnitude higher throughput. Implement a pub fn format method on custom structs to integrate seamlessly with std.fmt formatting specifiers across files, buffers, and allocPrint.',
          topics: ['std.fs.cwd(), openFile, createFile', 'std.io.bufferedWriter and flush() pitfall', 'readUntilDelimiterOrEof / streamUntilDelimiter', 'std.fmt.bufPrint vs allocPrint', 'custom struct format() integration'],
          snippet: {
            lang: 'zig',
            code: 'const std = @import("std");\n\nconst Point = struct {\n    x: i32,\n    y: i32,\n    pub fn format(self: Point, comptime _: []const u8, _: std.fmt.FormatOptions, w: anytype) !void {\n        try w.print("({d}, {d})", .{ self.x, self.y });\n    }\n};',
            caption: 'Defining format lets Point print cleanly into any writer, buffer, or std.debug.print.',
          },
          practice:
            'Benchmark writing 200,000 formatted CSV lines directly to a File writer versus wrapping it in std.io.bufferedWriter, confirming the exact byte count after flushing.',
        },
        {
          id: 'modules-imports-and-build-zig',
          title: 'File-as-struct modules, build.zig, and build.zig.zon packages',
          summary:
            'Every .zig source file is implicitly a struct whose pub declarations form its exported API, imported cleanly with @import("module.zig"). Instead of Makefiles or YAML DSLs, Zig projects declare executables, libraries, tests, C sources, and cross-compilation targets in ordinary Zig code inside build.zig, with cryptographic package hashes pinned in build.zig.zon via zig fetch --save.',
          topics: ['file-as-struct module model and pub visibility', 'build.zig executable, library, and test steps', 'standardTargetOptions and standardOptimizeOption', 'build.zig.zon declarative dependencies and zig fetch', 'zig build test --summary all'],
          practice:
            'Structure a multi-file project with a library module, CLI executable, and unit-test step in build.zig, exposing a custom zig build run -- <args> step.',
        },
      ],
      checkpoint:
        'Build a build.zig-managed CLI log analyzer that streams files with buffered I/O, aggregates metrics in unmanaged hash maps, prints custom-formatted reports, and passes std.testing.allocator + FailingAllocator leak tests.',
    },
    {
      level: 'advanced',
      title: 'Comptime metaprogramming, reflection, data-oriented design, and concurrency',
      goal: 'Use comptime generics and @typeInfo reflection, design cache-friendly MultiArrayList layouts, and write safe multithreaded and C-interop code.',
      lessons: [
        {
          id: 'comptime-generics-and-type-functions',
          title: 'Comptime evaluation, generic data structures, and @compileError',
          summary:
            'Zig replaces C preprocessor macros and C++ templates with a single mechanism: running ordinary Zig code at compile time via comptime. Generic types like ArrayList(T) are simply normal functions taking comptime T: type and returning a type (a struct definition); comptime branches are dead-code eliminated so specialized code carries zero runtime overhead. Use @compileError to emit domain-specific diagnostics when callers instantiate a generic with an unsupported type.',
          topics: ['comptime parameters and comptime blocks', 'functions returning type (generic structs)', 'inline for / inline while unrolling', '@compileError and @compileLog diagnostics', 'zero-cost specialization vs runtime dispatch'],
          snippet: {
            lang: 'zig',
            code: 'fn RingBuffer(comptime T: type, comptime cap: usize) type {\n    if (cap == 0 or (cap & (cap - 1)) != 0) @compileError("cap must be a power of two");\n    return struct {\n        buf: [cap]T = undefined,\n        head: usize = 0,\n        tail: usize = 0,\n        pub fn mask(i: usize) usize { return i & (cap - 1); }\n    };\n}',
            caption: 'Compile-time validation rejects non-power-of-two ring sizes before code generation even starts.',
          },
          practice:
            'Implement a generic RingBuffer(T, cap) with push, pop, and full/empty states enforced by @compileError on invalid capacities, testing it with both u8 and struct payloads.',
        },
        {
          id: 'typeinfo-reflection-and-serialization',
          title: 'Compile-time reflection with @typeInfo, @field, and @hasDecl',
          summary:
            'Builtins like @typeInfo(T), @typeName(T), @hasDecl(T, "name"), and @field(val, field.name) let you inspect struct fields, union tags, and pointer types purely at compile time—enabling zero-boilerplate JSON serializers, CLI flag parsers, and ORM mappers without external code generators or runtime RTTI. Remember that reflection uses inline for over field metadata, which generates specialized code per field and can bloat binaries if applied carelessly to huge nested types.',
          topics: ['@typeInfo(T) introspection across structs/unions', 'inline for over struct_info.fields', '@field and @hasDecl / @hasField checks', 'building zero-overhead serializers and formatters', 'managing comptime instantiation and compile speed'],
          snippet: {
            lang: 'zig',
            code: 'const std = @import("std");\n\nfn dumpFields(value: anytype, w: anytype) !void {\n    const info = @typeInfo(@TypeOf(value)).@"struct";\n    inline for (info.fields) |f| {\n        try w.print("{s}={any}\\n", .{ f.name, @field(value, f.name) });\n    }\n}',
            caption: 'inline for unrolls field inspection completely at compile time with zero runtime reflection table.',
          },
          practice:
            'Write a compile-time key=value deserializer using @typeInfo and inline for that populates any flat struct of integers, booleans, and strings, reporting unknown keys as errors.',
        },
        {
          id: 'data-oriented-soa-and-multiarraylist',
          title: 'Data-oriented design: MultiArrayList (SoA) and SegmentedList',
          summary:
            'Standard Array-of-Structs (AoS) layouts waste CPU cache lines whenever hot loops read only one or two fields from a large struct. Zig ships std.MultiArrayList(T) in the standard library to transform any struct automatically into a Struct-of-Arrays (SoA) allocation with a single backing buffer and type-safe .items(.field) slices. Pair MultiArrayList with integer handle indices (instead of raw pointers that dangle on realloc) and std.SegmentedList when pointer stability is required.',
          topics: ['AoS vs SoA cache-line utilization', 'std.MultiArrayList(T) and .items(.field)', 'index handles vs dangling pointers on resize', 'std.SegmentedList pointer-stable growth', 'alignOf, @offsetOf, and false sharing'],
          snippet: {
            lang: 'zig',
            code: 'const std = @import("std");\n\nconst Body = struct { x: f32, y: f32, vx: f32, vy: f32, tag: u32 };\n\nfn stepX(bodies: *std.MultiArrayList(Body), dt: f32) void {\n    const xs = bodies.items(.x);\n    const vxs = bodies.items(.vx);\n    for (xs, vxs) |*x, vx| x.* += vx * dt;\n}',
            caption: 'MultiArrayList packs x and vx contiguously so hot physics loops never pull cold tag bytes into L1 cache.',
          },
          practice:
            'Benchmark iterating over 500,000 entities updating only two fields in std.ArrayList(Entity) versus std.MultiArrayList(Entity) compiled in ReleaseFast mode.',
        },
        {
          id: 'simd-vectors-and-bit-manipulation',
          title: 'Portable SIMD with @Vector, @splat, and @reduce',
          summary:
            'Zig builds portable SIMD directly into the language via @Vector(N, T), compiling element-wise arithmetic, @splat broadcasts, @select masks, and @reduce folds down to SSE/AVX2 on x86_64 or NEON on ARM64 without hand-written intrinsics. Always pair vector loops with a scalar tail loop for inputs whose length is not a multiple of the lane width, and query std.simd.suggestVectorLength(T) to adapt lane widths to the compilation target.',
          topics: ['@Vector(N, T) portable SIMD types', '@splat, @select, @shuffle, @reduce', 'std.simd.suggestVectorLength(T)', 'handling unaligned scalar tail elements', 'verifying vectorization in ReleaseFast'],
          snippet: {
            lang: 'zig',
            code: 'fn countByteSimd(haystack: []const u8, needle: u8) usize {\n    const Vec = @Vector(16, u8);\n    const target: Vec = @splat(needle);\n    var i: usize = 0;\n    var total: usize = 0;\n    while (i + 16 <= haystack.len) : (i += 16) {\n        const chunk: Vec = haystack[i..][0..16].*;\n        total += @popCount(@as(u16, @bitCast(chunk == target)));\n    }\n    for (haystack[i..]) |b| if (b == needle) { total += 1; };\n    return total;\n}',
            caption: 'Comparing 16 bytes per cycle with @Vector and @popCount accelerates scanners dramatically.',
          },
          practice:
            'Implement both a scalar and a @Vector(16, u8) ASCII newline counter, verify identical results on lengths 0..64 via zig test, and benchmark both on a 50 MB buffer in ReleaseFast.',
        },
        {
          id: 'threads-atomics-and-synchronization',
          title: 'OS threads, std.Thread.Pool, atomics, and Futex primitives',
          summary:
            'Zig exposes thin, predictable concurrency primitives in std.Thread: spawn OS threads explicitly, share work across a bounded std.Thread.Pool, protect critical sections with std.Thread.Mutex and Condition, and coordinate lock-free counters using std.atomic.Value(T) with explicit memory orderings (.acquire, .release, .acq_rel, .monotonic). Because Zig has no borrow checker enforcing Send/Sync, you must document ownership handoffs clearly and test concurrent code under heavy contention.',
          topics: ['std.Thread.spawn and join', 'std.Thread.Pool work queues', 'std.Thread.Mutex, RwLock, Condition, WaitGroup', 'std.atomic.Value(T) memory orderings', 'preventing data races and false sharing'],
          snippet: {
            lang: 'zig',
            code: 'const std = @import("std");\n\nconst Counter = struct {\n    n: std.atomic.Value(u64) = std.atomic.Value(u64).init(0),\n    pub fn inc(self: *Counter) u64 {\n        return self.n.fetchAdd(1, .monotonic);\n    }\n};',
            caption: 'std.atomic.Value makes memory ordering explicit on every atomic read-modify-write operation.',
          },
          practice:
            'Build a parallel directory SHA-256 hasher using std.Thread.Pool and a mutex-guarded result list, checking that thread counts 1, 2, 4, and 8 yield bit-identical sorted digests.',
        },
        {
          id: 'c-interop-cimport-and-zig-cc',
          title: 'Seamless C interop: @cImport, extern structs, and zig cc',
          summary:
            'Zig integrates with the C ecosystem more tightly than almost any other language: @cImport(@cInclude("sqlite3.h")) translates C headers directly into Zig declarations without a separate bindgen step, and zig cc / zig c++ acts as a drop-in cross-compiling Clang toolchain bundling libc headers for Linux, macOS, and Windows. When crossing the C ABI, always use extern struct, explicit C integer types (c_int, c_long), and sentinel-terminated [:0]const u8 strings.',
          topics: ['@cImport and @cInclude header translation', 'extern struct and export fn C ABI', 'c_int, usize, and [:0]const u8 marshaling', 'linking C libraries in build.zig (addCSourceFile)', 'zig cc as a cross-compiling C toolchain'],
          snippet: {
            lang: 'zig',
            code: 'pub const Vec2 = extern struct {\n    x: f64,\n    y: f64,\n};\n\nexport fn vec2_dot(a: Vec2, b: Vec2) f64 {\n    return a.x * b.x + a.y * b.y;\n}',
            caption: 'extern struct and export fn emit a standard C ABI library callable directly from C, Python, or Rust.',
          },
          practice:
            'Compile a static library in Zig exporting two C functions over an extern struct, then compile and run a C test harness against it using zig cc in a single build.zig.',
        },
      ],
      checkpoint:
        'Build a SIMD-accelerated, multi-threaded CSV/log scanner using MultiArrayList, comptime struct deserialization via @typeInfo, and an exported C ABI wrapper tested from a C caller.',
    },
    {
      level: 'expert',
      title: 'Release modes, cross-compilation, custom allocators, profiling, and compiler internals',
      goal: 'Author custom allocators, ship cross-compiled native/Wasm binaries, profile low-level hotspots, and understand Zig\'s compiler and safety model.',
      lessons: [
        {
          id: 'build-modes-and-safety-semantics',
          title: 'Optimization modes (Debug, ReleaseSafe, ReleaseFast, ReleaseSmall) and UB',
          summary:
            'Zig defines four distinct build modes with crisp safety contracts: Debug (fast builds, full safety checks), ReleaseSafe (optimized code retaining integer overflow, bounds, null, and union-tag checks), ReleaseFast (maximum speed, safety checks become unchecked illegal behavior), and ReleaseSmall (minimizes binary size for embedded and Wasm). Use @setRuntimeSafety(false) only on narrowly audited hot inner loops—and never assume ReleaseFast behaves like Debug on signed overflow or out-of-bounds slices.',
          topics: ['Debug vs ReleaseSafe vs ReleaseFast vs ReleaseSmall', 'safety-checked illegal behavior semantics', 'local @setRuntimeSafety(false) auditing', 'unreachable optimization hints and risks', 'choosing ReleaseSafe as the default for networked services'],
          practice:
            'Compile a benchmark suite in all four optimization modes, measure binary size and throughput, and verify that an intentional out-of-bounds index traps cleanly in ReleaseSafe.',
        },
        {
          id: 'writing-custom-allocators',
          title: 'Implementing a custom std.mem.Allocator (bump, pool, slab)',
          summary:
            'Because std.mem.Allocator is a tiny vtable of four function pointers (alloc, resize, remap, free), writing a specialized allocator tailored to your domain takes fewer than 100 lines of Zig. Implement scratch bump allocators, fixed-size object pools, or tracking/logging wrapper allocators that record peak bytes and allocation histograms without touching any application code. Respect alignment parameters (std.mem.Alignment) strictly, because returning under-aligned pointers causes hardware faults or UB.',
          topics: ['std.mem.Allocator.VTable (alloc, resize, remap, free)', 'alignment handling (log2 alignment / std.mem.Alignment)', 'wrapping an upstream allocator for telemetry', 'fixed-size free-list pool allocators', 'fuzz-testing custom allocators with std.testing'],
          snippet: {
            lang: 'zig',
            code: 'const std = @import("std");\n\nconst CountingAllocator = struct {\n    child: std.mem.Allocator,\n    bytes_allocated: usize = 0,\n\n    pub fn allocator(self: *CountingAllocator) std.mem.Allocator {\n        return .{ .ptr = self, .vtable = &vtable };\n    }\n    // Implement alloc/resize/remap/free forwarding to self.child\n    const vtable: std.mem.Allocator.VTable = undefined;\n};',
            caption: 'Wrapping std.mem.Allocator lets you instrument allocation counts across any library cleanly.',
          },
          practice:
            'Implement a complete CountingAllocator wrapper implementing alloc, resize, remap, and free, attach it to a hash-map workload, and report total allocations and peak live bytes.',
        },
        {
          id: 'cross-compilation-targets-and-freestanding',
          title: 'Cross-compilation, musl static binaries, Wasm, and freestanding targets',
          summary:
            'Zig cross-compiles out of the box for Linux (glibc with specific version floors like x86_64-linux-gnu.2.28 or static x86_64-linux-musl), macOS, Windows, ARM64, and wasm32-freestanding using -Dtarget=... with zero Docker containers or sysroots required. On freestanding embedded or Wasm targets, disable the OS layer completely, define a custom panic handler, and export memory-mapped or Wasm functions directly with linker scripts via setLinkerScript in build.zig.',
          topics: ['target triples (arch-os-abi.version)', 'static x86_64-linux-musl single-file binaries', 'wasm32-freestanding and wasm32-wasi builds', 'freestanding OS/embedded panic handlers', 'linker scripts and volatile MMIO pointers (*volatile u32)'],
          practice:
            'Configure build.zig to build both a static x86_64-linux-musl executable and a wasm32-freestanding module from the same core library, verifying the Wasm exports with wasm-objdump or a JS host.',
        },
        {
          id: 'profiling-assembly-and-sanitizers',
          title: 'Profiling with perf/Tracy, inspecting assembly, and fuzz testing',
          summary:
            'Because Zig emits standard DWARF debug info and frame pointers, Linux perf, flamegraph, Valgrind/Cachegrind, and Tracy profile Zig executables natively. Pass -femit-asm to inspect generated assembly for SIMD vectorization, bounds-check hoisting, and unexpected spills, and exercise parsers with Zig\'s built-in fuzz testing (std.testing.fuzz) or libFuzzer to uncover crashes and safety panics across millions of mutated inputs.',
          topics: ['perf record / flamegraph on ReleaseSafe binaries', 'inspecting -femit-asm and objdump disassembly', 'Cachegrind / perf stat L1/LLC cache misses', 'std.testing.fuzz coverage-guided fuzzing', 'avoiding Debug-only performance assumptions'],
          practice:
            'Profile a parser or compression hot loop with perf stat and -femit-asm, identify a missed vectorization or redundant bounds check, optimize it, and measure cycles-per-byte before and after.',
        },
        {
          id: 'linux-syscalls-io-uring-and-posix',
          title: 'Low-level OS programming: std.posix, mmap, and io_uring',
          summary:
            'When stdlib abstractions are too coarse, std.posix and std.os.linux expose direct zero-overhead wrappers over POSIX and Linux kernel syscalls—including mmap for zero-copy file access, epoll/kqueue event loops, and std.os.linux.IoUring for asynchronous batched kernel I/O without thread-per-connection overhead. Always handle EINTR retries and partial read/write byte counts explicitly when programming directly against kernel syscalls.',
          topics: ['std.posix wrappers and error mapping', 'mmap zero-copy file mapping', 'std.os.linux.IoUring submission/completion rings', 'handling partial reads, writes, and EINTR', 'non-blocking TCP sockets and backpressure'],
          practice:
            'Write a zero-copy file search tool using std.posix.mmap with defer std.posix.munmap, comparing latency and page-fault counts against buffered read() on a 200 MB file.',
        },
        {
          id: 'zig-compiler-architecture-and-self-hosted',
          title: 'Zig compiler internals: AST, ZIR, AIR, LLVM, and self-hosted backends',
          summary:
            'The self-hosted Zig compiler lowers source through tokenization -> compact MultiArrayList AST -> untyped ZIR (Zig Intermediate Representation) -> semantically analyzed & comptime-evaluated AIR (Analyzed IR) -> either LLVM or fast native self-hosted backends (x86_64, Wasm, C). Understanding lazy semantic analysis explains why unused declarations or uninstantiated generic branches are not type-checked until referenced—a huge compile-time win that also makes writing thorough test coverage essential.',
          topics: ['compiler pipeline (AST -> ZIR -> AIR -> backend)', 'lazy semantic analysis implications for tests', 'LLVM backend vs fast self-hosted x86_64/C backends', 'incremental compilation and zig-cache', 'contributing and reading stdlib source directly'],
          practice:
            'Read the implementation of std.ArrayList and std.heap.ArenaAllocator directly in your local Zig installation lib/std/ folder and trace how Zig implements generic container methods.',
        },
      ],
      checkpoint:
        'Ship a cross-compiled, fuzz-tested systems tool or storage library featuring a custom std.mem.Allocator, perf/assembly audit report, zero leaks under FailingAllocator, and both native and C-ABI/Wasm build targets.',
    },
  ],
  projects: [
    {
      id: 'bitfield-packet-inspector',
      title: 'Packed-struct binary header and bit-field inspector',
      level: 'foundation',
      pitch:
        'Decode Ethernet, IPv4, or custom telemetry headers directly into packed structs and tagged unions without bit-mask spaghetti. Verify exact byte offsets, endian conversions with std.mem.bigToNative, and malformed truncation errors.',
      skills: ['packed struct bitfields', 'slices and endianness', 'std.testing assertions'],
      milestones: [
        'Model fixed-width protocol headers with packed struct and compile-time @sizeOf assertions',
        'Convert network big-endian fields cleanly and reject truncated input buffers',
        'Format decoded flags and payloads with custom format() methods and colocated unit tests',
      ],
    },
    {
      id: 'fixed-grid-cellular-automaton',
      title: 'Zero-allocation terminal cellular automaton simulator',
      level: 'foundation',
      pitch:
        'Simulate Conway\'s Game of Life or Brian\'s Brain inside double-buffered fixed stack arrays with wrapping neighbor indices and ANSI terminal rendering. Practice exact integer widths, wrapping operators, and zero heap allocations.',
      skills: ['fixed arrays and slices', 'wrapping arithmetic', 'labeled blocks and loops'],
      milestones: [
        'Represent current and next generations in two fixed arrays swapped cleanly each tick',
        'Implement toroidal neighbor counting without signed underflow traps',
        'Verify classic oscillators and gliders over 100 steps using colocated test blocks',
      ],
    },
    {
      id: 'tlv-stream-cursor',
      title: 'Zero-copy TLV binary stream cursor and validator',
      level: 'core',
      pitch:
        'Build a streaming cursor over []const u8 buffers that decodes nested Type-Length-Value records into union(enum) values without allocating a single byte on the heap. Return descriptive error sets on truncated frames, invalid tags, or length overflows.',
      skills: ['slices and cursors', 'error unions and try', 'union(enum) decoding'],
      milestones: [
        'Parse length-prefixed frames checking bounds via std.math.add to prevent integer overflow',
        'Expose an iterator next() !?Record API returning borrowed slices into the input buffer',
        'Test empty, boundary-length, and adversarial corrupted streams with expectError',
      ],
    },
    {
      id: 'arena-string-interner',
      title: 'Leak-checked string interner with custom allocator tests',
      level: 'core',
      pitch:
        'Implement a symbol table that deduplicates repeated strings into compact u32 handle IDs backed by a single contiguous byte buffer and StringHashMapUnmanaged. Prove total OOM safety using std.testing.FailingAllocator across every allocation point.',
      skills: ['std.mem.Allocator', 'StringHashMapUnmanaged', 'errdefer and FailingAllocator'],
      milestones: [
        'Intern strings into contiguous storage returning stable u32 IDs even as buffers grow',
        'Guard multi-buffer growth with errdefer so partial OOM leaves the table consistent',
        'Pass std.testing.checkAllAllocationFailures verifying zero memory leaks on any OOM',
      ],
    },
    {
      id: 'buffered-log-aggregator',
      title: 'High-throughput buffered log aggregator CLI',
      level: 'core',
      pitch:
        'Stream multi-hundred-megabyte access logs through std.io.bufferedReader and aggregate status codes, endpoints, and p95 latency histograms using unmanaged maps and ArenaAllocator. Manage library, executable, and test steps cleanly in build.zig.',
      skills: ['buffered I/O', 'ArenaAllocator', 'build.zig project structure'],
      milestones: [
        'Parse log lines via zero-copy slices and record per-route latency buckets',
        'Flush formatted summary tables via bufferedWriter and custom format() methods',
        'Benchmark buffered vs unbuffered throughput and verify zero leaks under testing.allocator',
      ],
    },
    {
      id: 'comptime-cli-parser',
      title: 'Comptime-reflected CLI argument parser (@typeInfo)',
      level: 'advanced',
      pitch:
        'Create a generic parseArgs(comptime Config: type, argv) library that inspects any user-defined struct via @typeInfo and inline for to parse --flags, short options, defaults, and enums. Auto-generate aligned --help usage text with zero runtime reflection overhead.',
      skills: ['comptime and @typeInfo', 'inline for reflection', '@compileError diagnostics'],
      milestones: [
        'Derive flag names, types, and default values directly from target struct metadata',
        'Support booleans, integers, optional fields, and enums with helpful error messages',
        'Reject unsupported field types at compile time using @compileError',
      ],
    },
    {
      id: 'simd-multiarray-particle-sim',
      title: 'SIMD + MultiArrayList 2D physics particle engine',
      level: 'advanced',
      pitch:
        'Simulate 200,000 colliding particles using std.MultiArrayList SoA storage, @Vector SIMD integration loops, and a std.Thread.Pool spatial-grid broadphase. Benchmark AoS scalar code against SoA SIMD in ReleaseFast mode.',
      skills: ['std.MultiArrayList (SoA)', '@Vector portable SIMD', 'std.Thread.Pool parallelism'],
      milestones: [
        'Store particle positions, velocities, and masses in a MultiArrayList for cache locality',
        'Vectorize position/velocity integration with @Vector and a clean scalar remainder loop',
        'Compare frames-per-second and perf cache-miss rates between AoS scalar and SoA SIMD',
      ],
      stretch: 'Export the simulation step function over extern "C" and render it in SDL2 or Raylib via @cImport.',
    },
    {
      id: 'c-abi-compression-lib',
      title: 'Cross-compiled LZ77/Snappy-style library with C ABI and zig cc harness',
      level: 'advanced',
      pitch:
        'Write a fast block compressor and decompressor in Zig and expose a clean C header using export fn and extern struct. Compile both the Zig library and a C consumer harness across multiple targets in a single build.zig.',
      skills: ['C ABI (export/extern)', 'zig cc integration', 'cross-compilation targets'],
      milestones: [
        'Implement safe bounds-checked compression and decompression with caller-supplied buffers',
        'Expose a minimal C header returning explicit status codes and written lengths',
        'Cross-compile static libraries for x86_64-linux-musl and aarch64-linux-musl from build.zig',
      ],
    },
    {
      id: 'custom-slab-allocator-engine',
      title: 'Custom tracking slab allocator and fuzz-tested B-tree map',
      level: 'expert',
      pitch:
        'Implement a custom std.mem.Allocator combining size-classed slab free lists with allocation telemetry, then power an in-memory B-tree map on top of it. Stress-test both under std.testing.fuzz and FailingAllocator to prove alignment and zero-leak invariants.',
      skills: ['custom std.mem.Allocator', 'alignment and memory layout', 'fuzz testing'],
      milestones: [
        'Implement VTable alloc, resize, remap, and free respecting arbitrary alignments',
        'Build a cache-friendly B-tree parameterized by node fanout at comptime',
        'Run fuzz sequences of random insert/delete/lookup ops and publish latency vs GeneralPurposeAllocator',
      ],
    },
    {
      id: 'iouring-http-file-server',
      title: 'High-concurrency static HTTP/1.1 server with mmap and io_uring',
      level: 'expert',
      pitch:
        'Build a Linux event-driven HTTP/1.1 server using std.os.linux.IoUring (or epoll), zero-copy slice request parsing, and bounded arena-per-connection memory budgets. Profile p99 latency under wrk/hey load tests and audit ReleaseSafe assembly.',
      skills: ['std.os.linux.IoUring / std.posix', 'bounded per-connection arenas', 'perf profiling and ReleaseSafe'],
      milestones: [
        'Parse HTTP/1.1 request lines and headers in-place with strict max-header limits',
        'Drive concurrent socket accept/read/write completions through a single io_uring loop',
        'Measure throughput, p99 latency, and zero memory growth under 10,000 keep-alive requests',
      ],
    },
  ],
  books: [
    {
      title: 'Introduction to Zig: A Project-Based Book',
      author: 'Pedro Duarte Faria',
      kind: 'book',
      free: true,
      url: 'https://pedropark99.github.io/zig-book/',
      note: 'Practical, continually updated guide covering allocators, build.zig, comptime, and real systems projects.',
    },
    {
      title: 'Zig Guide',
      author: 'Sobeston and contributors',
      kind: 'book',
      free: true,
      url: 'https://zig.guide/',
      note: 'Concise, idiomatic tour from syntax and optionals through allocators, comptime, and C interop.',
    },
    {
      title: 'Learning Zig',
      author: 'Karl Seguin',
      kind: 'book',
      free: true,
      url: 'https://www.openmymind.net/learning_zig/',
      note: 'Clear, pragmatic introduction focusing on allocators, pointers, generics, and idiomatic Zig patterns.',
    },
    {
      title: 'Data-Oriented Design',
      author: 'Richard Fabian',
      kind: 'book',
      free: true,
      note: 'Language-agnostic classic that directly informs Zig\'s MultiArrayList, allocator, and cache-locality philosophy.',
    },
  ],
  resources: [
    {
      title: 'Zig Official Documentation',
      kind: 'docs',
      url: 'https://ziglang.org/documentation/master/',
      free: true,
      note: 'Official language reference and standard library documentation for current and tagged releases.',
    },
    {
      title: 'Ziglings',
      kind: 'practice',
      url: 'https://codeberg.org/ziglings/exercises',
      free: true,
      note: '100+ tiny broken programs to fix in sequence—the fastest way to build muscle memory with Zig syntax and comptime.',
    },
    {
      title: 'Zig Build System Guide',
      kind: 'docs',
      url: 'https://ziglang.org/learn/build-system/',
      free: true,
      note: 'Official guide to build.zig graphs, cross-compilation, C/C++ integration, and generated code steps.',
    },
    {
      title: 'Zig Standard Library Source',
      kind: 'tool',
      url: 'https://github.com/ziglang/zig/tree/master/lib/std',
      free: true,
      note: 'Reading std directly is idiomatic Zig practice for learning allocator patterns, SIMD, and comptime reflection.',
    },
    {
      title: 'Exercism Zig Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/zig',
      free: true,
      note: 'Algorithmic and systems exercises with automated zig test suites and community feedback.',
    },
  ],
}
