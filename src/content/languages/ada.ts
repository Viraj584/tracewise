import type { Language } from '../schema';

export const language: Language = {
  id: "ada",
  name: "Ada",
  family: "systems",
  year: 1983,
  creators: "Jean Ichbiah and the CII Honeywell Bull team",
  paradigms: ["imperative", "concurrent", "modular"],
  typing: "static, strong",
  usedFor: ["embedded systems", "high-integrity software"],
  tagline: "Specify legal ranges, units and concurrency rules directly in a program.",
  hello: {
    lang: "ada",
    code: "with Ada.Text_IO;\nprocedure Hello is\nbegin\n   Ada.Text_IO.Put_Line (\"Hello!\");\nend Hello;"
  },
  visual: "type-checker",
  stages: [
    {
      level: "foundation",
      title: "Types with boundaries",
      goal: "Compile a procedure whose types describe the values it accepts.",
      lessons: [
        {
          id: "call-a-library-unit",
          title: "Call a library unit",
          summary: "A with clause makes a library unit available. Use its qualified name to show where an operation comes from.",
          topics: ["context clauses", "Ada.Text_IO"],
          snippet: {
            lang: "ada",
            code: "Ada.Text_IO.Put_Line (\"Ready\");"
          }
        },
        {
          id: "constrain-a-subtype",
          title: "Constrain a subtype",
          summary: "A subtype narrows an existing type to a range. Assigning a dynamic value outside the constraint raises Constraint_Error when checks apply.",
          topics: ["subtype", "range checks"],
          snippet: {
            lang: "ada",
            code: "subtype Percent is Integer range 0 .. 100;\nLoad : Percent := 75;"
          }
        },
        {
          id: "define-distinct-units",
          title: "Define distinct units",
          summary: "A derived numeric type has its own identity. Require an explicit conversion when mixing otherwise similar measurements.",
          topics: ["derived types", "conversion"],
          snippet: {
            lang: "ada",
            code: "type Metres is new Integer;\nSpan : Metres := 12;"
          }
        },
        {
          id: "cover-an-enumeration",
          title: "Cover an enumeration",
          summary: "An enumeration defines an ordered set of named values. A case statement must cover its possible choices.",
          topics: ["enumerations", "case"],
          snippet: {
            lang: "ada",
            code: "type Signal is (Stop, Wait, Go);\nCurrent : Signal := Stop;"
          }
        }
      ],
      checkpoint: "Reject an out-of-range reading and explain where the check occurs."
    },
    {
      level: "core",
      title: "Packages and collections",
      goal: "Express a checked interface for a reusable measurement package.",
      lessons: [
        {
          id: "iterate-an-array-range",
          title: "Iterate an array range",
          summary: "An array can start at a lower bound chosen by its declaration. Iterate its Range attribute to preserve that choice.",
          topics: ["array bounds", "attributes"],
          snippet: {
            lang: "ada",
            code: "type Samples is array (Integer range <>) of Integer;\nData : Samples (-1 .. 1) := (2, 4, 8);"
          }
        },
        {
          id: "separate-spec-and-body",
          title: "Separate spec and body",
          summary: "A package specification describes visible operations. Put implementations in the body and representation details in the private part.",
          topics: ["package", "private types"],
          snippet: {
            lang: "ada",
            code: "package Counters is\n   procedure Tick;\n   function Value return Natural;\nend Counters;"
          }
        },
        {
          id: "specify-parameter-modes",
          title: "Specify parameter modes",
          summary: "The mode states whether data enters, leaves or crosses a call in both directions. Use in out for a value updated in place.",
          topics: ["in", "out", "in out"],
          snippet: {
            lang: "ada",
            code: "procedure Tick (N : in out Natural) is\nbegin\n   N := N + 1;\nend Tick;"
          }
        },
        {
          id: "handle-exceptions-locally",
          title: "Handle exceptions locally",
          summary: "Catch a specific exception where the program can recover. Preserve context for failures that must propagate to a higher layer.",
          topics: ["exception handlers", "Constraint_Error"]
        }
      ],
      checkpoint: "Expose a bounded buffer through a specification and test full and empty states."
    },
    {
      level: "advanced",
      title: "Contracts and concurrency",
      goal: "Coordinate tasks through explicit data and timing contracts.",
      lessons: [
        {
          id: "state-a-precondition",
          title: "State a precondition",
          summary: "A precondition documents legal calls and can be checked at runtime with assertions enabled. A postcondition can relate the result to an earlier value.",
          topics: ["Pre", "Post", "assertion policy"],
          snippet: {
            lang: "ada",
            code: "function Half (N : Natural) return Natural\n  with Pre => N mod 2 = 0;"
          }
        },
        {
          id: "protect-shared-state",
          title: "Protect shared state",
          summary: "A protected object groups synchronized operations around data. Entry barriers express the conditions under which callers can proceed.",
          topics: ["protected types", "entries", "barriers"]
        },
        {
          id: "rendezvous-with-a-task",
          title: "Rendezvous with a task",
          summary: "A task entry pairs a caller with an accepting task. Trace the period for which both are committed to the rendezvous.",
          topics: ["task types", "accept", "select"]
        },
        {
          id: "instantiate-a-generic",
          title: "Instantiate a generic",
          summary: "A generic formal describes the operations a parameter type must support. Instantiate a library generic with concrete types and inspect the resulting interface.",
          topics: ["generics", "Ada.Containers"],
          snippet: {
            lang: "ada",
            code: "with Ada.Containers.Vectors;\npackage Counts is new Ada.Containers.Vectors\n  (Index_Type => Natural, Element_Type => Integer);"
          }
        }
      ],
      checkpoint: "Build a protected buffer and show that a reader waits when it is empty."
    },
    {
      level: "expert",
      title: "Analyze a deployed unit",
      goal: "Measure representation and timing and verify selected data-flow properties.",
      lessons: [
        {
          id: "inspect-representation",
          title: "Inspect representation",
          summary: "Representation clauses specify layouts required by external records. Verify size, alignment and bit ordering on the target compiler.",
          topics: ["representation clauses", "Size", "alignment"]
        },
        {
          id: "bound-task-behavior",
          title: "Bound task behavior",
          summary: "The Ravenscar profile restricts tasking features to support analyzable scheduling. Budget execution and blocking time for a periodic workload.",
          topics: ["Ravenscar", "Ada.Real_Time", "priority ceiling"]
        },
        {
          id: "check-proof-obligations",
          title: "Check proof obligations",
          summary: "GNATprove analyzes supported SPARK code for flow and run-time errors. Use loop invariants to explain a bound the prover cannot infer.",
          topics: ["SPARK", "GNATprove", "loop invariants"]
        },
        {
          id: "package-for-the-target",
          title: "Package for the target",
          summary: "GPR project files describe sources and compiler switches. Pin Alire dependencies and exercise the actual target runtime in a release build.",
          topics: ["GPRbuild", "Alire", "runtime profiles"]
        }
      ],
      checkpoint: "Build a GNAT project with contracts enabled and prove or explain a bounded routine in SPARK."
    }
  ],
  projects: [
    {
      id: "range-checked-dial",
      title: "Range-checked dial",
      level: "foundation",
      pitch: "Represent the legal positions of a dial.",
      skills: ["ranges", "attributes"],
      milestones: ["Define a subtype", "Test its two endpoints"]
    },
    {
      id: "signal-timetable",
      title: "Signal timetable",
      level: "foundation",
      pitch: "Print transitions between named signal phases.",
      skills: ["enumerations", "case"],
      milestones: ["Declare the enumeration", "Cover all phases with case"]
    },
    {
      id: "bounded-sample-queue",
      title: "Bounded sample queue",
      level: "core",
      pitch: "Hide storage behind a package specification.",
      skills: ["packages", "contracts"],
      milestones: ["Define its private type", "Check empty and full operations"]
    },
    {
      id: "typed-unit-ledger",
      title: "Typed unit ledger",
      level: "core",
      pitch: "Prevent mixing incompatible quantities.",
      skills: ["derived types", "operators"],
      milestones: ["Declare measurement types", "Add explicit conversions"]
    },
    {
      id: "protected-event-counter",
      title: "Protected event counter",
      level: "advanced",
      pitch: "Share counts among periodic simulation tasks.",
      skills: ["protected objects", "tasks"],
      milestones: ["Implement protected updates", "Check a concurrent run"]
    },
    {
      id: "record-layout-inspector",
      title: "Record layout inspector",
      level: "advanced",
      pitch: "Decode a device-log fixture with a fixed representation.",
      skills: ["representation", "streams"],
      milestones: ["Document byte offsets", "Compare decoded fields with expected bytes"]
    },
    {
      id: "verified-ring-buffer",
      title: "Verified ring buffer",
      level: "expert",
      pitch: "Deliver a SPARK buffer with a stated capacity invariant.",
      skills: ["SPARK", "GNATprove", "contracts"],
      milestones: ["Specify contracts", "Prove index and size bounds", "Publish proof output and executable tests"]
    },
    {
      id: "periodic-sampler-simulator",
      title: "Periodic sampler simulator",
      level: "expert",
      pitch: "Model periodic acquisition with bounded storage and measured jitter.",
      skills: ["Ravenscar", "Ada.Real_Time", "GPRbuild"],
      milestones: ["Design task priorities", "Measure deadline behavior", "Package a reproducible GNAT build with timing traces"]
    }
  ],
  books: [
    {
      title: "Programming in Ada 2012",
      author: "John Barnes",
      kind: "book"
    },
    {
      title: "Building High Integrity Applications with SPARK",
      author: "John W. McCormick and Peter C. Chapin",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "AdaCore learning materials",
      kind: "docs",
      url: "https://learn.adacore.com/",
      free: true
    },
    {
      title: "Exercism Ada track",
      kind: "practice",
      url: "https://exercism.org/tracks/ada",
      free: true
    }
  ]
};
