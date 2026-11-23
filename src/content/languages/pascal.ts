import type { Language } from '../schema';

export const language: Language = {
  id: "pascal",
  name: "Pascal",
  family: "legacy",
  year: 1970,
  creators: "Niklaus Wirth",
  paradigms: ["structured", "procedural", "object-oriented in Object Pascal"],
  typing: "static",
  usedFor: ["desktop applications", "teaching structured programming"],
  tagline: "Follow structured Pascal into units, classes and native programs with Free Pascal.",
  hello: {
    lang: "pascal",
    code: "program Hello;\nbegin\n  WriteLn('Hello!');\nend."
  },
  visual: "compile-pipeline",
  stages: [
    {
      level: "foundation",
      title: "Blocks and declarations",
      goal: "Compile a structured Pascal program with Free Pascal.",
      lessons: [
        {
          id: "identify-a-program-block",
          title: "Identify a program block",
          summary: "Declarations precede the executable block. The period after the final end closes the program.",
          topics: ["program", "begin", "end"],
          snippet: {
            lang: "pascal",
            code: "program Sample;\nbegin\n  WriteLn(2 * 3)\nend."
          }
        },
        {
          id: "assign-a-typed-value",
          title: "Assign a typed value",
          summary: "A colon separates a name from its type in a declaration. The assignment operator changes a variable inside the executable block.",
          topics: ["var", "assignment"],
          snippet: {
            lang: "pascal",
            code: "var Count: Integer;\nbegin\n  Count := 4;\n  WriteLn(Count)\nend."
          }
        },
        {
          id: "divide-counts",
          title: "Divide counts",
          summary: "Integer div and mod produce a quotient and remainder. Use them to split an index into row and column.",
          topics: ["div", "mod"],
          snippet: {
            lang: "pascal",
            code: "WriteLn(17 div 5, ' ', 17 mod 5);"
          }
        },
        {
          id: "enumerate-states",
          title: "Enumerate states",
          summary: "An enumerated type limits a value to named alternatives. Succ and Ord expose the declared ordering.",
          topics: ["enumerations", "Ord"],
          snippet: {
            lang: "pascal",
            code: "type TPhase = (Idle, Reading, Done);"
          }
        }
      ],
      checkpoint: "Print a labeled table of sample indexes and values."
    },
    {
      level: "core",
      title: "Structure a data set",
      goal: "Combine records, arrays and procedures into a typed transformation.",
      lessons: [
        {
          id: "index-a-bounded-array",
          title: "Index a bounded array",
          summary: "An array declaration includes its index range. Low and High keep iteration aligned with that declaration.",
          topics: ["array", "subranges"],
          snippet: {
            lang: "pascal",
            code: "type TWeek = array[1..7] of Integer;"
          }
        },
        {
          id: "group-record-fields",
          title: "Group record fields",
          summary: "Records collect named fields under one type. Use field selection to avoid relying on their memory layout.",
          topics: ["record", "field access"],
          snippet: {
            lang: "pascal",
            code: "type TStop = record\n  Name: string;\n  Zone: Integer;\nend;"
          }
        },
        {
          id: "pass-a-var-parameter",
          title: "Pass a var parameter",
          summary: "A var parameter aliases the caller's variable. Pass by value when modifications should stay local.",
          topics: ["procedures", "var parameters"],
          snippet: {
            lang: "pascal",
            code: "procedure Tick(var N: Integer);\nbegin\n  Inc(N)\nend;"
          }
        },
        {
          id: "represent-membership",
          title: "Represent membership",
          summary: "A set of enumerated values supports compact membership tests. Use in to query a selection of states.",
          topics: ["set of", "in"],
          snippet: {
            lang: "pascal",
            code: "type TDay = (Mon, Tue, Wed, Thu, Fri, Sat, Sun);\nconst Weekend = [Sat, Sun];"
          }
        }
      ],
      checkpoint: "Sort station records and verify that their names stay attached to the correct counts."
    },
    {
      level: "advanced",
      title: "Object Pascal modules",
      goal: "Separate storage ownership and public operations into units.",
      lessons: [
        {
          id: "design-a-unit-interface",
          title: "Design a unit interface",
          summary: "The interface section publishes types and routines. Put implementation-only dependencies in the implementation section.",
          topics: ["unit", "interface", "uses"]
        },
        {
          id: "manage-class-lifetimes",
          title: "Manage class lifetimes",
          summary: "A class instance is reached through a reference. Use try and finally to release owned resources when an operation raises.",
          topics: ["objfpc mode", "Free", "finally"],
          snippet: {
            lang: "pascal",
            code: "Stream := TMemoryStream.Create;\ntry\n  Stream.WriteByte(42);\nfinally\n  Stream.Free;\nend;"
          }
        },
        {
          id: "override-a-method",
          title: "Override a method",
          summary: "A virtual method dispatches according to the runtime class. The override directive lets the compiler check that the declaration matches its ancestor.",
          topics: ["virtual", "override", "dispatch"]
        },
        {
          id: "use-dynamic-arrays",
          title: "Use dynamic arrays",
          summary: "SetLength allocates storage for a dynamic array. Assignment can share that storage, so check aliasing before mutating an element.",
          topics: ["SetLength", "reference counting", "Copy"]
        }
      ],
      checkpoint: "Write a unit that reads a file through a stream and releases it on failure."
    },
    {
      level: "expert",
      title: "Ship a native application",
      goal: "Measure and package a portable Free Pascal program.",
      lessons: [
        {
          id: "validate-binary-layouts",
          title: "Validate binary layouts",
          summary: "Packed records reduce padding but do not specify endianness. Decode file fields explicitly across architectures.",
          topics: ["packed record", "endianness", "streams"]
        },
        {
          id: "track-memory-ownership",
          title: "Track memory ownership",
          summary: "Managed strings and arrays use compiler-supported lifetime handling. Use heaptrc to locate class instances the application never frees.",
          topics: ["heaptrc", "managed types"]
        },
        {
          id: "separate-lcl-events",
          title: "Separate LCL events",
          summary: "Keep form event handlers thin and place transformations in testable units. Check behavior when a form closes during a long operation.",
          topics: ["Lazarus", "LCL", "event handlers"]
        },
        {
          id: "compare-native-builds",
          title: "Compare native builds",
          summary: "Range-checking and optimization switches affect diagnostics and speed. Benchmark a release only after running boundary fixtures with checks enabled.",
          topics: ["FPCUnit", "range checking", "compiler modes"]
        }
      ],
      checkpoint: "Publish an FPCUnit-tested reader with a Lazarus front end and a documented file format."
    }
  ],
  projects: [
    {
      id: "ordinal-calendar",
      title: "Ordinal calendar",
      level: "foundation",
      pitch: "Print a weekly schedule from an enumerated type.",
      skills: ["sets", "enumerations"],
      milestones: ["Declare weekdays", "Mark weekends with set membership"]
    },
    {
      id: "bin-coordinate-table",
      title: "Bin coordinate table",
      level: "foundation",
      pitch: "Translate shelf numbers into grid positions.",
      skills: ["div", "mod"],
      milestones: ["Compute row and column", "Align the printed table"]
    },
    {
      id: "route-record-sorter",
      title: "Route record sorter",
      level: "core",
      pitch: "Sort typed records without breaking their fields apart.",
      skills: ["records", "arrays"],
      milestones: ["Implement a comparison", "Check duplicate names"]
    },
    {
      id: "text-concordance-unit",
      title: "Text concordance unit",
      level: "core",
      pitch: "Expose a word counter through a Pascal unit.",
      skills: ["units", "strings"],
      milestones: ["Design the interface", "Test empty input"]
    },
    {
      id: "bitmap-row-reader",
      title: "Bitmap row reader",
      level: "advanced",
      pitch: "Read scan lines from a documented image fixture.",
      skills: ["streams", "byte order"],
      milestones: ["Decode the header", "Handle padded rows"]
    },
    {
      id: "lazarus-log-browser",
      title: "Lazarus log browser",
      level: "advanced",
      pitch: "Navigate log records from an LCL form.",
      skills: ["LCL", "events"],
      milestones: ["Separate the model", "Add a filtered grid"]
    },
    {
      id: "save-file-migration-toolkit",
      title: "Save-file migration toolkit",
      level: "expert",
      pitch: "Convert versioned game saves through typed Pascal records.",
      skills: ["streams", "versioning", "ownership"],
      milestones: ["Define version readers", "Preserve unknown sections", "Publish round-trip fixtures and heaptrc output"]
    },
    {
      id: "cross-platform-sprite-atlas-editor",
      title: "Cross-platform sprite atlas editor",
      level: "expert",
      pitch: "Lay out sprites and export a reproducible atlas from Lazarus.",
      skills: ["LCL", "FPCUnit", "native builds"],
      milestones: ["Implement the packing unit", "Connect an editable canvas", "Package native builds and regression images"]
    }
  ],
  books: [
    {
      title: "Algorithms + Data Structures = Programs",
      author: "Niklaus Wirth",
      kind: "book"
    },
    {
      title: "Object Pascal Handbook",
      author: "Marco Cantù",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Free Pascal manuals",
      kind: "docs",
      url: "https://www.freepascal.org/docs.html",
      free: true
    },
    {
      title: "Free Pascal wiki tutorials",
      kind: "course",
      url: "https://wiki.freepascal.org/Basic_Pascal_Tutorial",
      free: true
    }
  ]
};
