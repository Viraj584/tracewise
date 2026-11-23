import type { Language } from '../schema'

export const language: Language = {
  id: 'cuda',
  name: 'CUDA',
  family: 'systems',
  year: 2007,
  creators: 'NVIDIA (Ian Buck and the CUDA engineering team)',
  paradigms: ['data-parallel', 'SIMT', 'heterogeneous systems'],
  typing: 'static, C++ host and device extensions',
  usedFor: ['deep learning kernels', 'scientific simulation', 'image and signal processing', 'GPU-accelerated databases and graphics'],
  tagline: 'Harness thousands of GPU threads, on-chip shared SRAM, and Tensor Cores with hardware-level precision.',
  hello: {
    lang: 'cpp',
    code: '__global__ void hello() {\n  printf("Hello from block %d thread %d\\n", blockIdx.x, threadIdx.x);\n}\nint main() { hello<<<1, 4>>>(); cudaDeviceSynchronize(); }',
  },
  visual: 'concurrency-threads',
  related: ['cpp', 'c', 'rust', 'python'],
  stages: [
    {
      level: 'foundation',
      title: 'GPU execution model, grids, and first kernels',
      goal: 'Compile CUDA C++ kernels with nvcc, index threads safely, check every GPU error, and benchmark honestly against a CPU baseline.',
      lessons: [
        {
          id: 'nvcc-host-device-model',
          title: 'Host vs device code and nvcc compilation',
          summary:
            'CUDA extends C++ with execution space qualifiers—__global__ for GPU kernels launched from the CPU, __device__ for GPU-only helpers, and __host__ for CPU code. The nvcc driver splits each .cu file, compiling device code to PTX/SASS for your target GPU architecture (-arch=sm_86, etc.) while delegating host code to g++ or MSVC. Because kernel launches <<<grid, block>>> are asynchronous, forgetting cudaDeviceSynchronize() lets main() exit before GPU printf buffers flush or work completes.',
          topics: ['nvcc split compilation', '__global__, __device__, __host__', '<<<grid, block>>> launch syntax', 'cudaDeviceSynchronize()', '-arch=native and SM targets'],
          snippet: {
            lang: 'cpp',
            code: '#include <cstdio>\n\n__global__ void scale(float* x, float a, int n) {\n  int i = blockIdx.x * blockDim.x + threadIdx.x;\n  if (i < n) x[i] *= a;\n}\n// Compile: nvcc -O3 -arch=native scale.cu -o scale',
            caption: 'Always pass an explicit -arch target so nvcc emits SASS tuned for your GPU.',
          },
          practice:
            'Compile a minimal kernel with nvcc -O3 -arch=native that prints blockIdx.x and threadIdx.x, then observe what happens when you omit versus include cudaDeviceSynchronize().',
        },
        {
          id: 'thread-hierarchy-and-grid-stride',
          title: 'Thread hierarchy, 2D grids, and grid-stride loops',
          summary:
            'CUDA organizes threads into 1D, 2D, or 3D thread blocks grouped into a grid, addressed via built-in coordinates threadIdx, blockIdx, blockDim, and gridDim. Mapping one thread per element requires rounding the grid size up—(n + block - 1) / block—and guarding every access with if (i < n) so excess threads do not corrupt adjacent allocations. Using a grid-stride loop makes kernels decouple grid size from problem size, improving reuse and thread-level amortization.',
          topics: ['threadIdx, blockIdx, blockDim, gridDim', 'dim3 2D/3D launches', 'ceiling division (n + b - 1) / b', 'bounds checks (if i < n)', 'grid-stride loops'],
          snippet: {
            lang: 'cpp',
            code: '__global__ void saxpy(int n, float a, const float* x, float* y) {\n  int stride = blockDim.x * gridDim.x;\n  for (int i = blockIdx.x * blockDim.x + threadIdx.x; i < n; i += stride) {\n    y[i] = a * x[i] + y[i];\n  }\n}',
            caption: 'A grid-stride loop handles any input length N regardless of the launched grid size.',
          },
          practice:
            'Write a 2D image-brightness kernel using dim3 blocks of (16, 16), test non-multiple dimensions like 1920x1080 and 137x211, and verify zero out-of-bounds writes.',
        },
        {
          id: 'device-memory-and-pcie-transfers',
          title: 'Explicit device memory and PCIe transfer costs',
          summary:
            'Discrete GPUs maintain separate high-bandwidth VRAM managed via cudaMalloc, cudaMemcpy, and cudaFree, connected to host RAM over a far slower PCIe bus. Transferring small arrays back and forth on every operation easily swamps kernel runtime—sometimes making the GPU slower than a single CPU core. Keep data resident on the device across multiple kernels and wrap every CUDA call in an error-checking macro so allocation or transfer failures never go silent.',
          topics: ['cudaMalloc and cudaFree', 'cudaMemcpy H2D, D2H, D2D', 'PCIe vs HBM/GDDR bandwidth gap', 'device residency across kernels', 'CUDA_CHECK error macro'],
          snippet: {
            lang: 'cpp',
            code: '#define CUDA_CHECK(call) do { \\\n  cudaError_t err = (call); \\\n  if (err != cudaSuccess) { \\\n    fprintf(stderr, "%s:%d %s\\n", __FILE__, __LINE__, cudaGetErrorString(err)); \\\n    exit(EXIT_FAILURE); \\\n  } \\\n} while (0)',
            caption: 'Wrap every Runtime API call in CUDA_CHECK; never ignore cudaError_t returns.',
          },
          practice:
            'Measure host-to-device bandwidth and kernel runtime for vector addition across sizes from 1 KB to 256 MB, identifying the crossover size where GPU beats an -O3 CPU loop.',
        },
        {
          id: 'unified-memory-and-prefetching',
          title: 'Unified Memory, page faults, and prefetching',
          summary:
            'cudaMallocManaged allocates a single pointer accessible from both CPU and GPU, migrating pages automatically on demand via hardware page faults. While Unified Memory accelerates prototyping and handles pointer-rich data structures gracefully, unprefetched GPU page faults stall warps for tens of microseconds and ruin benchmark numbers. Call cudaMemPrefetchAsync and cudaMemAdvise before launching compute kernels whenever you know where data will be read next.',
          topics: ['cudaMallocManaged', 'on-demand page migration', 'cudaMemPrefetchAsync', 'cudaMemAdvise hints', 'prototyping vs explicit transfers'],
          snippet: {
            lang: 'cpp',
            code: 'float* buf = nullptr;\nCUDA_CHECK(cudaMallocManaged(&buf, bytes));\n// Initialize on CPU, then prefetch to GPU 0 before kernel launch:\nCUDA_CHECK(cudaMemPrefetchAsync(buf, bytes, 0));\nsaxpy<<<grid, 256>>>(n, 2.0f, buf, buf);\nCUDA_CHECK(cudaDeviceSynchronize());',
            caption: 'Prefetching managed memory eliminates first-touch page-fault stalls inside the kernel.',
          },
          practice:
            'Compare runtime of a Unified Memory SAXPY kernel with and without cudaMemPrefetchAsync, inspecting page-fault events in Nsight Systems (nsys profile).',
        },
        {
          id: 'error-checking-and-compute-sanitizer',
          title: 'Debugging with compute-sanitizer and line info',
          summary:
            'Because kernels execute asynchronously, an invalid launch configuration fails immediately in cudaGetLastError(), whereas an out-of-bounds memory access surfaces only at a later cudaDeviceSynchronize(). Run compute-sanitizer --tool memcheck, --tool racecheck, and --tool initcheck to catch out-of-bounds accesses, shared-memory races, and uninitialized reads with exact source lines via -lineinfo. Never benchmark binaries compiled with -G, which disables device optimizations and inflates register usage.',
          topics: ['cudaGetLastError() vs cudaDeviceSynchronize()', 'compute-sanitizer --tool memcheck', 'racecheck and initcheck', '-lineinfo vs -G debug flags', 'cuda-gdb basics'],
          practice:
            'Intentionally introduce an off-by-one write and a missing __syncthreads() in a test kernel, then catch both bugs with compute-sanitizer --tool memcheck and --tool racecheck.',
        },
        {
          id: 'cuda-events-and-cpu-baselines',
          title: 'Accurate timing with CUDA events and CPU baselines',
          summary:
            'Timing an asynchronous kernel launch with std::chrono without synchronization measures only the microsecond CPU launch call, not GPU execution. Measure device intervals accurately with cudaEventRecord, cudaEventSynchronize, and cudaEventElapsedTime after at least one warmup iteration to exclude JIT and context initialization. Always compare both kernel-only time and end-to-end (H2D + kernel + D2H) time against a compiled -O3 -march=native CPU baseline, and verify numerical accuracy with max absolute/relative error.',
          topics: ['cudaEventCreate and cudaEventElapsedTime', 'warmup iterations and context init', 'kernel-only vs end-to-end timing', '-O3 -march=native CPU baseline', 'numerical parity (max abs/rel error)'],
          snippet: {
            lang: 'cpp',
            code: 'cudaEvent_t start, stop;\ncudaEventCreate(&start); cudaEventCreate(&stop);\ncudaEventRecord(start);\nsaxpy<<<grid, 256>>>(n, 2.0f, d_x, d_y);\ncudaEventRecord(stop);\ncudaEventSynchronize(stop);\nfloat ms = 0.0f; cudaEventElapsedTime(&ms, start, stop);',
            caption: 'CUDA events timestamp directly on the GPU stream without host clock skew.',
          },
          practice:
            'Build a reproducible harness that runs a CPU -O3 baseline and GPU kernel over 20 timed iterations after warmup, printing GB/s achieved, speedup, and max floating-point error.',
        },
      ],
      checkpoint:
        'Build a 2D Sobel edge-detection CUDA program with CUDA_CHECK macros, compute-sanitizer clean verification, CUDA event timing, an Nsight Systems (nsys) trace, and an -O3 OpenMP CPU baseline comparison.',
    },
    {
      level: 'core',
      title: 'SIMT warps, memory hierarchy, and synchronization',
      goal: 'Optimize global memory coalescing, shared-memory tiling, bank conflicts, and warp-level reductions to approach hardware bandwidth limits.',
      lessons: [
        {
          id: 'warps-and-simt-divergence',
          title: 'Warps, SIMT execution, and branch divergence',
          summary:
            'Streaming Multiprocessors (SMs) schedule threads in fixed groups of 32 called warps that execute instructions in lockstep under the SIMT model. When threads inside the same warp take different sides of an if/else branch, the hardware serializes both paths with active lane masks, cutting effective throughput in half or worse. Branches that diverge only across different warps—such as checking block boundaries—incur zero divergence penalty, so structure data layouts and predicates to keep warp lanes coherent.',
          topics: ['32-thread warps and lane IDs', 'SIMT predicate masking', 'intra-warp vs inter-warp divergence', 'independent thread scheduling (Volta+)', 'branch efficiency metrics'],
          snippet: {
            lang: 'cpp',
            code: '__global__ void clampReLU(float* data, int n) {\n  int i = blockIdx.x * blockDim.x + threadIdx.x;\n  if (i < n) {\n    float v = data[i];\n    data[i] = fmaxf(0.0f, v); // branchless PTX max instruction\n  }\n}',
            caption: 'Branchless intrinsics like fmaxf compile to predicated instructions with zero warp divergence.',
          },
          practice:
            'Benchmark two kernels on 32M floats—one branching on threadIdx.x % 2 and one branching on (threadIdx.x / 32) % 2—and inspect branch efficiency in Nsight Compute (ncu).',
        },
        {
          id: 'global-memory-coalescing',
          title: 'Global memory coalescing, SoA layouts, and float4 loads',
          summary:
            'GPU memory controllers fetch global memory in 32-byte L2 sectors and 128-byte L1 cache lines, so adjacent threads in a warp accessing consecutive 4-byte floats coalesce into a single 128-byte transaction. Strided column accesses or Array-of-Structures (AoS) layouts scatter requests across many sectors, wasting most of your DRAM bandwidth. Converting hot structures to Structure-of-Arrays (SoA) and issuing aligned 128-bit vectorized loads (float4) maximizes sustained memory throughput.',
          topics: ['32-byte sectors and 128-byte cache lines', 'coalesced vs strided access', 'SoA vs AoS memory layouts', '128-bit vectorized float4 loads', 'effective vs achieved DRAM bandwidth'],
          snippet: {
            lang: 'cpp',
            code: '__global__ void copyVec4(const float4* __restrict__ in,\n                         float4* __restrict__ out, int n4) {\n  int i = blockIdx.x * blockDim.x + threadIdx.x;\n  if (i < n4) out[i] = in[i];\n}',
            caption: 'Aligned float4 loads reduce instruction count and saturate DRAM bus transactions.',
          },
          practice:
            'Measure achieved GB/s for an AoS particle update versus an SoA float4 update on 16M particles, comparing Global Load Efficiency in Nsight Compute (ncu).',
        },
        {
          id: 'shared-memory-tiling',
          title: 'On-chip __shared__ memory tiling and __syncthreads()',
          summary:
            'Each SM includes a fast, software-managed on-chip SRAM scratchpad declared with __shared__ that is orders of magnitude lower-latency and higher-bandwidth than global VRAM. Tiling algorithms—such as matrix multiplication or 2D convolutions—load a tile cooperatively from global memory into __shared__, call __syncthreads() to ensure visibility across the block, and reuse every element dozens of times from SRAM. Never place __syncthreads() inside a conditional where only part of the block enters, or the block will deadlock permanently.',
          topics: ['__shared__ SRAM scratchpad', 'static vs extern __shared__ dynamic', '__syncthreads() block barrier', '2D tiling and halo cells', 'barrier deadlock pitfall'],
          snippet: {
            lang: 'cpp',
            code: '__global__ void stencil1D(const float* in, float* out, int n) {\n  __shared__ float s[258]; // 256 elements + 2 halo cells\n  int g = blockIdx.x * blockDim.x + threadIdx.x;\n  int l = threadIdx.x + 1;\n  s[l] = (g < n) ? in[g] : 0.0f;\n  if (threadIdx.x == 0) s[0] = (g > 0) ? in[g - 1] : 0.0f;\n  if (threadIdx.x == blockDim.x - 1) s[l + 1] = (g + 1 < n) ? in[g + 1] : 0.0f;\n  __syncthreads();\n  if (g < n) out[g] = 0.25f * s[l - 1] + 0.5f * s[l] + 0.25f * s[l + 1];\n}',
            caption: 'Each global element is fetched once into __shared__ and reused three times from SRAM.',
          },
          practice:
            'Implement naive and 16x16 shared-memory tiled matrix multiplication in FP32, verify against a CPU baseline, and inspect L1/DRAM traffic reduction in Nsight Compute.',
        },
        {
          id: 'shared-memory-bank-conflicts',
          title: 'Eliminating shared-memory bank conflicts',
          summary:
            'Shared memory is divided into 32 parallel 4-byte-wide memory banks so all 32 lanes of a warp can read 32 distinct banks in one clock cycle. When multiple lanes in a warp access different addresses mapping to the same bank—such as reading down a column of a 32x32 float tile—the hardware serializes those accesses into a 32-way bank conflict. Padding the inner dimension by one element (__shared__ float tile[32][33]) shifts consecutive rows by one bank and eliminates column conflicts completely.',
          topics: ['32 shared-memory banks (4-byte stride)', 'N-way bank conflict serialization', 'multicast/broadcast same-address reads', 'tile[32][33] padding trick', 'ncu shared bank-conflict metrics'],
          snippet: {
            lang: 'cpp',
            code: '__global__ void transposePadded(const float* in, float* out, int w, int h) {\n  __shared__ float tile[32][33]; // +1 column eliminates 32-way bank conflicts\n  int x = blockIdx.x * 32 + threadIdx.x;\n  int y = blockIdx.y * 32 + threadIdx.y;\n  if (x < w && y < h) tile[threadIdx.y][threadIdx.x] = in[y * w + x];\n  __syncthreads();\n  int ox = blockIdx.y * 32 + threadIdx.x, oy = blockIdx.x * 32 + threadIdx.y;\n  if (ox < h && oy < w) out[oy * h + ox] = tile[threadIdx.x][threadIdx.y];\n}',
            caption: 'Padding tile[32][32] to tile[32][33] costs 128 bytes of SRAM and removes all bank conflicts.',
          },
          practice:
            'Profile naive, tile[32][32], and tile[32][33] 4096x4096 matrix transposes with ncu --metrics l1tex__data_bank_conflicts_pipe_lsu_mem_shared_op_ld.sum and compare achieved GB/s.',
        },
        {
          id: 'atomics-and-warp-reductions',
          title: 'Parallel reductions, atomics, and warp shuffles',
          summary:
            'Aggregating millions of values with a single global atomicAdd serializes every thread onto one cache line and destroys parallelism. Instead, reduce hierarchically: each thread accumulates locally in a register via a grid-stride loop, warps exchange registers directly with zero shared memory using __shfl_down_sync, and only one leader per block performs a final atomicAdd. Always pass an explicit active lane mask (0xffffffffu for full warps) to _sync warp intrinsics.',
          topics: ['global atomicAdd contention', 'hierarchical register -> warp -> block reduction', '__shfl_down_sync and __shfl_xor_sync', '__ballot_sync and __popc', 'privatized shared-memory histograms'],
          snippet: {
            lang: 'cpp',
            code: '__device__ float warpReduceSum(float val) {\n  for (int offset = 16; offset > 0; offset >>= 1)\n    val += __shfl_down_sync(0xffffffffu, val, offset);\n  return val;\n}',
            caption: 'Warp shuffles reduce 32 values across registers in 5 instructions without shared memory.',
          },
          practice:
            'Build a 256-bin byte histogram using global atomics versus per-block __shared__ privatized histograms, benchmarking both against an OpenMP CPU baseline.',
        },
        {
          id: 'constant-readonly-and-pinned-memory',
          title: 'Constant cache, read-only __ldg, and pinned host memory',
          summary:
            'Beyond global and shared memory, GPUs provide a 64 KB __constant__ cache optimized for uniform broadcast reads (like small filter weights) and a read-only cache path unlocked by marking kernel pointers const __restrict__ or calling __ldg(). On the host side, pageable malloc buffers force the CUDA driver to copy data through a temporary staging buffer before DMA transfers; allocating pinned memory with cudaMallocHost doubles PCIe transfer throughput and is mandatory for asynchronous stream overlap.',
          topics: ['__constant__ broadcast cache', 'const __restrict__ and __ldg()', 'pageable vs pinned cudaMallocHost', 'cudaHostRegister', 'avoiding over-pinning host RAM'],
          practice:
            'Compare H2D and D2H transfer rates between std::vector and cudaMallocHost pinned buffers across 1 MB to 512 MB, verifying DMA throughput in Nsight Systems.',
        },
      ],
      checkpoint:
        'Implement a bank-conflict-free tiled matrix transpose and a warp-shuffle parallel sum reduction, profiling both with Nsight Compute (ncu) to achieve >75% of peak DRAM bandwidth and comparing against an OpenMP -O3 CPU baseline.',
    },
    {
      level: 'advanced',
      title: 'Occupancy, streams, CUDA Graphs, and Tensor Cores',
      goal: 'Balance occupancy and register pressure, overlap copy and compute with streams and graphs, leverage CUB/cuBLAS, and program Tensor Cores.',
      lessons: [
        {
          id: 'occupancy-registers-and-latency-hiding',
          title: 'Occupancy, register pressure, and latency hiding',
          summary:
            'GPUs hide 400+ cycle DRAM latency not with massive caches like CPUs, but by switching instantaneously among dozens of resident warps per SM. Occupancy—the ratio of active warps to hardware max warps—is bounded by registers per thread, shared memory per block, and block size, all inspectable via nvcc --ptxas-options=-v and __launch_bounds__. Crucially, 100% occupancy is not always fastest: artificially capping registers with -maxrregcount can cause register spilling to slow local memory.',
          topics: ['SM warp residency and Little\'s Law', 'nvcc --ptxas-options=-v register report', '__launch_bounds__(maxThreads, minBlocks)', 'local memory register spills', 'cudaOccupancyMaxPotentialBlockSize'],
          snippet: {
            lang: 'cpp',
            code: '__global__ void __launch_bounds__(256, 4)\nfusedKernel(const float* __restrict__ a, float* __restrict__ b, int n) {\n  int i = blockIdx.x * blockDim.x + threadIdx.x;\n  if (i < n) b[i] = tanhf(a[i] * 0.5f) + a[i];\n}',
            caption: '__launch_bounds__ guides ptxas register allocation to hit target SM residency.',
          },
          practice:
            'Compile a register-heavy stencil kernel with --ptxas-options=-v, sweep block sizes (64, 128, 256, 512) and __launch_bounds__, and correlate occupancy vs runtime in Nsight Compute.',
        },
        {
          id: 'streams-events-and-overlap',
          title: 'Overlapping copy and compute with CUDA streams',
          summary:
            'A CUDA stream is an in-order queue of GPU commands; commands in different non-default streams can execute concurrently, overlapping H2D transfers, kernel compute, and D2H copy-back through the GPU copy engines. Overlap requires pinned host memory (cudaMallocHost) and chunking work into independent tiles so transfers and compute pipeline cleanly. Beware the legacy default stream (stream 0), which implicitly synchronizes with every other stream unless you create streams with cudaStreamNonBlocking or compile with --default-stream per-thread.',
          topics: ['cudaStreamCreateWithFlags(cudaStreamNonBlocking)', 'H2D / compute / D2H pipelining', 'cudaStreamWaitEvent cross-stream deps', 'legacy default stream serialization trap', '--default-stream per-thread'],
          snippet: {
            lang: 'cpp',
            code: 'for (int c = 0; c < chunks; ++c) {\n  cudaStream_t s = streams[c % nStreams];\n  size_t off = c * chunkElems;\n  cudaMemcpyAsync(d_in + off, h_in + off, chunkBytes, cudaMemcpyHostToDevice, s);\n  process<<<grid, 256, 0, s>>>(d_in + off, d_out + off, chunkElems);\n  cudaMemcpyAsync(h_out + off, d_out + off, chunkBytes, cudaMemcpyDeviceToHost, s);\n}',
            caption: 'Chunking across non-blocking streams with pinned memory hides PCIe latency behind compute.',
          },
          practice:
            'Build a 4-stream pipelined batch image processor with pinned host buffers and verify visual overlap of H2D, compute, and D2H rows in Nsight Systems (nsys).',
        },
        {
          id: 'cuda-graphs-launch-overhead',
          title: 'Eliminating launch overhead with CUDA Graphs',
          summary:
            'Each kernel launch incurs several microseconds of CPU submission latency; when a workload executes hundreds of tiny kernels per step—such as iterative solvers or small-batch inference—the GPU sits idle waiting on the host. CUDA Graphs capture an entire DAG of kernels and async copies once via cudaStreamBeginCapture, instantiate an executable graph, and replay the entire sequence in a single low-overhead cudaGraphLaunch call. Always verify topology stability because graph parameters can be updated without rebuilding only when node structure stays fixed.',
          topics: ['CPU launch latency bottleneck', 'cudaStreamBeginCapture / EndCapture', 'cudaGraphInstantiate and cudaGraphLaunch', 'cudaGraphExecKernelNodeSetParams', 'nsys gap analysis'],
          snippet: {
            lang: 'cpp',
            code: 'cudaGraph_t graph; cudaGraphExec_t instance;\ncudaStreamBeginCapture(stream, cudaStreamCaptureModeGlobal);\nstepA<<<grid, 256, 0, stream>>>(d_buf, n);\nstepB<<<grid, 256, 0, stream>>>(d_buf, n);\ncudaStreamEndCapture(stream, &graph);\ncudaGraphInstantiate(&instance, graph, 0);\nfor (int i = 0; i < 1000; ++i) cudaGraphLaunch(instance, stream);',
            caption: 'Capturing repetitive tiny kernels into a CUDA Graph collapses host launch gaps.',
          },
          practice:
            'Run 500 back-to-back micro-kernels via regular launches versus a captured CUDA Graph, comparing GPU idle gaps on the Nsight Systems timeline.',
        },
        {
          id: 'cooperative-groups-and-grid-sync',
          title: 'Cooperative Groups and explicit synchronization scopes',
          summary:
            'Cooperative Groups replaces fragile implicit warp-synchronous assumptions with explicit group objects—thread_block, tiled_partition<32>, and coalesced_threads()—whose .sync() and .shfl_down() methods remain safe under independent thread scheduling. It also enables grid-wide synchronization via this_grid().sync() when launched with cudaLaunchCooperativeKernel, allowing multi-phase iterative algorithms to stay resident in one persistent kernel without returning to the CPU. Always query cudaDevAttrCooperativeLaunch and cap grid size to active SM capacity to prevent deadlocks.',
          topics: ['cooperative_groups::this_thread_block()', 'tiled_partition<32> sub-warps', 'coalesced_threads() active lanes', 'cudaLaunchCooperativeKernel', 'grid_group::sync() occupancy limits'],
          snippet: {
            lang: 'cpp',
            code: '#include <cooperative_groups.h>\nnamespace cg = cooperative_groups;\n\n__device__ float tileSum(float v) {\n  auto tile = cg::tiled_partition<32>(cg::this_thread_block());\n  for (int o = tile.size() / 2; o > 0; o >>= 1) v += tile.shfl_down(v, o);\n  return v;\n}',
            caption: 'Cooperative Groups expresses warp and sub-warp collectives with explicit scope safety.',
          },
          practice:
            'Rewrite a block-level reduction using cooperative_groups tiled_partition<32> and a persistent grid-sync iteration kernel launched via cudaLaunchCooperativeKernel.',
        },
        {
          id: 'cccl-cub-thrust-and-cublas',
          title: 'Vendor libraries: CUB, Thrust, cuBLAS, and kernel fusion',
          summary:
            'Before hand-writing a radix sort, prefix scan, FFT, or matrix multiply, benchmark NVIDIA\'s tuned libraries: cuBLAS, cuFFT, cuSPARSE, and the CUDA Core Compute Libraries (Thrust for STL-style device algorithms, CUB for composable block/warp primitives). Real GPU engineering combines library calls with custom fused kernels—for example, fusing bias addition, GELU, and layer normalization into one memory pass rather than launching three separate bandwidth-bound kernels. Learn CUB\'s two-phase temp-storage allocation pattern so DeviceRadixSort runs cleanly without hidden allocations.',
          topics: ['cuBLAS (cublasSgemm / cublasGemmEx)', 'Thrust device_vector and algorithms', 'CUB BlockReduce and DeviceRadixSort', 'two-phase temp_storage allocation', 'when to fuse vs call libraries'],
          snippet: {
            lang: 'cpp',
            code: '#include <cub/cub.cuh>\n\n__global__ void blockMaxKernel(const float* in, float* out) {\n  using BlockReduce = cub::BlockReduce<float, 256>;\n  __shared__ typename BlockReduce::TempStorage temp;\n  float v = in[blockIdx.x * 256 + threadIdx.x];\n  float m = BlockReduce(temp).Reduce(v, cub::Max());\n  if (threadIdx.x == 0) out[blockIdx.x] = m;\n}',
            caption: 'CUB embeds architecture-tuned block primitives directly inside your custom fused kernels.',
          },
          practice:
            'Benchmark cub::DeviceRadixSort::SortKeys on 16M uint32 keys against std::sort on CPU and inspect achieved bandwidth in Nsight Compute.',
        },
        {
          id: 'mixed-precision-and-tensor-cores',
          title: 'FP16/BF16 mixed precision and Tensor Core WMMA',
          summary:
            'Modern NVIDIA GPUs deliver an order of magnitude more FLOP/s on Tensor Cores (matrix multiply-accumulate hardware) than on scalar FP32 CUDA cores, operating on FP16 (__half), BF16 (nv_bfloat16), TF32, or FP8 tiles with FP32 accumulation. You can program Tensor Cores directly from CUDA C++ using nvcuda::wmma fragments (load_matrix_sync, mma_sync, store_matrix_sync) or build atop CUTLASS templates. Accumulating in FP32 prevents FP16 exponent overflow and catastrophic cancellation while keeping memory traffic halved.',
          topics: ['__half and nv_bfloat16 types', 'nvcuda::wmma fragments', 'warp-level mma_sync 16x16x16', 'FP16/BF16 input with FP32 accumulation', 'CUTLASS and cuBLASLt'],
          snippet: {
            lang: 'cpp',
            code: '#include <mma.h>\nusing namespace nvcuda;\n\n// Inside a warp-aligned kernel (16x16x16 FP16 -> FP32 tile):\nwmma::fragment<wmma::matrix_a, 16, 16, 16, half, wmma::row_major> a_frag;\nwmma::fragment<wmma::matrix_b, 16, 16, 16, half, wmma::col_major> b_frag;\nwmma::fragment<wmma::accumulator, 16, 16, 16, float> c_frag;\nwmma::fill_fragment(c_frag, 0.0f);\nwmma::load_matrix_sync(a_frag, A, lda); wmma::load_matrix_sync(b_frag, B, ldb);\nwmma::mma_sync(c_frag, a_frag, b_frag, c_frag);',
            caption: 'WMMA exposes warp-cooperative Tensor Core matrix multiply-accumulate in C++.',
          },
          practice:
            'Implement a WMMA FP16->FP32 matrix multiply kernel, verify max relative error against FP32 CPU BLAS, and compare TFLOP/s against cuBLAS in Nsight Compute.',
        },
      ],
      checkpoint:
        'Build a multi-stream tiled GEMM or image pipeline using pinned memory, CUDA Graphs, and WMMA/CUB primitives, verified with Nsight Systems overlap timelines and Nsight Compute Roofline metrics against a multi-threaded CPU baseline.',
    },
    {
      level: 'expert',
      title: 'Nsight Roofline profiling, PTX/SASS, async copies, and multi-GPU',
      goal: 'Diagnose kernels using Nsight Roofline and warp stall counters, inspect PTX/SASS, program cp.async and libcu++ atomics, and integrate multi-GPU or PyTorch extensions.',
      lessons: [
        {
          id: 'nsight-systems-compute-roofline',
          title: 'Nsight Systems, Nsight Compute, and the Roofline model',
          summary:
            'Never optimize GPU code blindly: start with Nsight Systems (nsys profile) to inspect system-wide timelines for host stalls, synchronization bubbles, and unoverlapped PCIe copies, then drill into hot kernels with Nsight Compute (ncu --set full). Read the Speed-of-Light (SOL) Compute vs Memory percentages and the Roofline chart to know whether your kernel is memory-bandwidth bound or compute bound, and inspect top warp stall reasons like long_scoreboard (DRAM latency), short_scoreboard (shared/math pipe), or barrier.',
          topics: ['nsys profile timeline analysis', 'ncu --set full kernel profiling', 'Speed-of-Light (SOL) SM vs DRAM %', 'Roofline arithmetic intensity', 'warp stall reasons (long_scoreboard, barrier)'],
          practice:
            'Profile a custom kernel with nsys profile and ncu --set full, classify it on the Roofline chart, identify its #1 warp stall reason, optimize that specific bottleneck, and record the before/after ncu metrics.',
        },
        {
          id: 'ptx-and-sass-disassembly',
          title: 'Inspecting PTX virtual ISA and SASS machine code',
          summary:
            'nvcc compiles CUDA C++ to PTX (a stable virtual assembly ISA) and then ptxas compiles PTX into architecture-specific SASS machine instructions. Dumping SASS via cuobjdump --dump-sass binary lets you verify vectorization (LDG.E.128), FMA fusion (FFMA), loop unrolling, and—most importantly—spot hidden register spills (LDL / STL instructions hitting local memory). Understanding SASS also shows why premature manual micro-optimizations sometimes hurt ptxas instruction scheduling.',
          topics: ['nvcc -ptx virtual assembly', 'cuobjdump --dump-sass', 'identifying LDL/STL register spills', 'LDG.E.128 and FFMA verification', 'inline PTX asm volatile'],
          practice:
            'Compile two variants of a dot-product kernel (float vs float4 with #pragma unroll 4), run cuobjdump --dump-sass on both, and compare LDG widths and instruction counts.',
        },
        {
          id: 'async-copy-and-double-buffering',
          title: 'Asynchronous global-to-shared copies (cp.async) and pipelining',
          summary:
            'On Ampere (sm_80) and newer GPUs, cp.async—exposed cleanly in C++ via libcu++ cuda::memcpy_async and cuda::pipeline—transfers tiles directly from global memory into __shared__ SRAM bypassing the register file altogether. Double- or multi-stage buffering lets warps compute on tile K in shared memory while hardware asynchronously prefetches tile K+1 in the background, hiding DRAM latency without inflating register pressure. On Hopper (sm_90+), the Tensor Memory Accelerator (TMA) extends this to hardware-managed multidimensional tile transfers.',
          topics: ['cp.async hardware bypass', 'cuda::memcpy_async and cuda::pipeline', 'double-buffered shared-memory tiles', 'register pressure reduction', 'Hopper TMA and cuda::barrier'],
          snippet: {
            lang: 'cpp',
            code: '#include <cuda/pipeline>\n// Inside an sm_80+ kernel with 2-stage shared buffer s[2][TILE]:\nauto pipe = cuda::make_pipeline();\npipe.producer_acquire();\ncuda::memcpy_async(s[0] + tid, g_in + tid, sizeof(float), pipe);\npipe.producer_commit();\npipe.consumer_wait();\n// Compute on s[0] while producer_acquire() prefetches s[1]\npipe.consumer_release();',
            caption: 'cuda::pipeline overlaps global-to-shared DMA copies directly with SM arithmetic.',
          },
          practice:
            'Add 2-stage cuda::memcpy_async double buffering to a tiled GEMM or 2D stencil on sm_80+, and compare long_scoreboard stalls in Nsight Compute against synchronous shared loads.',
        },
        {
          id: 'memory-model-fences-and-libcupp',
          title: 'CUDA PTX memory model, scopes, and libcu++ atomics',
          summary:
            'Without explicit memory ordering, GPUs aggressively cache global writes in per-SM L1 caches and reorder instructions, so a block writing a flag before publishing payload data can leave another block reading stale L1 values. The CUDA memory model (matching C++20 via cuda::atomic in libcu++) pairs acquire/release semantics with explicit scopes—thread_scope_block, thread_scope_device, and thread_scope_system—so you pay coherence cost only at the scope required. Know the difference between __syncthreads() (execution + memory barrier inside one block) and __threadfence() (memory visibility across blocks without synchronizing execution).',
          topics: ['PTX memory consistency model', 'cuda::atomic (acquire, release, relaxed)', 'thread_scope_block / device / system', '__threadfence() vs __syncthreads()', 'L1 bypass and lock-free queues'],
          snippet: {
            lang: 'cpp',
            code: '#include <cuda/atomic>\n\n__device__ void publish(cuda::atomic<int, cuda::thread_scope_device>* flag,\n                        int* payload, int value) {\n  *payload = value;\n  flag->store(1, cuda::memory_order_release);\n}',
            caption: 'Device-scoped release/acquire atomics guarantee cross-SM visibility without heavyweight fences.',
          },
          practice:
            'Implement a decoupled single-pass prefix scan or persistent work-stealing counter using cuda::atomic release/acquire flags and validate it under compute-sanitizer.',
        },
        {
          id: 'multi-gpu-p2p-and-nccl',
          title: 'Multi-GPU scaling with P2P NVLink and NCCL',
          summary:
            'Scaling beyond one GPU requires partitioning memory and overlapping inter-GPU communication with compute. On NVLink or PCIe peer topologies, cudaDeviceEnablePeerAccess and cudaMemcpyPeerAsync transfer tensors directly between GPUs without bouncing through host RAM. For collective operations like ring/tree AllReduce, AllGather, and ReduceScatter across multiple GPUs or nodes, NVIDIA NCCL provides topology-aware primitives that saturate NVLink and InfiniBand interconnects.',
          topics: ['cudaSetDevice per-thread context', 'cudaDeviceEnablePeerAccess P2P', 'cudaMemcpyPeerAsync', 'NCCL collectives (ncclAllReduce, ncclAllGather)', 'overlapping communication with compute'],
          practice:
            'Partition a large vector reduction or stencil halo exchange across two GPUs (or simulated multi-stream devices) using P2P or NCCL, profiling overlap in Nsight Systems.',
        },
        {
          id: 'pytorch-custom-ops-and-dlpack',
          title: 'Shipping custom CUDA kernels to Python and PyTorch',
          summary:
            'Most production CUDA kernels are invoked from Python ML or scientific stacks rather than standalone binaries. PyTorch C++ extensions (torch.utils.cpp_extension.load or setuptools CUDAExtension) and DLPack zero-copy tensor interfaces expose tuned kernels directly to Python with minimal glue, using AT_DISPATCH_FLOATING_TYPES to instantiate FP32/FP16/BF16 specializations safely. Always validate custom ops against torch.testing.assert_close and benchmark end-to-end latency including Python dispatch overhead.',
          topics: ['PyTorch CUDAExtension and pybind11', 'AT_DISPATCH_FLOATING_TYPES', 'DLPack zero-copy interop', 'torch.autograd.Function custom backward', 'torch.testing.assert_close verification'],
          snippet: {
            lang: 'cpp',
            code: '#include <torch/extension.h>\n\ntorch::Tensor fused_relu_bias(torch::Tensor x, torch::Tensor bias) {\n  TORCH_CHECK(x.is_cuda() && x.is_contiguous(), "Expected contiguous CUDA tensor");\n  auto out = torch::empty_like(x);\n  // Launch custom CUDA kernel on at::cuda::getCurrentCUDAStream()\n  return out;\n}',
            caption: 'Always launch PyTorch extension kernels on at::cuda::getCurrentCUDAStream().',
          },
          practice:
            'Wrap a fused LayerNorm or Softmax CUDA kernel as a PyTorch extension, check numerical parity with torch.testing.assert_close, and profile against eager PyTorch and CPU baselines in ncu.',
        },
      ],
      checkpoint:
        'Ship a fused PyTorch or standalone C++ CUDA kernel using vectorized loads, warp shuffles, and async pipelining, complete with cuobjdump SASS audit, Nsight Compute Roofline report, and end-to-end CPU/eager baselines.',
    },
  ],
  projects: [
    {
      id: 'saxpy-gaussian-blur-bench',
      title: 'Vectorized SAXPY and 1D Gaussian blur benchmark',
      level: 'foundation',
      pitch:
        'Implement SAXPY and a 1D Gaussian blur in CUDA with grid-stride loops, CUDA_CHECK macros, and pinned host buffers, comparing kernel-only and end-to-end timings against a compiled -O3 -march=native CPU baseline. Capture an Nsight Systems (nsys) timeline to visualize transfer versus compute ratios across input sizes.',
      skills: ['grid-stride loops', 'CUDA events and pinned memory', 'nsys profiling vs CPU baseline'],
      milestones: [
        'Build an -O3 CPU baseline and verify GPU outputs within 1e-5 relative error',
        'Measure pageable vs pinned H2D/D2H transfers from 64 KB to 256 MB',
        'Export an nsys profile identifying the input size where GPU beats CPU end-to-end',
      ],
    },
    {
      id: 'sobel-image-edge-detector',
      title: '2D grayscale and Sobel edge-detection pipeline',
      level: 'foundation',
      pitch:
        'Convert RGB images to grayscale and compute 3x3 Sobel edge magnitudes on the GPU using 2D thread blocks, validating bounds on arbitrary non-power-of-two resolutions with compute-sanitizer. Compare throughput against a single-threaded and OpenMP CPU baseline and inspect memory efficiency in Nsight Compute (ncu).',
      skills: ['2D dim3 indexing', 'compute-sanitizer memcheck', 'ncu profiling vs OpenMP CPU'],
      milestones: [
        'Process PPM/PNG images cleanly on odd resolutions (e.g., 1920x1080 and 777x513)',
        'Pass compute-sanitizer --tool memcheck with zero errors and match CPU pixels exactly',
        'Profile with ncu and report achieved GB/s and speedup over an OpenMP -O3 CPU baseline',
      ],
    },
    {
      id: 'bank-free-tiled-transpose',
      title: 'Bank-conflict-free tiled matrix transpose',
      level: 'core',
      pitch:
        'Build four progressive matrix transpose implementations—CPU OpenMP baseline, naive global CUDA, 32x32 shared-memory tiled, and 32x33 padded bank-conflict-free—on 4096x4096 and 8192x8192 matrices. Quantify shared bank conflicts and DRAM bandwidth gains directly with Nsight Compute (ncu).',
      skills: ['__shared__ tiling', 'bank-conflict padding', 'ncu metrics vs CPU baseline'],
      milestones: [
        'Verify numerical exactness across rectangular and non-multiple-of-32 matrix sizes',
        'Measure ncu shared bank conflicts dropping to zero between tile[32][32] and tile[32][33]',
        'Plot achieved GB/s for all four variants alongside hardware peak DRAM bandwidth',
      ],
    },
    {
      id: 'warp-shuffle-scan-compaction',
      title: 'Warp-shuffle prefix scan and stream compaction',
      level: 'core',
      pitch:
        'Implement a multi-block Blelloch/warp-shuffle exclusive prefix sum and predicate stream compaction kernel from scratch, benchmarking against std::exclusive_scan on CPU and cub::DeviceScan. Use Nsight Compute (ncu) to verify memory-bound SOL throughput and eliminate shared bank conflicts.',
      skills: ['warp shuffle intrinsics', 'parallel prefix sum (scan)', 'ncu Roofline vs CPU baseline'],
      milestones: [
        'Implement intra-warp shuffle scan and multi-block hierarchical spine scan',
        'Build predicate stream compaction on 32M elements and verify bit-exact parity with CPU',
        'Compare achieved GB/s in ncu against std::exclusive_scan (-O3) and CUB',
      ],
    },
    {
      id: 'shared-halo-heat-stencil',
      title: '2D heat-diffusion stencil with shared-memory halos',
      level: 'core',
      pitch:
        'Simulate 2D finite-difference heat diffusion over thousands of timesteps using double-buffered global arrays and shared-memory tiles with 1-cell halos. Profile arithmetic intensity on the Nsight Compute Roofline chart and compare wall-clock time against an OpenMP -O3 CPU solver.',
      skills: ['2D halo tiling', 'const __restrict__ caching', 'ncu Roofline vs OpenMP CPU'],
      milestones: [
        'Implement both naive global-memory and shared-halo 5-point stencil kernels',
        'Verify energy conservation and numerical convergence against the CPU reference',
        'Record ncu L1 hit rate, DRAM traffic reduction, and speedup over multi-core CPU',
      ],
    },
    {
      id: 'multistream-graph-video-pipeline',
      title: 'Multi-stream overlapped batch filter with CUDA Graphs',
      level: 'advanced',
      pitch:
        'Process a continuous stream of high-resolution image frames through a 4-stage filter chain (denoise, sharpen, tone-map, histogram) using non-blocking CUDA streams, pinned memory, and captured CUDA Graphs. Prove H2D/compute/D2H overlap in Nsight Systems (nsys) and compare frames-per-second against a multi-threaded CPU pipeline.',
      skills: ['CUDA streams and overlap', 'CUDA Graphs', 'nsys timeline vs multi-core CPU'],
      milestones: [
        'Pipeline chunked frames across 4 non-blocking streams with pinned host ring buffers',
        'Capture the multi-stage filter DAG into a reusable CUDA Graph to slash launch gaps',
        'Document nsys timeline overlap and end-to-end FPS speedup over a parallel CPU baseline',
      ],
    },
    {
      id: 'gpu-radix-sort-histogram',
      title: 'High-throughput GPU radix sort and privatized histogram',
      level: 'advanced',
      pitch:
        'Build an LSD radix sort over 32-bit keys using per-block privatized shared-memory histograms, warp ballot/scan primitives, and coalesced scatter passes. Benchmark 32M keys against parallel std::sort on CPU and cub::DeviceRadixSort while analyzing warp stalls in Nsight Compute (ncu).',
      skills: ['privatized histograms', 'radix sort and ballot/scan', 'ncu stall analysis vs CPU/CUB'],
      milestones: [
        'Implement 4-bit or 8-bit radix passes with shared-memory local sorting before global scatter',
        'Verify sorted order and permutation checksums across uniform, skewed, and adversarial inputs',
        'Compare keys/sec and ncu stall reasons against multi-threaded CPU sort and CUB',
      ],
    },
    {
      id: 'tiled-and-wmma-gemm',
      title: 'Progressive FP32 tiled and Tensor Core WMMA GEMM',
      level: 'advanced',
      pitch:
        'Climb the GEMM optimization ladder from naive global multiply to shared-memory 2D block-tiling, 2D thread-coarsened register blocking with float4 loads, and FP16->FP32 Tensor Core WMMA. Benchmark every stage in TFLOP/s against OpenBLAS CPU and cuBLAS with Nsight Compute (ncu) Roofline profiles.',
      skills: ['2D register/shared tiling', 'WMMA Tensor Cores', 'ncu Roofline vs OpenBLAS/cuBLAS'],
      milestones: [
        'Verify every GEMM stage within strict tolerance against a double-precision CPU reference',
        'Optimize shared tiling, vector loads, and warp-level WMMA matrix fragments',
        'Plot TFLOP/s progression across sizes (512 to 4096) with ncu Compute/Memory SOL breakdowns',
      ],
    },
    {
      id: 'fused-softmax-layernorm-torch-op',
      title: 'Fused Softmax and LayerNorm PyTorch CUDA extension',
      level: 'expert',
      pitch:
        'Write a numerically stable online Softmax and fused RMSNorm/LayerNorm kernel using vectorized float4 loads and warp shuffles, packaged as a PyTorch C++ CUDA extension with custom backward passes. Profile memory SOL percentage in Nsight Compute (ncu) and benchmark against eager PyTorch and CPU baselines.',
      skills: ['PyTorch CUDAExtension', 'online softmax and float4 loads', 'ncu SOL vs eager PyTorch & CPU'],
      milestones: [
        'Implement forward and backward kernels using single-pass Welford/online reductions',
        'Validate forward values and autograd gradients with torch.testing.assert_close',
        'Report ncu DRAM bandwidth SOL % and latency speedup over eager PyTorch and CPU',
      ],
      stretch: 'Support both FP16 and BF16 inputs with FP32 internal accumulation via AT_DISPATCH.',
    },
    {
      id: 'async-double-buffered-nbody',
      title: 'Double-buffered cp.async N-body simulator with SASS audit',
      level: 'expert',
      pitch:
        'Simulate gravitational interactions for 131,072 particles using tiled shared memory upgraded with Ampere+ cuda::memcpy_async double buffering, SoA float4 layouts, and optional multi-GPU P2P partitioning. Audit generated SASS with cuobjdump and compare Nsight Compute/Systems profiles against an AVX2 + OpenMP CPU baseline.',
      skills: ['cuda::memcpy_async pipelining', 'cuobjdump SASS audit', 'nsys/ncu vs AVX2+OpenMP CPU'],
      milestones: [
        'Implement a vectorized AVX2+OpenMP CPU baseline and verify particle trajectories match',
        'Upgrade shared-memory tiling to 2-stage cp.async pipelining and audit SASS for register spills',
        'Profile with ncu (Roofline + long_scoreboard stalls) and nsys, documenting GInteractions/sec gains',
      ],
    },
  ],
  books: [
    {
      title: 'Programming Massively Parallel Processors: A Hands-on Approach (4th Edition)',
      author: 'Wen-mei W. Hwu, David B. Kirk, and Izzat El Hajj',
      kind: 'book',
      note: 'The definitive textbook on GPU architecture, tiling, reductions, scans, histograms, and performance thinking.',
    },
    {
      title: 'Professional CUDA C Programming',
      author: 'John Cheng, Max Grossman, and Ty McKercher',
      kind: 'book',
      note: 'Hands-on coverage of warps, memory coalescing, streams, multi-GPU programming, and profiling workflows.',
    },
    {
      title: 'CUDA by Example: An Introduction to General-Purpose GPU Programming',
      author: 'Jason Sanders and Edward Kandrot',
      kind: 'book',
      note: 'Accessible introductory walkthrough of GPU fundamentals, shared memory, atomics, and streams.',
    },
  ],
  resources: [
    {
      title: 'NVIDIA CUDA C++ Programming Guide',
      kind: 'docs',
      url: 'https://docs.nvidia.com/cuda/',
      free: true,
      note: 'Authoritative specification of the execution model, memory hierarchy, PTX ISA, and hardware compute capabilities.',
    },
    {
      title: 'NVIDIA Nsight Compute documentation',
      kind: 'docs',
      url: 'https://docs.nvidia.com/nsight-compute/',
      free: true,
      note: 'Kernel-level Roofline analysis, Speed-of-Light metrics, warp stall reasons, and memory charts.',
    },
    {
      title: 'NVIDIA Nsight Systems documentation',
      kind: 'docs',
      url: 'https://docs.nvidia.com/nsight-systems/',
      free: true,
      note: 'System-wide CPU/GPU timeline profiling for stream overlap, launch overhead, and CUDA Graphs.',
    },
    {
      title: 'CUDA Core Compute Libraries (CCCL: Thrust, CUB, libcu++)',
      kind: 'docs',
      url: 'https://nvidia.github.io/cccl/',
      free: true,
      note: 'Official reference for CUB block/warp primitives, Thrust algorithms, and libcu++ atomics/pipelines.',
    },
  ],
}
