import type { Language } from '../schema';

export const language: Language = {
  id: "powershell",
  name: "PowerShell",
  family: "shell",
  year: 2006,
  creators: "Jeffrey Snover and the Microsoft PowerShell team",
  paradigms: [
    "pipeline-oriented",
    "object-oriented"
  ],
  typing: "dynamic with optional type constraints",
  usedFor: [
    "administration",
    "reporting",
    "deployment automation"
  ],
  tagline: "Automate administration with typed objects flowing between commands.",
  hello: {
    lang: "powershell",
    code: "Write-Output 'Hello'"
  },
  visual: "shell-pipes",
  stages: [
    {
      level: "foundation",
      title: "Commands that return objects",
      goal: "Inspect structured output and select meaningful properties.",
      lessons: [
        {
          id: "discover-a-command",
          title: "Discover a command",
          summary: "Commands use verb-noun names. Inspect syntax and parameters before running unfamiliar operations.",
          topics: [
            "Get-Command",
            "Get-Help"
          ],
          snippet: {
            lang: "powershell",
            code: "Get-Command Get-ChildItem\nGet-Help Get-ChildItem -Examples"
          }
        },
        {
          id: "inspect-a-pipeline-object",
          title: "Inspect a pipeline object",
          summary: "Pipelines pass objects between PowerShell commands. Inspect available properties before formatting them.",
          topics: [
            "Get-Member",
            "properties"
          ],
          snippet: {
            lang: "powershell",
            code: "Get-Item . | Get-Member"
          }
        },
        {
          id: "expand-a-string",
          title: "Expand a string",
          summary: "Double quotes expand variables. A subexpression can evaluate a property or calculation within the string.",
          topics: [
            "interpolation",
            "subexpressions"
          ],
          snippet: {
            lang: "powershell",
            code: "$pin = 3\n\"Pin $pin\""
          }
        },
        {
          id: "filter-before-formatting",
          title: "Filter before formatting",
          summary: "Filter original objects while their typed properties remain available. Format only at the display boundary.",
          topics: [
            "Where-Object",
            "Select-Object"
          ],
          snippet: {
            lang: "powershell",
            code: "Get-Process | Where-Object CPU -gt 1 | Select-Object Name, CPU"
          }
        }
      ],
      checkpoint: "Complete the process time report project. Verify numeric sorting."
    },
    {
      level: "core",
      title: "Reusable commands",
      goal: "Write parameterized functions that cooperate with the pipeline.",
      lessons: [
        {
          id: "build-a-record",
          title: "Build a record",
          summary: "A custom object defines named properties for downstream commands. Use a stable shape for every emitted record.",
          topics: [
            "PSCustomObject",
            "hashtables"
          ],
          snippet: {
            lang: "powershell",
            code: "[pscustomobject]@{ Channel = 2; Volts = 3.3 }"
          }
        },
        {
          id: "declare-parameters",
          title: "Declare parameters",
          summary: "Type constraints perform conversion at binding time. Validation attributes reject unacceptable values before the function body runs.",
          topics: [
            "param",
            "ValidateRange"
          ],
          snippet: {
            lang: "powershell",
            code: "function Get-Double { param([ValidateRange(0,100)][int]$Value) 2 * $Value }"
          }
        },
        {
          id: "process-each-input",
          title: "Process each input",
          summary: "Pipeline binding connects upstream objects to parameters. A process block handles one input at a time.",
          topics: [
            "ValueFromPipeline",
            "process"
          ]
        },
        {
          id: "separate-output-streams",
          title: "Separate output streams",
          summary: "Uncaptured expression results become command output. Put diagnostic text on an appropriate stream to preserve the object contract.",
          topics: [
            "Write-Verbose",
            "success stream"
          ]
        }
      ],
      checkpoint: "Complete the parameterized report cmdlet project. Test both invocation styles."
    },
    {
      level: "advanced",
      title: "Automation under failure",
      goal: "Handle errors, parallel work and structured serialization.",
      lessons: [
        {
          id: "catch-command-errors",
          title: "Catch command errors",
          summary: "Many cmdlets report nonterminating errors by default. Use Stop when failure should transfer control to catch.",
          topics: [
            "ErrorAction",
            "try/catch"
          ],
          snippet: {
            lang: "powershell",
            code: "try { Get-Item -LiteralPath './sample.txt' -ErrorAction Stop } catch { Write-Warning $_.Exception.Message }"
          }
        },
        {
          id: "serialize-a-report",
          title: "Serialize a report",
          summary: "JSON serialization has a configurable depth. Round-trip nested data to verify the output contains the expected properties.",
          topics: [
            "ConvertTo-Json",
            "depth"
          ],
          snippet: {
            lang: "powershell",
            code: "[pscustomobject]@{ Pins = @(2,5) } | ConvertTo-Json -Depth 4"
          }
        },
        {
          id: "bound-parallel-tasks",
          title: "Bound parallel tasks",
          summary: "PowerShell 7 can run script blocks in separate runspaces. Limit concurrency and collect results without depending on completion order.",
          topics: [
            "ForEach-Object -Parallel",
            "runspaces"
          ]
        },
        {
          id: "preview-a-change",
          title: "Preview a change",
          summary: "Advanced functions can declare support for previewing mutations. Guard the operation at the point that changes state.",
          topics: [
            "ShouldProcess",
            "WhatIf"
          ]
        }
      ],
      checkpoint: "Complete the previewable folder planner project. Confirm preview leaves fixtures untouched."
    },
    {
      level: "expert",
      title: "Maintainable modules",
      goal: "Publish a tested module with predictable behavior across platforms.",
      lessons: [
        {
          id: "package-module-exports",
          title: "Package module exports",
          summary: "A manifest describes a module and its exported commands. Verify public names after import in a clean session.",
          topics: [
            "psm1",
            "psd1"
          ]
        },
        {
          id: "measure-pipeline-work",
          title: "Measure pipeline work",
          summary: "Materializing every object can delay the first result and increase memory use. Compare streamed and collected variants on the same data.",
          topics: [
            "Measure-Command",
            "enumeration"
          ]
        },
        {
          id: "cross-a-process-boundary",
          title: "Cross a process boundary",
          summary: "Native programs expose text streams and process exit codes. Check the exit code separately from PowerShell's error stream.",
          topics: [
            "native argument passing",
            "exit codes"
          ]
        },
        {
          id: "test-operational-contracts",
          title: "Test operational contracts",
          summary: "Write tests for output types and error behavior. Run static analysis and tests against the packaged module.",
          topics: [
            "Pester",
            "PSScriptAnalyzer"
          ]
        }
      ],
      checkpoint: "Complete the configuration drift reporter project. Benchmark and test repeated runs."
    }
  ],
  projects: [
    {
      id: "object-property-explorer",
      title: "Object property explorer",
      level: "foundation",
      pitch: "Print a property catalog for local file objects.",
      skills: [
        "Get-Member",
        "selection"
      ],
      milestones: [
        "Collect a sample",
        "Inspect members",
        "Compare file and directory types"
      ]
    },
    {
      id: "process-time-report",
      title: "Process time report",
      level: "foundation",
      pitch: "Rank local processes by accumulated CPU time.",
      skills: [
        "pipelines",
        "sorting"
      ],
      milestones: [
        "Read processes",
        "Select named properties",
        "Verify numeric sorting"
      ]
    },
    {
      id: "structured-asset-inventory",
      title: "Structured asset inventory",
      level: "core",
      pitch: "Emit uniform asset records from several fixture folders.",
      skills: [
        "PSCustomObject",
        "CSV"
      ],
      milestones: [
        "Define fields",
        "Generate records",
        "Round-trip CSV"
      ]
    },
    {
      id: "parameterized-report-cmdlet",
      title: "Parameterized report cmdlet",
      level: "core",
      pitch: "Accept file objects through either parameters or the pipeline.",
      skills: [
        "advanced functions",
        "binding"
      ],
      milestones: [
        "Declare parameters",
        "Process objects",
        "Test both invocation styles"
      ]
    },
    {
      id: "parallel-hash-inventory",
      title: "Parallel hash inventory",
      level: "advanced",
      pitch: "Hash a collection of owned files concurrently.",
      skills: [
        "runspaces",
        "throttling"
      ],
      milestones: [
        "Queue paths",
        "Limit workers",
        "Compare sequential digests"
      ]
    },
    {
      id: "previewable-folder-planner",
      title: "Previewable folder planner",
      level: "advanced",
      pitch: "Create a planned folder hierarchy with a verifiable preview.",
      skills: [
        "ShouldProcess",
        "errors"
      ],
      milestones: [
        "Validate paths",
        "Implement preview",
        "Confirm preview leaves fixtures untouched"
      ]
    },
    {
      id: "cross-platform-audit-module",
      title: "Cross-platform audit module",
      level: "expert",
      pitch: "Distribute a read-only host inventory with platform-specific adapters.",
      skills: [
        "manifests",
        "Pester"
      ],
      milestones: [
        "Define object schemas",
        "Implement adapters",
        "Test installation in fresh sessions"
      ]
    },
    {
      id: "configuration-drift-reporter",
      title: "Configuration drift reporter",
      level: "expert",
      pitch: "Compare desired and observed fixture configurations with explainable differences.",
      skills: [
        "serialization",
        "comparison"
      ],
      milestones: [
        "Normalize snapshots",
        "Diff nested values",
        "Benchmark and test repeated runs"
      ]
    }
  ],
  books: [
    {
      title: "Learn PowerShell in a Month of Lunches",
      author: "Travis Plunk, James Petty, Tyler Leonhardt and Don Jones",
      kind: "book"
    },
    {
      title: "PowerShell in Action",
      author: "Bruce Payette and Richard Siddaway",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "PowerShell documentation",
      url: "https://learn.microsoft.com/en-us/powershell/",
      kind: "docs",
      free: true
    },
    {
      title: "PowerShell Koans",
      url: "https://github.com/vexx32/PSKoans",
      kind: "practice",
      free: true
    }
  ]
};
