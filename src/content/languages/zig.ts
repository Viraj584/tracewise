import type { Language } from '../schema';

export const language: Language = {
  id: "zig",
  name: "Zig",
  family: "systems",
  year: 2016,
  creators: "Andrew Kelley",
  paradigms: [
    "imperative",
    "generic"
  ],
  typing: "static, inferred",
  usedFor: [
    "native libraries",
    "cross-platform tools",
    "embedded software"
  ],
  tagline: "Make allocation, failure and compile-time decisions visible in ordinary code.",
  hello: {
    lang: "zig",
    code: "const std = @import(\"std\");\npub fn main() void { std.debug.print(\"Hello\\n\", .{}); }"
  },
  visual: "compile-pipeline",
  stages: [
    {
      level: "foundation",
      title: "Build a first executable",
      goal: "Compile a Zig source file and interpret type diagnostics.",
      lessons: [
        {
          id: "start-with-main",
          title: "Start with main",
          summary: "An executable exposes a public main declaration. Debug printing writes formatted diagnostics to standard error.",
          topics: [
            "zig run",
            "std.debug.print"
          ],
          snippet: {
            lang: "zig",
            code: "const std = @import(\"std\");\npub fn main() void { std.debug.print(\"{d}\\n\", .{42}); }"
          }
        },
        {
          id: "choose-exact-widths",
          title: "Choose exact widths",
          summary: "Integer names describe their bit width. The compiler checks whether a known value fits its destination.",
          topics: [
            "u8",
            "coercion"
          ],
          snippet: {
            lang: "zig",
            code: "const mask: u8 = 0b1111_0000;"
          }
        },
        {
          id: "track-mutation",
          title: "Track mutation",
          summary: "Use const for a binding that stays fixed. Use var when an update is part of the computation.",
          topics: [
            "const",
            "var"
          ]
        },
        {
          id: "walk-fixed-arrays",
          title: "Walk fixed arrays",
          summary: "An array includes its length in its type. A for loop visits elements in order.",
          topics: [
            "for",
            "arrays"
          ],
          snippet: {
            lang: "zig",
            code: "const digits = [_]u8{ 2, 3, 5 };"
          }
        }
      ],
      checkpoint: "Print a table of byte values using a bounded loop."
    },
    {
      level: "core",
      title: "Explicit outcomes",
      goal: "Distinguish absence from failure at a function boundary.",
      lessons: [
        {
          id: "unwrap-an-optional",
          title: "Unwrap an optional",
          summary: "An optional can contain a value or null. Supply a fallback with orelse.",
          topics: [
            "optional types",
            "orelse"
          ],
          snippet: {
            lang: "zig",
            code: "fn count(n: ?usize) usize { return n orelse 0; }"
          }
        },
        {
          id: "return-an-error-union",
          title: "Return an error union",
          summary: "An error union carries either a payload or a named failure. A caller can propagate that failure with try.",
          topics: [
            "error sets",
            "try"
          ],
          snippet: {
            lang: "zig",
            code: "fn nonzero(n: u8) error{Zero}!u8 { return if (n == 0) error.Zero else n; }"
          }
        },
        {
          id: "pass-a-slice",
          title: "Pass a slice",
          summary: "A slice carries an address and a length. The callee can inspect the length without knowing the array's original size.",
          topics: [
            "slices",
            "bounds"
          ]
        },
        {
          id: "switch-on-a-tagged-union",
          title: "Switch on a tagged union",
          summary: "A tag identifies the active payload. Exhaustive switching keeps new variants visible to callers.",
          topics: [
            "union(enum)",
            "payload capture"
          ]
        }
      ],
      checkpoint: "Parse an optional field and report an out-of-range value as a distinct error."
    },
    {
      level: "advanced",
      title: "Allocators and specialization",
      goal: "Write allocation-aware routines with checked cleanup.",
      lessons: [
        {
          id: "schedule-cleanup",
          title: "Schedule cleanup",
          summary: "Defer runs at scope exit. Errdefer covers the error-return path when later work might fail.",
          topics: [
            "defer",
            "errdefer"
          ]
        },
        {
          id: "inject-storage",
          title: "Inject storage",
          summary: "Accept an allocator when returning newly allocated data. Document which allocator the caller must use to free it.",
          topics: [
            "Allocator",
            "ownership"
          ]
        },
        {
          id: "specialize-at-comptime",
          title: "Specialize at comptime",
          summary: "A type can be an argument evaluated during compilation. Instantiate the same operation with two integer widths.",
          topics: [
            "type parameters",
            "comptime"
          ],
          snippet: {
            lang: "zig",
            code: "fn twice(comptime T: type, x: T) T { return x + x; }"
          }
        },
        {
          id: "test-a-boundary",
          title: "Test a boundary",
          summary: "Test blocks live alongside declarations. Run zig test to exercise an empty or limiting case.",
          topics: [
            "test blocks",
            "std.testing"
          ],
          snippet: {
            lang: "zig",
            code: "const std = @import(\"std\");\ntest \"byte width\" { try std.testing.expectEqual(@as(u16, 256), @as(u16, 255) + 1); }"
          }
        }
      ],
      checkpoint: "Write a copying routine and force it to fail with a small fixed buffer allocator."
    },
    {
      level: "expert",
      title: "Native distribution",
      goal: "Ship a target-aware library with an explicit C boundary.",
      lessons: [
        {
          id: "export-a-c-function",
          title: "Export a C function",
          summary: "An exported function can use C-compatible types. Match its declaration against a C header.",
          topics: [
            "export",
            "C ABI"
          ],
          snippet: {
            lang: "zig",
            code: "export fn scale(x: u32) u32 { return x *% 2; }"
          }
        },
        {
          id: "inspect-record-layout",
          title: "Inspect record layout",
          summary: "An extern struct follows the target C ABI. Verify offsets on each supported target.",
          topics: [
            "extern struct",
            "alignment"
          ],
          snippet: {
            lang: "zig",
            code: "const Pair = extern struct { x: u32, y: u32 };"
          }
        },
        {
          id: "compare-release-modes",
          title: "Compare release modes",
          summary: "Safety checks differ across optimization modes. Benchmark representative inputs and test the chosen overflow semantics.",
          topics: [
            "ReleaseSafe",
            "ReleaseFast"
          ]
        },
        {
          id: "build-a-module-graph",
          title: "Build a module graph",
          summary: "Describe dependency modules and artifacts in the build graph. Pin the toolchain when distributing examples that use evolving standard library APIs.",
          topics: [
            "build.zig",
            "target triples"
          ]
        }
      ],
      checkpoint: "Build a library for two target triples and call the native build from a C client."
    }
  ],
  projects: [
    {
      id: "bit-field-postcard",
      title: "Bit-field postcard",
      level: "foundation",
      pitch: "Display packed status flags as labeled fields.",
      skills: [
        "integer widths",
        "shifts"
      ],
      milestones: [
        "Define masks",
        "Decode values",
        "Check all flag combinations"
      ]
    },
    {
      id: "fixed-grid-heatmap",
      title: "Fixed-grid heatmap",
      level: "foundation",
      pitch: "Render a small sensor grid as ASCII intensities.",
      skills: [
        "arrays",
        "loops"
      ],
      milestones: [
        "Fill an array",
        "Scale samples",
        "Render extrema"
      ]
    },
    {
      id: "slice-cursor",
      title: "Slice cursor",
      level: "core",
      pitch: "Decode length-prefixed records without allocating.",
      skills: [
        "slices",
        "error unions"
      ],
      milestones: [
        "Read a length",
        "Return borrowed payloads",
        "Reject short records"
      ]
    },
    {
      id: "bounded-string-pool",
      title: "Bounded string pool",
      level: "core",
      pitch: "Intern short names in caller-supplied storage.",
      skills: [
        "allocators",
        "slices"
      ],
      milestones: [
        "Reserve backing bytes",
        "Reuse duplicate names",
        "Exercise capacity limits"
      ]
    },
    {
      id: "compile-time-register-map",
      title: "Compile-time register map",
      level: "advanced",
      pitch: "Generate typed accessors for simulated registers.",
      skills: [
        "comptime",
        "structs"
      ],
      milestones: [
        "Describe fields",
        "Check overlaps",
        "Test generated masks"
      ]
    },
    {
      id: "bmp-row-reader",
      title: "BMP row reader",
      level: "advanced",
      pitch: "Stream uncompressed bitmap rows to a callback.",
      skills: [
        "binary layout",
        "padding"
      ],
      milestones: [
        "Validate headers",
        "Skip row padding",
        "Compare fixture pixels"
      ]
    },
    {
      id: "cross-platform-asset-packer",
      title: "Cross-platform asset packer",
      level: "expert",
      pitch: "Distribute a native asset compiler and a C-callable archive reader.",
      skills: [
        "build graph",
        "C ABI"
      ],
      milestones: [
        "Specify offsets",
        "Build target artifacts",
        "Verify archives from a C harness"
      ]
    },
    {
      id: "bounded-memory-event-recorder",
      title: "Bounded-memory event recorder",
      level: "expert",
      pitch: "Capture timestamped events under a strict memory budget.",
      skills: [
        "allocator injection",
        "benchmarking"
      ],
      milestones: [
        "Design record layout",
        "Implement retention",
        "Benchmark drops and replay fidelity"
      ]
    }
  ],
  books: [
    {
      title: "Introduction to Zig: a project-based book",
      author: "Pedro Duarte Faria",
      kind: "book",
      url: "https://pedropark99.github.io/zig-book/"
    },
    {
      title: "Learning Zig",
      author: "Alex Rios",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Zig language reference",
      url: "https://ziglang.org/documentation/master/",
      kind: "docs",
      free: true
    },
    {
      title: "Ziglings",
      url: "https://codeberg.org/ziglings/exercises",
      kind: "practice",
      free: true
    }
  ]
};
