import type { Language } from '../schema'

export const language: Language = {
  id: 'julia',
  name: 'Julia',
  family: 'scientific',
  year: 2012,
  creators: 'Jeff Bezanson, Stefan Karpinski, Viral B. Shah, and Alan Edelman',
  paradigms: ['multiple dispatch', 'generic', 'functional', 'numerical'],
  typing: 'dynamic with optional type annotations and LLVM specialization',
  usedFor: ['scientific simulation and differential equations', 'numerical linear algebra and optimization', 'high-performance data science and ML', 'solving the two-language problem'],
  tagline: 'Write high-level generic math with multiple dispatch that compiles through LLVM to C-speed native code.',
  hello: {
    lang: 'julia',
    code: 'println("Hello from Julia")',
  },
  visual: 'type-checker',
  related: ['python', 'r', 'matlab', 'fortran', 'rust', 'common-lisp'],
  stages: [
    {
      level: 'foundation',
      title: 'REPL workflow, numbers, 1-based arrays, and fused broadcasting',
      goal: 'Compute interactively in the Julia REPL, work with exact numeric types and fused dot-broadcasting, and manage isolated Pkg test environments.',
      lessons: [
        {
          id: 'repl-juliaup-and-numeric-types',
          title: 'juliaup, REPL modes, and concrete vs abstract numbers',
          summary:
            'Install and manage Julia versions cleanly with juliaup, and live in the REPL\'s four built-in modes: Julia evaluation, ? for inline docs, ] for the Pkg manager, and ; for shell commands. Every runtime value in Julia has a concrete type—comparing 3 (Int64), 3.0 (Float64), 3//4 (Rational{Int64}), and 1 + 2im (Complex{Int64}) via typeof() builds intuition for Julia\'s rich numeric tower. Unlike Python, 64-bit signed Int64 wraps silently on overflow (2^63 wraps negative!), so use BigInt or checked math when exact unbounded integers are required.',
          topics: ['juliaup version manager', 'REPL modes (?, ], ;)', 'Int64, Float64, Rational (//), Complex, BigInt', 'concrete vs abstract types (typeof vs <:)', 'Unicode identifiers (\\alpha<Tab>)'],
          snippet: {
            lang: 'julia',
            code: 'r = 3//4 + 1//6          # exact Rational{Int64}: 11//12\nprintln(typeof(r), " => ", Float64(r))\nα = 0.25                 # typed with \\alpha<Tab> in REPL/editors\nprintln(typeof(α) <: Real)',
            caption: 'Julia ships exact rationals, complex numbers, and Unicode math notation right in Base.',
          },
          practice:
            'Launch the Julia REPL, inspect typeof() and supertype() for 42, 3.14, 3//4, and 1 + 2im, and verify 2^63 overflow behavior versus BigInt(2)^63.',
        },
        {
          id: 'one-based-arrays-ranges-and-indexing',
          title: '1-based arrays, lazy ranges, eachindex, and tuples',
          summary:
            'Standard Julia arrays (Vector{T} = Array{T,1}, Matrix{T} = Array{T,2}) are 1-based contiguous typed buffers, while ranges like 1:1_000_000 or range(0, 1, length=100) are tiny O(1)-memory lazy objects—never call collect() on a range unless you genuinely need to mutate elements! Write generic loops using eachindex(xs) and axes(A) instead of hardcoded 1:length(xs) so functions work automatically on 0-based or custom-indexed OffsetArrays. Use immutable Tuples and NamedTuples ((host="local", port=8080)) for tiny heterogeneous records stored on the stack.',
          topics: ['Vector{T} and Matrix{T} 1-based indexing', 'lazy ranges (1:n, range()) vs collect()', 'eachindex(xs) and axes(A) generic indexing', 'stack-allocated Tuple and NamedTuple', 'list comprehensions and generators'],
          snippet: {
            lang: 'julia',
            code: 'xs = [2.0, 5.0, 8.0]\ntotal = 0.0\nfor i in eachindex(xs)\n    total += xs[i]\nend\nstats = (count = length(xs), sum = total) # stack-allocated NamedTuple',
            caption: 'eachindex(xs) picks the fastest valid index iterator for any array type, including custom axes.',
          },
          practice:
            'Compare sizeof(1:10_000_000) against sizeof(collect(1:10_000_000)) in the REPL, and write a coordinate-grid generator using axes() and NamedTuples.',
        },
        {
          id: 'dot-broadcasting-and-loop-fusion',
          title: 'Elementwise dot broadcasting and zero-temporary loop fusion',
          summary:
            'Appending a dot to ANY Julia function or operator—including your own custom functions—applies it elementwise with broadcasting across compatible array dimensions (f.(x) .+ 2 .* y). Crucially, Julia guarantees syntactic LOOP FUSION: an entire chain of dotted operations (or a whole expression prefixed with @.) lowers into a single tight loop with zero intermediate array allocations—completely avoiding NumPy\'s temporary-array memory bottleneck! Pair dotted expressions with dotted in-place assignment (out .= ...) for zero allocations.',
          topics: ['dot syntax (f.(x), .+, .*)', '@. whole-expression broadcast macro', 'guaranteed syntactic loop fusion', 'broadcasting across vectors and matrices', 'Ref(x) protecting scalar arguments from broadcast'],
          snippet: {
            lang: 'julia',
            code: 'f(x) = x^2 + 3x + 1\nxs = range(0.0, 1.0, length=5)\n# Fuses sin, custom f, and multiplication into ONE single loop!\nys = @. sin(xs) + 2.0 * f(xs)',
            caption: 'Broadcasting works on user-defined functions too and fuses chains into one compiled loop.',
          },
          practice:
            'Evaluate a 4-stage mathematical expression over a 1-million-element Vector using chained dotted ops versus separate intermediate assignments, measuring memory with @time.',
        },
        {
          id: 'functions-methods-and-mutating-bang',
          title: 'Functions, keyword arguments, and the ! mutation convention',
          summary:
            'Julia functions compile on first call for each unique combination of concrete argument types, returning their last evaluated expression implicitly. Separate positional arguments from keyword arguments cleanly with a semicolon (function solve(A, b; tol=1e-8, maxiter=100))—remember that Julia dispatches on positional argument types, NOT keyword arguments. By universal convention, functions ending with ! mutate their first argument(s) in place (push!, sort!, mul!), letting callers spot mutation immediately.',
          topics: ['one-line and block function definitions', 'positional vs ; keyword arguments', 'returning stack-allocated tuples', 'trailing ! in-place mutation convention', 'anonymous functions (x -> x + 1) and do-blocks'],
          snippet: {
            lang: 'julia',
            code: 'function normalize!(out::AbstractVector, xs::AbstractVector; eps=1e-12)\n    s = sum(xs) + eps\n    out .= xs ./ s\n    return out\nend',
            caption: 'A trailing ! signals in-place mutation of the first argument, while ; introduces keyword options.',
          },
          practice:
            'Write both a pure clamp_vec(xs; lo, hi) and an in-place clamp_vec!(xs; lo, hi) function, verifying that the bang variant allocates zero bytes on repeated calls.',
        },
        {
          id: 'control-flow-scope-and-missing-nothing',
          title: 'Strict Bool control flow, nothing vs missing, and global scope',
          summary:
            'Julia requires explicit Bool values in if/while conditions—if 1 throws a TypeError rather than silently treating non-zero integers as truthy—which eliminates classic truthiness bugs. Distinguish nothing (programmer absence, like finding no index) from missing (statistical missing data that propagates cleanly through arithmetic like R\'s NA: 1 + missing === missing, skipped via skipmissing()). Most importantly for performance: NEVER benchmark or put hot loops in top-level untyped global variables; wrap work inside functions (or mark globals const) so the compiler can infer concrete types.',
          topics: ['strict Bool conditionals (no truthy 0/1)', 'nothing vs missing (skipmissing, coalesce)', 'short-circuit && and || guards', 'why untyped globals destroy Julia speed', 'const globals and let local blocks'],
          snippet: {
            lang: 'julia',
            code: 'readings = [3.2, missing, 3.4, 3.1]\nclean_avg = sum(skipmissing(readings)) / count(!ismissing, readings)\n\nidx = findfirst(>(3.3), coalesce.(readings, -Inf))\nisnothing(idx) || println("Peak at index ", idx)',
            caption: 'skipmissing and isnothing keep statistical absence distinct from lookup absence.',
          },
          practice:
            'Time summing 10 million integers in a top-level global loop versus inside a local function, observing the dramatic speedup once types become locally inferable.',
        },
        {
          id: 'pkg-environments-and-test-stdlib',
          title: 'Pkg environments, Project.toml/Manifest.toml, and Test stdlib',
          summary:
            'Never dump every project\'s dependencies into your default global @v1.x environment: activate a dedicated directory environment with ] activate . so every project gets its own clean Project.toml (direct dependencies + [compat] version bounds) and Manifest.toml (exact reproducible dependency graph + hashes). Pair Pkg environments with the built-in Test standard library (@testset, @test, @test_throws, and floating-point ≈ / isapprox) so numerical accuracy is verified continuously.',
          topics: ['Pkg REPL mode (activate, add, status, test)', 'Project.toml direct deps vs Manifest.toml lock', 'Pkg.instantiate() clean environment rebuild', 'Test stdlib (@testset, @test, @test_throws)', 'floating-point isapprox (≈) with atol/rtol'],
          snippet: {
            lang: 'julia',
            code: 'using Test\n\n@testset "Numerical helpers" begin\n    @test 0.1 + 0.2 ≈ 0.3 atol=1e-12\n    @test_throws DomainError sqrt(-1.0)\nend',
            caption: 'Use ≈ (isapprox) instead of == for floating-point assertions in @testset suites.',
          },
          practice:
            'Create an isolated project environment with ] activate ., add a minimal src/ module and test/runtests.jl using @testset and ≈, and verify clean execution via julia --project=. test/runtests.jl.',
        },
      ],
      checkpoint:
        'Build an isolated Pkg project (Project.toml + test/runtests.jl) that computes exact rational musical pitch ratios and fused-broadcast grid coordinates, handles missing readings cleanly with skipmissing, and passes @testset floating-point ≈ assertions.',
    },
    {
      level: 'core',
      title: 'Multiple dispatch, parametric structs, views, and linear algebra',
      goal: 'Design composable generic APIs with multiple dispatch, parametric concrete-field structs, zero-copy views, column-major loops, and LinearAlgebra.',
      lessons: [
        {
          id: 'multiple-dispatch-and-type-hierarchy',
          title: 'Multiple dispatch, the type lattice, and abstract vs concrete types',
          summary:
            'Instead of single-receiver OOP methods owned by one class, Julia dispatches every generic function call based on the concrete types of ALL positional arguments—allowing clean symmetric operations like collide(a::Ship, b::Asteroid) or +(x::Matrix, y::UniformScaling) without visitor-pattern contortions. Inspect dispatch resolution live with methods(f) and @which f(a, b). Remember Julia\'s golden structural rule: only ABSTRACT types (abstract type Shape end) can have subtypes, and only CONCRETE types can hold fields and be instantiated.',
          topics: ['multi-argument dispatch specificity', 'methods(f) and @which inspection', 'abstract types vs concrete leaf types', 'subtyping (<:) and Union types', 'avoiding unnecessary argument over-typing'],
          snippet: {
            lang: 'julia',
            code: 'abstract type Unit end\nstruct Meter <: Unit; val::Float64; end\nstruct Foot  <: Unit; val::Float64; end\n\nto_meters(x::Meter) = x.val\nto_meters(x::Foot)  = x.val * 0.3048\nBase.:+(a::Unit, b::Unit) = Meter(to_meters(a) + to_meters(b))',
            caption: 'Multiple dispatch composes interactions between distinct types cleanly without class hierarchy bloat.',
          },
          practice:
            'Implement a small physical-units or shapes hierarchy with abstract supertypes and multi-argument dispatch methods, checking resolution with @which and rejecting invalid unit additions.',
        },
        {
          id: 'parametric-structs-and-concrete-fields',
          title: 'Parametric structs and avoiding abstractly typed fields',
          summary:
            'Immutable structs (struct Point{T<:Real}; x::T; y::T; end) are the bedrock of fast Julia: when all fields have concrete types, instances pack flat into arrays (Vector{Point{Float64}} is a contiguous C-like buffer of doubles with zero pointers!) and live in CPU registers. Placing an abstract type on a struct field (struct BadPoint; x::Real; y::Real; end) is the single most common intermediate Julia performance mistake—it forces heap boxing and dynamic dispatch on every field read! Also remember generic containers are invariant: Vector{Int} is NOT a subtype of Vector{Real}; write Vector{<:Real} in function signatures.',
          topics: ['immutable struct vs mutable struct', 'parametric struct Foo{T<:Real}', 'why abstract struct fields cause boxing', 'invariance: Vector{Int} <: Vector{<:Real} (not Vector{Real})', 'inner constructors enforcing invariants'],
          snippet: {
            lang: 'julia',
            code: 'struct Sample{T<:Real}\n    timestamp::Int64\n    value::T           # concrete per specialization (e.g. Sample{Float64})\nend\n\nmean_val(xs::AbstractVector{<:Sample}) = sum(s.value for s in xs) / length(xs)',
            caption: 'Parametric concrete fields let Vector{Sample{Float64}} store flat unboxed structs in memory.',
          },
          practice:
            'Compare sizeof, isbitstype(), and sum speed for a 1-million-element array of abstract-field structs versus parametric Sample{Float64} structs.',
        },
        {
          id: 'views-slices-and-memory-aliasing',
          title: 'Zero-copy @view slices, similar(), and in-place buffer reuse',
          summary:
            'In Julia, slicing an array with A[2:10, j] allocates a brand-new copy—safe from aliasing surprises, but disastrous inside tight loops! Prefix slices with @view (or decorate a whole function/block with @views) to obtain a zero-allocation SubArray pointing directly into parent memory, remembering that mutating a view mutates its parent. When repeatedly computing array outputs in simulations, allocate destination storage once via buf = similar(xs) and overwrite it using fused dotted assignment (buf .= a .* xs .+ b).',
          topics: ['copying slices vs @view / @views SubArrays', 'parent-view mutation aliasing awareness', 'similar() preallocating matching buffers', 'in-place fused broadcast assignment (.=)', 'copyto! and swap-buffer patterns'],
          snippet: {
            lang: 'julia',
            code: 'function column_norms(A::AbstractMatrix)\n    out = Vector{Float64}(undef, size(A, 2))\n    @views for j in axes(A, 2)\n        col = A[:, j]            # zero-allocation SubArray view!\n        out[j] = sqrt(sum(abs2, col))\n    end\n    return out\nend',
            caption: '@views turns column slices inside the loop into zero-copy views automatically.',
          },
          practice:
            'Write a slice-microscope script demonstrating that mutating a @view modifies the parent matrix while ordinary slicing does not, and compare allocations of column sums with and without @views.',
        },
        {
          id: 'column-major-layout-and-linear-algebra',
          title: 'Column-major memory layout and LinearAlgebra factorizations',
          summary:
            'Like Fortran and R—and OPPOSITE to C and NumPy—Julia stores dense multidimensional arrays in COLUMN-MAJOR order, meaning A[1,1], A[2,1], A[3,1] sit adjacent in RAM and L1 cache. Always vary the FIRST index in the innermost loop (for j in axes(A,2), i in axes(A,1)) or iterate along columns; looping row-first across a large matrix can be 5x–15x slower due to cache-line misses! For dense/sparse linear systems, rely on the LinearAlgebra stdlib (dot, mul!, lu, qr, cholesky, \\) which dispatches straight to multi-threaded BLAS/LAPACK and never explicitly invert a matrix (A \\ b beats inv(A) * b in both speed and numerical stability).',
          topics: ['column-major contiguous layout', 'first-index-innermost cache locality', 'LinearAlgebra: \\ solver vs bad inv(A)*b', 'in-place mul!(C, A, B) avoiding allocations', 'lu, cholesky, qr, eigen factorizations'],
          snippet: {
            lang: 'julia',
            code: 'using LinearAlgebra\n\nfunction sum_colmajor(A::Matrix{Float64})\n    s = 0.0\n    for j in axes(A, 2), i in axes(A, 1) # i varies fastest -> sequential RAM!\n        s += A[i, j]\n    end\n    return s\nend',
            caption: 'Keeping the first index (row i) in the inner loop walks contiguous memory down each column.',
          },
          practice:
            'Benchmark column-major versus row-major summation on a 4096x4096 Float64 matrix, and compare solving A \\ b versus inv(A) * b for both runtime and residual norm ||Ax - b||.',
        },
        {
          id: 'promotion-conversion-and-custom-numbers',
          title: 'Promotion, conversion, and generic Dual-number autodiff',
          summary:
            'One of Julia\'s most celebrated demonstrations of multiple dispatch is forward-mode automatic differentiation in 15 lines of pure Julia: define struct Dual{T<:Real} <: Real with value and derivative fields, define +, *, sin, and promote_rule, and suddenly existing generic numerical functions—including matrix solves, ODE steppers, or root finders written without ever hearing of Dual—compute exact machine-precision derivatives automatically! This composability works precisely because idiomatic Julia algorithms avoid overly narrow ::Float64 argument annotations and use zero(x)/one(x) instead of hardcoded 0.0.',
          topics: ['Base.promote_rule and Base.convert', 'subtyping Real for custom number types', '15-line forward-mode Dual autodiff', 'generic zero(x), one(x), oftype(x, 0)', 'why overly restrictive ::Float64 breaks composability'],
          snippet: {
            lang: 'julia',
            code: 'struct Dual{T<:Real} <: Real; val::T; der::T; end\nBase.:+(a::Dual, b::Dual) = Dual(a.val + b.val, a.der + b.der)\nBase.:*(a::Dual, b::Dual) = Dual(a.val * b.val, a.val * b.der + a.der * b.val)\nBase.sin(a::Dual) = Dual(sin(a.val), cos(a.val) * a.der)\n\nf(x) = sin(x * x) # unmodified generic function!\nf(Dual(2.0, 1.0)) # Dual(sin(4.0), 4.0 * cos(4.0)) -> exact derivative!',
            caption: 'Because f(x) is generic, passing a Dual computes both value and exact derivative at native speed.',
          },
          practice:
            'Extend Dual{T} with -, /, exp, promote_rule, and convert so Newton\'s method differentiates arbitrary user functions automatically without symbolic expressions or finite differences.',
        },
        {
          id: 'io-files-dataframes-and-plotting',
          title: 'Resource-safe I/O, Revise.jl workflow, and scientific ecosystem',
          summary:
            'Always wrap file handles in Julia\'s do-block syntax (open(path) do io ... end) so files close automatically even if an exception unwinds the stack. In day-to-day interactive development, keep one long-lived REPL running with Revise.jl so editing module files updates live functions instantly without restarting Julia and paying package-load compilation time again. Know the core scientific ecosystem pillars: CSV.jl + DataFrames.jl for tabular data, SparseArrays for large graphs/PDEs, Distributions.jl for statistics, and Makie.jl for GPU-accelerated publication plots.',
          topics: ['open(path) do io ... end resource safety', 'eachline() streaming file I/O', 'Revise.jl live-editing workflow', 'SparseArrays (CSC sparse matrices)', 'DataFrames.jl, Distributions.jl, Makie.jl'],
          practice:
            'Write a streaming CSV/log parser using open(...) do io and eachline(io) that populates a sparse adjacency matrix in SparseArrays and computes degree statistics.',
        },
      ],
      checkpoint:
        'Build a Julia package implementing a generic forward-mode Dual autodiff number type (with promote_rule and Newton root finder) plus a column-major @views matrix kernel library with full Test suites.',
    },
    {
      level: 'advanced',
      title: 'Type stability, zero-allocation kernels, macros, and multithreading',
      goal: 'Eliminate type instabilities with @code_warntype, write zero-allocation preallocated/StaticArrays kernels, author hygienic macros, and parallelize safely across threads.',
      lessons: [
        {
          id: 'type-stability-and-code-warntype',
          title: 'Type stability, @code_warntype, and static checking with JET.jl',
          summary:
            'A function is TYPE-STABLE when the concrete type of every local variable and return value is uniquely determined by the concrete types of its input arguments—never by their runtime VALUES. Writing s = 0; for x in xs; s += x; end on a Vector{Float64} starts s as Int64 and flips it to Float64 on iteration 1, introducing a Union{Int64, Float64} instability; fix it with s = zero(eltype(xs)). Run @code_warntype f(args...) (or JET.@report_opt) on every hot function: clean blue concrete types mean C speed, while red Any or yellow Union warnings reveal hidden dynamic dispatch.',
          topics: ['type stability definition & value-dependent traps', 's = zero(eltype(xs)) and oftype(x, 0)', '@code_warntype color-coded inference audit', 'Union splitting (small <= 3) vs Any catastrophe', 'JET.jl static error & optimization linter'],
          snippet: {
            lang: 'julia',
            code: '# Unstable: returns Int64 or Float64 depending on value of x!\nbad_relu(x)  = x > 0 ? x : 0\n# Type-stable: return type always matches typeof(x)!\ngood_relu(x) = x > zero(x) ? x : zero(x)\n# Inspect in REPL: @code_warntype good_relu(3.5)',
            caption: 'Replacing literal 0 with zero(x) keeps return types concrete across Float32, Float64, and Int.',
          },
          practice:
            'Run @code_warntype on three deliberately type-unstable functions (mixed accumulator, Any array, value-dependent return), fix each one until zero yellow/red types remain, and time the speedup.',
        },
        {
          id: 'function-barriers-and-specialization',
          title: 'Function barriers and controlling compiler specialization',
          summary:
            'Real programs inevitably read dynamically typed JSON, CSVs, or heterogeneous Vector{Any} configs where concrete types are only known at runtime. Instead of computing directly on the unstable container in the same function, pass the resolved value into a separate helper function—a FUNCTION BARRIER: Julia pays one tiny dynamic dispatch at the call boundary, then compiles and runs the entire inner loop inside the barrier at 100% concrete static speed! Conversely, mark cold setup or error-formatting helpers with @nospecialize(x) to avoid wasteful compilation time.',
          topics: ['function barrier pattern after dynamic setup', 'isolating Vector{Any} / file-parse dispatch', 'specialization rules for Function & Type args', '::F where {F} forcing closure specialization', '@nospecialize reducing compile latency'],
          snippet: {
            lang: 'julia',
            code: 'function process_dynamic(kind::Symbol, n::Int)\n    buf = kind === :f32 ? rand(Float32, n) : rand(Float64, n)\n    return _sum_squares(buf) # function barrier: single dispatch -> fast specialized loop!\nend\n_sum_squares(xs::AbstractVector{T}) where {T} = sum(abs2, xs)',
            caption: 'Passing a runtime-determined array into _sum_squares triggers full LLVM specialization inside the loop.',
          },
          practice:
            'Benchmark running a 10-million-step loop directly on an unstable Vector{Real} inside one function versus passing each typed column through a function barrier.',
        },
        {
          id: 'zero-allocation-kernels-and-staticarrays',
          title: 'Zero-allocation inner loops and register-resident StaticArrays',
          summary:
            'In iterative PDE solvers, physics engines, or Monte Carlo simulations, allocating even a single small 3-element Vector inside a million-step inner loop triggers thousands of garbage-collection cycles. Eliminate heap allocations completely by (1) preallocating double-buffered work arrays with similar() and updating via .= or mul!, and (2) using StaticArrays.jl (SVector{3, Float64}, SMatrix{3, 3, Float64}) for small fixed-size arrays (<= ~100 elements), which store directly in CPU registers with fully unrolled stack operations and ZERO heap allocations.',
          topics: ['preallocated workspace structs & double buffering', 'in-place .= and mul! avoiding temporaries', 'StaticArrays.jl SVector / SMatrix register layout', 'checking 0 allocations with @allocated', 'avoiding captured mutable closure boxes'],
          snippet: {
            lang: 'julia',
            code: 'function step_heat!(next::Matrix{Float64}, cur::Matrix{Float64}, α::Float64)\n    ny, nx = size(cur)\n    for j in 2:nx-1, i in 2:ny-1\n        next[i, j] = cur[i, j] + α * (cur[i-1,j] + cur[i+1,j] + cur[i,j-1] + cur[i,j+1] - 4cur[i,j])\n    end\n    return next\nend',
            caption: 'Swapping two preallocated matrices (cur, next = next, cur) advances a 2D PDE with zero allocations per step.',
          },
          practice:
            'Implement a 2D heat-diffusion solver swapping two preallocated grids, verify @allocated step_heat!(next, cur, 0.1) == 0 after warm-up, and compare against an allocating slice version.',
        },
        {
          id: 'metaprogramming-ast-and-macros',
          title: 'Homoiconic ASTs, hygienic macros, and @generated functions',
          summary:
            'Like Lisp, Julia represents its own code as first-class Expr and Symbol AST data structures inspectable via Meta.@dump, enabling compile-time macros (@time, @views, @., @inbounds) that transform syntax before type inference runs. Macros are hygienic by default (renaming local variables automatically to avoid clashing with caller variables), so wrap caller-supplied expressions explicitly with esc(ex) when referencing caller bindings. Reserve macros strictly for syntax transformation—never use a macro when a normal function + multiple dispatch solves the problem more composably.',
          topics: ['Expr, Symbol, quote...end, Meta.@dump', 'macro expansion (@macroexpand)', 'macro hygiene and esc() discipline', '@generated functions and purity constraints', 'when multiple dispatch beats macros'],
          snippet: {
            lang: 'julia',
            code: 'macro assert_pos(ex)\n    msg = string(ex, " must be positive")\n    return :( $(esc(ex)) > 0 || throw(ArgumentError($msg)) )\nend\n# Inspect expansion: @macroexpand @assert_pos width',
            caption: 'Macros receive raw unevaluated ASTs (allowing string(ex) diagnostics) and wrap caller symbols in esc().',
          },
          practice:
            'Write a hygienic @timed_result macro returning (value, elapsed_ns) using esc() and time_ns(), inspect its expansion with @macroexpand, and test it inside nested functions without variable capture.',
        },
        {
          id: 'multithreading-tasks-and-atomics',
          title: 'Composable multithreading, Tasks, and avoiding threadid() bugs',
          summary:
            'Launch Julia across all cores with julia -t auto and parallelize cleanly using Threads.@threads or composable task spawning (Threads.@spawn / fetch) backed by Julia\'s work-stealing scheduler. A critical modern Julia pitfall: NEVER index thread-local accumulator arrays by Threads.threadid()! Julia\'s dynamic scheduler migrates tasks across OS threads, causing silent data races—instead partition data into fixed chunks (e.g., via ChunkSplitters.jl or OhMyThreads.jl) where each spawned task owns its own private local accumulator and reduces results cleanly after fetch().',
          topics: ['julia -t auto multi-threaded runtime', 'Threads.@spawn + fetch composable tasks', 'why indexing by Threads.threadid() is a data race!', 'chunked per-task private reductions', 'Threads.Atomic and ReentrantLock'],
          snippet: {
            lang: 'julia',
            code: 'function parallel_sum_sq(xs::Vector{Float64}, nchunks::Int = Threads.nthreads())\n    chunks = Iterators.partition(xs, cld(length(xs), nchunks))\n    tasks = map(chunks) do chunk\n        Threads.@spawn sum(abs2, chunk) # private per-task reduction, race-free!\n    end\n    return sum(fetch, tasks)\nend',
            caption: 'Spawning one task per disjoint partition avoids shared-accumulator races and threadid() migration bugs.',
          },
          practice:
            'Implement a parallel Monte Carlo pi or Mandelbrot sampler using Threads.@spawn over disjoint chunks, verifying exact determinism and scaling across -t 1, -t 2, and -t 4.',
        },
        {
          id: 'simd-inbounds-and-gpu-ecosystems',
          title: '@inbounds, @simd vectorization, and portable GPU kernels',
          summary:
            'Julia inserts bounds checks on array accesses by default for safety, and strict IEEE-754 floating-point non-associativity prevents LLVM from automatically re-ordering floating-point sums into SIMD lanes. Once you prove loop bounds explicitly upfront (with @boundscheck checkbounds(...)), annotating the inner loop with @inbounds @simd unlocks full AVX2/NEON vector instructions—warning: an out-of-bounds @inbounds access causes undefined memory corruption, so always test with --check-bounds=yes in CI! Even better, generic Julia array code extends directly to NVIDIA/AMD/Apple GPUs via CUDA.jl and KernelAbstractions.jl.',
          topics: ['@inbounds with upfront checkbounds() safety', '@simd enabling FP SIMD lane reduction', 'testing CI with --check-bounds=yes', '@fastmath NaN/Inf caveats', 'CUDA.jl & KernelAbstractions.jl GPU computing'],
          snippet: {
            lang: 'julia',
            code: 'function dot_fast(a::Vector{Float64}, b::Vector{Float64})\n    length(a) == length(b) || throw(DimensionMismatch())\n    s = 0.0\n    @inbounds @simd for i in eachindex(a, b)\n        s += a[i] * b[i]\n    end\n    return s\nend',
            caption: 'Validating dimensions before @inbounds @simd lets LLVM emit packed FMA SIMD instructions safely.',
          },
          practice:
            'Inspect @code_llvm debuginfo=:none and @code_native on dot_fast with and without @inbounds @simd to see packed vector FMA instructions appear, and benchmark speedup.',
        },
      ],
      checkpoint:
        'Build a type-stable, zero-allocation 2D stencil or sparse-graph numerical kernel verified clean by @code_warntype, accelerated with @inbounds @simd and race-free Threads.@spawn chunked parallelism, and benchmarked across thread counts.',
    },
    {
      level: 'expert',
      title: 'LLVM/native codegen, BenchmarkTools, AbstractArray interfaces, and C interop',
      goal: 'Audit LLVM IR and assembly, measure steady-state speed accurately, build piracy-free AbstractArray packages with fast precompilation, and call C/Fortran directly.',
      lessons: [
        {
          id: 'compiler-pipeline-code-llvm-and-code-native',
          title: 'Tracing @code_typed, @code_llvm, and @code_native assembly',
          summary:
            'Julia gives you X-ray vision into its entire compilation pipeline right from the REPL: @code_lowered shows desugared SSA form, @code_typed reveals type inference and inlining, @code_llvm debuginfo=:none prints exact LLVM IR, and @code_native syntax=:intel dumps final x86-64 or ARM64 machine code! Inspecting @code_llvm confirms in seconds whether bounds checks vanished, whether a loop auto-vectorized into <4 x double> SIMD ops, and whether any jl_apply_generic dynamic dispatch or jl_gc_pool_alloc heap allocation leaked into a hot path.',
          topics: ['@code_lowered -> @code_typed -> @code_llvm -> @code_native', 'spotting jl_apply_generic & jl_gc_pool_alloc', 'verifying <4 x double> SIMD vectorization in LLVM IR', 'inlining heuristics (@inline / @noinline)', 'InteractiveUtils.code_native(syntax=:intel)'],
          snippet: {
            lang: 'julia',
            code: 'using InteractiveUtils\n\nsq_sum(a::Float64, b::Float64) = a * a + b * b\n# Run in REPL to inspect exact machine instructions:\n# @code_llvm debuginfo=:none sq_sum(1.5, 2.5)\n# @code_native debuginfo=:none syntax=:intel sq_sum(1.5, 2.5)',
            caption: '@code_llvm and @code_native let you verify native code quality without leaving the Julia REPL.',
          },
          practice:
            'Run @code_llvm debuginfo=:none on a dot product with and without @inbounds @simd and verify that bounds-check throw blocks disappear and SIMD vector instructions are emitted.',
        },
        {
          id: 'benchmarktools-and-alloc-profiling',
          title: 'Accurate steady-state benchmarking with BenchmarkTools and Profile',
          summary:
            'Measuring Julia with a single @time call is misleading because the first execution includes JIT compilation time! Use BenchmarkTools.jl (@btime and @benchmark), which warms up compilation, runs calibrated samples, and reports minimum/median times plus exact heap allocations—and ALWAYS interpolate local/global input variables with $ (@btime sum($xs)) so you do not accidentally benchmark dynamic global-variable lookup! For full programs, locate hotspots with Profile.@profile / ProfileView.jl and trace line-by-line bytes with julia --track-allocation=user.',
          topics: ['why first-call @time includes JIT compile time', 'BenchmarkTools @btime & @benchmark', 'mandatory $ interpolation (@btime f($x))', 'Profile.@profile and flamegraphs (ProfileView)', 'julia --track-allocation=user line-level heap audit'],
          snippet: {
            lang: 'julia',
            code: '# using BenchmarkTools\n# xs = rand(100_000)\n# @btime sum($xs)             # $ interpolates xs to avoid global lookup overhead\n# @btime dot_fast($xs, $xs)   # reports min time and exact byte allocations',
            caption: 'Interpolating inputs with $ inside @btime ensures you measure the function, not global scope lookup.',
          },
          practice:
            'Benchmark a function with and without $ interpolation in @btime to observe the global-lookup trap, then profile a multi-step simulation with Profile and --track-allocation=user.',
        },
        {
          id: 'abstractarray-interfaces-and-type-piracy',
          title: 'Custom AbstractArray interfaces and avoiding type piracy',
          summary:
            'Julia\'s ecosystem interoperates so deeply because packages implement shared informal interfaces rather than inheriting concrete classes: subtyping AbstractArray{T,N} and implementing just size, getindex, setindex!, and IndexStyle makes your custom sparse, GPU, or memory-mapped array work automatically with LinearAlgebra, broadcasting, and Statistics! Obey one cardinal law of the ecosystem: NEVER commit TYPE PIRACY—defining a method on a function you do not own (like Base.:+) for types you do not own (like String)—which silently breaks other packages and triggers massive recompilation cascades (method invalidations).',
          topics: ['AbstractArray{T,N} interface (size, getindex, setindex!)', 'IndexLinear() vs IndexCartesian() traits', 'Base.iterate protocol for custom containers', 'BroadcastStyle custom fused broadcasting', 'type piracy and method invalidation discipline'],
          snippet: {
            lang: 'julia',
            code: 'struct ScaledVec{T} <: AbstractVector{T}\n    data::Vector{T}\n    scale::T\nend\nBase.size(v::ScaledVec) = size(v.data)\nBase.IndexStyle(::Type{<:ScaledVec}) = IndexLinear()\nBase.getindex(v::ScaledVec, i::Int) = v.data[i] * v.scale',
            caption: 'Implementing just size, IndexStyle, and getindex gives ScaledVec full array, sum, and broadcast support.',
          },
          practice:
            'Implement a custom lazy AbstractMatrix (such as a Toeplitz or diagonal-scaled view) supporting size, getindex, and IndexStyle, and verify sum, broadcasting, and matrix-vector multiplication work seamlessly.',
        },
        {
          id: 'ttfx-precompilation-and-invalidations',
          title: 'Eliminating TTFX latency: PrecompileTools, invalidations, and sysimages',
          summary:
            'Julia\'s historic pain point—Time-To-First-Execution (TTFX)—has shrunk dramatically thanks to native code caching in pkgimages and PrecompileTools.jl: adding a small @compile_workload block inside your package precompiles representative concrete method calls once at install time so users get instant first runs! Audit package load times and method invalidations (caused by overly broad signatures or type piracy) using SnoopCompile.jl, and for CLI tools or production servers needing <100 ms startup, compile a custom sysimage or standalone bundle via PackageCompiler.jl.',
          topics: ['pkgimage native code caching', 'PrecompileTools.jl (@setup_workload, @compile_workload)', 'method invalidations & SnoopCompile.jl', 'narrowing abstract overloads to stop invalidations', 'PackageCompiler.jl custom sysimages & apps'],
          snippet: {
            lang: 'julia',
            code: 'using PrecompileTools\n\n@setup_workload begin\n    xs = [1.0, 2.0, 3.0]\n    @compile_workload begin\n        dot_fast(xs, xs) # native machine code cached at package precompile time!\n    end\nend',
            caption: '@compile_workload caches compiled native code in the package pkgimage for instant startup.',
          },
          practice:
            'Add a PrecompileTools @compile_workload block to a simulation package and time julia --project=. -e "using MyPkg; ..." cold-start latency before and after.',
        },
        {
          id: 'zero-overhead-ccall-and-interop',
          title: 'Zero-overhead @ccall C/Fortran interop and GC.@preserve',
          summary:
            'Julia calls shared C and Fortran libraries directly at native C function-call speed with ZERO wrapper glue or marshalling overhead via @ccall (for instance calling system libm, BLAS/LAPACK, SQLite, or Rust cdylibs directly). Whenever passing a raw pointer(arr) into C, wrap the call inside GC.@preserve arr begin ... end so Julia\'s garbage collector does not free the backing array mid-call! For data-science teams mixing ecosystems, PythonCall.jl and RCall.jl share array buffers across languages with minimal copying.',
          topics: ['@ccall syntax and C types (Cint, Cdouble, Ptr{Cvoid})', 'zero-overhead C/Fortran/Rust cdylib binding', 'GC.@preserve protecting raw pointers from GC', 'calling BLAS/LAPACK Fortran routines directly', 'PythonCall.jl and RCall.jl ecosystem bridges'],
          snippet: {
            lang: 'julia',
            code: '# Call standard C library hypot directly with zero wrapper code\nc_hypot(x::Float64, y::Float64) = @ccall hypot(x::Cdouble, y::Cdouble)::Cdouble\nprintln(c_hypot(3.0, 4.0)) # 5.0',
            caption: '@ccall compiles directly to a native machine call instruction with zero FFI marshalling overhead.',
          },
          practice:
            'Compile a tiny C or Rust shared library function summing a double array, invoke it from Julia using @ccall wrapped in GC.@preserve, and verify speed and exact results against pure Julia.',
        },
        {
          id: 'scientific-package-engineering-and-ci',
          title: 'Scientific package architecture, Aqua.jl QA, and reproducible archives',
          summary:
            'Production Julia packages follow strict hygiene: scaffold cleanly with PkgTemplates.jl, declare accurate [compat] bounds in Project.toml, run Aqua.jl (Aqua.test_all(MyPkg)) inside test/runtests.jl to catch method ambiguities, type piracy, stale dependencies, and unbound type parameters automatically, and generate versioned docs with Documenter.jl. For scientific papers and experiments, archive both Project.toml and Manifest.toml alongside exact Julia version and RNG seeds so anyone can run Pkg.instantiate() years later and reproduce bit-exact figures.',
          topics: ['PkgTemplates.jl & [compat] SemVer bounds', 'Aqua.jl automated ambiguity & piracy QA', 'Documenter.jl runnable doctests & docs', 'CI testing across Julia LTS and stable', 'archiving Project.toml + Manifest.toml for science'],
          practice:
            'Add Aqua.test_all(MyPkg) to your package\'s test/runtests.jl, resolve every method ambiguity or compat warning it flags, and verify Pkg.instantiate() reproduces your experiment cleanly in a fresh directory.',
        },
      ],
      checkpoint:
        'Deliver a General-registry-grade Julia scientific package featuring a custom AbstractArray or ODE/sparse solver, zero allocations verified by BenchmarkTools, @code_llvm SIMD audit notes, PrecompileTools workload, Aqua.jl passing tests, and a reproducible Manifest.toml benchmark report.',
    },
  ],
  projects: [
    {
      id: 'exact-rational-harmonics-table',
      title: 'Exact Rational musical tuning and harmonic ratio analyzer',
      level: 'foundation',
      pitch:
        'Generate and compare just-intonation, Pythagorean, and 12-tone equal-temperament musical scales using Julia\'s exact Rational{Int64} (//) arithmetic alongside Float64 cent deviations. Package the tool in an isolated Pkg environment with @testset ≈ checks.',
      skills: ['Rational (//) exact arithmetic', 'lazy ranges and comprehensions', 'Pkg and Test stdlib'],
      milestones: [
        'Construct exact rational frequency ratios and reduce them across octaves',
        'Compute cent deviations against equal temperament using fused dot-broadcasting',
        'Verify harmonic identities and edge cases in an isolated Pkg @testset suite',
      ],
    },
    {
      id: 'broadcast-grid-and-stats-cli',
      title: 'Fused-broadcast sensor grid and missing-data summarizer',
      level: 'foundation',
      pitch:
        'Build a Julia CLI script that evaluates 2D coordinate fields with lazy ranges and fused @. broadcasting while summarizing messy numeric series containing missing entries via skipmissing and NamedTuples. Confirm zero untyped global variables slow down execution.',
      skills: ['@. fused broadcasting', 'eachindex and NamedTuples', 'skipmissing and isnothing'],
      milestones: [
        'Generate 2D experiment grids lazily without calling collect() unnecessarily',
        'Compute clean per-axis metrics safely across missing and all-missing slices',
        'Benchmark local-function execution vs untyped global loops cleanly',
      ],
    },
    {
      id: 'multiple-dispatch-dual-autodiff',
      title: 'Generic forward-mode Dual automatic differentiation & Newton solver',
      level: 'core',
      pitch:
        'Implement a parametric Dual{T<:Real} <: Real number type with promote_rule, convert, and elementary math methods so unmodified generic Julia functions yield exact machine-precision derivatives. Build a multi-variable Newton-Raphson root finder powered by Dual.',
      skills: ['multiple dispatch & promote_rule', 'parametric concrete structs', 'generic LinearAlgebra'],
      milestones: [
        'Implement Dual{T} arithmetic, sin/cos/exp/log, and promotion with Real numbers',
        'Compute exact gradients and Jacobians of arbitrary user functions automatically',
        'Verify Newton-Raphson convergence against analytical derivatives using ≈ in Test',
      ],
    },
    {
      id: 'parametric-unit-converter',
      title: 'Zero-overhead parametric physical units and dimensional checker',
      level: 'core',
      pitch:
        'Create a compile-time-specialized physical units library using parametric structs (Quantity{T, Dim}) and multiple dispatch so adding meters to seconds throws an immediate MethodError. Valid unit conversions compile directly down to bare Float64 machine instructions with zero wrapper overhead.',
      skills: ['parametric types & dispatch', 'isbitstype zero-overhead structs', 'Test @test_throws suites'],
      milestones: [
        'Represent dimensions in type parameters so dimensional errors fail on dispatch',
        'Support arithmetic, unit conversion, and array broadcasting cleanly',
        'Verify isbitstype(Quantity{Float64, ...}) == true and test disallowed operations',
      ],
    },
    {
      id: 'column-major-and-view-microscope',
      title: 'Column-major matrix & @views linear-algebra benchmark lab',
      level: 'core',
      pitch:
        'Build a reproducible numerical lab illustrating column-major vs row-major traversal, copying slices vs @views SubArrays, and A \\ b factorizations vs inv(A) * b across matrix sizes. Document exact wall-time, residual-accuracy, and allocation trade-offs.',
      skills: ['column-major cache locality', '@views zero-copy SubArrays', 'LinearAlgebra (lu, cholesky, \\)'],
      milestones: [
        'Verify @view mutations propagate to parents while standard slices copy safely',
        'Compare column-major vs row-major loops and mul! vs allocating * on large matrices',
        'Measure numerical residual error of A \\ b vs inv(A) * b on ill-conditioned matrices',
      ],
    },
    {
      id: 'zero-alloc-2d-heat-stencil',
      title: 'Zero-allocation 2D heat-diffusion PDE solver with @inbounds @simd',
      level: 'advanced',
      pitch:
        'Implement an explicit 2D finite-difference heat-equation solver using double-buffered preallocated matrices, column-major inner loops, @inbounds @simd, and clean boundary conditions. Prove 0 bytes allocated per timestep via @allocated and @code_warntype.',
      skills: ['zero-allocation double buffering', '@code_warntype type stability', '@inbounds @simd loops'],
      milestones: [
        'Implement both a naive slicing reference solver and a zero-alloc preallocated solver',
        'Verify bit-identical temperatures and confirm @allocated step!(...) == 0',
        'Audit @code_warntype and @code_llvm to confirm concrete types and SIMD instructions',
      ],
    },
    {
      id: 'thread-safe-parallel-mandelbrot',
      title: 'Race-free multi-threaded orbit and Mandelbrot/Julia set renderer',
      level: 'advanced',
      pitch:
        'Classify millions of complex-plane orbits in parallel across CPU cores using Threads.@spawn over disjoint chunks (never indexing by Threads.threadid()), writing into a preallocated Matrix{UInt16} and rendering PNG/PPM output. Measure multi-core scaling cleanly.',
      skills: ['Threads.@spawn chunked parallelism', 'Complex{Float64} tight loops', 'zero-race reductions'],
      milestones: [
        'Partition image columns across Threads.@spawn tasks with zero shared mutable state',
        'Verify bit-for-bit identical output across -t 1, -t 2, -t 4, and -t 8 runs',
        'Measure speedup and tune dynamic chunk granularity for uneven escape-time regions',
      ],
    },
    {
      id: 'type-stable-sparse-graph-solver',
      title: 'Type-stable SparseArrays Dijkstra & PageRank network engine',
      level: 'advanced',
      pitch:
        'Analyze large sparse networks (100,000+ nodes) using SparseArrays CSC storage, function barriers after dynamic graph loading, and zero-allocation power-iteration PageRank plus shortest-path routing. Profile memory and warm execution time thoroughly.',
      skills: ['SparseArrays CSC traversal', 'function barriers', 'BenchmarkTools & Profile'],
      milestones: [
        'Load graphs cleanly through a function barrier into concrete CSC SparseMatrixCSC',
        'Implement preallocated mul!-based PageRank and priority-queue shortest paths',
        'Validate small graphs analytically and benchmark warm runtime + allocations with @btime',
      ],
    },
    {
      id: 'custom-abstractarray-and-llvm-audit-pkg',
      title: 'Custom AbstractArray & @ccall native library audited in LLVM IR',
      level: 'expert',
      pitch:
        'Build a piracy-free Julia package defining a custom lazy AbstractMatrix (such as a block-banded or Toeplitz matrix) plus a @ccall C/Fortran kernel guarded by GC.@preserve. Accompany the release with @code_llvm/@code_native audits and passing Aqua.jl QA checks.',
      skills: ['AbstractArray interface', '@ccall and GC.@preserve', '@code_llvm / @code_native & Aqua.jl'],
      milestones: [
        'Implement size, getindex, IndexStyle, and fast specialized mul! without type piracy',
        'Bind a C shared library kernel via @ccall + GC.@preserve and verify parity',
        'Pass Aqua.test_all and publish @code_llvm + BenchmarkTools ($ interpolated) results',
      ],
    },
    {
      id: 'precompiled-ode-or-mcmc-simulation-pkg',
      title: 'General-ready precompiled scientific simulation package',
      level: 'expert',
      pitch:
        'Deliver a complete, extensible Runge-Kutta ODE or Hamiltonian Monte Carlo simulation package using StaticArrays, PrecompileTools @compile_workload for fast TTFX, and Documenter-ready docstrings. Archive reproducible Project.toml and Manifest.toml experiment scripts for clean rebuilds.',
      skills: ['StaticArrays zero-alloc ODE/MCMC', 'PrecompileTools TTFX tuning', 'Pkg reproducibility & Aqua.jl'],
      milestones: [
        'Design clean multiple-dispatch problem/integrator interfaces accepting Dual numbers too',
        'Add PrecompileTools workloads and measure cold-start TTFX reduction accurately',
        'Verify numerical convergence order, Aqua.jl hygiene, and clean Pkg.instantiate() rebuilds',
      ],
      stretch: 'Run the exact same generic ensemble kernel on a GPU via CUDA.jl or KernelAbstractions.jl.',
    },
  ],
  books: [
    {
      title: 'Think Julia: How to Think Like a Computer Scientist',
      author: 'Ben Lauwens and Allen B. Downey',
      kind: 'book',
      free: true,
      url: 'https://benlauwens.github.io/ThinkJulia.jl/latest/book.html',
      note: 'Approachable, well-paced foundation teaching core Julia thinking, functions, types, and recursion.',
    },
    {
      title: 'Julia High Performance (2nd Edition)',
      author: 'Avik Sengupta',
      kind: 'book',
      note: 'Practical deep dive into type stability, LLVM codegen inspection, SIMD, allocations, and parallelism.',
    },
    {
      title: 'Hands-On Design Patterns and Best Practices with Julia',
      author: 'Tom Kwong',
      kind: 'book',
      note: 'Shows how to architect composable Julia packages using multiple dispatch, traits, macros, and interfaces.',
    },
    {
      title: 'Julia Data Science',
      author: 'Jose Storopoli, Rik Huijzer, and Lazaro Alonso',
      kind: 'book',
      free: true,
      url: 'https://juliadatascience.io/',
      note: 'Clear, modern introduction to DataFrames.jl, Makie.jl visualization, and scientific workflows.',
    },
  ],
  resources: [
    {
      title: 'Julia Official Manual & Performance Tips',
      url: 'https://docs.julialang.org/en/v1/',
      kind: 'docs',
      free: true,
      note: 'Authoritative language documentation—the Performance Tips chapter is mandatory reading for every Julia engineer.',
    },
    {
      title: 'Modern Julia Workflows',
      url: 'https://modernjuliaworkflows.org/',
      kind: 'docs',
      free: true,
      note: 'Community-maintained engineering guide covering juliaup, Revise.jl, JET.jl, Aqua.jl, and packaging.',
    },
    {
      title: 'Pkg.jl Official Documentation',
      url: 'https://pkgdocs.julialang.org/v1/',
      kind: 'docs',
      free: true,
      note: 'Complete guide to environments, Project.toml, Manifest.toml, artifacts, and package development.',
    },
    {
      title: 'JuliaHub Package Registry',
      url: 'https://juliahub.com/ui/Packages',
      kind: 'tool',
      free: true,
      note: 'Searchable catalog and documentation browser for the entire Julia General package registry.',
    },
    {
      title: 'Exercism Julia Track',
      url: 'https://exercism.org/tracks/julia',
      kind: 'practice',
      free: true,
      note: 'Progressive exercises with automated Test suites and mentoring on idiomatic multiple dispatch.',
    },
  ],
}
