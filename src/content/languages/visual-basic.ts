import type { Language } from '../schema';

export const language: Language = {
  id: "visual-basic",
  name: "Visual Basic",
  family: "dotnet",
  year: 1991,
  creators: "Microsoft",
  paradigms: ["event-driven", "object-oriented"],
  typing: "static with optional late binding",
  usedFor: ["Windows desktop tools", "business applications"],
  tagline: "Study the .NET dialect of Visual Basic through typed records, events and desktop workflows.",
  hello: {
    lang: "vb",
    code: "Module Program\n    Sub Main()\n        System.Console.WriteLine(\"Hello!\")\n    End Sub\nEnd Module"
  },
  visual: "event-loop",
  stages: [
    {
      level: "foundation",
      title: "Expressions in VB.NET",
      goal: "Compile a console module with Option Strict On.",
      lessons: [
        {
          id: "declare-a-local",
          title: "Declare a local",
          summary: "Dim introduces a local variable with an explicit or inferred type. Option Strict restricts implicit narrowing conversions.",
          topics: ["Dim", "As", "Option Strict"],
          snippet: {
            lang: "vb",
            code: "Dim count As Integer = 4"
          }
        },
        {
          id: "format-a-string",
          title: "Format a string",
          summary: "Interpolation embeds a typed expression inside a string. A format component can control how a Decimal value appears.",
          topics: ["interpolation", "Decimal"],
          snippet: {
            lang: "vb",
            code: "Dim fare As Decimal = 2.5D\nConsole.WriteLine($\"{fare:F2}\")"
          }
        },
        {
          id: "parse-with-tryparse",
          title: "Parse with TryParse",
          summary: "TryParse returns a Boolean and writes its parsed value through a ByRef parameter. Branch on success before using the result.",
          topics: ["ByRef", "Integer.TryParse"],
          snippet: {
            lang: "vb",
            code: "Dim n As Integer\nIf Integer.TryParse(\"42\", n) Then Console.WriteLine(n)"
          }
        },
        {
          id: "traverse-an-array",
          title: "Traverse an array",
          summary: "For Each binds one element at a time. Array upper-bound syntax in a declaration differs from the number of elements.",
          topics: ["For Each", "arrays"],
          snippet: {
            lang: "vb",
            code: "For Each name As String In {\"West\", \"East\"}\n    Console.WriteLine(name)\nNext"
          }
        }
      ],
      checkpoint: "Read a quantity and report whether it fits an Integer."
    },
    {
      level: "core",
      title: "Model business records",
      goal: "Compose a typed report from business objects and LINQ queries.",
      lessons: [
        {
          id: "encapsulate-a-property",
          title: "Encapsulate a property",
          summary: "A class groups related data and operations. Auto-implemented properties provide simple accessors for a declared type.",
          topics: ["Class", "Property"],
          snippet: {
            lang: "vb",
            code: "Public Class Fare\n    Public Property Amount As Decimal\nEnd Class"
          }
        },
        {
          id: "distinguish-sub-and-function",
          title: "Distinguish Sub and Function",
          summary: "A Function returns a value its caller can use in an expression. Specify the return type to keep the public contract visible.",
          topics: ["Function", "Return"],
          snippet: {
            lang: "vb",
            code: "Function Gross(net As Decimal) As Decimal\n    Return net * 1.2D\nEnd Function"
          }
        },
        {
          id: "query-a-sequence",
          title: "Query a sequence",
          summary: "LINQ query syntax translates to sequence operations. A deferred query runs when its results are enumerated.",
          topics: ["From", "Where", "Select"],
          snippet: {
            lang: "vb",
            code: "Dim counts = {1, 3, 5}\nDim large = From n In counts Where n > 2 Select n"
          }
        },
        {
          id: "dispose-a-resource",
          title: "Dispose a resource",
          summary: "A Using block ensures disposal even when an exception leaves the body. Scope file handles to the operation that consumes them.",
          topics: ["Using", "IDisposable"],
          snippet: {
            lang: "vb",
            code: "Using reader As New System.IO.StringReader(\"West\")\n    Console.WriteLine(reader.ReadLine())\nEnd Using"
          }
        }
      ],
      checkpoint: "Print a grouped report whose decimal total matches a hand-worked fixture."
    },
    {
      level: "advanced",
      title: "Events and async work",
      goal: "Connect an event-driven interface to cancellable background work.",
      lessons: [
        {
          id: "raise-an-event",
          title: "Raise an event",
          summary: "An event lets a publisher announce a change without knowing its listeners. Keep event arguments small and meaningful.",
          topics: ["Event", "RaiseEvent"],
          snippet: {
            lang: "vb",
            code: "Public Event CountChanged(value As Integer)\nPrivate Sub Notify(value As Integer)\n    RaiseEvent CountChanged(value)\nEnd Sub"
          }
        },
        {
          id: "manage-handlers",
          title: "Manage handlers",
          summary: "AddHandler connects a delegate to an event. Use RemoveHandler when the publisher would otherwise retain a closed subscriber.",
          topics: ["AddHandler", "RemoveHandler", "Handles"]
        },
        {
          id: "await-a-task",
          title: "Await a Task",
          summary: "An Async Function returning Task can propagate completion and failure to its caller. Reserve Async Sub for event signatures that require it.",
          topics: ["Async", "Await", "Task"],
          snippet: {
            lang: "vb",
            code: "Async Function ReadText(path As String) As System.Threading.Tasks.Task(Of String)\n    Return Await System.IO.File.ReadAllTextAsync(path)\nEnd Function"
          }
        },
        {
          id: "expose-an-interface",
          title: "Expose an interface",
          summary: "An Implements clause connects specific members to an interface. Use a fake data provider to test UI decisions without opening a form.",
          topics: ["Interface", "Implements", "dependency injection"]
        }
      ],
      checkpoint: "Load a local file asynchronously and report completion or cancellation to a form."
    },
    {
      level: "expert",
      title: "Maintain a desktop system",
      goal: "Package a VB.NET desktop tool with tested interop and responsive rendering.",
      lessons: [
        {
          id: "locate-boxing-and-late-binding",
          title: "Locate boxing and late binding",
          summary: "A structure copied into Object may be boxed. Inspect IL and compare a generic collection with an Object-based path.",
          topics: ["CLR", "boxing", "Option Strict"]
        },
        {
          id: "control-ui-affinity",
          title: "Control UI affinity",
          summary: "Windows Forms controls belong to their creating thread. Marshal final updates to that thread and bound the frequency of progress events.",
          topics: ["Windows Forms", "SynchronizationContext"]
        },
        {
          id: "isolate-legacy-boundaries",
          title: "Isolate legacy boundaries",
          summary: "COM types can bring optional parameters and runtime binding into a typed application. Wrap a small interface and test its conversions separately.",
          topics: ["COM interop", "ByRef", "Option Strict"]
        },
        {
          id: "publish-reproducibly",
          title: "Publish reproducibly",
          summary: "Record target framework and Windows runtime requirements in the project. Run a clean publish and verify its dependencies on a second machine.",
          topics: ["SDK-style vbproj", "dotnet publish", "NuGet"]
        }
      ],
      checkpoint: "Profile a large import and run the published app against boundary-value fixtures."
    }
  ],
  projects: [
    {
      id: "fixed-point-receipt",
      title: "Fixed-point receipt",
      level: "foundation",
      pitch: "Render prices with predictable decimal formatting.",
      skills: ["Decimal", "formatting"],
      milestones: ["Compute a total", "Check half-unit rounding"]
    },
    {
      id: "station-code-validator",
      title: "Station code validator",
      level: "foundation",
      pitch: "Classify operator-entered station codes.",
      skills: ["String", "TryParse"],
      milestones: ["Normalize whitespace", "Report invalid input"]
    },
    {
      id: "ledger-grouping-report",
      title: "Ledger grouping report",
      level: "core",
      pitch: "Transform typed ledger entries with LINQ.",
      skills: ["LINQ", "classes"],
      milestones: ["Filter a date range", "Verify group totals"]
    },
    {
      id: "streamed-text-index",
      title: "Streamed text index",
      level: "core",
      pitch: "Locate matching lines in local files.",
      skills: ["Using", "IO"],
      milestones: ["Dispose readers", "Report unreadable files"]
    },
    {
      id: "cancellable-import-form",
      title: "Cancellable import form",
      level: "advanced",
      pitch: "Track background imports from a desktop form.",
      skills: ["Async", "Windows Forms"],
      milestones: ["Wire progress events", "Cancel and restart a run"]
    },
    {
      id: "interop-fixture-reader",
      title: "Interop fixture reader",
      level: "advanced",
      pitch: "Wrap an existing COM data source behind an interface.",
      skills: ["COM", "interfaces"],
      milestones: ["Define typed results", "Test a fake adapter"]
    },
    {
      id: "desktop-reconciliation-console",
      title: "Desktop reconciliation console",
      level: "expert",
      pitch: "Review discrepancies between two archived ledgers.",
      skills: ["LINQ", "Tasks", "publishing"],
      milestones: ["Build a tested Decimal matching engine", "Add asynchronous filtering", "Publish a Windows build with large-file timings"]
    },
    {
      id: "event-timeline-inspector",
      title: "Event timeline inspector",
      level: "expert",
      pitch: "Display sessions from a high-volume desktop event log.",
      skills: ["events", "virtual mode", "CLR"],
      milestones: ["Normalize provider events", "Virtualize the visible rows", "Profile allocations and UI-thread latency"]
    }
  ],
  books: [
    {
      title: "Programming Microsoft Visual Basic .NET",
      author: "Francesco Balena",
      kind: "book"
    },
    {
      title: "Visual Basic 2015 Unleashed",
      author: "Alessandro Del Sole",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Microsoft Visual Basic documentation",
      kind: "docs",
      url: "https://learn.microsoft.com/en-us/dotnet/visual-basic/",
      free: true
    },
    {
      title: "Exercism VB.NET track",
      kind: "practice",
      url: "https://exercism.org/tracks/vbnet",
      free: true
    }
  ]
};
