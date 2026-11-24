import type { Chapter } from '../types'

export const chapter: Chapter = {
  id: 'machine-gpu', part: 'machine', title: 'Inside a GPU',
  summary: 'Follow a block of threads through a multiprocessor, then follow a draw from its CPU command buffer to a finished render target.',
  sections: [
    {
      id: 'parallel-work', title: 'Why a GPU keeps so many threads in flight', tags: ['throughput', 'SIMT'], scene: 'gpu-sm',
      paragraphs: [
        'Imagine brightening a photograph by multiplying each pixel by the same exposure value. One pixel can finish before its neighbour starts, or a thousand pixels can be in flight together. A GPU spends much of its silicon on arithmetic lanes and thread state because the second schedule produces exactly the same image.',
        'An NVIDIA streaming multiprocessor (SM) assigns threads to warps of 32. A warp scheduler selects a ready warp and issues an instruction whose active lanes operate on their own registers. This single-instruction, multiple-thread model lets one instruction supply many arithmetic units without building an independent decoder for every pixel.',
        'AMD calls its corresponding execution group a wavefront and groups execution resources into compute units (CUs). Depending on architecture and execution mode a wave can contain 32 or 64 work items. Group width describes the programming and scheduling unit, while the physical SIMD width helps determine how many cycles its instruction occupies.',
        'Suppose a texture load misses the caches and the next instruction needs its result. The scheduler can issue from another resident warp whose operands are ready while the load travels to memory. A linked list with one unknown next address gives the machine little independent work, even if the same GPU processes a dense image very quickly.',
      ],
      rules: ['Throughput counts completed items per unit time.', 'Latency follows one dependency chain.', 'A CUDA warp has 32 threads.', 'A resident warp can still be waiting for operands.'],
      example: 'Assign one CUDA thread to each of 1,000 pixels and launch four blocks of 256 threads. The launch supplies 1,024 threads in 32 warps. A bounds check leaves eight lanes doing useful work in the final warp and keeps all 24 excess threads from writing beyond the image.',
      practice: [
        ['Why can a slower individual lane still help finish the photo sooner?', 'Independent pixels let many lanes work simultaneously. Total pixels completed per second determines the batch time.'],
        ['Can the scheduler hide a miss with another stalled warp?', 'It needs a warp with a ready instruction. Many resident warps waiting on the same data can leave issue slots empty.'],
        ['Why reconsider a hard-coded warp width when porting a reduction?', 'A subgroup operation combines a hardware-defined group. AMD wave size can differ, changing which partial sums reach each lane.'],
      ],
    },
    {
      id: 'resident-blocks', title: 'What fits on one multiprocessor?', tags: ['occupancy', 'registers', 'divergence'], scene: 'gpu-sm',
      paragraphs: [
        'A CUDA thread block occupies one SM for its execution and its warps share an allocation of on-chip scratchpad memory. The register file supplies private register values for every resident thread. Keeping that state near the arithmetic lanes allows switching among ready warps without saving register contents to off-chip memory between issues.',
        'The compiler assigns registers after considering which values remain live at each instruction. Hardware reserves registers for resident work in architecture-specific allocation units, so one extra live temporary can cross a threshold. Register spills introduce loads and stores to thread-local address space, which can ultimately require device memory traffic.',
        'Shared memory holds values that threads in a block exchange explicitly, such as a tile of input samples. A block barrier lets consumers wait until producers have populated the tile, provided participating threads reach the barrier correctly. Increasing the tile size may improve reuse while leaving too little scratchpad on the SM for a second block.',
        'A branch on a per-pixel condition can give one warp two different instruction paths. The machine can issue instructions with only the lanes for the current path enabled and later reconverge the threads. Occupancy counts resident warps relative to the architectural maximum, so it misses the loss of active lanes inside a divergent warp.',
      ],
      rules: ['Registers per block scale with threads per block.', 'Shared memory is budgeted per resident block.', 'Occupancy = resident warps / maximum resident warps.', 'Divergence matters within an execution group.'],
      example: 'Model an SM with 65,536 registers and a 64-warp limit. At 64 registers per thread a 256-thread block consumes 16,384 registers, so four blocks supply 32 warps and at most 50% occupancy. This ceiling assumes allocation granularity and all other limits permit four blocks.',
      practice: [
        ['What if only 48 KiB of scratchpad is available and each block requests 24 KiB?', 'Two blocks fit by scratchpad capacity. In the worked example their 16 warps give a tighter ceiling of 25% occupancy.'],
        ['Why might forcing fewer registers slow the kernel?', 'The compiler may spill a frequently used value. Extra memory instructions can cost more than the extra resident warps save.'],
        ['If entire warps choose different branches, where is the divergence penalty?', 'Each warp can issue its chosen path with all lanes enabled. Different choices across warps do not themselves disable lanes.'],
      ],
    },
    {
      id: 'gpu-memory', title: 'Counting the bytes that reach graphics memory', tags: ['coalescing', 'GDDR6X', 'HBM3'],
      paragraphs: [
        'Consider a warp loading an array of 32-bit temperatures. The load unit groups lane addresses into transactions, so adjacent aligned values let many lanes share each transfer. Striding by a large record size can touch a different memory sector for each temperature and fetch many neighbouring bytes that the kernel never consumes.',
        'On recent NVIDIA designs loads can be served by an SM-local L1 cache or a shared L2 before going out to device memory, depending on instruction and cache policy. Cache lines keep recently fetched bytes available without an explicit copy. A programmer can instead stage a known reusable tile in shared memory and choose exactly when to reuse its contents.',
        'A discrete card distributes addresses among memory controllers connected to graphics memory packages. GDDR6X sends data at high rates per pin using four signalling levels, while HBM3 stacks memory dies and provides many parallel connections through advanced packaging. Both designs supply bandwidth for many outstanding requests, and a dependent cache miss still takes time.',
        'A bandwidth calculation needs traffic in both directions and a clearly chosen boundary. Reading two input arrays and writing one output produces at least three element transfers across a cold streaming workload boundary if the result reaches memory. Cache hits, compression, write behaviour and wasted sectors change the byte counts measured at individual interfaces.',
      ],
      rules: ['Adjacent aligned lane addresses favour coalescing.', 'L2 serves requests from multiple SMs.', 'Effective bandwidth = useful bytes / elapsed time.', 'Arithmetic intensity = operations / bytes transferred.'],
      example: 'Add two arrays of 1,000,000 float32 values into a third array. The useful traffic is 8 MB read plus 4 MB written. If this kernel takes 60 microseconds, its effective bandwidth is 12,000,000 / 0.000060 = 200 GB/s, using decimal units and excluding host transfers.',
      practice: [
        ['Why can a structure-of-arrays layout help here?', 'Consecutive threads reading one field encounter neighbouring values, so more of each fetched sector contributes to the result.'],
        ['Does a second pass necessarily read another 8 MB from DRAM?', 'The input can remain in L2 if capacity and intervening traffic permit. The algorithmic input size stays the same.'],
        ['Why time host copies separately?', 'PCIe transfers cross another interface. Including them measures application throughput and obscures bandwidth inside the device.'],
      ],
    },
    {
      id: 'matrix-compute', title: 'From a compute dispatch to a matrix tile', tags: ['CUDA', 'ROCm', 'matrix units'],
      paragraphs: [
        'A CUDA grid, a HIP kernel on the ROCm stack and a Vulkan compute dispatch all express collections of work items. Each supplies indices from which code derives an output address, such as one row and column of a matrix. Work groups can be scheduled in different orders, so a global dependency generally needs an explicit coordination mechanism.',
        'For matrix multiplication each output depends on a row of A and a column of B. A work group can load tiles of both inputs once and reuse them across several dot products before advancing along the reduction dimension. This converts part of the traffic that would go to global memory into short-distance register and shared-memory accesses.',
        'Tensor cores and other matrix engines implement supported tile operations of the form D = A × B + C. Threads cooperate to supply fragments of the tiles and receive fragments of the result, with layouts determined by the instruction. Unsupported shapes need padding, edge handling or a different kernel, and substantial surrounding arithmetic can still execute on ordinary lanes.',
        'The input format and accumulator format influence both accuracy and speed. For example, a supported instruction can multiply FP16 inputs while accumulating into FP32, retaining extra precision in the running sum. Rounding the original samples to FP16 already loses information, so compare outputs against a higher-precision reference on representative inputs.',
      ],
      rules: ['A dispatch describes a grid of work groups.', 'One multiply-add conventionally counts as two FLOPs.', 'Tile reuse raises arithmetic intensity.', 'Accumulator precision and input precision are separate choices.'],
      example: 'Multiplying a 16 × 16 tile by another 16 × 16 tile and adding C requires 256 outputs with 16 multiply-adds each. That is 4,096 multiply-adds or 8,192 FLOPs. Two FP16 input tiles occupy 1,024 bytes together before counting the accumulator and output traffic.',
      practice: [
        ['Why is one tile calculation a poor estimate of application throughput?', 'Packing, boundary handling, transfers and dispatch consume time outside the matrix operation. Measure the complete workload.'],
        ['What happens when the reduction dimension exceeds one tile?', 'The group advances through successive input tiles, accumulating partial sums for the same output positions before storing them.'],
        ['Can an ordinary work-group barrier order two arbitrary Vulkan work groups?', 'Its execution scope is local to the group. Dependent dispatches need appropriate API execution and memory dependencies.'],
      ],
    },
    {
      id: 'raster-pipeline', title: 'Turning a triangle into colour samples', tags: ['rasterization', 'depth', 'blending'],
      paragraphs: [
        'A draw describes vertex inputs, a pipeline and attachments that receive the results. Vertex processing may transform a position from model coordinates into homogeneous clip coordinates and pass texture coordinates along. Primitive assembly groups the vertices into triangles, which can be clipped against the viewing volume before viewport mapping.',
        'Rasterization tests the projected triangle against sample locations and determines coverage. Interpolation provides attributes such as texture coordinates at fragment locations, accounting for perspective where requested. A narrow triangle can touch many pixel squares while covering few sample centres, so geometric area alone does not determine the number of shader invocations.',
        'Fragment shaders can sample textures, compute lighting and produce colours and other outputs. Implementations can reject occluded work early when depth and stencil state and shader semantics allow it. Shaders that modify depth or have observable side effects constrain which optimisations preserve the specified rendering result.',
        'The output stage, often called the ROP or render back end, applies operations such as depth tests, colour masks and blending. A translucent surface may require reading destination colour before combining it with incoming colour. Tile-based renderers can keep intermediate samples on chip and resolve a tile later, changing external traffic without changing the image.',
      ],
      rules: ['Clipping precedes viewport mapping.', 'Coverage is tested at sample locations.', 'Depth rejection can save shading work.', 'Blending may depend on destination colour.'],
      example: 'Clear a 1,920 × 1,080 RGBA8 target with a full-screen opaque draw. One four-byte colour value per pixel gives 8,294,400 bytes of logical colour output. Compression, tile storage or a hardware fast clear can make the actual external writes much smaller.',
      practice: [
        ['Why can drawing front-to-back help opaque objects?', 'A nearby surface can populate depth first. Later fragments behind it may fail early depth tests before costly shading.'],
        ['Does four-sample MSAA always quadruple fragment shading?', 'Coverage and storage can be per sample while shader results are shared across samples. Sample shading settings affect invocation count.'],
        ['Why might reordering transparent draws change the picture?', 'A blend uses the colour already in the target. Reordering changes that input and many blend operations are order dependent.'],
      ],
    },
    {
      id: 'gpu-submission', title: 'How the CPU gives the GPU work', tags: ['command buffers', 'PCIe', 'unified memory'], scene: 'pcie-dma',
      paragraphs: [
        'A graphics application records commands that bind resources and describe draws or dispatches. User-space driver code translates API state into commands understood by the device, while a kernel driver manages contexts, mappings and submission under the operating system. Batching many draws amortizes the CPU cost of submitting a queue of work.',
        'On a discrete PCIe device a base address register (BAR) describes an aperture such as a register window or a CPU-visible portion of video memory. A queue notification can be a small write to a mapped doorbell. The GPU command processor follows queue entries and fetches command buffers, so the CPU need not write each vertex through a device register.',
        'GPU page tables translate addresses used by shaders to backing storage and constrain each context to authorised mappings. Unified virtual addressing lets software name allocations consistently, while managed memory can migrate pages or arrange remote access on supported platforms. Alternating CPU and GPU writes can generate page movement and waits despite an unchanged pointer.',
        'An integrated GPU typically accesses the same physical DRAM as the CPU and competes for memory bandwidth. Sharing a buffer can avoid a PCIe copy, but producer completion and visibility still require the synchronization specified by the API. A fence gives the CPU a way to learn when queued work has finished before it reuses a buffer.',
      ],
      rules: ['Submission and completion are distinct events.', 'A BAR describes an addressable device aperture.', 'GPU virtual addresses require device-visible mappings.', 'Shared physical memory still needs synchronization.'],
      example: 'Suppose a discrete GPU needs 64 MB of new inputs per frame and the observed copy rate is 16 GB/s. The copy alone takes 4 ms, roughly a quarter of a 60 Hz frame interval. Double buffering can overlap this copy with independent rendering if both engines and memory bandwidth permit.',
      practice: [
        ['When can a staging buffer be overwritten?', 'Wait for completion of its last reader using the API synchronization primitive. Returning from submission usually only confirms queuing.'],
        ['Does a kernel launch imply the input crosses PCIe?', 'A buffer already resident in device memory can be consumed there. Placement and dependencies determine whether a transfer is needed.'],
        ['Why measure the second dispatch separately with managed memory?', 'The first dispatch may establish mappings or migrate pages. Reusing resident data can substantially change the observed execution time.'],
      ],
    },
  ],
}
