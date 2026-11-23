import type { Language } from '../schema';

export const language: Language = {
  id: "lua",
  name: "Lua",
  family: "scripting",
  year: 1993,
  creators: "Roberto Ierusalimschy, Luiz Henrique de Figueiredo and Waldemar Celes",
  paradigms: [
    "procedural",
    "functional",
    "prototype-based"
  ],
  typing: "dynamic",
  usedFor: [
    "embedded scripting",
    "games",
    "configuration"
  ],
  tagline: "Embed a small language and build flexible interfaces with tables and coroutines.",
  hello: {
    lang: "lua",
    code: "print('Hello')"
  },
  visual: "vm-bytecode",
  stages: [
    {
      level: "foundation",
      title: "Lua at the prompt",
      goal: "Run a Lua chunk and predict its scalar and table operations.",
      lessons: [
        {
          id: "keep-names-local",
          title: "Keep names local",
          summary: "A local name is scoped to its block. An assignment to an undeclared name typically writes into the environment.",
          topics: [
            "local",
            "chunks"
          ],
          snippet: {
            lang: "lua",
            code: "local pin = 3\nprint(pin)"
          }
        },
        {
          id: "test-truthiness",
          title: "Test truthiness",
          summary: "Only nil and false are false in conditions. Zero and the empty string both pass a truth test.",
          topics: [
            "nil",
            "false"
          ],
          snippet: {
            lang: "lua",
            code: "if 0 then print(\"present\") end"
          }
        },
        {
          id: "create-a-sequence",
          title: "Create a sequence",
          summary: "Sequential fields conventionally start at one. Ipairs stops at the first missing integer key.",
          topics: [
            "table constructors",
            "ipairs"
          ],
          snippet: {
            lang: "lua",
            code: "for i, n in ipairs({2, 5}) do print(i, n) end"
          }
        },
        {
          id: "store-named-fields",
          title: "Store named fields",
          summary: "A table can map names to values. Assigning nil removes the corresponding field.",
          topics: [
            "tables",
            "nil assignment"
          ]
        }
      ],
      checkpoint: "Complete the sequence rhythm player project. Verify an explicit false rest."
    },
    {
      level: "core",
      title: "Functions and tables",
      goal: "Compose closures, iterators and modules from plain Lua values.",
      lessons: [
        {
          id: "capture-local-state",
          title: "Capture local state",
          summary: "A returned function can retain its defining locals. Separate factory calls create independent counters.",
          topics: [
            "closures",
            "upvalues"
          ],
          snippet: {
            lang: "lua",
            code: "local function counter()\n  local n = 0\n  return function() n = n + 1; return n end\nend"
          }
        },
        {
          id: "return-multiple-results",
          title: "Return multiple results",
          summary: "A function can return several values. Expression position determines how many the caller receives.",
          topics: [
            "multiple assignment",
            "result adjustment"
          ],
          snippet: {
            lang: "lua",
            code: "local function bounds() return 2, 5 end\nlocal lo, hi = bounds()"
          }
        },
        {
          id: "implement-a-module",
          title: "Implement a module",
          summary: "A module commonly returns a table of exported functions. Require caches loaded modules by name.",
          topics: [
            "require",
            "module tables"
          ]
        },
        {
          id: "walk-a-map",
          title: "Walk a map",
          summary: "Pairs visits key-value entries without promising sorted order. Collect and sort keys when deterministic output matters.",
          topics: [
            "pairs",
            "next"
          ]
        }
      ],
      checkpoint: "Complete the closure timer bank project. Prove independence."
    },
    {
      level: "advanced",
      title: "Cooperative components",
      goal: "Build coroutine-driven systems and customize table behavior.",
      lessons: [
        {
          id: "delegate-lookup",
          title: "Delegate lookup",
          summary: "A missing key can delegate to another table. This supports shared behavior without copying methods into each object.",
          topics: [
            "metatables",
            "__index"
          ],
          snippet: {
            lang: "lua",
            code: "local defaults = { gain = 1 }\nlocal cfg = setmetatable({}, {__index = defaults})\nprint(cfg.gain)"
          }
        },
        {
          id: "suspend-a-coroutine",
          title: "Suspend a coroutine",
          summary: "Yield hands values back to the resumer. Check the success flag from resume before interpreting results.",
          topics: [
            "resume",
            "yield"
          ],
          snippet: {
            lang: "lua",
            code: "local co = coroutine.create(function() coroutine.yield(3) end)\nlocal ok, value = coroutine.resume(co)\nprint(ok, value)"
          }
        },
        {
          id: "contain-a-script-error",
          title: "Contain a script error",
          summary: "A protected call returns a status followed by results or an error object. Validate the result shape at a plugin boundary.",
          topics: [
            "pcall",
            "error objects"
          ]
        },
        {
          id: "describe-an-iterator",
          title: "Describe an iterator",
          summary: "Generic for repeatedly calls an iterator with state and a control value. Returning nil as the first result ends iteration.",
          topics: [
            "generic for",
            "iterator state"
          ]
        }
      ],
      checkpoint: "Complete the prototype entity model project. Test fallback lookup."
    },
    {
      level: "expert",
      title: "Embedding a runtime",
      goal: "Integrate a Lua state with a host and measure script execution costs.",
      lessons: [
        {
          id: "balance-the-host-stack",
          title: "Balance the host stack",
          summary: "The host passes values through a per-state stack. Document each binding's stack effect and check it across errors.",
          topics: [
            "Lua C API",
            "stack indices"
          ]
        },
        {
          id: "manage-host-handles",
          title: "Manage host handles",
          summary: "Full userdata can wrap host-owned resources. Provide an explicit release path when the resource needs timely closure.",
          topics: [
            "userdata",
            "__gc"
          ]
        },
        {
          id: "inspect-vm-work",
          title: "Inspect VM work",
          summary: "List compiled instructions to see how lookups and closures translate. Bytecode formats can differ across Lua versions.",
          topics: [
            "luac",
            "bytecode"
          ]
        },
        {
          id: "profile-retention",
          title: "Profile retention",
          summary: "A table of strong references keeps objects reachable. Use weak tables for caches only when missing entries are acceptable.",
          topics: [
            "garbage collector",
            "weak tables"
          ],
          snippet: {
            lang: "lua",
            code: "local cache = setmetatable({}, {__mode = \"v\"})"
          }
        }
      ],
      checkpoint: "Complete the configuration extension kit project. Verify cleanup and compatibility with fixtures."
    }
  ],
  projects: [
    {
      id: "palette-lookup",
      title: "Palette lookup",
      level: "foundation",
      pitch: "Look up RGB names from a small script.",
      skills: [
        "tables",
        "strings"
      ],
      milestones: [
        "Declare colors",
        "Query by key",
        "Handle an unknown color"
      ]
    },
    {
      id: "sequence-rhythm-player",
      title: "Sequence rhythm player",
      level: "foundation",
      pitch: "Print a rhythm as indexed beats and rests.",
      skills: [
        "loops",
        "truthiness"
      ],
      milestones: [
        "Build steps",
        "Walk in order",
        "Verify an explicit false rest"
      ]
    },
    {
      id: "item-definition-module",
      title: "Item definition module",
      level: "core",
      pitch: "Share item definitions across game scripts.",
      skills: [
        "require",
        "tables"
      ],
      milestones: [
        "Return a module",
        "Validate keys",
        "Load it from two scripts"
      ]
    },
    {
      id: "closure-timer-bank",
      title: "Closure timer bank",
      level: "core",
      pitch: "Maintain independently adjustable timers.",
      skills: [
        "upvalues",
        "functions"
      ],
      milestones: [
        "Create timer factories",
        "Advance instances",
        "Prove independence"
      ]
    },
    {
      id: "coroutine-scene-runner",
      title: "Coroutine scene runner",
      level: "advanced",
      pitch: "Advance scripted scenes one frame at a time.",
      skills: [
        "yield",
        "scheduling"
      ],
      milestones: [
        "Define yielded commands",
        "Resume on events",
        "Surface script failures"
      ]
    },
    {
      id: "prototype-entity-model",
      title: "Prototype entity model",
      level: "advanced",
      pitch: "Share entity defaults while allowing local overrides.",
      skills: [
        "metatables",
        "overrides"
      ],
      milestones: [
        "Define prototypes",
        "Override properties",
        "Test fallback lookup"
      ]
    },
    {
      id: "scriptable-tile-engine",
      title: "Scriptable tile engine",
      level: "expert",
      pitch: "Embed Lua in a small host with script-driven map behavior.",
      skills: [
        "C API",
        "coroutines"
      ],
      milestones: [
        "Register host functions",
        "Run scene scripts",
        "Test error recovery and stack balance"
      ]
    },
    {
      id: "configuration-extension-kit",
      title: "Configuration extension kit",
      level: "expert",
      pitch: "Ship a host application with versioned Lua configuration extensions.",
      skills: [
        "modules",
        "userdata"
      ],
      milestones: [
        "Specify extension contracts",
        "Bind host resources",
        "Verify cleanup and compatibility with fixtures"
      ]
    }
  ],
  books: [
    {
      title: "Programming in Lua",
      author: "Roberto Ierusalimschy",
      kind: "book"
    },
    {
      title: "Lua Programming Gems",
      author: "Luiz Henrique de Figueiredo, Waldemar Celes and Roberto Ierusalimschy (editors)",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Lua reference manuals",
      url: "https://www.lua.org/manual/",
      kind: "docs",
      free: true
    },
    {
      title: "Exercism Lua track",
      url: "https://exercism.org/tracks/lua",
      kind: "practice",
      free: true
    }
  ]
};
