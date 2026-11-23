import type { Language } from '../schema';

export const language: Language = {
  id: "elixir",
  name: "Elixir",
  family: "functional",
  year: 2011,
  creators: "José Valim",
  paradigms: ["functional", "concurrent"],
  typing: "dynamic, strong",
  usedFor: ["distributed services", "live web interfaces"],
  tagline: "Learn to keep a service responsive while individual workers restart.",
  hello: {
    lang: "elixir",
    code: "IO.puts(\"Hello!\")"
  },
  visual: "concurrency-threads",
  stages: [
    {
      level: "foundation",
      title: "Values in IEx",
      goal: "Evaluate an expression and explain the value it returns.",
      lessons: [
        {
          id: "evaluate-a-reading",
          title: "Evaluate a reading",
          summary: "Enter arithmetic in IEx and inspect its result. Division returns a float even for two integers.",
          topics: ["IEx", "div", "rem"],
          snippet: {
            lang: "elixir",
            code: "div(17, 5)"
          }
        },
        {
          id: "bind-by-matching",
          title: "Bind by matching",
          summary: "A match binds names to pieces of a value. A pinned name requires that piece to equal its earlier value.",
          topics: ["tuples", "pin operator"],
          snippet: {
            lang: "elixir",
            code: "{:ok, n} = {:ok, 12}\n^n = 12"
          }
        },
        {
          id: "inspect-text-as-bytes",
          title: "Inspect text as bytes",
          summary: "A string holds UTF-8 bytes. Compare its storage size with the number of graphemes a reader sees.",
          topics: ["binaries", "graphemes"],
          snippet: {
            lang: "elixir",
            code: "{byte_size(\"é\"), String.length(\"é\")}"
          }
        },
        {
          id: "choose-with-case",
          title: "Choose with case",
          summary: "Match a tagged result against success and error clauses. Cover both shapes before reading the payload.",
          topics: ["case", "atoms"],
          snippet: {
            lang: "elixir",
            code: "case {:ok, 3} do\n  {:ok, n} -> n\n  :missing -> 0\nend"
          }
        }
      ],
      checkpoint: "Decode a tagged temperature reading and print its units."
    },
    {
      level: "core",
      title: "Transform collections",
      goal: "Compose a tested transformation from readings to a report.",
      lessons: [
        {
          id: "enumerate-samples",
          title: "Enumerate samples",
          summary: "Pipe a list through eager transformations. Inspect the intermediate list before reducing it to one value.",
          topics: ["Enum", "captures"],
          snippet: {
            lang: "elixir",
            code: "[1, 2, 3] |> Enum.map(&(&1 * 2)) |> Enum.sum()"
          }
        },
        {
          id: "update-maps",
          title: "Update maps",
          summary: "Store counts under keys that arrive at runtime. Supply an initial count for a previously unseen key.",
          topics: ["maps", "Map.update"],
          snippet: {
            lang: "elixir",
            code: "Map.update(%{}, \"west\", 1, &(&1 + 1))"
          }
        },
        {
          id: "dispatch-with-clauses",
          title: "Dispatch with clauses",
          summary: "Define the same function head for several input shapes. Guards narrow a match before its body runs.",
          topics: ["def", "guards"],
          snippet: {
            lang: "elixir",
            code: "defmodule Gauge do\n  def read(n) when is_integer(n), do: {:ok, n}\n  def read(_), do: :invalid\nend"
          }
        },
        {
          id: "organize-a-mix-project",
          title: "Organize a Mix project",
          summary: "Place public modules under lib and examples under test. An ExUnit assertion makes the expected return shape executable.",
          topics: ["Mix", "ExUnit", "doctests"]
        }
      ],
      checkpoint: "Use ExUnit to check a daily total with missing and negative readings."
    },
    {
      level: "advanced",
      title: "Design OTP workers",
      goal: "Choose which process owns a changing value.",
      lessons: [
        {
          id: "send-a-tagged-message",
          title: "Send a tagged message",
          summary: "A PID is an address for asynchronous delivery. Receive a matching message and leave unrelated traffic in the mailbox.",
          topics: ["send", "receive"],
          snippet: {
            lang: "elixir",
            code: "send(self(), {:sample, 7})\nreceive do\n  {:sample, n} -> n\nend"
          }
        },
        {
          id: "separate-calls-and-casts",
          title: "Separate calls and casts",
          summary: "Put serialized state transitions inside a GenServer. Decide which requests need a reply before their caller can proceed.",
          topics: ["GenServer", "callbacks", "timeouts"]
        },
        {
          id: "place-restart-boundaries",
          title: "Place restart boundaries",
          summary: "A supervisor applies a child specification when a worker exits. Group dependent workers so recovery rebuilds their shared assumptions.",
          topics: ["Supervisor", "child specs", "restart strategies"]
        },
        {
          id: "run-independent-tasks",
          title: "Run independent tasks",
          summary: "Start work outside the caller and await its result. Account for timeouts and the failure link to the spawning process.",
          topics: ["Task", "await", "links"],
          snippet: {
            lang: "elixir",
            code: "Task.async(fn -> Enum.sum(1..100) end) |> Task.await()"
          }
        }
      ],
      checkpoint: "Supervise a counter and demonstrate its documented state after a restart."
    },
    {
      level: "expert",
      title: "Operate a BEAM release",
      goal: "Package and diagnose a supervised application under load.",
      lessons: [
        {
          id: "inspect-scheduler-pressure",
          title: "Inspect scheduler pressure",
          summary: "Distinguish waiting messages from runnable processes. Compare queue length with reductions while a consumer falls behind.",
          topics: ["reductions", "mailboxes", "Observer"]
        },
        {
          id: "choose-ets-ownership",
          title: "Choose ETS ownership",
          summary: "A named table supports concurrent readers. Decide what happens to the table when its owning process exits.",
          topics: ["ETS", "heirs", "access modes"]
        },
        {
          id: "stream-without-retaining-inputs",
          title: "Stream without retaining inputs",
          summary: "A Stream describes work until a consumer enumerates it. Bound the final collection when the source can grow indefinitely.",
          topics: ["Stream", "laziness", "enumeration"],
          snippet: {
            lang: "elixir",
            code: "Stream.iterate(1, &(&1 + 1)) |> Enum.take(3)"
          }
        },
        {
          id: "ship-an-otp-release",
          title: "Ship an OTP release",
          summary: "Assemble a release with Mix and read runtime configuration at startup. Exercise shutdown while requests are still in flight.",
          topics: ["mix release", "runtime.exs", "application lifecycle"]
        }
      ],
      checkpoint: "Run a release against a burst of events and explain mailbox growth from measurements."
    }
  ],
  projects: [
    {
      id: "grapheme-inventory",
      title: "Grapheme inventory",
      level: "foundation",
      pitch: "Count visible symbols in a notebook entry.",
      skills: ["String", "Enum"],
      milestones: ["Compare byte and grapheme counts", "Print a sorted frequency table"]
    },
    {
      id: "tagged-receipt-reader",
      title: "Tagged receipt reader",
      level: "foundation",
      pitch: "Turn register lines into tagged amounts or errors.",
      skills: ["pattern matching", "Integer.parse"],
      milestones: ["Parse one line", "Collect rejected lines with positions"]
    },
    {
      id: "station-rollup",
      title: "Station rollup",
      level: "core",
      pitch: "Aggregate sensor logs by site and day.",
      skills: ["maps", "ExUnit"],
      milestones: ["Group a fixture", "Check totals with ExUnit"]
    },
    {
      id: "lazy-concordance",
      title: "Lazy concordance",
      level: "core",
      pitch: "Index words from a file stream.",
      skills: ["Stream", "File"],
      milestones: ["Tokenize one line", "Stream a multi-file fixture"]
    },
    {
      id: "room-presence-tracker",
      title: "Room presence tracker",
      level: "advanced",
      pitch: "Give each room a supervised membership process.",
      skills: ["Registry", "monitors"],
      milestones: ["Register room names", "Remove disconnected members"]
    },
    {
      id: "thumbnail-work-queue",
      title: "Thumbnail work queue",
      level: "advanced",
      pitch: "Bound the number of simultaneous image jobs.",
      skills: ["Task.Supervisor", "backpressure"],
      milestones: ["Queue mock jobs", "Recover when a worker exits"]
    },
    {
      id: "live-transit-replay",
      title: "Live transit replay",
      level: "expert",
      pitch: "Publish a release that replays recorded arrivals to connected dashboards.",
      skills: ["Phoenix", "PubSub", "OTP"],
      milestones: ["Build a deterministic replay clock", "Stream updates to a Phoenix view", "Measure reconnect behavior during a worker restart"]
    },
    {
      id: "sharded-meter-registry",
      title: "Sharded meter registry",
      level: "expert",
      pitch: "Serve readings by routing meter IDs to supervised owners.",
      skills: ["ETS", "supervision", "releases"],
      milestones: ["Specify shard placement", "Add snapshot recovery", "Publish latency traces from a restart drill"]
    }
  ],
  books: [
    {
      title: "Elixir in Action",
      author: "Saša Jurić",
      kind: "book"
    },
    {
      title: "Programming Elixir 1.6",
      author: "Dave Thomas",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Elixir documentation",
      kind: "docs",
      url: "https://hexdocs.pm/elixir/",
      free: true
    },
    {
      title: "Exercism Elixir track",
      kind: "practice",
      url: "https://exercism.org/tracks/elixir",
      free: true
    }
  ]
};
