import type { Language } from '../schema'

export const language: Language = {
  id: 'go',
  name: 'Go',
  family: 'systems',
  year: 2009,
  creators: 'Robert Griesemer, Rob Pike, and Ken Thompson',
  paradigms: ['procedural', 'concurrent', 'imperative'],
  typing: 'static, strong, structural (interfaces), inferred',
  usedFor: ['cloud-native microservices and APIs', 'DevOps and infrastructure tooling', 'high-concurrency network proxies and brokers', 'fast single-binary CLIs'],
  tagline: 'Ship reliable, concurrent network services and single-binary tools with clarity and fast builds.',
  hello: {
    lang: 'go',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Hello from Go")\n}',
  },
  visual: 'concurrency-threads',
  related: ['rust', 'c', 'java', 'typescript', 'python'],
  stages: [
    {
      level: 'foundation',
      title: 'Toolchain, zero values, slices, runes, and explicit errors',
      goal: 'Build Go modules, reason about slice backing arrays and UTF-8 strings, and handle errors and cleanup explicitly.',
      lessons: [
        {
          id: 'go-toolchain-packages-and-zero-values',
          title: 'Go modules, visibility, and useful zero values',
          summary:
            'Go ships an all-in-one toolchain: go mod init starts a module, gofmt enforces one canonical style across every repo, go vet catches subtle bugs, and go build emits a fast static binary. Exported names start with an Uppercase letter while lowercase names stay package-private. Every declared variable without an initializer gets a deterministic zero value (0, "", false, nil), and well-designed Go structs like bytes.Buffer and sync.Mutex work cleanly straight from their zero value without mandatory constructors.',
          topics: ['go mod init, go run, go build, gofmt, go vet', 'package main and exported Capitalized identifiers', 'short declaration (:=) vs var zero values', 'making the zero value useful (bytes.Buffer, sync.Mutex)', 'unused import and variable compile errors'],
          snippet: {
            lang: 'go',
            code: 'package main\n\nimport (\n\t"bytes"\n\t"fmt"\n)\n\nfunc main() {\n\tvar buf bytes.Buffer // ready to use at its zero value\n\tbuf.WriteString("ready")\n\tfmt.Println(buf.String())\n}',
            caption: 'Designing types around valid zero values removes boilerplate constructors.',
          },
          practice:
            'Initialize a new Go module with go mod init, write a small CLI formatted with gofmt and checked with go vet, and inspect zero values for int, string, bool, slice, map, and struct.',
        },
        {
          id: 'slices-arrays-and-backing-storage',
          title: 'Slices, backing arrays, capacity growth, and aliasing traps',
          summary:
            'A Go slice is a tiny 3-word descriptor (pointer, length, capacity) viewing a contiguous backing array. Always assign the return value of append (xs = append(xs, v)) because exceeding capacity allocates a new larger array; conversely, when capacity remains, two sub-slices share the same backing array—so appending to a sub-slice can silently overwrite elements of the parent slice! Prevent accidental aliasing with the 3-index full slice expression (xs[:n:n]) or slices.Clone, and preallocate via make([]T, 0, n) when final size is known.',
          topics: ['3-word slice header (ptr, len, cap) vs fixed arrays', 'assigning append results and growth behavior', 'sub-slice backing-array aliasing bug', '3-index slicing (s[:n:n]) and slices.Clone', 'preallocating capacity with make([]T, 0, cap)'],
          snippet: {
            lang: 'go',
            code: 'base := []int{1, 2, 3, 4}\n// Full slice expression caps capacity at 2 so append cannot clobber base[2]:\nhead := base[:2:2]\nhead = append(head, 99)\n// base is still [1 2 3 4], head is [1 2 99]',
            caption: 'Setting the capacity bound with base[:2:2] forces append to allocate instead of mutating base.',
          },
          practice:
            'Demonstrate a sub-slice append overwriting an element of its parent slice, then eliminate the bug using a 3-index slice expression and slices.Clone.',
        },
        {
          id: 'strings-bytes-and-utf8-runes',
          title: 'UTF-8 strings, byte offsets, runes, and strings.Builder',
          summary:
            'A Go string is an immutable read-only slice of bytes holding UTF-8 text by convention: len(s) returns bytes (not characters) and s[i] indexes a single byte. Using for i, r := range s decodes full Unicode code points (rune = int32) while giving you each rune\'s starting byte offset i, which jumps by 1–4 bytes per character. Because strings are immutable, concatenating with s += part inside a loop copies the whole string repeatedly; use strings.Builder with Grow() for linear-time assembly.',
          topics: ['immutable byte strings vs []byte', 'len(s) bytes vs utf8.RuneCountInString', 'for i, r := range s UTF-8 decoding', 'strings.Builder O(n) concatenation', 'strconv.Atoi / FormatInt vs string(int)'],
          snippet: {
            lang: 'go',
            code: 'import (\n\t"fmt"\n\t"strings"\n)\n\nfunc inspect(s string) string {\n\tvar b strings.Builder\n\tfor idx, r := range s {\n\t\tfmt.Fprintf(&b, "%d:%U ", idx, r)\n\t}\n\treturn b.String()\n}',
            caption: 'for idx, r := range s yields byte offsets and decoded Unicode code points safely.',
          },
          practice:
            'Write a CLI that reads multilingual UTF-8 text and prints byte length, rune count, each rune\'s starting byte offset, and its UTF-8 hex encoding using strings.Builder.',
        },
        {
          id: 'maps-structs-and-pointers',
          title: 'Maps, structs, comma-ok lookups, and safe pointers',
          summary:
            'Go maps are built-in hash tables with randomized iteration order—never rely on map iteration order for deterministic output (sort keys with slices.Sorted(maps.Keys(m))). Reading from a nil map returns the zero value safely, but writing to a nil map panics immediately—always initialize with make(map[K]V) or a literal; distinguish missing keys from stored zero values via the comma-ok idiom (v, ok := m[k]). Structs are passed by value unless you pass a pointer (*T), and Go forbids pointer arithmetic completely.',
          topics: ['nil map read vs nil map write panic', 'comma-ok lookup (v, ok := m[k])', 'randomized map iteration and deterministic sorting', 'struct literals, value copies, and *T pointers', 'why Go omits pointer arithmetic'],
          snippet: {
            lang: 'go',
            code: 'counts := make(map[string]int)\nfor _, word := range []string{"go", "net", "go"} {\n\tcounts[word]++ // missing key defaults to 0 before increment\n}\nif n, ok := counts["tls"]; !ok {\n\t_ = n // explicitly absent, distinct from stored 0\n}',
            caption: 'Always initialize maps before writing and use comma-ok to distinguish absent keys from 0.',
          },
          practice:
            'Build a duration ledger that aggregates time.Duration entries by label in a map, validates missing labels with comma-ok, and prints totals sorted deterministically by key.',
        },
        {
          id: 'control-flow-functions-and-multiple-returns',
          title: 'Control flow, range loops, and multiple return values',
          summary:
            'Go keeps syntax deliberately small: for is the only loop keyword (covering C-style loops, while loops, infinite loops, and range over slices, maps, channels, and Go 1.22+ integers for i := range 10), and switch cases break automatically without needing break statements. Functions are first-class values supporting closures, variadic parameters (...T), and idiomatic multiple returns—most commonly (result, error) or (value, ok).',
          topics: ['for variants and Go 1.22+ range over int', 'switch without fallthrough and expressionless switch', 'multiple return values (T, error)', 'closures and Go 1.22 per-iteration loop vars', 'variadic parameters (...T)'],
          snippet: {
            lang: 'go',
            code: 'import "strconv"\n\nfunc parsePort(raw string) (uint16, error) {\n\tn, err := strconv.ParseUint(raw, 10, 16)\n\tif err != nil {\n\t\treturn 0, err\n\t}\n\treturn uint16(n), nil\n}',
            caption: 'Returning (value, error) keeps normal paths aligned on the left with early error returns.',
          },
          practice:
            'Write a command-line time-entry parser using switch, range loops, and multiple-return parsing helpers, testing empty slices and malformed tokens cleanly.',
        },
        {
          id: 'errors-wrapping-and-defer',
          title: 'Error wrapping (%w), errors.Is/As, and defer cleanup',
          summary:
            'Go treats errors as ordinary values rather than thrown exceptions so failure paths remain visible right in the code flow. Wrap lower-level errors with context using fmt.Errorf("load %s: %w", path, err), and always inspect wrapped errors via errors.Is (for sentinels like os.ErrNotExist) or errors.As (for typed errors)—plain == fails once an error is wrapped. Schedule resource cleanup with defer immediately AFTER verifying acquisition succeeded, remembering defer runs LIFO at function return (not block end!) and evaluates its arguments immediately.',
          topics: ['fmt.Errorf("...: %w", err) error wrapping', 'errors.Is and errors.As chain inspection', 'sentinel errors vs custom error types', 'defer LIFO ordering and eager arg evaluation', 'avoiding defer inside unbounded loops'],
          snippet: {
            lang: 'go',
            code: 'import (\n\t"fmt"\n\t"os"\n)\n\nfunc readConfig(path string) ([]byte, error) {\n\tf, err := os.Open(path)\n\tif err != nil {\n\t\treturn nil, fmt.Errorf("open config %s: %w", path, err)\n\t}\n\tdefer f.Close()\n\treturn os.ReadFile(path)\n}',
            caption: 'Register defer f.Close() immediately after confirming err == nil so handles never leak.',
          },
          practice:
            'Write a file processor wrapping os.Open and parse errors with %w, verifying with errors.Is(err, os.ErrNotExist) and testing that defer runs even after early returns.',
        },
      ],
      checkpoint:
        'Build a UTF-8 rune inspector and duration-ledger CLI formatted with gofmt, clean under go vet, handling slices without aliasing bugs, wrapping errors with %w, and sorting map output deterministically.',
    },
    {
      level: 'core',
      title: 'Methods, implicit interfaces, streams, generics, and testing',
      goal: 'Design clean Go packages with tiny implicit interfaces, streaming io pipelines, Go generics, and table-driven + fuzz test suites.',
      lessons: [
        {
          id: 'methods-receivers-and-embedding',
          title: 'Value vs pointer receivers and struct embedding',
          summary:
            'Methods attach behavior to any named type in the same package. Choose pointer receivers (func (c *Counter) Inc()) whenever a method mutates state, contains a sync.Mutex (which must never be copied), or avoids copying a large struct—and stay consistent across all methods on that type. Instead of class inheritance, Go composes behavior via struct embedding (promoting an embedded type\'s methods), keeping in mind that embedded methods still receive the inner embedded struct, not the outer struct.',
          topics: ['value receivers (T) vs pointer receivers (*T)', 'method sets and interface satisfaction rules', 'never copying structs containing sync.Mutex', 'struct embedding for composition', 'promoted fields and method shadowing'],
          snippet: {
            lang: 'go',
            code: 'type Stats struct {\n\tCount int\n\tTotal float64\n}\n\nfunc (s *Stats) Add(v float64) {\n\ts.Count++\n\ts.Total += v\n}\nfunc (s *Stats) Mean() float64 {\n\tif s.Count == 0 { return 0 }\n\treturn s.Total / float64(s.Count)\n}',
            caption: 'Keeping all methods on *Stats avoids mixing value and pointer method sets.',
          },
          practice:
            'Build a Counter and SlidingWindow type with pointer receivers and embed a Logger struct into a Service struct, testing how method promotion behaves.',
        },
        {
          id: 'implicit-interfaces-and-nil-trap',
          title: 'Implicit interfaces, consumer-side design, and the typed-nil trap',
          summary:
            'In Go, a type satisfies an interface implicitly simply by implementing its methods—no implements keyword required. Follow the Go proverb "accept interfaces, return structs": define tiny 1-to-2-method interfaces on the CONSUMER side (like io.Reader) so callers can pass files, network sockets, or strings.NewReader in unit tests effortlessly. Beware Go\'s most famous pitfall: an interface holds a (type, value) pair, so returning a typed nil pointer ((*MyError)(nil)) as an error produces a NON-NIL interface value!',
          topics: ['implicit structural interface satisfaction', 'accept interfaces, return structs', 'small consumer-defined interfaces', 'type assertions (v, ok := x.(T)) and type switches', 'the typed-nil interface != nil trap'],
          snippet: {
            lang: 'go',
            code: 'type MyErr struct{ Msg string }\nfunc (e *MyErr) Error() string { return e.Msg }\n\nfunc bad() error {\n\tvar e *MyErr = nil\n\treturn e // TRAP: returned error interface has type *MyErr, so bad() != nil!\n}\nfunc good() error { return nil }',
            caption: 'Always return an untyped nil directly when no error occurred.',
          },
          practice:
            'Reproduce the typed-nil error bug in a unit test, fix it, and refactor a file-parsing function to accept io.Reader so tests run purely in memory with strings.NewReader.',
        },
        {
          id: 'io-streams-bufio-and-encoding',
          title: 'Streaming I/O, bufio, encoding/json, and writable Close errors',
          summary:
            'Go\'s io.Reader and io.Writer interfaces compose like Unix pipes: wrap raw files in bufio.NewReader/NewWriter to batch syscalls, bound untrusted HTTP bodies with io.LimitReader, and stream directly between sockets and files via io.Copy without buffering whole payloads in RAM. For JSON, use struct tags (`json:"user_id,omitempty"`) and streaming json.NewDecoder/Encoder. When writing files, always check the error returned by f.Close() (using a named return err inside defer) because buffered disk-full errors often surface only at close time.',
          topics: ['io.Reader, io.Writer, io.Copy, io.LimitReader', 'bufio.Scanner token limits vs bufio.Reader', 'encoding/json struct tags and json.Decoder', 'encoding/csv and archive/tar streaming', 'checking f.Close() errors on writable files'],
          snippet: {
            lang: 'go',
            code: 'import (\n\t"encoding/json"\n\t"io"\n)\n\ntype Record struct {\n\tID    int    `json:"id"`\n\tLabel string `json:"label,omitempty"`\n}\n\nfunc decodeOne(r io.Reader) (Record, error) {\n\tvar rec Record\n\terr := json.NewDecoder(io.LimitReader(r, 1<<20)).Decode(&rec)\n\treturn rec, err\n}',
            caption: 'io.LimitReader caps untrusted payload size before json.NewDecoder allocates.',
          },
          practice:
            'Write a streaming CSV or NDJSON summarizer accepting io.Reader and writing to io.Writer, handling lines exceeding bufio.Scanner\'s default 64 KB buffer cleanly.',
        },
        {
          id: 'generics-type-parameters-and-iter',
          title: 'Generics, constraints, slices/maps stdlib, and iter.Seq',
          summary:
            'Go 1.18+ generics eliminate boilerplate for containers and algorithms using type parameters ([T comparable], [T cmp.Ordered]) and underlying-type constraints (~int | ~float64). Before writing custom helpers, check the modern generic slices and maps standard packages (slices.SortFunc, slices.Compact, maps.Clone). Go 1.23+ also adds range-over-func iterators (iter.Seq[V], iter.Seq2[K, V]), letting custom trees, caches, and paginated streams plug straight into standard for v := range collection loops.',
          topics: ['type parameters and comparable / cmp.Ordered', 'tilde (~) underlying type union constraints', 'generic stdlib packages (slices, maps)', 'Go 1.23+ iter.Seq and iter.Seq2 iterators', 'choosing interfaces vs generics cleanly'],
          snippet: {
            lang: 'go',
            code: 'import "cmp"\n\nfunc Clamp[T cmp.Ordered](v, lo, hi T) T {\n\tif v < lo { return lo }\n\tif v > hi { return hi }\n\treturn v\n}',
            caption: 'cmp.Ordered constrains T to all built-in ordered numeric and string types.',
          },
          practice:
            'Implement a generic Set[T comparable] or Ring[T any] exposing a Go 1.23 iter.Seq[T] All() method so callers iterate elements with standard for v := range ring.All().',
        },
        {
          id: 'testing-table-driven-and-fuzzing',
          title: 'Table-driven tests, t.Helper, httptest, and native fuzzing',
          summary:
            'Go\'s standard testing package needs zero external frameworks: write table-driven tests iterating over named test cases with t.Run(tc.name, ...), mark shared assertion helpers with t.Helper() so failure line numbers point to the caller, and use t.TempDir() for automatic temp-directory cleanup. Use net/http/httptest to test HTTP handlers without opening real ports, and write native Fuzz*(f *testing.F) targets executed via go test -fuzz=FuzzParse to uncover parser panics automatically.',
          topics: ['table-driven tests with t.Run subtests', 't.Helper(), t.TempDir(), t.Cleanup(), t.Parallel()', 'net/http/httptest.NewRecorder and NewServer', 'native fuzzing (go test -fuzz=.)', 'test coverage (go test -coverprofile)'],
          snippet: {
            lang: 'go',
            code: 'func TestClamp(t *testing.T) {\n\tcases := []struct{ name string; in, want int }{\n\t\t{"below", -5, 0}, {"inside", 4, 4}, {"above", 20, 10},\n\t}\n\tfor _, tc := range cases {\n\t\tt.Run(tc.name, func(t *testing.T) {\n\t\t\tif got := Clamp(tc.in, 0, 10); got != tc.want {\n\t\t\t\tt.Fatalf("got %d, want %d", got, tc.want)\n\t\t\t}\n\t\t})\n\t}\n}',
            caption: 'Table-driven subtests keep edge cases compact and individually runnable via go test -run.',
          },
          practice:
            'Write a table-driven test suite plus a FuzzParse(f *testing.F) target for your CSV or config parser, run go test -fuzz=FuzzParse -fuzztime=10s, and inspect coverage with go tool cover.',
        },
        {
          id: 'modules-internal-and-project-layout',
          title: 'Package design, internal/ boundaries, and MVS dependencies',
          summary:
            'Keep Go package layouts flat and pragmatic: put executable entry points in cmd/<tool>/main.go and hide non-public implementation packages inside internal/, which the Go compiler itself forbids external modules from importing. Go\'s Minimal Version Selection (MVS) resolves dependency graphs deterministically in go.mod and verifies cryptographic checksums in go.sum. Run go vet and staticcheck (or golangci-lint) in CI to catch resource leaks, shadowed errors, and deprecated APIs early.',
          topics: ['cmd/ and compiler-enforced internal/ packages', 'go.mod, go.sum, and Minimal Version Selection', 'major version suffixes (/v2) and semver', 'avoiding circular imports and util/ grab-bag packages', 'go vet and staticcheck static analysis'],
          practice:
            'Organize a multi-package Go module with cmd/app and internal/store, verify an external test module cannot import internal/store, and run go vet and go mod tidy.',
        },
      ],
      checkpoint:
        'Build a streaming CSV/tar analyzer module using internal/ packages, io.Reader interfaces, generic helpers, table-driven subtests, and a native go test -fuzz target passing go vet cleanly.',
    },
    {
      level: 'advanced',
      title: 'Concurrency lifecycles, context, sync, and production net/http',
      goal: 'Coordinate bounded goroutines with zero leaks, pass cancellation via context, test every concurrent path with -race, and ship resilient HTTP services.',
      lessons: [
        {
          id: 'goroutines-channels-and-select',
          title: 'Goroutines, channels, select, and channel ownership rules',
          summary:
            'Launching a goroutine (go work()) starts a lightweight ~2 KB stack managed by the Go runtime, enabling hundreds of thousands of concurrent tasks. Channels synchronize and pass ownership of data: unbuffered channels rendezvous sender and receiver, while buffered channels absorb bursts up to capacity. Follow strict channel ownership: ONLY the sender closes a channel (sending on a closed channel or closing twice panics; receiving from a closed channel returns the zero value immediately), and use directional types (chan<- T, <-chan T) to enforce roles at compile time.',
          topics: ['goroutine creation and lightweight stacks', 'unbuffered handoff vs buffered backpressure', 'directional channels (chan<- T vs <-chan T)', 'sender-owns-close rule and nil channel blocking', 'select multiplexing and default non-blocking ops'],
          snippet: {
            lang: 'go',
            code: 'func fanIn(a, b <-chan string) <-chan string {\n\tout := make(chan string)\n\tgo func() {\n\t\tdefer close(out)\n\t\tfor a != nil || b != nil {\n\t\t\tselect {\n\t\t\tcase v, ok := <-a: if !ok { a = nil } else { out <- v }\n\t\t\tcase v, ok := <-b: if !ok { b = nil } else { out <- v }\n\t\t\t}\n\t\t}\n\t}()\n\treturn out\n}',
            caption: 'Setting a closed input channel to nil disables its select arm cleanly without busy-looping.',
          },
          practice:
            'Implement a fan-out/fan-in pipeline with directional channel signatures and verify that closing the input channel drains all workers and closes the output channel cleanly.',
        },
        {
          id: 'context-cancellation-and-leak-prevention',
          title: 'context.Context propagation and preventing goroutine leaks',
          summary:
            'Never launch a goroutine without knowing exactly how and when it will exit—leaked goroutines blocked forever on unbuffered channel sends silently exhaust server memory. Pass ctx context.Context as the first argument of every blocking or I/O function, ALWAYS call defer cancel() after context.WithCancel or WithTimeout to free timer resources, and select on <-ctx.Done() alongside any channel send or receive. Wire OS interrupts cleanly at startup with signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM).',
          topics: ['ctx context.Context first-parameter convention', 'WithCancel, WithTimeout, WithDeadline + defer cancel()', 'selecting on <-ctx.Done() to stop goroutine leaks', 'signal.NotifyContext for SIGINT/SIGTERM', 'context.WithoutCancel and Cause(ctx)'],
          snippet: {
            lang: 'go',
            code: 'func send(ctx context.Context, ch chan<- int, v int) error {\n\tselect {\n\tcase ch <- v:\n\t\treturn nil\n\tcase <-ctx.Done():\n\t\treturn ctx.Err()\n\t}\n}',
            caption: 'Selecting on ctx.Done() guarantees a stalled receiver can never leak the sender goroutine.',
          },
          practice:
            'Write a worker pool where the consumer cancels context midway through a 1,000-item stream, asserting via runtime.NumGoroutine() (or goleak) that zero goroutines leak.',
        },
        {
          id: 'sync-primitives-and-race-detector',
          title: 'sync.Mutex, WaitGroup, errgroup, and the -race detector',
          summary:
            'Channels are not always the right tool—for guarding an in-memory cache or metrics counter, sync.Mutex or sync.RWMutex is faster and clearer. Always call wg.Add(1) BEFORE the go statement (calling it inside the goroutine races with wg.Wait()), use errgroup.Group with SetLimit(n) to bound concurrency and cancel sibling tasks on first failure, and make go test -race ./... mandatory in CI: Go\'s built-in ThreadSanitizer-based race detector catches unsynchronized concurrent reads/writes immediately.',
          topics: ['sync.Mutex and sync.RWMutex critical sections', 'sync.WaitGroup (Add before go!)', 'sync.Once and sync.OnceValue lazy init', 'golang.org/x/sync/errgroup with SetLimit(n)', 'mandatory go test -race ./... verification'],
          snippet: {
            lang: 'go',
            code: 'import "sync"\n\ntype SafeMap[K comparable, V any] struct {\n\tmu sync.RWMutex\n\tm  map[K]V\n}\n\nfunc (s *SafeMap[K, V]) Get(k K) (V, bool) {\n\ts.mu.RLock()\n\tdefer s.mu.RUnlock()\n\tv, ok := s.m[k]\n\treturn v, ok\n}',
            caption: 'RWMutex lets multiple concurrent readers proceed in parallel while serializing writers.',
          },
          practice:
            'Intentionally introduce a concurrent map write race in a test, watch go test -race catch the exact conflicting stack traces, then fix it with sync.RWMutex and errgroup.',
        },
        {
          id: 'net-http-servers-and-middleware',
          title: 'Production net/http servers, ServeMux routing, and middleware',
          summary:
            'Go\'s stdlib net/http is production-ready out of the box—if you configure it properly. Never rely on default http.ListenAndServe or http.DefaultClient (which have NO timeouts and let slow-loris clients hold sockets forever): construct explicit http.Server{ReadHeaderTimeout, IdleTimeout, MaxHeaderBytes} and http.Client{Timeout}. Go 1.22+ ServeMux supports method and path parameters ("GET /tasks/{id}" with r.PathValue("id")), composable func(http.Handler) http.Handler middleware, and remember on the client side to always drain and Close resp.Body so TCP keep-alive connections reuse.',
          topics: ['explicit http.Server timeouts (ReadHeaderTimeout, IdleTimeout)', 'Go 1.22+ ServeMux ("GET /items/{id}", r.PathValue)', 'composable http.Handler middleware chains', 'http.Client timeouts and draining/closing resp.Body', 'http.MaxBytesReader DoS protection'],
          snippet: {
            lang: 'go',
            code: 'import (\n\t"net/http"\n\t"time"\n)\n\nfunc newServer(h http.Handler) *http.Server {\n\treturn &http.Server{\n\t\tAddr: ":8080", Handler: h,\n\t\tReadHeaderTimeout: 5 * time.Second,\n\t\tIdleTimeout:       60 * time.Second,\n\t}\n}',
            caption: 'Explicit server timeouts protect against slow-header attacks and hung idle connections.',
          },
          practice:
            'Build an HTTP API with Go 1.22+ ServeMux path parameters, timing/request-ID middleware, http.MaxBytesReader body cap, and httptest integration tests.',
        },
        {
          id: 'structured-logging-and-graceful-shutdown',
          title: 'Structured slog logging, database/sql pools, and graceful shutdown',
          summary:
            'Production services replace fmt.Println with stdlib log/slog (JSON structured key-value logs carrying request IDs and latency). On SIGTERM, call srv.Shutdown(shutdownCtx) with a bounded deadline so load balancers stop routing new traffic while in-flight HTTP handlers finish cleanly. When using database/sql, always use QueryContext/ExecContext so canceled HTTP requests abort slow queries, always close sql.Rows, and configure SetMaxOpenConns and SetConnMaxLifetime to prevent exhausting database connections.',
          topics: ['log/slog structured JSON handlers and attrs', 'graceful srv.Shutdown(ctx) with signal.NotifyContext', 'database/sql connection pool tuning', 'QueryContext / ExecContext cancellation', 'always defer rows.Close() and check rows.Err()'],
          practice:
            'Add slog JSON logging and signal.NotifyContext graceful shutdown to an HTTP server, verify a slow 2-second in-flight request completes cleanly after sending SIGTERM.',
        },
        {
          id: 'reflection-unsafe-and-cgo-tradeoffs',
          title: 'Reflection, unsafe rules, and understanding cgo costs',
          summary:
            'Go\'s reflect package inspects struct tags and arbitrary types at runtime (powering encoding/json and SQL mappers), but Rob Pike\'s rule applies: "Clear is better than clever; reflection is never clear"—keep reflection isolated at framework boundaries after generics fall short. Similarly, calling C libraries via cgo breaks pure-Go cross-compilation, adds goroutine-to-OS-thread switching overhead per call, and disables race detection inside C code; weigh pure-Go libraries first unless wrapping an irreplaceable native engine.',
          topics: ['reflect.TypeOf / reflect.ValueOf and struct tags', 'performance and readability costs of reflection', 'unsafe.Pointer six legal conversion patterns', 'cgo thread-switch overhead and cross-compile impact', 'choosing pure-Go vs cgo libraries'],
          practice:
            'Write a tiny struct-tag validator using reflect that checks `validate:"required,min=1"` tags, then benchmark it against a hand-written typed Validate() method.',
        },
      ],
      checkpoint:
        'Build a race-tested HTTP reverse proxy or concurrent image thumbnailer with errgroup SetLimit, context cancellation, explicit http.Server timeouts, slog JSON logs, and verified graceful shutdown.',
    },
    {
      level: 'expert',
      title: 'GMP scheduler, escape analysis, GC tuning, pprof, and service ops',
      goal: 'Diagnose heap escapes and scheduler stalls, tune GOGC/GOMEMLIMIT, optimize hot paths with pprof and benchstat, and ship hardened Go binaries.',
      lessons: [
        {
          id: 'gmp-scheduler-and-execution-tracer',
          title: 'The GMP runtime scheduler, netpoller, and go tool trace',
          summary:
            'Go multiplexes millions of goroutines (G) onto OS threads (M) across GOMAXPROCS logical processors (P) using work-stealing run queues. Blocking network sockets hand off to the runtime netpoller (epoll/kqueue) so the OS thread immediately serves other goroutines instead of parking; since Go 1.14, asynchronous signal preemption stops tight CPU loops from starving peers. Capture runtime execution traces via runtime/trace or /debug/pprof/trace and inspect goroutine wakeups, syscall stalls, and GC pauses visually in go tool trace.',
          topics: ['GMP scheduler (G, M, P, GOMAXPROCS)', 'work stealing and netpoller (epoll/kqueue)', 'asynchronous goroutine preemption', 'container CPU quota awareness (GOMAXPROCS)', 'capturing and reading go tool trace timelines'],
          practice:
            'Record a 2-second execution trace of a concurrent worker service using runtime/trace (or go test -trace=trace.out), open go tool trace, and identify scheduler wait times and GC windows.',
        },
        {
          id: 'escape-analysis-and-memory-layout',
          title: 'Escape analysis, struct padding, and sync.Pool reuse',
          summary:
            'Go allocates variables on the fast goroutine stack whenever the compiler proves they cannot outlive the function; variables that "escape" (returning &local, boxing into an interface like fmt.Println(x), or dynamic slice sizes) allocate on the GC-managed heap. Inspect exact decisions with go build -gcflags="-m", pack hot struct fields from largest to smallest alignment to shrink memory footprints, and recycle frequently allocated temporary buffers (like bytes.Buffer or byte slices) with sync.Pool—remembering to Reset() pooled objects before Put().',
          topics: ['go build -gcflags="-m" escape analysis diagnostics', 'interface boxing and closure heap escapes', 'struct field alignment padding optimization', 'sync.Pool buffer reuse and Reset() hygiene', 'eliminating per-request heap allocations'],
          snippet: {
            lang: 'go',
            code: 'var bufPool = sync.Pool{\n\tNew: func() any { return new(bytes.Buffer) },\n}\n\nfunc formatPooled(s string) string {\n\tb := bufPool.Get().(*bytes.Buffer)\n\tb.Reset()\n\tdefer bufPool.Put(b)\n\tb.WriteString("msg:")\n\tb.WriteString(s)\n\treturn b.String()\n}',
            caption: 'Always Reset() pooled buffers and avoid returning oversized buffers that pin memory.',
          },
          practice:
            'Run go build -gcflags="-m" on a hot request parser, eliminate two unnecessary heap escapes, and add a sync.Pool for scratch buffers while measuring allocs/op before and after.',
        },
        {
          id: 'garbage-collector-gogc-and-gomemlimit',
          title: 'Tri-color concurrent GC, GOGC, and GOMEMLIMIT tuning',
          summary:
            'Go uses a low-latency, concurrent, non-compacting tri-color mark-and-sweep garbage collector whose mark work scales with the number of live POINTERS on the heap—not raw bytes! Storing flat value slices ([]Point instead of []*Point) or string-free integer IDs slashes GC scan time dramatically. Tune the CPU-vs-RAM tradeoff via GOGC (default 100 = collect when heap doubles) and set GOMEMLIMIT (e.g., 85–90% of container RAM) to avoid Kubernetes OOM kills while safely raising GOGC for lower CPU overhead.',
          topics: ['tri-color concurrent mark-and-sweep GC', 'why pointer count (not byte size) drives GC scan cost', 'GOGC target percentage tuning', 'GOMEMLIMIT soft memory limit preventing OOMs', 'GODEBUG=gctrace=1 diagnostic output'],
          practice:
            'Run a memory-intensive benchmark under GODEBUG=gctrace=1 comparing []*Item versus flat []Item and GOGC=100 vs GOGC=200 with GOMEMLIMIT, analyzing GC pause times and CPU fraction.',
        },
        {
          id: 'pprof-benchmarking-and-benchstat',
          title: 'Benchmarking, benchstat statistics, and live pprof profiling',
          summary:
            'Write reproducible microbenchmarks in *_test.go using b.ResetTimer(), b.ReportAllocs(), and package-level sinks so the compiler cannot optimize work away, then run go test -bench=. -benchmem -count=10 and compare commits statistically using golang.org/x/perf/cmd/benchstat (never trust a single noisy run!). In live services, expose net/http/pprof on an internal admin port (never public internet!) and pull 30-second CPU, alloc_space, inuse_space, goroutine, and block profiles into go tool pprof -http=:6061 flamegraphs.',
          topics: ['testing.B, b.Loop() / b.ResetTimer(), -benchmem', 'statistical comparison with benchstat (-count=10)', 'net/http/pprof CPU, heap, goroutine, mutex profiles', 'alloc_space (GC churn) vs inuse_space (leaks)', 'go tool pprof -http interactive flamegraphs'],
          snippet: {
            lang: 'go',
            code: 'func BenchmarkJoin(b *testing.B) {\n\tparts := []string{"alpha", "beta", "gamma"}\n\tb.ReportAllocs()\n\tfor b.Loop() {\n\t\t_ = strings.Join(parts, ",")\n\t}\n}',
            caption: 'Run with: go test -bench=BenchmarkJoin -benchmem -count=10 | tee old.txt',
          },
          practice:
            'Benchmark a naive string-concatenation function against strings.Builder with -count=10, compare them with benchstat, and inspect a CPU + alloc_space flamegraph in go tool pprof.',
        },
        {
          id: 'memory-model-atomics-and-lockfree',
          title: 'Go Memory Model, typed atomics, and singleflight',
          summary:
            'The Go Memory Model defines exact happens-before edges across goroutine spawns, channel sends/receives, mutex unlocks/locks, and sync/atomic operations—without one of those edges, a concurrent read/write is a data race with undefined results. Prefer Go 1.19+ typed atomics (atomic.Int64, atomic.Bool, atomic.Pointer[Config] for lock-free hot config swaps) over error-prone raw atomic.LoadInt64 functions, and use golang.org/x/sync/singleflight to coalesce thousands of identical cache-miss requests into one upstream call.',
          topics: ['Go Memory Model happens-before guarantees', 'atomic.Int64, atomic.Bool, atomic.Pointer[T]', 'lock-free atomic config hot-reloading', 'cache-stampede protection with singleflight.Group', 'false sharing padding on hot atomic counters'],
          snippet: {
            lang: 'go',
            code: 'import "sync/atomic"\n\ntype Config struct{ MaxReq int }\nvar activeCfg atomic.Pointer[Config]\n\nfunc Reload(c *Config) { activeCfg.Store(c) }\nfunc Current() *Config { return activeCfg.Load() }',
            caption: 'atomic.Pointer[T] provides type-safe lock-free reads for immutable configuration snapshots.',
          },
          practice:
            'Implement an atomic.Pointer-backed hot config loader and wrap an expensive lookup in singleflight.Group, proving 100 concurrent callers trigger exactly one backend fetch under -race.',
        },
        {
          id: 'cross-compilation-pgo-and-supply-chain',
          title: 'Static cross-compilation, PGO, embed, and govulncheck',
          summary:
            'Go builds self-contained static binaries for any OS/architecture from one machine via CGO_ENABLED=0 GOOS=linux GOARCH=arm64 go build -trimpath -ldflags="-s -w", bundling static assets or SQL migrations directly inside the binary with //go:embed. Drop a real production CPU profile named default.pgo into your main package to enable automatic Profile-Guided Optimization (PGO) for free inlining and devirtualization wins, and run govulncheck ./... in CI to flag only CVEs actually reachable in your call graph.',
          topics: ['CGO_ENABLED=0 cross-compilation and -trimpath', '//go:embed static assets and templates', 'Profile-Guided Optimization (default.pgo)', 'govulncheck call-graph CVE scanning', 'minimal distroless/scratch container images'],
          practice:
            'Cross-compile a service with embedded templates using CGO_ENABLED=0, capture a real CPU profile as default.pgo, rebuild with PGO enabled, and verify govulncheck ./... passes cleanly.',
        },
      ],
      checkpoint:
        'Deliver a crash-recoverable WAL job broker or high-throughput metrics collector verified under go test -race, profiled with pprof, go tool trace, and benchstat, and tuned with escape analysis and GOMEMLIMIT.',
    },
  ],
  projects: [
    {
      id: 'utf8-rune-atlas',
      title: 'Multilingual UTF-8 byte-offset and rune inspector CLI',
      level: 'foundation',
      pitch:
        'Decode arbitrary UTF-8 input files and report byte offsets, Unicode code points, UTF-8 hex bytes, and malformed byte sequences using range decoding and strings.Builder. Reinforce the distinction between byte length and rune count.',
      skills: ['UTF-8 runes and byte offsets', 'strings.Builder', 'fmt.Errorf %w wrapping'],
      milestones: [
        'Iterate strings by rune while printing byte offset, U+XXXX code point, and raw UTF-8 bytes',
        'Detect invalid UTF-8 sequences (utf8.RuneError) and summarize multi-byte character counts',
        'Verify output on ASCII, CJK, combining marks, and emoji fixtures with go vet clean',
      ],
    },
    {
      id: 'duration-ledger-cli',
      title: 'Deterministic time.Duration work ledger CLI',
      level: 'foundation',
      pitch:
        'Parse human-readable time logs (e.g., "1h30m design", "45m review") with time.ParseDuration, aggregate totals per tag in a Go map, and emit aligned reports sorted deterministically by tag or duration. Flag malformed lines with wrapped line numbers.',
      skills: ['time.Duration parsing', 'maps and deterministic sorting', 'explicit error wrapping'],
      milestones: [
        'Parse and validate line-oriented entries, rejecting negative or unparseable durations cleanly',
        'Aggregate per-tag totals with comma-ok checks and sort keys explicitly before printing',
        'Add unit tests covering empty input, tied durations, and malformed lines',
      ],
    },
    {
      id: 'streaming-csv-aggregator',
      title: 'Streaming io.Reader CSV grouper with fuzz tests',
      level: 'core',
      pitch:
        'Summarize arbitrarily large CSV datasets row by row using encoding/csv and io.Reader without loading the file into memory. Validate schemas cleanly and harden the parser with table-driven subtests and native go test -fuzz.',
      skills: ['encoding/csv and io.Reader', 'table-driven t.Run tests', 'native Go fuzzing'],
      milestones: [
        'Accept io.Reader and io.Writer so core aggregation runs identically on files and strings.Reader',
        'Handle quoted newlines, missing columns, and numeric parse errors with row numbers',
        'Write a FuzzCSVGroup target and verify zero panics across 10 seconds of fuzzing',
      ],
    },
    {
      id: 'tar-gzip-manifest-auditor',
      title: 'Streaming tar.gz archive manifest and security auditor',
      level: 'core',
      pitch:
        'Inspect compressed tarballs through chained compress/gzip and archive/tar readers without extracting files to disk, summarizing sizes by extension and flagging zip-slip path traversal (../) or unexpected symlinks. Verify truncated archive errors cleanly.',
      skills: ['archive/tar and compress/gzip', 'io.Reader composition', 'error handling and defer'],
      milestones: [
        'Stream tar headers directly through gzip.NewReader with bounded memory',
        'Detect path-traversal entries, absolute paths, and suspicious permission bits',
        'Test corrupted and truncated archives cleanly with t.TempDir() fixtures',
      ],
    },
    {
      id: 'generic-ttl-cache-pkg',
      title: 'Generic internal-scoped TTL cache package with iter.Seq',
      level: 'core',
      pitch:
        'Build a reusable generic Cache[K comparable, V any] module supporting per-entry TTL expiration, lazy plus background sweeping, and Go 1.23 iter.Seq2 iteration over live entries. Verify thread safety and eviction determinism under go test -race.',
      skills: ['Go generics and iter.Seq2', 'sync.RWMutex concurrency', 'go test -race verification'],
      milestones: [
        'Implement generic Get, Set, Delete, and Entries() iter.Seq2 with injectable clock for fast tests',
        'Protect concurrent access with sync.RWMutex and clean Stop() teardown for any sweeper goroutine',
        'Achieve high coverage under go test -race -cover across expiry and concurrent contention cases',
      ],
    },
    {
      id: 'bounded-image-thumbnailer',
      title: 'Context-cancelable parallel image thumbnailer with errgroup',
      level: 'advanced',
      pitch:
        'Process directories of PNG/JPEG images in parallel using golang.org/x/sync/errgroup with SetLimit(workers), context cancellation on Ctrl-C, and atomic file writes. Prove zero leaked goroutines when interrupted mid-batch.',
      skills: ['errgroup.SetLimit', 'context cancellation', 'image/png and image/jpeg'],
      milestones: [
        'Walk input folders and schedule bounded parallel decode/resize/encode tasks via errgroup',
        'Respect ctx.Done() before every file and write outputs via temp-file rename for atomicity',
        'Test cancellation, corrupted images, and worker limits under go test -race',
      ],
    },
    {
      id: 'http-middleware-reverse-proxy',
      title: 'Resilient net/http reverse proxy with rate limits and graceful shutdown',
      level: 'advanced',
      pitch:
        'Build an HTTP reverse proxy using Go 1.22+ ServeMux and composable middleware for structured slog logging, request IDs, and per-IP token-bucket rate limiting. Enforce strict ReadHeaderTimeout/IdleTimeout budgets and SIGTERM graceful drain via signal.NotifyContext.',
      skills: ['net/http Server and ReverseProxy', 'middleware composition and slog', 'graceful SIGTERM shutdown'],
      milestones: [
        'Configure explicit server and upstream transport timeouts plus http.MaxBytesReader limits',
        'Chain request-ID, panic-recovery, slog JSON access-log, and rate-limiter middleware cleanly',
        'Prove in-flight slow responses finish cleanly during SIGTERM shutdown in httptest suites',
      ],
      stretch: 'Add hot-reloaded routing rules via atomic.Pointer[RouteTable] on SIGHUP.',
    },
    {
      id: 'tcp-pubsub-broker',
      title: 'Concurrent TCP topic pub/sub server with slow-consumer protection',
      level: 'advanced',
      pitch:
        'Engineer a raw net.Listen TCP pub/sub server supporting SUBSCRIBE, PUBLISH, and UNSUBSCRIBE commands over line-delimited sockets. Give each subscriber a bounded outbound channel so one slow client can never stall peers or leak goroutines on disconnect.',
      skills: ['net.Listener TCP sockets', 'bounded channel backpressure', 'goroutine lifecycle teardown'],
      milestones: [
        'Implement a clean line-oriented protocol with per-connection read/write deadlines',
        'Evict or drop messages cleanly when a slow subscriber\'s bounded queue fills up',
        'Stress-test 200 simultaneous clients connecting/disconnecting rapidly under go test -race',
      ],
    },
    {
      id: 'wal-durable-job-broker',
      title: 'Crash-recoverable WAL job queue audited with pprof and benchstat',
      level: 'expert',
      pitch:
        'Implement a persistent work broker storing jobs, lease timeouts, and acknowledgments in an append-only CRC-framed write-ahead log (WAL) that recovers unacknowledged work cleanly after sudden crashes. Optimize hot paths using escape analysis, sync.Pool, and benchstat.',
      skills: ['append-only WAL and fsync', 'escape analysis and sync.Pool', 'pprof and benchstat tuning'],
      milestones: [
        'Persist enqueue/ack/nack events with CRC-32 checksums and replay torn tails on restart',
        'Enforce visibility-timeout lease expiry and dead-letter queues under concurrent workers',
        'Document allocs/op and p99 latency gains before/after sync.Pool and escape-analysis tuning',
      ],
    },
    {
      id: 'pprof-metrics-or-raft-kv',
      title: 'High-throughput latency histogram service or mini Raft KV cluster',
      level: 'expert',
      pitch:
        'Build either a multi-node Raft leader-election and log-replicated KV store over RPC or a high-throughput HTTP/gRPC latency histogram collector using atomic.Pointer snapshots and singleflight. Profile under sustained load with pprof, go tool trace, and GOMEMLIMIT.',
      skills: ['distributed consensus or atomic snapshots', 'go tool trace and pprof', 'PGO and static cross-compilation'],
      milestones: [
        'Implement core state machine with deterministic tests under simulated partitions or load bursts',
        'Verify zero data races under go test -race and inspect scheduler/GC traces in go tool trace',
        'Build a CGO_ENABLED=0 binary with default.pgo and publish pprof + GODEBUG=gctrace metrics',
      ],
    },
  ],
  books: [
    {
      title: 'The Go Programming Language',
      author: 'Alan A. A. Donovan and Brian W. Kernighan',
      kind: 'book',
      note: 'Enduring classic teaching Go\'s philosophy, slices, interfaces, goroutines, channels, and testing cleanly.',
    },
    {
      title: 'Learning Go (2nd Edition)',
      author: 'Jon Bodner',
      kind: 'book',
      note: 'Thorough modern edition updated for Go generics, modern error wrapping, context, and idiomatic architecture.',
    },
    {
      title: '100 Go Mistakes and How to Avoid Them',
      author: 'Teiva Harsanyi',
      kind: 'book',
      note: 'Invaluable engineering field guide to slice aliasing, nil interfaces, goroutine leaks, and GC/escape pitfalls.',
    },
    {
      title: 'Concurrency in Go',
      author: 'Katherine Cox-Buday',
      kind: 'book',
      note: 'Deep practical patterns for pipelines, cancellation, fan-out/fan-in, heartbeats, and preventing leaks.',
    },
  ],
  resources: [
    {
      title: 'Official Go Documentation',
      kind: 'docs',
      url: 'https://go.dev/doc/',
      free: true,
      note: 'Official language spec, memory model, GC guide, PGO docs, and release notes.',
    },
    {
      title: 'Effective Go',
      kind: 'docs',
      url: 'https://go.dev/doc/effective_go',
      free: true,
      note: 'Foundational guide to idiomatic Go style, interfaces, embedding, errors, and concurrency.',
    },
    {
      title: 'A Tour of Go',
      kind: 'course',
      url: 'https://go.dev/tour/',
      free: true,
      note: 'Official interactive browser tour covering syntax, methods, interfaces, generics, and goroutines.',
    },
    {
      title: 'Go by Example',
      kind: 'practice',
      url: 'https://gobyexample.com/',
      free: true,
      note: 'Concise annotated runnable examples for everyday Go standard library patterns.',
    },
    {
      title: 'pkg.go.dev',
      kind: 'tool',
      url: 'https://pkg.go.dev/',
      free: true,
      note: 'Official Go module index and browsable API documentation with license and vulnerability checks.',
    },
  ],
}
