import type { Language } from '../schema'

export const language: Language = {
  id: 'erlang',
  name: 'Erlang',
  family: 'functional',
  year: 1986,
  creators: 'Joe Armstrong, Robert Virding, and Mike Williams (Ericsson CS Lab)',
  paradigms: ['functional', 'concurrent (actor model)', 'fault-tolerant', 'distributed'],
  typing: 'dynamic, strong (with Dialyzer success typing)',
  usedFor: ['telecom switches and 5G core networks', 'message brokers (RabbitMQ, EMQX, VerneMQ)', 'distributed databases (CouchDB, Riak)', 'high-availability chat backends (WhatsApp)'],
  tagline: 'Engineer nine-nines concurrent systems from isolated processes, explicit protocols, and OTP supervision trees.',
  hello: {
    lang: 'erlang',
    code: 'io:format("Hello from Erlang~n").',
  },
  visual: 'concurrency-threads',
  related: ['elixir', 'gleam', 'prolog', 'haskell', 'rust'],
  stages: [
    {
      level: 'foundation',
      title: 'The erl shell, terms, single assignment, modules, and bit syntax',
      goal: 'Evaluate expressions in the erl shell, write multi-clause guarded modules, and decode binary wire protocols with bit syntax.',
      lessons: [
        {
          id: 'erl-shell-terms-and-single-assignment',
          title: 'The erl shell, Prolog punctuation, and single-assignment variables',
          summary:
            'Erlang syntax inherits Prolog\'s crisp punctuation: commas (,) sequence expressions, semicolons (;) separate alternative clauses, and periods (.) terminate forms and shell commands. Variables MUST begin with an uppercase letter and are single-assignment within a clause: writing X = 4 binds X, a second X = 4 asserts equality, and X = 5 crashes immediately with badmatch. Use div and rem for exact integer arithmetic (since / always returns a float) and run f(). in the erl shell to clear stale variable bindings.',
          topics: ['erl shell (c(mod)., f()., h().)', 'comma/semicolon/period punctuation rules', 'uppercase single-assignment variables and badmatch', 'arbitrary-precision integers, div, rem, and /', 'exact equality (=:=, =/=) vs numeric (==, /=)'],
          snippet: {
            lang: 'erlang',
            code: '1> Q = 17 div 4, R = 17 rem 4.\n2> {Q, R} =:= {4, 1}.\ntrue\n3> 1 == 1.0, 1 =:= 1.0.\nfalse',
            caption: 'Prefer =:= over == so integer 1 and float 1.0 never silently conflate in protocol checks.',
          },
          practice:
            'Launch erl, bind variables via pattern matching, trigger an intentional badmatch, compare == vs =:= across mixed numbers, and clear bindings with f().',
        },
        {
          id: 'atoms-tuples-and-pattern-matching',
          title: 'Atoms, tagged tuples, pattern matching, and atom-table hygiene',
          summary:
            'Lowercase identifiers like ok, error, and timeout are atoms—interned symbolic constants compared in O(1) pointer time—paired with fixed-size tuples ({ok, Value}, {error, not_found}) to tag return shapes explicitly. Pattern matching unpacks nested tuples in assignments, case branches, and function heads simultaneously while verifying structural shape. Because the BEAM atom table has a fixed ceiling (~1M atoms) and is NEVER garbage collected, never convert untrusted network or user strings via list_to_atom/1; use binaries or list_to_existing_atom/1.',
          topics: ['atoms and single-quoted atoms', 'fixed-size tagged tuples ({ok, V})', 'structural pattern matching and _ wildcards', 'non-GC atom table memory limit', 'list_to_existing_atom/1 vs unsafe list_to_atom/1'],
          snippet: {
            lang: 'erlang',
            code: 'Station = {reading, <<"north-01">>, {celsius, 21.5}},\n{reading, Id, {celsius, Temp}} = Station,\nio:format("Station ~s: ~.1f C~n", [Id, Temp]).',
            caption: 'Keeping dynamic external IDs as binaries (<<"north-01">>) protects the global atom table.',
          },
          practice:
            'Match nested tagged tuples representing sensor readings in the erl shell, extracting device IDs and timestamps while verifying identical values across two positions with a repeated variable name.',
        },
        {
          id: 'lists-charlists-binaries-and-iolists',
          title: 'Linked lists, charlists vs UTF-8 binaries, and zero-copy iolists',
          summary:
            'Singly linked lists ([Head | Tail]) prepend in O(1) and are consumed naturally via recursion—avoid appending with ++ inside loops, which is O(n^2). A famous Erlang quirk is that double-quoted "hello" is actually a linked list of integer codepoints [104,101,108,108,111] consuming 16 bytes per character on 64-bit BEAM, whereas UTF-8 binaries (<<"hello">>) pack bytes contiguously. Assemble large text or socket responses as nested iolists (e.g. ["id=", <<"42">>, $\\n]) so ERTS writes scatter-gather buffers without copying intermediate strings.',
          topics: ['cons cells [H | T] and O(1) prepend', 'double-quoted charlists vs <<"utf8">> binaries', 'why [65, 66, 67] prints as "ABC" in erl', 'unicode:characters_to_binary/1', 'iolists avoiding string-concatenation copies'],
          snippet: {
            lang: 'erlang',
            code: '[First | Rest] = [red, green, blue],\nMsg = [<<"first=">>, atom_to_binary(First, utf8), <<", left=">>, integer_to_binary(length(Rest))],\nio:format("~s~n", [Msg]).',
            caption: 'An iolist combines binaries and bytes directly in io:format or gen_tcp:send with zero concatenation copy.',
          },
          practice:
            'Compare memory size via erts_debug:flat_size/1 of a 1,000-character double-quoted string versus a 1,000-byte binary, and format a CSV table using nested iolists.',
        },
        {
          id: 'modules-clauses-and-guards',
          title: 'Modules, exports, multi-clause functions, and guard sequences',
          summary:
            'Every compiled Erlang function lives inside a -module(name). file matching name.erl and stays private unless explicitly listed in -export([func/arity]). Functions dispatch by matching clauses top-to-bottom on both shape and side-effect-free guard sequences (where comma , means AND and semicolon ; means OR). Guards intentionally restrict calls to pure O(1) type/math BIFs like is_integer/1, byte_size/1, and map_size/1 so matching can never throw or stall the scheduler.',
          topics: ['-module, -export, and name/arity identity', 'multi-clause heads separated by ; ending in .', 'guard BIFs (is_binary, is_map, tuple_size)', 'guard comma (AND) vs semicolon (OR) precedence', 'compile:file / c(mod) hot-reload in erl'],
          snippet: {
            lang: 'erlang',
            code: '-module(gauge).\n-export([classify/1]).\n\nclassify(N) when is_integer(N), N >= 0, N =< 100 -> {ok, N};\nclassify(N) when is_integer(N) -> {error, out_of_range};\nclassify(_) -> {error, not_integer}.',
            caption: 'Ordering specific guarded clauses above fallback clauses keeps dispatch clear and exhaustive.',
          },
          practice:
            'Write and compile a module with three exported functions using multi-clause heads and compound guards, loading and testing every branch in erl with c(mod).',
        },
        {
          id: 'case-if-funs-and-maybe',
          title: 'Control flow: case, if caveats, funs, and OTP maybe expressions',
          summary:
            'Use case Expr of ... end for matching runtime expressions, and anonymous functions (fun(X) -> X * 2 end or module references fun lists:reverse/1) for higher-order callbacks. Watch Erlang\'s quirky if statement: it ONLY accepts guard expressions and crashes with if_clause if no branch matches, so it always requires a trailing true -> ... clause. Modern Erlang (OTP 25+/27) adds the maybe ... ?= ... else ... end expression to chain fallible {ok, V} steps flatly without deep nested case staircases.',
          topics: ['case Expr of ... end branching', 'if guard-only restriction and true fallback', 'anonymous fun(...) and fun Mod:Fn/Arity', 'OTP 27 maybe ... ?= ... else ... end', 'clean error propagation without nested cases'],
          snippet: {
            lang: 'erlang',
            code: 'parse_positive(Bin) ->\n    maybe\n        {N, <<>>} ?= string:to_integer(Bin),\n        true ?= N > 0,\n        {ok, N}\n    else\n        _ -> {error, invalid_positive}\n    end.',
            caption: 'OTP\'s maybe expression short-circuits on the first failed ?= match straight into else.',
          },
          practice:
            'Rewrite a three-level nested case pipeline validating a map of binary config fields into a flat maybe ... ?= ... else ... end function.',
        },
        {
          id: 'bit-syntax-and-binary-comprehensions',
          title: 'Bit syntax, endianness, and binary protocol decoding',
          summary:
            'Erlang\'s bit syntax is unmatched for networking, telecom frames, and binary file formats: match arbitrary bit widths (even non-byte-aligned 3-bit or 12-bit fields!), signedness, and endianness (/big, /little) directly inside function heads, with the runtime automatically optimizing sub-binary cursors to avoid copying. Binary comprehensions (<< <<(B bxor Key)>> || <<B>> <= Payload >>) transform byte streams declaratively in a single expression.',
          topics: ['bit-level matching (<<Tag:4, Len:12/big, Body:Len/binary>>)', '/big, /little, /signed, /unsigned, /utf8 specifiers', 'sub-binary matching context optimization', 'binary comprehensions (<= generator)', 'rejecting truncated frames cleanly via clauses'],
          snippet: {
            lang: 'erlang',
            code: 'decode_frame(<<16#AA, Ver:4, Flags:4, Len:16/big, Body:Len/binary, Rest/binary>>) ->\n    {ok, #{ver => Ver, flags => Flags, body => Body}, Rest};\ndecode_frame(_) ->\n    {error, malformed_frame}.',
            caption: 'Length-dependent Body:Len/binary matches variable-length packets safely without buffer overreads.',
          },
          practice:
            'Implement an encoder and decoder for a compact binary weather packet containing a 4-bit version, 12-bit station ID, signed 16-bit big-endian temperature, and length-prefixed UTF-8 note.',
        },
      ],
      checkpoint:
        'Compile a standalone Erlang module that encodes and decodes length-prefixed binary frames with bit syntax, validates fields via guarded clauses and maybe/?=, and formats reports as iolists.',
    },
    {
      level: 'core',
      title: 'Tail recursion, maps & records, exceptions, rebar3/EUnit, and Dialyzer',
      goal: 'Build tested rebar3 projects using tail recursion, maps/records, structured error boundaries, Dialyzer specs, and raw binary file I/O.',
      lessons: [
        {
          id: 'tail-recursion-and-comprehensions',
          title: 'Tail-call recursion, lists combinators, and comprehensions',
          summary:
            'Erlang has no mutable for/while loops; iterate cleanly with lists:map/2, lists:filter/2, lists:foldl/3, list comprehensions ([X*2 || X <- Xs, X > 0]), or explicit tail-recursive helpers carrying an accumulator. Because the BEAM compiles direct tail calls into constant-stack jumps, long loops never overflow—remembering to prepend into an accumulator and finish with lists:reverse/1 so list building stays O(n). OTP 26+ also supports zip generators (&&) inside comprehensions to pair two lists in lockstep.',
          topics: ['tail-call optimization (TCO) with accumulators', 'prepend + lists:reverse/1 O(n) pattern', 'lists:foldl, foldr, map, filter, partition', 'list comprehensions with filters and && zip', 'maps:fold and map comprehensions (OTP 26+)'],
          snippet: {
            lang: 'erlang',
            code: 'rle(Xs) -> rle(Xs, []).\nrle([], Acc) -> lists:reverse(Acc);\nrle([H | T], [{H, N} | Rest]) -> rle(T, [{H, N + 1} | Rest]);\nrle([H | T], Acc) -> rle(T, [{H, 1} | Acc]).',
            caption: 'Pattern matching the accumulator head produces a concise, O(n) tail-recursive run-length encoder.',
          },
          practice:
            'Implement both a tail-recursive run-length decoder and a map-comprehension frequency filter, testing them on a 500,000-element list in erl.',
        },
        {
          id: 'maps-records-and-updates',
          title: 'Maps (=> vs :=), compile-time records, and choosing between them',
          summary:
            'Maps are Erlang\'s go-to dynamic key-value structure: understand the vital distinction between => (insert OR update) and := (match OR update an EXISTING key only—crashing on typos with badkey!). Compile-time records (-record(state, {count = 0, peers = #{}})) desugar into tagged tuples with zero key-lookup hashing overhead, making them ideal for fixed-shape internal GenServer state, while maps excel at JSON/external payloads and cross-module APIs.',
          topics: ['map literals #{k => v} vs strict update M#{k := v}', 'map pattern matching #{k := Var}', 'maps:get/3, maps:find/2, maps:update_with/4', '-record(...) compile-time tagged tuples (#rec.field)', 'when to use records vs maps'],
          snippet: {
            lang: 'erlang',
            code: 'bump(Key, Counts) ->\n    maps:update_with(Key, fun(N) -> N + 1 end, 1, Counts).\n\nset_active(User = #{active := _}) ->\n    User#{active := true}.',
            caption: 'Matching #{active := _} and updating with := rejects malformed maps missing the active key.',
          },
          practice:
            'Build a directory file-extension counter using maps:update_with/4 and compare its ergonomics against a -record(...) summary struct in an .hrl header file.',
        },
        {
          id: 'exceptions-and-try-catch',
          title: 'Exception classes (error, exit, throw) and try/of/catch/after',
          summary:
            'Erlang distinguishes three exception classes: error (runtime failures like badarg or badmatch carrying full stacktraces), exit (deliberate process termination signals), and throw (local non-local return for breaking out of deep recursion—never leak an uncaught throw across module boundaries!). Use try Expr of Pattern -> ... catch Class:Reason:Stack -> ... after Cleanup end so expressions inside the of branch are NOT accidentally caught by the handler.',
          topics: ['error vs exit vs throw exception classes', 'try ... of ... catch Class:Reason:Stack -> ...', 'after blocks for deterministic handle cleanup', 'why catching everything hides real bugs', '{ok, Val} | {error, Reason} vs letting workers crash'],
          snippet: {
            lang: 'erlang',
            code: 'read_line(Path) ->\n    case file:open(Path, [read, binary]) of\n        {ok, Dev} ->\n            try file:read_line(Dev)\n            after file:close(Dev)\n            end;\n        {error, Reason} -> {error, Reason}\n    end.',
            caption: 'try ... after guarantees file:close(Dev) executes even if reading throws an exception.',
          },
          practice:
            'Write a helper demonstrating error, exit, and throw inside a try ... of ... catch Class:Reason:Stack -> ... block, inspecting how each class appears in the catch clause.',
        },
        {
          id: 'rebar3-otp-structure-and-eunit',
          title: 'rebar3 projects, OTP application layout, and EUnit tests',
          summary:
            'rebar3 is the standard Erlang build tool managing Hex dependencies, compilation, shells, releases, and tests across a clean OTP layout (rebar.config, src/*.app.src, src/*.erl, test/*_tests.erl). Include eunit/include/eunit.hrl to write fast unit tests using ?assertEqual, ?assertMatch, ?assertError, and {setup, Setup, Cleanup, Tests} fixtures—running everything automatically with rebar3 eunit.',
          topics: ['rebar3 new app / lib, compile, shell, eunit', 'rebar.config deps and profiles', 'src/my_app.app.src OTP resource metadata', 'EUnit ?assertEqual, ?assertMatch, ?assertError', 'EUnit {setup, ...} fixtures and test generators'],
          snippet: {
            lang: 'erlang',
            code: '-module(gauge_tests).\n-include_lib("eunit/include/eunit.hrl").\n\nclassify_test_() ->\n    [?_assertEqual({ok, 42}, gauge:classify(42)),\n     ?_assertEqual({error, out_of_range}, gauge:classify(-1))].',
            caption: 'EUnit test generators (ending in _test_) wrap assertions cleanly with automatic line diagnostics.',
          },
          practice:
            'Create an OTP library with rebar3 new lib, write two modules plus an EUnit test suite with setup/cleanup fixtures, and pass rebar3 eunit.',
        },
        {
          id: 'types-specs-and-dialyzer',
          title: 'Type specifications (-type, -spec, -opaque) and Dialyzer',
          summary:
            'Add -type, -opaque, and -spec attributes to document data contracts and run rebar3 dialyzer to verify inter-module type consistency statically. Dialyzer uses success typing: it never reports false alarms on untyped code, instead flagging functions guaranteed to fail or clauses that can never match. Exporting internal data structures as -opaque prevents callers from pattern-matching inside your private representation while Dialyzer verifies encapsulation.',
          topics: ['-type, -opaque, and -spec syntax', 'Dialyzer PLT construction and rebar3 dialyzer', 'success typing vs Hindley-Milner type checking', 'interpreting "has no local return" warnings', 'enforcing encapsulation with -opaque types'],
          snippet: {
            lang: 'erlang',
            code: '-type port_num() :: 1..65535.\n-spec parse_port(binary()) -> {ok, port_num()} | {error, invalid}.\nparse_port(Bin) ->\n    case string:to_integer(Bin) of\n        {N, <<>>} when N >= 1, N =< 65535 -> {ok, N};\n        _ -> {error, invalid}\n    end.',
            caption: 'Integer range types (1..65535) let Dialyzer catch out-of-bounds constants across call sites.',
          },
          practice:
            'Add -type, -opaque, and -spec annotations to a rebar3 library, introduce an intentional mismatched call, verify rebar3 dialyzer catches it, and fix it cleanly.',
        },
        {
          id: 'file-io-raw-mode-and-external-term-format',
          title: 'Fast raw file I/O, disk_log, and safe term_to_binary serialization',
          summary:
            'By default file:open/2 routes every read/write through a separate file-owner process; passing [read, raw, binary, read_ahead] executes syscalls directly inside the calling process for dramatically faster streaming I/O. For Erlang-native persistence, file:consult/1 reads human-readable term files, disk_log provides crash-safe binary journals, and term_to_binary/1 serializes arbitrary terms—ALWAYS pass [safe] to binary_to_term(Bin, [safe]) on untrusted input so malicious payloads cannot exhaust the atom table.',
          topics: ['file:open [raw, binary, read_ahead] speedups', 'file:consult/1 and filelib directory traversal', 'disk_log durable append-only journals', 'term_to_binary/1 and binary_to_term(Bin, [safe])', 'security risks of unsafe binary_to_term'],
          practice:
            'Benchmark streaming a 50 MB file with plain file:open vs [read, raw, binary, read_ahead], and write a journal logger backed by disk_log verified with binary_to_term(..., [safe]).',
        },
      ],
      checkpoint:
        'Build a rebar3 library with -type/-spec contracts passing rebar3 dialyzer, raw binary file streaming, disk_log persistence, tail-recursive aggregation, and full EUnit coverage.',
    },
    {
      level: 'advanced',
      title: 'Processes, links/monitors, gen_server, gen_statem, supervisors, and ETS',
      goal: 'Architect resilient OTP applications with selective receive, gen_server, gen_statem protocol machines, supervision trees, and concurrent ETS tables.',
      lessons: [
        {
          id: 'processes-mailboxes-and-ref-optimization',
          title: 'Lightweight processes, mailboxes, and make_ref() selective receive',
          summary:
            'Every Erlang process is an isolated actor with a private stack, heap, and FIFO mailbox communicating solely via asynchronous Pid ! Msg sends. When waiting for a specific response, attach a fresh Ref = make_ref() to the request and match {Ref, Reply} inside receive ... after Timeout: the BEAM compiler recognizes freshly created refs and emits a recv_mark instruction that skips older unrelated messages in O(1) instead of scanning the entire mailbox.',
          topics: ['spawn/1, spawn/3, self(), Pid ! Msg', 'tail-recursive process state loops', 'selective receive and after timeouts', 'make_ref() and BEAM recv_mark optimization', 'preventing unbounded mailbox growth'],
          snippet: {
            lang: 'erlang',
            code: 'request(Server, Query) ->\n    Ref = make_ref(),\n    Server ! {req, self(), Ref, Query},\n    receive\n        {Ref, Reply} -> {ok, Reply}\n    after 2000 ->\n        {error, timeout}\n    end.',
            caption: 'Creating Ref right before sending activates the BEAM selective-receive mark optimization.',
          },
          practice:
            'Write a stateful actor loop supporting get, set, and reset protocols correlated with make_ref(), proving it handles interleaved messages from 50 concurrent callers cleanly.',
        },
        {
          id: 'links-monitors-and-exit-signals',
          title: 'Bidirectional links, unidirectional monitors, and trap_exit',
          summary:
            'Errors in concurrent systems require explicit propagation contracts. link/1 (or spawn_link) ties two processes bidirectionally so an abnormal exit kills both—perfect for supervisors and tightly coupled workers—whereas monitor(process, Pid) registers a one-way watcher that receives {\'DOWN\', Ref, process, Pid, Reason} without dying itself. Calling process_flag(trap_exit, true) converts incoming exit signals into regular {\'EXIT\', Pid, Reason} mailbox messages for cleanup, EXCEPT exit(Pid, kill), which is always untrappable.',
          topics: ['spawn_link vs spawn_monitor semantics', '{\'DOWN\', Ref, process, Pid, Reason} handling', 'process_flag(trap_exit, true) cleanup pattern', 'normal exits vs abnormal vs untrappable kill', 'demonitor(Ref, [flush]) cleaning stale DOWNs'],
          snippet: {
            lang: 'erlang',
            code: 'call_monitored(Pid, Req) ->\n    MRef = monitor(process, Pid),\n    Pid ! {call, self(), MRef, Req},\n    receive\n        {MRef, Reply} -> demonitor(MRef, [flush]), {ok, Reply};\n        {\'DOWN\', MRef, process, Pid, Reason} -> {error, {down, Reason}}\n    after 2000 -> demonitor(MRef, [flush]), {error, timeout}\n    end.',
            caption: 'Always pass [flush] to demonitor/2 so a racing DOWN message never pollutes the caller\'s mailbox.',
          },
          practice:
            'Demonstrate the difference between link/1, trap_exit, and monitor/2 across normal, custom-reason, and kill exits in erl, confirming demonitor([flush]) leaves mailboxes empty.',
        },
        {
          id: 'gen-server-callbacks-and-backpressure',
          title: 'OTP gen_server: callbacks, handle_continue, and backpressure',
          summary:
            'Never hand-roll production actor loops when OTP\'s gen_server handles sys debugging, hot code upgrades, caller monitoring, and supervision protocol compliance out of the box. Separate exported client wrapper functions from server callbacks (init/1, handle_call/3, handle_cast/2, handle_info/2, handle_continue/2), using handle_continue/2 to defer slow DB/network setup so Supervisor boot never stalls. Prefer synchronous gen_server:call/3 for backpressure—unchecked gen_server:cast/2 floods mailboxes under producer bursts.',
          topics: ['-behaviour(gen_server) standard callbacks', 'handle_continue/2 non-blocking startup', 'gen_server:call backpressure vs cast flooding', 'gen_server:reply/2 asynchronous deferred replies', '{noreply, State, hibernate} idle memory shrinking'],
          snippet: {
            lang: 'erlang',
            code: '-module(kv_srv).\n-behaviour(gen_server).\n-export([start_link/0, put/2, get/1, init/1, handle_call/3, handle_cast/2]).\n\nstart_link() -> gen_server:start_link({local, ?MODULE}, ?MODULE, #{}, []).\nput(K, V) -> gen_server:call(?MODULE, {put, K, V}).\nget(K)    -> gen_server:call(?MODULE, {get, K}).\ninit(S)   -> {ok, S}.\nhandle_call({put, K, V}, _From, S) -> {reply, ok, S#{K => V}};\nhandle_call({get, K}, _From, S)    -> {reply, maps:find(K, S), S}.\nhandle_cast(_Msg, S) -> {noreply, S}.',
            caption: 'gen_server separates client API wrappers cleanly from serialized callback state transitions.',
          },
          practice:
            'Build a gen_server connection lobby that monitors registered client PIDs, prunes dead clients in handle_info({\'DOWN\', ...}), and defers initial snapshot loading to handle_continue/2.',
        },
        {
          id: 'gen-statem-protocol-machines',
          title: 'Industrial state machines with OTP gen_statem',
          summary:
            'When a process behaves differently depending on its lifecycle phase (TCP handshake, circuit breaker, ATM/elevator controller, Raft follower/candidate/leader), encoding states as ad-hoc flags inside gen_server turns messy fast. OTP\'s gen_statem gives you explicit named states (callback_mode() -> state_functions), built-in state_timeout / generic timeouts that cancel automatically on state exit, next_event internal triggers, and the postpone action to buffer out-of-order messages cleanly until the next state arrives.',
          topics: ['-behaviour(gen_statem) and callback_mode/0', 'state_functions vs handle_event_function', '{state_timeout, Ms, Event} auto-canceling timers', 'postpone action for out-of-order events', '{next_event, internal, Msg} state entry hooks'],
          snippet: {
            lang: 'erlang',
            code: 'callback_mode() -> state_functions.\n\nlocked({call, From}, {code, Code}, #{secret := Code} = D) ->\n    {next_state, open, D, [{reply, From, unlocked}, {state_timeout, 5000, relock}]};\nlocked({call, From}, {code, _}, D) ->\n    {keep_state, D, [{reply, From, denied}]}.\n\nopen(state_timeout, relock, D) ->\n    {next_state, locked, D}.',
            caption: 'state_timeout automatically relocks after 5 seconds and auto-cancels if another event leaves open early.',
          },
          practice:
            'Implement a three-state circuit breaker (closed -> open -> half_open) using gen_statem with state_timeout cooldowns and failure-threshold counters tested via EUnit.',
        },
        {
          id: 'supervisors-and-otp-applications',
          title: 'OTP Supervisors, map child specs, and restart intensity budgets',
          summary:
            'A supervisor turns transient crashes into automatic self-healing by restarting children according to explicit dependency strategies (one_for_one, rest_for_one, one_for_all, or simple_one_for_one for dynamic worker pools). Configure sup_flags intensity and period carefully: if a worker crashes repeatedly from a persistent bug, exceeding max_restarts escalates cleanly up the supervision tree instead of looping infinitely. Bundle supervisors inside an OTP application behaviour so the application controller manages clean start/stop ordering.',
          topics: ['one_for_one, rest_for_one, one_for_all, simple_one_for_one', 'modern map SupFlags and ChildSpec syntax', 'permanent, transient, temporary restart types', 'brutal_kill vs graceful shutdown millisecond budgets', 'intensity and period escalation bounds'],
          snippet: {
            lang: 'erlang',
            code: 'init([]) ->\n    SupFlags = #{strategy => rest_for_one, intensity => 5, period => 30},\n    Children = [\n        #{id => registry, start => {my_reg, start_link, []}},\n        #{id => workers,  start => {my_worker_sup, start_link, []}, type => supervisor}\n    ],\n    {ok, {SupFlags, Children}}.',
            caption: 'Explicit intensity/period limits prevent infinite restart storms on persistent misconfigurations.',
          },
          practice:
            'Wire a two-tier supervision tree with a rest_for_one root supervisor and a simple_one_for_one worker pool, verifying crash escalation when a child exceeds intensity.',
        },
        {
          id: 'ets-dets-and-mnesia-storage',
          title: 'Concurrent ETS tables, match specs, DETS, and Mnesia tradeoffs',
          summary:
            'ETS (Erlang Term Storage) provides O(1) hash or O(log n) ordered_set concurrent in-memory tables outside any single process heap, scaling cleanly across cores with {read_concurrency, true}, {write_concurrency, true}, and lock-free ets:update_counter/4. Assign an {heir, HeirPid, Data} so a table survives its owner\'s crash, query efficiently in C inside ERTS via ets:select/2 match specifications, and know when DETS (2 GB disk tables) or Mnesia (distributed transactions, vulnerable to netsplit divergence) fit versus external databases.',
          topics: ['ets:new options (set, ordered_set, bag, concurrency)', 'ets:update_counter/4 and ets:select/2 match specs', 'table ownership and {heir, Pid, Data} transfer', 'dets 2 GB limit and flush semantics', 'Mnesia transactions and split-brain caveats'],
          practice:
            'Create a concurrent ETS cache guarded by an heir process, write an ets:select/2 match spec filtering records by timestamp range, and test owner crash survival.',
        },
      ],
      checkpoint:
        'Build a supervised OTP application featuring a gen_statem circuit breaker, a gen_server worker manager, an heir-protected concurrent ETS table, and EUnit crash-recovery tests.',
    },
    {
      level: 'expert',
      title: 'BeamAsm/ERTS internals, Common Test & PropEr, recon, distribution, and releases',
      goal: 'Inspect live ERTS/BeamAsm memory and schedulers, test distributed fault tolerance with Common Test and PropEr, build relx releases, and write safe NIFs/Ports.',
      lessons: [
        {
          id: 'beam-beamasm-and-lockfree-primitives',
          title: 'ERTS internals: BeamAsm JIT, per-process GC, Refc binaries, and atomics',
          summary:
            'Since OTP 24, ERTS compiles BEAM register bytecode into native x86_64 and ARM64 machine code on module load via BeamAsm—cutting CPU overhead sharply while preserving full reduction-based preemption and tracing. Master ERTS memory internals: small heaps collect independently per process, while >64-byte Refc binaries live off-heap and leak RAM if tiny sub-binaries stay referenced (break references with binary:copy/1). For extreme read-heavy config or lock-free counters across cores, use persistent_term, atomics, and counters.',
          topics: ['BeamAsm load-time native JIT (x86_64/ARM64)', 'per-process generational GC and fullsweep_after', 'off-heap Refc binaries and binary:copy/1 leak fixes', 'persistent_term (and global GC warning on updates)', 'atomics and counters lock-free multi-core arrays'],
          practice:
            'Measure throughput of 64 concurrent processes incrementing a gen_server vs ets:update_counter/4 vs counters:add/3, and inspect process binary retention with erlang:process_info(Pid, binary).',
        },
        {
          id: 'common-test-peer-and-proper',
          title: 'Multi-node Common Test (peer) and stateful PropEr property testing',
          summary:
            'While EUnit handles unit checks, OTP\'s Common Test (rebar3 ct) runs black-box integration, protocol, and multi-node cluster suites using OTP 25+ peer nodes (peer:start_link/1) to simulate real netsplits, node crashes, and message reordering. Pair Common Test with stateful property-based testing in PropEr (proper_statem): define an abstract state model and let PropEr generate thousands of random command sequences, shrinking failing interleavings to the minimal 3-step reproducer.',
          topics: ['Common Test suites (all/0, groups/0, init_per_suite)', 'OTP 25+ peer module for multi-node cluster tests', 'rebar3 ct HTML logs and coverage reports', 'PropEr generators and shrinking', 'stateful model checking with proper_statem'],
          practice:
            'Write a Common Test suite spinning up two peer nodes to test message delivery and reconnect recovery, plus a PropEr property testing a binary encoder/decoder round-trip.',
        },
        {
          id: 'production-observability-recon-and-tracing',
          title: 'Live production diagnostics with observer, recon, and recon_trace',
          summary:
            'Erlang systems are famous for safe live introspection in production—when you use bounded tools. Inspect top memory/mailbox/reduction processes with recon:proc_count/2, hunt Refc binary leaks with recon:bin_leak/1, check carrier fragmentation with recon_alloc:fragmentation(current), and trace live function calls with recon_trace:calls({Mod, Fn, \'_\'}, {10, 1000}) (which auto-disables after a strict rate limit, unlike raw dbg which can drown a live node in trace messages).',
          topics: ['erlang:process_info/2 and erlang:memory/0', 'recon:proc_count/2 and recon:bin_leak/1', 'recon_alloc memory carrier fragmentation audits', 'rate-limited live tracing with recon_trace:calls/2', 'why unbounded dbg tracing can crash busy nodes'],
          snippet: {
            lang: 'erlang',
            code: '%% Inspect top 5 largest mailboxes safely in a live shell:\n%% recon:proc_count(message_queue_len, 5).\n%% Rate-limit tracing to max 20 calls total:\n%% recon_trace:calls({kv_srv, handle_call, 3}, 20).',
            caption: 'Bounded recon calls let engineers diagnose live production spikes without risking trace storms.',
          },
          practice:
            'Attach to a running rebar3 shell under synthetic load, identify the top reduction and mailbox consumers using process_info/recon, and capture 10 rate-limited traces safely.',
        },
        {
          id: 'distributed-erlang-pg-and-tls',
          title: 'Distributed Erlang: EPMD, pg groups, TLS, and partition resilience',
          summary:
            'Distributed Erlang links nodes into a mesh via EPMD and shared cookies—secure every non-local cluster with TLS distribution (-proto_dist inet_tls) and restrict mesh explosion on large clusters via -connect_all false or hidden nodes. Use OTP 23+ pg (scoped distributed process groups backed by CRDT-like sync) instead of deprecated pg2 or global locks, tune +zdbbl (distribution buffer busy limit) to prevent head-of-line blocking under large binary transfers, and handle nodedown/nodeup reconciliation explicitly.',
          topics: ['EPMD, cookies, and inet_tls encrypted distribution', 'OTP pg scoped distributed process groups', 'net_kernel:monitor_nodes/1 nodedown/nodeup events', 'distribution buffer tuning (+zdbbl) and HOL blocking', 'hidden nodes and avoiding full-mesh scaling walls'],
          practice:
            'Connect two named Erlang nodes, join a scoped pg group, monitor node disconnects via net_kernel:monitor_nodes(true), and verify automatic group convergence when one node restarts.',
        },
        {
          id: 'relx-releases-vm-args-and-hot-upgrades',
          title: 'OTP releases (relx), vm.args tuning, and hot code loading',
          summary:
            'Ship Erlang applications as immutable self-contained releases via rebar3 release (powered by relx), separating runtime configuration (sys.config.src) and ERTS tuning flags (vm.args: +P process limit, +Q port limit, +sbwt scheduler busy-wait) from compiled BEAM files. Understand ERTS\'s two-version module code server: calling Mod:Fn() crosses into the newest loaded version while bare local Fn() stays on the old version—enabling zero-downtime hot upgrades via code_change/3 and appup/relup when operational constraints justify the complexity.',
          topics: ['rebar3 release (relx) self-contained tarballs', 'sys.config.src env substitution and vm.args flags', 'two-version module code server (current vs old)', 'fully-qualified Mod:Fn() vs local call upgrade rule', 'code_change/3, appup, and relup hot upgrades'],
          practice:
            'Configure relx in rebar.config with sys.config.src and vm.args, assemble a release with rebar3 release, boot it in foreground/daemon mode, and attach with bin/app remote_console.',
        },
        {
          id: 'ports-nifs-and-c-nodes',
          title: 'Native C/Rust boundaries: Ports, C-Nodes, and dirty NIFs',
          summary:
            'Because Erlang runs soft-real-time services, native C/Rust code must NEVER block a normal BEAM scheduler for more than ~1 millisecond or crash the VM address space. Choose Ports (open_port/2 over stdio pipes) or C-Nodes (erl_interface over TCP) whenever crash isolation matters most; reserve erl_nif.h NIFs for nanosecond hot paths, marking heavy routines ERL_NIF_DIRTY_JOB_CPU_BOUND or yielding cooperatively with enif_consume_timeslice so BEAM fairness stays intact.',
          topics: ['open_port/2 OS-process isolation and {packet, 4}', 'erl_interface C-Nodes speaking distribution protocol', 'erl_nif.h NIFs and shared-memory segfault risk', '1 ms scheduler rule and ERL_NIF_DIRTY_JOB_CPU_BOUND', 'enif_consume_timeslice cooperative yielding'],
          practice:
            'Write an Erlang Port wrapper talking length-prefixed ({packet, 4}) binary frames to an external helper process, verifying Supervisor recovery when the OS child exits abnormally.',
        },
      ],
      checkpoint:
        'Package a multi-node distributed OTP application with rebar3 release, Common Test peer-node netsplit suites, PropEr properties, and a recon/process_info observability runbook.',
    },
  ],
  projects: [
    {
      id: 'binary-weather-postcard',
      title: 'Bit-syntax binary weather frame encoder and decoder',
      level: 'foundation',
      pitch:
        'Design a compact binary packet format packing a 4-bit version, 12-bit station ID, signed 16-bit big-endian temperature, and length-prefixed UTF-8 message using Erlang bit syntax. Reject truncated or invalid frames cleanly via multi-clause heads without ever creating dynamic atoms.',
      skills: ['bit syntax and endianness', 'multi-clause guards', 'iolists and binaries'],
      milestones: [
        'Implement encode/1 and decode/1 handling arbitrary trailing bytes and signed temperatures',
        'Use maybe ... ?= ... else ... end to validate checksums and field ranges flatly',
        'Verify round-trip encoding plus truncated and corrupt binary inputs in the erl shell',
      ],
    },
    {
      id: 'tagged-station-aggregator',
      title: 'Multi-clause telemetry classifier and iolist report printer',
      level: 'foundation',
      pitch:
        'Process mixed batches of tagged station tuples ({ok, Station, Temp}, {offline, Station}, {calibrating, ...}) using strict =:= checks, guarded function clauses, and tail-recursive accumulators. Render aligned summary tables via zero-copy iolists.',
      skills: ['tuples and =:= matching', 'guarded function clauses', 'iolists and lists:reverse'],
      milestones: [
        'Classify five distinct telemetry tuple shapes using ordered guarded clauses',
        'Accumulate per-station min/max/average statistics in a single tail-recursive pass',
        'Format reports strictly as iolists without ++ string concatenation loops',
      ],
    },
    {
      id: 'raw-binary-term-journal',
      title: 'Crash-safe term journal backed by disk_log and safe decoding',
      level: 'core',
      pitch:
        'Build an append-only event journal in a rebar3 library supporting both human-readable file:consult/1 exports and fast binary disk_log segments decoded strictly via binary_to_term(Bin, [safe]). Annotate every public API with -type/-spec and verify with Dialyzer and EUnit.',
      skills: ['disk_log and raw file I/O', 'binary_to_term([safe])', 'rebar3, EUnit, and Dialyzer'],
      milestones: [
        'Append length-framed terms safely with try ... after handle cleanup',
        'Implement safe replay rejecting malformed payloads or unknown atoms via [safe]',
        'Pass rebar3 eunit and rebar3 dialyzer with zero warnings',
      ],
    },
    {
      id: 'parallel-directory-census',
      title: 'Recursive directory census with maps:update_with and EUnit fixtures',
      level: 'core',
      pitch:
        'Traverse nested directory trees cleanly to count file extensions, total bytes, and unreadable entries using maps:update_with/4, compile-time records for summaries, and O(n) tail recursion. Exercise permission errors and empty folders via EUnit setup/cleanup fixtures.',
      skills: ['maps (=> vs :=) and records', 'tail recursion', 'EUnit fixtures'],
      milestones: [
        'Walk arbitrary directory depths tracking extension counts and byte histograms in maps',
        'Isolate unreadable paths into structured {error, Path, Reason} entries without crashing',
        'Validate deterministic results using EUnit {setup, ...} temporary directory fixtures',
      ],
    },
    {
      id: 'rate-limited-token-bucket',
      title: 'Monitored actor chess clock and rate-limiter toolkit',
      level: 'core',
      pitch:
        'Coordinate turns and deadlines between independent Erlang processes using erlang:monotonic_time/1, make_ref() selective receive, and demonitor(Ref, [flush]). Ensure sudden player crashes notify the arbiter immediately with zero leaked mailbox messages.',
      skills: ['make_ref() selective receive', 'monitors and demonitor([flush])', 'erlang:monotonic_time/1'],
      milestones: [
        'Track remaining time with monotonic clocks immune to wall-clock NTP jumps',
        'Correlate turn handoffs via make_ref() and detect crashed player PIDs via DOWN signals',
        'Verify timeout and crash scenarios deterministically inside EUnit suites',
      ],
    },
    {
      id: 'gen-statem-circuit-breaker',
      title: 'OTP gen_statem circuit breaker with ETS metrics',
      level: 'advanced',
      pitch:
        'Implement a production-style circuit breaker using gen_statem (closed, open, half_open states) with automatic state_timeout cooldowns, postponed probe gating, and lock-free ETS/counters telemetry. Supervise the breaker cleanly under an OTP supervisor.',
      skills: ['gen_statem state_functions', 'state_timeout and postpone', 'ETS / counters telemetry'],
      milestones: [
        'Model closed, open, and half_open transitions cleanly using state_functions mode',
        'Expose lock-free success/rejection/trip counts via ETS or Erlang counters',
        'Test burst failures, cooldown auto-recovery, and supervisor restarts in EUnit',
      ],
    },
    {
      id: 'supervised-connection-lobby',
      title: 'Fault-tolerant TCP/actor connection lobby with heir ETS',
      level: 'advanced',
      pitch:
        'Build a supervised chat or room broker combining a gen_server lobby, dynamic simple_one_for_one room workers, client PID monitoring, and an heir-protected ETS routing table. Prove crashed rooms and disconnected clients self-heal cleanly.',
      skills: ['gen_server and monitors', 'OTP supervision trees', 'ETS {heir, ...} survival'],
      milestones: [
        'Supervise registry, ETS heir, and worker pool under a rest_for_one tree',
        'Automatically prune disconnected clients upon receiving {\'DOWN\', ...} notifications',
        'Kill active room and table-owner PIDs in tests and verify zero lost routing state',
      ],
      stretch: 'Accept real concurrent TCP connections using gen_tcp with {active, once} backpressure.',
    },
    {
      id: 'gen-tcp-resp-kv-server',
      title: 'Backpressured gen_tcp Redis-subset server with {active, once}',
      level: 'advanced',
      pitch:
        'Build a concurrent TCP key-value server speaking a Redis RESP subset over gen_tcp using {active, once} socket flow control so fast clients can never flood process mailboxes. Store data in concurrent ETS tables and isolate each socket in its own supervised worker.',
      skills: ['gen_tcp {active, once} backpressure', 'bit syntax protocol parsing', 'ETS concurrent storage'],
      milestones: [
        'Implement a streaming RESP parser handling partial TCP frames across packet boundaries',
        'Enforce socket-level backpressure via inet:setopts(Sock, [{active, once}]) per frame',
        'Benchmark 200 concurrent clients and verify clean cleanup on abrupt socket drops',
      ],
    },
    {
      id: 'durable-ack-job-broker',
      title: 'Durable supervised dispatch broker with disk_log & PropEr',
      level: 'expert',
      pitch:
        'Architect a RabbitMQ-inspired job queue broker persisting enqueued jobs to disk_log, dispatching to monitored consumers with explicit ACK/NACK and redelivery on consumer death, and verifying delivery invariants with stateful PropEr model checking. Audit Refc binary retention under load.',
      skills: ['OTP supervision & gen_server', 'disk_log durability', 'PropEr stateful testing & recon'],
      milestones: [
        'Persist job enqueue/ack transitions to disk_log and rebuild queue state on restart',
        'Redeliver unacknowledged jobs automatically when a monitored consumer exits or times out',
        'Verify zero lost jobs across random crash/ack sequences with PropEr and recon_alloc audits',
      ],
    },
    {
      id: 'clustered-pg-station-collector',
      title: 'Multi-node distributed collector packaged with relx & Common Test',
      level: 'expert',
      pitch:
        'Build a distributed multi-node telemetry collector using OTP pg process groups, net_kernel node monitoring, and idempotent sequence-numbered replay across simulated netsplits. Package as a rebar3/relx release and verify reconnect drills automatically using Common Test peer nodes.',
      skills: ['OTP pg & distributed Erlang', 'rebar3 release (relx)', 'Common Test peer multi-node'],
      milestones: [
        'Coordinate per-station supervised workers across nodes using scoped OTP pg groups',
        'Reconcile buffered readings idempotently after node disconnects and reconnects',
        'Assemble a relx release with vm.args/sys.config.src and pass Common Test peer cluster drills',
      ],
    },
  ],
  books: [
    {
      title: 'Programming Erlang (2nd Edition)',
      author: 'Joe Armstrong',
      kind: 'book',
      note: 'Written by Erlang\'s co-creator; communicates the concurrency philosophy, bit syntax, OTP, and fault tolerance directly from the source.',
    },
    {
      title: 'Learn You Some Erlang for Great Good!',
      author: 'Fred Hébert',
      kind: 'book',
      free: true,
      url: 'https://learnyousomeerlang.com/',
      note: 'Approachable, witty, and surprisingly deep guide from pattern matching through gen_statem, Common Test, and releases.',
    },
    {
      title: 'Designing for Scalability with Erlang/OTP',
      author: 'Francesco Cesarini and Steve Vinoski',
      kind: 'book',
      note: 'Production architecture manual covering supervision trees, OTP behaviours, scaling, and operational resilience.',
    },
    {
      title: 'Erlang in Anger',
      author: 'Fred Hébert',
      kind: 'book',
      free: true,
      url: 'https://www.erlang-in-anger.com/',
      note: 'Essential free operations handbook on running live BEAM nodes, hunting memory/binary leaks, overload protection, and recon.',
    },
  ],
  resources: [
    {
      title: 'Erlang/OTP Official Documentation',
      kind: 'docs',
      url: 'https://www.erlang.org/doc/',
      free: true,
      note: 'Authoritative reference for ERTS, Efficiency Guide, OTP Design Principles, gen_statem, ETS, and Common Test.',
    },
    {
      title: 'Erlang Efficiency Guide',
      kind: 'docs',
      url: 'https://www.erlang.org/doc/system/efficiency_guide.html',
      free: true,
      note: 'Official deep dive into BEAM binary matching optimizations, memory layout, lists, ETS, and process tuning.',
    },
    {
      title: 'Rebar3 Official Documentation',
      kind: 'tool',
      url: 'https://rebar3.org/docs/',
      free: true,
      note: 'Standard build, dependency, Dialyzer, EUnit, Common Test, and relx release tool for Erlang/OTP.',
    },
    {
      title: 'Learn You Some Erlang (Free Online)',
      kind: 'book',
      url: 'https://learnyousomeerlang.com/',
      free: true,
      note: 'Complete online edition of Fred Hébert\'s acclaimed Erlang and OTP textbook.',
    },
    {
      title: 'Exercism Erlang Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/erlang',
      free: true,
      note: 'Structured practice problems backed by EUnit test suites to build fluency in recursion, bit syntax, and guards.',
    },
  ],
}
