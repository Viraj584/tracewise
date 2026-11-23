import type { Language } from '../schema';

export const language: Language = {
  id: "racket",
  name: "Racket",
  family: "functional",
  year: 1995,
  creators: "PLT research group led by Matthias Felleisen",
  paradigms: ["functional", "language-oriented"],
  typing: "dynamic, with a Typed Racket dialect",
  usedFor: ["teaching", "domain-specific languages"],
  tagline: "Build a language whose syntax and error messages fit a particular problem.",
  hello: {
    lang: "racket",
    code: "#lang racket\n(displayln \"Hello!\")"
  },
  visual: "compile-pipeline",
  stages: [
    {
      level: "foundation",
      title: "Programs and interactions",
      goal: "Run a module and inspect its expressions in DrRacket.",
      lessons: [
        {
          id: "choose-a-language",
          title: "Choose a language",
          summary: "The #lang line selects the reader and module language. Run the file before evaluating its definitions interactively.",
          topics: ["#lang", "modules"],
          snippet: {
            lang: "racket",
            code: "#lang racket\n(define base-fare 3)\n(displayln base-fare)"
          }
        },
        {
          id: "nest-calls",
          title: "Nest calls",
          summary: "Parentheses delimit a call including its operator. Evaluate inner expressions to see how the final result is assembled.",
          topics: ["application", "exact numbers"],
          snippet: {
            lang: "racket",
            code: "(/ (+ 2 3) 4)"
          }
        },
        {
          id: "decide-with-cond",
          title: "Decide with cond",
          summary: "Clauses are tried in order until a test succeeds. An else clause supplies the remaining case.",
          topics: ["cond", "predicates"],
          snippet: {
            lang: "racket",
            code: "(define (fare age) (cond [(< age 5) 0] [else 3]))"
          }
        },
        {
          id: "name-a-record",
          title: "Name a record",
          summary: "A struct declaration creates a constructor and accessors. Transparency makes the contents visible when inspecting a value.",
          topics: ["struct", "accessors"],
          snippet: {
            lang: "racket",
            code: "(struct stop (name zone) #:transparent)\n(stop-zone (stop \"West\" 2))"
          }
        }
      ],
      checkpoint: "Define a fare rule and check its boundary values in the interactions window."
    },
    {
      level: "core",
      title: "Recursive data designs",
      goal: "Derive a traversal from a data definition.",
      lessons: [
        {
          id: "recur-over-a-list",
          title: "Recur over a list",
          summary: "Empty and nonempty lists require different answers. The recursive call consumes the rest of the list.",
          topics: ["null?", "rest"],
          snippet: {
            lang: "racket",
            code: "(define (size xs)\n  (if (null? xs) 0 (add1 (size (cdr xs)))))"
          }
        },
        {
          id: "match-tree-shapes",
          title: "Match tree shapes",
          summary: "A match clause can unpack a list in one pattern. Use recursive patterns for nested documents.",
          topics: ["match", "list patterns"],
          snippet: {
            lang: "racket",
            code: "(match '(stop 3) [(list 'stop zone) zone] [_ #f])"
          }
        },
        {
          id: "iterate-with-for-list",
          title: "Iterate with for/list",
          summary: "Sequence clauses describe where elements come from. A filter clause excludes elements before constructing the result.",
          topics: ["in-range", "#:when"],
          snippet: {
            lang: "racket",
            code: "(for/list ([n (in-range 8)] #:when (odd? n)) (* n n))"
          }
        },
        {
          id: "test-a-module-locally",
          title: "Test a module locally",
          summary: "A test submodule can see enclosing definitions. raco test runs its checks without making them part of normal execution.",
          topics: ["module+", "rackunit"],
          snippet: {
            lang: "racket",
            code: "(module+ test\n  (require rackunit)\n  (check-equal? (length '(a b)) 2))"
          }
        }
      ],
      checkpoint: "Write RackUnit cases for a route containing zero, one and several stops."
    },
    {
      level: "advanced",
      title: "Module contracts and control",
      goal: "Specify a boundary that explains misuse to its caller.",
      lessons: [
        {
          id: "attach-a-contract",
          title: "Attach a contract",
          summary: "A function contract describes accepted arguments and results. Boundary checks assign responsibility when an agreement fails.",
          topics: ["contract-out", "blame"]
        },
        {
          id: "suspend-a-traversal",
          title: "Suspend a traversal",
          summary: "A generator yields a value and saves its continuation. Resume it to avoid building an entire traversal in memory.",
          topics: ["racket", "generator", "yield"]
        },
        {
          id: "choose-lexical-scope",
          title: "Choose lexical scope",
          summary: "A closure retains access to the bindings around its definition. Use that property to encapsulate a configurable transformation.",
          topics: ["lambda", "closures"],
          snippet: {
            lang: "racket",
            code: "(define (offset n) (lambda (x) (+ n x)))"
          }
        },
        {
          id: "separate-module-phases",
          title: "Separate module phases",
          summary: "Transformer code runs while client syntax expands. Require compile-time helpers at the phase where they execute.",
          topics: ["for-syntax", "phase levels"]
        }
      ],
      checkpoint: "Publish a checked route-transform module and demonstrate a contract violation."
    },
    {
      level: "expert",
      title: "Build a small language",
      goal: "Ship a Racket language with useful source-level diagnostics.",
      lessons: [
        {
          id: "preserve-lexical-context",
          title: "Preserve lexical context",
          summary: "Syntax objects carry scope and source location. Inspect syntax before converting any part into ordinary data.",
          topics: ["syntax objects", "hygiene"]
        },
        {
          id: "validate-with-syntax-parse",
          title: "Validate with syntax-parse",
          summary: "Syntax classes express grammatical expectations at expansion time. Reject a malformed form near the offending token.",
          topics: ["syntax-parse", "syntax classes"]
        },
        {
          id: "connect-reader-and-expander",
          title: "Connect reader and expander",
          summary: "A reader turns characters into syntax and a module language interprets that syntax. Test each layer with the same example document.",
          topics: ["syntax", "module-reader", "#%module-begin"]
        },
        {
          id: "measure-expansion-and-execution",
          title: "Measure expansion and execution",
          summary: "Large expansions can cost time before a program starts. Profile compilation separately from repeated runtime evaluation.",
          topics: ["raco make", "errortrace", "profiling"]
        }
      ],
      checkpoint: "Package a score notation whose invalid measures report source positions."
    }
  ],
  projects: [
    {
      id: "exact-ratio-chart",
      title: "Exact ratio chart",
      level: "foundation",
      pitch: "Print scaled ingredient ratios without rounding.",
      skills: ["rationals", "formatting"],
      milestones: ["Read rational quantities", "Normalize serving sizes"]
    },
    {
      id: "family-tree-depth",
      title: "Family tree depth",
      level: "foundation",
      pitch: "Measure nesting in a small family tree.",
      skills: ["structs", "recursion"],
      milestones: ["Define leaf and branch records", "Test an unbalanced tree"]
    },
    {
      id: "path-drawing-interpreter",
      title: "Path drawing interpreter",
      level: "core",
      pitch: "Turn lists of turtle commands into segments.",
      skills: ["match", "lists"],
      milestones: ["Model headings", "Check the final coordinates"]
    },
    {
      id: "text-adventure-map",
      title: "Text adventure map",
      level: "core",
      pitch: "Represent rooms and exits as immutable data.",
      skills: ["hash tables", "sets"],
      milestones: ["Implement a move", "Detect an unreachable room"]
    },
    {
      id: "lazy-music-sequencer",
      title: "Lazy music sequencer",
      level: "advanced",
      pitch: "Yield beats from nested rhythmic patterns.",
      skills: ["generators", "sequences"],
      milestones: ["Expand repeats", "Take a bounded preview"]
    },
    {
      id: "contracted-plugin-host",
      title: "Contracted plugin host",
      level: "advanced",
      pitch: "Load transforms that must preserve a document shape.",
      skills: ["contracts", "modules"],
      milestones: ["Define the plugin contract", "Display blame for an invalid result"]
    },
    {
      id: "teaching-language-for-circuits",
      title: "Teaching language for circuits",
      level: "expert",
      pitch: "Compile a circuit notation into a simulation.",
      skills: ["macros", "readers", "raco"],
      milestones: ["Design syntax classes", "Reject duplicate pins at expansion time", "Package examples with source-level errors"]
    },
    {
      id: "pattern-workbook-engine",
      title: "Pattern workbook engine",
      level: "expert",
      pitch: "Support executable chapters containing checked rewrite examples.",
      skills: ["syntax objects", "RackUnit", "packages"],
      milestones: ["Build a module expander", "Track source spans", "Publish a tested collection with measured expansion time"]
    }
  ],
  books: [
    {
      title: "The Racket Guide",
      author: "Matthew Flatt and PLT",
      kind: "book"
    },
    {
      title: "How to Design Programs",
      author: "Matthias Felleisen, Robert Bruce Findler, Matthew Flatt and Shriram Krishnamurthi",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Racket documentation",
      kind: "docs",
      url: "https://docs.racket-lang.org/",
      free: true
    },
    {
      title: "Exercism Racket track",
      kind: "practice",
      url: "https://exercism.org/tracks/racket",
      free: true
    }
  ]
};
