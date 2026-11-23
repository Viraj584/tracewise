import type { Language } from '../schema'

export const language: Language = {
  id: 'ruby',
  name: 'Ruby',
  family: 'scripting',
  year: 1995,
  creators: 'Yukihiro Matsumoto',
  paradigms: ['object-oriented', 'functional', 'metaprogramming'],
  typing: 'dynamic, strong, duck typed (optional RBS/Sorbet static checking)',
  usedFor: ['web applications (Rails, Sinatra, Roda)', 'developer CLIs and build tools (Homebrew, Bundler)', 'automation and text pipelines', 'high-productivity SaaS backends'],
  tagline: 'Express clear domain models with pure objects, composable blocks, Enumerable pipelines, and YJIT-accelerated performance.',
  hello: {
    lang: 'ruby',
    code: "# frozen_string_literal: true\n\nputs 'Hello from Ruby'",
  },
  visual: 'functional-pipeline',
  related: ['elixir', 'crystal', 'python', 'smalltalk', 'php'],
  stages: [
    {
      level: 'foundation',
      title: 'Objects, truthiness, strings, collections, and IRB',
      goal: 'Write idiomatic Ruby 3 scripts using pure message passing, frozen strings, safe Hash/Array lookups, keyword arguments, and clean CLI parsing.',
      lessons: [
        {
          id: 'irb-objects-and-messages',
          title: 'Pure object model, IRB exploration, and frozen_string_literal',
          summary:
            'In Ruby every value—including integers (42), nil, classes, and ranges—is a first-class object that responds to messages via methods, and every method returns the value of its last evaluated expression implicitly. Use irb (Interactive Ruby) to inspect any object live with .class, .methods, and .ancestors. Put # frozen_string_literal: true at the top of every source file so string literals are immutable and shared rather than allocating a fresh heap String on every loop iteration.',
          topics: ['irb interactive inspection (.class, .methods)', 'message passing and implicit returns', '# frozen_string_literal: true pragma', 'managing Ruby versions (mise / rbenv)', 'p vs puts vs pp debugging output'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\ndef hypotenuse(a, b)\n  Math.hypot(a, b)\nend\n\nputs 3.times.map { |i| \"step-#{i}\" }.join(', ')",
            caption: 'Numbers like 3 are full objects with methods such as .times, and the last expression returns implicitly.',
          },
          practice:
            'Open irb, inspect the class hierarchy and methods of 42, nil, :ok, and "hi", and write a small frozen-string script comparing object_id of repeated literals with and without # frozen_string_literal: true.',
        },
        {
          id: 'truthiness-conditionals-and-case',
          title: 'Ruby truthiness, safe navigation (&.), and case/when',
          summary:
            'Ruby has the simplest truthiness rule of any mainstream scripting language: ONLY false and nil are falsy—0, "", [], and {} are all TRUTHY, which routinely trips up developers coming from Python or JavaScript. Use trailing if/unless modifiers for concise guard clauses, &. for nil-safe method chaining, and case/when (powered by the === case-equality operator on Ranges, Regexes, and Classes). Watch the classic ||= memoization trap: if a computed value legitimately equals false or nil, @cached ||= compute recomputes it on every call—use defined?(@cached) instead.',
          topics: ['only false and nil are falsy', 'guard clauses with if / unless modifiers', 'safe navigation (&.)', 'case / when and === operator', '||= memoization false/nil pitfall'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\ndef classify_http(code)\n  case code\n  when 200..299 then :ok\n  when 401, 403 then :auth_error\n  when 400..499 then :client_error\n  when 500..599 then :server_error\n  else :unknown\n  end\nend",
            caption: 'case/when uses Range#=== so range membership checks read like prose.',
          },
          practice:
            'Write a small test script demonstrating that 0, "", and [] are truthy in Ruby, and fix a broken ||= memoizer that caches a boolean false result.',
        },
        {
          id: 'strings-symbols-and-mutability',
          title: 'Strings, Symbols, heredocs, and bang (!) conventions',
          summary:
            'Double-quoted strings evaluate interpolation ("pin #{id}") and escape sequences, single-quoted strings stay literal, and squiggly heredocs (<<~MSG) strip shared leading indentation cleanly. Symbols (:active) are immutable interned identifiers ideal for Hash keys and enum-like states. Know Ruby\'s bang (!) convention: methods like strip! or gsub! mutate the receiver in place AND return nil if no change occurred—chaining text.strip!.downcase crashes with NoMethodError on nil whenever text had no whitespace!',
          topics: ['double vs single quotes and <<~ heredocs', 'Symbol interned identifiers vs String', 'encoding awareness (UTF-8 by default)', 'bang (!) in-place mutation returning nil', 'String#dup / +"" when mutation is needed'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\nbanner = <<~TXT\n  Service: #{ENV.fetch('APP_NAME', 'tracewise')}\n  Mode:    strict\nTXT\nputs banner.strip.downcase # safe: non-bang never returns nil",
            caption: 'Squiggly heredocs preserve readable indentation and non-bang chains never surprise with nil.',
          },
          practice:
            'Demonstrate in irb how "hello".strip! returns nil while " hello ".strip! returns "hello", then write a safe multi-line report formatter using <<~ heredocs.',
        },
        {
          id: 'arrays-hashes-and-fetch',
          title: 'Arrays, Hashes, fetch/dig, and the Hash.new([]) bug',
          summary:
            'Ruby Arrays support negative indexing (xs[-1]), slices, and set operators (&, |, -), while Hashes preserve insertion order and support clean shorthand syntax ({ host:, port: }). Prefer .fetch(:key) or .fetch(:key, default) over hash[:key] when missing keys should raise KeyError instead of propagating silent nil, and use .dig(:user, :address, :city) for nested structures. Never write Hash.new([]) to group items—every missing key shares the EXACT SAME mutable Array object! Always pass a block: Hash.new { |h, k| h[k] = [] }.',
          topics: ['Array slicing, negative offsets, set ops', 'Hash#fetch vs [] silent nil', 'Hash#dig nested traversal', 'Hash.new { |h, k| h[k] = [] } vs Hash.new([]) trap', 'Ruby 3.1+ shorthand { host:, port: }'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\nby_tag = Hash.new { |h, k| h[k] = [] } # fresh array per missing key\n[[:io, 'disk'], [:cpu, 'alu'], [:io, 'net']].each { |k, v| by_tag[k] << v }\nputs by_tag.fetch(:io).join(', ')",
            caption: 'Block-initialized Hashes avoid the notorious shared-array bug of Hash.new([]).',
          },
          practice:
            'Reproduce the Hash.new([]) shared-mutation bug in 4 lines, fix it with the block form, and build a symbol-keyed inventory index using fetch and dig.',
        },
        {
          id: 'methods-keywords-and-splats',
          title: 'Keyword arguments, splats, and Ruby 3.2 Data.define',
          summary:
            'Ruby methods excel at clarity through required and optional keyword arguments (def fetch(url, timeout: 5, retries: 3)), and Ruby 3 strictly separates positional Hash arguments from keyword arguments (**opts) to eliminate subtle ambiguity. Use predicate (?) suffixes for boolean queries (empty?, valid?) and adopt Ruby 3.2+ Data.define(:host, :port) whenever you need tiny, immutable, frozen value objects with structural equality, destructuring, and .with(...) updates built in.',
          topics: ['required & optional keyword arguments', 'Ruby 3 strict positional vs **kwargs split', '*args splat and forwarding (...)', 'predicate (?) naming conventions', 'Data.define immutable value objects'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\nEndpoint = Data.define(:host, :port)\nprod = Endpoint.new(host: 'api.local', port: 443)\nalt  = prod.with(port: 8443) # returns new frozen Data instance",
            caption: 'Data.define gives frozen value objects with equality and .with updates in one line.',
          },
          practice:
            'Define an immutable SensorReading via Data.define, write a keyword-argument factory method with default bounds, and test .with updates and frozen immutability.',
        },
        {
          id: 'ranges-regex-and-cli-scripts',
          title: 'Ranges, safe regex anchors (\\A/\\z), and OptionParser CLIs',
          summary:
            'Ruby supports inclusive (1..10), exclusive (0...n), endless (1..), and beginless (..0) ranges that work smoothly with slicing and case matching. Regular expressions are first-class literals (/.../) supporting named captures—crucially, always anchor whole-string validation with \\A and \\z instead of ^ and $, because in Ruby ^ and $ match EVERY newline inside a multiline string (a classic security bypass in email/URL validators!). Use the stdlib OptionParser to turn scripts into clean, self-documenting CLI tools.',
          topics: ['inclusive (..), exclusive (...), endless ranges', 'regex literals and named captures (?<name>)', '\\A/\\z whole-string vs ^/$ per-line security bug', 'MatchData and String#scan', 'stdlib OptionParser CLI flags'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\nSLUG = /\\A[a-z0-9]+(?:-[a-z0-9]+)*\\z/\nputs SLUG.match?('trace-wise')       # true\nputs SLUG.match?(\"good\\n<script>\")   # false (would pass with ^ and $!)",
            caption: 'Always use \\A and \\z in Ruby regexes to prevent multiline injection bypasses.',
          },
          practice:
            'Build an OptionParser CLI tool that validates and tallies structured log lines using \\A...\\z anchored regexes and prints top counts.',
        },
      ],
      checkpoint:
        'Build a frozen-string Ruby CLI tool using OptionParser, Data.define, Hash#fetch, and \\A...\\z regexes that parses a text log, normalizes records, reports missing/malformed fields cleanly, and summarizes frequencies.',
    },
    {
      level: 'core',
      title: 'Blocks, Enumerable, duck-typed OOP, modules, and testing',
      goal: 'Compose expressive Enumerable pipelines, structure duck-typed classes and modules cleanly, manage resources safely, and test with Minitest or RSpec.',
      lessons: [
        {
          id: 'blocks-yield-procs-and-lambdas',
          title: 'Blocks, yield, Symbol#to_proc, Procs, and lambdas',
          summary:
            'Blocks are Ruby\'s signature abstraction: any method can accept an implicit block and invoke it with yield, powering iteration, transaction wrappers, and resource scoping cleanly. Convert method names into blocks with &:strip (calling Symbol#to_proc). When storing callables as objects, prefer stabby lambdas (->(x) { x * 2 }) over Proc.new: lambdas enforce exact argument count (arity) and return locally from the lambda, whereas Proc.new silently drops extra arguments and a return inside a Proc exits the ENCLOSING method.',
          topics: ['implicit blocks, yield, block_given?', '&:method Symbol#to_proc shorthand', 'capturing &block as a Proc', 'lambda (->) vs Proc arity & return semantics', 'closures capturing lexical bindings'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\ndef measure(label)\n  t0 = Process.clock_gettime(Process::CLOCK_MONOTONIC)\n  result = yield\n  dt = ((Process.clock_gettime(Process::CLOCK_MONOTONIC) - t0) * 1000).round(2)\n  puts \"#{label}: #{dt} ms\"; result\nend",
            caption: 'yield lets a wrapper handle monotonic timing cleanly around any caller-supplied block.',
          },
          practice:
            'Write a transaction/timing helper using yield, and build a short demo contrasting return and wrong-arity behavior between Proc.new and ->(a, b) { a + b }.',
        },
        {
          id: 'enumerable-pipelines-and-custom-each',
          title: 'Mastering Enumerable and writing composable custom iterators',
          summary:
            'Including the Enumerable module into any class that implements a single #each method instantly grants dozens of battle-tested operations: map, select, reject, filter_map, flat_map, group_by, tally, partition, chunk, zip, and each_with_object. Return to_enum(__method__) unless block_given? at the top of your own #each method so callers can chain .with_index or .lazy seamlessly. Prefer filter_map over chaining .map { ... }.compact to avoid allocating an intermediate array.',
          topics: ['include Enumerable + def each', 'to_enum(__method__) unless block_given?', 'filter_map, flat_map, tally, group_by', 'each_with_object vs reduce', 'min_by, max_by, sort_by (Schwartzian transform)'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\nreadings = ['12.5', 'bad', '8.0', '19.2']\nvalid = readings.filter_map { |s| Float(s, exception: false) }\navg   = valid.sum / valid.size.to_f",
            caption: 'filter_map paired with Float(s, exception: false) parses and drops invalid inputs in one pass.',
          },
          practice:
            'Implement a custom LogBatch class including Enumerable with to_enum support, and compute per-level counts, top-3 slow paths, and averages using tally, group_by, and max_by.',
        },
        {
          id: 'classes-duck-typing-and-data-define',
          title: 'Duck typing, small collaborators, and dependency injection',
          summary:
            'Idiomatic Ruby object design (championed by Sandi Metz) focuses on messages between small, loosely coupled collaborators rather than rigid class hierarchies or is_a? type checks. Inject collaborators (like clock: Time, store: FileStore.new) via keyword arguments in initialize so production classes stay decoupled and unit tests substitute lightweight 5-line duck-typed fakes instead of fragile mocking frameworks. Expose read-only state via attr_reader and keep helper methods private so class boundaries remain crisp.',
          topics: ['duck typing over is_a? / kind_of?', 'constructor keyword dependency injection', 'attr_reader vs attr_accessor discipline', 'private / protected method visibility', 'value objects with Data.define'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\nclass AlertNotifier\n  def initialize(transport:, clock: Time)\n    @transport = transport\n    @clock = clock\n  end\n  def notify(msg) = @transport.deliver(\"[#{@clock.now.utc.iso8601}] #{msg}\")\nend",
            caption: 'Injecting transport and clock lets tests verify AlertNotifier with tiny plain Ruby fakes.',
          },
          practice:
            'Build an AlertNotifier and a 6-line SpyTransport fake that records delivered messages, testing formatting and error handling without any mocking gem.',
        },
        {
          id: 'modules-include-prepend-and-ancestors',
          title: 'Modules: namespacing, include vs prepend, and method lookup',
          summary:
            'Ruby uses Modules both as namespaces (module Billing; class Invoice; end; end) and as single-inheritance-safe mixins. Knowing the exact ancestor chain (MyClass.ancestors) prevents lookup surprises: include inserts the module directly AFTER the class (so the class can override it and call super), prepend inserts the module BEFORE the class (ideal for logging or instrumentation decorators wrapping existing methods), and extend adds module methods directly onto an object or class singleton. Avoid sprawling "Concern" modules that hide circular dependencies across dozens of classes.',
          topics: ['module namespacing (Foo::Bar)', 'include vs prepend vs extend', 'inspecting Class.ancestors lookup chain', 'super vs super() argument forwarding', 'avoiding tangled mixin/Concern soup'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\nmodule Timed\n  def call(*args)\n    t0 = Process.clock_gettime(Process::CLOCK_MONOTONIC)\n    super.tap { puts \"elapsed=#{((Process.clock_gettime(Process::CLOCK_MONOTONIC) - t0) * 1000).round(2)}ms\" }\n  end\nend\nclass Job; prepend Timed; def call(x) = x * 2; end",
            caption: 'prepend places Timed ahead of Job in Job.ancestors so Timed#call wraps Job#call via super.',
          },
          practice:
            'Create two modules applied via include and prepend onto a class, print MyClass.ancestors and method(:run).owner, and trace how super traverses the chain.',
        },
        {
          id: 'exceptions-ensure-and-resource-blocks',
          title: 'Exception hierarchy, ensure cleanup, and block resource scoping',
          summary:
            'Always subclass StandardError for custom domain exceptions and rescue specific classes—NEVER write bare rescue Exception, which intercepts Interrupt (Ctrl-C), SignalException, and NoMemoryError and makes processes unkillable! Scope files, sockets, and database connections with block forms (File.open(path) { |f| ... }) or custom yield + ensure wrappers so cleanup executes deterministically even when an exception unwinds the stack. Use retry inside rescue strictly with an explicit bounded attempt counter.',
          topics: ['StandardError vs Exception danger', 'custom domain exception subclasses', 'begin / rescue / else / ensure', 'bounded retry loops', 'block-scoped File.open resource safety'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\nclass TransientError < StandardError; end\n\ndef with_retries(max: 3)\n  attempts = 0\n  begin; attempts += 1; yield\n  rescue TransientError; retry if attempts < max; raise\n  end\nend",
            caption: 'Rescuing only TransientError with a bounded counter avoids infinite retry loops and keeps Ctrl-C working.',
          },
          practice:
            'Write a block-scoped TempFileLock helper using yield and ensure, plus a bounded with_retries helper tested against transient versus fatal exceptions.',
        },
        {
          id: 'testing-minitest-rspec-and-bundler',
          title: 'Bundler workflows, Minitest/RSpec suites, and RuboCop',
          summary:
            'Bundler locks exact dependency trees in Gemfile.lock and isolates execution via bundle exec so every developer and CI runner loads identical gem versions. Ruby offers two first-class test frameworks: Minitest (fast, minimal, bundled with Ruby, plain Ruby classes) and RSpec (expressive describe/context/it DSL with rich matchers). Pair your test suite with RuboCop in CI to enforce frozen_string_literal, catch common bugs, and keep code style consistent across teams.',
          topics: ['Gemfile, Gemfile.lock, and bundle exec', 'Minitest::Test fast unit suites', 'RSpec describe/context/let/expect', 'duck-typed fakes & verified doubles', 'RuboCop linting and auto-correction'],
          practice:
            'Set up a Bundler project with a Gemfile, write a Minitest (or RSpec) test suite covering a small Enumerable domain library, and pass rubocop with zero offenses.',
        },
      ],
      checkpoint:
        'Build a Bundler-managed Ruby library implementing a trail/ledger report engine with custom Enumerable classes, duck-typed injected collaborators, prepend instrumentation, safe block resource scoping, and full Minitest/RSpec coverage.',
    },
    {
      level: 'advanced',
      title: 'Pattern matching, lazy streams, metaprogramming, concurrency, and Rack',
      goal: 'Destructure complex payloads with Ruby 3 pattern matching, stream huge files lazily, wield metaprogramming responsibly, coordinate threads/Fibers/Ractors, and build Rack web stacks.',
      lessons: [
        {
          id: 'ruby3-pattern-matching',
          title: 'Ruby 3 structural pattern matching (case/in and =>)',
          summary:
            'Ruby 3 introduced rich structural pattern matching via case ... in (and single-line rightward matching payload => { id:, items: [first, *rest] }), simultaneously checking types, Hash keys, Array lengths, and guard clauses (if) while binding local variables. Unlike case/when, a non-matching case/in raises NoMatchingPatternError unless an else branch is supplied, making unexpected API payload shapes fail loudly. Prefix an outer variable with the pin operator (^expected_id) when matching its value rather than rebinding a new variable.',
          topics: ['case ... in array and hash patterns', 'variable pinning (^var) and as-bindings (=> x)', 'guard clauses (in { n: } if n > 0)', 'rightward destructuring (x => { a:, b: })', 'deconstruct and deconstruct_keys on custom classes'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\ndef handle_event(ev)\n  case ev\n  in { type: 'reading', sensor: String => id, value: (0..100) => v }\n    \"ok:#{id}=#{v}\"\n  in { type: 'error', code: Integer => c }\n    \"err:#{c}\"\n  end\nend",
            caption: 'Pattern matching validates nested JSON shapes, types, and numeric ranges in one readable expression.',
          },
          practice:
            'Implement a JSON webhook event dispatcher using case/in with variable pinning, array rest patterns, and custom deconstruct_keys on a domain Data class.',
        },
        {
          id: 'enumerator-lazy-and-fiber-generators',
          title: 'Constant-memory Enumerator::Lazy and pull generators',
          summary:
            'Calling File.readlines(path).select { ... }.map { ... } loads an entire multi-gigabyte file into RAM before filtering a single line. Switching to File.foreach(path).lazy.filter_map { ... }.take(100).force pulls one line at a time through the entire chain and stops reading the file the instant 100 matches are found! For paginated HTTP APIs or tree walks, wrap cursor state inside Enumerator.new { |yielder| ... } so callers get full Enumerable and .lazy ergonomics automatically.',
          topics: ['File.foreach constant-memory line reading', 'Enumerator::Lazy (.lazy ... .force)', 'short-circuiting infinite ranges ((1..).lazy)', 'Enumerator.new { |y| y << val } generators', 'lazy overhead on small in-memory arrays'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\ndef first_errors(path, limit: 20)\n  File.foreach(path, chomp: true).lazy\n      .filter_map { |line| line if line.include?('ERROR') }\n      .take(limit)\n      .force\nend",
            caption: 'File.foreach.lazy stops scanning a gigabyte log file the moment the 20th match is found.',
          },
          practice:
            'Write an Enumerator.new paginated cursor generator and a lazy multi-file corpus searcher, verifying it stops reading immediately after hitting a match limit.',
        },
        {
          id: 'object-model-and-metaprogramming',
          title: 'The Ruby object model, eigenclasses, and disciplined metaprogramming',
          summary:
            'Every Ruby object has a hidden singleton class (eigenclass) where per-object methods (and class methods on Class instances) live, allowing clean DSLs built with define_method, class_eval, and instance_exec. Whenever you intercept dynamic messages with method_missing, you MUST also define respond_to_missing? so respond_to?, method(:foo), and introspection keep working—and prefer static define_method over method_missing because it is faster, debuggable, and visible to grep. Remember the golden rule of Ruby metaprogramming: write the plain, boring class first and only reach for metaprogramming when removing genuine repetitive boilerplate.',
          topics: ['singleton class (class << self)', 'define_method vs method_missing', 'mandatory respond_to_missing? pairing', 'instance_exec declarative DSL builders', 'Refinements vs dangerous global monkey-patching'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\nclass ConfigDSL\n  attr_reader :rules\n  def initialize(&block) = (@rules = {}; instance_exec(&block))\n  def route(path, to:) = @rules[path] = to\nend\ncfg = ConfigDSL.new { route '/health', to: 'HealthCheck' }",
            caption: 'instance_exec powers clean Ruby DSLs like Rake, RSpec, and Sinatra in five lines.',
          },
          practice:
            'Build a tiny declarative validation or routing DSL using instance_exec and define_method, plus inspect singleton_class and Method#owner in irb.',
        },
        {
          id: 'threads-gvl-queues-and-mutex',
          title: 'CRuby Threads, the GVL, SizedQueue, and Mutex safety',
          summary:
            'CRuby (MRI) threads are real OS threads governed by the Global VM Lock (GVL): only one thread executes pure Ruby bytecode at a time, BUT CRuby releases the GVL whenever a thread waits on network sockets, database queries, disk I/O, or sleep—making thread pools great for I/O-bound concurrency! Always synchronize compound mutations (counter += 1 is NOT atomic!) with a Mutex, coordinate producer-consumer pipelines with Thread::SizedQueue (which applies automatic backpressure when full), and remember to close the queue (queue.close) so worker loops exit cleanly.',
          topics: ['CRuby GVL: I/O concurrency vs CPU serialization', 'Thread::Queue and Thread::SizedQueue backpressure', 'queue.close graceful worker shutdown', 'Mutex#synchronize for compound state', 'Thread.report_on_exception and joining workers'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\nq = Thread::SizedQueue.new(16)\nworkers = 4.times.map do\n  Thread.new { while (job = q.pop); process(job); end }\nend\njobs.each { |j| q << j }\nq.close\nworkers.each(&:join)",
            caption: 'SizedQueue bounds backlog memory and q.close wakes all workers cleanly with nil on drain.',
          },
          practice:
            'Build a 4-thread SizedQueue importer that concurrently fetches/parses items while collecting errors safely under a Mutex and shuts down cleanly via queue.close.',
        },
        {
          id: 'fibers-async-and-ractors',
          title: 'Non-blocking Fiber schedulers (async) and Ruby 3 Ractors',
          summary:
            'Ruby 3 expanded concurrency beyond classic Threads in two directions: first, non-blocking Fibers paired with a Fiber::Scheduler (implemented by the async gem and Falcon web server) multiplex tens of thousands of concurrent HTTP/WebSocket connections on a single thread using standard blocking-looking Ruby I/O calls—zero async/await coloring! Second, Ractor brings true multi-core CPU parallelism inside one CRuby process by isolating heaps and passing either deep-copied or Ractor.make_shareable frozen messages—ideal for isolated CPU kernels when multi-process forking isn\'t suitable.',
          topics: ['Fiber.new / resume / yield basics', 'Fiber::Scheduler non-blocking I/O (async gem)', 'zero function-coloring async Ruby', 'Ractor isolated multi-core parallelism', 'Ractor.make_shareable frozen message passing'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\n# True multi-core CPU work with isolated Ractors\nworkers = 4.times.map do |id|\n  Ractor.new(id) { |n| (1..200_000).sum { |i| (i * n) % 97 } }\nend\np workers.map(&:take)",
            caption: 'Ractors run pure Ruby code simultaneously across CPU cores without sharing mutable objects.',
          },
          practice:
            'Benchmark a pure-Ruby CPU calculation across 1 thread, 4 threads (GVL-bound), and 4 Ractors (multi-core), recording exact wall-clock speedup.',
        },
        {
          id: 'rack-web-architecture-and-sql',
          title: 'Rack HTTP protocol, middleware stacks, and safe SQL',
          summary:
            'Nearly every Ruby web framework—Rails, Sinatra, Roda, Hanami—speaks Rack: an application is simply any object responding to call(env) and returning [status_int, headers_hash, body_enum]. Wrapping apps in composable Rack middleware handles request timing, structured logging, authentication, and error boundaries cleanly. When querying SQLite or PostgreSQL directly (or via Sequel/ActiveRecord), always bind parameters (exec_params with $1 or ?), enforce DB-level unique constraints, and guard against N+1 queries by eager-loading associations.',
          topics: ['Rack contract: call(env) -> [status, headers, body]', 'writing composable Rack middleware', 'parameterized SQL (sqlite3 / pg / Sequel)', 'preventing N+1 queries via eager loading', 'rack-test in-memory HTTP testing'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\nclass TimingMiddleware\n  def initialize(app) = (@app = app)\n  def call(env)\n    t0 = Process.clock_gettime(Process::CLOCK_MONOTONIC)\n    status, headers, body = @app.call(env)\n    headers['x-runtime-ms'] = ((Process.clock_gettime(Process::CLOCK_MONOTONIC) - t0) * 1000).round(2).to_s\n    [status, headers, body]\n  end\nend",
            caption: 'Any object with #call(env) is valid Rack middleware across Sinatra, Roda, and Rails.',
          },
          practice:
            'Build a minimal 2-middleware Rack application (timing + JSON error handler) backed by parameterized SQLite queries and test it with Rack::MockRequest.',
        },
      ],
      checkpoint:
        'Build a multi-component Ruby application combining Ruby 3 pattern matching, lazy Enumerator file streaming, a SizedQueue worker pool, and a Rack HTTP interface with timing/error middleware and full Minitest/RSpec coverage.',
    },
    {
      level: 'expert',
      title: 'YARV internals, YJIT, GC & Vernier profiling, RBS, and gem engineering',
      goal: 'Inspect YARV bytecode and YJIT stats, diagnose heap/GC/GVL bottlenecks with Vernier and ObjectSpace, adopt static types with RBS/Sorbet, and publish native-capable gems.',
      lessons: [
        {
          id: 'yarv-bytecode-and-method-lookup',
          title: 'Reading YARV bytecode, inline caches, and dispatch tracing',
          summary:
            'CRuby compiles Ruby source into stack-based YARV (Yet Another Ruby VM) bytecode instructions—inspectable directly from any script via RubyVM::InstructionSequence.compile(code).disasm. Examining YARV output reveals hidden array/string allocations, opt_plus specialized fast paths, and inline method caches (opt_send_without_block) that avoid repeated ancestor walks. Runtime introspection via obj.method(:foo).owner and .source_location cuts straight through complex mixin or Rails chains during incident debugging.',
          topics: ['RubyVM::InstructionSequence.compile(...).disasm', 'YARV stack instructions and specialized opcodes', 'inline method caches & cache invalidation', 'Method#owner and Method#source_location', 'TracePoint runtime hooks (debug only)'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\nputs RubyVM::InstructionSequence.compile('def add(a, b); a + b; end').disasm\n# Shows opt_plus specialized instruction for fast Fixnum addition",
            caption: 'InstructionSequence#disasm reveals the exact YARV bytecode CRuby executes.',
          },
          practice:
            'Disassemble a string-concatenation loop with and without # frozen_string_literal: true using RubyVM::InstructionSequence.compile_file and note the dupstring vs putobject instructions.',
        },
        {
          id: 'yjit-compiler-and-benchmarking',
          title: 'YJIT native compilation and reliable benchmark-ips testing',
          summary:
            'Ruby 3.3+ ships YJIT—a production-grade Just-In-Time compiler written in Rust using Lazy Basic Block Versioning (LBBV)—which compiles hot Ruby methods into native x86-64/ARM64 machine code guarded by exact observed object types. Enabling ruby --yjit (or RUBY_YJIT_ENABLE=1) routinely speeds up Rails and pure-Ruby workloads by 1.3x–2.5x; inspect hit ratios and side exits via RubyVM::YJIT.runtime_stats. Always benchmark warm steady-state Ruby with benchmark-ips (iterations per second) rather than one-shot Benchmark.realtime calls.',
          topics: ['ruby --yjit and RUBY_YJIT_ENABLE=1', 'Lazy Basic Block Versioning (LBBV)', 'RubyVM::YJIT.runtime_stats (ratio_in_yjit)', 'benchmark-ips steady-state measurement', 'monomorphic call sites maximizing YJIT speed'],
          snippet: {
            lang: 'ruby',
            code: "# Run with: ruby --yjit script.rb\nif defined?(RubyVM::YJIT) && RubyVM::YJIT.enabled?\n  stats = RubyVM::YJIT.runtime_stats\n  puts \"YJIT compiled iseqs: #{stats[:compiled_iseq_count]}\"\nend",
            caption: 'Checking RubyVM::YJIT.runtime_stats verifies whether hot methods stay inside compiled native code.',
          },
          practice:
            'Run a parser or JSON/graph benchmark under ruby vs ruby --yjit using benchmark-ips, recording iterations/sec and YJIT side-exit counts.',
        },
        {
          id: 'gc-internals-memory-and-objectspace',
          title: 'CRuby GC internals, compaction, and ObjectSpace leak hunting',
          summary:
            'Modern CRuby runs an incremental, generational, mark-and-sweep garbage collector with Variable Width Allocation (VWA) size pools and optional heap compaction (GC.compact, run once after preloading a Puma master before forking to maximize Linux Copy-on-Write page sharing!). Distinguish high temporary allocation churn (which slows CPU via minor GC cycles) from true memory leaks (retained old-generation objects whose count climbs monotonically across requests). Diagnose churn with memory_profiler and capture heap diffs via ObjectSpace.dump_all to pinpoint leaking roots.',
          topics: ['generational minor vs major GC (GC.stat)', 'Variable Width Allocation (VWA) size pools', 'GC.compact before fork for CoW sharing', 'memory_profiler allocation hotspots', 'ObjectSpace.dump_all heap-diff leak analysis'],
          snippet: {
            lang: 'ruby',
            code: "# frozen_string_literal: true\n\nbefore = GC.stat(:total_allocated_objects)\n1_000.times { |i| \"item-#{i}\" }\nafter  = GC.stat(:total_allocated_objects)\nputs \"Allocated #{after - before} objects\"",
            caption: 'GC.stat(:total_allocated_objects) gives an instant, zero-dependency allocation counter for hot paths.',
          },
          practice:
            'Measure object allocations of a log-parsing function using GC.stat(:total_allocated_objects), then cut allocations by >50% using frozen strings, filter_map, and in-place buffers.',
        },
        {
          id: 'profiling-cpu-and-production-servers',
          title: 'GVL-aware profiling (Vernier), StackProf, and Puma tuning',
          summary:
            'Classic CPU profilers blind you to Ruby\'s biggest web-server bottleneck: threads sitting idle waiting to acquire the GVL! Vernier (for Ruby 3.2+) captures nanosecond timeline profiles exported to Firefox Profiler that show exact Ruby stack frames alongside GVL wait/idle/running states and GC pauses, while StackProf provides low-overhead production sampling. Tune Puma by matching worker processes (WEB_CONCURRENCY) to CPU cores and available RAM (using preload_app! + GC.compact for CoW savings) while keeping thread counts modest (typically 3–5 per worker) so GVL latency stays low.',
          topics: ['Vernier GVL-aware timeline flamegraphs', 'StackProf wall vs cpu sampling modes', 'Puma workers (processes) vs threads tuning', 'preload_app! CoW memory sharing', 'detecting GVL starvation in web servers'],
          practice:
            'Profile a multithreaded Ruby workload with Vernier or StackProf (both :cpu and :wall modes) to separate pure-Ruby compute time, GC pauses, and blocking I/O waits.',
        },
        {
          id: 'rbs-sorbet-and-gradual-typing',
          title: 'Gradual static typing with RBS/Steep and Sorbet',
          summary:
            'On large multi-team Ruby codebases, gradual static typing catches nil dereferences, wrong keyword names, and refactored method signatures in seconds without running the full test suite. Ruby 3 ships official RBS (.rbs signature files) verified by Steep and TypeProf, while Stripe\'s Sorbet embeds inline sig { params(...).returns(...) } annotations with optional runtime checking and ultra-fast C++ static checking across millions of lines of Ruby. Adopt typing incrementally on core domain and payment boundaries first.',
          topics: ['RBS (.rbs) signature files and Steep', 'Sorbet # typed: true/strict and T::Struct', 'nilability and union types in Ruby', 'incremental adoption at domain boundaries', 'trade-offs vs duck-typed ergonomics'],
          practice:
            'Write an .rbs signature file (or Sorbet sig annotations) for a 100-line Ruby domain module and intentionally introduce a nil/type bug to confirm the static checker catches it before runtime.',
        },
        {
          id: 'gem-engineering-and-native-extensions',
          title: 'RubyGem packaging, SemVer, and C/Rust native extensions',
          summary:
            'Building a clean RubyGem starts with bundle gem, a minimal .gemspec declaring exact files, required_ruby_version, and conservative runtime dependencies, plus zero global monkey-patches leaking into host apps. When pure Ruby + YJIT still cannot meet throughput targets (e.g., compression, crypto, parsers), write a native extension in Rust (using magnus + rb-sys) or C—crucially wrapping long native loops inside rb_thread_call_without_gvl so other Ruby threads keep running concurrently! Test the built .gem package by installing it into a clean isolated Gemfile.',
          topics: ['bundle gem and clean .gemspec manifests', 'namespacing & zero host monkey-patching', 'Rust native extensions (magnus / rb-sys)', 'rb_thread_call_without_gvl releasing GVL', 'gem build and isolated consumer verification'],
          practice:
            'Package a pure-Ruby library (such as a DAG dependency resolver) with a clean .gemspec, executable in exe/, Minitest/RSpec suite, and verify gem build + local installation in a separate directory.',
        },
      ],
      checkpoint:
        'Ship a profiled, YJIT-benchmarked RubyGem (with clean .gemspec, executable CLI, RBS signatures, GC.stat allocation optimizations, and Vernier/StackProf notes) or a Rack/Puma service verified under load with zero cross-request leaks.',
    },
  ],
  projects: [
    {
      id: 'frozen-string-log-tally',
      title: 'Frozen-string CLI access-log analyzer and frequency tally',
      level: 'foundation',
      pitch:
        'Build a standalone Ruby 3 CLI with # frozen_string_literal: true and OptionParser that parses server logs using \\A...\\z anchored regexes and summarizes status bands via case/when. Avoid Hash.new([]) pitfalls and report exact counts cleanly.',
      skills: ['frozen_string_literal and OptionParser', '\\A...\\z regexes and case/when', 'Hash#fetch and tally'],
      milestones: [
        'Parse timestamp, HTTP method, path, and status using named regex captures',
        'Group status codes with Range case/when and tally top endpoints cleanly',
        'Handle empty files, malformed lines, and missing flags with clear exit codes',
      ],
    },
    {
      id: 'optionparser-env-validator',
      title: 'Data.define configuration validator and .env linter',
      level: 'foundation',
      pitch:
        'Create a CLI configuration inspector that parses .env files into frozen Data.define records, catches duplicate keys or multiline injection attempts, and validates ports and URLs strictly. Distinguish missing keys from empty strings explicitly using Hash#fetch.',
      skills: ['Data.define immutable records', 'Hash#fetch and dig', 'Ruby truthiness safety'],
      milestones: [
        'Parse quoted, escaped, and commented .env lines without silent coercion',
        'Validate required fields and numeric ranges into frozen Data.define structs',
        'Emit a structured summary reporting missing, blank, and invalid keys separately',
      ],
    },
    {
      id: 'enumerable-trail-and-ledger-report',
      title: 'Custom Enumerable trail and expense analytics library',
      level: 'core',
      pitch:
        'Model structured multi-day hiking or expense records with a custom collection class implementing #each + include Enumerable and to_enum chaining. Compute difficulty breakdowns, running totals, and top segments with filter_map, group_by, and max_by.',
      skills: ['include Enumerable & to_enum', 'filter_map and group_by', 'Minitest / RSpec suites'],
      milestones: [
        'Implement a custom Enumerable collection returning an Enumerator when called without a block',
        'Compute grouped totals, medians, and outlier highlights in single-pass pipelines',
        'Cover empty datasets, bad numeric fields, and tie-breaking in automated tests',
      ],
    },
    {
      id: 'duck-typed-notification-router',
      title: 'Duck-typed multi-channel notification router with prepend decorators',
      level: 'core',
      pitch:
        'Architect a notification dispatcher injecting pluggable transport collaborators (email, webhook, console) via keyword arguments and wrapping them with prepend timing and bounded-retry modules. Test every route and retry failure using tiny plain-Ruby spy objects.',
      skills: ['duck typing & keyword DI', 'module prepend + super', 'StandardError bounded retries'],
      milestones: [
        'Design a clean transport message protocol with zero is_a? type checks',
        'Add prepend instrumentation and bounded TransientError retry wrappers',
        'Verify delivery order, retry exhaustion, and fatal error propagation via duck-typed spies',
      ],
    },
    {
      id: 'data-define-money-and-tax-engine',
      title: 'Immutable Data.define multi-currency money and invoice engine',
      level: 'core',
      pitch:
        'Build a Bundler-managed Ruby library representing monetary values in exact integer minor units with Data.define, custom arithmetic operators, and block-scoped audit logging. Enforce strict currency matching and verify rounding laws in Minitest/RSpec.',
      skills: ['Data.define value objects', 'operator overloading & invariants', 'Bundler & RuboCop hygiene'],
      milestones: [
        'Implement exact minor-unit addition, allocation splits (penny-preserving!), and currency guards',
        'Provide a block-scoped audit wrapper using yield and ensure',
        'Pass full Minitest/RSpec suites and rubocop with zero offenses',
      ],
    },
    {
      id: 'lazy-corpus-search-cli',
      title: 'Constant-memory Enumerator::Lazy multi-file corpus searcher',
      level: 'advanced',
      pitch:
        'Stream large text repositories line by line using File.foreach and Enumerator::Lazy to match patterns with context lines and stop immediately once a match limit is reached. Measure peak allocations via GC.stat against an eager readlines baseline.',
      skills: ['Enumerator::Lazy streaming', 'File.foreach & Enumerator.new', 'GC.stat measurement'],
      milestones: [
        'Build a custom Enumerator.new directory walker yielding (file, line_no, text) tuples',
        'Compose lazy filter_map and take(limit) stages without buffering whole files',
        'Verify early termination stops file reads immediately and compare GC.stat allocations',
      ],
    },
    {
      id: 'dsl-pattern-matching-rule-engine',
      title: 'Declarative DSL and Ruby 3 pattern-matching event rule engine',
      level: 'advanced',
      pitch:
        'Combine an instance_exec Ruby DSL with Ruby 3 case/in structural pattern matching to evaluate alerts and routing rules over nested JSON webhook events. Support custom deconstruct_keys on domain structs and clear diagnostics on unmatched shapes.',
      skills: ['Ruby 3 case/in pattern matching', 'instance_exec DSL design', 'deconstruct_keys protocol'],
      milestones: [
        'Create a clean rule-registration DSL using instance_exec without global monkey-patching',
        'Match nested JSON event types, value ranges, and pinned thresholds with case/in',
        'Verify rule precedence, non-matching fallbacks, and clean error reporting in tests',
      ],
    },
    {
      id: 'sizedqueue-concurrent-fetcher',
      title: 'Backpressured SizedQueue concurrent URL/file importer',
      level: 'advanced',
      pitch:
        'Coordinate a bounded Thread::SizedQueue producer-consumer worker pool that performs concurrent I/O-bound imports while releasing the CRuby GVL. Record successes and failures safely via Mutex and drain all queued work cleanly on queue.close or SIGINT.',
      skills: ['Thread::SizedQueue backpressure', 'CRuby GVL I/O concurrency', 'Mutex & graceful shutdown'],
      milestones: [
        'Fan out bounded worker threads over a SizedQueue with per-item timeouts',
        'Aggregate structured success/rejection reports safely behind a Mutex',
        'Verify graceful drain on queue.close and measure speedup vs single-threaded I/O',
      ],
    },
    {
      id: 'rack-middleware-and-yjit-profiler',
      title: 'Rack booking reconciliation API profiled with YJIT and Vernier',
      level: 'expert',
      pitch:
        'Build a pure-Rack (or Sinatra/Roda) reservation reconciliation service backed by transactional parameterized SQLite/PostgreSQL, composable Rack middleware, and idempotent event replay. Benchmark and profile it under ruby --yjit using benchmark-ips and Vernier/StackProf.',
      skills: ['Rack middleware & SQL transactions', 'YJIT & benchmark-ips', 'Vernier/StackProf & GC.stat'],
      milestones: [
        'Implement idempotent event ingestion and transactional reconciliation via Rack',
        'Profile with Vernier/StackProf and eliminate top allocation/N+1 query hotspots',
        'Publish benchmark-ips and YJIT runtime_stats comparisons before and after tuning',
      ],
      stretch: 'Run under Puma with tuned worker/thread counts and verify CoW savings after GC.compact.',
    },
    {
      id: 'published-dag-and-cycle-gem',
      title: 'Typed RubyGem: dependency graph resolver with RBS & YJIT benchmarks',
      level: 'expert',
      pitch:
        'Author a clean, publishable RubyGem (built with bundle gem) that performs topological builds and exact cycle-path reporting over task DAGs, complete with RBS type signatures, exe/ CLI binary, and zero-monkey-patch architecture. Validate installing the built .gem in an isolated consumer.',
      skills: ['RubyGem .gemspec & Bundler', 'RBS / Steep static typing', 'YARV & GC allocation tuning'],
      milestones: [
        'Implement deterministic topological sort and human-readable cycle path diagnostics',
        'Add .rbs signatures verified with Steep and cut inner-loop allocations via GC.stat',
        'Build the .gem archive and run end-to-end tests from a clean consumer directory',
      ],
    },
  ],
  books: [
    {
      title: 'The Well-Grounded Rubyist (3rd Edition)',
      author: 'David A. Black and Joseph Leo III',
      kind: 'book',
      note: 'Deep, crystal-clear guide to Ruby\'s object model, lookup chain, Enumerable, blocks, and idiomatic style.',
    },
    {
      title: 'Practical Object-Oriented Design: An Agile Primer Using Ruby (2nd Edition)',
      author: 'Sandi Metz',
      kind: 'book',
      note: 'Timeless masterclass on duck typing, dependency injection, small collaborators, and maintainable OOP.',
    },
    {
      title: 'Metaprogramming Ruby 2',
      author: 'Paolo Perrotta',
      kind: 'book',
      note: 'Demystifies singleton classes, class_eval, bindings, DSLs, and how Ruby frameworks actually work.',
    },
    {
      title: 'Ruby Performance Optimization',
      author: 'Alexander Dymo',
      kind: 'book',
      note: 'Practical handbook on CRuby garbage collection, object allocation tuning, and profiling real apps.',
    },
  ],
  resources: [
    {
      title: 'Ruby Official Documentation',
      url: 'https://docs.ruby-lang.org/en/master/',
      kind: 'docs',
      free: true,
      note: 'Authoritative API docs for core classes, Enumerable, pattern matching, Fibers, Ractors, and YJIT.',
    },
    {
      title: 'Ruby Style Guide',
      url: 'https://rubystyle.guide/',
      kind: 'docs',
      free: true,
      note: 'Community-standard idiomatic Ruby conventions enforced by RuboCop.',
    },
    {
      title: 'RubyGems & Bundler Guides',
      url: 'https://guides.rubygems.org/',
      kind: 'docs',
      free: true,
      note: 'Official handbook for authoring, versioning, testing, and publishing clean RubyGems.',
    },
    {
      title: 'Exercism Ruby Track',
      url: 'https://exercism.org/tracks/ruby',
      kind: 'practice',
      free: true,
      note: 'Hands-on Ruby exercises with Minitest suites and community mentoring.',
    },
    {
      title: 'Rack Specification & Documentation',
      url: 'https://github.com/rack/rack',
      kind: 'docs',
      free: true,
      note: 'Canonical specification for the Rack HTTP interface powering the Ruby web ecosystem.',
    },
  ],
}
