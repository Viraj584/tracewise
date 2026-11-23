import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "gpu-hpc",
  title: "GPU and high-performance computing",
  summary: "Measure and optimize parallel numerical workloads.",
  visual: "cache-hit",
  outcome: "Portfolio evidence: Report verified results and scaling efficiency across worker counts.",
  nodes: [
    {
      id: "work-decomposition",
      title: "Work decomposition",
      level: "foundation",
      summary: "Identify independent outputs of a computation.",
      topics: ["Work decomposition"],
      dependsOn: [],
      languages: ["cuda", "cpp"]
    },
    {
      id: "timing-methods",
      title: "Timing methods",
      level: "foundation",
      summary: "Separate setup from repeated execution.",
      topics: ["Timing methods"],
      dependsOn: [],
      languages: ["cuda", "cpp"]
    },
    {
      id: "serial-baselines",
      title: "Serial baselines",
      level: "foundation",
      summary: "Verify a reference result before parallelizing.",
      topics: ["Serial baselines", "Work decomposition", "Timing methods"],
      dependsOn: ["work-decomposition", "timing-methods"],
      languages: ["cuda", "cpp"]
    },
    {
      id: "thread-indexing",
      title: "Thread indexing",
      level: "core",
      summary: "Map a grid of threads to array elements.",
      topics: ["Thread indexing"],
      dependsOn: ["serial-baselines"],
      languages: ["cuda", "cpp"]
    },
    {
      id: "device-memory",
      title: "Device memory",
      level: "core",
      summary: "Track host and device ownership.",
      topics: ["Device memory"],
      dependsOn: ["work-decomposition"],
      languages: ["cuda", "cpp"]
    },
    {
      id: "kernel-launches",
      title: "Kernel launches",
      level: "core",
      summary: "Guard partial blocks at array boundaries.",
      topics: ["Kernel launches", "Thread indexing", "Device memory"],
      dependsOn: ["thread-indexing", "device-memory"],
      languages: ["cuda", "cpp"]
    },
    {
      id: "memory-coalescing",
      title: "Memory coalescing",
      level: "core",
      summary: "Predict adjacent threads' memory addresses.",
      topics: ["Memory coalescing"],
      dependsOn: ["kernel-launches"],
      languages: ["cuda", "cpp"]
    },
    {
      id: "shared-memory",
      title: "Shared memory",
      level: "core",
      summary: "Reuse a tile within a thread block.",
      topics: ["Shared memory"],
      dependsOn: ["thread-indexing"],
      languages: ["cuda", "cpp"]
    },
    {
      id: "tiled-kernels",
      title: "Tiled kernels",
      level: "core",
      summary: "Measure traffic saved by cooperative loading.",
      topics: ["Tiled kernels", "Memory coalescing", "Shared memory"],
      dependsOn: ["memory-coalescing", "shared-memory"],
      languages: ["cuda", "cpp"]
    },
    {
      id: "synchronization",
      title: "Synchronization",
      level: "advanced",
      summary: "Match barriers to participating threads.",
      topics: ["Synchronization"],
      dependsOn: ["tiled-kernels"],
      languages: ["cuda", "cpp"]
    },
    {
      id: "reductions",
      title: "Reductions",
      level: "advanced",
      summary: "Combine partial results in a tree.",
      topics: ["Reductions"],
      dependsOn: ["memory-coalescing"],
      languages: ["cuda", "cpp"]
    },
    {
      id: "numerical-error",
      title: "Numerical error",
      level: "advanced",
      summary: "Compare sums under different reduction orders.",
      topics: ["Numerical error", "Synchronization", "Reductions"],
      dependsOn: ["synchronization", "reductions"],
      languages: ["cuda", "cpp"]
    },
    {
      id: "streams",
      title: "Streams",
      level: "advanced",
      summary: "Represent independent device work queues.",
      topics: ["Streams"],
      dependsOn: ["numerical-error"],
      languages: ["cuda", "cpp"]
    },
    {
      id: "transfer-overlap",
      title: "Transfer overlap",
      level: "advanced",
      summary: "Use timelines to identify idle intervals.",
      topics: ["Transfer overlap"],
      dependsOn: ["synchronization"],
      languages: ["cuda", "cpp"]
    },
    {
      id: "pipeline-tuning",
      title: "Pipeline tuning",
      level: "advanced",
      summary: "Overlap copying and computation across batches.",
      topics: ["Pipeline tuning", "Streams", "Transfer overlap"],
      dependsOn: ["streams", "transfer-overlap"],
      languages: ["cuda", "cpp"]
    },
    {
      id: "domain-partitioning",
      title: "Domain partitioning",
      level: "expert",
      summary: "Split a grid into local regions.",
      topics: ["Domain partitioning"],
      dependsOn: ["pipeline-tuning"],
      languages: ["cuda", "cpp"]
    },
    {
      id: "halo-exchange",
      title: "Halo exchange",
      level: "expert",
      summary: "Communicate boundary data between neighbors.",
      topics: ["Halo exchange"],
      dependsOn: ["streams"],
      languages: ["cuda", "cpp"]
    },
    {
      id: "scaling-studies",
      title: "Scaling studies",
      level: "expert",
      summary: "Distinguish weak and strong scaling limits.",
      topics: ["Scaling studies", "Domain partitioning", "Halo exchange"],
      dependsOn: ["domain-partitioning", "halo-exchange"],
      languages: ["cuda", "cpp"]
    }
  ],
  projects: [
    {
      id: "gpu-hpc-reference-benchmark",
      title: "Reference benchmark",
      level: "foundation",
      pitch: "Record numerical tolerances and repeatable timing.",
      skills: ["Work decomposition", "Timing methods", "Serial baselines"]
    },
    {
      id: "gpu-hpc-vector-kernel",
      title: "Vector kernel",
      level: "core",
      pitch: "Verify several array sizes including a partial block.",
      skills: ["Thread indexing", "Device memory", "Kernel launches"]
    },
    {
      id: "gpu-hpc-matrix-multiply",
      title: "Matrix multiply",
      level: "core",
      pitch: "Compare a tiled kernel against a verified baseline.",
      skills: ["Memory coalescing", "Shared memory", "Tiled kernels"]
    },
    {
      id: "gpu-hpc-reduction-study",
      title: "Reduction study",
      level: "advanced",
      pitch: "Plot error and runtime for three reduction orders.",
      skills: ["Synchronization", "Reductions", "Numerical error"]
    },
    {
      id: "gpu-hpc-stream-profiler",
      title: "Stream profiler",
      level: "advanced",
      pitch: "Annotate a device timeline with dependencies and stalls.",
      skills: ["Streams", "Transfer overlap", "Pipeline tuning"]
    },
    {
      id: "gpu-hpc-stencil-solver",
      title: "Stencil solver",
      level: "expert",
      pitch: "Report verified results and scaling efficiency across worker counts.",
      skills: ["Domain partitioning", "Halo exchange", "Scaling studies"]
    }
  ],
  certifications: ["github-actions"],
  books: ["cuda-programming", "parallel-computer"]
}

