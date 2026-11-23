import type { Language } from '../schema';

export const language: Language = {
  id: "arm-assembly",
  name: "Arm assembly",
  family: "systems",
  year: 1985,
  creators: "Sophie Wilson and the Acorn ARM team",
  paradigms: [
    "imperative",
    "low-level"
  ],
  typing: "explicit instruction operand widths",
  usedFor: [
    "embedded computing",
    "native kernels",
    "compiler study"
  ],
  tagline: "Connect AArch64 instructions to the calling conventions of modern Arm systems.",
  hello: {
    lang: "asm",
    code: ".section .rodata\nmsg: .ascii \"Hello\\n\"\n.text\n.global _start\n_start:\n    mov x0, #1\n    adr x1, msg\n    mov x2, #6\n    mov x8, #64\n    svc #0\n    mov x0, #0\n    mov x8, #93\n    svc #0"
  },
  visual: "cpu-pipeline",
  stages: [
    {
      level: "foundation",
      title: "First A64 instructions",
      goal: "Assemble GNU syntax on Linux AArch64 and observe register changes.",
      lessons: [
        {
          id: "set-a-register",
          title: "Set a register",
          summary: "Each general register has a 32-bit and a 64-bit view. Writing the W register zeros the upper bits.",
          topics: [
            "mov",
            "W and X registers"
          ],
          snippet: {
            lang: "asm",
            code: "mov w0, #42"
          }
        },
        {
          id: "add-a-shifted-value",
          title: "Add a shifted value",
          summary: "A shifted register operand can combine scaling with addition. Trace the result for a small input.",
          topics: [
            "add",
            "lsl"
          ],
          snippet: {
            lang: "asm",
            code: "mov x1, #3\nadd x0, x1, x1, lsl #1"
          }
        },
        {
          id: "read-condition-codes",
          title: "Read condition codes",
          summary: "The S suffix requests flag updates on arithmetic instructions such as subs. A subtraction reaching zero sets Z.",
          topics: [
            "subs",
            "NZCV"
          ],
          snippet: {
            lang: "asm",
            code: "mov w1, #1\nsubs w1, w1, #1"
          }
        },
        {
          id: "locate-a-label",
          title: "Locate a label",
          summary: "ADR forms a nearby PC-relative address. The bytes at that address stay in memory until a load reads them.",
          topics: [
            "adr",
            "data sections"
          ]
        }
      ],
      checkpoint: "Step through a Linux write syscall and identify the buffer, length and result."
    },
    {
      level: "core",
      title: "Counted memory access",
      goal: "Write leaf routines that follow AAPCS64.",
      lessons: [
        {
          id: "load-and-advance",
          title: "Load and advance",
          summary: "A byte load zero-extends into a W register. Post-index addressing advances the pointer after access.",
          topics: [
            "ldrb",
            "post-index"
          ],
          snippet: {
            lang: "asm",
            code: "ldrb w2, [x0], #1"
          }
        },
        {
          id: "branch-on-a-count",
          title: "Branch on a count",
          summary: "Count branches test a register directly. Guard an empty input before entering a decrementing loop.",
          topics: [
            "cbz",
            "cbnz"
          ],
          snippet: {
            lang: "asm",
            code: "cbz x1, 1f\nsub x1, x1, #1\n1:"
          }
        },
        {
          id: "return-a-scalar",
          title: "Return a scalar",
          summary: "Integer arguments start in x0 and x1. A leaf function returns its integer result in x0.",
          topics: [
            "x0",
            "ret"
          ],
          snippet: {
            lang: "asm",
            code: ".global sum_pair\nsum_pair:\n    add x0, x0, x1\n    ret"
          }
        },
        {
          id: "select-without-branching",
          title: "Select without branching",
          summary: "Compare two values then select using the flags. Signed and unsigned condition codes describe different orderings.",
          topics: [
            "cmp",
            "csel"
          ]
        }
      ],
      checkpoint: "Call a byte-summing routine from C with empty and nonempty buffers."
    },
    {
      level: "advanced",
      title: "Calls and parallel lanes",
      goal: "Maintain a valid call frame and operate on NEON lanes.",
      lessons: [
        {
          id: "save-the-link-register",
          title: "Save the link register",
          summary: "A nested call overwrites the link register. Save and restore it in an aligned frame.",
          topics: [
            "x30",
            "stp",
            "ldp"
          ]
        },
        {
          id: "scale-an-array-index",
          title: "Scale an array index",
          summary: "Address a 32-bit element by shifting its index two bits. A W destination selects a four-byte load.",
          topics: [
            "ldr",
            "indexed addressing"
          ],
          snippet: {
            lang: "asm",
            code: "ldr w0, [x0, x1, lsl #2]"
          }
        },
        {
          id: "add-vector-lanes",
          title: "Add vector lanes",
          summary: "A lane suffix describes how the vector bits are grouped. Four 32-bit additions proceed independently.",
          topics: [
            "NEON",
            "lane arrangements"
          ],
          snippet: {
            lang: "asm",
            code: "add v0.4s, v0.4s, v1.4s"
          }
        },
        {
          id: "order-shared-accesses",
          title: "Order shared accesses",
          summary: "Acquire and release operations constrain visibility across threads. Pair them through a documented publication protocol.",
          topics: [
            "ldar",
            "stlr"
          ]
        }
      ],
      checkpoint: "Implement a four-lane sum with a scalar tail and verify it from a C caller."
    },
    {
      level: "expert",
      title: "Deliver a native component",
      goal: "Package an AAPCS64-compatible kernel and explain its performance.",
      lessons: [
        {
          id: "resolve-distant-symbols",
          title: "Resolve distant symbols",
          summary: "Page-relative addressing can form addresses beyond ADR's short reach. Inspect the paired page and low-offset relocations.",
          topics: [
            "adrp",
            "relocations"
          ]
        },
        {
          id: "inspect-platform-conventions",
          title: "Inspect platform conventions",
          summary: "The platform specifies reserved registers and object conventions alongside AAPCS64. Match the chosen OS toolchain before exposing entry points.",
          topics: [
            "AAPCS64",
            "platform ABI"
          ]
        },
        {
          id: "profile-on-hardware",
          title: "Profile on hardware",
          summary: "An emulator helps check correctness. Use a physical target to measure cache behavior and throughput.",
          topics: [
            "performance counters",
            "memory bandwidth"
          ]
        },
        {
          id: "automate-cross-builds",
          title: "Automate cross-builds",
          summary: "Assemble and link for a named target in CI. Run fixture checks under emulation and save the final disassembly.",
          topics: [
            "GNU binutils",
            "QEMU"
          ]
        }
      ],
      checkpoint: "Cross-build a shared library and benchmark it on Arm hardware against a C reference."
    }
  ],
  projects: [
    {
      id: "register-trace-cards",
      title: "Register trace cards",
      level: "foundation",
      pitch: "Predict register values after a short program.",
      skills: [
        "W registers",
        "flags"
      ],
      milestones: [
        "Write three instructions",
        "Record predictions",
        "Compare debugger output"
      ]
    },
    {
      id: "led-pattern-simulator",
      title: "LED pattern simulator",
      level: "foundation",
      pitch: "Rotate a simulated light pattern in a byte.",
      skills: [
        "shifts",
        "masks"
      ],
      milestones: [
        "Choose a pattern",
        "Shift and wrap",
        "Display eight steps"
      ]
    },
    {
      id: "sample-threshold-counter",
      title: "Sample threshold counter",
      level: "core",
      pitch: "Count halfword sensor values above a limit.",
      skills: [
        "ldrh",
        "conditions"
      ],
      milestones: [
        "Define buffer length",
        "Implement unsigned comparison",
        "Check equal values"
      ]
    },
    {
      id: "aapcs64-call-tutor",
      title: "AAPCS64 call tutor",
      level: "core",
      pitch: "Show how an argument travels through nested calls.",
      skills: [
        "stack frames",
        "debugger"
      ],
      milestones: [
        "Write two functions",
        "Save x30",
        "Annotate a trace"
      ]
    },
    {
      id: "neon-pixel-inverter",
      title: "NEON pixel inverter",
      level: "advanced",
      pitch: "Invert grayscale rows of arbitrary width.",
      skills: [
        "vector loads",
        "tails"
      ],
      milestones: [
        "Implement scalar output",
        "Process sixteen pixels",
        "Test odd strides"
      ]
    },
    {
      id: "fixed-point-mixer",
      title: "Fixed-point mixer",
      level: "advanced",
      pitch: "Mix audio samples with controlled rounding.",
      skills: [
        "widening",
        "saturation"
      ],
      milestones: [
        "Define fractional scale",
        "Widen arithmetic",
        "Compare clipped output"
      ]
    },
    {
      id: "arm-image-pyramid-library",
      title: "Arm image pyramid library",
      level: "expert",
      pitch: "Deliver an image downsampler callable from a portable reference program.",
      skills: [
        "NEON",
        "ABI"
      ],
      milestones: [
        "Specify border rules",
        "Add vector kernels",
        "Measure on real Arm hardware"
      ]
    },
    {
      id: "embedded-trace-decoder",
      title: "Embedded trace decoder",
      level: "expert",
      pitch: "Decode packed event records on Arm boards and desktop emulators.",
      skills: [
        "bit extraction",
        "cross-builds"
      ],
      milestones: [
        "Define record fixtures",
        "Export a bounded decoder",
        "Verify parity and publish timing"
      ]
    }
  ],
  books: [
    {
      title: "Programming with 64-Bit ARM Assembly Language",
      author: "Stephen Smith",
      kind: "book",
      url: "https://link.springer.com/book/10.1007/978-1-4842-5881-1"
    },
    {
      title: "Arm Assembly Language: Fundamentals and Techniques",
      author: "William Hohl and Christopher Hinds",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Arm developer documentation",
      url: "https://developer.arm.com/documentation",
      kind: "docs",
      free: true
    },
    {
      title: "Arm Learning Paths",
      url: "https://learn.arm.com/",
      kind: "course",
      free: true
    }
  ]
};
