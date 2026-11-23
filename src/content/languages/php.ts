import type { Language } from '../schema'

export const language: Language = {
  id: 'php',
  name: 'PHP',
  family: 'web',
  year: 1995,
  creators: 'Rasmus Lerdorf',
  paradigms: ['object-oriented', 'procedural', 'functional'],
  typing: 'dynamic with strict type declarations and static analysis (PHPStan/Psalm)',
  usedFor: ['server-rendered web apps (Laravel, Symfony)', 'REST and GraphQL web APIs', 'content management and e-commerce platforms', 'background workers and CLI tools'],
  tagline: 'Build fast, strictly typed PHP 8 web services with Composer, PDO, static analysis, and battle-tested FPM or worker runtimes.',
  hello: {
    lang: 'php',
    code: "<?php\ndeclare(strict_types=1);\n\necho \"Hello from PHP\\n\";",
  },
  visual: 'http-lifecycle',
  related: ['javascript', 'typescript', 'ruby', 'python', 'sql'],
  stages: [
    {
      level: 'foundation',
      title: 'Modern PHP 8 CLI, strict types, arrays, and safe output',
      goal: 'Write clean PHP 8 scripts using strict_types, strict comparisons, associative arrays, UTF-8 string handling, and context-aware escaping.',
      lessons: [
        {
          id: 'php-cli-strict-types-and-tags',
          title: 'PHP 8 CLI, opening tags, and declare(strict_types=1)',
          summary:
            'Pure PHP files begin with <?php followed immediately by declare(strict_types=1); and deliberately OMIT the closing ?> tag—a trailing newline after ?> outputs unintended bytes to stdout and breaks HTTP header() calls. The php CLI runs scripts directly and ships a local dev server (php -S 127.0.0.1:8000 -t public) for quick testing. Turning on strict_types=1 ensures PHP throws a TypeError instead of silently coercing "42abc" into an integer at function boundaries.',
          topics: ['php CLI and php -S dev server', 'omitting closing ?> in pure PHP files', 'declare(strict_types=1) per-file rule', 'error_reporting(E_ALL) in development', 'echo, printf, and PHP_EOL'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\nfunction watts(float $volts, float $amps): float {\n    return $volts * $amps;\n}\necho sprintf("%.2f W%s", watts(5.0, 0.45), PHP_EOL);',
            caption: 'Always start modern PHP files with declare(strict_types=1) and omit the closing ?> tag.',
          },
          practice:
            'Run a strict-typed PHP 8 script from the CLI, pass a string "5" into an int parameter to observe the TypeError, and verify what happens when strict_types=1 is removed.',
        },
        {
          id: 'scalars-strict-comparison-and-match',
          title: 'Strict equality (===), null coalescing, and match expressions',
          summary:
            'Loose equality (==) in PHP triggers surprising type juggling such as "42" == 42 or "" == false, so modern PHP codebases standardize strictly on === and !== everywhere. Handle missing inputs concisely with null coalescing (?? and ??=) and the nullsafe operator (?->). Replace fall-through switch statements with PHP 8 match expressions, which return values, compare with strict ===, and throw UnhandledMatchError if a case is missed.',
          topics: ['strict === / !== vs loose == juggling', 'null coalescing (?? / ??=)', 'nullsafe operator (?->)', 'PHP 8 match expressions (strict ===)', 'UnhandledMatchError exhaustiveness'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\nfunction statusClass(int $code): string {\n    return match (true) {\n        $code >= 200 && $code < 300 => \'ok\',\n        $code === 401 || $code === 403 => \'auth\',\n        $code >= 400 && $code < 500 => \'client\',\n        $code >= 500 && $code < 600 => \'server\',\n        default => \'unknown\',\n    };\n}',
            caption: 'match evaluates strictly (===) without break boilerplate and returns a value directly.',
          },
          practice:
            'Write a CLI HTTP-status classifier and env-config default resolver using match, ===, and ??, confirming string "200" does not silently match integer 200.',
        },
        {
          id: 'ordered-map-arrays-and-functions',
          title: 'PHP ordered-map arrays, copy-on-write, and array pipelines',
          summary:
            'Every PHP array is an ordered hash table supporting both integer list indices (checkable via array_is_list()) and string map keys while preserving insertion order. Unlike JavaScript or Python lists, PHP arrays are passed by VALUE using copy-on-write—mutating an array parameter inside a function does not alter the caller\'s array unless explicitly passed by reference (&$arr). Master foreach ($map as $k => $v), array_map, array_filter, array_reduce, and spread unpacking (...$xs) while remembering array_filter preserves original keys (call array_values to re-index lists).',
          topics: ['ordered hash map vs array_is_list()', 'copy-on-write value semantics', 'foreach ($arr as $k => $v) and unpacking (...)', 'array_map, array_filter, array_reduce', 'array_values() re-indexing after filter'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\n$readings = [\'a\' => 12, \'b\' => 0, \'c\' => 25];\n$nonZero = array_filter($readings, static fn(int $v): bool => $v > 0);\n$doubled = array_map(static fn(int $v): int => $v * 2, $nonZero); // [\'a\' => 24, \'c\' => 50]',
            caption: 'PHP arrays preserve string keys across array_filter and array_map cleanly.',
          },
          practice:
            'Write a pantry inventory tally script that normalizes repeated ingredient names into an associative array, sorts by count descending with arsort(), and proves modifying an array in a helper leaves the original intact.',
        },
        {
          id: 'typed-functions-named-args-and-closures',
          title: 'Union types, named arguments, arrow functions, and closures',
          summary:
            'PHP 8 supports rich runtime-enforced parameter and return types—including nullable (?string), union (int|float), void, and never (for functions that always throw or exit)—plus named arguments so multi-flag stdlib calls read clearly. Short arrow functions (fn($x) => $x * $factor) automatically capture outer variables by value, whereas multi-line closures require explicit function ($x) use ($factor) capture lists. Prefix stateless closures with static fn(...) inside objects to avoid accidentally retaining $this.',
          topics: ['nullable (?T), union (A|B), void, never', 'named arguments at call sites', 'arrow functions (fn) auto-capture by value', 'closures with explicit use ($var)', 'first-class callable syntax (strlen(...))'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\nfunction makeScaler(float $factor): Closure {\n    return static fn(int|float $n): float => $n * $factor;\n}\n$toMillis = makeScaler(factor: 1000.0);\n$values = array_map($toMillis, [1, 2.5]);',
            caption: 'Union types, named arguments, and static arrow functions make PHP 8 concise and explicit.',
          },
          practice:
            'Refactor a verbose multi-flag function call using PHP 8 named arguments and first-class callable syntax (trim(...)) inside an array_map pipeline.',
        },
        {
          id: 'strings-utf8-mbstring-and-json',
          title: 'UTF-8 strings (mbstring), heredoc/nowdoc, and safe JSON',
          summary:
            'PHP\'s classic string functions (strlen, substr, strpos) operate on raw BYTES rather than Unicode code points—slicing a multi-byte UTF-8 string with substr() can split a character in half and emit invalid UTF-8! Always use the mbstring extension (mb_strlen, mb_substr, mb_strtolower with \'UTF-8\') for user-facing text, and reach for str_starts_with / str_contains / str_ends_with over error-prone strpos(...) !== false checks. When encoding or decoding JSON, always pass JSON_THROW_ON_ERROR so corrupted payloads raise JsonException instead of silently returning null.',
          topics: ['strlen (bytes) vs mb_strlen (UTF-8 chars)', 'str_contains, str_starts_with, str_ends_with', 'heredoc (<<<SQL) and nowdoc (<<<\'TXT\')', 'json_decode/encode with JSON_THROW_ON_ERROR', 'UTF-8 validation with mb_check_encoding'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\n$label = "café";\necho strlen($label), " bytes, ", mb_strlen($label, \'UTF-8\'), " chars\\n";\n$data = json_decode(\'{"ok":true}\', associative: true, flags: JSON_THROW_ON_ERROR);',
            caption: 'mb_strlen counts Unicode characters accurately and JSON_THROW_ON_ERROR prevents silent null failures.',
          },
          practice:
            'Write a UTF-8 slug and excerpt generator using mb_substr and mb_strtolower, verifying it never corrupts accented letters or emoji and throws JsonException on malformed JSON.',
        },
        {
          id: 'input-validation-and-context-escaping',
          title: 'Validating untrusted input and context-aware output escaping',
          summary:
            'Because PHP was born on the web, treating superglobals ($_GET, $_POST, $_COOKIE, $_SERVER) as untrusted raw strings is non-negotiable. Validate and coerce inputs explicitly at the entry boundary using filter_var (FILTER_VALIDATE_INT, FILTER_VALIDATE_EMAIL) or strict allowlists before touching domain code. Escape every dynamic value at the exact moment of output for its target context—htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, \'UTF-8\') for HTML text/attributes, rawurlencode for URL segments, and json_encode with JSON_HEX_TAG for inline script payloads—eliminating XSS cleanly.',
          topics: ['untrusted $_GET / $_POST / $_SERVER boundaries', 'filter_var and strict allowlist validation', 'htmlspecialchars with ENT_QUOTES | ENT_SUBSTITUTE', 'rawurlencode for URL path/query safety', 'context-specific XSS prevention'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\nfunction escHtml(string $text): string {\n    return htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, \'UTF-8\');\n}\n$port = filter_var($_GET[\'port\'] ?? \'\', FILTER_VALIDATE_INT, [\n    \'options\' => [\'min_range\' => 1, \'max_range\' => 65535],\n]);',
            caption: 'Validate inputs into strict types on entry and escape with ENT_QUOTES | ENT_SUBSTITUTE on HTML output.',
          },
          practice:
            'Build an HTML card renderer that takes user-supplied titles containing <script>, quotes, and invalid byte sequences and verifies every character renders safely as literal text.',
        },
      ],
      checkpoint:
        'Build a strict-typed PHP 8 CLI and HTML-report generator that parses UTF-8 JSON/CSV records with JSON_THROW_ON_ERROR, validates ranges with filter_var, aggregates counts via array pipelines, and renders XSS-safe HTML output.',
    },
    {
      level: 'core',
      title: 'Modern OOP, Composer/PSR-4, PDO transactions, and static analysis',
      goal: 'Structure Composer/PSR-4 applications using readonly value objects, backed enums, prepared PDO SQL transactions, PHPUnit tests, and PHPStan static analysis.',
      lessons: [
        {
          id: 'readonly-classes-and-constructor-promotion',
          title: 'Constructor promotion, readonly classes, and DateTimeImmutable',
          summary:
            'PHP 8.1 and 8.2 transformed PHP OOP: constructor property promotion declares, types, and assigns properties in one clean signature, while marking a class final readonly enforces complete immutability for value objects and DTOs. Always use DateTimeImmutable instead of legacy DateTime—calling $dt->modify(\'+1 day\') on DateTime silently mutates every other variable holding a reference to that timestamp! When cloning readonly objects with one changed field, write a clean withX() helper method.',
          topics: ['constructor property promotion', 'final readonly class value objects', 'DateTimeImmutable vs mutable DateTime bug', 'private/protected/public visibility', 'invariants enforced in __construct'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\nfinal readonly class Money {\n    public function __construct(public int $cents, public string $currency) {\n        if ($cents < 0) throw new InvalidArgumentException(\'Negative amount\');\n    }\n    public function add(self $other): self {\n        if ($this->currency !== $other->currency) throw new DomainException(\'Currency mismatch\');\n        return new self($this->cents + $other->cents, $this->currency);\n    }\n}',
            caption: 'final readonly classes with constructor promotion make PHP value objects concise and tamper-proof.',
          },
          practice:
            'Implement immutable Money and ReservationSlot value objects using final readonly classes and DateTimeImmutable, verifying constructor invariants reject invalid ranges.',
        },
        {
          id: 'backed-enums-and-interfaces',
          title: 'Native backed enums, interfaces, and composition over traits',
          summary:
            'PHP 8.1 introduced native enums (both pure unit enums and scalar-backed enum Status: string) that support methods, interface implementation, safe parsing via Status::tryFrom($raw), and exhaustive match expressions—replacing fragile class-constant strings forever. Design collaborators around focused interfaces (such as ClockInterface or MailerInterface) so domain logic stays decoupled from I/O, and reach for traits only for tiny stateless helpers rather than hiding hidden state across classes.',
          topics: ['unit enums vs string/int backed enums', '::from() vs ::tryFrom() safe parsing', 'methods and interfaces on enums', 'small single-purpose interfaces', 'composition over deep inheritance/traits'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\nenum BookingStatus: string {\n    case Pending   = \'pending\';\n    case Confirmed = \'confirmed\';\n    case Cancelled = \'cancelled\';\n    public function isTerminal(): bool { return $this === self::Cancelled; }\n}\n$status = BookingStatus::tryFrom(\'confirmed\');',
            caption: 'Backed enums turn database/API strings into strongly typed domain values via tryFrom().',
          },
          practice:
            'Model an order or booking lifecycle with a string-backed enum and a pure transition method using exhaustive match, testing unknown strings with ::tryFrom().',
        },
        {
          id: 'composer-psr4-and-autoloading',
          title: 'Composer, PSR-4 autoloading, and PHP-FIG standards',
          summary:
            'Composer is PHP\'s universal dependency manager and autoloader: mapping "App\\": "src/" in composer.json lets PSR-4 autoload every class automatically from its matching namespace and file path with zero manual require statements. Commit composer.lock for deployed applications so every server gets identical dependency versions, omit it for reusable libraries, and run composer install --no-dev --optimize-autoloader --classmap-authoritative in production builds. Following PHP-FIG PSR standards (PSR-4 autoloading, PSR-3 logging, PSR-7/15 HTTP, PSR-12/PER coding style) makes packages plug cleanly across Symfony, Laravel, and Slim.',
          topics: ['composer.json vs composer.lock rules', 'PSR-4 namespace-to-directory mapping', 'classmap-authoritative production autoloading', 'PSR-3 Logger, PSR-7/15 HTTP, PER style', 'composer audit vulnerability checks'],
          snippet: {
            lang: 'json',
            code: '{\n  "name": "tracewise/ledger",\n  "require": { "php": "^8.3" },\n  "autoload": { "psr-4": { "Ledger\\\\": "src/" } },\n  "autoload-dev": { "psr-4": { "Ledger\\\\Tests\\\\": "tests/" } }\n}',
            caption: 'PSR-4 maps the Ledger\\ namespace directly to src/ so Composer resolves classes automatically.',
          },
          practice:
            'Initialize a Composer package with PSR-4 autoload and autoload-dev mappings, organize three namespaced classes cleanly under src/, and verify autoload resolution without a single manual require.',
        },
        {
          id: 'pdo-prepared-statements-and-transactions',
          title: 'PDO prepared statements, transactions, and SQL injection defense',
          summary:
            'Always talk to SQL databases (SQLite, PostgreSQL, MySQL) through PDO configured with PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION and PDO::ATTR_EMULATE_PREPARES => false so true database-side prepared statements separate SQL syntax from user values completely. Remember that bound parameters only work for VALUES—never for table names, column names, or ORDER BY directions, which must be selected from a strict hardcoded allowlist via match. Wrap multi-statement mutations inside beginTransaction() / commit() with rollBack() on Throwable so partial writes never corrupt state.',
          topics: ['PDO ERRMODE_EXCEPTION & EMULATE_PREPARES=false', 'positional (?) and named (:id) bindings', 'allowlisting dynamic ORDER BY / column names', 'beginTransaction, commit, and rollBack', 'unique constraints for race-free idempotency'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\n$pdo = new PDO(\'sqlite:\' . $dbPath, options: [\n    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,\n    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,\n    PDO::ATTR_EMULATE_PREPARES => false,\n]);\n$stmt = $pdo->prepare(\'SELECT id, name FROM benches WHERE zone = :zone\');\n$stmt->execute([\':zone\' => $zone]);',
            caption: 'Disabling emulated prepares and enabling ERRMODE_EXCEPTION gives true parameterized queries and explicit errors.',
          },
          practice:
            'Build a SQLite PDO workshop-bench reservation ledger with a UNIQUE(bench_id, slot_start) constraint inside a transaction, testing both normal commits and rollback on conflicting double-bookings.',
        },
        {
          id: 'exceptions-throwable-and-error-boundaries',
          title: 'Throwable hierarchy, error handlers, and clean HTTP boundaries',
          summary:
            'PHP separates runtime engine errors (TypeError, ValueError, Error) from application exceptions (RuntimeException, DomainException, Exception) under a common Throwable interface. In production web apps, set display_errors=0 and log_errors=1, install a top-level exception boundary that converts domain exceptions into structured HTTP 4xx JSON responses and logs unexpected Throwables internally without ever exposing file paths, SQL queries, or stack traces to clients.',
          topics: ['Throwable -> Error vs Exception hierarchy', 'custom domain exception classes', 'display_errors=0 and structured logging', 'try / catch / finally cleanup guarantees', 'RFC 9457 Problem Details JSON errors'],
          practice:
            'Wrap a small HTTP router in a top-level Throwable boundary that maps custom NotFoundException (404), ValidationException (422), and unexpected errors (500) into clean JSON responses.',
        },
        {
          id: 'phpunit-and-static-analysis-phpstan',
          title: 'PHPUnit testing and level-max static analysis with PHPStan',
          summary:
            'Modern professional PHP relies heavily on static analysis: PHPStan (or Psalm) checks every file at compile time without running it, catching null dereferences, impossible conditions, dead code, and typed collection mismatches via PHPDoc generics (@param list<Order> $orders, @template T). Pair PHPStan level 8/max with PHPUnit (#[Test], #[DataProvider], in-memory SQLite integration tests) and a ClockInterface fake so your suite runs fast and catches regressions before code ever hits production.',
          topics: ['PHPUnit #[Test] and #[DataProvider]', 'PHPStan levels 0..max and phpstan.neon', 'PHPDoc generics (@template, list<T>, array<string, int>)', 'testing with ClockInterface and SQLite :memory:', 'Psalm / Rector automated quality gates'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\n/**\n * @param non-empty-list<int> $samples\n */\nfunction peakValue(array $samples): int {\n    return max($samples); // PHPStan proves $samples is never empty!\n}',
            caption: 'PHPStan validates richer types like non-empty-list<int> that runtime PHP signatures cannot express alone.',
          },
          practice:
            'Add phpunit/phpunit and phpstan/phpstan as Composer dev dependencies, configure PHPStan at level 8, annotate array shapes cleanly, and fix every warning until both phpstan and phpunit pass green.',
        },
      ],
      checkpoint:
        'Deliver a Composer/PSR-4 PHP 8.3 reservation ledger library with final readonly value objects, backed enums, transactional SQLite PDO persistence, PHPUnit integration tests, and zero errors under PHPStan level 8.',
    },
    {
      level: 'advanced',
      title: 'Generators, PSR-15 middleware, Attributes, security, and Fibers',
      goal: 'Stream large datasets in constant memory, build PSR-7/15 middleware and Attribute routers, harden web authentication, and understand Fibers and durable queues.',
      lessons: [
        {
          id: 'generators-iterators-and-streaming',
          title: 'Constant-memory Generators, yield from, and streaming exports',
          summary:
            'Calling $stmt->fetchAll() on a 2-million-row SQL table or file() on a 500 MB CSV immediately hits PHP\'s memory_limit and crashes the worker. PHP Generators (yield / yield from) turn a function into a lazy pull-based Iterator that holds only ONE row in RAM at a time, letting you stream millions of CSV or NDJSON rows straight to php://output using fputcsv() in under 2 MB of peak memory. Remember a Generator can only be iterated once—rewind throws an Exception.',
          topics: ['yield, key => value yield, and yield from', 'streaming PDO fetch() row-by-row', 'SplFileObject lazy file reading', 'php://output and php://temp streams', 'measuring memory_get_peak_usage(true)'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\n/** @return Generator<int, array<string, mixed>> */\nfunction streamRows(PDOStatement $stmt): Generator {\n    while (($row = $stmt->fetch(PDO::FETCH_ASSOC)) !== false) {\n        yield $row;\n    }\n}',
            caption: 'Yielding one PDO row at a time keeps memory flat regardless of result-set size.',
          },
          practice:
            'Build a CLI script that generates 200,000 SQLite rows and streams them to CSV using a Generator, comparing memory_get_peak_usage(true) against a naive fetchAll() implementation.',
        },
        {
          id: 'psr7-psr15-middleware-and-di',
          title: 'PSR-7 immutable HTTP messages and PSR-15 middleware pipelines',
          summary:
            'Instead of coupling application logic to PHP superglobals and echo, PSR-7 models HTTP requests and responses as immutable value objects (ServerRequestInterface, ResponseInterface) modified via withHeader()/withStatus(), and PSR-15 composes cross-cutting concerns (request timing, authentication, CORS, error handling, rate limiting) as an onion stack of MiddlewareInterface handlers. Because middleware only depends on standard interfaces, you can unit-test entire request pipelines in memory without Apache or Nginx.',
          topics: ['PSR-7 ServerRequestInterface & ResponseInterface', 'immutability (withHeader returns a new copy!)', 'PSR-15 MiddlewareInterface & RequestHandlerInterface', 'onion execution order (before/after $handler->handle)', 'PSR-11 ContainerInterface autowiring'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\nfinal class TimingMiddleware implements MiddlewareInterface {\n    public function process(ServerRequestInterface $req, RequestHandlerInterface $next): ResponseInterface {\n        $start = hrtime(true);\n        $res = $next->handle($req);\n        $ms = (hrtime(true) - $start) / 1e6;\n        return $res->withHeader(\'X-Runtime-Ms\', sprintf(\'%.2f\', $ms));\n    }\n}',
            caption: 'PSR-15 middleware wraps downstream handlers cleanly and returns a new immutable PSR-7 response.',
          },
          practice:
            'Build a 3-layer PSR-15 middleware stack (error boundary -> timing header -> API key auth) and verify both success and short-circuited 401/500 flows with PHPUnit.',
        },
        {
          id: 'attributes-reflection-and-validation',
          title: 'Native PHP 8 #[Attribute] metadata and cached reflection',
          summary:
            'PHP 8 native Attributes (#[Route(\'GET\', \'/items/{id}\')], #[Min(1)]) replace brittle PHPDoc regex parsing with real, syntax-checked PHP classes instantiated via ReflectionClass::getAttributes(). Keep reflection fast in production by compiling or caching discovered route tables and validation schemas during deployment (the exact technique used by Symfony and Doctrine) rather than reflecting over every controller class on every HTTP request.',
          topics: ['#[Attribute(Attribute::TARGET_METHOD)]', 'ReflectionClass / ReflectionMethod / ReflectionProperty', '$attr->newInstance() instantiation', 'compile-time / cached route & validator maps', 'typed property inspection via ReflectionNamedType'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\n#[Attribute(Attribute::TARGET_METHOD | Attribute::IS_REPEATABLE)]\nfinal readonly class Route {\n    public function __construct(public string $method, public string $path) {}\n}',
            caption: 'Native PHP 8 attributes are typed classes validated directly by the PHP parser and PHPStan.',
          },
          practice:
            'Build an Attribute-driven DTO validator (#[NotBlank], #[Range(min, max)]) using ReflectionProperty that collects all field violations into a structured map.',
        },
        {
          id: 'web-security-passwords-csrf-and-sessions',
          title: 'Production web security: Argon2id, CSRF, sessions, and timing safety',
          summary:
            'PHP ships first-class cryptographic primitives in its core library—there is zero excuse for weak homegrown crypto. Hash passwords exclusively with password_hash($pw, PASSWORD_ARGON2ID) and verify with password_verify() (re-hashing when password_needs_rehash() returns true), generate tokens with random_bytes(32) (never rand() or mt_rand()!), and compare secrets/HMAC signatures with constant-time hash_equals() to defeat timing attacks. Lock down sessions with HttpOnly, Secure, SameSite=Lax/Strict cookies and call session_regenerate_id(true) on login to prevent session fixation.',
          topics: ['password_hash (PASSWORD_ARGON2ID) & password_verify', 'random_bytes(32) CSPRNG vs weak mt_rand', 'hash_equals timing-attack prevention', 'HttpOnly, Secure, SameSite session cookies', 'session_regenerate_id(true) and CSRF tokens'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\n$hash = password_hash($plain, PASSWORD_ARGON2ID);\nif (password_verify($candidate, $hash)) {\n    $csrfToken = bin2hex(random_bytes(32));\n    // Compare submitted tokens via hash_equals($expected, $submitted)\n}',
            caption: 'Argon2id, CSPRNG random_bytes, and hash_equals cover core web authentication hygiene natively.',
          },
          practice:
            'Implement a stateless HMAC-signed token helper and session login flow using Argon2id, random_bytes, hash_equals, and strict cookie flags, testing invalid/tampered tokens.',
        },
        {
          id: 'fibers-and-async-php-ecosystems',
          title: 'PHP 8.1 Fibers, non-blocking event loops, and async pitfalls',
          summary:
            'Traditional PHP handles concurrency by running many isolated PHP-FPM worker processes in parallel, which is simple and rock-solid for standard CRUD. When you need WebSockets, SSE fan-out, or concurrent outbound HTTP calls inside one process, PHP 8.1 Fibers provide lightweight stackful coroutines that suspend and resume cleanly across deep call stacks without "colored" async/await keywords—powering Revolt, Amp, and ReactPHP. Remember that Fibers are cooperative, not preemptive: calling blocking PDO or curl_exec inside an event loop stalls every other Fiber in that worker until you switch to non-blocking drivers.',
          topics: ['Fiber::suspend() and Fiber::resume()', 'cooperative vs preemptive concurrency', 'Revolt / Amp / ReactPHP event loops', 'blocking I/O stalling async workers', 'curl_multi for simple parallel HTTP in FPM'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\n$fiber = new Fiber(function (): string {\n    $input = Fiber::suspend(\'ready\');\n    return "processed:$input";\n});\n$status = $fiber->start();        // "ready"\n$result = $fiber->resume(\'job1\'); // null; $fiber->getReturn() === "processed:job1"',
            caption: 'Fibers pause and resume arbitrary call stacks cleanly, forming the core of modern async PHP runtimes.',
          },
          practice:
            'Use curl_multi_init (or two cooperating Fibers on a tiny scheduler loop) to fetch five local endpoints concurrently and compare total wall time against sequential requests.',
        },
        {
          id: 'background-queues-idempotency-and-locking',
          title: 'Durable background queues, idempotency keys, and SKIP LOCKED',
          summary:
            'Never make an HTTP user wait while your PHP worker sends SMTP emails, calls slow third-party webhooks, or resizes images—persist a job row inside the same database transaction (the transactional outbox pattern) and process it asynchronously from a dedicated CLI worker. Because networks retry and workers crash mid-job, make every handler idempotent via unique idempotency keys and claim rows safely across parallel workers using PostgreSQL/MySQL SELECT ... FOR UPDATE SKIP LOCKED.',
          topics: ['transactional outbox pattern', 'idempotency keys and unique constraints', 'SELECT ... FOR UPDATE SKIP LOCKED', 'exponential backoff and dead-letter queues', 'graceful SIGTERM worker shutdown (pcntl_signal)'],
          practice:
            'Build a database-backed job queue worker in PHP CLI with pcntl_signal SIGTERM handling, idempotency-key deduplication, and retry backoff, testing duplicate webhook replay.',
        },
      ],
      checkpoint:
        'Build a PSR-7/PSR-15 micro-service with Attribute-based routing/validation, Argon2id + HMAC authentication, constant-memory Generator CSV streaming, and an idempotent background job processor verified under PHPStan level 8 and PHPUnit.',
    },
    {
      level: 'expert',
      title: 'Zend Engine internals, PHP-FPM/OPcache/JIT, FrankenPHP, and profiling',
      goal: 'Understand zval copy-on-write internals, tune PHP-FPM and OPcache/JIT for production, run worker-mode PHP safely, and diagnose CPU, memory, and SQL bottlenecks.',
      lessons: [
        {
          id: 'zend-engine-zvals-and-copy-on-write',
          title: 'Zend Engine zvals, packed arrays, copy-on-write, and cycle GC',
          summary:
            'Under the hood, the Zend Engine stores every PHP value in a compact 16-byte zval struct (8-byte payload + type/flags), sharing heap strings and arrays via reference counting and Copy-on-Write (CoW)—passing a 10 MB array to a read-only function copies zero bytes! Since PHP 7/8, list arrays (0..n-1) use a flat packed C array instead of a full hash bucket table, cutting memory usage in half. Reference counting frees most objects deterministically on scope exit, while a separate cyclic GC collects circular object references (which you can inspect via gc_status()).',
          topics: ['16-byte zval structure and refcounting', 'copy-on-write separation on write', 'packed list arrays vs HashTable arrays', 'cyclic garbage collector (gc_status)', 'why SplFixedArray rarely beats PHP 8 packed lists'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\n$a = range(1, 500_000);\n$m1 = memory_get_usage();\n$b = $a;       // CoW: shares backing packed array (~0 bytes allocated)\n$m2 = memory_get_usage();\n$b[0] = 999;   // triggers copy-on-write separation!\n$m3 = memory_get_usage();\necho "copy delta=" . ($m2 - $m1) . " write delta=" . ($m3 - $m2) . PHP_EOL;',
            caption: 'Inspecting memory_get_usage() demonstrates Zend Engine copy-on-write separation directly.',
          },
          practice:
            'Run the CoW experiment above comparing packed list arrays (0..N) against sparse/string-keyed HashTables of the same length, recording exact bytes per element.',
        },
        {
          id: 'php-fpm-process-model-and-tuning',
          title: 'PHP-FPM pool sizing, request isolation, and slowlog diagnostics',
          summary:
            'PHP-FPM runs a master process managing a pool of isolated worker processes connected to Nginx/Caddy over FastCGI, tearing down request memory cleanly after every single response—making memory leaks far harder to bring down a server. Misconfiguring pm.max_children is the #1 PHP-FPM outage cause: set it conservatively as (available RAM for PHP) / (measured p95 worker RSS), pair it with pm.max_requests (e.g. 500–2000) to recycle workers cleanly, and enable request_slowlog_timeout so hung external HTTP calls dump exact PHP stack traces automatically.',
          topics: ['PHP-FPM master + worker FastCGI model', 'pm = static vs dynamic vs ondemand', 'calculating pm.max_children from RSS', 'pm.max_requests and request_slowlog_timeout', 'FPM status page (/status?json) monitoring'],
          practice:
            'Configure a local PHP-FPM pool with slowlog and status page enabled, measure per-worker RSS under load, and compute a safe pm.max_children budget for a 2 GB container.',
        },
        {
          id: 'opcache-preloading-and-jit',
          title: 'OPcache bytecode caching, Preloading, and PHP 8 Tracing JIT',
          summary:
            'Without OPcache, PHP re-lexes, parses, and compiles every .php file on every request; with OPcache enabled, compiled Zend opcodes live in shared memory across all FPM workers. In immutable container/symlink deploys, set opcache.validate_timestamps=0 (zero per-request stat() syscalls!) and trigger a graceful FPM reload or atomic release switch on deploy; optionally add opcache.preload to link hot framework classes permanently at startup. PHP 8\'s Tracing JIT (opcache.jit=tracing) accelerates tight numeric/parser loops dramatically, though typical I/O- and SQL-bound web CRUD apps often see minimal gain—always benchmark before enabling JIT in production.',
          topics: ['OPcache shared-memory Zend opcodes', 'validate_timestamps=0 & atomic deploys', 'opcache.memory_consumption & interned strings', 'opcache.preload startup class linking', 'Tracing JIT: CPU kernels vs I/O CRUD'],
          snippet: {
            lang: 'ini',
            code: '; Production php.ini OPcache baseline\nopcache.enable=1\nopcache.memory_consumption=256\nopcache.interned_strings_buffer=32\nopcache.max_accelerated_files=20000\nopcache.validate_timestamps=0',
            caption: 'Disabling timestamp validation in immutable builds removes thousands of stat() syscalls per second.',
          },
          practice:
            'Benchmark a CPU-heavy parser or matrix loop in PHP 8 CLI with -d opcache.enable_cli=1 -d opcache.jit=off versus -d opcache.jit=tracing -d opcache.jit_buffer_size=64M.',
        },
        {
          id: 'long-running-workers-and-frankenphp',
          title: 'Worker-mode PHP: FrankenPHP, RoadRunner, and state-leak hygiene',
          summary:
            'Modern runtimes like FrankenPHP (built directly on Caddy with embedded PHP), RoadRunner, and Swoole boot your PHP framework ONCE in memory and reuse each worker across thousands of HTTP requests—slashing framework bootstrap latency and unlocking HTTP/3 and 103 Early Hints. However, persistent workers discard PHP\'s classic shared-nothing safety net: static class properties, singletons holding current-user auth state, global variables, and unclosed buffers now LEAK BETWEEN USERS! Design services as stateless, reset per-request containers explicitly after every response, and cap max requests per worker.',
          topics: ['FrankenPHP worker mode & Caddy embedding', 'RoadRunner and Swoole persistent pools', 'cross-request state & auth leak hazards', 'resetting singletons and DB connections cleanly', 'max_requests worker recycling'],
          practice:
            'Audit a small PSR-15 application for hidden static/global state leaks by executing 1,000 sequential simulated requests for different users inside a single PHP process loop and asserting zero cross-user leakage and flat RSS.',
        },
        {
          id: 'profiling-xdebug-spx-and-sql-queries',
          title: 'Profiling endpoints: SPX, Excimer, flamegraphs, and N+1 SQL audits',
          summary:
            'Never enable Xdebug on production servers—its instrumentation slows PHP execution by 2x–10x! Use Xdebug strictly for local step-debugging, and profile real workloads with low-overhead extensions like php-spx (local interactive flamegraphs), Wikimedia Excimer (production sampling profiler), Blackfire, or OpenTelemetry traces. In web applications, inspect wall time AND database query counts together: eliminating a single N+1 loop executing 200 queries per page frequently beats any micro-optimization in PHP code by 50x.',
          topics: ['why Xdebug stays out of production', 'php-spx and Excimer sampling flamegraphs', 'wall time vs CPU time (I/O wait detection)', 'spotting and fixing N+1 SQL queries', 'EXPLAIN ANALYZE + query-count assertions in CI'],
          practice:
            'Instrument a PDO wrapper to log total query count and wall time per request, write a deliberate N+1 query endpoint, measure it, and fix it with a single JOIN / WHERE IN batch query.',
        },
        {
          id: 'ffi-c-interop-and-zero-downtime-deploys',
          title: 'PHP FFI C interop and zero-downtime release engineering',
          summary:
            'PHP\'s built-in FFI extension lets you call shared C/Rust libraries directly from pure PHP without writing a C Zend extension—keep FFI::cdef() out of hot requests by preloading definitions once via FFI::load() during OPcache preload (and remember FFI bypasses PHP\'s memory safety, so validate buffer sizes ruthlessly). Round out production mastery with zero-downtime atomic deployments (immutable build artifacts, expand-and-contract DB migrations, composer audit, and automated PHPStan max + PHPUnit CI gates).',
          topics: ['FFI::cdef() and preloaded FFI::load()', 'calling C/Rust shared libs safely from PHP', 'expand-and-contract zero-downtime migrations', 'immutable artifact builds & atomic reload', 'CI gates: PHPStan max, PHPUnit, composer audit'],
          snippet: {
            lang: 'php',
            code: '<?php\ndeclare(strict_types=1);\n\n$ffi = FFI::cdef("double hypot(double x, double y);", "libm.so.6");\necho $ffi->hypot(3.0, 4.0) . PHP_EOL; // 5',
            caption: 'PHP FFI binds native C/Rust libraries directly without compiling a custom C extension.',
          },
          practice:
            'Bind a small C shared library function via PHP FFI, verify bounds validation on inputs, and document a zero-downtime deployment checklist covering OPcache reload and backward-compatible SQL migrations.',
        },
      ],
      checkpoint:
        'Ship a production-hardened PHP 8.3 service with Composer/PSR-4, PHPStan level-max clean code, PHPUnit integration tests, query-count profiling eliminating N+1 queries, OPcache/FPM or FrankenPHP worker configuration, and load-test evidence.',
    },
  ],
  projects: [
    {
      id: 'strict-cli-pantry-tally',
      title: 'Strict-typed UTF-8 inventory and recipe tally CLI',
      level: 'foundation',
      pitch:
        'Build a PHP 8 CLI utility using declare(strict_types=1), mbstring UTF-8 normalization, and ordered-map array pipelines to merge shopping lists and detect duplicate or misformatted entries. Report structured JSON errors with JSON_THROW_ON_ERROR.',
      skills: ['strict_types=1 and ===', 'mbstring UTF-8 handling', 'array_map/filter/reduce'],
      milestones: [
        'Normalize multilingual ingredient names with mb_strtolower and trim',
        'Aggregate quantities cleanly using ordered associative arrays and match',
        'Verify Unicode names, zero quantities, and malformed JSON fail explicitly',
      ],
    },
    {
      id: 'safe-html-markdown-cards',
      title: 'XSS-hardened static HTML catalog and card renderer',
      level: 'foundation',
      pitch:
        'Read structured JSON specimen or bookmark records and emit a clean static HTML page using strict context-aware escaping for HTML text, attributes, URLs, and inline JSON metadata. Test adversarial XSS payloads to confirm zero script injection.',
      skills: ['htmlspecialchars ENT_QUOTES', 'filter_var validation', 'rawurlencode and heredoc'],
      milestones: [
        'Validate URLs (http/https allowlist only) and required fields with filter_var',
        'Escape HTML nodes, attributes, and URL query strings with dedicated helpers',
        'Test payloads containing <script>, javascript: URLs, and quotes in automated assertions',
      ],
    },
    {
      id: 'pdo-transactional-booking-ledger',
      title: 'PDO transactional room/bench booking ledger with conflict detection',
      level: 'core',
      pitch:
        'Create a Composer/PSR-4 PHP 8.3 library backed by SQLite/PostgreSQL PDO with prepared statements, DateTimeImmutable slots, backed enums, and atomic transactions preventing double-booking. Enforce zero warnings at PHPStan level 8.',
      skills: ['PDO prepared statements & transactions', 'final readonly & DateTimeImmutable', 'PHPUnit and PHPStan level 8'],
      milestones: [
        'Model BookingSlot and BookingStatus backed enums with constructor invariants',
        'Enforce non-overlapping bookings inside PDO transactions with unique DB constraints',
        'Test concurrent/conflicting reservations and rollbacks against SQLite :memory:',
      ],
    },
    {
      id: 'psr4-phpstan-invoice-sdk',
      title: 'PHPStan-max typed invoice calculator and tax engine SDK',
      level: 'core',
      pitch:
        'Design a reusable Composer package computing multi-currency invoices in integer minor units (cents) with PHPDoc generics, final readonly Money/LineItem value objects, and zero floating-point drift. Prove full type safety at PHPStan level max.',
      skills: ['Composer PSR-4 packaging', 'PHPDoc generics (@template, list<T>)', 'PHPUnit #[DataProvider]'],
      milestones: [
        'Implement immutable Money arithmetic rejecting cross-currency mismatches cleanly',
        'Annotate collections and builders with PHPStan generics passing level max',
        'Cover rounding, discounts, and multi-rate taxes with #[DataProvider] suites',
      ],
    },
    {
      id: 'backed-enum-workflow-router',
      title: 'Attribute-driven DTO validator and finite-state workflow library',
      level: 'core',
      pitch:
        'Combine PHP 8 backed enums with native #[Attribute] validation rules (#[NotBlank], #[Range], #[InEnum]) inspected via ReflectionProperty to validate incoming API payloads and drive exhaustive state transitions. Cache reflection metadata cleanly.',
      skills: ['PHP 8 #[Attribute] & Reflection', 'backed enums & exhaustive match', 'domain exception hierarchies'],
      milestones: [
        'Build reusable #[Attribute] constraints returning field-keyed validation error maps',
        'Implement an exhaustive match state reducer rejecting illegal transitions',
        'Benchmark cached vs uncached reflection metadata across 10,000 DTO validations',
      ],
    },
    {
      id: 'generator-streaming-csv-exporter',
      title: 'Constant-memory Generator streaming SQL-to-CSV/NDJSON exporter',
      level: 'advanced',
      pitch:
        'Export 500,000+ database rows to compressed CSV or NDJSON over php://output using PHP Generators, PDO unbuffered/row-by-row fetching, and SplFileObject without exceeding a strict 16 MB memory_limit. Measure peak RSS against a naive fetchAll() script.',
      skills: ['Generators (yield / yield from)', 'PDO streaming fetch', 'memory_get_peak_usage audits'],
      milestones: [
        'Stream rows via a Generator directly into fputcsv/php://output without full buffering',
        'Sanitize CSV formula-injection prefixes (=, +, -, @) safely on export',
        'Verify execution completes under php -d memory_limit=16M on 500,000 rows',
      ],
    },
    {
      id: 'psr15-middleware-micro-framework',
      title: 'PSR-7/PSR-15 HTTP micro-framework with Attribute routing',
      level: 'advanced',
      pitch:
        'Assemble a lean, framework-agnostic HTTP kernel supporting PSR-7 immutable messages, PSR-15 middleware stacks (request ID, timing, CORS, Problem Details error boundary), and #[Route] controller discovery. Test the full HTTP stack in memory with PHPUnit.',
      skills: ['PSR-7 & PSR-15 interfaces', '#[Route] Attribute discovery', 'RFC 9457 Problem Details'],
      milestones: [
        'Implement an onion middleware dispatcher honoring exact before/after execution order',
        'Wire #[Route] method attributes with typed path parameters and 404/405 responses',
        'Verify timing headers, error masking, and auth short-circuiting in PHPUnit',
      ],
    },
    {
      id: 'hardened-auth-and-session-vault',
      title: 'Security-hardened authentication, CSRF, and rate-limited session module',
      level: 'advanced',
      pitch:
        'Build a production-grade auth subsystem featuring Argon2id password hashing with transparent rehashing, CSPRNG session/CSRF tokens, and constant-time hash_equals verification. Harden login routes with session fixation protection and sliding-window throttling.',
      skills: ['PASSWORD_ARGON2ID & random_bytes', 'hash_equals timing safety', 'CSRF & session hardening'],
      milestones: [
        'Implement signup, login, and automatic password_needs_rehash upgrades via PDO',
        'Protect state-changing routes with per-session CSRF tokens and SameSite/HttpOnly cookies',
        'Write security tests for timing checks, brute-force throttling, and session rotation',
      ],
    },
    {
      id: 'idempotent-webhook-and-queue-worker',
      title: 'Transactional outbox and idempotent CLI queue worker',
      level: 'expert',
      pitch:
        'Engineer an offline-resilient ingestion API and long-running CLI job worker using database transactional outboxes, idempotency keys, FOR UPDATE SKIP LOCKED claiming, exponential backoff, and graceful SIGTERM shutdown. Replay duplicate batches to prove exactly-once effects.',
      skills: ['transactional outbox & SKIP LOCKED', 'idempotency keys', 'pcntl_signal graceful workers'],
      milestones: [
        'Accept batched uploads atomically with unique idempotency keys preventing duplicates',
        'Run multiple concurrent CLI workers claiming jobs safely with backoff and dead-lettering',
        'Test worker SIGTERM interruption and duplicate webhook replay without double-processing',
      ],
    },
    {
      id: 'opcache-benchmarked-publishing-engine',
      title: 'Worker-mode & OPcache-tuned versioned publishing engine',
      level: 'expert',
      pitch:
        'Build a versioned content publishing API tested under both PHP-FPM (with OPcache tuning and query-count N+1 elimination) and worker mode (FrankenPHP or long-running loops). Audit cross-request state isolation, copy-on-write memory, and p99 load-test latency.',
      skills: ['OPcache & PHP-FPM/FrankenPHP', 'N+1 query profiling', 'cross-request state isolation'],
      milestones: [
        'Model immutable content revisions, scheduled publication, and cache invalidation',
        'Eliminate all N+1 queries and assert strict per-endpoint SQL query budgets in tests',
        'Benchmark p50/p99 latency and RSS across FPM + OPcache vs persistent worker mode',
      ],
      stretch: 'Accelerate full-text ranking or diffing via a preloaded PHP FFI Rust/C shared library.',
    },
  ],
  books: [
    {
      title: 'PHP Objects, Patterns, and Practice (6th Edition)',
      author: 'Matt Zandstra',
      kind: 'book',
      note: 'Thorough guide to modern PHP 8 object-oriented design, patterns, Composer, and testing discipline.',
    },
    {
      title: 'Modern PHP',
      author: 'Josh Lockhart',
      kind: 'book',
      note: 'Concise, practical book that established modern PHP standards, PSRs, security hygiene, and deployment.',
    },
    {
      title: 'Front Line PHP',
      author: 'Brent Roose',
      kind: 'book',
      note: 'Focused handbook on PHP 8 features—enums, attributes, strict typing, static analysis, and clean architecture.',
    },
  ],
  resources: [
    {
      title: 'PHP Official Manual',
      url: 'https://www.php.net/manual/en/',
      kind: 'docs',
      free: true,
      note: 'Authoritative reference for PHP 8 syntax, standard library functions, PDO, OPcache, Fibers, and FFI.',
    },
    {
      title: 'PHP: The Right Way',
      url: 'https://phptherightway.com/',
      kind: 'docs',
      free: true,
      note: 'Community-maintained modern best-practices guide covering Composer, security, testing, and deployment.',
    },
    {
      title: 'PHPStan Documentation',
      url: 'https://phpstan.org/user-guide/getting-started',
      kind: 'tool',
      free: true,
      note: 'Static analysis guide covering rule levels, generics, array shapes, and CI integration.',
    },
    {
      title: 'Packagist & Composer Docs',
      url: 'https://getcomposer.org/doc/',
      kind: 'docs',
      free: true,
      note: 'Official guide to PSR-4 autoloading, lockfiles, scripts, and package publishing.',
    },
    {
      title: 'Exercism PHP Track',
      url: 'https://exercism.org/tracks/php',
      kind: 'practice',
      free: true,
      note: 'Hands-on PHP 8 exercises with PHPUnit test suites and idiomatic mentoring.',
    },
  ],
}
