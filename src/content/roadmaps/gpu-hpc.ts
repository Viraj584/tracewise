import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: 'gpu-hpc',
  title: 'GPU & high-performance computing',
  summary:
    'Design, profile, and scale throughput-oriented parallel kernels across modern GPUs, SIMD CPUs, and multi-node HPC clusters from verified serial baselines to roofline efficiency.',
  visual: 'cache-hit',
  outcome: 'GPU kernel engineer, HPC engineer, or ML systems performance engineer',
  nodes: [
    {
      "id": "cpp-cuda-foundations",
      "title": "C, C++ & CUDA programming foundations",
      "level": "foundation",
      "summary": "GPU and HPC engineering runs directly on C/C++ and CUDA (with Python bindings for orchestration). Before writing parallel kernels, master contiguous memory layout, pointers, templates, compiler optimization flags (-O3), and CUDA kernel launch syntax.",
      "topics": [
        "C/C++ pointers, contiguous arrays, row-major layout, and manual memory management",
        "Compiler flags (-O3, -march=native), build systems (CMake), and reading assembly",
        "CUDA C++ basics: __global__ kernels, threadIdx/blockIdx, cudaMalloc, and cudaMemcpy",
        "Python + PyTorch/CuPy basics for benchmarking and calling native extensions"
      ],
      "dependsOn": [],
      "languages": [
        "cpp",
        "cuda",
        "c",
        "python"
      ],
      "resources": [
        {
          "title": "NVIDIA CUDA C++ Programming Guide",
          "kind": "docs",
          "url": "https://docs.nvidia.com/cuda/cuda-c-programming-guide/",
          "free": true
        },
        {
          "title": "Learn C++ (learncpp.com)",
          "kind": "docs",
          "url": "https://www.learncpp.com/",
          "free": true
        }
      ]
    },
    {
      id: 'computer-arch-memory-hierarchy',
      title: 'CPU/GPU architecture & roofline model',
      level: 'foundation',
      summary:
        'High-performance computing starts with hardware realities: modern processors compute far faster than DRAM can feed them, making memory bandwidth and latency the primary limiters of most kernels. Applying the Roofline Model—plotting arithmetic intensity (FLOPs per byte moved) against peak compute and HBM/DRAM bandwidth—tells you immediately whether a workload is memory-bound or compute-bound. Beginners routinely optimize arithmetic expressions in a kernel that is 95% stalled waiting on global memory reads.',
      topics: [
        'Latency-optimized CPUs (deep caches, branch predictors, OoO) vs throughput-optimized GPUs (SMs/CUs, massive thread latency hiding)',
        'Memory hierarchy: registers, L1/shared memory, L2 cache, HBM/GDDR, PCIe/NVLink, and NUMA domains',
        'Roofline performance model: arithmetic intensity (FLOP/byte), ridge point, and Speed-of-Light (SOL) ceilings',
        'Amdahl’s Law (strong scaling ceiling) vs Gustafson’s Law (weak scaling with problem size)',
      ],
      dependsOn: [],
      languages: ['cpp', 'cuda', 'c'],
      resources: [
        {
          title: 'NERSC: Roofline Performance Model Guide',
          kind: 'docs',
          url: 'https://docs.nersc.gov/tools/performance/roofline/',
          free: true,
          note: 'Practical guide to constructing and reading empirical rooflines on CPUs and GPUs.',
        },
      ],
    },
    {
      id: 'floating-point-numerical-accuracy',
      title: 'IEEE-754 arithmetic & numerical stability',
      level: 'foundation',
      summary:
        'Parallelizing numerical code changes the order in which floating-point additions execute, and IEEE-754 addition is not associative: `(a + b) + c` often differs from `a + (b + c)`. Understanding rounding error, catastrophic cancellation, subnormals, FMA (Fused Multiply-Add), and Kahan/pairwise summation lets you define meaningful relative/absolute tolerances instead of chasing phantom bit differences. Comparing GPU results to a CPU baseline with exact `==` equality or blind `-ffast-math` hides real bugs and NaN propagation.',
      topics: [
        'IEEE-754 formats: FP64, FP32, TF32, FP16, BF16, and FP8 dynamic range vs mantissa precision',
        'Non-associativity of parallel sums, catastrophic cancellation, and conditioning of numerical algorithms',
        'Fused Multiply-Add (FMA), pairwise/Kahan compensated summation, and relative vs ULP error bounds',
        'Special values (NaN, +/-Inf, subnormals) and hazards of aggressive compiler flags (`--use_fast_math`)',
      ],
      dependsOn: [],
      languages: ['cpp', 'cuda', 'python'],
      resources: [
        {
          title: 'NVIDIA Documentation: Floating Point and IEEE 754 Compliance for GPUs',
          kind: 'docs',
          url: 'https://docs.nvidia.com/cuda/floating-point/index.html',
          free: true,
          note: 'Explains FMA, precision differences between host and GPU, and verifying numerical accuracy.',
        },
      ],
    },
    {
      id: 'benchmarking-serial-baselines',
      title: 'Benchmarking & verified serial baselines',
      level: 'foundation',
      summary:
        'A fast parallel implementation that computes the wrong answer—or beats a debug-compiled `-O0` loop—proves nothing. Establishing a clean, `-O3`-optimized serial reference implementation paired with warm-up iterations, GPU event timers (`cudaEventRecord`), and statistical throughput metrics (GB/s, GFLOP/s) creates an honest yardstick for every optimization. Timing asynchronous GPU kernel launches with CPU wall clocks without calling `cudaDeviceSynchronize()` measures launch overhead instead of execution time.',
      topics: [
        'Building a verified, compiler-optimized (`-O3 -march=native`) serial reference oracle',
        'Accurate timing: GPU `cudaEventElapsedTime`, warm-up runs, clock locking, and median/p95 reporting',
        'Translating runtime into effective memory bandwidth (GB/s) and compute throughput (TFLOP/s)',
        'Checking CUDA/HIP API errors on every call and testing non-power-of-two boundary sizes',
      ],
      dependsOn: ['cpp-cuda-foundations', 'computer-arch-memory-hierarchy', 'floating-point-numerical-accuracy'],
      languages: ['cpp', 'cuda', 'c'],
      resources: [
        {
          title: 'NVIDIA Technical Blog: How to Implement Performance Metrics in CUDA C/C++',
          kind: 'article',
          url: 'https://developer.nvidia.com/blog/how-implement-performance-metrics-cuda-cc/',
          free: true,
        },
      ],
    },
    {
      id: 'cpu-simd-vectorization',
      title: 'CPU SIMD, cache blocking & OpenMP',
      level: 'foundation',
      summary:
        'Before reaching for a GPU cluster, squeezing full throughput out of multicore CPUs teaches the exact locality and vectorization principles that dominate GPU kernels. Structuring data as Structure-of-Arrays (SoA) for AVX2/AVX-512/NEON vectorization, tiling loops to fit L1/L2 caches, and scaling across cores with OpenMP with NUMA first-touch placement routinely yields 20–50x speedups over naive C++. Ignoring false sharing across 64-byte cache lines causes multithreaded loops to run slower as you add cores.',
      topics: [
        'SIMD vector lanes (AVX2, AVX-512, ARM NEON/SVE), auto-vectorization reports (`-Rpass=loop-vectorize`), and intrinsics',
        'Cache blocking (loop tiling), software prefetching, and AoS-to-SoA layout transforms',
        'Shared-memory threading with OpenMP (`parallel for`, `reduction`, `simd`, schedule policies)',
        'Eliminating false sharing, thread affinity pinning, and NUMA first-touch memory allocation',
      ],
      dependsOn: ['benchmarking-serial-baselines'],
      languages: ['cpp', 'c', 'fortran'],
      resources: [
        {
          title: 'OpenMP Official Specifications & Examples',
          kind: 'docs',
          url: 'https://www.openmp.org/specifications/',
          free: true,
        },
        {
          title: 'Algorithmica: HPC — Algorithms for Modern Hardware',
          kind: 'book',
          author: 'Sergey Slotin',
          url: 'https://en.algorithmica.org/hpc/',
          free: true,
          note: 'Clear, measurement-driven online book on CPU caches, SIMD, and branchless code.',
        },
      ],
    },
    {
      id: 'gpu-execution-model-simt',
      title: 'GPU SIMT execution, grids & warps',
      level: 'foundation',
      summary:
        'GPUs achieve massive throughput by executing thousands of lightweight threads grouped into 32-thread warps (NVIDIA) or 32/64-thread wavefronts (AMD) scheduled on Streaming Multiprocessors (SMs). Mapping problem domains onto 1D/2D/3D grids and thread blocks—using grid-stride loops and strict bounds guards—lets one kernel scale cleanly from laptop GPUs to data-center accelerators. Assuming thread blocks execute in index order or forgetting bounds checks for partial tail blocks causes out-of-bounds memory corruption.',
      topics: [
        'SIMT programming model: grids, thread blocks (CTAs), warps/wavefronts, and SMs/Compute Units',
        '1D/2D/3D global thread indexing, ceiling-division grid sizing, and grid-stride loops',
        'Independent block scheduling guarantees and why inter-block synchronization inside a kernel deadlocks',
        'CUDA C++ / HIP compilation flow (`nvcc`, PTX virtual ISA, SASS machine code, `--arch=sm_XX`)',
      ],
      dependsOn: ['cpp-cuda-foundations', 'benchmarking-serial-baselines'],
      languages: ['cuda', 'cpp'],
      resources: [
        {
          title: 'NVIDIA CUDA C++ Programming Guide',
          kind: 'docs',
          url: 'https://docs.nvidia.com/cuda/cuda-c-programming-guide/index.html',
          free: true,
          note: 'The definitive official specification of CUDA execution, memory, and APIs.',
        },
      ],
    },
    {
      id: 'gpu-memory-spaces-coalescing',
      title: 'Device memory spaces & coalescing',
      level: 'core',
      summary:
        'Global memory transactions on a GPU move data in aligned 32-byte or 128-byte cache-line sectors, so how adjacent threads within a warp index arrays determines whether you hit 90% or 10% of HBM bandwidth. Arranging arrays so consecutive `threadIdx.x` lanes access consecutive addresses (coalescing), leveraging vectorized 128-bit loads (`float4`), and understanding register spilling vs L1/L2 caching unlocks dramatic gains immediately. Iterating column-wise over a row-major matrix across warp lanes wastes over 90% of fetched bytes.',
      topics: [
        'GPU memory hierarchy: per-thread registers, local (spilled) memory, shared memory, constant/L2, and global HBM',
        'Memory coalescing rules for 32-byte/128-byte sectors and diagnosing uncoalesced strided accesses',
        'Vectorized memory access (`float4` / `int4`), read-only cache (`__ldg`), and `__restrict__` pointers',
        'Host-to-device memory management: `cudaMalloc`, Unified Memory page faults, and PCIe bottleneck math',
      ],
      dependsOn: ['gpu-execution-model-simt'],
      languages: ['cuda', 'cpp'],
      resources: [
        {
          title: 'NVIDIA CUDA C++ Best Practices Guide: Memory Optimizations',
          kind: 'docs',
          url: 'https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html#memory-optimizations',
          free: true,
        },
      ],
    },
    {
      id: 'shared-memory-tiling-banks',
      title: 'Shared memory, tiling & bank conflicts',
      level: 'core',
      summary:
        'On-chip shared memory is a programmer-managed scratchpad sitting inside every SM with orders of magnitude higher bandwidth and lower latency than global DRAM. Collaboratively loading tiles of a matrix or stencil halo into `__shared__` memory—synchronized with `__syncthreads()`—multiplies arithmetic intensity by reusing each loaded element dozens of times. Accessing shared memory at stride-32 triggers 32-way bank conflicts that serialize the entire warp unless you pad the stride or swizzle addresses.',
      topics: [
        'Static vs dynamic `__shared__` memory allocation and SM shared-memory / L1 cache carving',
        '2D tiled algorithms: matrix transpose, tiled matrix multiplication, and 1D/2D stencil halos',
        '32-bank shared memory layout, broadcast vs N-way bank conflicts, and +1 column padding / XOR swizzling',
        'Barrier safety: why placing `__syncthreads()` inside a divergent branch hangs the GPU',
      ],
      dependsOn: ['gpu-memory-spaces-coalescing'],
      languages: ['cuda', 'cpp'],
      resources: [
        {
          title: 'NVIDIA Technical Blog: Using Shared Memory in CUDA C/C++',
          kind: 'article',
          url: 'https://developer.nvidia.com/blog/using-shared-memory-cuda-cc/',
          free: true,
        },
      ],
    },
    {
      id: 'warp-primitives-divergence',
      title: 'Warp shuffles, divergence & occupancy',
      level: 'core',
      summary:
        'Because all 32 threads in a warp execute in lockstep (or via independent thread scheduling masks on modern architectures), divergent `if/else` branches inside a warp execute both paths sequentially with masked lanes. Mastering warp-level register shuffles (`__shfl_down_sync`, `__ballot_sync`) lets threads exchange values directly without touching shared memory or block barriers, while balancing register count against SM occupancy hides memory stalls. Chasing 100% theoretical occupancy blindly often backfires when extra per-thread registers allow much higher instruction-level parallelism (ILP).',
      topics: [
        'Control-flow divergence within a warp, predication, and reorganizing data to keep warps uniform',
        'Warp-level intrinsics: `__shfl_down_sync`, `__shfl_xor_sync`, `__ballot_sync`, and active masks',
        'Theoretical vs achieved occupancy: register pressure, shared memory footprint, and block size limits',
        'Latency hiding via warp switching vs Instruction-Level Parallelism (ILP) and thread coarsening',
      ],
      dependsOn: ['gpu-memory-spaces-coalescing'],
      languages: ['cuda', 'cpp'],
      resources: [
        {
          title: 'NVIDIA Technical Blog: Using CUDA Warp-Level Primitives',
          kind: 'article',
          url: 'https://developer.nvidia.com/blog/using-cuda-warp-level-primitives/',
          free: true,
        },
      ],
    },
    {
      id: 'parallel-primitives-reduction-scan',
      title: 'Reductions, prefix scans & histograms',
      level: 'core',
      summary:
        'Most complex GPU algorithms—stream compaction, radix sort, sparse matrix assembly, and softmax—compose a handful of foundational parallel primitives: reduction, prefix sum (scan), and histogramming. Implementing sequential-addressing tree reductions, Blelloch/Kogge-Stone and decoupled-lookback single-pass scans, and shared-memory privatized histograms avoids atomic contention bottlenecks. Calling `atomicAdd` directly on a single global address from 100,000 threads serializes the entire GPU to a crawl.',
      topics: [
        'Parallel tree reductions: eliminating divergence, warp-shuffle final stage, and grid-stride accumulation',
        'Inclusive/exclusive prefix sum (scan): Hillis-Steele, Blelloch work-efficient, and single-pass decoupled lookback',
        'Privatized per-block shared-memory histograms and Warp-Aggregated Atomics',
        'Stream compaction (select/filter), radix sort, and fused online reductions (like online Softmax)',
      ],
      dependsOn: ['shared-memory-tiling-banks', 'warp-primitives-divergence'],
      languages: ['cuda', 'cpp'],
      resources: [
        {
          title: 'NVIDIA CUB & CCCL Library Documentation',
          kind: 'docs',
          url: 'https://nvidia.github.io/cccl/',
          free: true,
          note: 'State-of-the-art reference implementations for block/warp/device reductions, scans, and sorts.',
        },
      ],
    },
    {
      id: 'host-device-streams-overlap',
      title: 'Pinned memory, streams & overlap',
      level: 'core',
      summary:
        'PCIe transfer bandwidth is 10x to 50x slower than GPU HBM, so synchronous `cudaMemcpy` calls easily turn a blazing kernel into an idle pipeline waiting on the host. Using page-locked (pinned) host memory (`cudaMallocHost`) and multiple non-default CUDA streams lets the DMA copy engines transfer chunk N+1 while the SMs compute chunk N and write back chunk N-1. Launching work onto the legacy default stream (stream 0) silently inserts global synchronization barriers that serialize every concurrent stream.',
      topics: [
        'Pageable vs page-locked (pinned) host memory and zero-copy DMA engine constraints',
        'Non-default CUDA streams, per-thread default stream (`--default-stream per-thread`), and events',
        'Multi-buffered pipelining: overlapping H2D copies, kernel compute, and D2H copies',
        'Avoiding accidental host-device synchronization (`cudaMalloc`, `cudaFree`, synchronous copies) inside loops',
      ],
      dependsOn: ['gpu-memory-spaces-coalescing'],
      languages: ['cuda', 'cpp'],
      resources: [
        {
          title: 'NVIDIA Technical Blog: How to Overlap Data Transfers in CUDA C/C++',
          kind: 'article',
          url: 'https://developer.nvidia.com/blog/how-overlap-data-transfers-cuda-cc/',
          free: true,
        },
      ],
    },
    {
      id: 'hpc-math-libraries',
      title: 'cuBLAS, cuFFT, Thrust & portable backends',
      level: 'core',
      summary:
        'Senior HPC engineers never rewrite standard BLAS or FFT routines from scratch unless custom fusion justifies it—vendor-tuned libraries achieve near-hardware-peak efficiency across generations. Mastering cuBLAS/cuBLASLt, cuFFT, cuSPARSE, and CCCL/Thrust alongside portable performance frameworks (HIP/ROCm, SYCL, Kokkos, OpenACC) lets you deliver fast, maintainable scientific and AI code across NVIDIA, AMD, and Intel hardware. Writing bespoke naive matrix multiply when cuBLASLt or Kokkos exists wastes months while running 10x slower.',
      topics: [
        'Vendor math stacks: cuBLAS/cuBLASLt, cuFFT, cuSOLVER, cuSPARSE, and AMD rocBLAS/rocFFT equivalents',
        'Algorithmic building blocks with Thrust / CCCL (`transform_reduce`, `sort_by_key`, custom iterators)',
        'Performance portability layers: HIP/ROCm, Kokkos, SYCL, and OpenMP target offload',
        'Interoperating cleanly with Python scientific stacks via DLPack, pybind11/nanobind, and CuPy',
      ],
      dependsOn: ['shared-memory-tiling-banks', 'host-device-streams-overlap'],
      languages: ['cuda', 'cpp', 'python'],
      resources: [
        {
          title: 'Kokkos Programming Model Documentation',
          kind: 'docs',
          url: 'https://kokkos.org/kokkos-core-wiki/',
          free: true,
          note: 'Leading C++ performance-portability ecosystem used across national lab HPC codes.',
        },
      ],
    },
    {
      id: 'nsight-profiling-roofline',
      title: 'Nsight Systems, Nsight Compute & tuning',
      level: 'advanced',
      summary:
        'Optimizing GPU code without hardware performance counters is pure guesswork because bottlenecks shift unpredictably between HBM bandwidth, L1 cache, warp stall reasons, and host launch overhead. Using Nsight Systems (`nsys`) for timeline-level CPU/GPU bubbles and Nsight Compute (`ncu`) for per-kernel Speed-of-Light percentages, roofline plots, and warp stall histograms turns tuning into an exact engineering loop. Profiling debug (`-G`) builds or focusing on a kernel that takes 2% of total wall time wastes engineering cycles.',
      topics: [
        'System-wide timeline analysis with `nsys` + NVTX range markers: launch latency, stream gaps, PCIe stalls',
        'Kernel-level dissection with `ncu`: Memory/Compute SOL%, empirical Roofline, L1/L2 hit rates, sector efficiency',
        'Reading warp stall reasons: Long Scoreboard (DRAM), Short Scoreboard (SMEM), Wait, Barrier, Math Pipe Throttle',
        'Inspecting PTX and SASS assembly (`cuobjdump --dump-sass`) to verify register spills and FMA emission',
      ],
      dependsOn: ['parallel-primitives-reduction-scan', 'host-device-streams-overlap'],
      languages: ['cuda', 'cpp', 'bash'],
      resources: [
        {
          title: 'NVIDIA Nsight Compute Documentation: Kernel Profiling Guide',
          kind: 'docs',
          url: 'https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html',
          free: true,
          note: 'Essential manual for interpreting SOL metrics, roofline charts, and warp stall causes.',
        },
      ],
    },
    {
      id: 'high-perf-gemm-tensor-cores',
      title: 'High-performance GEMM & Tensor Cores',
      level: 'advanced',
      summary:
        'General Matrix Multiplication (GEMM) underpins deep learning, linear solvers, and scientific simulation, and achieving 80–95% of cuBLAS peak requires coordinating every layer of the GPU memory hierarchy at once. Combining 2D block tiling, warp tiling, per-thread register blocking (outer products), vectorized loads, shared-memory double buffering, and hardware Matrix Multiply-Accumulate (`wmma` / `mma.sync` / `wgmma` Tensor Cores) reveals how modern accelerators hit hundreds of TFLOP/s. Skipping register-level tiling leaves a shared-memory GEMM bottlenecked on SMEM bandwidth at a fraction of peak FLOP/s.',
      topics: [
        'Hierarchical GEMM tiling: thread-block tile (SMEM) → warp tile → thread register micro-tile',
        'Register blocking via outer products to maximize FMA-to-load ratio and hide shared-memory latency',
        'Software pipelining / double buffering shared-memory stages to overlap loads with math',
        'Hardware matrix units: Tensor Cores (WMMA, PTX `mma.sync`, Hopper `wgmma`) and AMD Matrix Cores',
        'Handling arbitrary matrix shapes, split-K / stream-K load balancing, and epilogue fusion (bias + GeLU)',
      ],
      dependsOn: ['shared-memory-tiling-banks', 'warp-primitives-divergence'],
      languages: ['cuda', 'cpp'],
      resources: [
        {
          title: 'How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance',
          kind: 'article',
          author: 'Simon Boehm',
          url: 'https://siboehm.com/articles/22/CUDA-MMM',
          free: true,
          note: 'Step-by-step worklog taking a naive CUDA GEMM from 300 GFLOP/s to >90% of cuBLAS.',
        },
      ],
    },
    {
      id: 'sparse-matrix-graph-gpu',
      title: 'Sparse matrices & irregular workloads',
      level: 'advanced',
      optional: true,
      summary:
        'Real-world finite-element meshes, scientific PDEs, and web graphs are overwhelmingly sparse and irregular, where row lengths vary from 2 to 20,000 non-zeros. Choosing appropriate sparse formats (CSR, ELLPACK, Sell-C-sigma, BSR) and load-balancing strategies (warp-per-row, merge-path SpMV, frontier worklists) prevents extreme thread divergence and tail-latency stragglers. Assigning one thread per row on power-law graphs leaves 31 lanes idle while a single hub vertex stalls the whole SM.',
      topics: [
        'Sparse storage layouts: COO, CSR/CSC, ELL, Sell-C-sigma, and Block-Sparse Row (BSR)',
        'SpMV and SpMM load balancing: scalar vs vector/warp-per-row vs merge-path decomposition',
        'GPU graph algorithms: BFS/SSSP frontier expansion, direction-optimizing traversal, and worklists',
        'Handling extreme degree skew and memory-latency-bound indirect gathers (`x[col_idx[j]]`)',
      ],
      dependsOn: ['parallel-primitives-reduction-scan'],
      languages: ['cuda', 'cpp'],
      resources: [
        {
          title: 'NVIDIA cuSPARSE Documentation',
          kind: 'docs',
          url: 'https://docs.nvidia.com/cuda/cusparse/index.html',
          free: true,
        },
      ],
    },
    {
      id: 'cuda-graphs-async-pipelines',
      title: 'CUDA Graphs, async copy & TMA',
      level: 'advanced',
      summary:
        'When an inference step or simulation tick launches hundreds of tiny 5-microsecond kernels, CPU launch latency dominates runtime and leaves the GPU mostly empty. Capturing kernel DAGs into CUDA Graphs submits an entire dependency graph in a single launch, while asynchronous global-to-shared hardware copy (`cp.async`, Hopper TMA) bypasses registers entirely to feed multi-stage pipelines. Updating graph parameters carelessly or ignoring stream-capture restrictions on host callbacks breaks replay efficiency.',
      topics: [
        'CPU launch-overhead bottlenecks and capturing/instantiating CUDA Graphs (explicit API vs stream capture)',
        'Updating kernel parameters in instantiated graphs without costly graph re-instantiation',
        'Hardware asynchronous copy (`cuda::memcpy_async` / `cp.async`) bypassing register files into SMEM',
        'Multi-stage producer-consumer pipelines, `cuda::barrier`, and Tensor Memory Accelerator (TMA) concepts',
      ],
      dependsOn: ['host-device-streams-overlap', 'shared-memory-tiling-banks'],
      languages: ['cuda', 'cpp'],
      resources: [
        {
          title: 'NVIDIA CUDA Programming Guide: CUDA Graphs',
          kind: 'docs',
          url: 'https://docs.nvidia.com/cuda/cuda-c-programming-guide/index.html#cuda-graphs',
          free: true,
        },
      ],
    },
    {
      id: 'mpi-distributed-memory',
      title: 'MPI & distributed-memory computing',
      level: 'advanced',
      summary:
        'Single-node memory and compute hit a hard wall on climate models, CFD solvers, and large-scale training clusters, requiring distributed-memory execution across hundreds of nodes with MPI. Mastering point-to-point non-blocking exchanges (`MPI_Isend`/`MPI_Irecv`), collective operations (`Allreduce`, `Allgather`, `Alltoall`), derived datatypes, and hybrid MPI+OpenMP/CUDA ranks lets you hide network latency behind local computation. Using blocking `MPI_Send` symmetrically between neighbor ranks is the classic recipe for instant distributed deadlocks once message sizes exceed the eager buffer.',
      topics: [
        'SPMD execution model, communicators, ranks, and point-to-point blocking vs non-blocking (`Isend`/`Irecv`)',
        'Deadlock prevention: avoiding eager-protocol assumptions with `Sendrecv` or non-blocking `Waitall`',
        'Collective algorithms: tree/ring `Allreduce`, `Broadcast`, `Scatter`/`Gather`, and `Alltoall`',
        'Hybrid MPI+OpenMP and MPI+GPU topologies, process placement, and InfiniBand / RoCE RDMA basics',
      ],
      dependsOn: ['cpu-simd-vectorization'],
      languages: ['cpp', 'c', 'fortran'],
      resources: [
        {
          title: 'MPI Forum: Official Message Passing Interface Standard',
          kind: 'docs',
          url: 'https://www.mpi-forum.org/docs/',
          free: true,
        },
        {
          title: 'LLNL HPC Tutorials: Message Passing Interface (MPI)',
          kind: 'docs',
          url: 'https://hpc-tutorials.llnl.gov/mpi/',
          free: true,
        },
      ],
    },
    {
      id: 'multi-gpu-nccl-nvlink',
      title: 'Multi-GPU scaling, NVLink & NCCL',
      level: 'advanced',
      summary:
        'Scaling from one GPU to an 8-GPU NVLink node—or 64 GPUs over InfiniBand—exposes interconnect topology as a first-class architectural constraint. Using NCCL/RCCL collectives (`ncclAllReduce`, `ncclReduceScatter`, `ncclAllGather`), GPUDirect P2P and RDMA, and overlapping communication streams with compute streams prevents expensive accelerators from sitting idle during synchronization. Routing GPU-to-GPU transfers through host system RAM instead of NVLink/GPUDirect slashes effective bandwidth by an order of magnitude.',
      topics: [
        'Interconnect topologies: PCIe switches, NUMA affinity, NVLink/NVSwitch, and GPUDirect RDMA',
        'NCCL / RCCL collectives: Ring vs Tree algorithms (`AllReduce`, `AllGather`, `ReduceScatter`, `AllToAll`)',
        'Peer-to-peer (P2P) direct device memory access and CUDA-aware MPI buffers',
        'Overlapping communication and compute: bucketing gradients, double-buffered chunks, and `nsys` NCCL traces',
      ],
      dependsOn: ['host-device-streams-overlap', 'mpi-distributed-memory'],
      languages: ['cuda', 'cpp', 'python'],
      resources: [
        {
          title: 'NVIDIA NCCL Official Documentation',
          kind: 'docs',
          url: 'https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/index.html',
          free: true,
          note: 'Covers collective semantics, stream usage, topology tuning, and multi-node RDMA.',
        },
      ],
    },
    {
      id: 'kernel-fusion-triton-cutlass',
      title: 'Kernel fusion, Triton & CUTLASS',
      level: 'expert',
      summary:
        'Memory-bound workloads like transformer attention, layer normalization, and scientific elementwise chains waste most of their time round-tripping intermediate tensors through HBM between separate kernels. Fusing producer-consumer stages into a single kernel—using OpenAI Triton, NVIDIA CUTLASS/CuTe layouts, or hand-tuned CUDA—keeps intermediates in SRAM and registers, yielding 3x to 6x real-world speedups (as exemplified by FlashAttention). Over-fusing indiscriminately can inflate register count past SM limits and trigger heavy local-memory spills that erase the bandwidth savings.',
      topics: [
        'Operator fusion math: eliminating HBM round-trips for elementwise, reduction, and epilogue chains',
        'Tile-based GPU DSLs: OpenAI Triton (`tl.load`, `tl.dot`, autotuning block sizes and warps)',
        'CUTLASS & CuTe tensor layouts, swizzled SMEM atoms, and composable GEMM/convolution templates',
        'IO-aware algorithms: tiling online Softmax + GEMM in FlashAttention without materializing N×N scores',
      ],
      dependsOn: ['high-perf-gemm-tensor-cores', 'nsight-profiling-roofline', 'cuda-graphs-async-pipelines'],
      languages: ['cuda', 'python', 'cpp'],
      resources: [
        {
          title: 'OpenAI Triton Language Documentation & Tutorials',
          kind: 'docs',
          url: 'https://triton-lang.org/main/index.html',
          free: true,
          note: 'Hands-on tutorials covering fused softmax, matmul, and FlashAttention in Triton.',
        },
        {
          title: 'NVIDIA CUTLASS & CuTe Documentation',
          kind: 'docs',
          url: 'https://github.com/NVIDIA/cutlass',
          free: true,
        },
      ],
    },
    {
      id: 'domain-decomposition-halo-exchange',
      title: 'Domain decomposition & halo exchange',
      level: 'expert',
      summary:
        'Distributed PDE solvers, molecular dynamics, and structured-grid simulations partition huge 2D/3D domains across GPUs or MPI ranks so each worker owns a local subdomain plus thin ghost (halo) boundaries. Packing and exchanging halo faces asynchronously with GPU-aware MPI/NCCL while simultaneously computing the interior cells hides communication behind arithmetic. Partitioning in 1D slabs instead of 2D/3D blocks maximizes surface-to-volume ratio and saturates the network prematurely as rank count grows.',
      topics: [
        '1D slab vs 2D pencil vs 3D block domain decomposition and surface-to-volume communication ratios',
        'Ghost/halo cell packing kernels, non-blocking boundary exchange, and interior/boundary overlap',
        'Load balancing irregular domains: space-filling curves (Morton/Hilbert) and dynamic repartitioning',
        'Verifying bit-level or tolerance-bounded invariance across 1, 2, 4, and 16 ranks',
      ],
      dependsOn: ['multi-gpu-nccl-nvlink', 'nsight-profiling-roofline'],
      languages: ['cuda', 'cpp', 'fortran'],
      resources: [
        {
          title: 'NVIDIA Technical Blog: Multi-GPU Programming with Standard Parallel C++ & MPI',
          kind: 'article',
          url: 'https://developer.nvidia.com/blog/',
          free: true,
        },
      ],
    },
    {
      id: 'hpc-clusters-slurm-io',
      title: 'Slurm clusters, parallel I/O & containers',
      level: 'expert',
      summary:
        'Production HPC jobs run on shared supercomputers managed by Slurm, backed by parallel filesystems (Lustre, GPFS) and reproducible container runtimes (Apptainer/Singularity). Configuring topology-aware `sbatch` allocations, checkpoint/restart fault tolerance, and collective parallel I/O (MPI-IO, Parallel HDF5) prevents jobs from thrashing metadata servers or losing 20 hours of compute to a single node failure. Writing one file per rank across 1,000 ranks overwhelms Lustre metadata servers and stalls the entire cluster.',
      topics: [
        'Job scheduling with Slurm (`sbatch`, `srun`, `--gpus-per-node`, CPU/NUMA binding, job arrays)',
        'Parallel filesystems (Lustre/GPFS striping), collective MPI-IO, Parallel HDF5, and ADIOS2',
        'Reproducible HPC environments via Spack, Environment Modules, and Apptainer/Singularity containers',
        'Asynchronous checkpoint/restart pipelines to survive multi-node MTBF hardware failures',
      ],
      dependsOn: ['mpi-distributed-memory'],
      languages: ['bash', 'cpp', 'python'],
      resources: [
        {
          title: 'Slurm Workload Manager Documentation',
          kind: 'docs',
          url: 'https://slurm.schedmd.com/documentation.html',
          free: true,
        },
      ],
    },
    {
      id: 'mixed-precision-quantized-kernels',
      title: 'FP16/BF16/FP8 & quantized kernels',
      level: 'expert',
      summary:
        'Modern GPU Tensor Cores deliver 2x to 8x more throughput and halve memory traffic when moving from FP32 to BF16, FP16, FP8, or INT4 weight-only quantization. Mastering mixed-precision accumulation (low-precision inputs accumulated in FP32), dynamic loss/block scaling, and dequantization-fused GEMV kernels lets you unlock hardware peaks without destabilizing convergence or solver residuals. Accumulating thousands of FP16 products directly into an FP16 accumulator overflows at 65,504 or loses all small updates to underflow.',
      topics: [
        'Mixed-precision compute: FP16/BF16/FP8 inputs with FP32 accumulation and iterative refinement',
        'Per-tensor, per-channel, and block-wise scaling factors for FP8 (E4M3/E5M2) and INT8/INT4',
        'Fused dequantize-on-the-fly GEMV/GEMM kernels for memory-bound LLM inference',
        'Validating accuracy drift and numerical divergence against FP64/FP32 reference trajectories',
      ],
      dependsOn: ['high-perf-gemm-tensor-cores'],
      languages: ['cuda', 'cpp', 'python'],
      resources: [
        {
          title: 'NVIDIA Documentation: Mixed-Precision Training & Tensor Core Performance',
          kind: 'docs',
          url: 'https://docs.nvidia.com/deeplearning/performance/mixed-precision-training/index.html',
          free: true,
        },
      ],
    },
    {
      id: 'scaling-laws-performance-engineering',
      title: 'Strong/weak scaling & cluster analysis',
      level: 'expert',
      summary:
        'Claiming a code "scales to 64 GPUs" means nothing until you measure strong scaling efficiency (fixed total problem size) and weak scaling efficiency (fixed work per worker) and account for every lost percentage point. Combining trace timelines, hardware counters, communication-to-computation overlap ratios, and analytical roofline models lets you predict cluster bottlenecks before burning thousands of GPU-hours. Reporting speedup against an unoptimized single-core Python loop instead of a strong baseline misleads both science and capacity budgets.',
      topics: [
        'Strong scaling vs weak scaling experiments, parallel efficiency curves, and Karp-Flatt serial fraction',
        'Isolating scaling limiters: load imbalance, straggler jitter, collective latency, and PCIe/network saturation',
        'End-to-end distributed tracing with Nsight Systems, Score-P, and PyTorch/Kineto traces',
        'Cost-per-solution and energy-per-FLOP (Joules/solution) trade-offs across precision and cluster sizes',
      ],
      dependsOn: ['domain-decomposition-halo-exchange', 'hpc-clusters-slurm-io', 'kernel-fusion-triton-cutlass'],
      languages: ['cpp', 'cuda', 'python'],
      resources: [
        {
          title: 'LLNL HPC Tutorials: Introduction to Parallel Computing',
          kind: 'docs',
          url: 'https://hpc.llnl.gov/documentation/tutorials/introduction-parallel-computing-tutorial',
          free: true,
        },
      ],
    },
  ],
  projects: [
    {
      id: 'gpu-hpc-cpu-roofline-lab',
      title: 'CPU SIMD, cache-blocked & OpenMP roofline lab',
      level: 'foundation',
      pitch:
        'Build a verified serial C++ benchmark suite for SAXPY, 2D stencil, and dense matrix multiplication, measure your machine’s empirical DRAM bandwidth and peak AVX2/NEON FLOP/s, and plot each optimization step onto a Roofline chart.',
      skills: ['Roofline model', 'SIMD vectorization', 'Cache blocking', 'OpenMP'],
      milestones: [
        'Write a `-O3` verified reference implementation and an empirical STREAM-like memory bandwidth probe.',
        'Optimize loops with AoS-to-SoA layouts, SIMD intrinsics/auto-vectorization, and L1/L2 cache blocking.',
        'Parallelize with OpenMP while eliminating false sharing and validating NUMA first-touch placement.',
        'Plot arithmetic intensity vs measured GFLOP/s on an empirical Roofline chart with tolerances verified.',
      ],
      stretch: 'Compare FP32 vs FP64 throughput and measure hardware L1/LLC cache misses via `perf stat`.',
    },
    {
      id: 'gpu-hpc-coalesced-transpose',
      title: 'Bandwidth-saturated GPU transpose & vector kernels',
      level: 'foundation',
      pitch:
        'Implement vector operations and an out-of-place 2D matrix transpose in CUDA or HIP, stepping systematically from naive uncoalesced accesses to shared-memory tiled, bank-conflict-free, vectorized loads until you exceed 80% of peak GPU HBM bandwidth.',
      skills: ['CUDA/HIP kernels', 'Memory coalescing', 'Shared memory', 'Bank conflicts'],
      milestones: [
        'Implement bounds-guarded grid-stride vector kernels tested across prime and partial-block sizes.',
        'Benchmark naive row-read/column-write transpose and quantify wasted memory sectors.',
        'Add shared-memory tiling with +1 column padding to eliminate 32-way bank conflicts.',
        'Measure effective GB/s with `cudaEventElapsedTime` and compare directly against device copy (`cudaMemcpy`) peak.',
      ],
      stretch: 'Add `float4` vectorized global loads/stores and verify gains in Nsight Compute.',
    },
    {
      id: 'gpu-hpc-reduction-scan-suite',
      title: 'Warp-shuffled reduction, scan & stream compaction',
      level: 'core',
      pitch:
        'Implement a library of core GPU parallel primitives—tree reduction, inclusive/exclusive prefix scan, privatized histogram, and predicate stream compaction—and measure both throughput and IEEE-754 numerical drift across reduction orders.',
      skills: ['Warp shuffles', 'Parallel reduction', 'Prefix scan', 'Numerical stability'],
      milestones: [
        'Build a warp-shuffle + vectorized-load reduction reaching >85% of peak device memory bandwidth.',
        'Implement multi-block Blelloch or decoupled-lookback prefix sum and verify against a CPU oracle.',
        'Build a shared-memory privatized 256-bin histogram outperforming naive global atomics by >10x.',
        'Quantify FP32 summation error vs FP64 ground truth across sequential, pairwise, and Kahan-compensated modes.',
      ],
      stretch: 'Use your prefix scan to implement a GPU radix sort and benchmark against `thrust::sort`.',
    },
    {
      id: 'gpu-hpc-stream-pipeline-profiler',
      title: 'Multi-stream H2D/compute/D2H pipeline & trace study',
      level: 'core',
      pitch:
        'Take a batch image-filtering or signal-processing workload bottlenecked by PCIe transfers and re-architect it with pinned host buffers, non-default CUDA streams, and chunked multi-buffering. Capture before-and-after Nsight Systems timelines with NVTX annotations proving full transfer/compute overlap.',
      skills: ['CUDA streams', 'Pinned memory', 'Nsight Systems', 'Pipeline overlap'],
      milestones: [
        'Profile the synchronous baseline in Nsight Systems showing idle SM gaps during `cudaMemcpy`.',
        'Replace pageable host allocations with pinned ring buffers and chunk batches across 4 non-default streams.',
        'Annotate host and device stages with NVTX ranges to verify DMA engine and SM concurrency.',
        'Eliminate implicit default-stream synchronizations and document end-to-end throughput speedup.',
      ],
      stretch: 'Capture the recurring per-batch kernel sequence into a CUDA Graph to remove host launch bubbles.',
    },
    {
      id: 'gpu-hpc-cublas-rival-gemm',
      title: 'Step-by-step CUDA GEMM worklog to Tensor Cores',
      level: 'advanced',
      pitch:
        'Optimize a dense matrix multiplication kernel from naive global reads through shared-memory tiling, 2D register blocking, vectorized `float4` loads, double buffering, and `wmma`/`mma.sync` Tensor Cores, documenting Nsight Compute SOL% and Roofline progress at every step.',
      skills: ['GEMM tiling', 'Register blocking', 'Tensor Cores', 'Nsight Compute'],
      milestones: [
        'Implement naive, coalesced, and shared-memory-tiled FP32 GEMM kernels verified against cuBLAS.',
        'Add 2D per-thread register outer-product tiling and `float4` vectorized loads with SMEM swizzling.',
        'Implement an FP16/BF16 Tensor Core kernel accumulating into FP32 and measure TFLOP/s.',
        'Inspect SASS and `ncu` warp stall reasons at every step, producing a full progression chart vs cuBLAS.',
      ],
      stretch: 'Fuse a bias-add + GELU epilogue directly into the GEMM writeback stage and measure saved HBM bytes.',
    },
    {
      id: 'gpu-hpc-fused-triton-attention',
      title: 'IO-aware fused softmax & FlashAttention kernel',
      level: 'advanced',
      pitch:
        'Implement both a fused online-softmax kernel and a tiled FlashAttention forward pass in Triton or CUDA that never materializes the full O(N^2) attention matrix in HBM. Verify numerical accuracy against PyTorch FP32 reference and benchmark memory footprint and runtime across sequence lengths up to 16k.',
      skills: ['Kernel fusion', 'Triton / CUDA', 'IO-aware algorithms', 'Numerical verification'],
      milestones: [
        'Implement an online single-pass fused row-wise Softmax kernel beating PyTorch eager mode.',
        'Tile Q, K, and V blocks in SRAM with online running max and log-sum-exp rescaling.',
        'Autotune block dimensions, number of warps, and pipeline stages for your target GPU.',
        'Benchmark HBM bytes moved, peak VRAM, and latency vs standard unfused attention across sequence lengths.',
      ],
      stretch: 'Add causal masking and variable-length sequence padding without computing masked upper-triangle tiles.',
    },
    {
      id: 'gpu-hpc-sparse-spmv-solver',
      title: 'Load-balanced sparse matrix (SpMV) & CG solver',
      level: 'advanced',
      pitch:
        'Build a GPU Conjugate Gradient iterative linear solver backed by CSR sparse matrix-vector multiplication, comparing scalar-per-row, warp-per-row, and merge-path load balancing on both regular finite-element meshes and skewed power-law matrices.',
      skills: ['Sparse formats', 'Load balancing', 'Iterative solvers', 'Memory bandwidth'],
      milestones: [
        'Load real SuiteSparse matrices in CSR format and verify SpMV accuracy against a CPU baseline.',
        'Compare scalar-per-row, warp-per-row, and adaptive/merge-path CSR SpMV kernels across skewed row distributions.',
        'Fuse dot-product and vector-update steps inside Conjugate Gradient to cut kernel launches and HBM traffic.',
        'Benchmark convergence time and effective bandwidth against cuSPARSE.',
      ],
      stretch: 'Capture the inner Conjugate Gradient loop in a CUDA Graph to eliminate CPU launch jitter.',
    },
    {
      id: 'gpu-hpc-distributed-stencil-halo',
      title: 'Multi-GPU / MPI 3D stencil solver with halo overlap',
      level: 'expert',
      pitch:
        'Implement a 3D heat/wave PDE stencil solver partitioned across multiple MPI ranks or GPUs with 2D/3D domain decomposition, asynchronous ghost-cell halo exchanges overlapping interior computation, and a full strong- and weak-scaling report.',
      skills: ['Domain decomposition', 'MPI / NCCL', 'Halo overlap', 'Scaling studies'],
      milestones: [
        'Partition a 3D grid with configurable 1D/2D/3D rank topologies and verified boundary conditions.',
        'Write GPU halo-pack/unpack kernels exchanging faces via non-blocking MPI or NCCL while computing interior cells.',
        'Verify numerical invariance (within tolerance) between 1, 2, 4, and 8 workers across 1,000 timesteps.',
        'Measure strong scaling, weak scaling, and communication-to-compute overlap timelines.',
      ],
      stretch: 'Add asynchronous parallel HDF5 checkpointing and prove exact restart after a simulated worker kill.',
    },
    {
      id: 'gpu-hpc-quantized-gemv-serving',
      title: 'Mixed-precision INT4/FP8 fused inference kernel',
      level: 'expert',
      pitch:
        'Design and benchmark a weight-quantized (INT4 or FP8 with block scaling) matrix-vector and small-batch GEMM kernel that dequantizes packed weights in registers on the fly, approaching theoretical HBM bandwidth limits for autoregressive token generation.',
      skills: ['Mixed precision', 'Bit-packing', 'Register dequantization', 'Roofline tuning'],
      milestones: [
        'Pack quantized weights and per-group FP16/BF16 scales into coalesced GPU-friendly memory layouts.',
        'Implement register-level bitwise dequantization fused directly into warp-reduced dot products.',
        'Validate max relative error and cosine similarity against FP32 reference projections.',
        'Benchmark effective weight-read bandwidth against FP16 cuBLAS across batch sizes 1, 4, 16, and 64.',
      ],
      stretch: 'Wrap the kernel as a PyTorch custom op (`torch.library`) compatible with `torch.compile` and CUDA Graphs.',
    },
  ],
  certifications: [],
  books: [
    'cuda-programming',
    'cuda-example',
    'parallel-computer',
    'systems-performance',
    'cpp-concurrency',
  ],
}
