import type { Language } from '../schema';

export const language: Language = {
  id: "cpp",
  name: "C++",
  family: "systems",
  year: 1985,
  creators: "Bjarne Stroustrup",
  paradigms: [
    "generic",
    "object-oriented",
    "procedural"
  ],
  typing: "static, inferred where requested",
  usedFor: [
    "native applications",
    "game engines",
    "numerical libraries"
  ],
  tagline: "Express ownership and algorithms in types while retaining control of memory layout.",
  hello: {
    lang: "cpp",
    code: "#include <iostream>\nint main() { std::cout << \"Hello\\n\"; }"
  },
  visual: "compile-pipeline",
  stages: [
    {
      level: "foundation",
      title: "Values in a compiled program",
      goal: "Build a C++20 executable that collects and prints measurements.",
      lessons: [
        {
          id: "write-to-a-stream",
          title: "Write to a stream",
          summary: "Stream insertion chooses formatting from the value's type. Chain insertions to write a label and a measurement.",
          topics: [
            "iostream",
            "insertion"
          ],
          snippet: {
            lang: "cpp",
            code: "#include <iostream>\nint main() { std::cout << \"volts \" << 3.3 << '\\n'; }"
          }
        },
        {
          id: "initialize-a-value",
          title: "Initialize a value",
          summary: "Brace initialization rejects narrowing conversions. Let auto deduce a type when the initializer conveys it clearly.",
          topics: [
            "braces",
            "auto"
          ],
          snippet: {
            lang: "cpp",
            code: "auto samples = 4u;"
          }
        },
        {
          id: "own-a-string",
          title: "Own a string",
          summary: "A standard string manages storage for its characters. Copy it and change the copy to observe independent values.",
          topics: [
            "string",
            "value semantics"
          ],
          snippet: {
            lang: "cpp",
            code: "#include <string>\nstd::string label{\"probe\"};"
          }
        },
        {
          id: "walk-a-vector",
          title: "Walk a vector",
          summary: "A vector stores elements consecutively and owns their storage. Use a range-for to traverse the elements without managing an index.",
          topics: [
            "vector",
            "range-for"
          ]
        }
      ],
      checkpoint: "Read a sequence of doubles and print its minimum if any values were supplied."
    },
    {
      level: "core",
      title: "Objects and algorithms",
      goal: "Build small value types that work with standard algorithms.",
      lessons: [
        {
          id: "bind-a-reference",
          title: "Bind a reference",
          summary: "A reference parameter can read a large object without copying it. Its lifetime still depends on the caller's object.",
          topics: [
            "const references",
            "borrowing"
          ],
          snippet: {
            lang: "cpp",
            code: "#include <string>\nbool blank(const std::string& s) { return s.empty(); }"
          }
        },
        {
          id: "define-a-value-type",
          title: "Define a value type",
          summary: "Group related fields into a struct. Aggregate initialization builds the fields in declaration order.",
          topics: [
            "aggregate initialization",
            "members"
          ],
          snippet: {
            lang: "cpp",
            code: "struct Reading { int channel; double volts; };\nReading sample{2, 3.3};"
          }
        },
        {
          id: "order-a-range",
          title: "Order a range",
          summary: "A projection selects the field an algorithm compares. Sort records by their numeric field without defining a global ordering.",
          topics: [
            "ranges",
            "projections"
          ]
        },
        {
          id: "clean-up-by-scope",
          title: "Clean up by scope",
          summary: "Acquire a resource in an object's initialization and release it in destruction. Trace cleanup when a function returns early.",
          topics: [
            "RAII",
            "destructors"
          ]
        }
      ],
      checkpoint: "Sort labeled measurements by value and test equal readings."
    },
    {
      level: "advanced",
      title: "Ownership and generic code",
      goal: "Make transfer, borrowing and template requirements explicit.",
      lessons: [
        {
          id: "transfer-unique-ownership",
          title: "Transfer unique ownership",
          summary: "A unique pointer transfers ownership when moved. Inspect the source after transfer before trying to use it.",
          topics: [
            "unique_ptr",
            "move"
          ],
          snippet: {
            lang: "cpp",
            code: "#include <memory>\n#include <utility>\nauto a = std::make_unique<int>(7);\nauto b = std::move(a);"
          }
        },
        {
          id: "borrow-contiguous-data",
          title: "Borrow contiguous data",
          summary: "A span holds a view onto existing elements. Reallocation of the backing vector can invalidate the whole view.",
          topics: [
            "span",
            "invalidation"
          ]
        },
        {
          id: "constrain-a-template",
          title: "Constrain a template",
          summary: "A concept states what a template argument must support. Check the compiler diagnostic for a floating-point argument.",
          topics: [
            "concepts",
            "overload resolution"
          ],
          snippet: {
            lang: "cpp",
            code: "#include <concepts>\ntemplate<std::integral T>\nconstexpr T twice(T x) { return x + x; }"
          }
        },
        {
          id: "protect-shared-state",
          title: "Protect shared state",
          summary: "Hold a lock through a scope-bound guard. Keep callbacks outside the critical section to avoid unknown reentry.",
          topics: [
            "mutex",
            "scoped_lock"
          ]
        }
      ],
      checkpoint: "Implement a move-only resource owner and test its behavior in a vector."
    },
    {
      level: "expert",
      title: "Native library engineering",
      goal: "Deliver a reusable C++ target with measured costs and stable ownership rules.",
      lessons: [
        {
          id: "evaluate-at-compile-time",
          title: "Evaluate at compile time",
          summary: "A constant expression can be checked during translation. Use the same function with runtime input to compare evaluation contexts.",
          topics: [
            "constexpr",
            "static_assert"
          ],
          snippet: {
            lang: "cpp",
            code: "constexpr int square(int x) { return x * x; }\nstatic_assert(square(5) == 25);"
          }
        },
        {
          id: "inspect-generated-code",
          title: "Inspect generated code",
          summary: "Compare optimized assembly for index-based and range-based loops. Relate missed vectorization to aliasing and data dependencies.",
          topics: [
            "inlining",
            "vectorization"
          ]
        },
        {
          id: "control-binary-boundaries",
          title: "Control binary boundaries",
          summary: "Hide changeable implementation types behind a private implementation pointer. Define destruction where the implementation is complete.",
          topics: [
            "pimpl",
            "translation units"
          ]
        },
        {
          id: "package-a-target",
          title: "Package a target",
          summary: "Export include directories and required language features with the library target. Verify installation using a fresh consumer build.",
          topics: [
            "CMake",
            "usage requirements"
          ]
        }
      ],
      checkpoint: "Build an installable CMake target and benchmark a representative downstream client."
    }
  ],
  projects: [
    {
      id: "ppm-gradient-writer",
      title: "PPM gradient writer",
      level: "foundation",
      pitch: "Render a color ramp as a portable image.",
      skills: [
        "streams",
        "arithmetic"
      ],
      milestones: [
        "Generate rows",
        "Emit RGB triples",
        "Check corner colors"
      ]
    },
    {
      id: "word-concordance",
      title: "Word concordance",
      level: "foundation",
      pitch: "List the lines where each word occurs.",
      skills: [
        "map",
        "strings"
      ],
      milestones: [
        "Tokenize lines",
        "Index line numbers",
        "Print sorted entries"
      ]
    },
    {
      id: "chess-position-reader",
      title: "Chess position reader",
      level: "core",
      pitch: "Turn a FEN position into a printable board.",
      skills: [
        "value types",
        "parsing"
      ],
      milestones: [
        "Decode ranks",
        "Validate widths",
        "Round-trip positions"
      ]
    },
    {
      id: "polyline-simplifier",
      title: "Polyline simplifier",
      level: "core",
      pitch: "Reduce a trail to fewer points under a distance bound.",
      skills: [
        "vectors",
        "geometry"
      ],
      milestones: [
        "Compute segment distances",
        "Split at worst deviation",
        "Compare paths"
      ]
    },
    {
      id: "scope-based-scratch-files",
      title: "Scope-based scratch files",
      level: "advanced",
      pitch: "Transfer ownership of temporary files safely between processing stages.",
      skills: [
        "RAII",
        "moves"
      ],
      milestones: [
        "Wrap file creation",
        "Implement transfer",
        "Test cleanup on exceptions"
      ]
    },
    {
      id: "tile-renderer",
      title: "Tile renderer",
      level: "advanced",
      pitch: "Render independent image tiles into a shared pixel buffer.",
      skills: [
        "threads",
        "spans"
      ],
      milestones: [
        "Partition disjoint tiles",
        "Schedule workers",
        "Compare serial output"
      ]
    },
    {
      id: "offline-route-engine",
      title: "Offline route engine",
      level: "expert",
      pitch: "Package a shortest-path library with a map importer and timing harness.",
      skills: [
        "graphs",
        "CMake"
      ],
      milestones: [
        "Import a road graph",
        "Return route geometry",
        "Profile queries on a city dataset"
      ]
    },
    {
      id: "audio-processing-engine",
      title: "Audio processing engine",
      level: "expert",
      pitch: "Ship a block-based DSP graph with an offline reference renderer.",
      skills: [
        "buffer ownership",
        "real-time design"
      ],
      milestones: [
        "Define node contracts",
        "Preallocate processing buffers",
        "Measure deadlines and compare waveforms"
      ]
    }
  ],
  books: [
    {
      title: "A Tour of C++",
      author: "Bjarne Stroustrup",
      kind: "book"
    },
    {
      title: "Effective Modern C++",
      author: "Scott Meyers",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Standard C++ Foundation",
      url: "https://isocpp.org/",
      kind: "docs",
      free: true
    },
    {
      title: "LearnCpp",
      url: "https://www.learncpp.com/",
      kind: "course",
      free: true
    }
  ]
};
