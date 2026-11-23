import type { Language } from '../schema';

export const language: Language = {
  id: "gleam",
  name: "Gleam",
  family: "functional",
  year: 2016,
  creators: "Louis Pilfold",
  paradigms: ["functional", "concurrent"],
  typing: "static, inferred",
  usedFor: ["typed services", "cross-target libraries"],
  tagline: "Use exhaustive matching to keep changes to message formats visible at compile time.",
  hello: {
    lang: "gleam",
    code: "import gleam/io\n\npub fn main() {\n  io.println(\"Hello!\")\n}"
  },
  visual: "type-checker",
  stages: [
    {
      level: "foundation",
      title: "Expressions and values",
      goal: "Calculate a result inside a Gleam function.",
      lessons: [
        {
          id: "return-the-last-expression",
          title: "Return the last expression",
          summary: "A function body evaluates to its final expression. The compiler infers an integer result here.",
          topics: ["fn", "Int"],
          snippet: {
            lang: "gleam",
            code: "pub fn twice(n: Int) { n * 2 }"
          }
        },
        {
          id: "join-strings",
          title: "Join strings",
          summary: "The concatenation operator joins two strings. Keep formatting separate from printing so the result is easy to test.",
          topics: ["String", "concatenation"],
          snippet: {
            lang: "gleam",
            code: "pub fn greet(name: String) { \"Hello \" <> name }"
          }
        },
        {
          id: "pack-a-pair",
          title: "Pack a pair",
          summary: "A tuple holds values whose types can differ. Unpack its fields in one binding.",
          topics: ["tuples", "destructuring"],
          snippet: {
            lang: "gleam",
            code: "pub fn first(pair: #(Int, String)) {\n  let #(n, _) = pair\n  n\n}"
          }
        },
        {
          id: "build-a-list",
          title: "Build a list",
          summary: "A list holds values of one element type. Prepending shares the existing tail.",
          topics: ["List", "spread"],
          snippet: {
            lang: "gleam",
            code: "pub fn prepend(n: Int, ns: List(Int)) { [n, ..ns] }"
          }
        }
      ],
      checkpoint: "Run a module that formats two named readings."
    },
    {
      level: "core",
      title: "Model alternatives",
      goal: "Make failed conversions visible in the type of a function.",
      lessons: [
        {
          id: "name-a-custom-type",
          title: "Name a custom type",
          summary: "Constructors distinguish cases that can carry different payloads. A case expression must cover each possibility.",
          topics: ["constructors", "case"],
          snippet: {
            lang: "gleam",
            code: "pub type Signal { Stop Go }\npub fn moving(s: Signal) {\n  case s {\n    Stop -> False\n    Go -> True\n  }\n}"
          }
        },
        {
          id: "return-a-result",
          title: "Return a Result",
          summary: "Ok and Error encode distinct return paths. The caller can match the error value without catching an exception.",
          topics: ["Result", "error types"],
          snippet: {
            lang: "gleam",
            code: "pub fn positive(n: Int) {\n  case n > 0 {\n    True -> Ok(n)\n    False -> Error(\"expected positive count\")\n  }\n}"
          }
        },
        {
          id: "pipe-a-transformation",
          title: "Pipe a transformation",
          summary: "A pipeline inserts its left-hand side into the next call. Use a capture when the changing value belongs in another position.",
          topics: ["pipes", "function captures"],
          snippet: {
            lang: "gleam",
            code: "import gleam/list\npub fn squares(ns: List(Int)) {\n  ns |> list.map(fn(n) { n * n })\n}"
          }
        },
        {
          id: "design-module-exports",
          title: "Design module exports",
          summary: "Declare only the functions and types that clients need. An opaque type lets a module validate construction internally.",
          topics: ["pub", "opaque types", "imports"]
        }
      ],
      checkpoint: "Parse a list of counts and preserve the rejected inputs."
    },
    {
      level: "advanced",
      title: "Typed boundaries",
      goal: "Keep untyped inputs outside a typed application core.",
      lessons: [
        {
          id: "decode-dynamic-data",
          title: "Decode dynamic data",
          summary: "Values from JSON need runtime checks. Build a decoder that reports a missing field before constructing a domain event.",
          topics: ["gleam", "dynamic decoding"],
          snippet: {
            lang: "gleam",
            code: " "
          }
        },
        {
          id: "sequence-callbacks-with-use",
          title: "Sequence callbacks with use",
          summary: "A use expression passes the remaining block as a callback. Follow the error path through result.try without repeating nested cases.",
          topics: ["use", "result.try"],
          snippet: {
            lang: "gleam",
            code: "import gleam/result\npub fn double(r: Result(Int, String)) {\n  use n <- result.try(r)\n  Ok(n * 2)\n}"
          }
        },
        {
          id: "type-an-actor-mailbox",
          title: "Type an actor mailbox",
          summary: "On the Erlang target a subject carries messages of a single type. Give requests a reply subject when the sender needs a result.",
          topics: ["gleam_otp", "subjects", "actors"]
        },
        {
          id: "isolate-external-calls",
          title: "Isolate external calls",
          summary: "An external declaration asserts the type of foreign code. Keep each assertion small and test it on the target that supplies the implementation.",
          topics: ["external functions", "FFI", "target attributes"]
        }
      ],
      checkpoint: "Decode a malformed event and test the exact error returned."
    },
    {
      level: "expert",
      title: "Deploy across targets",
      goal: "Choose a runtime and verify the contracts at its boundaries.",
      lessons: [
        {
          id: "inspect-generated-modules",
          title: "Inspect generated modules",
          summary: "Compare a compiled function on BEAM and JavaScript. Locate the representation of a constructor before measuring an interop path.",
          topics: ["code generation", "constructors"]
        },
        {
          id: "measure-list-allocation",
          title: "Measure list allocation",
          summary: "Repeatedly appending single elements copies earlier list structure. Accumulate with prepends and reverse once at the boundary.",
          topics: ["list.reverse", "structural sharing"]
        },
        {
          id: "design-package-contracts",
          title: "Design package contracts",
          summary: "Separate a pure parser from runtime-specific file access. Consumers can then exercise the same parser fixtures on either target.",
          topics: ["Hex", "package interfaces", "gleam test"]
        },
        {
          id: "recover-actor-clients",
          title: "Recover actor clients",
          summary: "A typed message still needs a live recipient. Define timeout and restart behavior where an actor client crosses the process boundary.",
          topics: ["supervision", "timeouts", "BEAM"]
        }
      ],
      checkpoint: "Release a Hex library with a test matrix and one documented target-specific adapter."
    }
  ],
  projects: [
    {
      id: "color-chip-labels",
      title: "Color chip labels",
      level: "foundation",
      pitch: "Label a palette using typed channel values.",
      skills: ["tuples", "strings"],
      milestones: ["Format a tuple", "Check a named sample"]
    },
    {
      id: "signal-flag-decoder",
      title: "Signal flag decoder",
      level: "foundation",
      pitch: "Translate a small flag alphabet into messages.",
      skills: ["custom types", "case"],
      milestones: ["Declare flag constructors", "Match all pairs"]
    },
    {
      id: "rail-fare-validator",
      title: "Rail fare validator",
      level: "core",
      pitch: "Represent rejected tickets as structured errors.",
      skills: ["Result", "types"],
      milestones: ["Parse the zone", "Check an expired ticket"]
    },
    {
      id: "recipe-scaler",
      title: "Recipe scaler",
      level: "core",
      pitch: "Scale ingredient records by a serving count.",
      skills: ["lists", "records"],
      milestones: ["Map measured quantities", "Report unknown units"]
    },
    {
      id: "cross-target-calendar",
      title: "Cross-target calendar",
      level: "advanced",
      pitch: "Render the same event schedule in two runtimes.",
      skills: ["targets", "testing"],
      milestones: ["Separate pure date rules", "Run identical fixtures twice"]
    },
    {
      id: "typed-chat-lobby",
      title: "Typed chat lobby",
      level: "advanced",
      pitch: "Route room events through BEAM subjects.",
      skills: ["actors", "subjects"],
      milestones: ["Model join and leave", "Add reply timeouts"]
    },
    {
      id: "schema-migration-library",
      title: "Schema migration library",
      level: "expert",
      pitch: "Publish a typed decoder for two event formats.",
      skills: ["decoders", "Hex", "FFI"],
      milestones: ["Define versioned constructors", "Collect field-level errors", "Test both targets and document migration"]
    },
    {
      id: "supervised-parcel-sorter",
      title: "Supervised parcel sorter",
      level: "expert",
      pitch: "Simulate parcel routing with one actor per depot.",
      skills: ["gleam_otp", "BEAM", "supervision"],
      milestones: ["Define routing messages", "Replay a depot restart", "Publish throughput and recovery traces"]
    }
  ],
  books: [
    {
      title: "The Gleam Language Tour",
      author: "The Gleam project",
      kind: "book",
      note: "Interactive language reference."
    },
    {
      title: "Designing for Scalability with Erlang/OTP",
      author: "Francesco Cesarini and Steve Vinoski",
      kind: "book",
      note: "Companion reading for the Erlang target and OTP architecture."
    }
  ],
  resources: [
    {
      title: "Gleam documentation",
      kind: "docs",
      url: "https://gleam.run/documentation/",
      free: true
    },
    {
      title: "Interactive Gleam tour",
      kind: "course",
      url: "https://gleam.run/book/",
      free: true
    },
    {
      title: "Exercism Gleam track",
      kind: "practice",
      url: "https://exercism.org/tracks/gleam",
      free: true
    }
  ]
};
