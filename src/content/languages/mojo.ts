import type { Language } from '../schema'

export const language: Language = {
  id: 'mojo',
  name: 'Mojo',
  family: 'systems',
  year: 2023,
  creators: 'Chris Lattner, Tim Davis, and Modular',
  paradigms: ['systems', 'imperative', 'generic', 'metaprogramming', 'data-parallel'],
  typing: 'static, strong, parametric (with optional dynamic Python interop)',
  usedFor: ['AI & ML kernels', 'SIMD & GPU compute', 'high-performance Python extensions', 'systems programming'],
  tagline: 'Combine familiar Python-like syntax with MLIR compilation, explicit value ownership, and first-class SIMD and GPU kernels.',
  hello: {
    lang: 'mojo',
    code: `fn main():
    print("Hello from Mojo!")`,
    caption: 'Minimal Mojo entry point',
  },
  visual: 'compile-pipeline',
  stages: [
    {
      level: 'foundation',
      title: 'Pythonic syntax on a compiled MLIR foundation',
      goal: 'Write type-checked Mojo programs with variables, structs, and functions, and understand how Mojo differs from CPython.',
      checkpoint:
        'Build a compiled Mojo CLI benchmark that parses numeric inputs, runs a tight arithmetic loop on typed structs, and compares execution time against an equivalent CPython script.',
      lessons: [
        {
          id: 'why-mojo-and-toolchain',
          title: 'Why Mojo exists and the Modular toolchain',
          summary:
            'AI and numerical software suffer from the "two-language problem": researchers prototype in Python, then rewrite hot kernels in C++ or CUDA for speed. Mojo tackles this by pairing Python-family indentation syntax with an ahead-of-time MLIR/LLVM compiler that generates native CPU and accelerator code without a Global Interpreter Lock. Because Mojo is young and still evolving rapidly toward stability, always verify exact syntax and standard-library module names against the official Modular documentation for your installed SDK version.',
          topics: [
            'The two-language problem in Python + C++/CUDA AI stacks',
            'MLIR and LLVM compilation model vs CPython bytecode interpretation',
            'Running and compiling Mojo files (`mojo run`, `mojo build`, `pixi` / `magic` environments)',
            'Tracking pre-1.0 language changes via the official Modular changelog and docs',
            'When Mojo fits (compute kernels, custom ops) vs staying in pure Python or C++/Rust',
          ],
          snippet: {
            lang: 'bash',
            code: `# Run directly or compile to a native standalone executable
mojo --version
mojo run hello.mojo
mojo build hello.mojo -o hello && ./hello`,
            caption: 'Running and compiling Mojo programs with the Modular CLI',
          },
          practice:
            'Install the current Modular Mojo toolchain via the official docs, compile a simple Mandelbrot or prime-counting loop with `mojo build`, and compare its wall-clock time to CPython 3.',
        },
        {
          id: 'fn-def-and-type-annotations',
          title: 'Strict functions, variables, and scalar types',
          summary:
            'Mojo provides strongly typed, compiled functions (historically distinguished as strict `fn` alongside Python-style `def`) where explicit type annotations unlock unboxed machine-register execution. Integer and floating-point values like `Int`, `Int32`, `Float64`, and `Bool` map straight to hardware registers rather than heap-allocated Python objects. Omitting explicit numeric widths when interfacing with fixed-precision algorithms or assuming arbitrary-precision Python `int` semantics causes subtle overflow bugs—Mojo’s `Int` is fixed machine-word size.',
          topics: [
            'Mutable bindings (`var`) and compile-time constants (`alias` / `comptime`)',
            'Machine-sized `Int` / `UInt` vs fixed-width `Scalar[DType]` (`Int32`, `Float32`, `Float64`)',
            'Explicitly typed functions, `raises` error propagation, and return types',
            'Why fixed-width integers wrap or overflow unlike Python’s arbitrary-precision int',
            'Control flow: `if/elif/else`, `for ... in range(...)`, `while`, and `try/except`',
          ],
          snippet: {
            lang: 'mojo',
            code: `fn sum_squares(n: Int) -> Int:
    var total: Int = 0
    for i in range(1, n + 1):
        total += i * i
    return total

fn main():
    print(sum_squares(1000))`,
            caption: 'Compiled, unboxed integer loop in Mojo',
          },
          practice:
            'Write a Mojo function that computes integer Fibonacci numbers and prime counts up to 1,000,000, then check at what index `Int` overflows versus `Float64` precision loss.',
        },
        {
          id: 'structs-and-value-semantics',
          title: 'Structs, methods, and value semantics',
          summary:
            'Unlike Python classes—which store attributes in dynamic hash dictionaries on the heap—Mojo `struct` types have a fixed, static memory layout known at compile time, allowing values to live directly on the stack or in registers. Structs declare fields explicitly with `var`, define constructors (`__init__`), and opt into value lifecycle behaviors like copying or moving through traits (such as `Copyable` and `Movable`). Treating a `struct` as if it had Python’s dynamic attribute monkey-patching fails immediately at compile time.',
          topics: [
            'Static field layout in `struct` vs dynamic `__dict__` in Python classes',
            'Constructors (`__init__`), destructors (`__del__`), and `@fieldwise_init`',
            'Value semantics: copying vs moving instead of shared reference aliasing',
            'Methods taking immutable read-only `self` vs mutable `mut self`',
            'Standard value containers (`List`, `Dict`, `String`, `InlineArray`)',
          ],
          snippet: {
            lang: 'mojo',
            code: `struct Vec2(Copyable, Movable):
    var x: Float64
    var y: Float64

    fn __init__(out self, x: Float64, y: Float64):
        self.x = x
        self.y = y

    fn norm_sq(self) -> Float64:
        return self.x * self.x + self.y * self.y`,
            caption: 'Stack-allocated value struct with explicit initializer and method',
          },
          practice:
            'Implement a `Vec3` struct with dot product, cross product, and in-place normalization methods, verifying that mutating a copy leaves the original vector untouched.',
        },
        {
          id: 'traits-and-generic-functions',
          title: 'Traits and zero-cost generics',
          summary:
            'Mojo achieves generic code reuse through `trait` definitions—similar to Rust traits or Swift protocols—that specify the methods a type must implement without forcing runtime vtable dispatch. When you parameterize a function over a trait bound (`fn show[T: Writable](x: T)`), the compiler monomorphizes a specialized native version for each concrete type at compile time. Using traits instead of dynamic object boxing keeps hot loops completely inlined and register-friendly.',
          topics: [
            'Declaring `trait` method signatures and conforming structs',
            'Compile-time generic type parameters in square brackets `[T: SomeTrait]`',
            'Built-in standard traits (`Copyable`, `Movable`, `Writable`, `Stringable`, `Comparable`)',
            'Static dispatch (monomorphization) vs dynamic polymorphism trade-offs',
            'Combining multiple trait bounds cleanly on generic algorithms',
          ],
          snippet: {
            lang: 'mojo',
            code: `trait Measurable:
    fn size_bytes(self) -> Int: ...

fn print_size[T: Measurable](item: T):
    print(item.size_bytes())`,
            caption: 'Compile-time monomorphized trait bound in Mojo',
          },
          practice:
            'Define a `Measurable` trait requiring a `size_bytes(self) -> Int` method, implement it on two distinct structs, and write a generic function `total_bytes[T: Measurable](items: List[T])` that sums them.',
        },
        {
          id: 'error-handling-and-optionals',
          title: 'Error handling with raises and Optional values',
          summary:
            'System-level code cannot afford hidden exception overhead on every arithmetic call, so Mojo functions cannot throw errors unless explicitly marked `raises`. Inside a `raises` function you raise an `Error("message")` and callers handle it with `try/except`, while expected absence of a value is modeled explicitly with `Optional[T]` rather than untyped `None` pointers. Always keep `raises` out of tight inner compute loops and validate dimensions or indices once at the API boundary.',
          topics: [
            'Explicit `raises` annotation on functions that may fail',
            'Throwing and catching `Error` with `try` / `except`',
            'Representing absent values safely with `Optional[T]`',
            'Validating buffer shapes at kernel entry instead of inside inner loops',
            'Zero-cost happy paths when functions do not declare `raises`',
          ],
          snippet: {
            lang: 'mojo',
            code: `fn checked_div(a: Int, b: Int) raises -> Int:
    if b == 0:
        raise Error("division by zero")
    return a // b`,
            caption: 'Explicitly annotated raising function checked at compile time',
          },
          practice:
            'Write a safe `parse_positive_int` function returning `Optional[Int]` and a matrix-multiply wrapper marked `raises` that rejects incompatible shapes before calling a non-raising inner kernel.',
        },
        {
          id: 'python-interoperability',
          title: 'Calling the Python ecosystem from Mojo',
          summary:
            'Mojo does not ask you to rewrite Matplotlib, NumPy, or data-loading glue from scratch: its `python` module embeds CPython directly so you can import existing Python packages and convert data back and forth. The key architectural discipline is keeping the Python boundary coarse-grained—cross into CPython once to load data or plot results, and keep all element-by-element math inside pure typed Mojo code. Calling a `PythonObject` inside a million-iteration loop brings back full CPython overhead and destroys your speedup.',
          topics: [
            'Importing Python libraries via `from python import Python, PythonObject`',
            'Converting between `PythonObject` and native Mojo values / NumPy buffers',
            'Keeping CPython FFI crossings outside tight compute loops',
            'Structuring hybrid projects: Python orchestration + Mojo compute kernels',
            'Verifying Mojo numerical outputs against NumPy reference arrays',
          ],
          snippet: {
            lang: 'mojo',
            code: `from python import Python

fn main() raises:
    var np = Python.import_module("numpy")
    var arr = np.linspace(0.0, 1.0, 5)
    print(arr)`,
            caption: 'Importing and calling NumPy directly from Mojo via CPython interop',
          },
          practice:
            'Write a Mojo program that generates a 1D signal in pure Mojo, passes the result to NumPy via `Python.import_module("numpy")`, and verifies that your Mojo mean and variance match `np.mean` and `np.var`.',
        },
      ],
    },
    {
      level: 'core',
      title: 'Ownership, memory management, and SIMD vectorization',
      goal: 'Control value lifetimes without a garbage collector, manage contiguous buffers safely, and accelerate math with explicit SIMD vectors.',
      checkpoint:
        'Implement a contiguous 2D matrix struct backed by explicit heap memory with safe destruction and write a SIMD-vectorized dot product and matrix-vector multiply benchmarked against scalar code.',
      lessons: [
        {
          id: 'argument-conventions-and-ownership',
          title: 'Argument conventions: read, mut, var, and ownership transfer',
          summary:
            'Mojo avoids garbage-collection pauses by tracking who owns every value and when its destructor (`__del__`) runs deterministically—often freeing a value immediately after its last use (as-soon-as-possible destruction). Function parameters default to immutable borrowing (`read`, earlier spelled `borrowed`), accept in-place mutation via `mut` (earlier `inout`), or take ownership via `var` (earlier `owned`) combined with the transfer operator `^`. Misunderstanding ownership leads to unintended deep copies of large buffers; check your Mojo version’s docs for the current keyword spelling.',
          topics: [
            'Default immutable borrow (`read`) vs mutable borrow (`mut`) vs owned transfer (`var` / `^`)',
            'As-Soon-As-Possible (ASAP) deterministic destruction and `__del__`',
            'Avoiding accidental deep copies on large `List` or tensor structs',
            'Constructors (`out self`) and move initialization (`__moveinit__`)',
            'Comparing Mojo’s value ownership model to Rust and C++ move semantics',
          ],
          snippet: {
            lang: 'mojo',
            code: `fn scale_in_place(mut data: List[Float64], factor: Float64):
    for i in range(len(data)):
        data[i] *= factor

fn consume_buffer(var buf: List[Int]) -> Int:
    return len(buf) # buf is destroyed deterministically when function exits`,
            caption: 'Explicit mutable borrowing (`mut`) and owned transfer (`var`)',
          },
          practice:
            'Create a small `Tracked` struct that prints inside `__init__`, `__copyinit__`, `__moveinit__`, and `__del__`, then pass it by `read`, `mut`, and `var` with `^` to observe exact lifecycle calls.',
        },
        {
          id: 'pointers-spans-and-buffers',
          title: 'Contiguous memory, UnsafePointer, and Span views',
          summary:
            'High-performance numerical computing lives on contiguous, cache-aligned memory buffers rather than scattered pointer graphs. Mojo provides `UnsafePointer[T]` for manual allocation, alignment, and low-level buffer indexing, alongside safe non-owning `Span[T]` slices that borrow contiguous data without copying. Every manual `alloc` must be paired cleanly with element initialization, destruction, and `free()` inside a struct’s `__del__` (RAII) so leaks and use-after-free bugs cannot escape the abstraction.',
          topics: [
            'Allocating and freeing raw typed memory with `UnsafePointer`',
            'Safe non-owning contiguous views with `Span[T]`',
            'RAII buffer ownership inside custom structs (`__init__`, `__del__`)',
            'Row-major vs column-major 2D indexing and stride calculations',
            'Cache-line alignment (64 bytes) for SIMD load/store throughput',
          ],
          snippet: {
            lang: 'mojo',
            code: `from memory import UnsafePointer

struct BufferF32:
    var ptr: UnsafePointer[Float32]
    var n: Int
    fn __init__(out self, n: Int):
        self.ptr = UnsafePointer[Float32].alloc(n)
        self.n = n
    fn __del__(deinit self):
        self.ptr.free()`,
            caption: 'RAII contiguous buffer managing UnsafePointer lifetime deterministically',
          },
          practice:
            'Build a safe RAII `MatrixF32` struct owning a flat contiguous buffer with `(row, col)` indexing, `Span` row slicing, and clean deallocation in `__del__`.',
        },
        {
          id: 'simd-vectors-and-dtype',
          title: 'First-class SIMD vectors and DType',
          summary:
            'While C and C++ rely on compiler auto-vectorization heuristics or vendor-specific intrinsics (`_mm256_fmadd_ps`), Mojo makes `SIMD[DType, width]` a core language type built directly on MLIR vector primitives. A `SIMD[DType.float32, 8]` holds 8 floats in a single AVX/NEON register and supports element-wise arithmetic, fused multiply-add (`fma`), horizontal reductions (`reduce_add`), and masking portably across x86-64 and ARM64. Remember that `width` must be a power of two, and always handle tail elements when array length is not divisible by `simdwidthof`.',
          topics: [
            '`SIMD[DType, width]` types and `DType` (`float32`, `float64`, `int32`, `bfloat16`)',
            'Querying hardware register width via `simdwidthof[DType]()`',
            'Contiguous `load[width=W]` and `store` with scalar tail loops',
            'Horizontal reductions (`reduce_add`, `reduce_max`), `fma`, and `select` masking',
            'Avoiding branch mispredictions inside vector loops with branchless `select`',
          ],
          snippet: {
            lang: 'mojo',
            code: `from sys.info import simdwidthof

fn dot_simd(a: UnsafePointer[Float32], b: UnsafePointer[Float32], n: Int) -> Float32:
    alias W = simdwidthof[DType.float32]()
    var acc = SIMD[DType.float32, W](0)
    var i = 0
    while i + W <= n:
        acc += a.load[width=W](i) * b.load[width=W](i)
        i += W
    var total = acc.reduce_add()
    while i < n:
        total += a[i] * b[i]
        i += 1
    return total`,
            caption: 'Portable SIMD dot product with automatic hardware width and tail loop',
          },
          practice:
            'Write both scalar and `SIMD` implementations of dot product and ReLU activation over 1,000,000 `Float32` elements, verify numerical agreement within `1e-4`, and measure the speedup.',
        },
        {
          id: 'compile-time-parameters',
          title: 'Compile-time parameters and specialization',
          summary:
            'Mojo separates compile-time parameters (`[N: Int, dtype: DType]`) from runtime arguments (`(x: Float32)`), enabling zero-overhead specialization far cleaner than C++ template metaprogramming. Because the compiler knows parameter values before generating machine code, compile-time conditionals (`@parameter if`) eliminate dead branches completely and unroll fixed-size register tiles automatically. Over-parameterizing functions with unbounded compile-time values bloats compile time and binary size—parameterize on tile sizes, types, and SIMD widths, not arbitrary runtime dimensions.',
          topics: [
            'Square-bracket compile-time parameter lists `[dtype: DType, tile: Int]`',
            'Parameter inference from argument types',
            'Compile-time branching (`@parameter if`) and loop unrolling (`@parameter for`)',
            'Writing dtype-generic kernels (`fn axpy[dtype: DType](...)`)',
            'Balancing compile-time specialization against code-size bloat',
          ],
          snippet: {
            lang: 'mojo',
            code: `fn axpy[dtype: DType, W: Int](
    alpha: Scalar[dtype],
    x: UnsafePointer[Scalar[dtype]],
    y: UnsafePointer[Scalar[dtype]],
    n: Int,
):
    var i = 0
    while i + W <= n:
        y.store(i, alpha * x.load[width=W](i) + y.load[width=W](i))
        i += W`,
            caption: 'DType- and width-parametric AXPY kernel specialized at compile time',
          },
          practice:
            'Write a dtype-generic `softmax[dtype: DType]` kernel that compiles cleanly for both `DType.float32` and `DType.float64` using compile-time `simdwidthof[dtype]()`.',
        },
        {
          id: 'vectorize-and-parallelize',
          title: 'Higher-order vectorize and parallelize algorithms',
          summary:
            'Hand-writing SIMD main loops and tail cleanup repeatedly is error-prone. Mojo’s standard `algorithm` module supplies composable higher-order helpers like `vectorize` (which invokes your parameterized closure for full SIMD chunks and automatically handles remainder widths down to 1) and `parallelize` (which distributes outer-loop work across CPU cores using a thread pool). Always ensure each worker thread writes to disjoint output slices—sharing mutable state across parallelized iterations introduces data races.',
          topics: [
            'Using `algorithm.vectorize` with parameterized inner closures `[width: Int]`',
            'Distributing independent rows or blocks across cores with `algorithm.parallelize`',
            'Choosing chunk granularity so thread-dispatch overhead does not dominate work',
            'Avoiding false sharing across adjacent 64-byte cache lines',
            'Benchmarking scaling from 1 thread to physical core count',
          ],
          snippet: {
            lang: 'mojo',
            code: `from algorithm import vectorize
from sys.info import simdwidthof

fn relu_in_place(ptr: UnsafePointer[Float32], n: Int):
    alias W = simdwidthof[DType.float32]()
    @parameter
    fn step[width: Int](i: Int):
        var v = ptr.load[width=width](i)
        ptr.store(i, v.max(0))
    vectorize[step, W](n)`,
            caption: 'Composing `algorithm.vectorize` with automatic SIMD tail handling',
          },
          practice:
            'Rewrite a 2D grayscale or Gaussian blur image filter using `parallelize` across rows and `vectorize` across pixels, measuring throughput in megapixels/second across 1 vs all CPU cores.',
        },
        {
          id: 'testing-and-benchmarking-mojo',
          title: 'Unit testing and microbenchmarking in Mojo',
          summary:
            'Fast code that silently computes the wrong floating-point answer is useless, and microbenchmarks that let the compiler dead-code-eliminate your loop give fake numbers. Use Mojo’s `testing` module (`assert_equal`, `assert_almost_equal`) for automated correctness checks and the `benchmark` module (`benchmark.run`, `benchmark.keep`) to warm up caches, prevent dead-code elimination, and report statistical latency/GFLOPS accurately.',
          topics: [
            'Writing unit tests with `testing.assert_equal` and `assert_almost_equal`',
            'Preventing compiler dead-code elimination with `benchmark.keep`',
            'Warmup iterations, mean/min timing, and computing GFLOPS and GB/s',
            'Comparing Mojo kernel speed against C (`-O3 -march=native`) and NumPy/OpenBLAS',
            'Validating edge sizes (0, 1, prime lengths not divisible by SIMD width)',
          ],
          snippet: {
            lang: 'mojo',
            code: `import benchmark
from testing import assert_equal

fn bench_work():
    var s = 0
    for i in range(10_000): s += i
    benchmark.keep(s) # Prevent dead-code elimination`,
            caption: 'Guarding microbenchmarks from dead-code elimination with benchmark.keep',
          },
          practice:
            'Build a test + benchmark harness for your SIMD dot product that verifies prime lengths (1, 7, 13, 1023, 100003) against a scalar oracle and reports achieved memory bandwidth in GB/s.',
        },
      ],
    },
    {
      level: 'advanced',
      title: 'Cache blocking, matrix kernels, lifetimes, and C FFI',
      goal: 'Design cache-tiled linear algebra kernels, reason about explicit lifetimes and origins, and bridge Mojo with C libraries.',
      checkpoint:
        'Implement a cache-tiled, SIMD-vectorized, multi-threaded SGEMM matrix multiplier in Mojo that achieves a substantial fraction of peak CPU FLOPS and passes numerical tolerance tests against NumPy.',
      lessons: [
        {
          id: 'cache-hierarchy-and-tiling',
          title: 'Cache-aware memory layouts and loop tiling',
          summary:
            'On modern CPUs, reading from main RAM costs roughly 100× more cycles than a floating-point multiply-add, so naive triple-loop matrix multiplication (`i, j, k`) thrashes L1/L2 caches and crawls at <5% of hardware peak. Reordering loops (`i, k, j`) for contiguous stride-1 access, blocking matrices into L1/L2-sized tiles, and accumulating into SIMD register micro-tiles dramatically increases arithmetic intensity. Measure arithmetic intensity (FLOPs per byte moved) on the Roofline model before tuning instructions.',
          topics: [
            'L1/L2/L3 cache sizes, 64-byte cache lines, and spatial/temporal locality',
            'Loop reordering (`i, k, j`) to eliminate stride-N column cache misses',
            '2D/3D cache tiling (blocking) for matrix multiply and 2D convolutions',
            'Register blocking (micro-kernels accumulating into multiple SIMD accumulators)',
            'Roofline model: diagnosing memory-bound vs compute-bound kernels',
          ],
          snippet: {
            lang: 'mojo',
            code: `# Stride-1 (i, k, j) order keeps B[k, :] and C[i, :] contiguous in L1 cache
for i in range(M):
    for k in range(K):
        var a_ik = A[i * K + k]
        for j in range(N):
            C[i * N + j] += a_ik * B[k * N + j]`,
            caption: 'Cache-friendly (i, k, j) loop ordering eliminating stride-N column misses',
          },
          practice:
            'Benchmark naive `(i, j, k)` vs reordered `(i, k, j)` vs cache-tiled + SIMD `512×512` `Float32` matrix multiplication in Mojo, recording achieved GFLOPS at each step.',
        },
        {
          id: 'origins-and-lifetime-safety',
          title: 'Origins, references, and lifetime tracking',
          summary:
            'Mojo tracks borrowing relationships through its origin/lifetime system so references like `Pointer[T, origin]` and `Span[T, origin]` cannot legally outlive the owner they borrow from. Explicit origins let functions return a reference tied directly to one input parameter (such as indexing into a container) without copying or heap-allocating, while the compiler enforces aliasing rules between mutable and immutable borrows. Because origin syntax has been actively refined across Mojo releases, consult the official Modular reference for exact annotations.',
          topics: [
            'Mutable vs immutable origins (`Origin[mut=True]` / `ImmutOrigin`)',
            'Returning borrowed references safely from container `__getitem__`',
            'Aliasing rules preventing simultaneous mutable + immutable references',
            'Why lifetime tracking enables zero-copy slices without garbage collection',
            'Checking Modular’s official docs for current origin parameter ergonomics',
          ],
          practice:
            'Implement a custom ring-buffer or matrix-view struct whose `.row(i)` method returns a zero-copy `Span` tied to the parent struct’s lifetime, and verify compile-time errors when attempting unsafe mutation.',
        },
        {
          id: 'compile-time-metaprogramming',
          title: 'Compile-time metaprogramming and autotuning patterns',
          summary:
            'Mojo treats compile-time execution as normal Mojo code evaluated inside MLIR rather than a separate crippled macro language. You can compute lookup tables, unroll fixed-radius convolution stencils, validate matrix tile divisors, and generate specialized kernels cleanly at compile time. Keeping compile-time logic small and deterministic ensures fast incremental builds while producing tight branchless assembly.',
          topics: [
            'Evaluating pure functions at compile time (`alias` / `comptime`)',
            'Unrolling register micro-kernels with `@parameter for`',
            'Compile-time assertions (`constrained[...]`) to fail builds on invalid tile sizes',
            'Static dispatch over `DType` and kernel layouts',
            'Avoiding accidental compile-time explosion from nested unrolled loops',
          ],
          snippet: {
            lang: 'mojo',
            code: `fn unrolled_stencil[radius: Int](x: UnsafePointer[Float32], i: Int) -> Float32:
    constrained[radius > 0 and radius <= 4, "radius must be in 1..4"]()
    var acc: Float32 = 0.0
    @parameter
    for d in range(-radius, radius + 1):
        acc += x[i + d]
    return acc`,
            caption: 'Compile-time validated and fully unrolled 1D stencil loop',
          },
          practice:
            'Build a parameterized `convolve_1d[kernel_size: Int]` kernel that fully unrolls small stencil widths (3, 5, 7) at compile time and rejects even kernel sizes with a compile-time `constrained` check.',
        },
        {
          id: 'c-ffi-and-shared-libraries',
          title: 'Interfacing with C libraries via external_call and DLHandle',
          summary:
            'Real systems software links against battle-tested C libraries like libc, SQLite, libz, or BLAS. Mojo exposes `sys.ffi.external_call` for statically/globally linked C symbols and `sys.ffi.DLHandle` for dynamically loading `.so`/`.dylib` shared libraries at runtime. Always match C ABI struct layouts, integer widths (`c_int`, `c_size_t`), and NUL-terminated `char*` string lifetimes carefully—mismatched ABI types silently corrupt registers or crash with SIGSEGV.',
          topics: [
            'Calling C functions via `sys.ffi.external_call` and `DLHandle`',
            'Mapping C ABI primitive types (`c_int`, `c_char`, pointers) safely',
            'Wrapping raw C handles inside safe RAII Mojo structs with `__del__`',
            'Handling NUL-terminated C strings and error return codes (`errno`)',
            'Exporting Mojo functions for external callers',
          ],
          snippet: {
            lang: 'mojo',
            code: `from sys.ffi import external_call

fn c_cos(x: Float64) -> Float64:
    return external_call["cos", Float64](x)`,
            caption: 'Calling a standard C math symbol directly via sys.ffi.external_call',
          },
          practice:
            'Load `libm` or `libsqlite3` dynamically with `DLHandle` (or call `libc` functions via `external_call`), wrap the handle in a safe Mojo struct, and write a unit test verifying zero crashes or leaks.',
        },
        {
          id: 'quantization-and-low-precision-math',
          title: 'Low-precision types: float16, bfloat16, and int8 quantization',
          summary:
            'Modern AI inference is overwhelmingly memory-bandwidth bound, so shrinking weights from `float32` to `bfloat16`, `float16`, or quantized `int8`/`int4` cuts RAM traffic by 2× to 8×. Mojo natively supports `DType.float16`, `DType.bfloat16`, and integer `SIMD` vectors so you can write block-quantized dot products that dequantize or widen into `int32`/`float32` accumulators right inside registers. Accumulating directly in `float16` overflows or loses precision rapidly—always accumulate reductions in 32-bit precision.',
          topics: [
            'IEEE float16 vs bfloat16 exponent/mantissa trade-offs',
            'Symmetric per-block int8 quantization (scale factors and zero-points)',
            'Widening int8×int8 products into int32/float32 SIMD accumulators',
            'Measuring quantization error (cosine similarity and max abs diff) vs fp32',
            'Memory bandwidth gains on large matrix-vector inference workloads',
          ],
          practice:
            'Implement symmetric per-block (block size 32) int8 quantization and a SIMD quantized dot product in Mojo, measuring both speedup and relative error against `Float32` on random neural-network weights.',
        },
        {
          id: 'debugging-and-profiling-mojo',
          title: 'Profiling and inspecting generated assembly',
          summary:
            'Never guess why a kernel is slow—inspect the profiler and generated assembly. On Linux, `perf stat` and `perf record` expose L1/LLC cache misses, branch mispredictions, and IPC (instructions per cycle) on compiled Mojo binaries, while inspecting emitted LLVM IR or assembly confirms whether your SIMD loads actually fused into `vfmadd` instructions without scalar spill overhead.',
          topics: [
            'Profiling compiled Mojo binaries with Linux `perf stat` and `perf record`',
            'Reading hardware counters: IPC, L1-dcache-load-misses, branch-misses',
            'Checking emitted assembly (`objdump -d` or compiler emission flags) for SIMD fusion',
            'Diagnosing register spilling when micro-kernel tile sizes exceed register files',
            'Using `mojo debug` / LLDB for stepping through crashes and inspecting structs',
          ],
          snippet: {
            lang: 'bash',
            code: `# Measure IPC, cache misses, and branch mispredictions on a compiled Mojo binary
mojo build sgemm.mojo -o sgemm
perf stat -e cycles,instructions,L1-dcache-load-misses,branch-misses ./sgemm`,
            caption: 'Profiling native Mojo binaries with Linux perf hardware counters',
          },
          practice:
            'Compile two versions of your matrix-multiply kernel (naive vs tiled SIMD), run `perf stat -e cycles,instructions,L1-dcache-load-misses` on both binaries, and explain the IPC and cache-miss difference.',
        },
      ],
    },
    {
      level: 'expert',
      title: 'MLIR internals, GPU kernels, and AI systems architecture',
      goal: 'Understand Mojo’s MLIR compilation pipeline, write data-parallel GPU kernels, and integrate custom ops into production AI runtimes.',
      checkpoint:
        'Design and benchmark a custom fused attention or neural-network inference kernel in Mojo (CPU SIMD + GPU target where hardware is available), inspecting its MLIR lowering and validating exact parity with PyTorch/NumPy.',
      lessons: [
        {
          id: 'mlir-foundation-and-dialects',
          title: 'How Mojo builds on MLIR and LLVM',
          summary:
            'Mojo is the first mainstream language designed from day one directly on top of MLIR (Multi-Level Intermediate Representation)—the compiler infrastructure created by Chris Lattner to unify CPU, GPU, and accelerator compilation. Rather than hardcoding high-level types like `Int` or `SIMD` into the compiler parser, Mojo defines its standard library types directly over MLIR primitives (`__mlir_type`, `__mlir_op`), letting library authors express hardware intrinsics without modifying the compiler itself.',
          topics: [
            'MLIR dialects: high-level tensor/linalg lowering down to vector, gpu, and llvm',
            'Why Mojo has almost no magic built-in types—even `Int` and `Bool` live in stdlib',
            'Progressive lowering: preserving high-level structure for loop fusion and tiling',
            'How Mojo’s parameter system maps to MLIR compile-time specialization',
            'Reading Modular’s open-source standard library to see MLIR integration firsthand',
          ],
          practice:
            'Browse Modular’s open-source Mojo standard library repository to trace how `Int`, `SIMD`, or `InlineArray` lowers to MLIR types and operations, and summarize the lowering layers in notes.',
        },
        {
          id: 'gpu-programming-in-mojo',
          title: 'Writing GPU kernels in Mojo without CUDA C++',
          summary:
            'One of Mojo’s headline goals is portable GPU kernel programming across NVIDIA and AMD hardware using the same language, type system, and parameter metaprogramming you use on CPUs. GPU kernels map work onto grids of thread blocks, coalesce global memory reads across warps/wavefronts, and stage reusable tiles in fast on-chip shared memory with explicit barrier synchronization. Always consult the official Modular GPU programming docs for the exact current `gpu` module APIs and supported hardware targets.',
          topics: [
            'SIMT execution model: grids, blocks, warps/wavefronts, and thread indices',
            'Host-to-device buffer transfers and kernel launch configuration',
            'Global memory coalescing vs bank-conflict-free shared memory tiling',
            'Block-level barriers and warp-level shuffle reductions',
            'Checking Modular’s official GPU compatibility list and `gpu` stdlib APIs',
          ],
          practice:
            'Follow Modular’s official GPU programming guide to write a vector-add and parallel reduction kernel (or emulate/verify block-tiling math on CPU if no supported GPU is present) and analyze memory coalescing.',
        },
        {
          id: 'operator-fusion-and-memory-bound-ai',
          title: 'Operator fusion for Transformer and ML workloads',
          summary:
            'Running LayerNorm/RMSNorm, matrix multiply, bias add, and GELU/SiLU as four separate PyTorch operations forces four round-trips through slow HBM/DRAM memory. Fusing element-wise epilogues (bias + activation + residual add) directly into the register output of a matrix multiply or online-softmax attention loop eliminates intermediate memory traffic completely. Mojo’s compile-time closures let you pass arbitrary epilogue functions into a single generic GEMM kernel with zero runtime overhead.',
          topics: [
            'Why intermediate tensor materialization bottlenecks Transformer inference',
            'Fusing epilogues (bias, SiLU/GELU, residual add) via compile-time closures',
            'RMSNorm and numerically stable online softmax in a single pass',
            'FlashAttention-style tiled attention intuition (avoiding N×N score matrices)',
            'Measuring end-to-end token latency vs isolated kernel benchmarks',
          ],
          practice:
            'Write an unfused vs fused `RMSNorm + Linear + SiLU` forward pass in Mojo for a hidden dimension of 2048, verify bit-close agreement with NumPy, and measure memory-traffic speedup.',
        },
        {
          id: 'building-custom-max-and-python-ops',
          title: 'Packaging Mojo kernels for Python and MAX pipelines',
          summary:
            'In production teams, Mojo rarely replaces an entire Python application—it replaces the hot 5% of compute that used to require Cython, pybind11, or CUDA extensions. You can expose clean Mojo kernels to Python pipelines or integrate custom operations into Modular’s MAX graph engine so model serving graphs automatically schedule and fuse your custom math. Keep API boundaries strict with explicit tensor shapes, dtypes, and contiguous-stride checks.',
          topics: [
            'Designing clean Python-callable Mojo extension boundaries',
            'Integrating custom Mojo operations into Modular MAX graphs (per official docs)',
            'Validating tensor contiguity, alignment, and dtype before kernel launch',
            'Building reproducible environments with Pixi / Conda / Modular packages',
            'Automated regression testing against PyTorch/NumPy golden outputs',
          ],
          practice:
            'Package a SIMD-accelerated Mojo kernel (such as fast cosine-similarity search or custom RMSNorm) with a thin Python wrapper and a pytest verification suite.',
        },
        {
          id: 'concurrent-systems-and-memory-arenas',
          title: 'Custom allocators, arenas, and lock-free data layouts',
          summary:
            'Allocating and freeing thousands of small objects per inference request fragments the heap and stalls multi-threaded servers. Implementing a bump-pointer arena or fixed-size slab allocator in Mojo using `UnsafePointer` lets an entire request’s scratch tensors allocate in O(1) pointer increments and reset in one instruction when the request finishes. Pair arenas with Structure-of-Arrays (SoA) data layouts so SIMD vector loads read contiguous fields directly without gather instructions.',
          topics: [
            'Bump-pointer scratch arenas for zero-fragmentation inference workspaces',
            'Array-of-Structures (AoS) vs Structure-of-Arrays (SoA) for SIMD efficiency',
            'Alignment padding and avoiding false sharing across worker threads',
            'Deterministic memory budgets for edge and server deployments',
            'Stress-testing custom allocators for alignment and lifetime safety',
          ],
          practice:
            'Implement an aligned bump-pointer `Arena` allocator in Mojo supporting typed slice allocations and O(1) `.reset()`, and use it to eliminate all heap allocations inside a multi-layer MLP forward pass.',
        },
        {
          id: 'evaluating-mojo-in-production',
          title: 'Architecture trade-offs and ecosystem maturity',
          summary:
            'Senior engineers choose tools soberly rather than by hype. Mojo offers compelling advantages when authoring custom SIMD/GPU AI kernels alongside Python, yet its ecosystem, package tooling, IDE support, and language stability are still much younger than C++, Rust, or Triton. Evaluate upgrade churn, team hiring, hardware target support, and long-term maintenance honestly—prototyping isolated, well-tested kernels behind clear interfaces keeps your architecture resilient as Mojo matures.',
          topics: [
            'Comparing Mojo vs C++/CUDA vs OpenAI Triton vs Rust for systems and ML',
            'Isolating rapidly evolving Mojo syntax behind stable C/Python module boundaries',
            'Pinning exact toolchain versions in reproducible lockfiles',
            'Tracking official Modular RFCs, open-source stdlib commits, and release notes',
            'Establishing rigorous correctness and benchmark gates for every kernel upgrade',
          ],
          practice:
            'Write a one-page technical RFC comparing Mojo, Triton, and C++/CUDA for a real workload (such as custom quantized attention or audio DSP), backed by your own measured benchmarks.',
        },
      ],
    },
  ],
  projects: [
    {
      id: 'mojo-prime-sieve-bench',
      title: 'Segmented Bit-Packed Sieve of Eratosthenes & Benchmark',
      level: 'foundation',
      pitch:
        'Implement a bit-packed, cache-segmented Sieve of Eratosthenes in Mojo that counts all primes up to 10^9 in under a second. Compare its runtime and memory footprint directly against a CPython implementation.',
      skills: ['bit manipulation', 'typed structs', 'cache segmentation', 'benchmarking'],
      milestones: [
        'Build a simple boolean sieve verified against known prime counts (π(10^6) = 78,498).',
        'Pack odd numbers into 1 bit per candidate inside an L1-cache-sized segment buffer.',
        'Benchmark against CPython and C `-O3` up to 10^9 and document the speedup factor.',
      ],
      stretch: 'Parallelize independent segments across CPU cores with `algorithm.parallelize`.',
    },
    {
      id: 'mojo-csv-stats-cli',
      title: 'High-Throughput Compiled CSV Statistics Analyzer',
      level: 'foundation',
      pitch:
        'Build a standalone native Mojo CLI tool that parses multi-million-row numeric CSV files without CPython overhead, computing min, max, mean, and Welford streaming variance in a single pass. It practices value semantics, error handling, and clean struct APIs.',
      skills: ['file I/O', 'Welford streaming variance', 'error handling (`raises`)', 'struct design'],
      milestones: [
        'Implement a zero-allocation byte scanner splitting fields and parsing floats safely.',
        'Track per-column statistics in a `ColumnStats` value struct using numerically stable Welford updates.',
        'Verify output accuracy against Python `pandas`/`numpy` on a 1M-row synthetic dataset.',
      ],
      stretch: 'Support approximate streaming quantiles (P50/P95/P99) using a fixed-bin histogram or t-digest.',
    },
    {
      id: 'mojo-mandelbrot-ppm',
      title: 'SIMD-Accelerated Mandelbrot & Julia Set Renderer',
      level: 'core',
      pitch:
        'Render high-resolution 4K Mandelbrot fractals to PPM/PNG images by computing 4 to 16 complex pixels simultaneously inside `SIMD` vector registers with branchless escape masking. Parallelize rows across all CPU cores to reach near-real-time rendering.',
      skills: ['SIMD vector math', 'branchless `select` masking', 'multi-core `parallelize`', 'image output'],
      milestones: [
        'Write a scalar Mandelbrot escape-time kernel and export a valid binary P6 PPM image.',
        'Vectorize the inner loop with `SIMD[DType.float64, W]` computing W adjacent x-coordinates in lockstep.',
        'Add `parallelize` across image rows and plot scaling efficiency from 1 thread to full cores.',
      ],
      stretch: 'Call Matplotlib via Python interop to display interactive zoomable heatmaps of your Mojo kernel.',
    },
    {
      id: 'mojo-image-convolution-pipeline',
      title: 'Multi-Core SIMD 2D Image Filter & Edge Detector',
      level: 'core',
      pitch:
        'Build a native Mojo image-processing library implementing separable Gaussian blur, Sobel edge detection, and brightness/contrast transforms over contiguous `UnsafePointer` buffers. Benchmark its throughput against OpenCV or Pillow.',
      skills: ['UnsafePointer & Span', 'SIMD `vectorize`', 'separable 2D kernels', 'Python interop validation'],
      milestones: [
        'Create an RAII `ImageF32` struct with clean boundary clamping and zero memory leaks.',
        'Implement separable horizontal + vertical Gaussian blur and Sobel gradient magnitude with `vectorize`.',
        'Verify pixel-for-pixel agreement against SciPy `ndimage` via CPython interop and measure MP/s.',
      ],
      stretch: 'Add compile-time unrolled 3×3 and 5×5 kernel specializations using `@parameter for`.',
    },
    {
      id: 'mojo-vector-similarity-search',
      title: 'SIMD Cosine-Similarity & HNSW-Lite Embedding Search Engine',
      level: 'core',
      pitch:
        'Build an in-memory vector search index for 768-dimensional AI embeddings using Structure-of-Arrays layouts, explicit `SIMD` dot products, and int8 quantization. Compare brute-force float32, int8 quantized, and multi-threaded query latencies.',
      skills: ['SIMD dot products', 'int8 quantization', 'top-K heap selection', 'memory bandwidth tuning'],
      milestones: [
        'Load 100,000 normalized 768-D embeddings into a 64-byte aligned contiguous buffer.',
        'Implement SIMD float32 and quantized int8 cosine similarity kernels with tail handling.',
        'Verify recall@10 against NumPy brute force and report queries/second and achieved GB/s.',
      ],
      stretch: 'Add IVF (Inverted File) k-means coarse clustering to cut query latency by 10× at >95% recall.',
    },
    {
      id: 'mojo-raytracer-weekend',
      title: 'Multi-Threaded SIMD Path Tracer',
      level: 'core',
      pitch:
        'Port a physically based Monte Carlo path tracer (diffuse, metallic, glass materials, and BVH acceleration) to Mojo using stack-allocated value structs, explicit ownership, and multi-core tile rendering. Measure rays/second against C++.',
      skills: ['value structs', 'BVH spatial trees', 'parallel tile rendering', 'floating-point math'],
      milestones: [
        'Implement `Vec3`, `Ray`, sphere intersection, and Lambertian/metal/dielectric scatter rules.',
        'Build an Axis-Aligned Bounding Box (AABB) BVH tree to accelerate scenes with 200+ spheres.',
        'Parallelize 16×16 image tiles across cores and render a clean 1080p multi-sample scene.',
      ],
      stretch: 'Vectorize ray-against-4-AABB intersection tests using `SIMD[DType.float32, 4]` packets.',
    },
    {
      id: 'mojo-highperf-sgemm',
      title: 'Cache-Tiled & Register-Blocked SGEMM Matrix Multiplier',
      level: 'advanced',
      pitch:
        'Progressively optimize `C = A × B` (`1024×1024` float32) from a naive triple loop to an L1/L2 cache-tiled, register-micro-kernelled, multi-threaded SIMD SGEMM in pure Mojo. Track GFLOPS and `perf stat` cache misses at every stage.',
      skills: ['cache tiling', 'SIMD register blocking', 'Roofline analysis', '`perf` profiling'],
      milestones: [
        'Implement naive, loop-reordered, and SIMD-vectorized baselines verified within `1e-4` of NumPy.',
        'Add L1/L2 tiling, B-matrix packing, and a compile-time unrolled `MR × NR` register micro-kernel.',
        'Parallelize outer tiles and compare final GFLOPS and IPC against OpenBLAS via `perf stat`.',
      ],
      stretch: 'Accept a compile-time epilogue closure parameter to fuse bias-add and ReLU/SiLU into SGEMM.',
    },
    {
      id: 'mojo-autograd-tensor-lib',
      title: 'Mini Reverse-Mode Autograd & MLP Trainer in Mojo',
      level: 'advanced',
      pitch:
        'Build a lightweight tensor library with reverse-mode automatic differentiation (linear, ReLU, cross-entropy loss, SGD/Adam) backed by your SIMD matrix kernels and a scratch arena allocator. Train a real MNIST or synthetic classifier end-to-end in pure Mojo.',
      skills: ['reverse-mode autograd', 'arena allocators', 'SIMD GEMM', 'gradient checking'],
      milestones: [
        'Implement forward and backward ops (`matmul`, `add`, `relu`, `log_softmax`) with numerical finite-difference checks.',
        'Allocate forward/backward scratch buffers from a resettable bump-pointer arena.',
        'Train a 2-layer MLP to >95% accuracy on MNIST (loaded cleanly via Python interop or binary IDX parser).',
      ],
      stretch: 'Fuse `Linear + ReLU` backward/forward passes and measure epoch speedup.',
    },
    {
      id: 'mojo-sqlite-c-ffi-wrapper',
      title: 'Safe RAII C-FFI Binding & Analytical Aggregator over SQLite',
      level: 'advanced',
      pitch:
        'Wrap `libsqlite3` directly in Mojo using `DLHandle` and RAII structs so database connections and prepared statements close deterministically without leaks. Stream queried numeric columns directly into SIMD analytical kernels and compare speed against Python.',
      skills: ['C FFI (`DLHandle`)', 'RAII ownership (`__del__`)', 'ABI type safety', 'SIMD aggregation'],
      milestones: [
        'Bind `sqlite3_open`, `sqlite3_prepare_v2`, `sqlite3_step`, column getters, and `sqlite3_close` cleanly.',
        'Ensure every error path frees statements and surfaces clear Mojo `Error` messages.',
        'Run columnar SIMD aggregations over 1M queried rows and benchmark against Python `sqlite3`.',
      ],
      stretch: 'Implement a zero-copy columnar batch reader feeding directly into your Mojo CSV/stats engine.',
    },
    {
      id: 'mojo-llama-inference-engine',
      title: 'Pure-Mojo Quantized Transformer (Llama-Style) Inference Engine',
      level: 'expert',
      pitch:
        'Implement a complete decoder-only Transformer forward pass—RMSNorm, RoPE rotary embeddings, KV-cache attention, SwiGLU FFN, and quantized int8 matvec—in pure Mojo to generate real text from open small-model weights (such as TinyStories). Verify token-for-token logits parity against PyTorch.',
      skills: ['Transformer architecture', 'KV-cache memory layout', 'int8/fp32 SIMD matvec', 'fused RMSNorm/RoPE'],
      milestones: [
        'Load a binary checkpoint (`llama2.c` format) into aligned Mojo buffers and verify tokenizer decoding.',
        'Implement fused RMSNorm, RoPE, multi-head KV-cached attention, and SwiGLU MLP with unit parity checks.',
        'Quantize projection weights to per-block int8 with SIMD accumulation and benchmark tokens/second.',
      ],
      stretch: 'Port the matvec and softmax kernels to Mojo’s GPU programming API on a supported GPU.',
    },
  ],
  books: [
    {
      title: 'Programming Massively Parallel Processors (4th Edition)',
      kind: 'book',
      author: 'Wen-mei W. Hwu, David B. Kirk & Izzat El Hajj',
      note: 'Mojo is young and has few dedicated print books yet; this classic teaches the exact tiling, coalescing, and SIMD/GPU memory models Mojo targets.',
    },
    {
      title: 'High Performance Python (2nd Edition)',
      kind: 'book',
      author: 'Micha Gorelick & Ian Ozsvald',
      note: 'Explains the Python runtime bottlenecks, cache locality, and vectorization limits that motivated Mojo’s design.',
    },
    {
      title: 'Engineering a Compiler (3rd Edition)',
      kind: 'book',
      author: 'Keith D. Cooper & Linda Torczon',
      note: 'Foundational compiler theory helpful for understanding Mojo’s MLIR/LLVM lowering, SSA form, and loop optimizations.',
    },
  ],
  resources: [
    {
      title: 'Official Modular Mojo Documentation',
      kind: 'docs',
      url: 'https://docs.modular.com/mojo/',
      free: true,
      note: 'Canonical, always-up-to-date manual, API reference, GPU programming guide, and changelog for Mojo.',
    },
    {
      title: 'Modular Open-Source Repository (Mojo Stdlib & Kernels)',
      kind: 'docs',
      url: 'https://github.com/modular/modular',
      free: true,
      note: 'Read real production Mojo standard-library code, MLIR lowering patterns, and GPU/CPU kernel implementations.',
    },
    {
      title: 'MLIR Official Documentation (LLVM Project)',
      kind: 'docs',
      url: 'https://mlir.llvm.org/',
      free: true,
      note: 'Architecture and dialect reference for the compiler infrastructure powering Mojo.',
    },
    {
      title: 'Algorithmica — Algorithms for Modern Hardware',
      kind: 'article',
      url: 'https://en.algorithmica.org/hpc/',
      free: true,
      note: 'Superb free guide to SIMD, CPU caches, branchlessness, and matrix-multiply optimization directly applicable to Mojo.',
    },
  ],
  related: ['python', 'rust', 'cpp', 'zig'],
}
