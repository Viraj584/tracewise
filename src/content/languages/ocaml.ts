import type { Language } from '../schema';

export const language: Language = {
  id: "ocaml",
  name: "OCaml",
  family: "functional",
  year: 1996,
  creators: "Xavier Leroy and colleagues at Inria",
  paradigms: ["functional", "imperative", "modular"],
  typing: "static, inferred",
  usedFor: ["compilers", "static analysis"],
  tagline: "Encode the shape of a problem in types and let the compiler check every case.",
  hello: {
    lang: "ocaml",
    code: "print_endline \"Hello!\""
  },
  visual: "type-checker",
  stages: [
    {
      level: "foundation",
      title: "Expressions in utop",
      goal: "Evaluate typed expressions and read their inferred types.",
      lessons: [
        {
          id: "bind-an-expression",
          title: "Bind an expression",
          summary: "A let binding names a value. Shadowing introduces a fresh binding in the inner scope.",
          topics: ["let", "in"],
          snippet: {
            lang: "ocaml",
            code: "let n = 3 in n * n"
          }
        },
        {
          id: "distinguish-numeric-operators",
          title: "Distinguish numeric operators",
          summary: "Integers and floats have distinct arithmetic operators. Convert explicitly when an integer count enters a floating-point formula.",
          topics: ["float_of_int", "float division"],
          snippet: {
            lang: "ocaml",
            code: "float_of_int 7 /. 2.0"
          }
        },
        {
          id: "define-a-curried-function",
          title: "Define a curried function",
          summary: "Each argument binds in turn. Supplying just the first returns a new function waiting for the second.",
          topics: ["currying", "partial application"],
          snippet: {
            lang: "ocaml",
            code: "let scale factor x = factor * x\nlet double = scale 2"
          }
        },
        {
          id: "unpack-a-tuple",
          title: "Unpack a tuple",
          summary: "A tuple can hold fields of different types. Destructuring gives each component a local name.",
          topics: ["tuples", "patterns"],
          snippet: {
            lang: "ocaml",
            code: "let zone (_, z) = z"
          }
        }
      ],
      checkpoint: "Compute a price from a pair and explain its inferred function type."
    },
    {
      level: "core",
      title: "Types that guide traversal",
      goal: "Define and consume a recursive variant.",
      lessons: [
        {
          id: "model-a-choice",
          title: "Model a choice",
          summary: "A variant names each alternative and its payload. An exhaustive match forces a decision for every constructor.",
          topics: ["variants", "match"],
          snippet: {
            lang: "ocaml",
            code: "type fare = Free | Paid of int\nlet cents = function Free -> 0 | Paid n -> n"
          }
        },
        {
          id: "traverse-a-list",
          title: "Traverse a list",
          summary: "The empty constructor ends a traversal. A cons pattern exposes one element and a smaller subproblem.",
          topics: ["recursion", "list constructors"],
          snippet: {
            lang: "ocaml",
            code: "let rec sum = function [] -> 0 | x :: xs -> x + sum xs"
          }
        },
        {
          id: "preserve-missing-values",
          title: "Preserve missing values",
          summary: "Use an option when a lookup may fail. Matching None and Some makes the missing case visible to the caller.",
          topics: ["option", "List.find_opt"],
          snippet: {
            lang: "ocaml",
            code: "List.find_opt (fun x -> x > 4) [1; 5; 3]"
          }
        },
        {
          id: "transform-a-record",
          title: "Transform a record",
          summary: "Record update copies the existing fields except for named changes. Older versions stay available to callers.",
          topics: ["records", "functional update"],
          snippet: {
            lang: "ocaml",
            code: "type meter = { count : int }\nlet advance m = { count = m.count + 1 }"
          }
        }
      ],
      checkpoint: "Evaluate an arithmetic tree and test nested sums."
    },
    {
      level: "advanced",
      title: "Module boundaries",
      goal: "Hide a representation while preserving operations and their types.",
      lessons: [
        {
          id: "write-an-interface",
          title: "Write an interface",
          summary: "An mli file exposes selected definitions. An abstract type prevents clients from constructing invalid representations.",
          topics: ["signatures", "abstract types"]
        },
        {
          id: "parameterize-a-module",
          title: "Parameterize a module",
          summary: "A functor builds a module from another module. Map.Make uses a comparison operation to organize keys.",
          topics: ["functors", "Map.Make"],
          snippet: {
            lang: "ocaml",
            code: "module Names = Map.Make (String)\nlet labels = Names.singleton \"west\" 7"
          }
        },
        {
          id: "control-mutation",
          title: "Control mutation",
          summary: "A reference gives a stable identity to a changing value. Keep the update inside a small function to expose a simpler interface.",
          topics: ["ref", "assignment"],
          snippet: {
            lang: "ocaml",
            code: "let next = let n = ref 0 in fun () -> incr n; !n"
          }
        },
        {
          id: "index-an-expression-by-type",
          title: "Index an expression by type",
          summary: "A GADT can tie a constructor to its result type. Pattern matching refines the result type within the matching branch.",
          topics: ["GADTs", "locally abstract types"]
        }
      ],
      checkpoint: "Implement interchangeable list-backed and map-backed indexes under one signature."
    },
    {
      level: "expert",
      title: "Native OCaml systems",
      goal: "Package and measure a multicore native application.",
      lessons: [
        {
          id: "inspect-the-runtime-representation",
          title: "Inspect the runtime representation",
          summary: "Immediate integers and heap blocks incur different allocation costs. Inspect allocation counters around a list-building loop.",
          topics: ["minor heap", "boxed values", "Gc"]
        },
        {
          id: "design-domain-ownership",
          title: "Design domain ownership",
          summary: "Domains execute in parallel and can share mutable memory. Partition state or coordinate writes explicitly with synchronization.",
          topics: ["Domain", "Atomic", "Mutex"]
        },
        {
          id: "manage-effect-handlers",
          title: "Manage effect handlers",
          summary: "An effect handler decides how to resume a suspended computation. Track the lifetime of each continuation when implementing a scheduler.",
          topics: ["OCaml 5", "effects", "continuations"]
        },
        {
          id: "reproduce-a-build",
          title: "Reproduce a build",
          summary: "Dune describes compilation targets and test aliases. Record compiler and package constraints through opam for a clean build.",
          topics: ["Dune", "opam", "native compilation"]
        }
      ],
      checkpoint: "Build a Dune executable and compare sequential and parallel processing on one fixture."
    }
  ],
  projects: [
    {
      id: "fare-ribbon",
      title: "Fare ribbon",
      level: "foundation",
      pitch: "Print a route fare from a typed ticket.",
      skills: ["variants", "match"],
      milestones: ["Define a fare variant", "Check every constructor"]
    },
    {
      id: "list-zipper-walk",
      title: "List zipper walk",
      level: "foundation",
      pitch: "Navigate a sequence with a movable focus.",
      skills: ["lists", "options"],
      milestones: ["Represent two lists", "Test movements at endpoints"]
    },
    {
      id: "expression-pretty-printer",
      title: "Expression pretty printer",
      level: "core",
      pitch: "Render a tree with correct parentheses.",
      skills: ["variants", "recursion"],
      milestones: ["Implement precedence", "Check deeply nested expressions"]
    },
    {
      id: "dictionary-functor",
      title: "Dictionary functor",
      level: "core",
      pitch: "Parameterize a word index by its ordering.",
      skills: ["modules", "functors"],
      milestones: ["Define a signature", "Instantiate two orders"]
    },
    {
      id: "typed-query-evaluator",
      title: "Typed query evaluator",
      level: "advanced",
      pitch: "Prevent invalid query result combinations at construction.",
      skills: ["GADTs", "types"],
      milestones: ["Define indexed expressions", "Implement an evaluator"]
    },
    {
      id: "incremental-dependency-walker",
      title: "Incremental dependency walker",
      level: "advanced",
      pitch: "Recompute targets affected by a changed input.",
      skills: ["maps", "sets"],
      milestones: ["Build a reverse index", "Detect dependency cycles"]
    },
    {
      id: "mini-ml-compiler",
      title: "Mini ML compiler",
      level: "expert",
      pitch: "Compile lexical bindings and closures to a stack machine.",
      skills: ["Menhir", "closures", "bytecode"],
      milestones: ["Parse a source grammar", "Implement closure capture", "Publish disassembly and semantic regression fixtures"]
    },
    {
      id: "parallel-corpus-index",
      title: "Parallel corpus index",
      level: "expert",
      pitch: "Build a searchable index from partitioned documents.",
      skills: ["domains", "Dune", "GC"],
      milestones: ["Assign domain-local accumulators", "Merge deterministic postings", "Profile allocation and scaling in a native release"]
    }
  ],
  books: [
    {
      title: "Real World OCaml",
      author: "Yaron Minsky and Anil Madhavapeddy",
      kind: "book"
    },
    {
      title: "OCaml from the Very Beginning",
      author: "John Whitington",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "OCaml documentation",
      kind: "docs",
      url: "https://ocaml.org/docs",
      free: true
    },
    {
      title: "Exercism OCaml track",
      kind: "practice",
      url: "https://exercism.org/tracks/ocaml",
      free: true
    }
  ]
};
