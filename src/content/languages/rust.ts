import type { Language } from '../schema';

export const language: Language = {
  id: "rust",
  name: "Rust",
  family: "systems",
  year: 2010,
  creators: "Graydon Hoare and the Rust project",
  paradigms: [
    "systems",
    "functional",
    "generic"
  ],
  typing: "static, strong, inferred",
  usedFor: [
    "systems tools",
    "network services",
    "embedded software"
  ],
  tagline: "Use ownership to make resource lifetimes part of a program’s checked design.",
  hello: {
    lang: "rust",
    code: "fn main() { println!(\"Hello\"); }"
  },
  visual: "ownership-borrow",
  stages: [
    {
      level: "foundation",
      title: "A crate from scratch",
      goal: "Run a Cargo project and describe the values it computes.",
      lessons: [
        {
          id: "run-a-binary-crate",
          title: "Run a binary crate",
          summary: "Cargo builds a binary from src/main.rs. Change a printed value and rerun the executable.",
          topics: [
            "Cargo",
            "main"
          ],
          snippet: {
            lang: "rust",
            code: "fn main() { println!(\"{}\", 6 * 7); }"
          }
        },
        {
          id: "rebind-a-name",
          title: "Rebind a name",
          summary: "A binding is immutable by default. Shadowing can give a transformed value a new type under the same name.",
          topics: [
            "let",
            "shadowing"
          ],
          snippet: {
            lang: "rust",
            code: "let count = \"12\";\nlet count = count.parse::<u32>().unwrap();"
          }
        },
        {
          id: "return-an-expression",
          title: "Return an expression",
          summary: "The last expression supplies a block's value. A trailing semicolon turns it into a statement.",
          topics: [
            "fn",
            "block expressions"
          ],
          snippet: {
            lang: "rust",
            code: "fn span(start: u32, end: u32) -> u32 { end.saturating_sub(start) }"
          }
        },
        {
          id: "iterate-a-range",
          title: "Iterate a range",
          summary: "An exclusive range stops before its end. Try an empty range and count the iterations.",
          topics: [
            "Range",
            "for"
          ]
        }
      ],
      checkpoint: "Build a crate that converts sample counts to durations and test zero samples."
    },
    {
      level: "core",
      title: "Ownership in practice",
      goal: "Describe when a value moves and when a borrow ends.",
      lessons: [
        {
          id: "move-an-allocation",
          title: "Move an allocation",
          summary: "Passing a String by value transfers its owner. The receiving scope releases its storage when the value drops.",
          topics: [
            "String",
            "drop"
          ],
          snippet: {
            lang: "rust",
            code: "fn consume(line: String) -> usize { line.len() }"
          }
        },
        {
          id: "borrow-a-slice",
          title: "Borrow a slice",
          summary: "A string slice gives read access to existing UTF-8 data. Its boundaries must fall on character boundaries.",
          topics: [
            "str",
            "shared borrow"
          ],
          snippet: {
            lang: "rust",
            code: "fn first_word(s: &str) -> Option<&str> { s.split_whitespace().next() }"
          }
        },
        {
          id: "match-alternatives",
          title: "Match alternatives",
          summary: "An enum represents a finite choice of shapes. An exhaustive match forces the missing case into view.",
          topics: [
            "enum",
            "Option"
          ],
          snippet: {
            lang: "rust",
            code: "fn count(x: Option<usize>) -> usize { match x { Some(n) => n, None => 0 } }"
          }
        },
        {
          id: "propagate-failures",
          title: "Propagate failures",
          summary: "The question mark returns early on an error. Give callers enough error context to decide how to recover.",
          topics: [
            "Result",
            "question mark"
          ]
        }
      ],
      checkpoint: "Index words in an owned string and return slices into the original text."
    },
    {
      level: "advanced",
      title: "Interfaces and scheduling",
      goal: "Compose generic transformations and cancel asynchronous work deliberately.",
      lessons: [
        {
          id: "relate-two-borrows",
          title: "Relate two borrows",
          summary: "A named lifetime relates the result to input borrows. The caller can use the result only while both candidate inputs remain valid.",
          topics: [
            "lifetime parameters",
            "elision"
          ],
          snippet: {
            lang: "rust",
            code: "fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {\n    if a.len() >= b.len() { a } else { b }\n}"
          }
        },
        {
          id: "abstract-over-behavior",
          title: "Abstract over behavior",
          summary: "A trait bound makes a capability available to generic code. Static dispatch can specialize the function for each concrete type.",
          topics: [
            "traits",
            "impl Trait"
          ],
          snippet: {
            lang: "rust",
            code: "fn show(x: impl std::fmt::Display) -> String { x.to_string() }"
          }
        },
        {
          id: "drive-a-future",
          title: "Drive a future",
          summary: "Calling an async function creates a future. An executor polls it until completion and arranges a wakeup when a dependency is ready.",
          topics: [
            "async",
            "await",
            "executors"
          ]
        },
        {
          id: "bound-a-work-queue",
          title: "Bound a work queue",
          summary: "A bounded channel limits pending messages. Decide what the producer does when a receiver lags or closes.",
          topics: [
            "channels",
            "backpressure"
          ]
        }
      ],
      checkpoint: "Write a fallible iterator pipeline and an async consumer with bounded input."
    },
    {
      level: "expert",
      title: "A production crate",
      goal: "Publish a documented crate whose safe API contains a small audited core.",
      lessons: [
        {
          id: "state-unsafe-invariants",
          title: "State unsafe invariants",
          summary: "A safe wrapper must establish every precondition of its unsafe operation. Write down who owns the allocation and when each reference expires.",
          topics: [
            "unsafe blocks",
            "provenance"
          ]
        },
        {
          id: "inspect-data-layout",
          title: "Inspect data layout",
          summary: "Measure representation before optimizing a collection of records. Default Rust layout permits compiler choices across builds.",
          topics: [
            "size_of",
            "alignment"
          ],
          snippet: {
            lang: "rust",
            code: "const WORD: usize = std::mem::size_of::<usize>();"
          }
        },
        {
          id: "profile-generated-work",
          title: "Profile generated work",
          summary: "Measure binary size and hot functions after optimization. Compare a trait object and a generic implementation on the same workload.",
          topics: [
            "monomorphization",
            "release profiles"
          ]
        },
        {
          id: "design-crate-boundaries",
          title: "Design crate boundaries",
          summary: "Keep feature combinations additive where possible. Test downstream use with default features disabled and with supported combinations enabled.",
          topics: [
            "Cargo features",
            "semver"
          ]
        }
      ],
      checkpoint: "Test the public API with doctests and record a release profile for a realistic workload."
    }
  ],
  projects: [
    {
      id: "run-length-printer",
      title: "Run-length printer",
      level: "foundation",
      pitch: "Display adjacent runs in a byte sequence.",
      skills: [
        "iterators",
        "tuples"
      ],
      milestones: [
        "Group equal bytes",
        "Count each run",
        "Handle empty input"
      ]
    },
    {
      id: "unit-aware-interval",
      title: "Unit-aware interval",
      level: "foundation",
      pitch: "Represent sample ticks separately from milliseconds.",
      skills: [
        "newtypes",
        "match"
      ],
      milestones: [
        "Wrap integer types",
        "Convert explicitly",
        "Test rounding"
      ]
    },
    {
      id: "borrowed-log-reader",
      title: "Borrowed log reader",
      level: "core",
      pitch: "Parse structured records while borrowing their text fields.",
      skills: [
        "slices",
        "Result"
      ],
      milestones: [
        "Split fields",
        "Attach line errors",
        "Test UTF-8 records"
      ]
    },
    {
      id: "directory-digest-index",
      title: "Directory digest index",
      level: "core",
      pitch: "Group identical files by content digest.",
      skills: [
        "paths",
        "ownership"
      ],
      milestones: [
        "Traverse directories",
        "Stream file data",
        "Report unreadable entries"
      ]
    },
    {
      id: "typed-pipeline-builder",
      title: "Typed pipeline builder",
      level: "advanced",
      pitch: "Compose fallible transformations without erasing their types.",
      skills: [
        "traits",
        "generics"
      ],
      milestones: [
        "Define a stage trait",
        "Connect two transforms",
        "Test error propagation"
      ]
    },
    {
      id: "bounded-job-dispatcher",
      title: "Bounded job dispatcher",
      level: "advanced",
      pitch: "Run concurrent jobs with a cap on queued work.",
      skills: [
        "async",
        "channels"
      ],
      milestones: [
        "Set capacity",
        "Implement shutdown",
        "Test slow consumers"
      ]
    },
    {
      id: "persistent-segment-store",
      title: "Persistent segment store",
      level: "expert",
      pitch: "Build an append-only key-value store with recovery and compaction.",
      skills: [
        "binary I/O",
        "ownership"
      ],
      milestones: [
        "Specify segment records",
        "Recover an interrupted append",
        "Benchmark compaction under writes"
      ]
    },
    {
      id: "borrowing-document-parser",
      title: "Borrowing document parser",
      level: "expert",
      pitch: "Release a parser crate with source spans and human-readable diagnostics.",
      skills: [
        "lifetimes",
        "Cargo"
      ],
      milestones: [
        "Specify a grammar",
        "Preserve borrowed tokens",
        "Publish fixtures and allocation measurements"
      ]
    }
  ],
  books: [
    {
      title: "The Rust Programming Language",
      author: "Steve Klabnik and Carol Nichols",
      kind: "book"
    },
    {
      title: "Programming Rust",
      author: "Jim Blandy, Jason Orendorff and Leonora F. S. Tindall",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Rust documentation",
      url: "https://doc.rust-lang.org/",
      kind: "docs",
      free: true
    },
    {
      title: "Rustlings",
      url: "https://rustlings.rust-lang.org/",
      kind: "practice",
      free: true
    }
  ]
};
