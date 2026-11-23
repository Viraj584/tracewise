import type { Language } from '../schema';

export const language: Language = {
  id: "x86-assembly",
  name: "x86 assembly",
  family: "systems",
  year: 1978,
  creators: "Intel",
  paradigms: [
    "imperative",
    "low-level"
  ],
  typing: "operand widths, register and memory operations",
  usedFor: [
    "native kernels",
    "compiler study",
    "system interfaces"
  ],
  tagline: "Trace how an x86-64 processor turns register values and memory operands into results.",
  hello: {
    lang: "asm",
    code: "section .rodata\nmsg: db 'Hello', 10\nsection .text\nglobal _start\n_start:\n    mov eax, 1\n    mov edi, 1\n    lea rsi, [rel msg]\n    mov edx, 6\n    syscall\n    mov eax, 60\n    xor edi, edi\n    syscall"
  },
  visual: "cpu-pipeline",
  stages: [
    {
      level: "foundation",
      title: "Registers on Linux x86-64",
      goal: "Assemble NASM syntax and single-step a Linux executable.",
      lessons: [
        {
          id: "move-an-immediate",
          title: "Move an immediate",
          summary: "A register holds a fixed number of bits. Writing EAX also clears the high half of RAX.",
          topics: [
            "mov",
            "register width"
          ],
          snippet: {
            lang: "asm",
            code: "mov eax, 42"
          }
        },
        {
          id: "add-and-inspect-flags",
          title: "Add and inspect flags",
          summary: "Addition writes a result and updates flags. Compare carry out with signed overflow in an eight-bit example.",
          topics: [
            "add",
            "ZF",
            "CF"
          ],
          snippet: {
            lang: "asm",
            code: "mov al, 255\nadd al, 1"
          }
        },
        {
          id: "name-static-bytes",
          title: "Name static bytes",
          summary: "A label names an address. A db declaration puts literal bytes at that location.",
          topics: [
            "db",
            "sections"
          ],
          snippet: {
            lang: "asm",
            code: "section .rodata\ndigits: db '0123'"
          }
        },
        {
          id: "enter-the-kernel",
          title: "Enter the kernel",
          summary: "Linux assigns numbers and argument registers to system calls. Inspect the return register after writing a message.",
          topics: [
            "syscall",
            "Linux ABI"
          ]
        }
      ],
      checkpoint: "Link the greeting with ld and inspect each argument before the write syscall."
    },
    {
      level: "core",
      title: "Loops and leaf functions",
      goal: "Implement a System V leaf function callable from C.",
      lessons: [
        {
          id: "compare-and-jump",
          title: "Compare and jump",
          summary: "Comparison sets flags as if subtracting. Select signed or unsigned branch conditions to match the data.",
          topics: [
            "cmp",
            "jcc"
          ],
          snippet: {
            lang: "asm",
            code: "cmp edi, esi\nja .larger\n.larger:"
          }
        },
        {
          id: "compute-an-address",
          title: "Compute an address",
          summary: "An address expression can scale an index by the element size. LEA computes that address without reading memory.",
          topics: [
            "lea",
            "scaled index"
          ],
          snippet: {
            lang: "asm",
            code: "lea rax, [rdi + rsi*4]"
          }
        },
        {
          id: "return-to-a-caller",
          title: "Return to a caller",
          summary: "A call pushes a return address. A leaf can compute in caller-saved registers and return a value in RAX.",
          topics: [
            "ret",
            "caller-saved registers"
          ],
          snippet: {
            lang: "asm",
            code: "global twice\ntwice:\n    lea rax, [rdi + rdi]\n    ret"
          }
        },
        {
          id: "load-smaller-elements",
          title: "Load smaller elements",
          summary: "Widen unsigned bytes with zero extension. Compare a signed load on the same byte pattern.",
          topics: [
            "movzx",
            "sign extension"
          ]
        }
      ],
      checkpoint: "Link a C harness to a function that sums a counted array including length zero."
    },
    {
      level: "advanced",
      title: "ABI and vector lanes",
      goal: "Integrate assembly routines while preserving the caller's state.",
      lessons: [
        {
          id: "preserve-stack-alignment",
          title: "Preserve stack alignment",
          summary: "Track stack movement from function entry through each nested call. Restore saved registers on every return path.",
          topics: [
            "rsp",
            "callee-saved registers"
          ]
        },
        {
          id: "use-vector-integers",
          title: "Use vector integers",
          summary: "Packed operations compute several independent lanes at once. Each 32-bit sum wraps independently.",
          topics: [
            "SSE2",
            "paddd"
          ],
          snippet: {
            lang: "asm",
            code: "paddd xmm0, xmm1"
          }
        },
        {
          id: "handle-tail-elements",
          title: "Handle tail elements",
          summary: "A full vector load needs the entire accessed range to be readable. Handle the final partial group with a scalar loop.",
          topics: [
            "unaligned loads",
            "scalar cleanup"
          ]
        },
        {
          id: "address-relative-to-rip",
          title: "Address relative to RIP",
          summary: "RIP-relative references allow local data to move with code. Inspect relocation entries before and after linking.",
          topics: [
            "relocations",
            "PIC"
          ],
          snippet: {
            lang: "asm",
            code: "section .rodata\nname: db 0\nsection .text\nlea rax, [rel name]"
          }
        }
      ],
      checkpoint: "Compare a packed integer addition routine against a scalar C reference on odd lengths."
    },
    {
      level: "expert",
      title: "Measured native kernels",
      goal: "Select and distribute a kernel with evidence for its speedup.",
      lessons: [
        {
          id: "trace-dependencies",
          title: "Trace dependencies",
          summary: "Back-to-back dependent additions measure a different limit from independent accumulators. Compare both loops with equal work.",
          topics: [
            "latency",
            "throughput"
          ]
        },
        {
          id: "read-disassembly",
          title: "Read disassembly",
          summary: "Disassemble the linked binary and compare bytes with NASM source. Locate alignment padding around hot loops.",
          topics: [
            "objdump",
            "instruction encodings"
          ]
        },
        {
          id: "dispatch-by-cpu-capability",
          title: "Dispatch by CPU capability",
          summary: "Check instruction and operating-system support before selecting an optional implementation. Keep a baseline route for other machines.",
          topics: [
            "CPUID",
            "OS vector state"
          ]
        },
        {
          id: "verify-abi-integration",
          title: "Verify ABI integration",
          summary: "Inspect exported symbols and exercise calls from optimized C. Test guard values around every destination buffer.",
          topics: [
            "ELF symbols",
            "C harness"
          ]
        }
      ],
      checkpoint: "Ship a baseline implementation, a feature-gated variant and a repeatable benchmark."
    }
  ],
  projects: [
    {
      id: "flag-notebook",
      title: "Flag notebook",
      level: "foundation",
      pitch: "Display carries for small unsigned additions.",
      skills: [
        "registers",
        "flags"
      ],
      milestones: [
        "Choose operands",
        "Step through add",
        "Record CF and OF"
      ]
    },
    {
      id: "hex-digit-emitter",
      title: "Hex digit emitter",
      level: "foundation",
      pitch: "Render a byte as two hexadecimal digits.",
      skills: [
        "shifts",
        "lookup tables"
      ],
      milestones: [
        "Split nibbles",
        "Look up characters",
        "Check boundary bytes"
      ]
    },
    {
      id: "stride-checksum",
      title: "Stride checksum",
      level: "core",
      pitch: "Sum every kth element of a sample buffer.",
      skills: [
        "indexed loads",
        "loops"
      ],
      milestones: [
        "Define argument order",
        "Implement bounds",
        "Compare C results"
      ]
    },
    {
      id: "ascii-case-mapper",
      title: "ASCII case mapper",
      level: "core",
      pitch: "Convert lowercase ASCII in a counted buffer.",
      skills: [
        "branches",
        "bytes"
      ],
      milestones: [
        "Classify letters",
        "Transform in place",
        "Preserve other bytes"
      ]
    },
    {
      id: "vector-peak-finder",
      title: "Vector peak finder",
      level: "advanced",
      pitch: "Find peak values in unsigned byte blocks.",
      skills: [
        "SSE2",
        "tails"
      ],
      milestones: [
        "Build scalar oracle",
        "Add packed max",
        "Check short tails"
      ]
    },
    {
      id: "call-frame-viewer",
      title: "Call frame viewer",
      level: "advanced",
      pitch: "Annotate register and stack changes across nested functions.",
      skills: [
        "GDB",
        "ABI"
      ],
      milestones: [
        "Create nested calls",
        "Capture snapshots",
        "Label return addresses"
      ]
    },
    {
      id: "image-blend-library",
      title: "Image blend library",
      level: "expert",
      pitch: "Ship native blending kernels with bit-exact results across implementations.",
      skills: [
        "SIMD",
        "C ABI"
      ],
      milestones: [
        "Define rounding",
        "Add feature dispatch",
        "Publish throughput by image size"
      ]
    },
    {
      id: "integer-codec-workbench",
      title: "Integer codec workbench",
      level: "expert",
      pitch: "Compare decoding kernels for compact sensor values.",
      skills: [
        "bit packing",
        "profiling"
      ],
      milestones: [
        "Specify blocks",
        "Implement scalar and packed decoding",
        "Report cycles and verify fixtures"
      ]
    }
  ],
  books: [
    {
      title: "x86-64 Assembly Language Programming with Ubuntu",
      author: "Ed Jorgensen",
      kind: "book"
    },
    {
      title: "Computer Systems: A Programmer's Perspective",
      author: "Randal E. Bryant and David R. O'Hallaron",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Intel software developer manuals",
      url: "https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html",
      kind: "docs",
      free: true
    },
    {
      title: "NASM manual",
      url: "https://www.nasm.us/doc/",
      kind: "docs",
      free: true
    },
    {
      title: "Compiler Explorer",
      url: "https://godbolt.org/",
      kind: "tool",
      free: true
    }
  ]
};
