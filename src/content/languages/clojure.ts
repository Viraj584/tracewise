import type { Language } from '../schema';

export const language: Language = {
  id: "clojure",
  name: "Clojure",
  family: "jvm",
  year: 2007,
  creators: "Rich Hickey",
  paradigms: ["functional", "data-oriented"],
  typing: "dynamic, strong",
  usedFor: ["data processing", "JVM services"],
  tagline: "Represent a changing system as a sequence of immutable values.",
  hello: {
    lang: "clojure",
    code: "(println \"Hello!\")"
  },
  visual: "functional-pipeline",
  stages: [
    {
      level: "foundation",
      title: "Read forms at the REPL",
      goal: "Evaluate nested forms and inspect persistent values.",
      lessons: [
        {
          id: "evaluate-a-list",
          title: "Evaluate a list",
          summary: "The first position names the operation. Evaluate the inner form to predict the outer result.",
          topics: ["reader", "evaluation"],
          snippet: {
            lang: "clojure",
            code: "(+ 2 (* 3 4))"
          }
        },
        {
          id: "look-up-a-keyword",
          title: "Look up a keyword",
          summary: "Keywords can retrieve entries from maps. A default handles an absent key.",
          topics: ["keywords", "maps"],
          snippet: {
            lang: "clojure",
            code: "(:count {:count 7} 0)"
          }
        },
        {
          id: "build-a-vector",
          title: "Build a vector",
          summary: "Vectors support indexed lookup. Conjoining a value produces another vector while preserving the original.",
          topics: ["conj", "nth"],
          snippet: {
            lang: "clojure",
            code: "(conj [:north :east] :west)"
          }
        },
        {
          id: "bind-with-let",
          title: "Bind with let",
          summary: "A binding vector introduces local names in order. Later expressions can refer to earlier bindings.",
          topics: ["let", "scope"],
          snippet: {
            lang: "clojure",
            code: "(let [n 4 rate 3] (* n rate))"
          }
        }
      ],
      checkpoint: "Price a basket represented by a vector of maps."
    },
    {
      level: "core",
      title: "Collections as interfaces",
      goal: "Build transformations over sequences of ordinary data.",
      lessons: [
        {
          id: "destructure-a-record",
          title: "Destructure a record",
          summary: "Map destructuring names just the fields a function consumes. Extra keys can pass through a pipeline unchanged.",
          topics: [":keys", "function parameters"],
          snippet: {
            lang: "clojure",
            code: "(defn total [{:keys [qty price]}] (* qty price))"
          }
        },
        {
          id: "thread-sequence-calls",
          title: "Thread sequence calls",
          summary: "The thread-last macro places each result last in the next form. It fits sequence functions whose collection argument comes last.",
          topics: ["thread-last", "map", "filter"],
          snippet: {
            lang: "clojure",
            code: "(->> (range 6) (filter odd?) (map inc) vec)"
          }
        },
        {
          id: "update-nested-values",
          title: "Update nested values",
          summary: "A path describes how to reach an inner value. update-in rebuilds the enclosing maps around the new value.",
          topics: ["assoc-in", "update-in"],
          snippet: {
            lang: "clojure",
            code: "(update-in {:a {:n 2}} [:a :n] inc)"
          }
        },
        {
          id: "reduce-into-an-index",
          title: "Reduce into an index",
          summary: "The accumulator shape determines the resulting collection. Give reduce an initial value so an empty input is defined.",
          topics: ["reduce", "frequencies"],
          snippet: {
            lang: "clojure",
            code: "(reduce + 0 [2 4 8])"
          }
        }
      ],
      checkpoint: "Group readings by device and total each group."
    },
    {
      level: "advanced",
      title: "Coordinate state",
      goal: "Choose a state primitive according to the consistency a change requires.",
      lessons: [
        {
          id: "update-an-atom",
          title: "Update an atom",
          summary: "swap! retries its function if another update wins. Keep that function free of externally visible effects.",
          topics: ["atoms", "compare-and-set"],
          snippet: {
            lang: "clojure",
            code: "(let [counter (atom 0)] (swap! counter inc))"
          }
        },
        {
          id: "coordinate-refs",
          title: "Coordinate refs",
          summary: "A dosync transaction groups ref updates. A retry recomputes the proposed changes against a consistent view.",
          topics: ["STM", "alter", "retries"]
        },
        {
          id: "control-realization",
          title: "Control realization",
          summary: "Lazy sequences produce values on demand. Realize file-backed results inside the scope that owns the reader.",
          topics: ["with-open", "doall", "lazy-seq"]
        },
        {
          id: "compose-transducers",
          title: "Compose transducers",
          summary: "A transducer describes work independently of a collection. Compose map and filter before choosing the reducing destination.",
          topics: ["transduce", "into"],
          snippet: {
            lang: "clojure",
            code: "(into [] (comp (filter odd?) (map inc)) (range 6))"
          }
        }
      ],
      checkpoint: "Transfer credits between two refs and assert the conserved total."
    },
    {
      level: "expert",
      title: "Clojure on the JVM",
      goal: "Ship a data-oriented service and locate its allocation costs.",
      lessons: [
        {
          id: "inspect-macro-expansion",
          title: "Inspect macro expansion",
          summary: "A macro receives forms and returns a form for the compiler. Expand a threading expression to locate the actual calls.",
          topics: ["macroexpand-1", "syntax quote"],
          snippet: {
            lang: "clojure",
            code: "(macroexpand-1 '(-> 3 inc inc))"
          }
        },
        {
          id: "find-reflection",
          title: "Find reflection",
          summary: "Java interop may resolve a method at runtime when the receiver type is unknown. Enable reflection warnings before adding a targeted type hint.",
          topics: ["type hints", "reflection", "JVM"]
        },
        {
          id: "manage-namespace-boundaries",
          title: "Manage namespace boundaries",
          summary: "Keep EDN configuration at the edge and dependencies explicit. Use tools.deps aliases for test and runtime classpaths.",
          topics: ["namespaces", "deps.edn", "aliases"]
        },
        {
          id: "profile-collection-churn",
          title: "Profile collection churn",
          summary: "Persistent collections share structure across versions. Measure transient construction inside a single-owner reduction for comparison.",
          topics: ["transients", "allocation profiling", "structural sharing"]
        }
      ],
      checkpoint: "Package a service with a bounded ingest path and profile a replay fixture."
    }
  ],
  projects: [
    {
      id: "edn-color-sampler",
      title: "EDN color sampler",
      level: "foundation",
      pitch: "Read a palette as Clojure data.",
      skills: ["EDN", "maps"],
      milestones: ["Parse a vector", "Look up a color by keyword"]
    },
    {
      id: "transit-stop-index",
      title: "Transit-stop index",
      level: "foundation",
      pitch: "Find all routes serving a stop.",
      skills: ["sets", "reduce"],
      milestones: ["Model route maps", "Invert the mapping"]
    },
    {
      id: "invoice-reconciler",
      title: "Invoice reconciler",
      level: "core",
      pitch: "Match invoice and shipment records.",
      skills: ["group-by", "destructuring"],
      milestones: ["Group by order", "Report quantity differences"]
    },
    {
      id: "log-transducer-kit",
      title: "Log transducer kit",
      level: "core",
      pitch: "Compose reusable log filters.",
      skills: ["transducers", "into"],
      milestones: ["Parse sample lines", "Apply one pipeline to two destinations"]
    },
    {
      id: "credit-exchange-simulator",
      title: "Credit exchange simulator",
      level: "advanced",
      pitch: "Move tokens between accounts concurrently.",
      skills: ["STM", "refs"],
      milestones: ["Define conservation checks", "Test opposing transfers"]
    },
    {
      id: "rule-dispatch-notebook",
      title: "Rule dispatch notebook",
      level: "advanced",
      pitch: "Select transforms by message and format.",
      skills: ["multimethods", "hierarchies"],
      milestones: ["Define a multimethod", "Extend dispatch with a new format"]
    },
    {
      id: "temporal-catalog",
      title: "Temporal catalog",
      level: "expert",
      pitch: "Query a catalog at a chosen event revision.",
      skills: ["persistent values", "EDN", "profiling"],
      milestones: ["Design EDN events", "Implement replay and snapshots", "Profile retained versions"]
    },
    {
      id: "batch-telemetry-service",
      title: "Batch telemetry service",
      level: "expert",
      pitch: "Aggregate a bounded stream of recorded sensor data.",
      skills: ["transducers", "interop", "tools.deps"],
      milestones: ["Specify an ingest contract", "Build a transducing reducer", "Package and benchmark a JVM release"]
    }
  ],
  books: [
    {
      title: "The Joy of Clojure",
      author: "Michael Fogus and Chris Houser",
      kind: "book"
    },
    {
      title: "Programming Clojure",
      author: "Alex Miller, Stuart Halloway and Aaron Bedra",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Clojure reference",
      kind: "docs",
      url: "https://clojure.org/reference/reader",
      free: true
    },
    {
      title: "Exercism Clojure track",
      kind: "practice",
      url: "https://exercism.org/tracks/clojure",
      free: true
    }
  ]
};
