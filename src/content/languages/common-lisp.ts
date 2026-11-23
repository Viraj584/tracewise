import type { Language } from '../schema';

export const language: Language = {
  id: "common-lisp",
  name: "Common Lisp",
  family: "functional",
  year: 1984,
  creators: "Common Lisp community, including Guy L. Steele Jr.",
  paradigms: ["functional", "object-oriented", "macro-based"],
  typing: "dynamic, strong",
  usedFor: ["symbolic computation", "extensible applications"],
  tagline: "Extend a running program by defining its vocabulary at the REPL.",
  hello: {
    lang: "common-lisp",
    code: "(format t \"Hello!~%\")"
  },
  visual: "recursion-stack",
  stages: [
    {
      level: "foundation",
      title: "Objects at the REPL",
      goal: "Read, evaluate and print simple Lisp objects.",
      lessons: [
        {
          id: "quote-a-list",
          title: "Quote a list",
          summary: "An unquoted list in expression position normally describes a call or special form. Quote preserves the list as data.",
          topics: ["quote", "symbols"],
          snippet: {
            lang: "common-lisp",
            code: "'(bolt nut washer)"
          }
        },
        {
          id: "walk-cons-cells",
          title: "Walk cons cells",
          summary: "A cons cell has two slots. CAR and CDR expose the first element and remaining list respectively.",
          topics: ["cons", "car", "cdr"],
          snippet: {
            lang: "common-lisp",
            code: "(cdr (cons :red '(:blue)))"
          }
        },
        {
          id: "print-a-result",
          title: "Print a result",
          summary: "FORMAT expands directives embedded in a control string. NIL as its destination returns the resulting string.",
          topics: ["format", "directives"],
          snippet: {
            lang: "common-lisp",
            code: "(format nil \""
          }
        },
        {
          id: "introduce-lexical-bindings",
          title: "Introduce lexical bindings",
          summary: "LET binds locals for its body. LET* allows later initializers to depend on earlier bindings.",
          topics: ["let", "let*"],
          snippet: {
            lang: "common-lisp",
            code: "(let* ((width 3) (area (* width width))) area)"
          }
        }
      ],
      checkpoint: "Print a labeled inventory from a quoted list."
    },
    {
      level: "core",
      title: "Build reusable functions",
      goal: "Define sequence and table operations without tying them to global state.",
      lessons: [
        {
          id: "accept-keyword-arguments",
          title: "Accept keyword arguments",
          summary: "A keyword parameter gives callers a named option. Its default applies when the argument is absent.",
          topics: ["defun", "lambda lists"],
          snippet: {
            lang: "common-lisp",
            code: "(defun scale (n &key (factor 2)) (* n factor))"
          }
        },
        {
          id: "map-a-function-object",
          title: "Map a function object",
          summary: "MAPCAR calls a function on successive list elements. Function quotation selects a function binding.",
          topics: ["function", "mapcar"],
          snippet: {
            lang: "common-lisp",
            code: "(mapcar #'1+ '(2 3 5))"
          }
        },
        {
          id: "distinguish-an-absent-key",
          title: "Distinguish an absent key",
          summary: "GETHASH returns a value and a presence flag. Multiple-value binding preserves that distinction for stored NIL values.",
          topics: ["hash tables", "multiple values"],
          snippet: {
            lang: "common-lisp",
            code: "(multiple-value-list (gethash :x (make-hash-table)))"
          }
        },
        {
          id: "accumulate-with-loop",
          title: "Accumulate with LOOP",
          summary: "LOOP clauses describe iteration and accumulation together. Choose a result clause that matches the desired collection.",
          topics: ["loop", "collect"],
          snippet: {
            lang: "common-lisp",
            code: "(loop for x from 1 to 4 collect (* x x))"
          }
        }
      ],
      checkpoint: "Write a token counter and check repeated keys using a fresh table."
    },
    {
      level: "advanced",
      title: "Extend the language",
      goal: "Design an extension that cooperates with callers and the debugger.",
      lessons: [
        {
          id: "expand-a-macro",
          title: "Expand a macro",
          summary: "DEFMACRO transforms source forms before evaluation. Inspect the expansion to confirm an argument is evaluated exactly once.",
          topics: ["backquote", "macroexpand-1"],
          snippet: {
            lang: "common-lisp",
            code: "(defmacro twice-value (form)\n  (let ((g (gensym)))\n    `(let ((,g ,form)) (+ ,g ,g))))"
          }
        },
        {
          id: "dispatch-generic-functions",
          title: "Dispatch generic functions",
          summary: "CLOS selects applicable methods from argument classes. Method combination lets an extension wrap existing behavior.",
          topics: ["defgeneric", "defmethod", ":around"]
        },
        {
          id: "offer-recovery-restarts",
          title: "Offer recovery restarts",
          summary: "Signal a condition where a problem is detected. An enclosing handler can select a restart established near the failing operation.",
          topics: ["restart-case", "handler-bind"]
        },
        {
          id: "separate-symbol-packages",
          title: "Separate symbol packages",
          summary: "A package controls how names resolve to symbols. Export the extension protocol and keep implementation symbols internal.",
          topics: ["defpackage", "in-package", "export"]
        }
      ],
      checkpoint: "Implement a record importer with a restart that skips one malformed row."
    },
    {
      level: "expert",
      title: "Deliver an image",
      goal: "Build and profile a reproducible Common Lisp application.",
      lessons: [
        {
          id: "describe-a-system",
          title: "Describe a system",
          summary: "ASDF records component dependencies and loading order. Exercise the test operation before saving a runnable image.",
          topics: ["ASDF", "test-op", "SBCL"]
        },
        {
          id: "inspect-compiled-arithmetic",
          title: "Inspect compiled arithmetic",
          summary: "Disassemble a small function and identify calls to generic arithmetic. Verify input bounds before using a specialized declaration.",
          topics: ["disassemble", "fixnum", "declare"],
          snippet: {
            lang: "common-lisp",
            code: "(disassemble (compile nil '(lambda (x) (1+ x))))"
          }
        },
        {
          id: "choose-storage-layouts",
          title: "Choose storage layouts",
          summary: "A specialized array constrains its element representation. Measure allocation when processing a vector of octets versus a general vector.",
          topics: ["simple-array", "element-type", "GC"]
        },
        {
          id: "evolve-live-objects",
          title: "Evolve live objects",
          summary: "Redefining a class can require updating existing instances. Specify how a newly introduced slot gets a meaningful value.",
          topics: ["CLOS", "class redefinition", "update-instance-for-redefined-class"]
        }
      ],
      checkpoint: "Load an ASDF system in a clean SBCL image and measure one compiled hot loop."
    }
  ],
  projects: [
    {
      id: "s-expression-label-printer",
      title: "S-expression label printer",
      level: "foundation",
      pitch: "Format bin labels from list data.",
      skills: ["lists", "format"],
      milestones: ["Read a fixture", "Align quantities with FORMAT"]
    },
    {
      id: "cons-inspector",
      title: "Cons inspector",
      level: "foundation",
      pitch: "Display the head and tail of nested lists.",
      skills: ["cons", "recursion"],
      milestones: ["Trace a proper list", "Recognize a dotted pair"]
    },
    {
      id: "concordance-browser",
      title: "Concordance browser",
      level: "core",
      pitch: "Look up words in a local text collection.",
      skills: ["hash tables", "sequences"],
      milestones: ["Index normalized words", "Show matching line numbers"]
    },
    {
      id: "unit-expression-reader",
      title: "Unit expression reader",
      level: "core",
      pitch: "Evaluate a small arithmetic vocabulary for measurements.",
      skills: ["symbols", "dispatch"],
      milestones: ["Parse a form", "Reject mixed dimensions"]
    },
    {
      id: "recoverable-importer",
      title: "Recoverable importer",
      level: "advanced",
      pitch: "Let an operator correct a malformed field during import.",
      skills: ["conditions", "restarts"],
      milestones: ["Define a condition", "Offer retry and skip restarts"]
    },
    {
      id: "clos-score-engraver",
      title: "CLOS score engraver",
      level: "advanced",
      pitch: "Render musical events through generic methods.",
      skills: ["CLOS", "method combination"],
      milestones: ["Model notes and rests", "Add an alternate renderer"]
    },
    {
      id: "interactive-theorem-notebook",
      title: "Interactive theorem notebook",
      level: "expert",
      pitch: "Rewrite symbolic expressions with named rules.",
      skills: ["macros", "pattern matching", "ASDF"],
      milestones: ["Specify pattern bindings", "Add a step debugger", "Package reproducible proof sessions"]
    },
    {
      id: "image-based-document-engine",
      title: "Image-based document engine",
      level: "expert",
      pitch: "Render structured reports through an extensible backend protocol.",
      skills: ["CLOS", "images", "profiling"],
      milestones: ["Define generic layout operations", "Add a second backend", "Deliver a profiled standalone SBCL executable"]
    }
  ],
  books: [
    {
      title: "Practical Common Lisp",
      author: "Peter Seibel",
      kind: "book"
    },
    {
      title: "On Lisp",
      author: "Paul Graham",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Common Lisp HyperSpec",
      kind: "docs",
      url: "https://www.lispworks.com/documentation/HyperSpec/Front/",
      free: true
    },
    {
      title: "Exercism Common Lisp track",
      kind: "practice",
      url: "https://exercism.org/tracks/common-lisp",
      free: true
    }
  ]
};
