import type { Language } from '../schema';

export const language: Language = {
  id: "bash",
  name: "Bash",
  family: "shell",
  year: 1989,
  creators: "Brian Fox and the GNU Project",
  paradigms: [
    "command-oriented",
    "procedural"
  ],
  typing: "strings by default, arithmetic contexts",
  usedFor: [
    "Unix automation",
    "build orchestration",
    "data pipelines"
  ],
  tagline: "Connect Unix tools while preserving filenames, exit statuses and stream boundaries.",
  hello: {
    lang: "bash",
    code: "printf '%s\\n' 'Hello'"
  },
  visual: "shell-pipes",
  stages: [
    {
      level: "foundation",
      title: "Words, streams and status",
      goal: "Run commands while preserving their arguments and exit status.",
      lessons: [
        {
          id: "print-an-argument",
          title: "Print an argument",
          summary: "Single quotes preserve literal characters. Supply text as an argument to a constant printf format.",
          topics: [
            "printf",
            "quoting"
          ],
          snippet: {
            lang: "bash",
            code: "printf '%s\\n' 'pin 3'"
          }
        },
        {
          id: "expand-a-variable",
          title: "Expand a variable",
          summary: "Double quotes keep an expansion within one argument. Compare quoted output with a variable containing spaces.",
          topics: [
            "double quotes",
            "word splitting"
          ],
          snippet: {
            lang: "bash",
            code: "label='field notes'\nprintf '<%s>\\n' \"$label\""
          }
        },
        {
          id: "inspect-success",
          title: "Inspect success",
          summary: "An if condition executes a command and tests its exit status. Zero means success.",
          topics: [
            "exit status",
            "if"
          ],
          snippet: {
            lang: "bash",
            code: "if test -d .; then printf '%s\\n' 'directory'; fi"
          }
        },
        {
          id: "redirect-a-stream",
          title: "Redirect a stream",
          summary: "Redirection changes where a file descriptor points. Compare redirecting stdout alone with capturing stderr separately.",
          topics: [
            "stdout",
            "stderr"
          ]
        }
      ],
      checkpoint: "Complete the log level counter project. Verify lines with spaces."
    },
    {
      level: "core",
      title: "Safe composition",
      goal: "Compose functions and arrays that handle arbitrary filenames.",
      lessons: [
        {
          id: "preserve-argument-vectors",
          title: "Preserve argument vectors",
          summary: "An array can carry arguments with embedded whitespace. Quoted array expansion preserves one word per element.",
          topics: [
            "arrays",
            "quoted expansion"
          ],
          snippet: {
            lang: "bash",
            code: "args=('first file' 'second file')\nprintf '%s\\n' \"${args[@]}\""
          }
        },
        {
          id: "read-a-line-intact",
          title: "Read a line intact",
          summary: "An empty IFS preserves leading and trailing whitespace. The -r flag preserves backslashes.",
          topics: [
            "IFS",
            "read -r"
          ],
          snippet: {
            lang: "bash",
            code: "while IFS= read -r line; do\n  printf '%s\\n' \"$line\"\ndone < notes.txt"
          }
        },
        {
          id: "forward-positional-arguments",
          title: "Forward positional arguments",
          summary: "Each function has its own positional parameters. Quoted at-sign expansion forwards their original boundaries.",
          topics: [
            "functions",
            "positional parameters"
          ],
          snippet: {
            lang: "bash",
            code: "show() { printf '<%s>\\n' \"$@\"; }\nshow 'a b' c"
          }
        },
        {
          id: "test-paths-and-patterns",
          title: "Test paths and patterns",
          summary: "Double brackets support shell pattern matching. Quoting a pattern on the right changes how it is interpreted.",
          topics: [
            "double brackets",
            "globbing"
          ]
        }
      ],
      checkpoint: "Complete the build phase wrapper project. Report the failing phase."
    },
    {
      level: "advanced",
      title: "Managing processes",
      goal: "Coordinate pipelines, background jobs and temporary resources.",
      lessons: [
        {
          id: "inspect-pipeline-failures",
          title: "Inspect pipeline failures",
          summary: "By default a pipeline reports the last command's status. Save PIPESTATUS immediately when you need each component's result.",
          topics: [
            "pipefail",
            "PIPESTATUS"
          ],
          snippet: {
            lang: "bash",
            code: "false | true\ncodes=(\"${PIPESTATUS[@]}\")\nprintf '%s\\n' \"${codes[@]}\""
          }
        },
        {
          id: "wait-for-a-child",
          title: "Wait for a child",
          summary: "Starting a background command returns control to the parent. Save its PID and wait explicitly to collect its status.",
          topics: [
            "background jobs",
            "wait"
          ],
          snippet: {
            lang: "bash",
            code: "sleep 1 &\npid=$!\nwait \"$pid\""
          }
        },
        {
          id: "clean-temporary-data",
          title: "Clean temporary data",
          summary: "Create a private temporary location before writing intermediate files. Register cleanup only after creation succeeds.",
          topics: [
            "mktemp",
            "trap"
          ]
        },
        {
          id: "handle-unusual-filenames",
          title: "Handle unusual filenames",
          summary: "Newlines can appear inside filenames. Use a NUL-delimited producer and a matching reader to keep records distinct.",
          topics: [
            "NUL delimiters",
            "find"
          ]
        }
      ],
      checkpoint: "Complete the fixture snapshot tool project. Verify cleanup on interruption."
    },
    {
      level: "expert",
      title: "Reliable Unix automation",
      goal: "Deliver testable scripts with declared tool and environment assumptions.",
      lessons: [
        {
          id: "understand-shell-boundaries",
          title: "Understand shell boundaries",
          summary: "A loop inside a pipeline can execute in a subshell. Trace where assignments survive before relying on accumulated state.",
          topics: [
            "subshells",
            "process substitution"
          ]
        },
        {
          id: "diagnose-a-script",
          title: "Diagnose a script",
          summary: "Syntax checking catches malformed shell grammar. Static analysis and fixture runs expose expansion and status-handling mistakes.",
          topics: [
            "bash -n",
            "ShellCheck"
          ]
        },
        {
          id: "budget-subprocesses",
          title: "Budget subprocesses",
          summary: "Launching one process per record can dominate runtime. Batch external work and time the whole pipeline on representative input.",
          topics: [
            "builtins",
            "batching"
          ]
        },
        {
          id: "test-the-calling-contract",
          title: "Test the calling contract",
          summary: "Exercise scripts through their public arguments and exit statuses. Run under a minimal environment to expose implicit dependencies.",
          topics: [
            "Bats",
            "environment variables"
          ]
        }
      ],
      checkpoint: "Complete the reproducible build driver project. Verify deterministic artifacts after retry."
    }
  ],
  projects: [
    {
      id: "argument-microscope",
      title: "Argument microscope",
      level: "foundation",
      pitch: "Show exactly which words a command receives.",
      skills: [
        "quoting",
        "printf"
      ],
      milestones: [
        "Print one word per line",
        "Mark boundaries",
        "Test an empty argument"
      ]
    },
    {
      id: "log-level-counter",
      title: "Log level counter",
      level: "foundation",
      pitch: "Count log lines by severity.",
      skills: [
        "read",
        "case"
      ],
      milestones: [
        "Read records",
        "Classify prefixes",
        "Verify lines with spaces"
      ]
    },
    {
      id: "filename-catalog",
      title: "Filename catalog",
      level: "core",
      pitch: "List file metadata without splitting names.",
      skills: [
        "arrays",
        "globbing"
      ],
      milestones: [
        "Collect paths",
        "Quote each lookup",
        "Test wildcard characters in names"
      ]
    },
    {
      id: "build-phase-wrapper",
      title: "Build phase wrapper",
      level: "core",
      pitch: "Run named build phases with a clear final result.",
      skills: [
        "functions",
        "status codes"
      ],
      milestones: [
        "Forward arguments",
        "Capture status",
        "Report the failing phase"
      ]
    },
    {
      id: "bounded-batch-runner",
      title: "Bounded batch runner",
      level: "advanced",
      pitch: "Process independent files with a limited number of children.",
      skills: [
        "wait",
        "jobs"
      ],
      milestones: [
        "Launch a fixed batch",
        "Collect statuses",
        "Test a failed child"
      ]
    },
    {
      id: "fixture-snapshot-tool",
      title: "Fixture snapshot tool",
      level: "advanced",
      pitch: "Stage generated outputs and compare them with references.",
      skills: [
        "mktemp",
        "traps"
      ],
      milestones: [
        "Create private staging",
        "Compare files",
        "Verify cleanup on interruption"
      ]
    },
    {
      id: "release-artifact-verifier",
      title: "Release artifact verifier",
      level: "expert",
      pitch: "Verify release files against a local manifest with machine-readable results.",
      skills: [
        "hashes",
        "manifests"
      ],
      milestones: [
        "Parse manifest records",
        "Report mismatches",
        "Test unusual filenames and missing files"
      ]
    },
    {
      id: "reproducible-build-driver",
      title: "Reproducible build driver",
      level: "expert",
      pitch: "Orchestrate a multi-target build with isolated outputs and retained failure logs.",
      skills: [
        "subprocesses",
        "diagnostics"
      ],
      milestones: [
        "Declare dependencies",
        "Schedule independent phases",
        "Verify deterministic artifacts after retry"
      ]
    }
  ],
  books: [
    {
      title: "Learning the bash Shell",
      author: "Cameron Newham",
      kind: "book"
    },
    {
      title: "The Linux Command Line",
      author: "William Shotts",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "GNU Bash manual",
      url: "https://www.gnu.org/software/bash/manual/",
      kind: "docs",
      free: true
    },
    {
      title: "Exercism Bash track",
      url: "https://exercism.org/tracks/bash",
      kind: "practice",
      free: true
    }
  ]
};
