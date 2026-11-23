import type { Language } from '../schema';

export const language: Language = {
  id: "cobol",
  name: "COBOL",
  family: "legacy",
  year: 1959,
  creators: "CODASYL Short Range Committee",
  paradigms: ["procedural", "record-oriented"],
  typing: "static, picture-based",
  usedFor: ["batch accounting", "record processing"],
  tagline: "Follow a business record from its byte layout through decimal arithmetic to a reconciled report.",
  hello: {
    lang: "cobol",
    code: "       identification division.\n       program-id. hello-world.\n       procedure division.\n           display \"Hello!\"\n           stop run."
  },
  visual: "data-pipeline",
  stages: [
    {
      level: "foundation",
      title: "Records and pictures",
      goal: "Describe a business record and display its fields in free-format COBOL.",
      lessons: [
        {
          id: "locate-the-divisions",
          title: "Locate the divisions",
          summary: "Identification names the program and procedure contains executable statements. Data declarations belong in the data division before the procedure.",
          topics: ["divisions", "GnuCOBOL free format"],
          snippet: {
            lang: "cobol",
            code: "identification division.\nprogram-id. greeting.\nprocedure division.\n    display \"Ready\"\n    stop run."
          }
        },
        {
          id: "describe-text-fields",
          title: "Describe text fields",
          summary: "PIC X reserves character positions. Moving a shorter alphanumeric value fills the remaining positions with spaces.",
          topics: ["PICTURE", "alphanumeric"],
          snippet: {
            lang: "cobol",
            code: "01 station-code pic x(4) value \"NW\"."
          }
        },
        {
          id: "represent-decimal-scale",
          title: "Represent decimal scale",
          summary: "V marks an implied decimal point without storing punctuation. A numeric-edited field adds punctuation for a report.",
          topics: ["PIC 9", "implied decimal"],
          snippet: {
            lang: "cobol",
            code: "01 unit-price pic 9(3)v99 value 12.50."
          }
        },
        {
          id: "group-related-fields",
          title: "Group related fields",
          summary: "A level 01 group contains subordinate entries at larger level numbers. A group move treats the entire group as one alphanumeric item.",
          topics: ["level numbers", "group items"],
          snippet: {
            lang: "cobol",
            code: "01 item-record.\n   05 item-code pic x(4).\n   05 item-count pic 9(3)."
          }
        }
      ],
      checkpoint: "Print an item code and a correctly scaled price from working storage."
    },
    {
      level: "core",
      title: "Batch control flow",
      goal: "Process a sequence of records with explicit control flow.",
      lessons: [
        {
          id: "name-a-condition",
          title: "Name a condition",
          summary: "A level 88 gives a field value a readable condition name. Setting the condition true moves its associated value to the parent.",
          topics: ["condition names", "88 levels"],
          snippet: {
            lang: "cobol",
            code: "01 run-state pic x value \"R\".\n   88 running value \"R\".\n   88 finished value \"F\"."
          }
        },
        {
          id: "dispatch-with-evaluate",
          title: "Dispatch with EVALUATE",
          summary: "EVALUATE groups several alternatives in one statement. WHEN OTHER provides an explicit path for an unknown record type.",
          topics: ["evaluate", "when other"],
          snippet: {
            lang: "cobol",
            code: "evaluate true\n    when running display \"Reading\"\n    when other display \"Stopped\"\nend-evaluate"
          }
        },
        {
          id: "repeat-a-paragraph",
          title: "Repeat a paragraph",
          summary: "PERFORM UNTIL checks its condition before each iteration by default. Ensure the read or update in the paragraph can change that condition.",
          topics: ["perform until", "paragraphs"],
          snippet: {
            lang: "cobol",
            code: "perform until finished\n    perform read-next-record\nend-perform"
          }
        },
        {
          id: "check-decimal-overflow",
          title: "Check decimal overflow",
          summary: "A receiving picture limits how many integer digits fit. ON SIZE ERROR keeps overflow from silently changing the intended result.",
          topics: ["compute", "rounded", "on size error"],
          snippet: {
            lang: "cobol",
            code: "compute unit-price rounded = unit-price * 1.05\n    on size error display \"Price out of range\"\nend-compute"
          }
        }
      ],
      checkpoint: "Produce separate counts for accepted and rejected input rows."
    },
    {
      level: "advanced",
      title: "Files and interfaces",
      goal: "Define a record contract shared by a batch reader and its clients.",
      lessons: [
        {
          id: "track-file-status",
          title: "Track file status",
          summary: "Attach a two-character status field to a file. Distinguish normal EOF from open and read errors in the control paragraph.",
          topics: ["SELECT", "FILE STATUS", "FD"]
        },
        {
          id: "search-a-table",
          title: "Search a table",
          summary: "OCCURS defines repeated fields laid out together. SEARCH ALL needs ordered data consistent with the declared key.",
          topics: ["OCCURS", "INDEXED BY", "SEARCH ALL"]
        },
        {
          id: "share-record-layouts",
          title: "Share record layouts",
          summary: "A COPY member inserts a common declaration at compilation. Version changes to field lengths because downstream offsets move.",
          topics: ["copybooks", "record length"]
        },
        {
          id: "call-a-subprogram",
          title: "Call a subprogram",
          summary: "The caller and linkage section must agree on order and representation. Document whether each argument is passed by reference or by content.",
          topics: ["CALL USING", "LINKAGE SECTION"]
        }
      ],
      checkpoint: "Read a sequential fixture and reconcile its trailer count with accepted detail records."
    },
    {
      level: "expert",
      title: "Maintain a batch estate",
      goal: "Change and benchmark a batch job while preserving its file contracts.",
      lessons: [
        {
          id: "inspect-packed-decimal",
          title: "Inspect packed decimal",
          summary: "COMP-3 stores decimal digits in nibbles with a sign nibble. Inspect a known record before converting packed data into display text.",
          topics: ["COMP-3", "sign nibble", "encoding"]
        },
        {
          id: "design-restart-points",
          title: "Design restart points",
          summary: "Persist a checkpoint only when its associated output is durable. Rehearse interruption between input consumption and output commitment.",
          topics: ["checkpoints", "control totals", "idempotence"]
        },
        {
          id: "choose-an-access-path",
          title: "Choose an access path",
          summary: "Sequential processing suits sorted runs and full scans. Measure indexed lookup against a sorted merge for the expected input mix.",
          topics: ["indexed files", "SORT", "MERGE"]
        },
        {
          id: "build-dialect-fixtures",
          title: "Build dialect fixtures",
          summary: "Compile copybooks and boundary cases with the intended compiler options. Record source format, collating sequence and numeric representation alongside the fixtures.",
          topics: ["GnuCOBOL", "compiler dialects", "regression files"]
        }
      ],
      checkpoint: "Replay archived records and document byte compatibility, restart behavior and totals."
    }
  ],
  projects: [
    {
      id: "address-card-formatter",
      title: "Address card formatter",
      level: "foundation",
      pitch: "Lay out an address as fixed-width fields.",
      skills: ["PIC X", "group items"],
      milestones: ["Declare a group", "Display padded columns"]
    },
    {
      id: "till-line-renderer",
      title: "Till-line renderer",
      level: "foundation",
      pitch: "Format a price and quantity as a receipt line.",
      skills: ["numeric editing", "COMPUTE"],
      milestones: ["Compute a decimal amount", "Move it to an edited field"]
    },
    {
      id: "trailer-verifier",
      title: "Trailer verifier",
      level: "core",
      pitch: "Reconcile a batch trailer against detail rows.",
      skills: ["EVALUATE", "control totals"],
      milestones: ["Count record kinds", "Print discrepancies"]
    },
    {
      id: "inventory-break-report",
      title: "Inventory break report",
      level: "core",
      pitch: "Print subtotals when a sorted department key changes.",
      skills: ["PERFORM", "sequential files"],
      milestones: ["Detect a key break", "Flush the last group"]
    },
    {
      id: "copybook-reader-pair",
      title: "Copybook reader pair",
      level: "advanced",
      pitch: "Share a record between writer and reader programs.",
      skills: ["COPY", "file layouts"],
      milestones: ["Define one copybook", "Compare output bytes with a fixture"]
    },
    {
      id: "ordered-invoice-matcher",
      title: "Ordered invoice matcher",
      level: "advanced",
      pitch: "Match sorted invoices and remittances in one pass.",
      skills: ["merge logic", "FILE STATUS"],
      milestones: ["Advance the smaller key", "Report unmatched tails"]
    },
    {
      id: "restartable-settlement-batch",
      title: "Restartable settlement batch",
      level: "expert",
      pitch: "Process a synthetic ledger with repeatable recovery.",
      skills: ["COMP-3", "batch design", "reconciliation"],
      milestones: ["Specify packed and display layouts", "Add a durable checkpoint", "Compare uninterrupted and resumed output"]
    },
    {
      id: "legacy-conversion-harness",
      title: "Legacy conversion harness",
      level: "expert",
      pitch: "Validate a record-format migration against archived fixtures.",
      skills: ["copybooks", "encoding", "GnuCOBOL"],
      milestones: ["Version both copybooks", "Generate boundary-value records", "Publish byte comparisons and batch timings"]
    }
  ],
  books: [
    {
      title: "Beginning COBOL for Programmers",
      author: "Michael Coughlan",
      kind: "book"
    },
    {
      title: "COBOL for the 21st Century",
      author: "Nancy Stern, Robert A. Stern and James P. Ley",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "GnuCOBOL project documentation",
      kind: "docs",
      url: "https://gnucobol.sourceforge.io/",
      free: true
    },
    {
      title: "Exercism COBOL track",
      kind: "practice",
      url: "https://exercism.org/tracks/cobol",
      free: true
    }
  ]
};
