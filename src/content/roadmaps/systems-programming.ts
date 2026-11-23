import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "systems-programming",
  title: "Systems programming",
  summary: "Build and debug programs that interact directly with the operating system.",
  visual: "memory-stack-heap",
  outcome: "Portfolio evidence: Expose a small C ABI and exercise it from a second language.",
  nodes: [
    {
      id: "object-layout",
      title: "Object layout",
      level: "foundation",
      summary: "Measure size and alignment of composite types.",
      topics: ["Object layout"],
      dependsOn: [],
      languages: ["c", "rust"]
    },
    {
      id: "lifetimes",
      title: "Lifetimes",
      level: "foundation",
      summary: "Track which owner releases a resource.",
      topics: ["Lifetimes"],
      dependsOn: [],
      languages: ["c", "rust"]
    },
    {
      id: "memory-inspection",
      title: "Memory inspection",
      level: "foundation",
      summary: "Explain a memory layout from debugger output.",
      topics: ["Memory inspection", "Object layout", "Lifetimes"],
      dependsOn: ["object-layout", "lifetimes"],
      languages: ["c", "rust"]
    },
    {
      id: "system-calls",
      title: "System calls",
      level: "core",
      summary: "Trace transitions between process and kernel.",
      topics: ["System calls"],
      dependsOn: ["memory-inspection"],
      languages: ["c", "rust"]
    },
    {
      id: "file-descriptors",
      title: "File descriptors",
      level: "core",
      summary: "Track ownership across duplication and close.",
      topics: ["File descriptors"],
      dependsOn: ["object-layout"],
      languages: ["c", "rust"]
    },
    {
      id: "stream-handling",
      title: "Stream handling",
      level: "core",
      summary: "Handle short reads and writes correctly.",
      topics: ["Stream handling", "System calls", "File descriptors"],
      dependsOn: ["system-calls", "file-descriptors"],
      languages: ["c", "rust"]
    },
    {
      id: "address-spaces",
      title: "Address spaces",
      level: "core",
      summary: "Distinguish private and shared mappings.",
      topics: ["Address spaces"],
      dependsOn: ["stream-handling"],
      languages: ["c", "rust"]
    },
    {
      id: "process-creation",
      title: "Process creation",
      level: "core",
      summary: "Compare parent and child resources.",
      topics: ["Process creation"],
      dependsOn: ["system-calls"],
      languages: ["c", "rust"]
    },
    {
      id: "ipc",
      title: "IPC",
      level: "core",
      summary: "Transfer records across a pipe with explicit framing.",
      topics: ["IPC", "Address spaces", "Process creation"],
      dependsOn: ["address-spaces", "process-creation"],
      languages: ["c", "rust"]
    },
    {
      id: "threads",
      title: "Threads",
      level: "advanced",
      summary: "Identify data shared between tasks.",
      topics: ["Threads"],
      dependsOn: ["ipc"],
      languages: ["c", "rust"]
    },
    {
      id: "synchronization",
      title: "Synchronization",
      level: "advanced",
      summary: "Protect an invariant with a lock.",
      topics: ["Synchronization"],
      dependsOn: ["address-spaces"],
      languages: ["c", "rust"]
    },
    {
      id: "concurrency-tests",
      title: "Concurrency tests",
      level: "advanced",
      summary: "Force a contested update in a controlled schedule.",
      topics: ["Concurrency tests", "Threads", "Synchronization"],
      dependsOn: ["threads", "synchronization"],
      languages: ["c", "rust"]
    },
    {
      id: "allocation",
      title: "Allocation",
      level: "advanced",
      summary: "Compare arena and per-object lifetimes.",
      topics: ["Allocation"],
      dependsOn: ["concurrency-tests"],
      languages: ["c", "rust"]
    },
    {
      id: "locality",
      title: "Locality",
      level: "advanced",
      summary: "Measure sequential and irregular access.",
      topics: ["Locality"],
      dependsOn: ["threads"],
      languages: ["c", "rust"]
    },
    {
      id: "profiling",
      title: "Profiling",
      level: "advanced",
      summary: "Attribute runtime to allocation and cache behavior.",
      topics: ["Profiling", "Allocation", "Locality"],
      dependsOn: ["allocation", "locality"],
      languages: ["c", "rust"]
    },
    {
      id: "binary-interfaces",
      title: "Binary interfaces",
      level: "expert",
      summary: "Inspect exported symbols and calling conventions.",
      topics: ["Binary interfaces"],
      dependsOn: ["profiling"],
      languages: ["c", "rust"]
    },
    {
      id: "error-contracts",
      title: "Error contracts",
      level: "expert",
      summary: "Represent failures across a language boundary.",
      topics: ["Error contracts"],
      dependsOn: ["allocation"],
      languages: ["c", "rust"]
    },
    {
      id: "systems-libraries",
      title: "Systems libraries",
      level: "expert",
      summary: "Test resource cleanup from an external caller.",
      topics: ["Systems libraries", "Binary interfaces", "Error contracts"],
      dependsOn: ["binary-interfaces", "error-contracts"],
      languages: ["c", "rust"]
    }
  ],
  projects: [
    {
      id: "systems-programming-layout-explorer",
      title: "Layout explorer",
      level: "foundation",
      pitch: "Print offsets and compare two field orders.",
      skills: ["Object layout", "Lifetimes", "Memory inspection"]
    },
    {
      id: "systems-programming-stream-copier",
      title: "Stream copier",
      level: "core",
      pitch: "Verify byte equality on both pipes and regular files.",
      skills: ["System calls", "File descriptors", "Stream handling"]
    },
    {
      id: "systems-programming-worker-supervisor",
      title: "Worker supervisor",
      level: "core",
      pitch: "Collect framed results and reap every child.",
      skills: ["Address spaces", "Process creation", "IPC"]
    },
    {
      id: "systems-programming-concurrent-ledger",
      title: "Concurrent ledger",
      level: "advanced",
      pitch: "Prove balance conservation during overlapping transfers.",
      skills: ["Threads", "Synchronization", "Concurrency tests"]
    },
    {
      id: "systems-programming-index-benchmark",
      title: "Index benchmark",
      level: "advanced",
      pitch: "Compare lookup cost and peak memory on identical inputs.",
      skills: ["Allocation", "Locality", "Profiling"]
    },
    {
      id: "systems-programming-cross-language-library",
      title: "Cross-language library",
      level: "expert",
      pitch: "Expose a small C ABI and exercise it from a second language.",
      skills: ["Binary interfaces", "Error contracts", "Systems libraries"]
    }
  ],
  certifications: ["lfcs"],
  books: ["csapp", "apue"]
}

