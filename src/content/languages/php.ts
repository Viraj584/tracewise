import type { Language } from '../schema';

export const language: Language = {
  id: "php",
  name: "PHP",
  family: "web",
  year: 1995,
  creators: "Rasmus Lerdorf",
  paradigms: [
    "procedural",
    "object-oriented"
  ],
  typing: "dynamic with optional enforced type declarations",
  usedFor: [
    "server-rendered websites",
    "web APIs",
    "content management"
  ],
  tagline: "Trace a server request from parsed input through domain code to an HTTP response.",
  hello: {
    lang: "php",
    code: "<?php\necho \"Hello\\n\";"
  },
  visual: "http-lifecycle",
  stages: [
    {
      level: "foundation",
      title: "A request-sized script",
      goal: "Run PHP from the CLI and render simple text.",
      lessons: [
        {
          id: "enter-php-mode",
          title: "Enter PHP mode",
          summary: "PHP executes statements inside an opening PHP tag. Pure PHP files usually omit the closing tag.",
          topics: [
            "opening tag",
            "echo"
          ],
          snippet: {
            lang: "php",
            code: "<?php\necho 6 * 7, PHP_EOL;"
          }
        },
        {
          id: "name-a-scalar",
          title: "Name a scalar",
          summary: "Variable names begin with a dollar sign. A dot concatenates strings.",
          topics: [
            "variables",
            "concatenation"
          ],
          snippet: {
            lang: "php",
            code: "<?php\n$pin = 3;\necho 'pin-' . $pin;"
          }
        },
        {
          id: "use-an-ordered-map",
          title: "Use an ordered map",
          summary: "A PHP array supports integer and string keys in insertion order. Foreach exposes both the key and the value.",
          topics: [
            "arrays",
            "foreach"
          ],
          snippet: {
            lang: "php",
            code: "<?php\nforeach (['adc' => 3] as $key => $value) { echo \"$key=$value\\n\"; }"
          }
        },
        {
          id: "compare-without-coercion",
          title: "Compare without coercion",
          summary: "Form inputs commonly arrive as strings. Compare deliberately after validating and converting the input.",
          topics: [
            "strict equality",
            "request strings"
          ]
        }
      ],
      checkpoint: "Complete the pantry tally project. Verify repeated names."
    },
    {
      level: "core",
      title: "Explicit input boundaries",
      goal: "Turn request data into validated values and safe output.",
      lessons: [
        {
          id: "type-a-function",
          title: "Type a function",
          summary: "Strict scalar argument checking depends on the calling file. A return declaration documents and checks the result.",
          topics: [
            "strict_types",
            "scalar declarations"
          ],
          snippet: {
            lang: "php",
            code: "<?php\ndeclare(strict_types=1);\nfunction twice(int $n): int { return 2 * $n; }"
          }
        },
        {
          id: "escape-html-text",
          title: "Escape HTML text",
          summary: "Encode text for its output context. For HTML text nodes, htmlspecialchars preserves literal angle brackets as text.",
          topics: [
            "htmlspecialchars",
            "UTF-8"
          ],
          snippet: {
            lang: "php",
            code: "<?php\necho htmlspecialchars('<pin>', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');"
          }
        },
        {
          id: "construct-a-value-object",
          title: "Construct a value object",
          summary: "Constructor promotion declares and initializes a property together. Readonly fields help protect value objects from reassignment.",
          topics: [
            "constructor promotion",
            "readonly"
          ],
          snippet: {
            lang: "php",
            code: "<?php\nfinal class Pin { public function __construct(public readonly int $id) {} }"
          }
        },
        {
          id: "validate-request-fields",
          title: "Validate request fields",
          summary: "Missing input and invalid input need different handling. Translate validated fields to domain values before invoking application logic.",
          topics: [
            "null coalescing",
            "filter functions"
          ]
        }
      ],
      checkpoint: "Complete the reservation ledger project. Test a conflicting request."
    },
    {
      level: "advanced",
      title: "Reliable persistence",
      goal: "Handle transactions, streams and exceptions across a request.",
      lessons: [
        {
          id: "stream-with-yield",
          title: "Stream with yield",
          summary: "A generator yields values without storing the whole sequence. Iterate once over large inputs to bound memory.",
          topics: [
            "generators",
            "iterable"
          ],
          snippet: {
            lang: "php",
            code: "<?php\nfunction pins(): iterable { yield 2; yield 5; }"
          }
        },
        {
          id: "bind-query-values",
          title: "Bind query values",
          summary: "Bind values through placeholders when executing SQL. Select permitted column names separately because placeholders represent values.",
          topics: [
            "PDO",
            "prepared statements"
          ]
        },
        {
          id: "group-a-transaction",
          title: "Group a transaction",
          summary: "Commit related changes together. Roll back on failure and report errors at the request boundary.",
          topics: [
            "PDO transactions",
            "Throwable"
          ]
        },
        {
          id: "autoload-names",
          title: "Autoload names",
          summary: "Composer maps namespace prefixes to directories. Match class names and paths so the autoloader can resolve them.",
          topics: [
            "namespaces",
            "PSR-4"
          ]
        }
      ],
      checkpoint: "Complete the middleware timing log project. Check failed requests."
    },
    {
      level: "expert",
      title: "Operate a PHP application",
      goal: "Package dependencies and diagnose production worker behavior.",
      lessons: [
        {
          id: "understand-worker-lifetime",
          title: "Understand worker lifetime",
          summary: "A worker process handles multiple requests. Distinguish request-scoped variables from process-level resources and shared caches.",
          topics: [
            "PHP-FPM",
            "request lifecycle"
          ]
        },
        {
          id: "inspect-opcode-caching",
          title: "Inspect opcode caching",
          summary: "OPcache retains compiled script bytecode. Coordinate invalidation and worker reloads with a release.",
          topics: [
            "OPcache",
            "deployment"
          ]
        },
        {
          id: "profile-endpoints",
          title: "Profile endpoints",
          summary: "Instrument request phases and query counts. A slow repeated query may dominate time spent in PHP code.",
          topics: [
            "wall time",
            "database queries"
          ]
        },
        {
          id: "test-package-contracts",
          title: "Test package contracts",
          summary: "Lock application dependencies for reproducible builds. Run integration tests from a clean install with representative PHP extensions.",
          topics: [
            "Composer",
            "PHPUnit"
          ],
          snippet: {
            lang: "php",
            code: "<?php\ninterface Clock { public function now(): DateTimeImmutable; }"
          }
        }
      ],
      checkpoint: "Complete the versioned publishing engine project. Load-test a scheduled release."
    }
  ],
  projects: [
    {
      id: "cli-badge-printer",
      title: "CLI badge printer",
      level: "foundation",
      pitch: "Turn command-line names into aligned badges.",
      skills: [
        "strings",
        "arguments"
      ],
      milestones: [
        "Read arguments",
        "Format widths",
        "Handle missing names"
      ]
    },
    {
      id: "pantry-tally",
      title: "Pantry tally",
      level: "foundation",
      pitch: "Count ingredients by normalized name.",
      skills: [
        "arrays",
        "foreach"
      ],
      milestones: [
        "Normalize inputs",
        "Aggregate counts",
        "Verify repeated names"
      ]
    },
    {
      id: "html-specimen-cards",
      title: "HTML specimen cards",
      level: "core",
      pitch: "Render user-entered observations as readable cards.",
      skills: [
        "escaping",
        "templates"
      ],
      milestones: [
        "Validate fields",
        "Escape text",
        "Render a literal angle bracket"
      ]
    },
    {
      id: "reservation-ledger",
      title: "Reservation ledger",
      level: "core",
      pitch: "Reserve workshop benches without double-booking a slot.",
      skills: [
        "PDO",
        "transactions"
      ],
      milestones: [
        "Create constraints",
        "Save a reservation",
        "Test a conflicting request"
      ]
    },
    {
      id: "generator-export-tool",
      title: "Generator export tool",
      level: "advanced",
      pitch: "Export large query results as a streamed CSV file.",
      skills: [
        "generators",
        "CSV"
      ],
      milestones: [
        "Page through rows",
        "Emit CSV",
        "Measure peak memory"
      ]
    },
    {
      id: "middleware-timing-log",
      title: "Middleware timing log",
      level: "advanced",
      pitch: "Track nested request phases through reusable middleware.",
      skills: [
        "interfaces",
        "request lifecycle"
      ],
      milestones: [
        "Define handlers",
        "Record timings",
        "Check failed requests"
      ]
    },
    {
      id: "offline-first-collection-api",
      title: "Offline-first collection API",
      level: "expert",
      pitch: "Accept repeated field uploads without duplicating records.",
      skills: [
        "PDO",
        "idempotency"
      ],
      milestones: [
        "Define upload keys",
        "Commit atomically",
        "Replay interrupted batches"
      ]
    },
    {
      id: "versioned-publishing-engine",
      title: "Versioned publishing engine",
      level: "expert",
      pitch: "Serve reviewed revisions with scheduled publication and cache invalidation.",
      skills: [
        "Composer",
        "caching"
      ],
      milestones: [
        "Model revisions",
        "Render immutable snapshots",
        "Load-test a scheduled release"
      ]
    }
  ],
  books: [
    {
      title: "PHP Objects, Patterns, and Practice",
      author: "Matt Zandstra",
      kind: "book"
    },
    {
      title: "Modern PHP",
      author: "Josh Lockhart",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "PHP manual",
      url: "https://www.php.net/manual/en/",
      kind: "docs",
      free: true
    },
    {
      title: "Exercism PHP track",
      url: "https://exercism.org/tracks/php",
      kind: "practice",
      free: true
    }
  ]
};
