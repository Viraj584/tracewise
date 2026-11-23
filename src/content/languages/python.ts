import type { Language } from '../schema';

export const language: Language = {
  id: "python",
  name: "Python",
  family: "scripting",
  year: 1991,
  creators: "Guido van Rossum",
  paradigms: [
    "procedural",
    "object-oriented",
    "functional"
  ],
  typing: "dynamic, strong",
  usedFor: [
    "automation",
    "data processing",
    "web services"
  ],
  tagline: "Turn exploratory code into testable tools using Python’s iteration and object protocols.",
  hello: {
    lang: "python",
    code: "print('Hello')"
  },
  visual: "memory-stack-heap",
  stages: [
    {
      level: "foundation",
      title: "Scripts and values",
      goal: "Run a script that transforms a sequence of text values.",
      lessons: [
        {
          id: "inspect-expressions",
          title: "Inspect expressions",
          summary: "The interactive prompt displays representations of values. Compare a displayed string with its printed form.",
          topics: [
            "REPL",
            "repr"
          ],
          snippet: {
            lang: "python",
            code: "print(repr('a\\nb'))"
          }
        },
        {
          id: "bind-and-share",
          title: "Bind and share",
          summary: "Assignment binds a name to an object. Mutating a shared list changes what both names observe.",
          topics: [
            "names",
            "lists"
          ],
          snippet: {
            lang: "python",
            code: "a = [1]\nb = a\nb.append(2)\nassert a == [1, 2]"
          }
        },
        {
          id: "slice-text",
          title: "Slice text",
          summary: "A slice stops before its upper bound. Negative indices count backwards from the end.",
          topics: [
            "str",
            "indexing"
          ],
          snippet: {
            lang: "python",
            code: "assert 'scope'[1:-1] == 'cop'"
          }
        },
        {
          id: "indent-a-loop",
          title: "Indent a loop",
          summary: "Python groups statements by indentation. Enumerate supplies a running index and the current item.",
          topics: [
            "for",
            "enumerate"
          ]
        }
      ],
      checkpoint: "Complete the token frequency sheet project. Verify ties appear in deterministic order."
    },
    {
      level: "core",
      title: "Protocols for everyday data",
      goal: "Parse structured files while making resource lifetimes explicit.",
      lessons: [
        {
          id: "build-a-mapping",
          title: "Build a mapping",
          summary: "A dictionary associates hashable keys with values. Supply a default for a count you have yet to see.",
          topics: [
            "dict",
            "get"
          ],
          snippet: {
            lang: "python",
            code: "counts = {}\nfor word in ['pin', 'pin']:\n    counts[word] = counts.get(word, 0) + 1"
          }
        },
        {
          id: "separate-function-defaults",
          title: "Separate function defaults",
          summary: "Defaults are evaluated when a function is defined. Create fresh mutable state inside the function when calls need isolation.",
          topics: [
            "def",
            "None sentinel"
          ]
        },
        {
          id: "enter-a-context",
          title: "Enter a context",
          summary: "A context manager closes its resource even when processing fails. Choose text encoding explicitly when opening data files.",
          topics: [
            "with",
            "pathlib"
          ],
          snippet: {
            lang: "python",
            code: "from pathlib import Path\nwith Path('samples.txt').open(encoding='utf-8') as stream:\n    first = stream.readline()"
          }
        },
        {
          id: "handle-a-narrow-failure",
          title: "Handle a narrow failure",
          summary: "Catch a parsing failure near the point where you can add context. Preserve the cause when raising a domain error.",
          topics: [
            "ValueError",
            "exception chaining"
          ]
        }
      ],
      checkpoint: "Complete the zip inventory project. Check totals against a fixture."
    },
    {
      level: "advanced",
      title: "Work on demand",
      goal: "Process input incrementally and schedule independent I/O.",
      lessons: [
        {
          id: "yield-records",
          title: "Yield records",
          summary: "A generator suspends its frame at yield. A consumer can stop early without constructing the remaining results.",
          topics: [
            "generators",
            "lazy iteration"
          ],
          snippet: {
            lang: "python",
            code: "def positives(values):\n    for x in values:\n        if x > 0:\n            yield x"
          }
        },
        {
          id: "model-a-record",
          title: "Model a record",
          summary: "A dataclass generates initialization and comparison from fields. A frozen record prevents ordinary field reassignment.",
          topics: [
            "dataclasses",
            "equality"
          ],
          snippet: {
            lang: "python",
            code: "from dataclasses import dataclass\n@dataclass(frozen=True)\nclass Reading:\n    volts: float"
          }
        },
        {
          id: "schedule-coroutines",
          title: "Schedule coroutines",
          summary: "Await hands control back to the event loop while work is pending. A task group scopes related tasks and propagates failure.",
          topics: [
            "asyncio",
            "TaskGroup"
          ]
        },
        {
          id: "specify-callable-behavior",
          title: "Specify callable behavior",
          summary: "A protocol describes operations expected by typed consumers. Check adapters with a static checker and runtime contract tests.",
          topics: [
            "typing.Protocol",
            "structural typing"
          ]
        }
      ],
      checkpoint: "Complete the concurrent feed recorder project. Verify shutdown drains pending samples."
    },
    {
      level: "expert",
      title: "A distributable package",
      goal: "Package, profile and verify a Python tool in an isolated environment.",
      lessons: [
        {
          id: "inspect-execution",
          title: "Inspect execution",
          summary: "Disassemble a small function to connect expressions to interpreter work. Bytecode depends on the interpreter version.",
          topics: [
            "dis",
            "CPython bytecode"
          ],
          snippet: {
            lang: "python",
            code: "import dis\ndis.dis(lambda x: x + 1)"
          }
        },
        {
          id: "find-retained-allocations",
          title: "Find retained allocations",
          summary: "Compare snapshots around repeated operations. Follow growing allocation sites back to objects that outlive their intended scope.",
          topics: [
            "tracemalloc",
            "snapshots"
          ]
        },
        {
          id: "measure-hot-paths",
          title: "Measure hot paths",
          summary: "Profile a complete workload to find cumulative costs. Use isolated timing only after identifying a specific expensive operation.",
          topics: [
            "cProfile",
            "timeit"
          ]
        },
        {
          id: "build-a-wheel",
          title: "Build a wheel",
          summary: "Separate importable logic from a command entry point. Install the wheel in a fresh virtual environment and exercise its public interface.",
          topics: [
            "pyproject.toml",
            "entry points"
          ]
        }
      ],
      checkpoint: "Complete the reproducible etl runner project. Profile memory on a large fixture."
    }
  ],
  projects: [
    {
      id: "text-margin-ruler",
      title: "Text margin ruler",
      level: "foundation",
      pitch: "Mark lines that cross a configurable column.",
      skills: [
        "slicing",
        "strings"
      ],
      milestones: [
        "Read lines",
        "Mark overflow",
        "Check empty lines"
      ]
    },
    {
      id: "token-frequency-sheet",
      title: "Token frequency sheet",
      level: "foundation",
      pitch: "Count normalized words in a field notebook.",
      skills: [
        "dict",
        "sorting"
      ],
      milestones: [
        "Split words",
        "Count occurrences",
        "Verify ties appear in deterministic order"
      ]
    },
    {
      id: "csv-calibration-reader",
      title: "CSV calibration reader",
      level: "core",
      pitch: "Read instrument calibrations with line-specific errors.",
      skills: [
        "csv",
        "exceptions"
      ],
      milestones: [
        "Parse headers",
        "Convert numeric fields",
        "Report a malformed row"
      ]
    },
    {
      id: "zip-inventory",
      title: "ZIP inventory",
      level: "core",
      pitch: "Describe compressed archives without unpacking them.",
      skills: [
        "zipfile",
        "pathlib"
      ],
      milestones: [
        "Enumerate members",
        "Group by suffix",
        "Check totals against a fixture"
      ]
    },
    {
      id: "lazy-merge-reader",
      title: "Lazy merge reader",
      level: "advanced",
      pitch: "Merge timestamped streams with bounded working memory.",
      skills: [
        "heapq",
        "generators"
      ],
      milestones: [
        "Parse ordered events",
        "Merge iterators",
        "Test tied timestamps"
      ]
    },
    {
      id: "concurrent-feed-recorder",
      title: "Concurrent feed recorder",
      level: "advanced",
      pitch: "Collect several simulated instrument feeds to one log.",
      skills: [
        "asyncio",
        "cancellation"
      ],
      milestones: [
        "Start producers",
        "Bound the queue",
        "Verify shutdown drains pending samples"
      ]
    },
    {
      id: "scientific-file-inspector",
      title: "Scientific file inspector",
      level: "expert",
      pitch: "Ship a CLI that detects formats and reports metadata through adapters.",
      skills: [
        "packaging",
        "plugins"
      ],
      milestones: [
        "Define adapter protocol",
        "Implement two formats",
        "Install and test the built wheel"
      ]
    },
    {
      id: "reproducible-etl-runner",
      title: "Reproducible ETL runner",
      level: "expert",
      pitch: "Build restartable local data transformations with per-stage metrics.",
      skills: [
        "iterators",
        "profiling"
      ],
      milestones: [
        "Checkpoint inputs",
        "Recover after interruption",
        "Profile memory on a large fixture"
      ]
    }
  ],
  books: [
    {
      title: "Fluent Python",
      author: "Luciano Ramalho",
      kind: "book"
    },
    {
      title: "Effective Python",
      author: "Brett Slatkin",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Python documentation",
      url: "https://docs.python.org/3/",
      kind: "docs",
      free: true
    },
    {
      title: "Exercism Python track",
      url: "https://exercism.org/tracks/python",
      kind: "practice",
      free: true
    }
  ]
};
