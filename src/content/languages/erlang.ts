import type { Language } from '../schema';

export const language: Language = {
  id: "erlang",
  name: "Erlang",
  family: "functional",
  year: 1986,
  creators: "Joe Armstrong, Robert Virding and Mike Williams",
  paradigms: ["functional", "concurrent"],
  typing: "dynamic, strong",
  usedFor: ["telecom systems", "message brokers"],
  tagline: "Build independent processes that communicate by exchanging ordinary terms.",
  hello: {
    lang: "erlang",
    code: "io:format(\"Hello!~n\")."
  },
  visual: "concurrency-threads",
  stages: [
    {
      level: "foundation",
      title: "Terms at the shell",
      goal: "Read and match a message in the Erlang shell.",
      lessons: [
        {
          id: "finish-an-expression",
          title: "Finish an expression",
          summary: "The shell evaluates an expression after its terminating period. Use div and rem to distribute samples into buckets.",
          topics: ["shell", "integer arithmetic"],
          snippet: {
            lang: "erlang",
            code: "17 div 4."
          }
        },
        {
          id: "match-a-term",
          title: "Match a term",
          summary: "Capitalized names bind once within a clause. Matching the same name twice checks equality.",
          topics: ["variables", "tuples"],
          snippet: {
            lang: "erlang",
            code: "{ok, Value} = {ok, 42}."
          }
        },
        {
          id: "split-a-list",
          title: "Split a list",
          summary: "A nonempty list separates into a head and tail. Handle the empty list separately when consuming a sequence.",
          topics: ["cons cells", "patterns"],
          snippet: {
            lang: "erlang",
            code: "[First | Rest] = [red, green, blue]."
          }
        },
        {
          id: "distinguish-atoms-and-binaries",
          title: "Distinguish atoms and binaries",
          summary: "Atoms label a fixed vocabulary of states. Keep externally supplied text as binaries so input cannot grow the atom table.",
          topics: ["atoms", "binaries"],
          snippet: {
            lang: "erlang",
            code: "{station, <<\"north\">>}."
          }
        }
      ],
      checkpoint: "Extract a station ID and reading from a tagged tuple."
    },
    {
      level: "core",
      title: "Functions in modules",
      goal: "Compile a module that transforms structured readings.",
      lessons: [
        {
          id: "select-a-clause",
          title: "Select a clause",
          summary: "Clauses of a function share a name and arity. A guard can distinguish valid counts from other terms.",
          topics: ["guards", "arity"],
          snippet: {
            lang: "erlang",
            code: "count(N) when is_integer(N), N >= 0 -> {ok, N};\ncount(_) -> invalid."
          }
        },
        {
          id: "filter-by-comprehension",
          title: "Filter by comprehension",
          summary: "A generator supplies candidate elements and a qualifier retains matches. The expression before the double bar builds the output.",
          topics: ["lists", "generators"],
          snippet: {
            lang: "erlang",
            code: "[N*N || N <- [1,2,3,4], N rem 2 =:= 0]."
          }
        },
        {
          id: "update-a-map",
          title: "Update a map",
          summary: "Use an association update to insert a key. An exact update requires the key to exist already.",
          topics: ["maps", "map patterns"],
          snippet: {
            lang: "erlang",
            code: "#{site => east, count => 3}."
          }
        },
        {
          id: "decode-binary-fields",
          title: "Decode binary fields",
          summary: "Match widths in bits and state byte order explicitly. Keep the remaining payload as a binary for the next decoding step.",
          topics: ["bit syntax", "endianness"],
          snippet: {
            lang: "erlang",
            code: "<<N:16/big, Rest/binary>> = <<0,7,42>>."
          }
        }
      ],
      checkpoint: "Compile a classifier and exercise every function clause from the shell."
    },
    {
      level: "advanced",
      title: "Process protocols",
      goal: "Build a worker whose mailbox has a documented message protocol.",
      lessons: [
        {
          id: "correlate-replies",
          title: "Correlate replies",
          summary: "Create a distinct reference for each request. Match the same reference when receiving a reply.",
          topics: ["make_ref", "selective receive"],
          snippet: {
            lang: "erlang",
            code: "Ref = make_ref(), self() ! {Ref, ok}, receive {Ref, R} -> R end."
          }
        },
        {
          id: "loop-with-state",
          title: "Loop with state",
          summary: "A process carries its next state as an argument to a tail call. Keep its receive clauses short to avoid delaying other requests.",
          topics: ["tail recursion", "receive loops"]
        },
        {
          id: "observe-exits",
          title: "Observe exits",
          summary: "A monitor delivers a DOWN message to its observer. Compare this one-way notification with the fate sharing of a link.",
          topics: ["monitor", "links", "DOWN"]
        },
        {
          id: "adopt-gen-server",
          title: "Adopt gen_server",
          summary: "Separate public request functions from server callbacks. Model the value returned to the caller independently of the next server state.",
          topics: ["gen_server", "call", "cast"]
        }
      ],
      checkpoint: "Write a caller that detects when its worker exits before replying."
    },
    {
      level: "expert",
      title: "OTP in operation",
      goal: "Diagnose and recover a running OTP application.",
      lessons: [
        {
          id: "shape-a-supervision-tree",
          title: "Shape a supervision tree",
          summary: "Choose a strategy based on dependencies between children. Bound repeated restarts so persistent faults reach the next supervisor.",
          topics: ["restart intensity", "child specifications"]
        },
        {
          id: "inspect-beam-memory",
          title: "Inspect BEAM memory",
          summary: "Processes collect their own heaps while large binaries can be shared. Measure retained binaries when a small slice outlives its frame.",
          topics: ["process_info", "binary references", "garbage collection"]
        },
        {
          id: "test-message-ordering",
          title: "Test message ordering",
          summary: "Messages from one sender preserve their ordering to one receiver. Exercise multiple senders and monitor events in Common Test.",
          topics: ["Common Test", "tracing", "mailboxes"]
        },
        {
          id: "package-applications",
          title: "Package applications",
          summary: "An application resource file declares modules and dependencies. Use release tooling to start them in order on a fresh node.",
          topics: ["rebar3", "relx", "application controller"]
        }
      ],
      checkpoint: "Package a release with rebar3 and demonstrate recovery with a Common Test scenario."
    }
  ],
  projects: [
    {
      id: "tuple-sorter",
      title: "Tuple sorter",
      level: "foundation",
      pitch: "Classify tagged station reports.",
      skills: ["tuples", "patterns"],
      milestones: ["Define three tags", "Group a mixed fixture"]
    },
    {
      id: "binary-postcard",
      title: "Binary postcard",
      level: "foundation",
      pitch: "Decode a tiny weather postcard format.",
      skills: ["bit syntax", "binaries"],
      milestones: ["Read its length byte", "Reject a truncated postcard"]
    },
    {
      id: "term-journal",
      title: "Term journal",
      level: "core",
      pitch: "Store Erlang terms for replay.",
      skills: ["terms", "file IO"],
      milestones: ["Write printable records", "Read them with file:consult"]
    },
    {
      id: "directory-census",
      title: "Directory census",
      level: "core",
      pitch: "Count extensions across nested folders.",
      skills: ["recursion", "maps"],
      milestones: ["Traverse a fixture", "Report unreadable entries"]
    },
    {
      id: "mailbox-chess-clock",
      title: "Mailbox chess clock",
      level: "advanced",
      pitch: "Coordinate turns between two clock processes.",
      skills: ["receive", "monotonic time"],
      milestones: ["Tag turn messages", "Resolve a timeout in a test"]
    },
    {
      id: "connection-lobby",
      title: "Connection lobby",
      level: "advanced",
      pitch: "Track clients in an OTP process.",
      skills: ["gen_server", "monitors"],
      milestones: ["Monitor arrivals", "Prune dead clients"]
    },
    {
      id: "durable-dispatch-broker",
      title: "Durable dispatch broker",
      level: "expert",
      pitch: "Route queued jobs to monitored consumers with explicit acknowledgement.",
      skills: ["OTP", "disk_log", "supervision"],
      milestones: ["Specify delivery semantics", "Recover unacknowledged jobs", "Publish a failure-injection test run"]
    },
    {
      id: "rolling-station-collector",
      title: "Rolling station collector",
      level: "expert",
      pitch: "Deliver a multi-node collector that tolerates a station disconnect.",
      skills: ["distribution", "releases", "Common Test"],
      milestones: ["Design per-station supervisors", "Reconcile replayed readings", "Package two nodes and record a reconnect drill"]
    }
  ],
  books: [
    {
      title: "Programming Erlang",
      author: "Joe Armstrong",
      kind: "book"
    },
    {
      title: "Learn You Some Erlang for Great Good!",
      author: "Fred Hébert",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Erlang documentation",
      kind: "docs",
      url: "https://www.erlang.org/doc/",
      free: true
    },
    {
      title: "Exercism Erlang track",
      kind: "practice",
      url: "https://exercism.org/tracks/erlang",
      free: true
    }
  ]
};
