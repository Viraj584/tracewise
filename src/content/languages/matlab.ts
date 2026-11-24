import type { Language } from '../schema'

export const language: Language = {
  id: 'matlab',
  name: 'MATLAB',
  family: 'scientific',
  year: 1984,
  creators: 'Cleve Moler, Jack Little, and Steve Bangert',
  paradigms: ['array-oriented', 'numerical', 'imperative', 'object-oriented'],
  typing: 'dynamic, array-based (double precision default)',
  usedFor: ['signal and image processing', 'control systems and robotics', 'scientific linear algebra and PDE simulation', 'embedded C/C++ algorithm prototyping'],
  tagline: 'Express linear algebra, signal transforms, and differential equations directly as matrix mathematics.',
  hello: {
    lang: 'matlab',
    code: 'disp("Hello from MATLAB")',
  },
  visual: 'data-pipeline',
  related: ['julia', 'python', 'fortran', 'r', 'c'],
  stages: [
    {
      level: 'foundation',
      title: 'Matrices, 1-based indexing, elementwise ops, and visualization',
      goal: 'Construct and slice N-D matrices fluently, distinguish linear algebra from elementwise math, and build publication-grade plots.',
      lessons: [
        {
          id: 'matrices-vectors-and-workspace',
          title: 'Matrix literals, array constructors, and workspace hygiene',
          summary:
            'In MATLAB every scalar is a 1x1 double-precision matrix, so vector and matrix literals ([1 2; 3 4]) are first-class syntax rather than library add-ons. End statements with a semicolon (;) to suppress noisy console printing, inspect dimensions and memory usage with size, numel, and whos, and build grids with zeros, ones, eye, and linspace. Prefer linspace(0, 1, N) over colon steps like 0:0.1:1 whenever exact endpoint count matters, because floating-point step accumulation can drop the final sample.',
          topics: ['row/column literals and semicolon suppression', 'size, length, numel, and whos', 'zeros, ones, eye, diag, reshape', 'linspace vs colon (start:step:stop) drift', 'periodic grids without duplicating endpoints'],
          snippet: {
            lang: 'matlab',
            code: 'A = [1 2 3; 4 5 6];\nfs = 1000; N = 100;\nt = (0:N-1) / fs; % exact N periodic samples at 1 kHz\ndisp(size(A))',
            caption: 'Constructing periodic sample grids with (0:N-1)/fs avoids duplicating the t = T wrap point.',
          },
          practice:
            'Construct a 4x4 matrix with diag and ones, generate a 1 kHz 0.5-second time vector using both colon syntax and linspace, and compare their lengths and final sample times.',
        },
        {
          id: 'one-based-indexing-and-slicing',
          title: '1-based indexing, colon slicing, end, and column-major linear indices',
          summary:
            'MATLAB indexes arrays starting at 1, using colon (:) to select an entire dimension and end to address the last valid index without computing size manually. Every array also supports single-subscript linear indexing moving down column 1, then column 2, and so on—which is why A(:) cleanly reshapes any matrix into a single column vector. Use sub2ind and ind2sub whenever converting between (row, col) coordinates and linear indices so formulas stay readable and bug-free.',
          topics: ['1-based row-column indexing A(r, c)', 'colon (:) slicing and end keyword', 'column-major linear indexing and A(:)', 'sub2ind and ind2sub coordinate conversion', 'deleting rows/columns via A(:, 2) = []'],
          snippet: {
            lang: 'matlab',
            code: 'A = [10 20 30; 40 50 60];\nlastCol = A(:, end);      % [30; 60]\nflat    = A(:);           % [10; 40; 20; 50; 30; 60]\nidx     = sub2ind(size(A), 2, 3); % 6',
            caption: 'Linear indexing walks down columns first—matching Fortran and LAPACK memory layout.',
          },
          practice:
            'Extract the interior submatrix (excluding border rows and columns) of a 6x6 magic(6) matrix using 2:end-1, then locate its maximum value and convert the linear index to (row, col) with ind2sub.',
        },
        {
          id: 'matrix-vs-elementwise-and-expansion',
          title: 'Matrix vs elementwise operators, transpose traps, and implicit expansion',
          summary:
            'Plain *, /, and ^ perform matrix multiplication, linear solves, and matrix powers, whereas dotted .*, ./, and .^ operate element by element. A classic signal-processing bug is writing z\' on a complex vector expecting a plain transpose: single-quote (\') computes the complex conjugate transpose (Hermitian), while dot-quote (.\') performs a pure non-conjugate transpose. Since R2016b, compatible singleton dimensions expand automatically (implicit expansion), letting you subtract column means with X - mean(X, 1) cleanly without repmat.',
          topics: ['matrix (*, ^, /) vs elementwise (.*, .^, ./)', 'conjugate transpose (\') vs plain transpose (.\')', 'implicit expansion (broadcasting) rules', 'dimension arguments (sum(A, 1) vs sum(A, 2))', 'centering and z-scoring matrices cleanly'],
          snippet: {
            lang: 'matlab',
            code: 'X = [1 10; 2 20; 3 30];\nX_centered = X - mean(X, 1); % implicit expansion subtracts column means\nz = [1+2i, 3-4i];\nplainT = z.\';                % preserves imaginary signs',
            caption: 'Implicit expansion centers every column in one expression, and .\' avoids conjugating complex signals.',
          },
          practice:
            'Normalize each column of a 100x5 random matrix to zero mean and unit standard deviation in two lines using implicit expansion, then verify the difference between z\' and z.\' on complex vectors.',
        },
        {
          id: 'logical-indexing-and-masking',
          title: 'Logical masks, elementwise &/| vs &&/||, and NaN handling',
          summary:
            'Relational comparisons return logical masks (true/false arrays) that index directly into arrays (x(x > 0 & x < 10)) to filter or replace values in place—eliminating slow element-by-element if loops. Always use single & and | for array masks and reserve short-circuit && and || for scalar if/while conditions, because && errors on vectors. Remember that NaN == NaN is always false; use isnan, isfinite, and the "omitnan" flag (mean(x, "omitnan")) on messy sensor data.',
          topics: ['logical indexing A(mask) = val', 'elementwise (&, |, ~) vs short-circuit (&&, ||)', 'find, any, all, and nnz', 'isnan, isinf, isfinite and "omitnan"', 'replacing branching loops with masks'],
          snippet: {
            lang: 'matlab',
            code: 'volts = [3.1, NaN, -0.4, 3.3, 5.9, 3.2];\nvalid = isfinite(volts) & volts >= 0 & volts <= 5;\nclean = volts(valid);\navgV  = mean(clean);',
            caption: 'Combining isfinite with range predicates filters corrupted sensor readings in one vectorized pass.',
          },
          practice:
            'Generate a 1,000-sample noisy sine wave with 5% injected NaNs and spikes above 3.0, clamp spikes in place with logical indexing, and compute the clean RMS value.',
        },
        {
          id: 'strings-cells-and-structs',
          title: 'Modern string arrays, cell arrays ({} vs ()), and structs',
          summary:
            'Modern MATLAB prefers double-quoted string arrays ("sensor_1") with vectorized text helpers (split, contains, compose) over legacy single-quoted character arrays (\'sensor_1\'), which concatenate horizontally as char matrices. Cell arrays store heterogeneous data of different types or sizes: remember that C(1) returns a 1x1 cell wrapper whereas C{1} extracts the actual content inside. Structs organize named fields cleanly, and dynamic field access s.(fieldName) avoids slow eval hacks.',
          topics: ['double-quoted string vs char vector', 'cell arrays: C{i} content vs C(i) sub-cell', 'structs and struct arrays', 'dynamic field names s.(name)', 'categorical arrays for discrete labels'],
          snippet: {
            lang: 'matlab',
            code: 'labels = ["ch1", "ch2", "ch3"];\npackets = { [1 2 3], "ok", struct("gain", 2.5) };\ngain = packets{3}.gain; % curly braces unwrap the struct from the cell',
            caption: 'Use curly braces {} to extract cell contents and parentheses () only when slicing sub-cell arrays.',
          },
          practice:
            'Store three uneven-length sensor waveforms inside a cell array, compute the mean of each using cellfun and a loop, and pack summary metrics into a struct array.',
        },
        {
          id: 'plotting-handles-and-tiledlayout',
          title: 'Explicit axes handles, tiledlayout, and exportgraphics',
          summary:
            'Exploratory plot(x, y) calls work in the Command Window, but reproducible engineering scripts should capture explicit figure and axes handles (fig = figure; tl = tiledlayout(2, 1); ax1 = nexttile; plot(ax1, t, y)) so plots never accidentally overwrite the wrong window. Always label physical units on both axes, turn grid on, and export crisp vector PDFs or high-DPI PNGs with exportgraphics(fig, "out.pdf", "ContentType", "vector") rather than low-resolution screenshots.',
          topics: ['explicit figure and axes handles', 'tiledlayout and nexttile multi-panel plots', 'hold(ax, "on"), xlabel, ylabel, legend', 'semilogy / loglog for frequency & convergence plots', 'exportgraphics vector PDF and 300-DPI PNG output'],
          snippet: {
            lang: 'matlab',
            code: 't = linspace(0, 1, 500);\nfig = figure("Visible", "off");\ntiledlayout(fig, 2, 1);\nax1 = nexttile; plot(ax1, t, sin(2*pi*5*t)); ylabel(ax1, "V (volts)"); grid(ax1, "on");\nax2 = nexttile; plot(ax2, t, cos(2*pi*5*t)); xlabel(ax2, "t (s)"); grid(ax2, "on");',
            caption: 'Passing explicit axes handles (ax1, ax2) keeps multi-panel scripts deterministic even in headless runs.',
          },
          practice:
            'Create a two-panel tiledlayout figure comparing an undamped and damped sinusoid with labeled physical units, legend, shared x-limits via linkaxes, and export it to PNG via exportgraphics.',
        },
      ],
      checkpoint:
        'Build a MATLAB script that synthesizes a multi-channel noisy waveform with injected dropouts, filters outliers via logical masks, normalizes channels with implicit expansion, and exports a multi-panel tiledlayout figure.',
    },
    {
      level: 'core',
      title: 'Validated functions, tables, linear systems (\\), FFTs, and ODE solvers',
      goal: 'Organize engineering workflows into validated functions, tables, reliable linear-algebra solves, spectral analyses, and ODE simulations.',
      lessons: [
        {
          id: 'functions-arguments-and-handles',
          title: 'Functions, arguments validation blocks, and anonymous handles',
          summary:
            'Each MATLAB function runs in its own isolated workspace and lives in a file matching the primary function name (plus optional local helper functions below it). Use modern arguments ... end blocks (R2019b+) to declare expected dimensions, classes, validation functions (mustBePositive, mustBeNumeric), and typed name-value options cleanly instead of fragile inputParser boilerplate. Anonymous function handles (@(x) sin(w*x)) capture parameters lexically to pass into integrators, optimizers, and ODE solvers.',
          topics: ['primary functions, local helpers, multiple outputs', 'arguments ... end type, size, and validator blocks', 'name-value option structs (opts.Window)', 'discarding unused outputs with ~', 'anonymous function handles @(x) capturing parameters'],
          snippet: {
            lang: 'matlab',
            code: 'function [peak, idx] = findPeak(x, opts)\n    arguments\n        x (:,1) double {mustBeFinite, mustBeNonempty}\n        opts.Absolute (1,1) logical = false\n    end\n    if opts.Absolute, x = abs(x); end\n    [peak, idx] = max(x);\nend',
            caption: 'arguments blocks coerce compatible shapes and reject NaNs or empty vectors automatically.',
          },
          practice:
            'Write a validated moving-average function using an arguments block with a mustBePositive odd window size and optional name-value padding mode, testing invalid inputs.',
        },
        {
          id: 'tables-timetables-and-io',
          title: 'Tables, timetables, readtable, and HDF5 .mat persistence',
          summary:
            'Engineering logs combine timestamps, categorical sensor IDs, and numeric measurements that don\'t fit in a single double matrix. Use table and timetable (time-indexed tables) with readtable, groupsummary, innerjoin, synchronize, and retime to clean, resample, and aggregate datasets without manual column-index tracking. When saving datasets larger than 2 GB—or sharing outputs with Python/Julia—pass -v7.3 to save so MATLAB writes standard HDF5 files.',
          topics: ['table vs timetable (datetime RowTimes)', 'readtable / detectImportOptions / writetable', 'T.Var dot access vs T(:, "Var") subtable', 'groupsummary, synchronize, and retime', 'save -v7.3 HDF5 format and matfile partial loading'],
          snippet: {
            lang: 'matlab',
            code: 'ts = datetime(2026,1,1) + seconds(0:3)\';\nTT = timetable(ts, [12.1; 12.4; NaN; 13.0], VariableNames="TempC");\nTT = fillmissing(TT, "linear");\nmeanTemp = mean(TT.TempC);',
            caption: 'Timetables align physical timestamps natively and interpolate missing readings with fillmissing.',
          },
          practice:
            'Load a multi-column CSV with readtable, convert it to a timetable, resample irregular timestamps onto a uniform 1-second grid with retime, and compute per-sensor means via groupsummary.',
        },
        {
          id: 'preallocation-vectorization-and-cow',
          title: 'Preallocation, Copy-on-Write semantics, and avoiding array growth',
          summary:
            'Growing a vector inside a loop (y(end+1) = val) forces MATLAB to reallocate and copy the entire array repeatedly, turning linear algorithms quadratic—always preallocate with zeros(N, 1) or NaN(N, 1) before filling elements. MATLAB passes function arguments by value logically, backed by Copy-on-Write (COW): no copy occurs unless the callee actually modifies the array. Vectorizing removes interpreter overhead, though modern JIT-compiled scalar loops over preallocated arrays can beat over-vectorized code that allocates huge intermediate matrices.',
          topics: ['preallocating with zeros, NaN, false, strings', 'Code Analyzer warnings for growing arrays', 'Copy-on-Write (COW) argument passing', 'vectorization vs JIT-compiled preallocated loops', 'avoiding massive temporary broadcast matrices'],
          snippet: {
            lang: 'matlab',
            code: 'N = 1e5;\ny = zeros(N, 1); % preallocated once\ny(1) = 1.0;\nfor k = 2:N\n    y(k) = 0.99 * y(k-1) + 0.01;\nend',
            caption: 'Preallocating y lets the JIT execute tight sequential recurrences at near-C speed.',
          },
          practice:
            'Time filling a 200,000-element recurrence with growing y(k) versus preallocated zeros(200000, 1) using timeit, and inspect Code Analyzer warnings on both versions.',
        },
        {
          id: 'linear-systems-backslash-and-decomposition',
          title: 'Solving linear systems: backslash (\\), residuals, and decomposition',
          summary:
            'Never solve Ax = b with inv(A) * b—computing an explicit inverse is slower, loses numerical precision, and destroys sparsity. Instead use backslash (x = A \\ b), which inspects A automatically and dispatches to optimal LAPACK/SuiteSparse factorizations (triangular, Cholesky for SPD, LU with pivoting, or QR for rectangular least squares). When solving against the same A with many right-hand sides, factor once with dA = decomposition(A) and reuse x = dA \\ b, always verifying relative residual norm(A*x - b)/(norm(A)*norm(x)).',
          topics: ['why A \\ b beats inv(A) * b in speed and accuracy', 'backslash polyalgorithm (Cholesky, LU, QR, banded)', 'reusing factorizations via decomposition(A)', 'checking cond(A) and relative residuals', 'overdetermined least-squares solves with \\'],
          snippet: {
            lang: 'matlab',
            code: 'A = [4 1 -1; 1 3 0; -1 0 5];\nb = [7; 5; 9];\ndA = decomposition(A, "chol");\nx  = dA \\ b;\nrelRes = norm(A*x - b) / (norm(A)*norm(x));',
            caption: 'decomposition caches the Cholesky factor so repeated solves run in O(n^2) instead of O(n^3).',
          },
          practice:
            'Compare accuracy and runtime of inv(A)*b, A\\b, and decomposition(A)\\b across 50 right-hand sides on a 500x500 ill-conditioned Hilbert-perturbed matrix, printing relative residuals and cond(A).',
        },
        {
          id: 'signal-processing-fft-and-windowing',
          title: 'Spectral analysis with fft, frequency bins, scaling, and windowing',
          summary:
            'fft(x) computes the N-point Discrete Fourier Transform using FFTW, returning complex coefficients ordered from DC (0 Hz) up to fs*(N-1)/N, with negative frequencies wrapped into the second half. To inspect physical amplitudes on real signals, take the one-sided spectrum (bins 1..N/2+1), divide by N, and double interior bins (2..end-1) to account for folded negative-frequency energy; use fftshift when plotting centered two-sided spectra. Apply a Hann window when signal frequencies do not align with integer bin periods to suppress spectral leakage.',
          topics: ['fft / ifft bin ordering and Nyquist frequency', 'one-sided amplitude scaling (2/N interior bins)', 'fftshift for centered two-sided spectra', 'spectral leakage and Hann windowing', 'Parseval energy conservation check'],
          snippet: {
            lang: 'matlab',
            code: 'fs = 1000; N = 1000; t = (0:N-1)/fs;\nx = 0.8*sin(2*pi*50*t) + 0.4*sin(2*pi*120*t);\nX = abs(fft(x) / N);\nP1 = X(1:N/2+1); P1(2:end-1) = 2*P1(2:end-1);\nf = fs * (0:N/2) / N;',
            caption: 'Proper one-sided scaling recovers the exact 0.8 and 0.4 peak amplitudes at 50 Hz and 120 Hz.',
          },
          practice:
            'Recover amplitudes of two tones (one bin-aligned, one off-bin at 50.3 Hz) with and without a Hann window, verifying energy conservation via Parseval\'s theorem.',
        },
        {
          id: 'ode-solvers-and-root-finding',
          title: 'Integrating ODEs (ode45 vs ode15s), events, and nonlinear solvers',
          summary:
            'Solve coupled ordinary differential equations by expressing them as a first-order state vector dy/dt = f(t, y) and calling ode45 (explicit Runge-Kutta) as your default solver. Whenever a system exhibits widely separated time scales (chemical kinetics, RC networks, stiff mechanics), ode45 stalls taking tiny steps—switch immediately to stiff solver ode15s and pass explicit tolerances with odeset("RelTol", 1e-8, "AbsTol", 1e-10). Attach an Events function to detect zero-crossings like ground impact cleanly, and use fzero or fminsearch for scalar roots and unconstrained optimization.',
          topics: ['reducing 2nd-order ODEs to 1st-order state vectors', 'ode45 (non-stiff) vs ode15s (stiff) selection', 'odeset RelTol, AbsTol, and Events zero-crossing', 'passing parameters via anonymous handles', 'fzero root-finding and fminsearch optimization'],
          snippet: {
            lang: 'matlab',
            code: 'zeta = 0.15; wn = 2*pi*2;\node = @(t, y) [y(2); -2*zeta*wn*y(2) - wn^2*y(1)];\nopts = odeset("RelTol", 1e-8, "AbsTol", 1e-10);\n[t, y] = ode45(ode, [0 5], [1; 0], opts);',
            caption: 'Capturing zeta and wn in an anonymous handle keeps the damped-oscillator ODE self-contained.',
          },
          practice:
            'Simulate a Van der Pol oscillator at mu = 1 and stiff mu = 500 comparing step counts and runtimes between ode45 and ode15s.',
        },
      ],
      checkpoint:
        'Build a validated signal-and-system analysis toolkit with arguments-checked functions, timetable resampling, one-sided FFT peak detection, and an ode45/ode15s comparison script exporting clean tiledlayout plots.',
    },
    {
      level: 'advanced',
      title: 'Sparse systems, numerical stability, OOP classes, memory layout, and apps',
      goal: 'Solve large sparse PDE/network models reliably, analyze conditioning and SVD stability, design value vs handle classes, and optimize column-major memory access.',
      lessons: [
        {
          id: 'sparse-matrices-triplets-and-krylov',
          title: 'Sparse matrices (CSC), triplet assembly, fill-in, and iterative solvers',
          summary:
            'Large finite-element, circuit, or graph matrices are 99.9% zeros and would exhaust RAM as dense double arrays; sparse stores only nonzero entries in Compressed Sparse Column (CSC) format. Never insert entries into a sparse matrix one by one inside a loop (which shifts arrays on every insert in O(nnz) time)—accumulate (i, j, v) triplet vectors first and construct once with sparse(i, j, v, m, n) or spdiags. Inspect sparsity with spy, watch for fill-in during direct \\ solves (reordering with amd), and switch to preconditioned Krylov solvers (pcg + ichol or gmres + ilu) for massive 3D grids.',
          topics: ['CSC sparse storage and sparse(i, j, v, m, n)', 'spdiags for banded/stencil operators', 'avoiding element-by-element sparse loop insertion', 'spy visualization and amd fill-in reduction', 'pcg / gmres with ichol / ilu preconditioners'],
          snippet: {
            lang: 'matlab',
            code: 'n = 1000;\ne = ones(n, 1);\nK = spdiags([-e 2*e -e], -1:1, n, n); % 1D discrete Laplacian\nb = ones(n, 1) / (n + 1)^2;\nu = K \\ b;',
            caption: 'spdiags constructs a banded sparse stiffness matrix in O(n) time and memory with zero dense intermediate.',
          },
          practice:
            'Assemble a 2D 5-point Poisson Laplacian on a 150x150 grid using sparse triplets, compare memory against dense storage, and benchmark direct \\ vs pcg with ichol preconditioning.',
        },
        {
          id: 'numerical-stability-svd-and-qr',
          title: 'Floating-point stability, conditioning, QR, and SVD least squares',
          summary:
            'Finite IEEE-754 double precision has relative spacing eps ≈ 2.22e-16, so subtracting nearly equal numbers causes catastrophic cancellation and solving a system with cond(A) = 1e12 loses roughly 12 digits of accuracy. A classic mistake in regression is forming the normal equations (A\'*A) \\ (A\'*b), which SQUARES the condition number (cond(A)^2) and ruins precision—always solve least squares directly via QR (A \\ b) or compute a rank-revealing economy SVD ([U, S, V] = svd(A, "econ")) to inspect singular-value decay and regularize ill-posed problems cleanly.',
          topics: ['eps, realmin, realmax, and catastrophic cancellation', 'condition number cond(A) digit-loss rule', 'why normal equations (A\'*A) degrade accuracy', 'economy QR and SVD (svd(A, "econ"))', 'Tikhonov / truncated-SVD regularization'],
          snippet: {
            lang: 'matlab',
            code: '[U, S, V] = svd(A, "econ");\ns = diag(S);\nkeep = s > max(size(A)) * eps(max(s));\nx_pinv = V(:, keep) * ((U(:, keep)\' * b) ./ s(keep));',
            caption: 'Truncated economy SVD discards noise-amplifying tiny singular values stably.',
          },
          practice:
            'Construct a nearly collinear Vandermonde design matrix and compare coefficient error across normal equations (A\'*A)\\(A\'*b), QR backslash A\\b, and truncated svd(A, "econ").',
        },
        {
          id: 'oop-value-vs-handle-classes',
          title: 'Object-oriented MATLAB: value classes vs handle classes',
          summary:
            'MATLAB\'s classdef supports two distinct semantics: plain value classes copy on write like built-in arrays (methods returning updated state as obj = obj.step(x)), whereas subclasses of < handle behave like mutable reference objects shared across variables and callbacks. Choose value classes for mathematical objects, configs, and filters where accidental aliasing causes subtle bugs; choose handle classes for hardware sessions, streaming buffers, or UI controllers, implementing delete(obj) for deterministic cleanup.',
          topics: ['classdef properties, validation, and Access modifiers', 'value classes (immutable COW semantics)', '< handle reference classes and aliasing', 'static methods, dependent properties, operator overloading', 'destructor delete(obj) and onCleanup'],
          snippet: {
            lang: 'matlab',
            code: 'classdef MovingAvg\n    properties (SetAccess = private)\n        Window (1,1) double {mustBePositive} = 5\n        Buffer (:,1) double = []\n    end\n    methods\n        function obj = MovingAvg(w), obj.Window = w; end\n        function [obj, avg] = push(obj, x)\n            obj.Buffer = [obj.Buffer(max(1, end-obj.Window+2):end); x];\n            avg = mean(obj.Buffer);\n        end\n    end\nend',
            caption: 'Value classes prevent accidental shared-state mutation across parallel simulation branches.',
          },
          practice:
            'Implement both a value-class PIDController and a handle-class TelemetryLogger with a delete() cleanup hook, verifying copy behavior when assigning b = a.',
        },
        {
          id: 'error-handling-oncleanup-and-debugging',
          title: 'Structured MExceptions, onCleanup guards, and debugger workflow',
          summary:
            'Raise errors using namespaced identifiers (error("sensor:badHeader", "Expected magic 0x%X", magic)) so callers and unit tests can match exact failure modes via ME.identifier rather than brittle text substrings. Pair every fopen, warning state change, or temporary working-directory cd with an onCleanup(@() fclose(fid)) guard so handles release even when an error unwinds the stack. Use dbstop if error (and dbstop if naninf!) to drop straight into the offending stack frame during numerical debugging.',
          topics: ['structured error identifiers ("pkg:reason")', 'try / catch ME and MException.addCause', 'onCleanup deterministic RAII resource guards', 'dbstop if error and dbstop if naninf', 'checkcode static Code Analyzer audits'],
          snippet: {
            lang: 'matlab',
            code: 'function data = readBinaryFloats(path)\n    fid = fopen(path, "r");\n    if fid < 0, error("io:openFailed", "Cannot open %s", path); end\n    cleanup = onCleanup(@() fclose(fid));\n    data = fread(fid, Inf, "double");\nend',
            caption: 'onCleanup guarantees fclose(fid) runs automatically when readBinaryFloats exits or throws.',
          },
          practice:
            'Deliberately divide by zero inside a 3-level numerical call stack with dbstop if naninf enabled, inspect local variables in the debugger, and protect a file reader with onCleanup.',
        },
        {
          id: 'column-major-layout-and-tall-arrays',
          title: 'Column-major cache locality, in-place ops, and datastores',
          summary:
            'Because MATLAB stores matrices contiguously down each column (column-major), traversing A(i, j) with i in the inner loop streams sequentially through L1 cache lines, whereas putting j in the inner loop strides across RAM and can run 5–10x slower on large matrices. Avoid unnecessary allocations by writing in-place assignments (x = transform(x) inside a function where input and output share the same variable name), and use datastore / tall arrays when datasets exceed system RAM.',
          topics: ['column-major contiguous stride (inner loop over rows)', 'in-place function optimization rule (x = f(x))', 'memory / whos footprint auditing', 'tabularTextDatastore and parquetDatastore', 'out-of-core tall arrays and gather()'],
          practice:
            'Benchmark summing a 4000x4000 double matrix row-by-row versus column-by-column inside nested loops with timeit, measuring the exact L1/cache locality speedup.',
        },
        {
          id: 'graphics-performance-and-animations',
          title: 'Low-overhead animations and interactive figure callbacks',
          summary:
            'Re-calling plot(x, y) inside a simulation loop tears down and rebuilds every axes object each frame, dragging animation down to a few FPS. Instead create graphics handles once (h = plot(ax, x, y)) and mutate h.YData = newY in place followed by drawnow limitrate (capping redraws to ~20 Hz so simulation CPU isn\'t starved). For interactive engineering dashboards, wire clean callbacks in uifigure / App Designer without polluting the base workspace.',
          topics: ['mutating XData/YData/CData handles in place', 'drawnow limitrate vs drawnow overhead', 'imagesc, surf, contourf, and colormaps (turbo/parula)', 'uifigure callbacks and handle-class state', 'headless batch rendering (-batch flag)'],
          practice:
            'Animate a 1D wave equation across 1,000 time steps by updating a single line handle\'s YData with drawnow limitrate and compare total runtime against re-calling plot() every step.',
        },
      ],
      checkpoint:
        'Build a 2D sparse thermal or structural truss solver using triplet sparse assembly, amd/pcg benchmarking, value-class configuration, onCleanup file export, and an in-place YData/CData live convergence plot.',
    },
    {
      level: 'expert',
      title: 'Profiler/timeit, matlab.unittest, parfor/GPU, MEX C++, Coder, and toolboxes',
      goal: 'Benchmark and unit-test numerical APIs rigorously, scale workloads across cores and GPUs, write C++ MEX extensions, and deliver versioned MATLAB packages.',
      lessons: [
        {
          id: 'profiling-timeit-and-lxe-jit',
          title: 'Accurate timing with timeit, Memory Profiler, and LXE JIT behavior',
          summary:
            'Never benchmark MATLAB with a single tic/toc call in the Command Window: the first run pays parser and LXE JIT warmup costs and skews results wildly. Wrap zero-argument callables in timeit(@() myFunc(A)) for warm median timings, and run profile("-memory", "on") followed by profile viewer to spot both CPU hotspots and hidden megabyte-scale temporary copies. Avoid dynamic eval, load without output assignment, and changing variable types mid-loop—all of which defeat JIT type specialization.',
          topics: ['timeit(@() ...) warm median microbenchmarks', 'profile on and profile("-memory", "on")', 'LXE JIT type-specialization rules', 'why eval and dynamic type changes hurt JIT speed', 'verifying BLAS multi-threading (maxNumCompThreads)'],
          snippet: {
            lang: 'matlab',
            code: 'A = randn(1000);\nb = randn(1000, 1);\ntBackslash = timeit(@() A \\ b);\ntInv       = timeit(@() inv(A) * b);\nfprintf("backslash: %.3f ms | inv: %.3f ms\\n", tBackslash*1e3, tInv*1e3);',
            caption: 'timeit warms up the JIT and averages multiple runs automatically for trustworthy measurements.',
          },
          practice:
            'Profile a 2D stencil or signal pipeline with profile("-memory", "on"), eliminate the largest temporary allocation reported, and verify speedup with timeit.',
        },
        {
          id: 'matlab-unittest-and-tolerances',
          title: 'Numerical verification with matlab.unittest and tolerance bounds',
          summary:
            'Exact floating-point equality (==) is brittle across platforms, BLAS versions, and iterative solvers; production numerical APIs test against problem-scaled tolerances using matlab.unittest.TestCase with verifyEqual(tc, actual, expected, "RelTol", 1e-10, "AbsTol", 1e-12). Use TestParameter properties to sweep grid sizes or edge cases automatically, verifyError to assert exact MException identifiers on singular/NaN inputs, and run headless suites in CI via matlab -batch "assertSuccess(runtests)".',
          topics: ['matlab.unittest.TestCase class suites', 'RelTol and AbsTol scaled floating-point checks', 'TestParameter parameterized matrix/grid sweeps', 'verifyError matching exact error identifiers', 'headless CI runs via matlab -batch and coverage'],
          snippet: {
            lang: 'matlab',
            code: 'classdef SolverTest < matlab.unittest.TestCase\n    methods (Test)\n        function solvesSymmetricSystem(tc)\n            A = [4 1; 1 3]; b = [1; 2];\n            x = A \\ b;\n            tc.verifyEqual(A * x, b, "RelTol", 1e-12, "AbsTol", 1e-14);\n        end\n    end\nend',
            caption: 'Scaling RelTol and AbsTol tests mathematical residuals reliably across architectures.',
          },
          practice:
            'Write a matlab.unittest.TestCase suite with parameterized grid sizes testing a linear solver and FFT helper, verifying both convergence residuals and exact error identifiers on singular inputs.',
        },
        {
          id: 'parallel-parfor-and-gpuarray',
          title: 'Parallel Computing: parfor rules, parfeval, and gpuArray acceleration',
          summary:
            'Scale independent parameter sweeps or Monte Carlo runs across CPU cores with parfor, structuring loops around sliced output variables and minimizing broadcast variable sizes—sending a 500 MB array to every worker each call wastes more time in IPC serialization than compute! For massive dense matrix multiplies, batched FFTs, or elementwise kernels, move data once to GPU memory with gpuArray, measure accurately with gputimeit (which synchronizes async CUDA streams), and keep intermediate steps on-device before a single gather().',
          topics: ['parfor sliced, broadcast, and reduction variables', 'minimizing worker IPC serialization overhead', 'parfeval asynchronous background futures', 'gpuArray, arrayfun, and gputimeit synchronization', 'avoiding PCIe host-device ping-pong copies'],
          practice:
            'Run a 1,000-trial Monte Carlo parameter sweep sequentially and with parfor across available workers, plotting wall-time speedup and verifying bit-reproducible RNG streams via RandStream.',
        },
        {
          id: 'mex-cpp-and-python-interop',
          title: 'Modern C++ MEX extensions and bidirectional Python interop',
          summary:
            'When an algorithm is inherently sequential and cannot be vectorized (like Dijkstra\'s graph search, tree traversal, or custom binary parsing), compile a modern C++ MEX extension (mex myKernel.cpp) using matlab::mex::Function and matlab::data::TypedArray<double> for native machine speed with bounds-safe C++ views. To reuse Python ML or data libraries directly inside MATLAB without rewriting code, configure pyenv and call py.numpy / py.scipy directly—or call MATLAB routines from Python via the MATLAB Engine API.',
          topics: ['modern C++ MEX API (matlab::mex::Function)', 'matlab::data::TypedArray and ArrayFactory', 'mex -R2018a interleaved complex memory layout', 'calling Python via pyenv and py.* modules', 'marshaling overhead at language boundaries'],
          practice:
            'Compile a minimal C++ MEX function computing an in-place prefix sum or moving median, verify exact output parity against a pure MATLAB reference in matlab.unittest, and compare timeit speeds.',
        },
        {
          id: 'matlab-coder-and-embedded-c',
          title: 'Generating standalone C/C++ with MATLAB Coder (%#codegen)',
          summary:
            'MATLAB Coder compiles numerical MATLAB algorithms directly into clean, dependency-free ANSI C/C++ for embedded controllers, drones, and real-time DSP targets—eliminating the error-prone manual port from prototype to C. Mark entry-point functions with %#codegen so Code Analyzer immediately flags unsupported constructs (dynamic eval, unbounded heterogeneous cells, graphics calls), specify input types/sizes with coder.typeof, and validate numerical equivalence via automated Software-in-the-Loop (SIL) tests.',
          topics: ['%#codegen pragma and Code Analyzer checks', 'fixed-size vs bounded variable-size arrays', 'coder.typeof entry-point type specifications', 'avoiding heap malloc on embedded targets', 'SIL/PIL numerical equivalence verification'],
          practice:
            'Annotate an IIR biquad filter or Kalman predict/update step with %#codegen and an arguments block, resolving every Code Analyzer codegen compatibility warning cleanly.',
        },
        {
          id: 'packages-projects-and-toolboxes',
          title: 'Namespaces (+pkg), MATLAB Projects (.prj), and .mltbx toolboxes',
          summary:
            'Flat folders of scripts quickly suffer silent function shadowing on MATLAB\'s global search path (diagnose shadowing anytime with which -all fname). Organize reusable libraries inside +namespace package folders with private/ helpers, manage clean isolated paths and startup/shutdown hooks with a MATLAB Project (.prj), pin test fixtures, and distribute versioned installations cleanly as .mltbx toolbox packages.',
          topics: ['+namespace package folders and import hygiene', 'private/ internal helper folders', 'which -all path-shadowing diagnostics', 'MATLAB Projects (.prj) path & dependency management', 'packaging versioned .mltbx toolboxes'],
          practice:
            'Refactor a multi-file analysis into a +dspkit package namespace with a private/ helper and test folder, verify clean resolution via which -all, and run the full test suite from a fresh path.',
        },
      ],
      checkpoint:
        'Deliver a namespaced +toolbox package with arguments-validated APIs, matlab.unittest tolerance suites, timeit + memory-profiler reports, and either a C++ MEX kernel or %#codegen-clean embedded numerical module.',
    },
  ],
  projects: [
    {
      id: 'sampling-aliasing-lab',
      title: 'Nyquist sampling and aliasing interactive visual lab',
      level: 'foundation',
      pitch:
        'Generate continuous-reference and discretely sampled sine waves across sub-Nyquist, critical, and oversampled rates to visualize aliasing fold-back clearly. Practice exact periodic sample grids, explicit tiledlayout axes handles, and vector PDF export.',
      skills: ['periodic sample grids', 'tiledlayout and axes handles', 'exportgraphics'],
      milestones: [
        'Construct fine reference grids alongside coarse discrete sample points without endpoint drift',
        'Render a 3-panel tiledlayout comparing oversampled, Nyquist, and aliased reconstructions',
        'Label physical units, legends, and linkaxes cleanly, exporting a crisp vector PDF',
      ],
    },
    {
      id: 'sensor-band-anomaly-masker',
      title: 'Multi-channel sensor band-masking and cleanup utility',
      level: 'foundation',
      pitch:
        'Ingest a multi-channel matrix with injected NaN dropouts and out-of-range spikes, highlight in-band versus out-of-band readings via logical indexing, and normalize each channel using implicit expansion. Practice avoiding loops and complex/transpose traps.',
      skills: ['logical indexing and isfinite', 'implicit expansion', 'matrix slicing'],
      milestones: [
        'Build compound logical masks isolating valid readings strictly within inclusive bounds',
        'Compute per-channel means, standard deviations, and dropout counts without NaN contamination',
        'Verify inclusive boundary edge cases and export a color-coded anomaly heatmap',
      ],
    },
    {
      id: 'instrument-calibration-fitter',
      title: 'Instrument calibration curve fitter and residual analyzer',
      level: 'core',
      pitch:
        'Load raw bench measurements into a MATLAB table, fit polynomial and piecewise calibration curves using QR backslash (\\) instead of normal equations, and inspect conditioning and residuals. Validate every public function with arguments blocks.',
      skills: ['tables and readtable', 'backslash (\\) least squares', 'arguments validation'],
      milestones: [
        'Import noisy bench CSVs with detectImportOptions and filter outliers cleanly',
        'Solve calibration coefficients via centered Vandermonde QR backslash and report cond(A)',
        'Plot fitted curve alongside residual distribution and verify round-trip inverse lookup',
      ],
    },
    {
      id: 'waveform-pulse-segmenter',
      title: 'Vectorized waveform threshold pulse segmenter',
      level: 'core',
      pitch:
        'Detect every contiguous burst where a noisy sensor waveform exceeds an adaptive threshold using logical diff edge detection—correctly handling pulses that start at sample 1 or remain high at sample end. Package into clean local-helper functions.',
      skills: ['logical indexing and diff', 'edge-case boundary handling', 'arguments validation'],
      milestones: [
        'Locate rising and falling edges in O(n) vectorized code using padded logical diff',
        'Compute pulse duration, peak amplitude, and integrated area for each detected segment',
        'Verify edge cases: empty signal, always-above-threshold, single-sample spikes, and endpoint touches',
      ],
    },
    {
      id: 'fft-spectral-analyzer',
      title: 'Windowed FFT spectral analyzer and THD calculator',
      level: 'core',
      pitch:
        'Build a reusable frequency-domain inspection tool computing properly scaled one-sided amplitude spectra, Hann-windowed leakage suppression, and Total Harmonic Distortion (THD) from time-domain captures. Verify Parseval energy conservation automatically.',
      skills: ['fft / ifft scaling', 'Hann windowing', 'one-sided frequency bins'],
      milestones: [
        'Implement exact one-sided amplitude scaling and fftshift two-sided inspection views',
        'Detect fundamental and harmonic peaks accurately on both bin-aligned and off-bin tones',
        'Verify Parseval time-vs-frequency energy equality within 1e-12 relative tolerance',
      ],
    },
    {
      id: 'sparse-2d-truss-fea-solver',
      title: 'Sparse 2D structural truss / Poisson finite-element solver',
      level: 'advanced',
      pitch:
        'Assemble a large sparse stiffness matrix from element connectivity triplets via sparse(i, j, v), enforce boundary conditions, visualize sparsity and fill-in with spy/amd, and benchmark direct \\ against preconditioned pcg. Check equilibrium residuals rigorously.',
      skills: ['triplet sparse assembly', 'amd fill-in and pcg/ichol', 'conditioning and residuals'],
      milestones: [
        'Assemble global stiffness matrix purely from (i, j, v) triplets with zero loop insertion',
        'Apply Dirichlet constraints cleanly and compare direct \\ versus ichol-preconditioned pcg',
        'Report equilibrium force residuals norm(K*u - f)/norm(f) and visualize deformed mesh',
      ],
      stretch: 'Compare convergence error across 3 mesh refinements on a loglog plot to verify O(h^2) order.',
    },
    {
      id: 'stiff-ode-control-sim',
      title: 'PID-controlled nonlinear pendulum and stiff ODE simulator',
      level: 'advanced',
      pitch:
        'Model a nonlinear inverted pendulum or chemical reactor as a first-order state-space system using a value-class PID controller. Integrate trajectories with ode45 and ode15s including Events zero-crossing termination, and animate motion smoothly via YData handle updates.',
      skills: ['ode45 / ode15s and Events', 'value classes (classdef)', 'YData / drawnow limitrate'],
      milestones: [
        'Encapsulate controller gains and state inside a validated value class',
        'Detect failure/impact angles cleanly using an odeset Events zero-crossing function',
        'Animate trajectories at smooth frame rates updating existing line handles with drawnow limitrate',
      ],
    },
    {
      id: 'svd-image-denoiser-compressor',
      title: 'Truncated-SVD image compressor and ill-posed deblurring lab',
      level: 'advanced',
      pitch:
        'Explore singular value decay and numerical regularization by building an economy-SVD rank-k image compressor alongside a Tikhonov-regularized 1D/2D deconvolution solver. Measure PSNR, compression ratio, and L-curve regularization tradeoffs.',
      skills: ['svd(A, "econ")', 'Tikhonov regularization', 'floating-point stability'],
      milestones: [
        'Decompose RGB/grayscale channels with svd(A, "econ") and plot singular value spectrum',
        'Demonstrate naive inverse noise explosion vs Tikhonov-regularized deblurring',
        'Quantify reconstruction error and memory savings across target ranks',
      ],
    },
    {
      id: 'tested-dsp-toolbox-package',
      title: 'Namespaced +dspkit toolbox with matlab.unittest & C++ MEX kernel',
      level: 'expert',
      pitch:
        'Package a reusable signal-filtering library inside a +dspkit namespace with private helpers and full matlab.unittest parameterized tolerance suites. Accelerate hot filtering with a compiled C++ MEX median/FIR kernel benchmarked against pure MATLAB using timeit and memory profiling.',
      skills: ['+namespace packaging', 'matlab.unittest tolerances', 'C++ MEX and timeit profiling'],
      milestones: [
        'Organize public validated APIs in +dspkit with private/ helpers and clean .prj path setup',
        'Implement a C++ MEX kernel matching the pure MATLAB reference within 1e-13 RelTol',
        'Pass headless matlab -batch runtests with coverage and publish timeit + memory-profiler tables',
      ],
    },
    {
      id: 'transient-2d-thermal-study',
      title: 'Profiled 2D transient heat equation solver with Crank-Nicolson & %#codegen',
      level: 'expert',
      pitch:
        'Build a reproducible 2D transient heat-diffusion solver comparing explicit forward-Euler stability limits against unconditionally stable sparse Crank-Nicolson (reusing decomposition factors each step). Audit column-major locality, verify %#codegen readiness, and publish convergence & memory benchmarks.',
      skills: ['sparse decomposition reuse', 'column-major & memory profiling', 'matlab.unittest & %#codegen'],
      milestones: [
        'Implement both explicit vectorized stepping and implicit Crank-Nicolson with cached sparse factors',
        'Verify spatial/temporal convergence against an analytical Fourier solution via matlab.unittest',
        'Profile runtime and peak memory across 64^2..512^2 grids and verify zero %#codegen warnings',
      ],
    },
  ],
  books: [
    {
      title: 'Numerical Computing with MATLAB',
      author: 'Cleve Moler',
      kind: 'book',
      free: true,
      url: 'https://www.mathworks.com/moler/chapters.html',
      note: 'Written by MATLAB\'s creator; crystal-clear blend of numerical linear algebra, FFTs, ODEs, and idiomatic MATLAB.',
    },
    {
      title: 'MATLAB Guide (3rd Edition)',
      author: 'Desmond J. Higham and Nicholas J. Higham',
      kind: 'book',
      note: 'Concise, authoritative reference by renowned numerical analysts covering language subtleties, sparse matrices, and precision.',
    },
    {
      title: 'Accelerating MATLAB Performance',
      author: 'Yair M. Altman',
      kind: 'book',
      note: 'Exhaustive deep dive into MATLAB profiling, memory layout, Copy-on-Write, JIT optimization, MEX, and parallelization.',
    },
    {
      title: 'Scientific Computing with MATLAB and Octave',
      author: 'Alfio Quarteroni, Fausto Saleri, and Paola Gervasio',
      kind: 'book',
      note: 'Rigorous engineering textbook connecting approximation theory, linear solvers, and PDEs to runnable scripts.',
    },
  ],
  resources: [
    {
      title: 'MATLAB Official Documentation',
      kind: 'docs',
      url: 'https://www.mathworks.com/help/matlab/',
      free: true,
      note: 'Comprehensive reference for every matrix function, arguments validation, OOP, MEX C++, and matlab.unittest.',
    },
    {
      title: 'MATLAB Onramp',
      kind: 'course',
      url: 'https://matlabacademy.mathworks.com/details/matlab-onramp/gettingstarted',
      free: true,
      note: 'Official free interactive 2-hour browser-based course for getting fluent in matrices, indexing, and plotting.',
    },
    {
      title: 'Numerical Computing with MATLAB (Free Online Chapters)',
      kind: 'book',
      url: 'https://www.mathworks.com/moler/chapters.html',
      free: true,
      note: 'Cleve Moler\'s classic textbook available freely online with companion .m code.',
    },
    {
      title: 'MATLAB Cody',
      kind: 'practice',
      url: 'https://www.mathworks.com/matlabcentral/cody',
      free: true,
      note: 'Interactive MATLAB problem bank for sharpening vectorization, indexing, and numerical problem solving.',
    },
    {
      title: 'GNU Octave',
      kind: 'tool',
      url: 'https://octave.org/',
      free: true,
      note: 'Free open-source scientific environment largely compatible with core MATLAB matrix, plotting, and linear-algebra syntax.',
    },
  ],
}
