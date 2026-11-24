import type { Language } from '../schema'

export const language: Language = {
  id: 'elixir',
  name: 'Elixir',
  family: 'functional',
  year: 2011,
  creators: 'José Valim',
  paradigms: ['functional', 'concurrent (actor model)', 'fault-tolerant', 'metaprogramming'],
  typing: 'dynamic, strong (with gradual set-theoretic type checks)',
  usedFor: ['fault-tolerant distributed backends', 'real-time Phoenix LiveView web apps', 'high-concurrency messaging and IoT pipelines', 'embedded firmware (Nerves)'],
  tagline: 'Build self-healing, soft-real-time distributed systems atop the battle-tested BEAM virtual machine.',
  hello: {
    lang: 'elixir',
    code: 'IO.puts("Hello from Elixir")',
  },
  visual: 'concurrency-threads',
  related: ['erlang', 'gleam', 'haskell', 'clojure', 'rust'],
  stages: [
    {
      level: 'foundation',
      title: 'IEx, immutability, pattern matching, binaries, and pipelines',
      goal: 'Navigate IEx fluently, match nested immutable data structures, manipulate UTF-8 binaries, and compose clean piped functions.',
      lessons: [
        {
          id: 'iex-immutability-and-atoms',
          title: 'IEx workflow, immutable values, numbers, and the atom-table rule',
          summary:
            'Every value in Elixir is immutable, so functions transform data by returning new structures that share unchanged memory internally. Use IEx helpers (h Enum.map for docs, i val for runtime representation, r Mod to recompile) to explore libraries interactively, noting that / always returns a float while div/2 and rem/2 perform integer math. Never convert untrusted user input with String.to_atom/1 because the BEAM atom table is never garbage collected and crashes the VM once full—always use String.to_existing_atom/1 instead.',
          topics: ['IEx helpers (h, i, v, r, exports)', 'immutability and structural sharing', 'integer div/rem vs float division (/)', 'atoms and the non-GC atom-table limit', 'String.to_existing_atom/1 safety rule'],
          snippet: {
            lang: 'elixir',
            code: 'q = div(17, 5)   # 3\nr = rem(17, 5)   # 2\nf = 17 / 5       # 3.4\nIO.inspect({q, r, f}, label: "division")',
            caption: 'Elixir separates exact integer quotient/remainder (div, rem) from floating-point division (/).',
          },
          practice:
            'Start IEx, inspect the internal representation of an integer, atom, tuple, and UTF-8 string using i/1, and test String.to_existing_atom/1 on both existing and unknown strings.',
        },
        {
          id: 'pattern-matching-and-pin',
          title: 'The match operator (=), destructuring, and the pin operator (^)',
          summary:
            'In Elixir, = is not assignment—it is the match operator that asserts both sides have compatible shapes and binds variables on the left to matching values on the right. Pattern matching destructures tagged tuples ({:ok, body}), list heads ([head | tail]), and partial maps (%{id: id}) cleanly in a single expression. Because Elixir allows variable rebinding by default, prefix an existing variable with the pin operator (^expected) whenever you want to match against its current value instead of rebinding it.',
          topics: ['match operator (=) and MatchError', 'destructuring tuples, lists, and maps', 'ignoring values with _ and _unused', 'variable rebinding vs pin operator (^x)', 'matching identical keys across fields'],
          snippet: {
            lang: 'elixir',
            code: 'expected = 200\n{:ok, %{status: ^expected, body: body}} = {:ok, %{status: 200, body: "pong", ms: 4}}\nIO.puts(body)',
            caption: 'Pinning ^expected verifies status == 200 while ignoring extra map keys like :ms.',
          },
          practice:
            'Write five pattern matches in IEx that extract nested map keys, list heads/tails, and pinned status codes, deliberately triggering a MatchError to read Elixir\'s diagnostics.',
        },
        {
          id: 'lists-tuples-maps-and-keywords',
          title: 'Choosing between linked lists, tuples, maps, and keyword lists',
          summary:
            'Picking the right collection matters on the BEAM: linked lists ([1, 2, 3]) prepend in O(1) via [x | xs] but appending with xs ++ [x] in a loop is O(n^2) because the entire left list copies each step. Tuples ({:ok, val}) sit contiguously in memory for O(1) elem/2 access and fixed-arity returns, maps (%{a: 1}) handle arbitrary dynamic key-value storage with %{m | a: 2} strict updates, and keyword lists ([timeout: 5000]) preserve duplicate ordered option keys.',
          topics: ['linked lists: O(1) prepend vs O(n) append', 'tuples for fixed-size tagged returns', 'maps (%{}) and strict update %{m | k: v}', 'keyword lists for function options', 'Map.get, Map.fetch, Map.update, put_in/update_in'],
          snippet: {
            lang: 'elixir',
            code: 'counts = %{"east" => 1}\ncounts = Map.update(counts, "west", 1, &(&1 + 1))\ncounts = %{counts | "east" => 2}\nIO.inspect(counts)',
            caption: 'The %{map | key => val} syntax raises KeyError on typos, catching misspelled keys immediately.',
          },
          practice:
            'Implement a frequency counter using Map.update/4 and compare building a 10,000-element list by prepending + Enum.reverse against repeated ++ appending.',
        },
        {
          id: 'binaries-utf8-and-bitstrings',
          title: 'UTF-8 binaries, graphemes, bitstring matching, and IO lists',
          summary:
            'Elixir strings ("héllo") are contiguous UTF-8 encoded binaries, distinct from Erlang charlists (~c"hello") which are linked lists of integer codepoints. Always distinguish byte_size/1 from String.length/1 (which counts user-perceived Unicode graphemes like flags or accented letters). Bitstring pattern matching (<<ver::4, flags::4, len::16-big, payload::binary>>) parses network protocols effortlessly, and IO lists (nested lists of binaries/bytes) assemble output buffers in O(1) without intermediate string copying.',
          topics: ['UTF-8 binaries vs charlists (~c"...")', 'byte_size/1 vs String.length/1 graphemes', 'bitstring matching (::integer, ::binary, ::big)', 'IO lists (iodata) zero-copy string building', 'String.split, trim, and Unicode normalization'],
          snippet: {
            lang: 'elixir',
            code: '<<version::4, kind::4, len::16-big, payload::binary-size(len), _rest::binary>> =\n  <<0x12, 0x00, 0x04, "ping">>\nIO.inspect({version, kind, payload})',
            caption: 'Elixir bitstring syntax decodes bit-level protocol headers and variable-length payloads in one match.',
          },
          practice:
            'Write a binary parser matching a 4-byte header (1-byte version, 1-byte type, 2-byte big-endian length) plus UTF-8 payload, and compare byte_size against String.length on emoji text.',
        },
        {
          id: 'modules-clauses-guards-and-pipes',
          title: 'Multi-clause functions, guard expressions, and the pipe operator (|>)',
          summary:
            'Instead of deeply nested if/else branches, idiomatic Elixir dispatches by defining multiple function clauses matched top-to-bottom alongside pure BEAM guard expressions (when is_integer(n) and n > 0). Chain data transformations top-to-bottom with the pipe operator (|>), which inserts the left result as the FIRST argument of the right function—remembering to always use parentheses on piped calls and to design your own module APIs with the primary data structure as the first parameter.',
          topics: ['defmodule, def, defp, and arity (name/2)', 'multi-clause top-to-bottom pattern dispatch', 'guard clauses (when is_binary, map_size, in)', 'pipe operator (|>) first-argument convention', 'default arguments (\\\\) and defguard'],
          snippet: {
            lang: 'elixir',
            code: 'defmodule Reading do\n  def classify(n) when is_number(n) and n < 0, do: {:cold, n}\n  def classify(n) when is_number(n), do: {:normal, n}\n  def classify(_), do: {:error, :invalid}\nend\n\n" -12 " |> String.trim() |> String.to_integer() |> Reading.classify()',
            caption: 'Multi-clause heads with guards and |> pipelines turn step-by-step data flow into clean reading.',
          },
          practice:
            'Write a ReceiptParser module using multi-clause function heads, custom defguard predicates, and a four-stage |> pipeline that cleans, splits, parses, and sums line items.',
        },
        {
          id: 'case-cond-with-and-error-tuples',
          title: 'Control flow with case, cond, with, and tagged error tuples',
          summary:
            'Elixir prefers explicit {:ok, value} and {:error, reason} return values over raising exceptions for expected failures like missing records or invalid input. Use case to match a single value, cond for independent boolean conditions, and with to chain multiple fallible steps cleanly—jumping straight to the else block on the first non-matching clause. Tag each step in a with expression (e.g., {:parse, parse(x)}) when multiple steps can return similar error shapes so your else clause knows exactly which step failed.',
          topics: ['{:ok, val} / {:error, reason} convention', 'case pattern branching vs cond', 'with ... else ... end happy-path pipelines', 'tagging with clauses to disambiguate errors', 'when to raise exceptions vs return {:error, _}'],
          snippet: {
            lang: 'elixir',
            code: 'def load_port(env) do\n  with {:ok, raw} <- Map.fetch(env, "PORT"),\n       {port, ""} <- Integer.parse(raw),\n       true <- port in 1..65535 do\n    {:ok, port}\n  else\n    _ -> {:error, :invalid_port}\n  end\nend',
            caption: 'with flattens multi-step validation into a readable linear sequence without nested cases.',
          },
          practice:
            'Refactor a three-level nested case expression parsing a JSON-like config map into a clean with/else pipeline that returns distinct tagged error tuples for each failure mode.',
        },
      ],
      checkpoint:
        'Build an Elixir script or module that parses a binary-framed sensor log using bitstring matching, multi-clause guarded functions, with pipelines, and iodata formatting with zero String.to_atom calls.',
    },
    {
      level: 'core',
      title: 'Enum/Stream, structs & protocols, recursion, Mix, and ExUnit',
      goal: 'Structure real Mix applications using lazy Streams, structs, protocols, tail recursion, ExUnit/doctests, and static analysis.',
      lessons: [
        {
          id: 'enum-stream-and-comprehensions',
          title: 'Eager Enum vs lazy Stream pipelines and for comprehensions',
          summary:
            'Every Enum function eagerly traverses the entire collection and allocates a new intermediate list—great for small data, wasteful for multi-gigabyte log files. Switch to Stream (File.stream!, Stream.map, Stream.filter, Stream.chunk_every) to compose lazy single-pass pipelines that pull one item at a time into a single Enum sink without retaining whole files in RAM. Master for comprehensions with filters, :into collectables, and :reduce accumulators for expressive matrix or map transformations.',
          topics: ['Enum.map, filter, reduce, group_by, flat_map', 'lazy Stream composition and single-pass execution', 'File.stream!/1 constant-memory file reading', 'Stream.resource/3 for custom external streams', 'for comprehensions with :into and :reduce'],
          snippet: {
            lang: 'elixir',
            code: 'File.stream!("access.log")\n|> Stream.filter(&String.contains?(&1, " 500 "))\n|> Stream.map(&String.trim/1)\n|> Enum.take(5)',
            caption: 'Stream stops reading access.log immediately after finding the fifth HTTP 500 line.',
          },
          practice:
            'Build a word concordance over a large text file using File.stream! and Enum.frequencies/1, comparing peak memory usage against reading the whole file with File.read!.',
        },
        {
          id: 'structs-protocols-and-behaviours',
          title: 'Structs, compile-time protocols, and behaviour contracts',
          summary:
            'Structs (defstruct) build named, compile-time-checked maps with defaults and @enforce_keys, serving as the backbone of domain modeling in Elixir. Understand the difference between Elixir\'s two polymorphism tools: Protocols (defprotocol/defimpl) dispatch dynamically on DATA types (like Enumerable or String.Chars), whereas Behaviours (@callback / @behaviour) define a compile-time-checked interface implemented by interchangeable MODULES (like a PaymentGateway mock vs Stripe adapter).',
          topics: ['defstruct and @enforce_keys domain models', 'struct pattern matching and %Mod{s | k: v}', 'defprotocol and defimpl data-type polymorphism', '@behaviour and @callback module contracts', 'protocol consolidation speedups in releases'],
          snippet: {
            lang: 'elixir',
            code: 'defmodule Metric do\n  @enforce_keys [:name, :value]\n  defstruct [:name, :value, unit: :ms]\nend\n\ndefimpl String.Chars, for: Metric do\n  def to_string(%Metric{name: n, value: v, unit: u}), do: "#{n}=#{v}#{u}"\nend',
            caption: 'Implementing String.Chars lets any Metric struct interpolate cleanly inside "#{metric}".',
          },
          practice:
            'Define a Storage @behaviour with two implementations (InMemory and FileStore) alongside a Metric struct implementing the String.Chars protocol.',
        },
        {
          id: 'recursion-and-tail-call-optimization',
          title: 'Structural recursion, accumulators, and BEAM tail-call optimization',
          summary:
            'Without mutable loop counters, Elixir expresses repetition cleanly through recursion (and Enum/Stream built atop it). When a function\'s very last operation is calling itself directly, the BEAM performs Tail-Call Optimization (TCO), reusing the current stack frame so loops run forever in O(1) stack memory. Remember that building lists with an accumulator prepends in reverse order—finish with Enum.reverse(acc) in O(n), whereas body recursion can actually be competitive for short lists on modern BEAM.',
          topics: ['base case and recursive head/tail decomposition', 'accumulator tail-call optimization (TCO)', 'prepend + Enum.reverse O(n) list-building idiom', 'body recursion vs tail recursion on modern BEAM', 'traversing nested trees and JSON structures'],
          snippet: {
            lang: 'elixir',
            code: 'defmodule MathList do\n  def sum(xs), do: do_sum(xs, 0)\n  defp do_sum([], acc), do: acc\n  defp do_sum([h | t], acc), do: do_sum(t, acc + h)\nend',
            caption: 'The final call to do_sum/2 runs in constant stack space regardless of list length.',
          },
          practice:
            'Write both a tail-recursive run-length encoder over a list and a recursive tree depth/flatten function, verifying the tail-recursive encoder on a 1,000,000-element list.',
        },
        {
          id: 'mix-projects-hex-and-exunit',
          title: 'Mix project layout, Hex dependencies, ExUnit, and doctests',
          summary:
            'Mix orchestrates Elixir compilation, Hex package dependencies (mix.exs and mix.lock), code formatting (mix format), and parallel testing (mix test). Write expressive ExUnit suites using use ExUnit.Case, async: true (when tests avoid shared global state), pattern-matched assertions (assert {:ok, %{count: 3}} = ...), and runnable @doc iex> doctests verified automatically by doctest MyModule so documentation examples never drift stale.',
          topics: ['mix new, mix compile, mix test, mix format', 'mix.exs dependencies and mix.lock reproducibility', 'ExUnit async: true, describe, setup, and tags', 'pattern-matched assert and assert_raise', 'runnable @doc iex> doctests'],
          snippet: {
            lang: 'elixir',
            code: 'defmodule ReadingTest do\n  use ExUnit.Case, async: true\n  doctest Reading\n\n  test "rejects non-numeric input" do\n    assert {:error, :invalid} = Reading.classify("bad")\n  end\nend',
            caption: 'Running tests with async: true executes independent test modules concurrently across CPU cores.',
          },
          practice:
            'Generate a Mix project with mix new, add three documented functions with iex> doctests plus an async ExUnit suite covering edge cases, and pass mix test and mix format --check-formatted.',
        },
        {
          id: 'typespecs-dialyzer-and-credo',
          title: 'Typespecs (@spec), Dialyzer success typing, and Credo',
          summary:
            'Document function contracts with @type and @spec annotations—not only do they render cleanly in ExDoc, they power Dialyzer (via dialyxir, mix dialyzer) to catch unreachable clauses, broken pattern matches, and mismatched return shapes across modules. Understand Dialyzer\'s "success typing" philosophy: it never cries wolf unless it can PROVE a call will always fail, so a clean run guarantees zero provable type contradictions while Elixir 1.17+ adds gradual compile-time type checks directly into the compiler.',
          topics: ['@type, @typep, @opaque, and @spec annotations', 'Dialyzer success typing and PLT caching', 'reading cryptic Dialyzer "no local return" warnings', 'Elixir 1.17+ gradual set-theoretic type system', 'Credo static style/complexity checks (mix credo --strict)'],
          practice:
            'Annotate a Mix library with @type and @spec declarations, introduce an intentional return-shape mismatch, and inspect both compiler warnings and mix dialyzer output.',
        },
        {
          id: 'pure-core-and-ecto-boundaries',
          title: 'Pure functional core, Ecto changesets, and Mox boundary testing',
          summary:
            'Scale Elixir codebases cleanly by separating a pure functional core (structs and deterministic transformations tested with zero mocks) from a thin I/O boundary (databases, HTTP clients, files). Even without a SQL database, Ecto.Changeset excels at casting, validating, and collecting structured errors on external JSON or form payloads, while Mox (built on @behaviour contracts) enables concurrent async: true tests against external API boundaries without brittle global monkey-patching.',
          topics: ['functional core / imperative shell separation', 'Ecto.Changeset casting and validation errors', 'schemaless changesets for API boundary validation', 'Mox behaviour-backed concurrent test doubles', 'Req / Finch HTTP client boundaries'],
          practice:
            'Design a domain module with a pure validation pipeline and an injected Storage @behaviour, verifying business rules with zero I/O and swapping adapters cleanly in ExUnit.',
        },
      ],
      checkpoint:
        'Build a Mix library with @type/@spec annotations, a Protocol and Behaviour, lazy File.stream! log aggregation, runnable iex> doctests, and an async: true ExUnit suite passing mix format and mix credo.',
    },
    {
      level: 'advanced',
      title: 'BEAM processes, GenServer, supervision trees, Registry, ETS, and macros',
      goal: 'Architect fault-tolerant OTP applications with supervised GenServers, backpressured concurrency, ETS caches, and hygienic macros.',
      lessons: [
        {
          id: 'processes-mailboxes-links-and-monitors',
          title: 'BEAM processes, selective receive, links, and monitors',
          summary:
            'BEAM processes are NOT OS threads—they start at roughly 2 KB of memory, run completely isolated with zero shared mutable state, and communicate solely by copying messages into private mailboxes. Understand the two crash-propagation primitives: Process.link/1 binds two processes bidirectionally (ideal for coupled workers and supervisors), whereas Process.monitor/1 delivers a one-way {:DOWN, ref, :process, pid, reason} message without crashing the observer. Watch out for selective receive on huge mailboxes: scanning millions of unmatched messages degrades to O(n) unless matched with a fresh make_ref() optimization.',
          topics: ['spawn, spawn_link, spawn_monitor, self()', 'send/2 and receive ... after timeouts', 'selective receive and ref-optimization', 'links (bidirectional) vs monitors (unidirectional)', 'Process.flag(:trap_exit, true) cleanup'],
          snippet: {
            lang: 'elixir',
            code: 'pid = spawn(fn -> receive do {:ping, from} -> send(from, :pong) end end)\nref = Process.monitor(pid)\nsend(pid, {:ping, self()})\nreceive do\n  :pong -> :ok\n  {:DOWN, ^ref, :process, ^pid, reason} -> {:crashed, reason}\nafter 1_000 -> :timeout\nend',
            caption: 'Monitoring the worker guarantees the caller unblocks immediately if the worker crashes before replying.',
          },
          practice:
            'Spawn a stateful counter process loop using send/receive with a monitor, deliberately send it a crashing message, and verify the caller receives {:DOWN, ...} without crashing.',
        },
        {
          id: 'genserver-state-and-backpressure',
          title: 'GenServer callbacks, call vs cast backpressure, and handle_continue',
          summary:
            'GenServer abstracts the generic receive-loop boilerplate into standardized callbacks: init/1, handle_call/3 (synchronous request/reply), handle_cast/2 (fire-and-forget async), handle_info/2 (raw/timer messages), and handle_continue/2 (running slow post-boot setup without blocking the supervisor!). Never default blindly to GenServer.cast for "speed": cast provides ZERO backpressure, allowing fast producers to flood a slow worker\'s mailbox until the node OOMs—use GenServer.call to apply natural backpressure, and never funnel unrelated read traffic through a single bottleneck GenServer.',
          topics: ['GenServer init, handle_call, handle_cast, handle_info', 'handle_continue/2 non-blocking initialization', 'call backpressure vs cast mailbox-flood hazard', 'client API vs server callback separation', 'avoiding single-GenServer throughput bottlenecks'],
          snippet: {
            lang: 'elixir',
            code: 'defmodule Bucket do\n  use GenServer\n  def start_link(n), do: GenServer.start_link(__MODULE__, n)\n  def take(pid), do: GenServer.call(pid, :take)\n\n  @impl true\n  def init(n), do: {:ok, n}\n  @impl true\n  def handle_call(:take, _from, n) when n > 0, do: {:reply, :ok, n - 1}\n  def handle_call(:take, _from, 0), do: {:reply, :empty, 0}\nend',
            caption: 'Synchronous GenServer.call serializes token consumption safely with built-in caller backpressure.',
          },
          practice:
            'Build a token-bucket rate limiter GenServer that refills periodically via Process.send_after/3 in handle_info/2 and uses handle_continue/2 for initial warm-up.',
        },
        {
          id: 'supervisors-and-fault-tolerance',
          title: 'Supervision trees, restart strategies, and DynamicSupervisor',
          summary:
            '"Let it crash" is not sloppy coding—it means isolating transient bugs inside small supervised processes so a Supervisor can restore a known-good state automatically without corrupting sibling state. Choose restart strategies according to dependency coupling: :one_for_one restarts only the failed child, :rest_for_one restarts the failed child plus downstream children started after it, and :one_for_all restarts the entire group. Use DynamicSupervisor for runtime-created entities (chat rooms, device sessions), and tune max_restarts/max_seconds so persistent faults escalate cleanly.',
          topics: ['Supervisor :one_for_one, :rest_for_one, :one_for_all', 'DynamicSupervisor for runtime-spawned workers', 'child_spec/1 (:permanent, :transient, :temporary)', 'max_restarts and max_seconds escalation', 'PartitionSupervisor for sharding hot workers'],
          snippet: {
            lang: 'elixir',
            code: 'children = [\n  {Registry, keys: :unique, name: MyApp.Reg},\n  {DynamicSupervisor, strategy: :one_for_one, name: MyApp.RoomSup}\n]\nSupervisor.start_link(children, strategy: :rest_for_one)',
            caption: ':rest_for_one ensures RoomSup restarts too if the upstream Registry ever crashes.',
          },
          practice:
            'Build a supervision tree with a Registry and a DynamicSupervisor, kill a worker using Process.exit(pid, :kill), and verify via ExUnit that it restarts cleanly with a new PID.',
        },
        {
          id: 'registry-and-task-concurrency',
          title: 'Process discovery with Registry and bounded Task.async_stream',
          summary:
            'When managing thousands of dynamic processes (one per user session or IoT meter), NEVER register dynamic atom names—use Registry with {:via, Registry, {MyReg, key}} for partitioned ETS-backed O(1) lookup and automatic cleanup on process exit. For parallel I/O or CPU fan-out, reach for Task.Supervisor.async_stream_nolink/4 with explicit max_concurrency and :on_timeout :kill_task rather than spawning unbounded bare Tasks that overwhelm downstream databases or crash callers.',
          topics: ['Registry :unique lookup and :duplicate pub/sub', '{:via, Registry, {Reg, key}} process naming', 'Task.async/await vs Task.Supervisor.async_nolink', 'Task.async_stream max_concurrency backpressure', 'handling timeouts cleanly with :kill_task'],
          snippet: {
            lang: 'elixir',
            code: 'urls\n|> Task.async_stream(&fetch_status/1, max_concurrency: 8, timeout: 3_000, on_timeout: :kill_task)\n|> Enum.map(fn {:ok, res} -> res; {:exit, :timeout} -> :timed_out end)',
            caption: 'Task.async_stream caps concurrency to 8 workers and isolates per-item timeouts cleanly.',
          },
          practice:
            'Build a RoomManager backed by Registry and DynamicSupervisor that routes messages by string room ID, plus a parallel batch processor using Task.async_stream with timeout recovery.',
        },
        {
          id: 'ets-and-persistent-term',
          title: 'Concurrent in-memory tables with ETS and :persistent_term',
          summary:
            'When many processes need microsecond concurrent reads or atomic counters without funneling through a single GenServer mailbox, store data in an Erlang Term Storage (:ets) table owned by a long-lived supervising process. Enable read_concurrency: true / write_concurrency: true for multi-core scaling, use :ets.update_counter/4 for lock-free atomic increments, and configure an {:heir, pid, data} table owner so tables survive owner restarts. Reserve :persistent_term strictly for write-once/read-millions config because mutating it triggers a global GC across all processes.',
          topics: [':ets table types (:set, :ordered_set, :bag)', 'read_concurrency and write_concurrency flags', ':ets.update_counter/4 atomic metrics', 'table ownership and {:heir, pid, data} survival', ':persistent_term read speed vs global-GC write cost'],
          snippet: {
            lang: 'elixir',
            code: 'tid = :ets.new(:hits, [:named_table, :public, :set, write_concurrency: true])\n:ets.update_counter(:hits, "/api/health", {2, 1}, {"/api/health", 0})\n:ets.lookup(:hits, "/api/health")',
            caption: 'ETS update_counter performs atomic concurrent increments without any GenServer mailbox bottleneck.',
          },
          practice:
            'Benchmark 100 concurrent Tasks incrementing counters across a single GenServer versus a write_concurrency: true ETS table using :ets.update_counter/4.',
        },
        {
          id: 'macros-ast-and-hygiene',
          title: 'Elixir AST (quote/unquote), hygienic macros, and compile-time DSLs',
          summary:
            'Elixir\'s own control structures (if, unless, defmodule, Ecto queries, Phoenix routers) are built from macros that transform three-element AST tuples ({name, meta, args}) at compile time via quote and unquote. Macros are hygienic by default—variables introduced inside quote will not collide with caller locals unless opted in via var!. Follow Chris McCord\'s rule of thumb: keep macros tiny wrappers that delegate real logic to normal functions, and never write a macro when a plain function or struct solves the problem.',
          topics: ['quoted 3-tuple AST representation', 'quote, unquote, unquote_splicing, and bind_quoted', 'Macro.to_string/1 and Macro.expand_once/2', 'macro hygiene vs var! escapes', '__using__/1 hooks and compile-time code generation'],
          snippet: {
            lang: 'elixir',
            code: 'defmodule Trace do\n  defmacro timed(label, do: block) do\n    quote do\n      {us, res} = :timer.tc(fn -> unquote(block) end)\n      IO.puts("#{unquote(label)}: #{us}us")\n      res\n    end\n  end\nend',
            caption: 'Inspect any macro\'s generated code using Macro.expand_once/2 |> Macro.to_string().',
          },
          practice:
            'Write a small assert_within/2 or timed/2 macro using bind_quoted to avoid double-evaluating arguments, and print its expansion with Macro.expand_once/2 and Macro.to_string/1.',
        },
      ],
      checkpoint:
        'Build a supervised OTP worker pool and presence registry combining Registry, DynamicSupervisor, :ets read/write-concurrent state with an heir, Task.async_stream bounded fan-out, and crash-recovery ExUnit tests.',
    },
    {
      level: 'expert',
      title: 'BEAM internals, memory/GC leaks, distributed OTP, Broadway, NIFs, and releases',
      goal: 'Diagnose production BEAM schedulers and binary leaks, architect distributed/Broadway systems, call Rust NIFs safely, and ship observable OTP releases.',
      lessons: [
        {
          id: 'beam-schedulers-reductions-and-observer',
          title: 'BEAM preemptive scheduling, reductions, and live inspection',
          summary:
            'The BEAM achieves legendary tail-latency fairness by running one scheduler thread per CPU core and preempting every process after ~4,000 reductions (roughly function calls and BIFs), ensuring a runaway CPU loop can never starve an incoming HTTP request. Long-running native C calls bypass reduction counting and must execute on dirty CPU/IO schedulers instead. Inspect live run-queue saturation, top mailbox queues, and reduction hogs using :observer.start(), :erlang.statistics(:run_queue), and the production-safe recon library.',
          topics: ['reduction-based preemptive scheduling (~4,000/slice)', 'per-core run queues and work stealing', 'dirty CPU and dirty IO schedulers', ':observer.start() and :recon.proc_count(:message_queue_len, 10)', 'diagnosing scheduler collapse and mailbox buildup'],
          practice:
            'Launch an IEx session with one intentionally flooded worker mailbox and one CPU-heavy loop, then pinpoint both culprits using :recon.proc_count/2 and Process.info/2.',
        },
        {
          id: 'beam-gc-and-refc-binary-leaks',
          title: 'Per-process GC and hunting off-heap reference-counted binary leaks',
          summary:
            'Because each BEAM process owns its own tiny heap, garbage collection runs per process with virtually zero stop-the-world pauses, and short-lived request processes often exit and drop their entire heap without ever running GC once! However, binaries larger than 64 bytes live on a shared off-heap allocator managed by reference counts: if a long-lived GenServer slices a tiny 10-byte token out of a 5 MB JSON payload and keeps it in state, the ENTIRE 5 MB parent binary stays pinned in RAM until GC runs. Call :binary.copy/1 on small slices retained long-term and audit leaks with :recon.bin_leak/1.',
          topics: ['per-process generational copying GC', 'process heap vs off-heap Refc binaries (>64 bytes)', 'sub-binary retention memory leaks', 'breaking parent binary references with :binary.copy/1', 'diagnosing leaks with :recon.bin_leak/1 and :erlang.memory()'],
          snippet: {
            lang: 'elixir',
            code: '# Safe retention of a small slice from a multi-megabyte HTTP body:\ndef extract_token(large_body) do\n  <<token::binary-size(16), _rest::binary>> = large_body\n  :binary.copy(token) # detaches from large_body\'s off-heap refc buffer\nend',
            caption: ':binary.copy/1 allocates a tiny independent 16-byte copy so the multi-MB parent buffer frees immediately.',
          },
          practice:
            'Reproduce a Refc binary leak by storing 10-byte slices of 2 MB binaries inside a long-lived GenServer, inspect :erlang.memory(:binary), and verify :binary.copy/1 eliminates the leak.',
        },
        {
          id: 'distributed-elixir-and-netsplits',
          title: 'Distributed BEAM clustering, :pg, PubSub, and netsplit reality',
          summary:
            'Starting nodes with --sname / --name and a shared cookie enables transparent message passing across machines, service discovery via libcluster, distributed process groups via OTP :pg, and cluster-wide broadcasts via Phoenix.PubSub. Remember that distribution transparency is a dangerous illusion if you ignore network partitions: messages between nodes can be dropped during a netsplit without raising, and global singletons (:global) can split-brain across partitions—design idempotent handlers and explicit reconciliation strategies.',
          topics: ['BEAM distribution (--name, cookies, EPMD)', 'libcluster automatic Kubernetes/DNS discovery', 'OTP :pg process groups and Phoenix.PubSub', 'message ordering guarantees vs netsplit drops', 'handling split-brain and idempotent state recovery'],
          practice:
            'Start two local named IEx nodes (--sname a and --sname b), connect them with Node.connect/1, join an OTP :pg group, and test group membership cleanup when one node disconnects.',
        },
        {
          id: 'genstage-broadway-and-liveview',
          title: 'Backpressured pipelines (GenStage/Broadway) and Phoenix LiveView',
          summary:
            'When ingesting firehoses from Kafka, SQS, or RabbitMQ, pull-based demand in GenStage and Broadway prevents slow database writes from causing OOM crashes by requesting only as many messages as downstream stages can acknowledge, complete with automatic batching, rate limiting, and graceful drain. In Phoenix LiveView, each connected browser tab runs as a stateful BEAM process updating the DOM over WebSocket diffs—use stream/3 instead of holding huge lists in socket assigns to keep per-connection RAM tiny.',
          topics: ['GenStage producer/consumer demand backpressure', 'Broadway pipelines, acknowledgers, and batchers', 'Phoenix LiveView process-per-tab architecture', 'LiveView streams/3 reducing process heap size', 'Phoenix.PubSub real-time fan-out'],
          practice:
            'Build a 3-stage GenStage or Broadway prototype with a fast producer and throttled batch consumer, verifying demand caps keep consumer mailbox lengths bounded under bursts.',
        },
        {
          id: 'ports-nifs-and-rustler-interop',
          title: 'Native interop: crash-safe Ports vs high-speed Rustler NIFs',
          summary:
            'When Elixir needs heavy SIMD math, image encoding, or existing C/Rust libraries, choose your native boundary carefully. Ports communicate over stdio pipes with a separate OS process—if native code segfaults, the BEAM stays up and your Supervisor restarts the Port cleanly. NIFs (Native Implemented Functions) link directly into the VM for nanosecond call overhead, but a C segfault kills the entire node and calls exceeding ~1 ms MUST declare dirty CPU/IO flags; prefer Rustler to write memory-safe Rust NIFs cleanly.',
          topics: ['Port OS-process isolation and packet framing', 'NIF shared-memory speed vs VM crash risk', '1 ms reduction-budget rule and dirty NIF schedulers', 'Rustler for memory-safe Rust NIFs', 'Benchee benchmarking Elixir vs native boundaries'],
          practice:
            'Build an Elixir wrapper communicating with a small external OS process over Port.open/2 with {:packet, 4} framing, testing automatic Supervisor recovery when the OS child is killed.',
        },
        {
          id: 'otp-releases-telemetry-and-tracing',
          title: 'Production OTP releases (mix release), runtime.exs, and safe tracing',
          summary:
            'Deploy production Elixir via mix release, which bundles ERTS, compiled BEAM bytecode, and boot scripts into a self-contained artifact with zero Mix or source code required on servers. Load environment variables in config/runtime.exs (never baking secrets into compile-time config.exs!), instrument hot paths with :telemetry events, handle SIGTERM cleanly via Application.prep_stop/1, and inspect live production nodes safely over bin/app remote using :recon_trace.calls/3—which enforces a hard message rate limit so tracing can never take down a busy node.',
          topics: ['mix release self-contained ERTS packaging', 'compile-time config.exs vs runtime config/runtime.exs', ':telemetry standardized event instrumentation', 'graceful SIGTERM drain (Application.prep_stop/1)', 'rate-limited live tracing with :recon_trace'],
          practice:
            'Assemble a production mix release reading PORT from config/runtime.exs, attach a :telemetry handler logging request timings, connect via bin/app remote, and run a bounded :recon_trace call.',
        },
      ],
      checkpoint:
        'Ship an OTP release (mix release) of a fault-tolerant, :telemetry-instrumented service featuring ETS sharding, graceful shutdown drain, a Benchee + :recon memory/binary-leak audit, and passing crash-recovery ExUnit suites.',
    },
  ],
  projects: [
    {
      id: 'utf8-grapheme-inspector',
      title: 'Unicode grapheme & byte-layout analyzer CLI',
      level: 'foundation',
      pitch:
        'Analyze UTF-8 text files containing emoji, combining accents, and CJK scripts to compare byte_size/1, codepoint counts, and String.length/1 grapheme counts side-by-side. Emit a deterministically sorted frequency table using iodata with zero dynamic atom leaks.',
      skills: ['UTF-8 binaries and graphemes', 'maps and Map.update', 'iodata formatting'],
      milestones: [
        'Compare byte_size, codepoints, and String.graphemes on complex multi-codepoint emoji fixtures',
        'Tally grapheme frequencies cleanly using immutable Map.update/4 pipelines',
        'Format aligned reports as IO lists and verify zero String.to_atom calls anywhere',
      ],
    },
    {
      id: 'bitstring-telemetry-decoder',
      title: 'Binary protocol header decoder with bitstring matching & with',
      level: 'foundation',
      pitch:
        'Decode compact binary telemetry packets (version nibble, flags nibble, big-endian sequence ID, length-prefixed payload, and CRC byte) using Elixir bitstring patterns and tagged with/else pipelines. Report precise error tuples for truncated frames or bad checksums.',
      skills: ['bitstring pattern matching', 'with/else error pipelines', 'multi-clause guards'],
      milestones: [
        'Match bit-level fields and dynamic binary-size(len) payloads in single function heads',
        'Validate checksums and protocol versions inside a flat with/else pipeline',
        'Verify round-trip encode/decode on empty, valid, truncated, and corrupted frames',
      ],
    },
    {
      id: 'streaming-log-concordance',
      title: 'Constant-memory streaming log analyzer and concordance',
      level: 'core',
      pitch:
        'Stream multi-hundred-megabyte text and log files through File.stream! and lazy Stream combinators to build per-hour error rollups and keyword concordances without loading files into RAM. Document every public API with @spec and runnable iex> doctests.',
      skills: ['File.stream! and Stream', 'ExUnit async tests & doctests', '@type/@spec and Dialyzer'],
      milestones: [
        'Compose lazy Stream tokenization, normalization, and windowing without eager intermediates',
        'Cover edge cases and runnable iex> doctests under async: true ExUnit suites',
        'Pass mix format --check-formatted, mix credo --strict, and clean @spec verification',
      ],
    },
    {
      id: 'pluggable-metrics-exporter',
      title: 'Protocol & Behaviour-driven metrics collector library',
      level: 'core',
      pitch:
        'Design a Mix library modeling Counter, Gauge, and Histogram structs that implement a custom Renderable protocol (Prometheus text and JSON) and flush through an interchangeable Sink @behaviour. Test business logic concurrently with zero real network I/O.',
      skills: ['defstruct and @enforce_keys', 'defprotocol / defimpl', '@behaviour contracts'],
      milestones: [
        'Enforce required fields on metric structs and implement custom String.Chars + Renderable protocols',
        'Define a Sink @behaviour with ConsoleSink and InMemoryTestSink implementations',
        'Write comprehensive ExUnit specs testing every metric variant and sink failure tuple',
      ],
    },
    {
      id: 'ecto-csv-order-reconciler',
      title: 'Pure-core CSV order & invoice reconciler with Changesets',
      level: 'core',
      pitch:
        'Parse and reconcile order and shipment CSV streams using schemaless Ecto.Changeset validation at the boundary and pure tail-recursive/Enum matching in the core. Report exact per-row validation errors alongside unmatched or short-shipped order totals.',
      skills: ['schemaless Ecto.Changeset', 'pure functional core', 'Enum/Stream grouping'],
      milestones: [
        'Validate raw CSV rows into typed structs using schemaless Changesets collecting all field errors',
        'Match orders against multi-shipment records purely, flagging over- and under-shipments',
        'Verify deterministic reports on messy fixtures with duplicate IDs and malformed dates',
      ],
    },
    {
      id: 'supervised-room-presence',
      title: 'Fault-tolerant chat room & presence registry with OTP',
      level: 'advanced',
      pitch:
        'Give every active room its own GenServer supervised by a DynamicSupervisor and addressed via a partitioned Registry, monitoring connected client PIDs so crashed clients are pruned automatically via {:DOWN, ...}. Prove zero stale members after simulated crashes.',
      skills: ['GenServer and Process.monitor', 'Registry {:via, ...}', 'DynamicSupervisor trees'],
      milestones: [
        'Wire a :rest_for_one supervision tree combining Registry and DynamicSupervisor',
        'Track room membership via Process.monitor/1 and prune disconnected clients automatically',
        'Kill room and client PIDs in ExUnit tests and assert automatic recovery without leaked entries',
      ],
    },
    {
      id: 'bounded-job-worker-pool',
      title: 'Backpressured parallel job runner with ETS metrics and retries',
      level: 'advanced',
      pitch:
        'Build a supervised job processor using Task.Supervisor.async_stream_nolink with strict max_concurrency caps, exponential-backoff retries, and an ETS write_concurrency counter table protected by an {:heir, ...} owner. Handle slow and crashing jobs gracefully.',
      skills: ['Task.Supervisor.async_stream_nolink', ':ets.update_counter and heirs', 'backpressure and timeouts'],
      milestones: [
        'Enforce hard concurrency limits and per-job timeouts with :on_timeout :kill_task',
        'Record success, retry, and timeout counters atomically in a concurrent ETS table',
        'Prove ETS metrics survive owner crash via {:heir, ...} transfer in ExUnit',
      ],
      stretch: 'Expose live queue depth and throughput on a Phoenix LiveView dashboard using PubSub.',
    },
    {
      id: 'compile-time-router-macro-dsl',
      title: 'Hygienic compile-time HTTP route matcher macro DSL',
      level: 'advanced',
      pitch:
        'Author a lightweight Phoenix-inspired routing DSL using defmacro, quote/unquote, and @before_compile that compiles route declarations like get "/users/:id" into fast pattern-matched BEAM function clauses at compile time. Inspect generated ASTs with Macro.to_string/1.',
      skills: ['defmacro, quote, unquote', 'compile-time module attributes', 'pattern-matched dispatch'],
      milestones: [
        'Collect route definitions via accumulating module attributes and compile them in @before_compile',
        'Generate direct multi-clause match/2 function heads extracting path parameters cleanly',
        'Test hygiene, 404 fallback clauses, and inspect generated Elixir via Macro.to_string/1',
      ],
    },
    {
      id: 'sharded-ets-kv-release',
      title: 'Sharded ETS key-value cache packaged as a mix release',
      level: 'expert',
      pitch:
        'Build a high-throughput in-memory cache sharded across PartitionSupervisor workers and read/write-concurrent ETS tables with TTL expiration, :binary.copy/1 leak protection, and :telemetry metrics. Ship as a self-contained mix release configured via runtime.exs.',
      skills: ['PartitionSupervisor & ETS', ':binary.copy/1 & :recon audits', 'mix release & :telemetry'],
      milestones: [
        'Route keys deterministically to sharded GenServer/ETS partitions with periodic TTL sweeps',
        'Audit heap and Refc binary memory under Benchee load using :recon.bin_leak/1',
        'Package with mix release, verify runtime.exs env loading, and test graceful SIGTERM shutdown',
      ],
    },
    {
      id: 'broadway-live-transit-replay',
      title: 'Backpressured Broadway telemetry pipeline with LiveView & clustering',
      level: 'expert',
      pitch:
        'Ingest bursty transit or sensor event streams through a backpressured GenStage/Broadway pipeline with batch aggregation, distribute updates across two clustered BEAM nodes via Phoenix.PubSub, and render live updates in Phoenix LiveView using memory-safe streams. Audit mailbox depths and scheduler pressure under load.',
      skills: ['GenStage / Broadway backpressure', 'distributed PubSub & LiveView streams', ':observer / :recon_trace diagnostics'],
      milestones: [
        'Implement a custom GenStage/Broadway producer and batcher surviving downstream slowdowns',
        'Connect two local BEAM nodes and verify real-time PubSub fan-out to LiveView streams',
        'Run a burst load drill recording mailbox queue lengths, reductions, and reconnect recovery',
      ],
    },
  ],
  books: [
    {
      title: 'Elixir in Action (3rd Edition)',
      author: 'Saša Jurić',
      kind: 'book',
      note: 'Widely considered the best Elixir book—builds mental models of BEAM processes, OTP, supervision trees, and production releases from first principles.',
    },
    {
      title: 'Programming Elixir ≥ 1.6',
      author: 'Dave Thomas',
      kind: 'book',
      note: 'Clear, pragmatic tour through pattern matching, immutability, Mix, OTP servers, protocols, and macros.',
    },
    {
      title: 'Designing Elixir Systems with OTP',
      author: 'James Edward Gray II and Bruce A. Tate',
      kind: 'book',
      note: 'Teaches layered architecture ("Do Fun Things with Big, Loud Worker-bees") separating pure cores from boundary processes.',
    },
    {
      title: 'Metaprogramming Elixir',
      author: 'Chris McCord',
      kind: 'book',
      note: 'Focused deep dive into quoted ASTs, hygienic macros, compile-time code generation, and when NOT to use macros.',
    },
  ],
  resources: [
    {
      title: 'Elixir Official Documentation (HexDocs)',
      kind: 'docs',
      url: 'https://hexdocs.pm/elixir/',
      free: true,
      note: 'Exceptionally well-written official guides and API docs for Kernel, Enum, Stream, GenServer, Registry, and Mix.',
    },
    {
      title: 'Elixir Official Guides',
      kind: 'docs',
      url: 'https://elixir-lang.org/getting-started/introduction.html',
      free: true,
      note: 'Core team\'s official walkthrough from basic types and pattern matching through Mix, OTP, and metaprogramming.',
    },
    {
      title: 'Hex.pm Package Manager',
      kind: 'tool',
      url: 'https://hex.pm/',
      free: true,
      note: 'Central repository for BEAM packages (Phoenix, Ecto, Broadway, Benchee, Credo, Dialyxir, Rustler) with hosted HexDocs.',
    },
    {
      title: 'Recon (Production BEAM Diagnostics)',
      kind: 'tool',
      url: 'https://ferd.github.io/recon/',
      free: true,
      note: 'Essential production-safe inspection library by Fred Hébert for hunting binary leaks, mailbox floods, and safe tracing.',
    },
    {
      title: 'Exercism Elixir Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/elixir',
      free: true,
      note: '140+ well-crafted Elixir concept and practice exercises covering pattern matching, bitstrings, recursion, and GenServers.',
    },
  ],
}
