import type { Language } from '../schema';

export const language: Language = {
  id: "nim",
  name: "Nim",
  family: "systems",
  year: 2008,
  creators: "Andreas Rumpf",
  paradigms: ["imperative", "generic", "metaprogramming"],
  typing: "static, inferred",
  usedFor: ["native utilities", "compiler tooling"],
  tagline: "Write high-level transformations and inspect the native code generated for them.",
  hello: {
    lang: "nim",
    code: "echo \"Hello!\""
  },
  visual: "compile-pipeline",
  stages: [
    {
      level: "foundation",
      title: "Values in a Nim module",
      goal: "Compile a small program and distinguish runtime bindings from constants.",
      lessons: [
        {
          id: "bind-once-or-mutate",
          title: "Bind once or mutate",
          summary: "let initializes a binding that cannot be reassigned. Use var for a counter that changes as the program runs.",
          topics: ["let", "var"],
          snippet: {
            lang: "nim",
            code: "let width = 4\nvar area = width * width\ninc area"
          }
        },
        {
          id: "choose-a-range",
          title: "Choose a range",
          summary: "A closed range includes its final value. A half-open range matches the valid indexes of a zero-based collection.",
          topics: ["ranges", "for"],
          snippet: {
            lang: "nim",
            code: "for i in 0..<3:\n  echo i"
          }
        },
        {
          id: "build-a-sequence",
          title: "Build a sequence",
          summary: "A seq can grow at runtime while an array carries its index range in its type. The at-sign literal constructs a sequence.",
          topics: ["seq", "array", "add"],
          snippet: {
            lang: "nim",
            code: "var bins = @[2, 4]\nbins.add 8"
          }
        },
        {
          id: "branch-as-an-expression",
          title: "Branch as an expression",
          summary: "An if expression yields a value from its chosen branch. All paths must fit the type required at the assignment.",
          topics: ["if expression", "type inference"],
          snippet: {
            lang: "nim",
            code: "let status = if 3 in 1..5: \"inside\" else: \"outside\""
          }
        }
      ],
      checkpoint: "Print the occupied positions in a fixed-size sample tray."
    },
    {
      level: "core",
      title: "Procedures and domain types",
      goal: "Expose a typed procedure that works with more than one collection representation.",
      lessons: [
        {
          id: "accept-an-open-array",
          title: "Accept an open array",
          summary: "An openArray parameter views compatible arrays and sequences within a call. Use result as the procedure's implicit return variable.",
          topics: ["openArray", "result"],
          snippet: {
            lang: "nim",
            code: "proc total(xs: openArray[int]): int =\n  for x in xs:\n    result += x"
          }
        },
        {
          id: "name-an-object",
          title: "Name an object",
          summary: "Object fields put related values under one type. A trailing star on a declaration exports it to importing modules.",
          topics: ["object", "export"],
          snippet: {
            lang: "nim",
            code: "type Meter* = object\n  count*: int"
          }
        },
        {
          id: "yield-from-an-iterator",
          title: "Yield from an iterator",
          summary: "An inline iterator produces successive values inside a for loop. The caller can stop without allocating a result sequence.",
          topics: ["iterator", "yield"],
          snippet: {
            lang: "nim",
            code: "iterator odds(n: int): int =\n  for i in 0..<n:\n    if i mod 2 == 1: yield i"
          }
        },
        {
          id: "specialize-a-generic",
          title: "Specialize a generic",
          summary: "A generic procedure works over types supporting its operations. The compiler instantiates and checks it for each concrete call.",
          topics: ["generics", "instantiation"],
          snippet: {
            lang: "nim",
            code: "proc twice[T](x: T): T = x + x"
          }
        }
      ],
      checkpoint: "Compute a histogram from both a fixed array and a sequence."
    },
    {
      level: "advanced",
      title: "Compile-time programming",
      goal: "Choose a template, macro or ordinary procedure according to the transformation required.",
      lessons: [
        {
          id: "substitute-a-template",
          title: "Substitute a template",
          summary: "Templates expand in the caller's scope under Nim's hygiene rules. Check how many times an argument expression is evaluated.",
          topics: ["template", "hygiene"],
          snippet: {
            lang: "nim",
            code: "template announce(x: untyped) =\n  echo \"value: \", x"
          }
        },
        {
          id: "inspect-a-syntax-tree",
          title: "Inspect a syntax tree",
          summary: "A macro consumes NimNode values during compilation. Use treeRepr on representative syntax before emitting a transformed declaration.",
          topics: ["std", "macros", "AST", "quote do"]
        },
        {
          id: "run-a-static-assertion",
          title: "Run a static assertion",
          summary: "A static block executes at compile time. Use it to verify a table dimension before generating specialized code.",
          topics: ["static", "doAssert"],
          snippet: {
            lang: "nim",
            code: "static:\n  doAssert sizeof(uint32) == 4"
          }
        },
        {
          id: "model-variant-objects",
          title: "Model variant objects",
          summary: "A case discriminator selects which fields are available. Construct a new value when changing branches with incompatible payloads.",
          topics: ["variant objects", "discriminants"]
        }
      ],
      checkpoint: "Implement a checked declaration macro and inspect its expanded tree."
    },
    {
      level: "expert",
      title: "Maintain native boundaries",
      goal: "Build and profile a reproducible native tool with a narrow foreign interface.",
      lessons: [
        {
          id: "understand-arc-and-orc",
          title: "Understand ARC and ORC",
          summary: "Reference management may insert retain and release operations around assignments. Inspect ownership transfers and consider cycles under the chosen memory manager.",
          topics: ["ARC", "ORC", "sink parameters"]
        },
        {
          id: "bind-a-c-procedure",
          title: "Bind a C procedure",
          summary: "An importc declaration must agree with the foreign declaration and ABI. Test the boundary using fixed-width values and explicit lifetimes.",
          topics: ["importc", "cdecl", "header"]
        },
        {
          id: "inspect-generated-c",
          title: "Inspect generated C",
          summary: "Nim's C backend translates typed code before the platform compiler optimizes it. Locate a hot loop in the generated source and compare release timings.",
          topics: ["nimcache", "C backend", "profiling"]
        },
        {
          id: "organize-a-nimble-package",
          title: "Organize a Nimble package",
          summary: "Expose a stable module and hide implementation imports. Run unit tests and compile an example client against the declared package dependencies.",
          topics: ["Nimble", "std unittest", "modules"]
        }
      ],
      checkpoint: "Package a Nimble tool and compare its generated C and measured allocation costs."
    }
  ],
  projects: [
    {
      id: "tray-map",
      title: "Tray map",
      level: "foundation",
      pitch: "List occupied tray positions from a sequence.",
      skills: ["seq", "ranges"],
      milestones: ["Declare a fixture", "Print zero-based indexes"]
    },
    {
      id: "ordinal-labeler",
      title: "Ordinal labeler",
      level: "foundation",
      pitch: "Print labels for an enum range.",
      skills: ["enum", "ord"],
      milestones: ["Declare the enum", "Format each ordinal"]
    },
    {
      id: "word-run-index",
      title: "Word run index",
      level: "core",
      pitch: "Group repeated tokens in a text stream.",
      skills: ["tables", "iterators"],
      milestones: ["Build a table", "Check counts on empty input"]
    },
    {
      id: "palette-serializer",
      title: "Palette serializer",
      level: "core",
      pitch: "Encode an object palette into a compact file.",
      skills: ["objects", "streams"],
      milestones: ["Choose field widths", "Check round trips"]
    },
    {
      id: "compile-time-unit-table",
      title: "Compile-time unit table",
      level: "advanced",
      pitch: "Generate unit conversion procedures from declarations.",
      skills: ["macros", "static checks"],
      milestones: ["Inspect an input AST", "Reject duplicate unit names"]
    },
    {
      id: "native-manifest-scanner",
      title: "Native manifest scanner",
      level: "advanced",
      pitch: "Read metadata through a C library wrapper.",
      skills: ["FFI", "ARC"],
      milestones: ["Specify foreign ownership", "Test cleanup after errors"]
    },
    {
      id: "binary-trace-viewer",
      title: "Binary trace viewer",
      level: "expert",
      pitch: "Index and query timestamped local trace files.",
      skills: ["generics", "ORC", "Nimble"],
      milestones: ["Define a bounded record decoder", "Add indexed range queries", "Profile and distribute a Nimble CLI"]
    },
    {
      id: "typed-parser-generator",
      title: "Typed parser generator",
      level: "expert",
      pitch: "Expand grammar declarations into native parsers.",
      skills: ["macros", "code generation", "C backend"],
      milestones: ["Specify the grammar AST", "Report source-located errors", "Publish expansion fixtures and benchmark results"]
    }
  ],
  books: [
    {
      title: "Nim in Action",
      author: "Dominik Picheta",
      kind: "book"
    },
    {
      title: "Mastering Nim",
      author: "Andreas Rumpf",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Nim manual",
      kind: "docs",
      url: "https://nim-lang.org/docs/manual.html",
      free: true
    },
    {
      title: "Exercism Nim track",
      kind: "practice",
      url: "https://exercism.org/tracks/nim",
      free: true
    }
  ]
};
