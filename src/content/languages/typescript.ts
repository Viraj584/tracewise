import type { Language } from '../schema';

export const language: Language = {
  id: "typescript",
  name: "TypeScript",
  family: "web",
  year: 2012,
  creators: "Anders Hejlsberg and Microsoft",
  paradigms: [
    "generic",
    "object-oriented",
    "functional"
  ],
  typing: "static, structural, gradual",
  usedFor: [
    "web applications",
    "library contracts",
    "developer tooling"
  ],
  tagline: "Use structural types to describe the contracts of running JavaScript.",
  hello: {
    lang: "typescript",
    code: "const greeting: string = 'Hello';\nconsole.log(greeting);"
  },
  visual: "type-checker",
  stages: [
    {
      level: "foundation",
      title: "From values to types",
      goal: "Compile a typed program and explain an assignment diagnostic.",
      lessons: [
        {
          id: "infer-a-binding",
          title: "Infer a binding",
          summary: "The compiler infers from an initializer. A const primitive often keeps a narrower literal type than a mutable binding.",
          topics: [
            "let",
            "literal inference"
          ],
          snippet: {
            lang: "typescript",
            code: "const mode = 'read';\nlet retries = 2;"
          }
        },
        {
          id: "annotate-parameters",
          title: "Annotate parameters",
          summary: "An annotation constrains calls at compile time. Generated JavaScript performs the original arithmetic.",
          topics: [
            "annotations",
            "return types"
          ],
          snippet: {
            lang: "typescript",
            code: "function twice(n: number): number { return n * 2; }"
          }
        },
        {
          id: "describe-an-object",
          title: "Describe an object",
          summary: "A value satisfies an interface by providing the required fields. Extra fields on an existing value can remain available to its original owner.",
          topics: [
            "interface",
            "structural assignment"
          ],
          snippet: {
            lang: "typescript",
            code: "interface Pin { id: number }\nconst raw = { id: 2, volts: 3 };\nconst pin: Pin = raw;"
          }
        },
        {
          id: "read-emitted-code",
          title: "Read emitted code",
          summary: "Compile a small file and compare its output with the source. Interfaces disappear because their purpose is checking.",
          topics: [
            "tsc",
            "erasure"
          ]
        }
      ],
      checkpoint: "Complete the measurement formatter project. Verify invalid calls fail checking."
    },
    {
      level: "core",
      title: "Modeling alternatives",
      goal: "Represent missing values and valid state transitions with unions.",
      lessons: [
        {
          id: "narrow-a-union",
          title: "Narrow a union",
          summary: "A runtime test narrows the possible types in its branch. Each branch can then use operations specific to that type.",
          topics: [
            "typeof",
            "control flow"
          ],
          snippet: {
            lang: "typescript",
            code: "function size(x: string | number) { return typeof x === 'string' ? x.length : x; }"
          }
        },
        {
          id: "distinguish-tagged-cases",
          title: "Distinguish tagged cases",
          summary: "Give each variant a distinct literal tag. Switching on it reveals the fields available in that case.",
          topics: [
            "discriminated unions",
            "literals"
          ],
          snippet: {
            lang: "typescript",
            code: "type Result = { ok: true; value: number } | { ok: false; error: string };"
          }
        },
        {
          id: "handle-optional-state",
          title: "Handle optional state",
          summary: "A possibly missing field needs a check or fallback. Preserve zero and empty strings when they carry meaning.",
          topics: [
            "strictNullChecks",
            "optional properties"
          ]
        },
        {
          id: "validate-unknown-input",
          title: "Validate unknown input",
          summary: "An annotation cannot validate incoming JSON. Check runtime structure before exposing a narrower type.",
          topics: [
            "unknown",
            "type guards"
          ]
        }
      ],
      checkpoint: "Complete the json settings reader project. Test missing keys."
    },
    {
      level: "advanced",
      title: "Reusable type relationships",
      goal: "Derive reusable contracts from keys, values and function signatures.",
      lessons: [
        {
          id: "preserve-a-key-relationship",
          title: "Preserve a key relationship",
          summary: "Constrain a generic key to the object's keys. The return type then tracks the particular key supplied.",
          topics: [
            "keyof",
            "indexed access"
          ],
          snippet: {
            lang: "typescript",
            code: "function get<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }"
          }
        },
        {
          id: "map-over-properties",
          title: "Map over properties",
          summary: "A mapped type transforms each property while preserving its relationship to the source. Use a modifier to construct a read-only view.",
          topics: [
            "mapped types",
            "readonly"
          ],
          snippet: {
            lang: "typescript",
            code: "type View<T> = { readonly [K in keyof T]: T[K] };"
          }
        },
        {
          id: "infer-inside-conditionals",
          title: "Infer inside conditionals",
          summary: "Conditional types can extract structure from another type. Check distribution when the input is a union.",
          topics: [
            "conditional types",
            "infer"
          ]
        },
        {
          id: "check-a-configuration",
          title: "Check a configuration",
          summary: "Satisfies checks compatibility while preserving useful details of the expression. Test a misspelled key against a constrained record.",
          topics: [
            "satisfies",
            "literal types"
          ]
        }
      ],
      checkpoint: "Complete the schema-derived form project. Report invalid submissions."
    },
    {
      level: "expert",
      title: "A published TypeScript API",
      goal: "Deliver declarations and JavaScript that agree at runtime.",
      lessons: [
        {
          id: "design-declaration-output",
          title: "Design declaration output",
          summary: "Consumers need declarations that match the package's real entry points. Test named imports from a separate consumer.",
          topics: [
            "declaration emit",
            "package exports"
          ]
        },
        {
          id: "investigate-checker-cost",
          title: "Investigate checker cost",
          summary: "Large type computations can slow editing and builds. Compare checker diagnostics before and after simplifying a recursive type.",
          topics: [
            "extendedDiagnostics",
            "instantiations"
          ]
        },
        {
          id: "separate-build-units",
          title: "Separate build units",
          summary: "References let the compiler build dependent projects in order. Change a public signature and inspect what gets rebuilt.",
          topics: [
            "project references",
            "incremental builds"
          ]
        },
        {
          id: "test-a-type-contract",
          title: "Test a type contract",
          summary: "A negative compile test records a call that must remain invalid. Pair it with a runtime test for the accepted path.",
          topics: [
            "expect-error",
            "runtime tests"
          ],
          snippet: {
            lang: "typescript",
            code: "const volts: number = 3;\n// @ts-expect-error Numbers have no trim method.\nvolts.trim();"
          }
        }
      ],
      checkpoint: "Complete the monorepo contract checker project. Benchmark a clean and incremental build."
    }
  ],
  projects: [
    {
      id: "typed-resistor-bands",
      title: "Typed resistor bands",
      level: "foundation",
      pitch: "Model color bands with a fixed positional shape.",
      skills: [
        "tuples",
        "literals"
      ],
      milestones: [
        "Define colors",
        "Decode a tuple",
        "Reject an unknown color"
      ]
    },
    {
      id: "measurement-formatter",
      title: "Measurement formatter",
      level: "foundation",
      pitch: "Format unit-labeled values for a console report.",
      skills: [
        "annotations",
        "inference"
      ],
      milestones: [
        "Declare input types",
        "Format values",
        "Verify invalid calls fail checking"
      ]
    },
    {
      id: "playback-state-model",
      title: "Playback state model",
      level: "core",
      pitch: "Describe the legal states of a media player.",
      skills: [
        "unions",
        "narrowing"
      ],
      milestones: [
        "Tag variants",
        "Implement transitions",
        "Check exhaustiveness"
      ]
    },
    {
      id: "json-settings-reader",
      title: "JSON settings reader",
      level: "core",
      pitch: "Read untrusted settings through a checked boundary.",
      skills: [
        "unknown",
        "guards"
      ],
      milestones: [
        "Parse unknown data",
        "Validate fields",
        "Test missing keys"
      ]
    },
    {
      id: "typed-signal-bus",
      title: "Typed signal bus",
      level: "advanced",
      pitch: "Associate each event name with a particular payload.",
      skills: [
        "generics",
        "keyof"
      ],
      milestones: [
        "Declare event map",
        "Constrain listeners",
        "Write negative type tests"
      ]
    },
    {
      id: "schema-derived-form",
      title: "Schema-derived form",
      level: "advanced",
      pitch: "Derive editable fields and runtime checks from a field description.",
      skills: [
        "mapped types",
        "validation"
      ],
      milestones: [
        "Declare descriptors",
        "Infer field values",
        "Report invalid submissions"
      ]
    },
    {
      id: "typed-sdk-generator",
      title: "Typed SDK generator",
      level: "expert",
      pitch: "Generate a package from a service description and verify consumer types.",
      skills: [
        "compiler API",
        "declarations"
      ],
      milestones: [
        "Parse endpoints",
        "Emit a client",
        "Compile and execute a sample consumer"
      ]
    },
    {
      id: "monorepo-contract-checker",
      title: "Monorepo contract checker",
      level: "expert",
      pitch: "Track public type changes across dependent packages.",
      skills: [
        "project references",
        "tooling"
      ],
      milestones: [
        "Build reference graph",
        "Compare declarations",
        "Benchmark a clean and incremental build"
      ]
    }
  ],
  books: [
    {
      title: "Effective TypeScript",
      author: "Dan Vanderkam",
      kind: "book"
    },
    {
      title: "Programming TypeScript",
      author: "Boris Cherny",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "TypeScript handbook",
      url: "https://www.typescriptlang.org/docs/handbook/intro.html",
      kind: "docs",
      free: true
    },
    {
      title: "Type Challenges",
      url: "https://github.com/type-challenges/type-challenges",
      kind: "practice",
      free: true
    }
  ]
};
