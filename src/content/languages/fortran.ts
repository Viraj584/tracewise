import type { Language } from '../schema'

export const language: Language = {
  id: 'fortran',
  name: 'Fortran',
  family: 'scientific',
  year: 1957,
  creators: 'John Backus and the IBM FORTRAN team (evolved through Fortran 90, 2008, 2018, and 2023)',
  paradigms: ['imperative', 'array-oriented', 'parallel (PGAS/coarrays)', 'modular', 'object-oriented'],
  typing: 'static, strong, explicit-kind',
  usedFor: [
    'weather, climate, and atmospheric simulation',
    'computational fluid dynamics and quantum chemistry',
    'exascale HPC clusters with coarrays, OpenMP, and MPI',
    'foundational linear algebra libraries (BLAS, LAPACK, SciPy kernels)',
  ],
  tagline: 'Write multidimensional array math with built-in PGAS parallelism and near-metal HPC vectorization.',
  hello: {
    lang: 'fortran-free-form',
    code: 'program hello\n  implicit none\n  print *, "Hello from Modern Fortran"\nend program hello',
  },
  visual: 'cache-hit',
  related: ['c', 'cpp', 'julia', 'matlab', 'cuda'],
  stages: [
    {
      level: 'foundation',
      title: 'Modern free-form Fortran, kinds, control flow, and I/O',
      goal: 'Build and run Fortran 2018 programs with gfortran and fpm using explicit kinds, structured loops, and error-checked file I/O.',
      lessons: [
        {
          id: 'fpm-gfortran-and-implicit-none',
          title: 'fpm, gfortran, free-form source, and implicit none',
          summary:
            'Forget 1970s punched-card column rules: modern Fortran (.f90/.f95/.f08) uses free-form syntax and ships with fpm (Fortran Package Manager) alongside gfortran, Intel ifx, and LLVM flang. Always put implicit none at the top of every program and module—without it, Fortran silently invents implicit INTEGER variables for any misspelled name starting with I–N and REAL for everything else, causing notorious bugs. Compile daily with -Wall -Wextra -fcheck=all -fimplicit-none during development.',
          topics: ['fpm new / fpm run / fpm test', 'gfortran flags (-Wall -fcheck=all -O3)', 'implicit none mandatory discipline', 'free-form .f90 syntax and line continuation (&)', 'case-insensitive identifiers and clean conventions'],
          snippet: {
            lang: 'fortran-free-form',
            code: 'program grid_info\n  use iso_fortran_env, only: int32, real64\n  implicit none\n  integer(int32), parameter :: nx = 128\n  real(real64) :: dx = 1.0_real64 / real(nx, real64)\n  print "(A,I0,A,ES12.4)", "nx=", nx, " dx=", dx\nend program grid_info',
            caption: 'Combine implicit none, iso_fortran_env kinds, and parameter constants in every modern program.',
          },
          practice:
            'Initialize a project with fpm new grid_demo, remove implicit none temporarily to observe a typo silently compiling, restore implicit none, and verify -Wall -fcheck=all catches every issue.',
        },
        {
          id: 'explicit-kinds-and-literal-precision',
          title: 'Portable numeric kinds and literal precision suffixes',
          summary:
            'Never use bare REAL or non-standard REAL*8 in portable scientific code—import int32, int64, real32, and real64 from the standard iso_fortran_env module (or use selected_real_kind). A classic Fortran pitfall is writing real(real64) :: x = 0.1 without a kind suffix: 0.1 is parsed as single precision (~7 digits) and then promoted with garbage trailing bits! Always suffix double literals (0.1_real64 or 0.1_wp with a shared wp working-precision parameter).',
          topics: ['iso_fortran_env (int32, int64, real32, real64)', 'shared working-precision parameter (wp)', 'literal kind suffixes (0.1_real64)', 'complex(real64) native complex arithmetic', 'integer division truncation traps'],
          snippet: {
            lang: 'fortran-free-form',
            code: 'use iso_fortran_env, only: wp => real64\nreal(wp), parameter :: pi = acos(-1.0_wp)\nreal(wp) :: bad_tenth  = 0.1       ! single-precision truncation!\nreal(wp) :: good_tenth = 0.1_wp    ! full 53-bit IEEE 754 precision',
            caption: 'Aliasing wp => real64 lets you switch an entire solver between real32 and real64 cleanly.',
          },
          practice:
            'Print 0.1_real64 - real(0.1, real64) with format ES22.14 to see single-precision truncation error directly, then write a tiny complex-number impedance calculator using complex(real64).',
        },
        {
          id: 'structured-control-flow-and-loops',
          title: 'Structured do loops, select case, block, and labeled exits',
          summary:
            'Modern Fortran provides clean structured blocks—if / else if / else, select case (supporting ranges like case (1:10)), counted do loops (inclusive upper bound, optional stride), do while, and Fortran 2008 block ... end block scopes for local variables. Labeled loops let exit outer or cycle outer break cleanly out of nested grid sweeps without goto statements. Never mutate a do-loop index variable inside the loop body—the standard forbids it.',
          topics: ['counted do loops (start, stop, step)', 'select case with ranges and strings', 'labeled exit and cycle for nested loops', 'Fortran 2008 block local scopes', 'logical operators (.and., .or., .not., ==, /=)'],
          snippet: {
            lang: 'fortran-free-form',
            code: 'integer :: i, j\nouter: do j = 1, 5\n  do i = 1, 5\n    if (i * j > 12) exit outer\n  end do\nend do outer',
            caption: 'Named loops make early exit from 2D and 3D grid searches clear and goto-free.',
          },
          practice:
            'Write a prime sieve and a select case classifier for Reynolds-number flow regimes using labeled loops and a block scope for temporary swap variables.',
        },
        {
          id: 'intrinsic-math-and-1d-arrays',
          title: 'First-class arrays, whole-array ops, and constructors',
          summary:
            'Arrays are the heart of Fortran: you can declare custom lower bounds (real(wp) :: u(0:n+1) for ghost cells!), initialize with square-bracket constructors and implied-do loops ([(real(i, wp), i = 1, 10)]), and add, multiply, or apply elemental math functions (sin, exp, sqrt) across whole arrays in a single expression. Remember that Fortran arrays default to 1-based indexing unless you explicitly specify a lower bound like 0:n.',
          topics: ['1-based default vs custom lower bounds (0:n+1)', 'array constructors [ ... ] and implied-do loops', 'whole-array elementwise expressions', 'elemental math intrinsics (sin, exp, abs)', 'where / elsewhere masked assignments'],
          snippet: {
            lang: 'fortran-free-form',
            code: 'integer :: i\nreal(wp) :: x(5), y(5)\nx = [(0.25_wp * i, i = 0, 4)]\nwhere (x > 0.0_wp)\n  y = sin(x) / x\nelsewhere\n  y = 1.0_wp\nend where',
            caption: 'Whole-array expressions and where blocks express branchless math clearly without manual index clutter.',
          },
          practice:
            'Evaluate sinc(x) = sin(x)/x over a 101-point grid from -10 to 10 using an implied-do constructor and a where/elsewhere block to handle x == 0 safely.',
        },
        {
          id: 'formatted-io-newunit-and-iostat',
          title: 'Safe file I/O with newunit, iostat, and format descriptors',
          summary:
            'Legacy Fortran code hard-coded magic integer unit numbers (open(unit=17, ...)) that collided across libraries; modern Fortran 2008 provides open(newunit=u, ...) to allocate a unique unit safely. Always capture iostat=ios and iomsg=msg on open and read calls, checking is_iostat_end(ios) to separate normal EOF from malformed rows or missing files. Master edit descriptors (I0, F10.4, ES14.6, A) and check for asterisk overflow (****) when fields are too narrow.',
          topics: ['open(newunit=u, status=..., action=...)', 'iostat, iomsg, and is_iostat_end', 'format descriptors (I0, F, ES, G, A)', 'internal I/O (reading/writing strings)', 'avoiding hard-coded unit numbers'],
          snippet: {
            lang: 'fortran-free-form',
            code: 'use iso_fortran_env, only: iostat_end\ninteger :: u, ios\nreal(wp) :: val\nopen(newunit=u, file="rain.dat", status="old", action="read", iostat=ios)\nif (ios /= 0) error stop "cannot open rain.dat"\ndo\n  read(u, *, iostat=ios) val\n  if (ios == iostat_end) exit\n  if (ios /= 0) error stop "malformed numeric row"\nend do\nclose(u)',
            caption: 'newunit + iostat + iostat_end cleanly distinguishes EOF from bad data without magic unit numbers.',
          },
          practice:
            'Write a CSV/whitespace telemetry reader using newunit and iostat that counts valid rows, reports the exact line number of any malformed float, and prints formatted summary statistics.',
        },
        {
          id: 'debugging-bounds-and-error-stop',
          title: 'Runtime bounds checks, IEEE NaN trapping, and error stop',
          summary:
            'Fortran compilers catch entire classes of numerical bugs early when you enable runtime diagnostics: gfortran -fcheck=all -finit-real=snan -ffpe-trap=invalid,zero,overflow initializes uninitialized floats to signaling NaNs and aborts the exact line where a division by zero or out-of-bounds index occurs. Use Fortran 2008/2018 error stop "message" to terminate with a non-zero OS exit code across both serial executables and parallel coarray images.',
          topics: ['-fcheck=bounds,all runtime verification', '-finit-real=snan catching uninitialized reads', '-ffpe-trap=invalid,zero,overflow FPE traps', 'error stop vs stop exit codes', 'backtraces with -g -fbacktrace'],
          practice:
            'Intentionally read an uninitialized real(wp) and index past an array bound, compile with gfortran -g -fcheck=all -finit-real=snan -ffpe-trap=invalid -fbacktrace, and inspect the resulting stack trace.',
        },
      ],
      checkpoint:
        'Build an fpm project compiled with -Wall -fcheck=all that reads a tabular coordinate/measurement file via newunit/iostat, computes masked array transforms in real64, and writes a cleanly formatted report.',
    },
    {
      level: 'core',
      title: 'Modules, multidimensional arrays, allocatables, and derived types',
      goal: 'Architect modular Fortran libraries using explicit interfaces, assumed-shape arrays, allocatable state, derived types, and binary stream I/O.',
      lessons: [
        {
          id: 'modules-explicit-interfaces-and-intent',
          title: 'Modules, visibility, explicit interfaces, and intent contracts',
          summary:
            'Never place standalone external subroutines outside modules—putting procedures inside a module automatically gives callers an explicit interface so the compiler verifies argument types, ranks, and shapes at compile time. Default every module to private and expose only its public API, import dependencies with use mod, only: sym, and declare intent(in), intent(out), or intent(inout) on every dummy argument. Mark side-effect-free routines pure or elemental so callers can use them safely inside array expressions and do concurrent loops.',
          topics: ['module / contains / private / public', 'use mod, only: ... explicit imports', 'intent(in), intent(out), intent(inout)', 'pure and elemental procedures', 'assumed-shape dummy arrays (x(:,:))'],
          snippet: {
            lang: 'fortran-free-form',
            code: 'module vec_ops\n  use iso_fortran_env, only: wp => real64\n  implicit none\n  private\n  public :: l2_norm\ncontains\n  pure function l2_norm(v) result(res)\n    real(wp), intent(in) :: v(:)\n    real(wp) :: res\n    res = sqrt(sum(v * v))\n  end function l2_norm\nend module vec_ops',
            caption: 'Explicit module interfaces with assumed-shape v(:) and pure let the compiler check rank and optimize freely.',
          },
          practice:
            'Refactor a single-file script into two modules (geometry_mod and stats_mod) with private defaults, pure/elemental functions, and explicit only imports.',
        },
        {
          id: 'multidimensional-slices-and-reductions',
          title: 'Multidimensional array sections, reshape, and dim reductions',
          summary:
            'Fortran excels at rank-N arrays (up to rank 15 in Fortran 2018): slice sub-grids with start:stop:stride notation (grid(2:nx-1, 2:ny-1) for interior stencil points), collapse specific axes with sum(a, dim=1), maxval, minloc, and pack, and perform linear algebra with matmul and dot_product. A common mistake is forgetting that passing a slice resets its lower bound to 1 inside an assumed-shape dummy argument unless you declare real(wp), intent(in) :: a(0:, 0:).',
          topics: ['multidimensional slicing and strides', 'dim= reductions (sum, product, any, all, maxloc)', 'reshape, transpose, pack, merge, cshift', 'matmul and dot_product intrinsics', 'lower-bound remapping in assumed-shape dummies'],
          snippet: {
            lang: 'fortran-free-form',
            code: 'real(wp) :: u(0:5, 0:5), lap(1:4, 1:4)\n! 5-point 2D Laplacian stencil in one array expression:\nlap = u(0:3, 1:4) + u(2:5, 1:4) + u(1:4, 0:3) + u(1:4, 2:5) - 4.0_wp * u(1:4, 1:4)',
            caption: 'Array sections express finite-difference stencils cleanly while staying directly vectorizable.',
          },
          practice:
            'Implement a 2D 5-point heat-diffusion step using array sections, verify row/column sum reductions with dim=1 and dim=2, and compare against explicit nested loops.',
        },
        {
          id: 'allocatable-arrays-and-move-alloc',
          title: 'Allocatable arrays, automatic cleanup, and move_alloc',
          summary:
            'Prefer allocatable over pointer for 95% of dynamic arrays in modern Fortran: allocatable arrays have guaranteed single ownership, never alias other arrays (preserving aggressive vectorization!), automatically deallocate when leaving scope with zero memory leaks, and support Fortran 2003 automatic (re)allocation on assignment. When swapping double-buffered simulation grids (u and u_next) or resizing a buffer, use call move_alloc(from=u_next, to=u) to transfer ownership in O(1) without copying a single byte.',
          topics: ['allocatable vs pointer aliasing guarantees', 'allocate(a(n, m), source=0.0_wp, stat=st)', 'automatic scope-exit deallocation (RAII)', 'O(1) buffer transfer with move_alloc', 'deferred-length character(len=:), allocatable'],
          snippet: {
            lang: 'fortran-free-form',
            code: 'real(wp), allocatable :: cur(:,:), nxt(:,:)\nallocate(cur(nx, ny), source=0.0_wp)\nallocate(nxt(nx, ny), source=0.0_wp)\n! After computing nxt from cur:\ncall move_alloc(from=nxt, to=cur) ! O(1) pointer swap, cur old memory freed',
            caption: 'move_alloc eliminates expensive full-grid copies when replacing buffers or growing dynamic arrays.',
          },
          practice:
            'Write a dynamic vector-growth helper using move_alloc and a deferred-length character(len=:), allocatable string splitter, verifying zero leaks under Valgrind.',
        },
        {
          id: 'derived-types-and-type-bound-procedures',
          title: 'Derived types, constructors, type-bound procedures, and OOP',
          summary:
            'Modern Fortran supports encapsulation and object-oriented design through derived types with private components, generic structure-constructor overloads, type-bound procedures (call grid%step(dt)), single inheritance (extends), and deferred abstract methods. Use OOP at the coarse level—modeling a Mesh, Solver, or BoundaryCondition—while keeping inner numeric arrays flat and contiguous inside those types so you never pay dynamic-dispatch overhead inside a tight stencil loop.',
          topics: ['type definitions with private fields', 'type-bound procedures (pass(self))', 'extends inheritance and class(T) polymorphism', 'final subroutines for deterministic cleanup', 'coarse-grained OOP + flat contiguous array internals'],
          snippet: {
            lang: 'fortran-free-form',
            code: 'type :: grid_t\n  integer :: nx = 0\n  real(wp), allocatable :: temp(:)\ncontains\n  procedure :: init => grid_init\n  procedure :: mean_temp => grid_mean\nend type grid_t',
            caption: 'Coarse derived types encapsulate simulation state cleanly without sacrificing flat-array cache locality.',
          },
          practice:
            'Create a Field2D derived type with init, step, and norm type-bound procedures and an abstract BoundaryCondition class with PeriodicBC and DirichletBC extensions.',
        },
        {
          id: 'submodules-and-compilation-firewalls',
          title: 'Submodules, generic interfaces, and avoiding rebuild cascades',
          summary:
            'In large Fortran codebases, editing one line inside a core module body regenerates its .mod file and triggers an expensive rebuild cascade across hundreds of dependent files. Fortran 2008 submodules solve this cleanly: keep only public types and module procedure interfaces in the parent module, and move all implementation bodies into a separate submodule (submodule (parent) child). Also use interface blocks to overload one generic name (e.g., solve) across real32 and real64 implementations.',
          topics: ['Fortran 2008 submodule (parent) syntax', 'module procedure interface declarations', 'eliminating .mod recompilation cascades', 'generic procedure overloading (interface name)', 'operator overloading (interface operator(+))'],
          practice:
            'Split a linear-solver module into a parent interface module and two submodules (one for real32, one for real64) exposed behind one generic solve interface.',
        },
        {
          id: 'binary-streams-and-namelist-config',
          title: 'Unformatted stream I/O and namelist simulation configs',
          summary:
            'Text I/O is orders of magnitude too slow for multi-gigabyte simulation snapshots. Use access="stream", form="unformatted" (Fortran 2003) to read and write flat raw binary files compatible with C, Python NumPy, and ParaView without Fortran\'s legacy hidden record-length headers. For experiment input parameters, built-in namelist files let scientists tweak dt, nx, and output paths in plain text with zero external parser dependencies.',
          topics: ['unformatted access="stream" binary I/O', 'sequential unformatted record markers vs raw streams', 'namelist configuration files', 'endianness awareness (convert="big_endian")', 'NetCDF / HDF5 ecosystem overview for HPC outputs'],
          snippet: {
            lang: 'fortran-free-form',
            code: 'integer :: u\nreal(wp) :: grid(64, 64)\nopen(newunit=u, file="snapshot.bin", access="stream", &\n     form="unformatted", status="replace", action="write")\nwrite(u) grid\nclose(u)',
            caption: 'access="stream" writes raw contiguous IEEE bytes readable directly via numpy.fromfile(..., dtype=np.float64).',
          },
          practice:
            'Write a simulation config loader using namelist plus a binary snapshot writer using access="stream", and verify byte-exact decoding in a 5-line Python or Fortran reader.',
        },
      ],
      checkpoint:
        'Build a multi-module fpm library with submodules, a Grid2D derived type using allocatable buffers and move_alloc, namelist configuration, and raw stream binary snapshot export.',
    },
    {
      level: 'advanced',
      title: 'Fortran 2018 coarrays, do concurrent, OpenMP, and C/Python interop',
      goal: 'Parallelize kernels across shared memory, GPUs, and distributed nodes with do concurrent, OpenMP, and Fortran 2018 coarrays, and bridge seamlessly to C, Python, and BLAS/LAPACK.',
      lessons: [
        {
          id: 'fortran-2018-coarrays-and-pgas',
          title: 'Fortran 2018 coarrays, images, sync, and collective reductions',
          summary:
            'Fortran is unique among mainstream HPC languages because distributed-memory Partitioned Global Address Space (PGAS) parallelism is built directly into the ISO standard (Fortran 2008/2018). Running a coarray program launches multiple asynchronous images (this_image() of num_images()); square brackets (halo(1)[left_img]) perform one-sided remote memory reads/writes across cluster nodes, coordinated by sync all, sync images, or lock-free events, while Fortran 2018 adds collective routines (co_sum, co_min, co_max, co_broadcast) and teams for hierarchical work decomposition. Compile and run locally with OpenCoarrays (caf / cafrun -n 4) or Intel ifx -coarray.',
          topics: ['codimensions [*] and remote indexing [img]', 'this_image() and num_images()', 'sync all vs targeted sync images([...])', 'Fortran 2018 collectives (co_sum, co_max, co_broadcast)', 'Fortran 2018 teams and OpenCoarrays (caf/cafrun)'],
          snippet: {
            lang: 'fortran-free-form',
            code: 'program coarray_pi\n  use iso_fortran_env, only: wp => real64\n  implicit none\n  integer :: me, nimg\n  real(wp) :: local_sum\n  me = this_image(); nimg = num_images()\n  local_sum = real(me, wp) / real(nimg, wp)\n  call co_sum(local_sum, result_image=1)\n  if (me == 1) print *, "Global sum:", local_sum\nend program coarray_pi',
            caption: 'Standard Fortran 2018 co_sum aggregates across all images with zero MPI boilerplate.',
          },
          practice:
            'Write a 1D heat-equation domain decomposition using allocatable coarrays with left/right halo exchanges via sync images and global residual checking via co_max, testing on 1, 2, and 4 images.',
        },
        {
          id: 'do-concurrent-and-gpu-offload',
          title: 'do concurrent locality specifiers and portable GPU offload',
          summary:
            'Fortran 2018/2023 do concurrent tells the compiler that loop iterations have zero cross-iteration dependencies and may execute in any order—across SIMD lanes, CPU threads, or even GPUs (for example with nvfortran -stdpar=gpu or ifx -fopenmp-targets)! Always add Fortran 2018 locality specifiers (local(tmp) shared(a, b) default(none)) and Fortran 2023 reduce(+: total) so the compiler catches accidental loop-carried race conditions at compile time.',
          topics: ['do concurrent independence contract', 'Fortran 2018 locality (local, local_init, shared, default(none))', 'Fortran 2023 reduce(+: s) clause', 'automatic CPU/GPU parallelization (-stdpar)', 'verifying zero loop-carried dependencies'],
          snippet: {
            lang: 'fortran-free-form',
            code: 'do concurrent (j = 1:ny, i = 1:nx) shared(u, v, dt) local(flux)\n  flux = 0.5_wp * (u(i, j) + v(i, j))\n  v(i, j) = v(i, j) + dt * flux\nend do',
            caption: 'Explicit shared/local clauses document data safety and enable multi-core and GPU offloading cleanly.',
          },
          practice:
            'Convert a 2D array update loop to do concurrent with default(none), explicit shared/local clauses, and verify identical results against the serial loop across multiple grid sizes.',
        },
        {
          id: 'openmp-shared-memory-and-offload',
          title: 'OpenMP directives: parallel loops, reductions, and tasking',
          summary:
            'OpenMP remains the workhorse for shared-memory multicore and accelerator parallelism in Fortran (-fopenmp). Always pair !$omp parallel do default(none) shared(...) private(...) reduction(+: acc) so missing private variables fail compilation instead of introducing nondeterministic data races. Watch out for NUMA first-touch placement on multi-socket servers: initialize large arrays in parallel with the same loop schedule used by the solver so pages land in the local socket\'s RAM.',
          topics: ['!$omp parallel do default(none) and reduction', 'schedule(static | dynamic | guided) load balancing', '!$omp simd for explicit vectorization hints', 'NUMA first-touch page initialization', 'OpenMP target offload to GPUs'],
          snippet: {
            lang: 'fortran-free-form',
            code: '!$omp parallel do default(none) shared(a, b, n) private(i) reduction(+: dot)\ndo i = 1, n\n  dot = dot + a(i) * b(i)\nend do\n!$omp end parallel do',
            caption: 'default(none) prevents accidental shared-variable races on loop temporaries.',
          },
          practice:
            'Parallelize a 2D Jacobi or Monte Carlo kernel with OpenMP, measure strong scaling from OMP_NUM_THREADS=1 to 8, and test how static vs dynamic scheduling behaves on irregular work.',
        },
        {
          id: 'iso-c-binding-and-python-interop',
          title: 'ISO_C_BINDING: rock-solid C, C++, and Python/NumPy interop',
          summary:
            'Modern Fortran powers much of SciPy and R under the hood via the standard iso_c_binding module, which replaces brittle compiler-specific underscore-mangling hacks with exact bind(C, name="...") ABI contracts, portable types (c_int, c_double, c_size_t, c_ptr), and the value attribute for C pass-by-value scalars. Remember two crucial boundary rules: C arrays are row-major while Fortran arrays are column-major (transposed indices!), and C strings require explicit c_null_char termination.',
          topics: ['iso_c_binding (c_int, c_double, c_bool, c_ptr)', 'bind(C, name="...") symbol matching', 'value attribute vs pointer-by-reference default', 'c_f_pointer and c_loc zero-copy buffer sharing', 'calling Fortran kernels from Python via ctypes / f2py'],
          snippet: {
            lang: 'fortran-free-form',
            code: 'subroutine saxpy_c(n, a, x, y) bind(C, name="saxpy_c")\n  use iso_c_binding, only: c_int, c_double\n  implicit none\n  integer(c_int), value :: n\n  real(c_double), value :: a\n  real(c_double), intent(in)    :: x(n)\n  real(c_double), intent(inout) :: y(n)\n  y = a * x + y\nend subroutine saxpy_c',
            caption: 'bind(C) plus value exports a clean C ABI callable from C, Rust, Julia, or Python ctypes with zero glue.',
          },
          practice:
            'Compile a bind(C) Fortran shared library (.so) implementing a numerical integrator or matrix kernel, call it from both a 15-line C driver and Python ctypes with NumPy Fortran-ordered arrays, and verify exact results.',
        },
        {
          id: 'blas-lapack-and-scientific-libraries',
          title: 'Linking BLAS, LAPACK, FFTW, and Fortran stdlib',
          summary:
            'Never hand-write dense matrix multiplication or LU factorization for production workloads—vendor-tuned BLAS/LAPACK implementations (OpenBLAS, Intel MKL, Apple Accelerate) achieve 10x–50x higher FLOP/s through cache-blocked AVX/NEON microkernels. Understand BLAS level 1/2/3 arithmetic intensity, LAPACK workspace queries (lwork = -1), and modern Fortran interfaces like stdlib and fpm dependency declarations that replace cryptic 12-argument Fortran 77 calls safely.',
          topics: ['BLAS Level 1/2/3 (daxpy, dgemv, dgemm)', 'LAPACK solvers (dgesv, dsyev, dgesvd) and workspace queries', 'linking OpenBLAS / MKL in fpm.toml', 'leading dimension (LDA) parameter semantics', 'fortran-lang stdlib algorithms and sorting'],
          practice:
            'Solve a 1000x1000 linear system using LAPACK dgesv (or multiply matrices with dgemm) linked via OpenBLAS, comparing wall time and residual ||Ax - b|| against a naive triple loop.',
        },
        {
          id: 'abstract-interfaces-and-procedure-pointers',
          title: 'Abstract interfaces, procedure arguments, and callback solvers',
          summary:
            'Reusable numerical libraries—ODE integrators (RK4), root finders (Brent/Newton), and quadrature rules—accept user-supplied mathematical functions cleanly via abstract interface blocks and procedure(integrand_if) dummy arguments or procedure pointers. Passing closures or parameters safely without global module variables is achieved by pairing a pure procedure interface with an extensible context derived type (class(params_t), intent(in)).',
          topics: ['abstract interface function signatures', 'procedure(iface) dummy arguments', 'procedure pointers inside derived types', 'passing user context via class(params_t) without globals', 'generic RK4 / quadrature library design'],
          snippet: {
            lang: 'fortran-free-form',
            code: 'abstract interface\n  pure function rhs_if(t, y) result(dydt)\n    import :: wp\n    real(wp), intent(in) :: t, y(:)\n    real(wp) :: dydt(size(y))\n  end function rhs_if\nend interface',
            caption: 'import :: wp brings host-scope kind parameters cleanly into an abstract interface.',
          },
          practice:
            'Write a reusable fourth-order Runge-Kutta (RK4) integrator accepting any system of ODEs through an abstract interface, and test it on both a harmonic oscillator and the Lorenz attractor.',
        },
      ],
      checkpoint:
        'Build a parallel 2D PDE solver offering both OpenMP and Fortran 2018 coarray backends, a bind(C) shared library callable from Python/C, and LAPACK validation.',
    },
    {
      level: 'expert',
      title: 'Column-major cache tuning, vectorization, MPI/HPC, and numerical rigor',
      goal: 'Optimize HPC kernels for cache hierarchy and SIMD vectorization, scale across clusters with mpi_f08 and coarrays, audit IEEE numerical stability, and ship fpm packages.',
      lessons: [
        {
          id: 'column-major-layout-and-cache-blocking',
          title: 'Column-major memory layout, stride-1 access, and cache tiling',
          summary:
            'Fortran stores multidimensional arrays in column-major order: A(1,1), A(2,1), A(3,1), ... are contiguous in RAM, so the FIRST index must ALWAYS be the innermost loop! Looping over j inside i strides across columns, thrashing L1/L2 cache lines and killing hardware prefetchers—often causing a 5x–15x slowdown on large 3D grids. For stencil and matrix kernels larger than L2/L3 cache, apply loop tiling (cache blocking) and structure-of-arrays (SoA) layouts so every loaded 64-byte cache line does maximum useful work.',
          topics: ['column-major stride-1 innermost loop rule', 'cache line utilization and hardware prefetching', 'loop blocking / tiling for L1/L2/L3 caches', 'Structure of Arrays (SoA) vs Array of Structures (AoS)', 'roofline model: memory-bound vs compute-bound kernels'],
          snippet: {
            lang: 'fortran-free-form',
            code: '! FAST: stride-1 along first index i (column-major contiguous)\ndo j = 1, ny\n  do i = 1, nx\n    c(i, j) = a(i, j) + alpha * b(i, j)\n  end do\nend do',
            caption: 'Putting i innermost yields contiguous cache-line loads and automatic AVX/NEON SIMD vectorization.',
          },
          practice:
            'Benchmark identical 4096x4096 matrix updates with i-innermost vs j-innermost loops using system_clock and perf stat -e cache-misses,L1-dcache-load-misses, recording the speedup.',
        },
        {
          id: 'aliasing-vectorization-and-temporaries',
          title: 'Aliasing freedom, contiguous attribute, and SIMD reports',
          summary:
            'Fortran\'s legendary HPC speed comes from its strict non-aliasing guarantee: distinct dummy arguments (without pointer/target) are promised never to overlap in memory, freeing compilers to auto-vectorize aggressively with AVX-512/NEON without C\'s pointer-aliasing runtime guards. However, passing a non-contiguous strided slice like A(1, :) to an explicit-shape or C routine forces the compiler to allocate a silent copy-in/copy-out temporary array! Compile with -Warray-temporaries -fopt-info-vec-all (gfortran) or -qopt-report=5 (ifx) and mark performance-critical dummy arrays contiguous.',
          topics: ['Fortran non-aliasing rule vs C restrict', 'contiguous attribute preventing copy-in/copy-out', '-Warray-temporaries diagnostic audits', 'reading -fopt-info-vec-all / -qopt-report SIMD logs', 'why target/pointer attributes can disable vectorization'],
          practice:
            'Pass row slices vs column slices to a kernel under gfortran -O3 -Warray-temporaries -fopt-info-vec-missed, eliminate every reported array temporary and missed vectorization, and re-measure throughput.',
        },
        {
          id: 'mpi-f08-and-hybrid-hpc-scaling',
          title: 'Distributed HPC with mpi_f08, coarrays, and hybrid MPI+OpenMP',
          summary:
            'At cluster and supercomputer scale (thousands of nodes), Fortran pairs with the modern Fortran 2008 MPI interface (use mpi_f08), which replaces error-prone integer handles with strongly typed MPI_Comm and MPI_Request types and optional ierror arguments. Overlap non-blocking halo exchanges (MPI_Isend / MPI_Irecv) with interior domain computation to hide network latency, combine MPI across nodes with OpenMP threads within each node (hybrid MPI+OpenMP), and measure both strong scaling (fixed global problem) and weak scaling (fixed work per rank).',
          topics: ['use mpi_f08 typed Fortran 2008 MPI bindings', 'non-blocking MPI_Isend / MPI_Irecv halo overlap', 'comparing mpi_f08 vs Fortran 2018 coarrays', 'hybrid MPI + OpenMP node-level threading', 'strong vs weak scaling efficiency and Amdahl\'s Law'],
          practice:
            'Implement non-blocking halo exchange in a 2D stencil with mpi_f08 (or OpenCoarrays sync images), overlapping interior computation with boundary communication, and plot strong scaling from 1 to 8 ranks.',
        },
        {
          id: 'ieee-floating-point-and-numerical-stability',
          title: 'IEEE 754 arithmetic, conditioning, and -ffast-math hazards',
          summary:
            'Fast wrong answers are worthless in computational science. Use Fortran\'s standard ieee_arithmetic module (ieee_is_nan, ieee_is_finite, rounding modes) to guard solvers, apply compensated Kahan summation or pairwise reductions to prevent catastrophic cancellation across millions of terms, and verify convergence order (first vs second order) via grid-refinement studies. Beware blindly enabling -Ofast or -ffast-math: it breaks IEEE NaN checks, reassociates sums non-deterministically, and can silently destabilize iterative linear solvers.',
          topics: ['ieee_arithmetic (ieee_is_nan, ieee_is_finite)', 'catastrophic cancellation and Kahan summation', 'condition numbers and grid-refinement verification', 'dangers of -ffast-math vs safe -O3 -march=native', 'reproducible reductions across parallel threads'],
          snippet: {
            lang: 'fortran-free-form',
            code: 'use ieee_arithmetic, only: ieee_is_finite\n\nif (.not. all(ieee_is_finite(state))) then\n  error stop "Solver diverged: NaN or Inf detected"\nend if',
            caption: 'Guard long HPC runs with ieee_is_finite checks before writing corrupted snapshots.',
          },
          practice:
            'Compare naive summation, Kahan summation, and pairwise summation on an ill-conditioned 10-million-element alternating series under -O3 vs -Ofast, measuring relative error against quad precision (real128).',
        },
        {
          id: 'profiling-hpc-perf-and-compiler-ecosystems',
          title: 'Profiling HPC codes and comparing gfortran, ifx, and flang',
          summary:
            'Serious Fortran engineers test across multiple compilers (GNU gfortran, Intel ifx, LLVM flang, NVIDIA nvfortran) because each compiler catches different standard violations and optimizes distinct loop patterns differently. Profile wall time and hardware counters with Linux perf, Intel VTune, or Scalasca/Score-P for MPI traces, and measure memory bandwidth against the STREAM benchmark ceiling so you know whether your kernel is already hardware-saturated.',
          topics: ['multi-compiler testing (gfortran, ifx, flang, nvfortran)', 'Linux perf stat / perf record / flamegraphs', 'STREAM bandwidth ceiling and roofline analysis', 'MPI trace profiling (Score-P / Vampir / Scalasca)', 'system_clock high-resolution timing'],
          practice:
            'Measure your machine\'s memory bandwidth with a 20-line Fortran STREAM triad kernel (a = b + s * c), compute achieved GB/s, and compare a 2D stencil\'s effective bandwidth against that hardware ceiling.',
        },
        {
          id: 'packaging-fpm-testing-and-reproducibility',
          title: 'Reproducible scientific software with fpm, test-drive, and FORD',
          summary:
            'Modern Fortran projects no longer rely on fragile hand-written Makefiles alone: fpm.toml declares libraries, executables, external dependencies, and test targets cleanly, while CMake handles complex mixed C/Fortran/MPI supercomputer builds. Pair unit tests using test-drive (testing conservation laws, analytical solutions, and tolerances rather than brittle exact float equality) with automated API documentation generated by FORD and CI matrices running both strict debug checks and optimized releases.',
          topics: ['fpm.toml manifests and dependency pinning', 'CMake FindMPI / FindBLAS for HPC clusters', 'test-drive unit testing with relative tolerances', 'FORD automated documentation from doc comments', 'reproducible verification suites and regression artifacts'],
          practice:
            'Package a numerical solver with fpm.toml, add a test-drive test suite verifying convergence order and conservation invariants within relative tolerances, and generate docs with FORD.',
        },
      ],
      checkpoint:
        'Deliver an fpm-packaged, vectorized, and parallelized (OpenMP + Coarray/MPI) 2D/3D PDE solver benchmarked against the STREAM roofline, verified for grid-refinement convergence, and audited with -Warray-temporaries and -fopt-info-vec.',
    },
  ],
  projects: [
    {
      id: 'atmospheric-profile-table',
      title: 'Standard-atmosphere altitude and pressure calculator',
      level: 'foundation',
      pitch:
        'Compute temperature, pressure, and air density across atmospheric layers from 0 to 80 km using explicit iso_fortran_env real64 kinds and select case layer equations. Output an aligned engineering table checking for format overflow and invalid negative altitudes.',
      skills: ['iso_fortran_env real64', 'select case and do loops', 'formatted write descriptors'],
      milestones: [
        'Implement piecewise barometric equations with explicit _real64 constants',
        'Format aligned columns with I0, F, and ES descriptors without **** overflow',
        'Verify values at sea level, tropopause, and stratopause against published ISA tables',
      ],
    },
    {
      id: 'rain-gauge-quality-digest',
      title: 'Fault-tolerant meteorological station digest CLI',
      level: 'foundation',
      pitch:
        'Read multi-year daily rainfall and temperature logs using open(newunit=...) and iostat, flagging missing sentinel values and malformed lines without aborting the run. Compute monthly statistics using whole-array masked reductions.',
      skills: ['newunit and iostat', 'masked array reductions (where/count)', 'error stop diagnostics'],
      milestones: [
        'Parse arbitrary-length files cleanly distinguishing iostat_end from corrupted numeric fields',
        'Compute wet-day counts, maxima, and moving averages via array intrinsics',
        'Verify behavior under gfortran -fcheck=all -finit-real=snan -ffpe-trap=invalid',
      ],
    },
    {
      id: 'symplectic-orbital-integrator',
      title: 'Symplectic N-body orbital integrator with energy audit',
      level: 'core',
      pitch:
        'Simulate planetary or multi-body gravitational orbits using a modular Velocity-Verlet integrator in real64 and compare long-term total energy drift against naive explicit Euler integration. Export trajectories via raw unformatted stream binary files.',
      skills: ['modules and pure procedures', 'multidimensional arrays', 'unformatted stream binary I/O'],
      milestones: [
        'Encapsulate particle state in a derived type with allocatable coordinate arrays',
        'Implement both Euler and Velocity-Verlet steppers via a clean module interface',
        'Log relative total energy and angular momentum drift over 100,000 timesteps',
      ],
    },
    {
      id: 'modular-ode-rk4-library',
      title: 'Reusable RK4 and adaptive RK45 ODE solver library',
      level: 'core',
      pitch:
        'Build an fpm-packaged ODE solver library accepting arbitrary vector differential equations through abstract interfaces and procedure arguments, with submodules separating public contracts from solver implementations. Validate accuracy on harmonic oscillators and stiff decay equations.',
      skills: ['abstract interfaces', 'submodules', 'allocatable vector state'],
      milestones: [
        'Define a clean rhs_if abstract interface and generic solve entry point',
        'Implement fixed-step RK4 and Dormand-Prince adaptive stepping with error tolerance',
        'Verify O(h^4) convergence slope across halved step sizes in automated tests',
      ],
    },
    {
      id: 'matrix-eigen-lapack-workbench',
      title: 'Dense linear algebra and SVD image compressor via LAPACK',
      level: 'core',
      pitch:
        'Link OpenBLAS/LAPACK from an fpm Fortran application to compute matrix norms, solve linear systems with dgesv, and perform truncated singular value decomposition (dgesvd) on grayscale PGM images. Measure reconstruction error versus compression rank.',
      skills: ['LAPACK dgesv/dgesvd linking', 'workspace queries (lwork=-1)', 'PGM/stream array I/O'],
      milestones: [
        'Read and write raw PGM grayscale grids into column-major real64 arrays',
        'Compute truncated rank-k SVD reconstructions via LAPACK dgesvd',
        'Compare Frobenius reconstruction error and runtime against hand-written matmul',
      ],
    },
    {
      id: 'openmp-2d-heat-plate-solver',
      title: 'OpenMP-parallelized 2D heat-diffusion solver with namelist config',
      level: 'advanced',
      pitch:
        'Solve the 2D transient heat equation with configurable Dirichlet and Neumann boundary conditions loaded from a namelist file, double-buffering grids in O(1) via move_alloc. Parallelize across CPU cores with OpenMP and verify against an analytical steady-state solution.',
      skills: ['OpenMP parallel do and first-touch', 'move_alloc double buffering', 'namelist configuration'],
      milestones: [
        'Implement a 5-point stencil with ghost-cell indexing (0:nx+1, 0:ny+1)',
        'Add !$omp parallel do with default(none) and reduction(max: max_diff) convergence checks',
        'Benchmark strong scaling from 1 to 8 threads and verify steady-state accuracy',
      ],
    },
    {
      id: 'python-callable-spline-engine',
      title: 'C- and Python-callable cubic spline engine via ISO_C_BINDING',
      level: 'advanced',
      pitch:
        'Build a high-speed cubic spline interpolation library in Modern Fortran and expose it through a bind(C) shared library with zero-copy array pointers. Drive and validate the compiled .so library directly from both C and Python NumPy via ctypes.',
      skills: ['iso_c_binding and bind(C)', 'column-major vs row-major interop', 'tridiagonal Thomas solver'],
      milestones: [
        'Implement natural and clamped cubic spline solvers using an O(n) tridiagonal Thomas algorithm',
        'Export a clean C header and bind(C) interface using value scalars and c_double arrays',
        'Benchmark evaluation of 10 million query points from Python ctypes vs pure Python',
      ],
    },
    {
      id: 'coarray-shallow-water-tank',
      title: 'Fortran 2018 coarray 2D wave and shallow-water simulator',
      level: 'advanced',
      pitch:
        'Partition a 2D wave-equation or shallow-water domain across distributed Fortran 2018 coarray images, exchanging halo strips via one-sided remote indexing and targeted sync images. Compute global conservation invariants across images with co_sum and co_max.',
      skills: ['Fortran 2018 coarrays', 'sync images halo exchange', 'co_sum / co_max collectives'],
      milestones: [
        'Validate a single-image wave-tank solution for symmetry and energy conservation',
        'Decompose the grid across N coarray images with periodic/reflective halo exchanges',
        'Verify bit-consistent or tolerance-matched results across 1, 2, and 4 images under cafrun',
      ],
      stretch: 'Use Fortran 2018 teams to split images into concurrent ensemble runs with distinct parameters.',
    },
    {
      id: 'roofline-blocked-stencil-suite',
      title: 'Cache-tiled 3D CFD stencil suite audited with SIMD & roofline reports',
      level: 'expert',
      pitch:
        'Implement a 3D 7-point or 27-point stencil kernel in fpm comparing naive loop order, column-major stride-1, cache-blocked tiling, and do concurrent + OpenMP SIMD. Audit every variant with -Warray-temporaries, -fopt-info-vec-all, and Linux perf against the measured STREAM bandwidth ceiling.',
      skills: ['column-major cache tiling', 'SIMD vectorization diagnostics', 'STREAM roofline benchmarking'],
      milestones: [
        'Measure hardware memory bandwidth using an embedded STREAM triad benchmark',
        'Eliminate all array temporaries and missed vectorizations using contiguous and tiling',
        'Publish a scaling and bandwidth-efficiency table comparing gfortran and ifx/flang',
      ],
    },
    {
      id: 'hybrid-mpi-openmp-climate-kernel',
      title: 'Hybrid mpi_f08 + OpenMP advection-diffusion solver package',
      level: 'expert',
      pitch:
        'Deliver a production-style HPC solver combining typed mpi_f08 non-blocking halo exchanges overlapped with interior computation, node-local OpenMP threading, ieee_arithmetic stability guards, and Kahan-compensated diagnostics. Ship with reproducible fpm/CMake builds, test-drive convergence tests, and FORD documentation.',
      skills: ['mpi_f08 non-blocking overlap', 'hybrid MPI + OpenMP', 'IEEE numerical stability and test-drive'],
      milestones: [
        'Overlap MPI_Isend/MPI_Irecv boundary exchange with interior stencil computation',
        'Verify second-order spatial convergence via grid refinement and IEEE NaN/Inf guards',
        'Package with CMake/fpm, automated test-drive suites, and strong/weak scaling plots',
      ],
    },
  ],
  books: [
    {
      title: 'Modern Fortran Explained: Incorporating Fortran 2018',
      author: 'Michael Metcalf, John Reid, and Malcolm Cohen',
      kind: 'book',
      note: 'The authoritative language reference written by ISO committee members, covering every detail through Fortran 2018 coarrays and teams.',
    },
    {
      title: 'Modern Fortran: Building Efficient Parallel Applications',
      author: 'Milan Curcic',
      kind: 'book',
      note: 'Hands-on project-driven guide teaching modules, arrays, derived types, C interop, and coarray parallelism through a real tsunami simulator.',
    },
    {
      title: 'Scientific Software Design: The Object-Oriented Way',
      author: 'Damian Rouson, Jim Xia, and Xiaofeng Xu',
      kind: 'book',
      note: 'Architectural guide to designing maintainable multiphysics solvers in Modern Fortran without sacrificing numerical speed.',
    },
  ],
  resources: [
    {
      title: 'Fortran-lang Official Learning Hub',
      kind: 'docs',
      url: 'https://fortran-lang.org/learn/',
      free: true,
      note: 'Community-maintained tutorials, quickstart guides, and best practices for modern Fortran and fpm.',
    },
    {
      title: 'Fortran Package Manager (fpm)',
      kind: 'tool',
      url: 'https://fpm.fortran-lang.org/',
      free: true,
      note: 'Official build system and package manager bringing Cargo-like workflows to modern Fortran.',
    },
    {
      title: 'GNU Fortran (gfortran) Manual',
      kind: 'docs',
      url: 'https://gcc.gnu.org/onlinedocs/gfortran/',
      free: true,
      note: 'Complete compiler flag, intrinsic procedure, OpenMP, and coarray diagnostic reference.',
    },
    {
      title: 'Exercism Fortran Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/fortran',
      free: true,
      note: 'Practice exercises reinforcing modern free-form idioms, arrays, and module design.',
    },
  ],
}
