import type { Language } from '../schema';

export const language: Language = {
  id: "smalltalk",
  name: "Smalltalk",
  family: "legacy",
  year: 1972,
  creators: "Alan Kay, Dan Ingalls, Adele Goldberg and the Xerox PARC team",
  paradigms: ["object-oriented", "reflective"],
  typing: "dynamic, strong",
  usedFor: ["live programming", "domain modeling"],
  tagline: "Inspect live objects and change their behavior while the image is running.",
  hello: {
    lang: "smalltalk",
    code: "Transcript show: 'Hello!'; cr."
  },
  visual: "vm-bytecode",
  stages: [
    {
      level: "foundation",
      title: "Messages in a Pharo playground",
      goal: "Evaluate a message send and inspect its receiver and result.",
      lessons: [
        {
          id: "send-a-unary-message",
          title: "Send a unary message",
          summary: "The receiver appears before its message. A unary selector takes no additional arguments.",
          topics: ["receivers", "selectors"],
          snippet: {
            lang: "smalltalk",
            code: "'west' asUppercase"
          }
        },
        {
          id: "read-binary-precedence",
          title: "Read binary precedence",
          summary: "Binary messages share a precedence level and associate left to right. Parentheses change the order explicitly.",
          topics: ["binary messages", "precedence"],
          snippet: {
            lang: "smalltalk",
            code: "3 + 4 * 2"
          }
        },
        {
          id: "use-keyword-selectors",
          title: "Use keyword selectors",
          summary: "The parts of a keyword message together name one selector. Each keyword introduces its corresponding argument.",
          topics: ["keyword messages", "arguments"],
          snippet: {
            lang: "smalltalk",
            code: "'station' copyFrom: 1 to: 3"
          }
        },
        {
          id: "cascade-to-a-receiver",
          title: "Cascade to a receiver",
          summary: "A semicolon sends another message to the same receiver. yourself returns that receiver after a series of changes.",
          topics: ["cascades", "yourself"],
          snippet: {
            lang: "smalltalk",
            code: "OrderedCollection new add: 3; add: 5; yourself"
          }
        }
      ],
      checkpoint: "Predict a mixed expression and inspect each intermediate result."
    },
    {
      level: "core",
      title: "Blocks and collections",
      goal: "Express a transformation through the collection protocol.",
      lessons: [
        {
          id: "evaluate-a-block",
          title: "Evaluate a block",
          summary: "A block defers an expression and closes over its lexical environment. value: supplies its argument.",
          topics: ["blocks", "closures"],
          snippet: {
            lang: "smalltalk",
            code: "[ :n | n squared ] value: 4"
          }
        },
        {
          id: "transform-with-collect",
          title: "Transform with collect",
          summary: "Collections implement enumeration messages. collect: returns transformed elements while select: keeps matching inputs.",
          topics: ["collect:", "select:"],
          snippet: {
            lang: "smalltalk",
            code: "#(1 2 3 4) select: [ :n | n even ]"
          }
        },
        {
          id: "accumulate-with-inject",
          title: "Accumulate with inject",
          summary: "inject:into: threads an accumulator through the elements. Its initial value also defines the answer for an empty collection.",
          topics: ["inject:into:", "fold"],
          snippet: {
            lang: "smalltalk",
            code: "#(2 3 4) inject: 0 into: [ :sum :each | sum + each ]"
          }
        },
        {
          id: "look-up-a-missing-key",
          title: "Look up a missing key",
          summary: "A dictionary can evaluate a fallback block for an absent key. Delay the fallback so successful lookups skip that work.",
          topics: ["Dictionary", "at:ifAbsent:"],
          snippet: {
            lang: "smalltalk",
            code: "Dictionary new at: #zone ifAbsent: [ 0 ]"
          }
        }
      ],
      checkpoint: "Compute a filtered total and test it on an empty collection."
    },
    {
      level: "advanced",
      title: "Develop inside an image",
      goal: "Build and test collaborating domain objects in Pharo.",
      lessons: [
        {
          id: "separate-class-and-instance-sides",
          title: "Separate class and instance sides",
          summary: "Classes are objects that receive messages too. Use a class-side constructor to establish valid instance state.",
          topics: ["metaclasses", "instance variables", "constructors"]
        },
        {
          id: "specify-behavior-in-sunit",
          title: "Specify behavior in SUnit",
          summary: "A TestCase method can express a precise message-level expectation. Run it after refactoring to preserve the protocol.",
          topics: ["TestCase", "assert:equals:"],
          snippet: {
            lang: "smalltalk",
            code: "testSquare\n    self assert: 4 squared equals: 16"
          }
        },
        {
          id: "handle-an-exception",
          title: "Handle an exception",
          summary: "A handler block can recover from selected exceptions. Use ensure: for cleanup even if the protected operation signals.",
          topics: ["on:do:", "ensure:"],
          snippet: {
            lang: "smalltalk",
            code: "[ 1 / 0 ] on: ZeroDivide do: [ :err | #undefined ]"
          }
        },
        {
          id: "inspect-live-collaborators",
          title: "Inspect live collaborators",
          summary: "The inspector reveals object identity and references. Follow a changing object through its senders to locate unintended sharing.",
          topics: ["inspector", "senders", "debugger"]
        }
      ],
      checkpoint: "Add an SUnit test, fix its failure in the debugger and save the package."
    },
    {
      level: "expert",
      title: "Ship a reproducible image",
      goal: "Turn live development changes into a loadable tested application.",
      lessons: [
        {
          id: "trace-lookup",
          title: "Trace lookup",
          summary: "A send starts lookup at the receiver's class and follows its superclass chain. Compiled methods contain bytecodes executed by the VM.",
          topics: ["method dictionaries", "bytecode", "VM"]
        },
        {
          id: "choose-identity-or-equality",
          title: "Choose identity or equality",
          summary: "IdentityDictionary keys use identity while Dictionary uses equality and hashing. Keep equal keys consistent with hash across the object's lifetime.",
          topics: ["==", "=", "hash"]
        },
        {
          id: "profile-message-traffic",
          title: "Profile message traffic",
          summary: "A high send count can point to repeated collection traversal. Inspect a TimeProfiler sample and measure the cost of intermediate collections.",
          topics: ["TimeProfiler", "allocation", "enumeration"]
        },
        {
          id: "version-the-package",
          title: "Version the package",
          summary: "An image snapshot includes development state beyond the package. Use Iceberg and a baseline to reproduce a load into another image.",
          topics: ["Iceberg", "Metacello", "baselines"]
        }
      ],
      checkpoint: "Load the package in a clean image and profile the same workload before and after tuning."
    }
  ],
  projects: [
    {
      id: "message-precedence-cards",
      title: "Message precedence cards",
      level: "foundation",
      pitch: "Predict and reveal message-send results.",
      skills: ["playground", "precedence"],
      milestones: ["Collect sample expressions", "Explain each evaluation order"]
    },
    {
      id: "transcript-receipt",
      title: "Transcript receipt",
      level: "foundation",
      pitch: "Print a formatted receipt through cascaded messages.",
      skills: ["cascades", "blocks"],
      milestones: ["Build line items", "Add the final total"]
    },
    {
      id: "collection-query-browser",
      title: "Collection query browser",
      level: "core",
      pitch: "Explore a catalog using collection selectors.",
      skills: ["collections", "dictionaries"],
      milestones: ["Filter by category", "Group the result by owner"]
    },
    {
      id: "sunit-money-model",
      title: "SUnit money model",
      level: "core",
      pitch: "Model money values with explicit currencies.",
      skills: ["objects", "SUnit"],
      milestones: ["Test same-currency addition", "Reject an invalid sum"]
    },
    {
      id: "live-transit-inspector",
      title: "Live transit inspector",
      level: "advanced",
      pitch: "Inspect changing vehicle objects in an image.",
      skills: ["Pharo", "inspection"],
      milestones: ["Create collaborating objects", "Add a custom inspector view"]
    },
    {
      id: "undoable-drawing-commands",
      title: "Undoable drawing commands",
      level: "advanced",
      pitch: "Implement edits as reversible message objects.",
      skills: ["polymorphism", "collections"],
      milestones: ["Add command history", "Replay and undo a drawing"]
    },
    {
      id: "image-migration-workbench",
      title: "Image migration workbench",
      level: "expert",
      pitch: "Migrate live domain objects between two model versions.",
      skills: ["reflection", "SUnit", "Metacello"],
      milestones: ["Create a versioned fixture", "Verify object identity after migration", "Publish a clean-image reproduction"]
    },
    {
      id: "interactive-score-editor",
      title: "Interactive score editor",
      level: "expert",
      pitch: "Edit and replay a score while inspecting its live objects.",
      skills: ["Morphic", "VM profiling", "Iceberg"],
      milestones: ["Design a note protocol", "Build a Morphic editor", "Profile playback and ship an installable package"]
    }
  ],
  books: [
    {
      title: "Smalltalk-80: The Language and Its Implementation",
      author: "Adele Goldberg and David Robson",
      kind: "book"
    },
    {
      title: "Smalltalk Best Practice Patterns",
      author: "Kent Beck",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Pharo documentation",
      kind: "docs",
      url: "https://pharo.org/documentation",
      free: true
    },
    {
      title: "Pharo MOOC",
      kind: "course",
      url: "https://mooc.pharo.org/",
      free: true
    }
  ]
};
