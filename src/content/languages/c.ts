import type { Language } from '../schema';

export const language: Language = {
  id: "c",
  name: "C",
  family: "systems",
  year: 1972,
  creators: "Dennis Ritchie",
  paradigms: [
    "procedural",
    "structured"
  ],
  typing: "static, explicit",
  usedFor: [
    "firmware",
    "operating systems",
    "native libraries"
  ],
  tagline: "Learn what a running program owes to its compiler, memory and operating system.",
  hello: {
    lang: "c",
    code: "#include <stdio.h>\nint main(void) {\n    puts(\"Hello\");\n}"
  },
  visual: "memory-stack-heap",
  stages: [
    {
      level: "foundation",
      title: "From source to stdout",
      goal: "Compile a small C program and predict its output.",
      lessons: [
        {
          id: "enter-through-main",
          title: "Enter through main",
          summary: "A hosted program starts its user code at main. Include the header that declares each library function you call.",
          topics: [
            "main",
            "stdio.h"
          ],
          snippet: {
            lang: "c",
            code: "#include <stdio.h>\nint main(void) { puts(\"ready\"); }"
          }
        },
        {
          id: "choose-an-integer-type",
          title: "Choose an integer type",
          summary: "The suffix on a literal helps determine the arithmetic type. Unsigned arithmetic wraps modulo one more than the maximum value.",
          topics: [
            "unsigned int",
            "arithmetic conversions"
          ],
          snippet: {
            lang: "c",
            code: "unsigned int ticks = 2u * 60u;"
          }
        },
        {
          id: "repeat-with-for",
          title: "Repeat with for",
          summary: "A loop can declare its counter in the initializer. Trace the last increment to see why a strict upper bound excludes the endpoint.",
          topics: [
            "loop bounds",
            "block scope"
          ],
          snippet: {
            lang: "c",
            code: "for (int i = 0; i < 3; ++i) { /* i is 0, 1, 2 */ }"
          }
        },
        {
          id: "read-a-byte-or-eof",
          title: "Read a byte or EOF",
          summary: "Store getchar's result in an int so it can represent an end marker as well as every unsigned byte. Check the marker before converting to char.",
          topics: [
            "getchar",
            "EOF"
          ]
        }
      ],
      checkpoint: "Print a Fahrenheit conversion table and check freezing and boiling points."
    },
    {
      level: "core",
      title: "Buffers and interfaces",
      goal: "Pass buffers between functions with explicit sizes.",
      lessons: [
        {
          id: "pass-an-address",
          title: "Pass an address",
          summary: "Taking an address lets a function update the caller's object. Dereferencing requires a live object of the appropriate type.",
          topics: [
            "pointers",
            "indirection"
          ],
          snippet: {
            lang: "c",
            code: "void bump(int *value) { ++*value; }"
          }
        },
        {
          id: "carry-array-lengths",
          title: "Carry array lengths",
          summary: "An array parameter becomes a pointer parameter. Pass a separate element count when the caller owns the array.",
          topics: [
            "size_t",
            "array decay"
          ],
          snippet: {
            lang: "c",
            code: "#include <stddef.h>\nint first_or_zero(const int *a, size_t n) { return n ? a[0] : 0; }"
          }
        },
        {
          id: "terminate-text",
          title: "Terminate text",
          summary: "A C string ends at a zero byte. A writable array initialized from a literal has room for that terminator.",
          topics: [
            "NUL",
            "string literals"
          ],
          snippet: {
            lang: "c",
            code: "char label[] = \"adc\";"
          }
        },
        {
          id: "link-translation-units",
          title: "Link translation units",
          summary: "Share declarations through headers and keep private helpers static. Compile two source files separately to see when missing definitions surface.",
          topics: [
            "headers",
            "internal linkage"
          ]
        }
      ],
      checkpoint: "Sum an array through a header-declared function and test an empty range."
    },
    {
      level: "advanced",
      title: "Resource ownership",
      goal: "Keep object lifetimes and failure paths visible.",
      lessons: [
        {
          id: "allocate-by-element",
          title: "Allocate by element",
          summary: "Size an allocation from the pointed-to type. The caller must handle a null result and release a successful allocation.",
          topics: [
            "malloc",
            "sizeof"
          ],
          snippet: {
            lang: "c",
            code: "#include <stdlib.h>\ndouble *new_sample(void) { return malloc(sizeof(double)); }"
          }
        },
        {
          id: "resize-without-losing-data",
          title: "Resize without losing data",
          summary: "Check multiplication before computing the byte count. Store a nonzero-size realloc result in a temporary so failure preserves the old allocation.",
          topics: [
            "realloc",
            "overflow checks"
          ]
        },
        {
          id: "represent-records",
          title: "Represent records",
          summary: "Members appear in declaration order but alignment can introduce gaps. Encode fields separately for a portable file format.",
          topics: [
            "struct",
            "padding"
          ],
          snippet: {
            lang: "c",
            code: "struct sample { unsigned id; double volts; };"
          }
        },
        {
          id: "dispatch-with-callbacks",
          title: "Dispatch with callbacks",
          summary: "Pair a callback with caller-owned state. Specify how long that state must remain valid.",
          topics: [
            "function pointers",
            "context pointers"
          ]
        }
      ],
      checkpoint: "Read variable-length input into a growable buffer and exercise allocation failure."
    },
    {
      level: "expert",
      title: "Shipping a C library",
      goal: "Publish a measured library with a documented binary boundary.",
      lessons: [
        {
          id: "hide-representation",
          title: "Hide representation",
          summary: "Expose an incomplete structure in the public header. Clients can hold its address while implementation details evolve.",
          topics: [
            "opaque structs",
            "ABI"
          ],
          snippet: {
            lang: "c",
            code: "typedef struct reader reader;"
          }
        },
        {
          id: "inspect-object-code",
          title: "Inspect object code",
          summary: "Follow a public symbol from object file to linked executable. Use the link map to account for duplicate or unexpectedly large dependencies.",
          topics: [
            "nm",
            "link maps"
          ]
        },
        {
          id: "measure-memory-access",
          title: "Measure memory access",
          summary: "Walk the same matrix by rows and by columns. Keep the checksum observable and compare optimized builds on the same input.",
          topics: [
            "cache locality",
            "profiling"
          ]
        },
        {
          id: "audit-lifetimes",
          title: "Audit lifetimes",
          summary: "Run boundary and failure cases under address and undefined-behavior sanitizers. Preserve a small fixture for each defect the tools reveal.",
          topics: [
            "sanitizers",
            "regression fixtures"
          ]
        }
      ],
      checkpoint: "Ship a static library and a separately compiled client with sanitizer and benchmark results."
    }
  ],
  projects: [
    {
      id: "ppm-stripe-printer",
      title: "PPM stripe printer",
      level: "foundation",
      pitch: "Emit a plain-text image whose colors depend on pixel coordinates.",
      skills: [
        "stdio",
        "loops"
      ],
      milestones: [
        "Write the header",
        "Emit complete pixel rows",
        "Open the result in an image viewer"
      ]
    },
    {
      id: "byte-frequency-card",
      title: "Byte frequency card",
      level: "foundation",
      pitch: "Count each byte in a file including embedded zero bytes.",
      skills: [
        "EOF",
        "arrays"
      ],
      milestones: [
        "Read bytes",
        "Count all 256 values",
        "Check empty and binary fixtures"
      ]
    },
    {
      id: "ring-of-sensor-readings",
      title: "Ring of sensor readings",
      level: "core",
      pitch: "Retain the latest samples in fixed memory.",
      skills: [
        "struct",
        "indexing"
      ],
      milestones: [
        "Define capacity",
        "Wrap the write index",
        "Verify chronological output"
      ]
    },
    {
      id: "wav-header-reader",
      title: "WAV header reader",
      level: "core",
      pitch: "Describe PCM audio from RIFF chunks.",
      skills: [
        "binary I/O",
        "endianness"
      ],
      milestones: [
        "Read chunk identifiers",
        "Decode little-endian sizes",
        "Skip padded unknown chunks"
      ]
    },
    {
      id: "arena-for-syntax-nodes",
      title: "Arena for syntax nodes",
      level: "advanced",
      pitch: "Allocate parser nodes in blocks with one release point.",
      skills: [
        "alignment",
        "ownership"
      ],
      milestones: [
        "Align offsets",
        "Grow by blocks",
        "Test exhaustion"
      ]
    },
    {
      id: "indexed-line-reader",
      title: "Indexed line reader",
      level: "advanced",
      pitch: "Jump to numbered lines in a large text file.",
      skills: [
        "file offsets",
        "binary search"
      ],
      milestones: [
        "Record newline offsets",
        "Seek by line",
        "Check unterminated final lines"
      ]
    },
    {
      id: "embedded-telemetry-library",
      title: "Embedded telemetry library",
      level: "expert",
      pitch: "Deliver a bounded encoder with a desktop decoder and golden packets.",
      skills: [
        "ABI design",
        "fixed buffers"
      ],
      milestones: [
        "Specify a wire format",
        "Implement bounded writes",
        "Cross-check fixtures on two targets"
      ]
    },
    {
      id: "disk-backed-sorted-run-merger",
      title: "Disk-backed sorted run merger",
      level: "expert",
      pitch: "Sort inputs larger than memory with a configurable memory budget.",
      skills: [
        "buffered I/O",
        "external sorting"
      ],
      milestones: [
        "Spill sorted runs",
        "Merge using a heap",
        "Benchmark memory and verify sorted output"
      ]
    }
  ],
  books: [
    {
      title: "The C Programming Language",
      author: "Brian W. Kernighan and Dennis M. Ritchie",
      kind: "book"
    },
    {
      title: "Modern C",
      author: "Jens Gustedt",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "ISO C working group",
      url: "https://www.open-std.org/jtc1/sc22/wg14/",
      kind: "docs",
      free: true
    },
    {
      title: "Exercism C track",
      url: "https://exercism.org/tracks/c",
      kind: "practice",
      free: true
    }
  ]
};
