import type { Language } from '../schema';

export const language: Language = {
  id: "crystal",
  name: "Crystal",
  family: "systems",
  year: 2014,
  creators: "Ary Borenszweig, Juan Wajnerman and Brian Cardiff",
  paradigms: ["object-oriented", "concurrent"],
  typing: "static, inferred",
  usedFor: ["native services", "command-line tools"],
  tagline: "Write compact object-oriented code whose possible types are checked before native compilation.",
  hello: {
    lang: "crystal",
    code: "puts \"Hello!\""
  },
  visual: "type-checker",
  stages: [
    {
      level: "foundation",
      title: "Typed expressions",
      goal: "Compile a Crystal program and identify inferred value types.",
      lessons: [
        {
          id: "print-an-interpolated-value",
          title: "Print an interpolated value",
          summary: "String interpolation calls the value's string representation. Use puts to terminate the line.",
          topics: ["String", "interpolation"],
          snippet: {
            lang: "crystal",
            code: "n = 3\nputs \"Station #{n}\""
          }
        },
        {
          id: "distinguish-integer-widths",
          title: "Distinguish integer widths",
          summary: "A literal suffix fixes its numeric type. Check overflow assumptions before converting to a narrower representation.",
          topics: ["Int32", "Int64", "literal suffixes"],
          snippet: {
            lang: "crystal",
            code: "count = 12_i64\nputs typeof(count)"
          }
        },
        {
          id: "represent-absence",
          title: "Represent absence",
          summary: "A method ending in a question mark may offer a nonraising lookup or conversion. Examine the union type of the result to see whether Nil is possible.",
          topics: ["Nil", "unions", "to_i?"],
          snippet: {
            lang: "crystal",
            code: "n = \"12\".to_i?\nputs n if n"
          }
        },
        {
          id: "transform-an-array",
          title: "Transform an array",
          summary: "A block passed to map transforms each element. Crystal infers the output element type from the block's expression.",
          topics: ["Array", "blocks"],
          snippet: {
            lang: "crystal",
            code: "puts [2, 3, 4].map { |n| n * n }"
          }
        }
      ],
      checkpoint: "Read a station number and handle missing or malformed input."
    },
    {
      level: "core",
      title: "Design types and APIs",
      goal: "Model valid states so method calls type-check on every reachable branch.",
      lessons: [
        {
          id: "narrow-a-union",
          title: "Narrow a union",
          summary: "A type check narrows the possible types inside a branch. Local bindings make narrowing stable across method calls.",
          topics: ["is_a?", "union types"],
          snippet: {
            lang: "crystal",
            code: "def size_of(x : Int32 | String)\n  x.is_a?(String) ? x.size : x\nend"
          }
        },
        {
          id: "initialize-an-instance",
          title: "Initialize an instance",
          summary: "Constructor parameters can declare instance variables directly. A getter exposes read access with an inferred or explicit result type.",
          topics: ["initialize", "getter"],
          snippet: {
            lang: "crystal",
            code: "class Stop\n  getter name : String\n  def initialize(@name : String)\n  end\nend"
          }
        },
        {
          id: "choose-struct-or-class",
          title: "Choose struct or class",
          summary: "A struct uses value semantics while a class has reference identity. Consider mutation and copying before choosing the representation of a small record.",
          topics: ["struct", "class", "value semantics"]
        },
        {
          id: "specialize-a-collection",
          title: "Specialize a collection",
          summary: "A type argument fixes the element or key type. Empty collection literals need enough context for the compiler to infer that type.",
          topics: ["generics", "Hash"],
          snippet: {
            lang: "crystal",
            code: "counts = Hash(String, Int32).new(0)\ncounts[\"west\"] += 1"
          }
        }
      ],
      checkpoint: "Parse a mixture of valid and invalid readings into a typed collection."
    },
    {
      level: "advanced",
      title: "Fibers and boundaries",
      goal: "Build a streaming service with explicit handoff between fibers.",
      lessons: [
        {
          id: "send-on-a-channel",
          title: "Send on a channel",
          summary: "A fiber can suspend while waiting for a receiver. An unbuffered channel pairs a send with a receive.",
          topics: ["spawn", "Channel"],
          snippet: {
            lang: "crystal",
            code: "ch = Channel(Int32).new\nspawn { ch.send(7) }\nputs ch.receive"
          }
        },
        {
          id: "model-stream-completion",
          title: "Model stream completion",
          summary: "Closing a channel signals that no more items will arrive. Decide how workers distinguish closure, cancellation and processing failure.",
          topics: ["close", "receive?", "fiber lifecycle"]
        },
        {
          id: "decode-json-to-types",
          title: "Decode JSON to types",
          summary: "JSON::Serializable expands mappings for declared fields. Define how missing and nullable fields should affect the domain model.",
          topics: ["JSON::Serializable", "annotations"]
        },
        {
          id: "call-a-c-library",
          title: "Call a C library",
          summary: "A lib block declares foreign symbols and their machine-level types. Match the ownership and lifetime rules of the library's pointers.",
          topics: ["lib", "fun", "Pointer"]
        }
      ],
      checkpoint: "Send parsed records through a bounded channel and shut the consumer down cleanly."
    },
    {
      level: "expert",
      title: "Deliver a native service",
      goal: "Package a measured service with type-safe boundaries and bounded concurrency.",
      lessons: [
        {
          id: "inspect-generated-code",
          title: "Inspect generated code",
          summary: "Macros transform syntax during compilation. Use crystal tool expand to inspect a generated method when an error points into an expansion.",
          topics: ["macros", "AST", "crystal tool expand"]
        },
        {
          id: "measure-gc-pressure",
          title: "Measure GC pressure",
          summary: "Short-lived string and collection allocations can dominate a hot path. Compare an IO-based serializer against one that repeatedly concatenates strings.",
          topics: ["GC", "IO", "LLVM"]
        },
        {
          id: "specify-behavior",
          title: "Specify behavior",
          summary: "Crystal's spec library expresses executable expectations. Include empty and end-of-stream cases in tests of fiber protocols.",
          topics: ["spec", "expectations"],
          snippet: {
            lang: "crystal",
            code: "require \"spec\"\ndescribe \"conversion\" do\n  it \"rejects text\" do\n    \"west\".to_i?.should be_nil\n  end\nend"
          }
        },
        {
          id: "version-a-shard",
          title: "Version a shard",
          summary: "A shard manifest records dependencies and build targets. Test a clean release build with its platform library requirements documented.",
          topics: ["Shards", "shard.yml", "release builds"]
        }
      ],
      checkpoint: "Compile a release and measure peak memory while a consumer deliberately slows down."
    }
  ],
  projects: [
    {
      id: "typed-station-tags",
      title: "Typed station tags",
      level: "foundation",
      pitch: "Format station identifiers from optional numbers.",
      skills: ["Nil", "String"],
      milestones: ["Attempt conversion", "Label rejected identifiers"]
    },
    {
      id: "color-frequency-sheet",
      title: "Color frequency sheet",
      level: "foundation",
      pitch: "Count named colors from a fixture.",
      skills: ["Hash", "Enumerable"],
      milestones: ["Initialize a typed hash", "Sort its entries"]
    },
    {
      id: "json-route-reader",
      title: "JSON route reader",
      level: "core",
      pitch: "Decode route metadata into typed objects.",
      skills: ["JSON::Serializable", "unions"],
      milestones: ["Specify nullable fields", "Check malformed records"]
    },
    {
      id: "fiber-baton",
      title: "Fiber baton",
      level: "core",
      pitch: "Pass a value through a chain of fibers.",
      skills: ["spawn", "Channel"],
      milestones: ["Create channels", "Check completion ordering"]
    },
    {
      id: "stream-checksum-index",
      title: "Stream checksum index",
      level: "advanced",
      pitch: "Read local files without retaining their full contents.",
      skills: ["IO", "slices"],
      milestones: ["Process fixed buffers", "Report file errors"]
    },
    {
      id: "c-image-reader-shard",
      title: "C image reader shard",
      level: "advanced",
      pitch: "Wrap a native metadata reader.",
      skills: ["lib", "Pointer"],
      milestones: ["Bind the required symbols", "Test pointer cleanup"]
    },
    {
      id: "bounded-feed-processor",
      title: "Bounded feed processor",
      level: "expert",
      pitch: "Ingest recorded updates through independently scheduled processing stages.",
      skills: ["fibers", "channels", "Shards"],
      milestones: ["Model completion", "Bound channel capacity", "Publish overload and shutdown measurements"]
    },
    {
      id: "native-archive-explorer",
      title: "Native archive explorer",
      level: "expert",
      pitch: "Query a typed index of a large archive through a local interface.",
      skills: ["IO", "LLVM", "spec"],
      milestones: ["Create a streaming indexer", "Expose a query protocol", "Profile release allocation and package the tool"]
    }
  ],
  books: [
    {
      title: "Crystal Programming",
      author: "George Dietrich and Guilherme Bernal",
      kind: "book"
    },
    {
      title: "Programming Crystal",
      author: "Ivo Balbaert and Simon St. Laurent",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Crystal language reference",
      kind: "docs",
      url: "https://crystal-lang.org/reference/",
      free: true
    },
    {
      title: "Exercism Crystal track",
      kind: "practice",
      url: "https://exercism.org/tracks/crystal",
      free: true
    }
  ]
};
