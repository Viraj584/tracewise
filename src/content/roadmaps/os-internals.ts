import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "os-internals",
  title: "Operating system internals",
  summary: "Explain kernel behavior with traces and small operating-system models.",
  visual: "process-scheduler",
  outcome: "Portfolio evidence: Measure contention in a teaching kernel and validate one scheduling change.",
  nodes: [
    {
      id: "privilege-levels",
      title: "Privilege levels",
      level: "foundation",
      summary: "Distinguish user instructions from privileged operations.",
      topics: ["Privilege levels"],
      dependsOn: [],
      languages: ["c", "rust"]
    },
    {
      id: "system-calls",
      title: "System calls",
      level: "foundation",
      summary: "Follow arguments through a kernel entry point.",
      topics: ["System calls"],
      dependsOn: [],
      languages: ["c", "rust"]
    },
    {
      id: "trap-handling",
      title: "Trap handling",
      level: "foundation",
      summary: "Trace control back to a user process.",
      topics: ["Trap handling", "Privilege levels", "System calls"],
      dependsOn: ["privilege-levels", "system-calls"],
      languages: ["c", "rust"]
    },
    {
      id: "process-states",
      title: "Process states",
      level: "core",
      summary: "Describe ready, running and blocked states.",
      topics: ["Process states"],
      dependsOn: ["trap-handling"],
      languages: ["c", "rust"]
    },
    {
      id: "context-switches",
      title: "Context switches",
      level: "core",
      summary: "Identify register state saved at a switch.",
      topics: ["Context switches"],
      dependsOn: ["privilege-levels"],
      languages: ["c", "rust"]
    },
    {
      id: "scheduling",
      title: "Scheduling",
      level: "core",
      summary: "Compare response and turnaround across policies.",
      topics: ["Scheduling", "Process states", "Context switches"],
      dependsOn: ["process-states", "context-switches"],
      languages: ["c", "rust"]
    },
    {
      id: "virtual-addresses",
      title: "Virtual addresses",
      level: "core",
      summary: "Split an address into offset and page number.",
      topics: ["Virtual addresses"],
      dependsOn: ["scheduling"],
      languages: ["c", "rust"]
    },
    {
      id: "page-tables",
      title: "Page tables",
      level: "core",
      summary: "Walk a translation through multiple levels.",
      topics: ["Page tables"],
      dependsOn: ["process-states"],
      languages: ["c", "rust"]
    },
    {
      id: "demand-paging",
      title: "Demand paging",
      level: "core",
      summary: "Trace a fault through mapping and retry.",
      topics: ["Demand paging", "Virtual addresses", "Page tables"],
      dependsOn: ["virtual-addresses", "page-tables"],
      languages: ["c", "rust"]
    },
    {
      id: "interrupts",
      title: "Interrupts",
      level: "advanced",
      summary: "Distinguish asynchronous device events from traps.",
      topics: ["Interrupts"],
      dependsOn: ["demand-paging"],
      languages: ["c", "rust"]
    },
    {
      id: "sleep-and-wakeup",
      title: "Sleep and wakeup",
      level: "advanced",
      summary: "Avoid losing a notification across a wait.",
      topics: ["Sleep and wakeup"],
      dependsOn: ["virtual-addresses"],
      languages: ["c", "rust"]
    },
    {
      id: "device-queues",
      title: "Device queues",
      level: "advanced",
      summary: "Coordinate producer and consumer progress.",
      topics: ["Device queues", "Interrupts", "Sleep and wakeup"],
      dependsOn: ["interrupts", "sleep-and-wakeup"],
      languages: ["c", "rust"]
    },
    {
      id: "block-allocation",
      title: "Block allocation",
      level: "advanced",
      summary: "Track free and occupied disk blocks.",
      topics: ["Block allocation"],
      dependsOn: ["device-queues"],
      languages: ["c", "rust"]
    },
    {
      id: "inodes",
      title: "Inodes",
      level: "advanced",
      summary: "Map names to metadata and data blocks.",
      topics: ["Inodes"],
      dependsOn: ["interrupts"],
      languages: ["c", "rust"]
    },
    {
      id: "filesystem-consistency",
      title: "Filesystem consistency",
      level: "advanced",
      summary: "Check reachability after simulated interruption.",
      topics: ["Filesystem consistency", "Block allocation", "Inodes"],
      dependsOn: ["block-allocation", "inodes"],
      languages: ["c", "rust"]
    },
    {
      id: "lock-ordering",
      title: "Lock ordering",
      level: "expert",
      summary: "Draw dependencies among acquired locks.",
      topics: ["Lock ordering"],
      dependsOn: ["filesystem-consistency"],
      languages: ["c", "rust"]
    },
    {
      id: "kernel-instrumentation",
      title: "Kernel instrumentation",
      level: "expert",
      summary: "Record events without changing their meaning.",
      topics: ["Kernel instrumentation"],
      dependsOn: ["block-allocation"],
      languages: ["c", "rust"]
    },
    {
      id: "kernel-evaluation",
      title: "Kernel evaluation",
      level: "expert",
      summary: "Connect an observed stall to code and workload.",
      topics: ["Kernel evaluation", "Lock ordering", "Kernel instrumentation"],
      dependsOn: ["lock-ordering", "kernel-instrumentation"],
      languages: ["c", "rust"]
    }
  ],
  projects: [
    {
      id: "os-internals-trap-notebook",
      title: "Trap notebook",
      level: "foundation",
      pitch: "Annotate a teaching kernel's system call path.",
      skills: ["Privilege levels", "System calls", "Trap handling"]
    },
    {
      id: "os-internals-scheduler-simulator",
      title: "Scheduler simulator",
      level: "core",
      pitch: "Replay the same workload under two scheduling policies.",
      skills: ["Process states", "Context switches", "Scheduling"]
    },
    {
      id: "os-internals-translation-desk",
      title: "Translation desk",
      level: "core",
      pitch: "Display page walks and count faults for a reference stream.",
      skills: ["Virtual addresses", "Page tables", "Demand paging"]
    },
    {
      id: "os-internals-console-model",
      title: "Console model",
      level: "advanced",
      pitch: "Test buffered input with two waiting readers.",
      skills: ["Interrupts", "Sleep and wakeup", "Device queues"]
    },
    {
      id: "os-internals-disk-image-reader",
      title: "Disk image reader",
      level: "advanced",
      pitch: "List a small teaching image and flag unreferenced blocks.",
      skills: ["Block allocation", "Inodes", "Filesystem consistency"]
    },
    {
      id: "os-internals-kernel-lab-report",
      title: "Kernel lab report",
      level: "expert",
      pitch: "Measure contention in a teaching kernel and validate one scheduling change.",
      skills: ["Lock ordering", "Kernel instrumentation", "Kernel evaluation"]
    }
  ],
  certifications: ["lfcs"],
  books: ["ostep", "xv6-book"]
}

