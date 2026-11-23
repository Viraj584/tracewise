import type { Language } from '../schema'

export const language: Language = {
  id: 'perl',
  name: 'Perl',
  family: 'scripting',
  year: 1987,
  creators: 'Larry Wall',
  paradigms: ['imperative', 'functional', 'object-oriented', 'text-processing'],
  typing: 'dynamic, context-sensitive (scalars, arrays, hashes)',
  usedFor: ['text processing', 'Unix automation', 'bioinformatics', 'legacy web and DevOps tooling'],
  tagline: 'Turn messy text streams, binary records, and Unix glue tasks into concise, battle-tested scripts.',
  hello: {
    lang: 'perl',
    code: "use v5.36;\nsay 'Hello from Perl';",
  },
  visual: 'shell-pipes',
  related: ['bash', 'python', 'ruby', 'php'],
  stages: [
    {
      level: 'foundation',
      title: 'Strict scripts and sigils',
      goal: 'Write safe, modern Perl scripts that read files, transform text, and respect scalar and list context.',
      lessons: [
        {
          id: 'modern-pragmas-strict-warnings',
          title: 'Enable modern defaults with use v5.36',
          summary:
            'Legacy Perl allowed undeclared global variables and silent stringification of typos, which turned small scripts into debugging traps. Starting every file with use v5.36 (or use strict; use warnings;) enables lexical declarations, subroutine signatures, and say while catching mistyped identifiers at compile time. Skipping strictness is the most common beginner mistake because code appears to work until an empty variable silently corrupts output.',
          topics: ['use v5.36', 'use strict and use warnings', 'my lexical variables', 'say vs print', 'perl -c syntax check'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\n\nmy $host = 'edge-01';\nmy $retries = 3;\nsay \"Checking $host ($retries attempts)\";",
            caption: 'use v5.36 automatically enables strict, warnings, say, and signatures.',
          },
          practice:
            'Create a script with use v5.36, intentionally misspell a variable name inside an interpolation, run perl -c on it, and observe the compile-time diagnostic.',
        },
        {
          id: 'scalars-operators-quoting',
          title: 'Scalars, quoting, and typed operators',
          summary:
            'Perl scalars ($value) hold strings, integers, floats, or references, so the operator—not the variable—decides whether comparison is numeric or textual. Using ==, <, and <=> compares numerically while eq, lt, and cmp compare lexicographically, and . concatenates strings. A classic pitfall is writing if ($name == "root"), which converts both non-numeric strings to 0 and evaluates as true.',
          topics: ['scalar sigil $', 'numeric vs string operators (== vs eq)', 'single vs double quotes', 'q{} and qq{} delimiters', 'defined and // defined-or'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\n\nmy $role = $ENV{APP_ROLE} // 'guest';\nif ($role eq 'admin') {\n    say 'Elevated access';\n} else {\n    say 'Standard role: ' . $role;\n}",
            caption: 'Use eq for text comparison and // so "0" or "" is not treated as missing.',
          },
          practice:
            'Write a script that reads two CLI arguments from @ARGV, prints both their numeric comparison (<=>) and string comparison (cmp), and defaults missing arguments with //.',
        },
        {
          id: 'arrays-hashes-and-slices',
          title: 'Arrays, hashes, and slices',
          summary:
            'In Perl, sigils signal how many values you are indexing rather than only the container type: @items is an array and %counts is a hash, yet accessing one element uses $ ($items[0] and $counts{err}). Slices use @ to extract multiple elements at once, such as @counts{@keys}, which pairs neatly with hash assignment. Be careful with each(%hash): leaving an each loop early leaves the hash internal iterator mid-way unless reset with keys(%hash).',
          topics: ['@array and %hash', 'element access with $', 'array and hash slices', 'push, pop, shift, unshift', 'exists vs defined on hash keys'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\n\nmy %status = (api => 200, auth => 503, db => 200);\nmy @core = qw(api db);\nmy @codes = @status{@core};\nsay join(', ', @codes);\nsay 'auth tracked' if exists $status{auth};",
            caption: 'Hash slices retrieve multiple values in a single expression.',
          },
          practice:
            'Build a word-frequency counter using a %freq hash, distinguish a missing key from a key with value 0 using exists vs defined, and print the top five words.',
        },
        {
          id: 'scalar-and-list-context',
          title: 'Master scalar versus list context',
          summary:
            'Every Perl expression evaluates in scalar, list, or void context depending on what surrounds it, and built-ins change return value accordingly. Assigning my $n = @lines yields the element count, whereas my ($first) = @lines captures the first element in list context. Misunderstanding context causes subtle bugs—for example, localtime returns a readable string in scalar context but a nine-element list in list context.',
          topics: ['scalar vs list vs void context', 'scalar() forcing function', 'list assignment my ($a, $b)', 'wantarray in subroutines', 'localtime and reverse under context'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\n\nmy @ports = (22, 80, 443);\nmy $count = @ports;          # scalar context -> 3\nmy ($first) = @ports;        # list context   -> 22\nmy $rev = scalar reverse 'perl';\nsay \"$count ports, first=$first, rev=$rev\";",
            caption: 'Parentheses on the left-hand side switch an assignment into list context.',
          },
          practice:
            'Test reverse, localtime, and @array inside both scalar assignment and list assignment, then print the exact difference when passed directly to say.',
        },
        {
          id: 'control-flow-and-topic-variable',
          title: 'Control flow, loop labels, and $_',
          summary:
            'Perl provides expressive loops (for, while, until) and statement modifiers like next if /^#/, alongside the implicit topic variable $_ used by many built-ins. A crucial detail of for (@list) is that the loop variable aliases each element directly, so mutating $_ or $item edits the array in place. Forgetting this aliasing causes accidental mutation of caller data when iterating over shared lists.',
          topics: ['for/foreach aliasing', 'while vs for on iterators', 'next, last, redo with labels', 'statement modifiers (if, unless)', 'default topic $_'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\n\nmy @names = ('  ada ', ' grace', 'linus  ');\nfor my $n (@names) {\n    $n =~ s/^\\s+|\\s+$//g; # mutates @names in place\n}\nsay join('|', @names);",
            caption: 'Loop variables in for act as live aliases to the underlying array slots.',
          },
          practice:
            'Write a labeled nested loop that searches a 2D matrix of rows for a target token, skips comment rows with next, and breaks out of both loops using last OUTER.',
        },
        {
          id: 'safe-file-io-and-oneliners',
          title: 'Three-argument open and Unix one-liners',
          summary:
            'Always open files with the three-argument form and a lexical filehandle—open my $fh, "<:encoding(UTF-8)", $path or die $!—instead of the legacy two-argument form, which can execute arbitrary shell pipelines if a filename starts with |. For quick stream transformations, Perl one-liners with -n (loop lines), -p (loop and print), and -a (autosplit into @F) replace chains of sed and awk. Always check close($fh) when writing so disk-full errors are not ignored.',
          topics: ['three-argument open', 'lexical filehandles and $!', 'diamond operator <>', 'one-liner flags -n -p -a -F -e', 'autodie pragma'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\nuse autodie;\n\nopen my $fh, '<:encoding(UTF-8)', 'access.log';\nmy $errors = 0;\nwhile (my $line = <$fh>) {\n    $errors++ if $line =~ /\\s5\\d\\d\\s/;\n}\nclose $fh;\nsay \"5xx responses: $errors\";",
            caption: 'use autodie turns failed open/close calls into exceptions with OS diagnostics.',
          },
          practice:
            'Write both a standalone script using three-argument open and an equivalent perl -lane one-liner that sums the fourth whitespace-separated column of a log file.',
        },
      ],
      checkpoint:
        'Build a CLI script using use v5.36 and three-argument open that parses a sample Nginx or Apache log file, counts HTTP status classes and top 10 URLs, skips malformed lines cleanly, and validates its syntax with perl -c.',
    },
    {
      level: 'core',
      title: 'References, regexes, and CPAN',
      goal: 'Construct nested data structures with references, write maintainable regex pipelines, and test modular Perl code with CPAN tools.',
      lessons: [
        {
          id: 'references-and-nested-structures',
          title: 'References, dereferencing, and autovivification',
          summary:
            'Because Perl arrays and hashes flatten into lists, nested data structures are built by storing scalar references to anonymous arrays [...] and hashes {...}. Modern Perl supports postfix dereferencing ($ref->@*, $ref->%*), which reads left-to-right without nested braces. Watch out for autovivification: testing if ($cfg->{db}{port}) silently creates an empty $cfg->{db} hashref if db was absent unless you guard each level or use no autovivification.',
          topics: ['\\ reference operator', 'anonymous [...] and {...}', 'arrow -> and postfix ->@* deref', 'Data::Dumper inspection', 'autovivification trap'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\n\nmy $service = {\n    name  => 'ingest',\n    ports => [8080, 8443],\n};\npush $service->{ports}->@*, 9090;\nsay join(', ', $service->{ports}->@*);",
            caption: 'Postfix dereferencing ($ref->@*) eliminates nested @{ ... } noise.',
          },
          practice:
            'Build an inverted index mapping words to arrayrefs of line numbers, dump the structure with Data::Dumper, and demonstrate how a deep exists check avoids autovivification.',
        },
        {
          id: 'subroutines-signatures-closures',
          title: 'Subroutine signatures, @_ aliasing, and closures',
          summary:
            'Historically Perl subroutines unpacked arguments from @_, whose elements alias the caller arguments directly so modifying $_[0] mutates the caller variable. Since v5.36, native subroutine signatures—sub clamp ($val, $min, $max = 100)—validate arity at runtime and bind lexical copies cleanly. Lexical closures capture outer my variables, making factory functions and stateful iterators lightweight without defining a class.',
          topics: ['subroutine signatures (v5.36)', 'default and slurpy parameters', 'legacy @_ aliasing', 'lexical closures', 'state persistent variables'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\n\nsub make_counter ($start = 0) {\n    my $n = $start;\n    return sub ($step = 1) { $n += $step };\n}\nmy $next = make_counter(10);\nsay $next->(), ', ', $next->(5);",
            caption: 'Closures with signatures provide clean stateful iterators without global variables.',
          },
          practice:
            'Write a memoize($coderef) higher-order subroutine that caches single-argument results in a lexical hash and verify that recursive Fibonacci runs instantaneously.',
        },
        {
          id: 'regex-matching-substitutions',
          title: 'Regex pipelines, /xms, and named captures',
          summary:
            'Regular expressions are built directly into Perl syntax via m//, s///, and tr///, making structured text extraction fast and readable when paired with the /x (free spacing and comments) modifier. Use named captures (?<key>...) accessed through %+ instead of fragile numbered variables ($1, $2), and pass /r to s/// when you want a transformed copy without mutating the source string. Remember that \\d matches non-ASCII Unicode digits unless you add the /a modifier.',
          topics: ['m//, s///, tr/// operators', '/x /m /s /i /g /a modifiers', '/r non-destructive substitution', 'named captures (?<name>...) and %+', 'global matching in while (.../g)'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\n\nmy $line = '2026-11-24 level=ERROR msg=\"disk full\"';\nif ($line =~ /(?<date>\\d{4}-\\d{2}-\\d{2})\\s+level=(?<lvl>\\w+)/a) {\n    say \"$+{date} -> $+{lvl}\";\n}\nmy $clean = $line =~ s/\"([^\"]+)\"/'$1'/gr;",
            caption: 'Named captures (%+) and /r keep regex transformations readable and non-destructive.',
          },
          practice:
            'Parse a stream of key=value log lines containing quoted values with spaces using a commented /x regex with named captures, returning a hashref per line.',
        },
        {
          id: 'functional-list-processing',
          title: 'Transforming data with map, grep, sort, and List::Util',
          summary:
            'Perl supports declarative data pipelines with grep (filter), map (transform), and sort, augmented by core List::Util functions like reduce, sum0, any, all, and uniq. Two classic mistakes trip newcomers: sort compares lexicographically by default so (10, 2) sorts before 2 unless you supply { $a <=> $b }, and modifying $_ inside map or grep mutates the original input array because $_ aliases each element.',
          topics: ['map and grep blocks', 'sort with $a and $b', 'Schwartzian transform', 'List::Util (sum0, reduce, any, uniq)', 'avoiding in-place $_ mutation'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\nuse List::Util qw(sum0 uniq);\n\nmy @raw = (12, 4, 12, 9, 25);\nmy @sorted = sort { $a <=> $b } uniq @raw;\nmy @big = grep { $_ >= 10 } @sorted;\nsay 'Big: ', join(',', @big), ' sum=', sum0(@big);",
            caption: 'Combine List::Util with numeric sort blocks for clear data pipelines.',
          },
          practice:
            'Implement a Schwartzian transform (map -> sort -> map) that sorts file paths by their file size (-s) while calling stat only once per path.',
        },
        {
          id: 'packages-modules-and-cpan',
          title: 'Packages, modules, and the CPAN ecosystem',
          summary:
            'Code reuse in Perl is organized around packages (.pm files ending in a true value 1;) resolved through @INC and loaded at compile time with use or runtime with require. Modern dependency management pairs cpanm (App::cpanminus) with a cpanfile and Carton or local::lib so projects stay isolated from the system Perl. Always search MetaCPAN before re-implementing CSV, JSON, HTTP, or date math, since battle-tested XS-backed modules already exist.',
          topics: ['package and .pm layout', 'use vs require and @INC', 'Exporter (@EXPORT_OK)', 'cpanm, cpanfile, and Carton', 'MetaCPAN and perldoc'],
          snippet: {
            lang: 'perl',
            code: "package Stats::Basic;\nuse v5.36;\nuse Exporter 'import';\nour @EXPORT_OK = qw(mean);\n\nsub mean (@nums) {\n    return 0 unless @nums;\n    my $sum = 0; $sum += $_ for @nums;\n    return $sum / @nums;\n}\n1;",
            caption: 'Export functions via @EXPORT_OK so callers opt into imported symbols explicitly.',
          },
          practice:
            'Extract a reusable parsing module under lib/MyApp/Parser.pm with @EXPORT_OK, list its dependencies in a cpanfile, and load it from a script via perl -Ilib.',
        },
        {
          id: 'errors-and-tap-testing',
          title: 'Structured error handling and Test2::V0',
          summary:
            'Perl signals failures with die, which can throw either strings or structured exception objects, caught via feature "try" (stable in Perl 5.40, experimental in 5.36) or Try::Tiny. Avoid bare eval { ... }; if ($@) without guarding $@ because a DESTROY method running during stack unwinding can silently clear $@ before you inspect it. Automated verification uses the Test Anything Protocol (TAP) via Test2::V0 and the prove -lr t/ test runner.',
          topics: ['die, warn, and Carp::croak', 'eval/$@ clobbering trap', 'try/catch and Try::Tiny', 'Test2::V0 assertions (is, like, dies)', 'prove -lr t/ runner'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\nuse Test2::V0;\n\nsub divide ($a, $b) {\n    die 'division by zero' if $b == 0;\n    return $a / $b;\n}\nis(divide(10, 2), 5, 'divides cleanly');\nlike(dies { divide(1, 0) }, qr/zero/, 'rejects zero divisor');\ndone_testing;",
            caption: 'Test2::V0 verifies return values, deep structures, and thrown exceptions in TAP format.',
          },
          practice:
            'Write a t/parser.t test suite with Test2::V0 covering valid records, edge-case empty lines, and malformed inputs that trigger dies { ... }, then run it with prove -lvr t/.',
        },
      ],
      checkpoint:
        'Create a multi-module Perl CLI with lib/ and t/ directories that converts CSV logs into filtered JSONL using references, named regex captures, and a passing prove -lr t/ Test2::V0 test suite.',
    },
    {
      level: 'advanced',
      title: 'Objects, Unicode, regex internals, and async I/O',
      goal: 'Design clean object hierarchies, debug regex backtracking and Unicode layers, manage processes safely, and build database or web services.',
      lessons: [
        {
          id: 'object-systems-moo-and-class',
          title: 'Blessed references, Moo roles, and feature class',
          summary:
            'Traditional Perl OO blesses a hash reference into a package so method calls resolve through @ISA, but raw hashes offer no typo protection or field validation. In production codebases, Moo (and Moose) provide declarative attributes, type checks via Type::Tiny, and composable roles (Moo::Role) that avoid brittle multiple inheritance. Perl 5.38+ also introduces native class, field, and method syntax via use feature "class" for encapsulated objects without external dependencies.',
          topics: ['bless and @ISA dispatch', 'Moo attributes (is, isa, required)', 'Moo::Role composition', 'Perl 5.38+ feature class/field', 'Type::Tiny validation'],
          snippet: {
            lang: 'perl',
            code: "use v5.38;\nuse experimental 'class';\n\nclass TokenBucket {\n    field $capacity :param;\n    field $tokens = $capacity;\n    method take ($n = 1) {\n        return 0 if $tokens < $n;\n        $tokens -= $n;\n        return 1;\n    }\n}",
            caption: 'Native class and field syntax encapsulates state without exposing a raw hash.',
          },
          practice:
            'Implement a rate-limiter class twice—once with Moo and a Role, and once with blessed hashrefs or feature "class"—and write tests comparing invalid constructor arguments.',
        },
        {
          id: 'regex-nfa-and-backtracking',
          title: 'Regex engine internals and preventing ReDoS',
          summary:
            'Perl uses a backtracking NFA engine that supports powerful constructs like lookarounds, backreferences, recursive patterns (?R), and embedded code, but nested ambiguous quantifiers such as (a+)+$ can cause exponential catastrophic backtracking (ReDoS). Atomic groups (?>...) and possessive quantifiers (*+, ++) commit matches immediately so the engine never retries dead paths. Use perl -Mre=debug to trace exact backtrack steps whenever a pattern slows down.',
          topics: ['backtracking NFA mechanics', 'atomic groups (?>...)', 'possessive quantifiers ++ and *+', 'lookahead/lookbehind assertions', 'use re "debug" profiling'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\n\nmy $balanced = qr/\n    \\( (?: (?> [^()]+ ) | (?0) )* \\)\n/x;\nfor my $s ('(a(b)c)', '(a(b)') {\n    say \"$s -> \", ($s =~ /^$balanced$/ ? 'valid' : 'invalid');\n}",
            caption: 'Atomic groups and (?0) recursion match nested parentheses without backtracking explosions.',
          },
          practice:
            'Benchmark a naive nested quantifier regex against an atomic/possessive rewrite on a 30-character failing input, inspecting the step trace with use re "debug".',
        },
        {
          id: 'unicode-and-perlio-layers',
          title: 'Unicode semantics, Encode, and PerlIO layers',
          summary:
            'Perl strings represent either raw bytes or decoded Unicode characters, and mixing the two produces classic double-encoded mojibake. Decode every external boundary on input (via :encoding(UTF-8) PerlIO layers or Encode::decode) and encode only on output; keep in mind that use utf8 tells Perl only that your source file itself is UTF-8, not that STDIN or files are decoded. Use \\X to match user-perceived grapheme clusters instead of splitting multi-codepoint emoji or accented characters.',
          topics: ['decoded characters vs raw bytes', 'Encode::decode and encode', 'PerlIO :raw and :encoding(UTF-8)', 'use utf8 source-only scope', '\\X grapheme clusters and Unicode::Normalize'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\nuse utf8;\nuse open ':std', ':encoding(UTF-8)';\n\nmy $word = \"cafe\\x{0301}\";\nmy @graphemes = ($word =~ /\\X/g);\nsay \"codepoints=\", length($word), ' graphemes=', scalar(@graphemes);",
            caption: 'length() counts code points; \\X splits text into user-visible grapheme clusters.',
          },
          practice:
            'Write a script that normalizes NFD and NFC UTF-8 filenames with Unicode::Normalize::NFC, counts graphemes vs UTF-8 bytes, and verifies round-trip integrity without mojibake.',
        },
        {
          id: 'symbol-tables-globs-weakrefs',
          title: 'Symbol tables, typeglobs, and reference cycles',
          summary:
            'Every Perl package stores its package globals in a hash called a stash (%MyPkg::) whose values are typeglobs (*name) holding slots for scalar, array, hash, and code references. Understanding stashes explains how Exporter installs functions into caller namespaces and how AUTOLOAD intercepts missing method calls. Because Perl manages memory via deterministic reference counting, cyclic graphs (such as parent-child tree nodes) leak forever unless you break one direction with Scalar::Util::weaken.',
          topics: ['package stashes (%Pkg::)', 'typeglobs (*foo)', 'AUTOLOAD and DESTROY', 'reference counting GC', 'Scalar::Util::weaken'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\nuse Scalar::Util qw(weaken);\n\nmy $parent = { name => 'root', children => [] };\nmy $child  = { name => 'leaf', parent => $parent };\nweaken($child->{parent});\npush $parent->{children}->@*, $child;",
            caption: 'weaken() breaks cyclic references so Perl frees the tree as soon as $parent leaves scope.',
          },
          practice:
            'Build a doubly-linked tree with a DESTROY log line, verify that nodes fail to free when a cycle exists, then add weaken() and confirm every node destroys deterministically.',
        },
        {
          id: 'ipc-signals-and-event-loops',
          title: 'Safe subprocesses, signals, and non-blocking I/O',
          summary:
            'Spawning external tools with single-string system("grep $pat $file") passes the command through /bin/sh and creates shell-injection vulnerabilities; always pass a list form (system { $bin } $bin, @args) or use IPC::Run / list-form open my $p, "-|". For concurrent network services, event loops such as Mojo::IOLoop and IO::Async multiplex thousands of sockets on a single process without the heavy memory overhead of Perl ithreads. Keep %SIG handlers minimal because Perl defers signal delivery to safe op boundaries.',
          topics: ['list-form system and exec', 'list-form pipe open "-|"', 'IPC::Open3 and IPC::Run', 'safe %SIG handling and waitpid', 'Mojo::IOLoop and IO::Async'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\n\nopen my $pipe, '-|', 'git', 'log', '-n', '5', '--oneline'\n    or die \"spawn failed: $!\";\nwhile (my $commit = <$pipe>) {\n    chomp $commit;\n    say \"commit: $commit\";\n}\nclose $pipe or warn \"git exited with \\$?=$?\";",
            caption: 'List-form piped open bypasses the shell completely, eliminating quoting bugs.',
          },
          practice:
            'Write a bounded worker runner using fork or Mojo::IOLoop that executes up to four external commands concurrently, captures stdout/stderr separately, and reports non-zero exit codes.',
        },
        {
          id: 'dbi-and-mojolicious-services',
          title: 'Databases with DBI and web services with Mojolicious',
          summary:
            'DBI provides a uniform database interface across DBD::SQLite, DBD::Pg, and DBD::mysql; always enable RaiseError => 1 and bind user data with ? placeholders instead of interpolating variables into SQL strings. On the web side, Mojolicious ships a self-contained async framework with routing, WebSockets, DOM/CSS selectors, and a non-blocking Mojo::UserAgent client. Testing endpoints with Test::Mojo lets you exercise routes and JSON payloads without booting an external server.',
          topics: ['DBI connect attributes (RaiseError, AutoCommit)', 'prepared statements and ? placeholders', 'Mojolicious::Lite routing', 'Mojo::UserAgent async requests', 'Test::Mojo endpoint testing'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\nuse DBI;\n\nmy $dbh = DBI->connect('dbi:SQLite:dbname=:memory:', '', '', {\n    RaiseError => 1, PrintError => 0, sqlite_unicode => 1,\n});\n$dbh->do('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT)');\nmy $ins = $dbh->prepare('INSERT INTO kv (k, v) VALUES (?, ?)');\n$ins->execute('mode', 'strict');",
            caption: 'Prepared placeholders and RaiseError prevent SQL injection and silent query failures.',
          },
          practice:
            'Build a Mojolicious::Lite REST API backed by SQLite via DBI with transactional writes and a Test::Mojo test script checking 200, 400, and 404 responses.',
        },
      ],
      checkpoint:
        'Build a non-blocking Mojolicious HTTP service backed by DBI/SQLite that stores UTF-8 records safely, enforces input validation via Moo or Type::Tiny, and passes Test::Mojo integration tests.',
    },
    {
      level: 'expert',
      title: 'Perl 5 VM internals, XS/FFI, and production engineering',
      goal: 'Inspect the Perl optree and SV memory layout, profile hot paths, interface with C via XS or FFI, and ship hardened CPAN distributions.',
      lessons: [
        {
          id: 'sv-internals-and-optree',
          title: 'SV memory layout, Devel::Peek, and B::Concise',
          summary:
            'Under the hood, every Perl scalar is a C struct (SV) that dynamically upgrades between integer (IV), float (NV), string (PV), and reference (RV) slots while caching conversions and tracking REFCNT. Inspecting values with Devel::Peek::Dump reveals hidden UTF8 flags, string buffer preallocation (LEN vs CUR), and reference counts that explain mysterious memory growth. Meanwhile, perl -MO=Concise and -MO=Deparse expose the compiled opcode tree so you can verify constant folding and operator dispatch.',
          topics: ['SV/IV/NV/PV/RV structs', 'Devel::Peek::Dump flags and REFCNT', 'B::Concise opcode inspection', 'B::Deparse canonical source view', 'copy-on-write (COW) string buffers'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\nuse Devel::Peek qw(Dump);\n\nmy $x = '42';\nmy $y = $x + 1;   # upgrades $x to PVIV (caches IV 42)\nDump($x);",
            caption: 'Devel::Peek reveals how numeric use upgrades a PV string scalar into a dual PVIV.',
          },
          practice:
            'Run perl -MO=Concise,-exec on two versions of a tight loop (one using constant expressions, one using method calls) and compare the emitted opcodes.',
        },
        {
          id: 'profiling-nytprof-and-memory',
          title: 'Profiling CPU and memory with Devel::NYTProf',
          summary:
            'Guessing bottlenecks in Perl usually blames the wrong line; Devel::NYTProf records statement-level and subroutine-level inclusive/exclusive timings with microsecond resolution and generates flamegraphs via nytprofhtml. For microbenchmarks, Benchmark::cmpthese avoids startup noise, while Devel::Size and Devel::Cycle uncover oversized hashes and circular reference leaks. On multi-gigabyte files, replacing line-by-line splits with sysread chunks or File::Map eliminates repeated scalar allocations.',
          topics: ['perl -d:NYTProf and nytprofhtml', 'Benchmark::cmpthese', 'Devel::Size and Devel::Cycle', 'preallocating hashes (keys %h = N)', 'sysread and File::Map for huge files'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\nuse Benchmark qw(cmpthese);\n\nmy $text = 'alpha,beta,gamma,delta' x 20;\ncmpthese(-2, {\n    split_op => sub { my @f = split /,/, $text },\n    regex_g  => sub { my @f = $text =~ /[^,]+/g },\n});",
            caption: 'Benchmark::cmpthese compares real throughput before refactoring hot loops.',
          },
          practice:
            'Profile a log-parsing script with perl -d:NYTProf, generate the HTML report with nytprofhtml, optimize the top inclusive hotspot, and document the before/after timings.',
        },
        {
          id: 'xs-and-ffi-platypus',
          title: 'Calling C from Perl with FFI::Platypus and XS',
          summary:
            'When pure Perl loops hit interpreter dispatch limits, you can call native C libraries without writing glue C code using FFI::Platypus, which binds shared libraries at runtime with typed signatures. For tight per-element access to Perl SVs, XS (compiled via xsubpp and ExtUtils::MakeMaker) exposes the Perl C API directly—requiring careful management of the argument stack, mortal SVs (sv_2mortal), and reference counts to prevent segfaults or leaks. Inline::C offers a rapid sandbox before packaging a full XS module.',
          topics: ['FFI::Platypus typed bindings', 'XS syntax and xsubpp', 'Perl C API (SV*, newSViv, sv_2mortal)', 'typemaps and ExtUtils::MakeMaker', 'Inline::C prototyping'],
          snippet: {
            lang: 'perl',
            code: "use v5.36;\nuse FFI::Platypus 2.00;\n\nmy $ffi = FFI::Platypus->new(api => 2, lib => [undef]);\n$ffi->attach(hypot => ['double', 'double'] => 'double');\nsay hypot(3.0, 4.0);",
            caption: 'FFI::Platypus attaches directly to libm/libc symbols without compiling XS glue.',
          },
          practice:
            'Compile a small C shared library implementing CRC32 or FNV-1a hashing, bind it via FFI::Platypus, and benchmark it against a pure-Perl implementation using Benchmark::cmpthese.',
        },
        {
          id: 'static-analysis-ppi-and-keywords',
          title: 'Parsing Perl statically with PPI and custom keywords',
          summary:
            'Because BEGIN blocks can alter symbol tables and prototypes during compilation, Perl grammar is famously undecidable without executing code ("Only perl can parse Perl"). Static tools like Perl::Critic and perltidy therefore rely on PPI, a round-trip document parser that models typical Perl without running it. When you genuinely need new syntax—not runtime hacks—XS::Parse::Keyword extends the real parser cleanly without the fragility of source filters.',
          topics: ['BEGIN compile-time phases', 'PPI static AST parsing', 'Perl::Critic policies and .perlcriticrc', 'XS::Parse::Keyword vs source filters', 'B::Hooks::EndOfScope'],
          practice:
            'Write a custom Perl::Critic or PPI script that scans a directory of .pm files and flags any two-argument open calls or bare eval blocks lacking error checks.',
        },
        {
          id: 'cpan-packaging-and-distribution',
          title: 'Packaging and releasing CPAN distributions',
          summary:
            'Shipping reusable Perl software means structuring a standard distribution with lib/, t/, Changes, LICENSE, and build metadata (META.json) generated by ExtUtils::MakeMaker, Module::Build::Tiny, or authoring helpers like Minilla and Dist::Zilla. Document every public method in POD and verify formatting with podchecker and Test::Pod. Testing across multiple Perl versions with plenv or perlbrew catches syntax or deprecation regressions before CPAN Testers reports them.',
          topics: ['ExtUtils::MakeMaker and Makefile.PL', 'Minilla and Dist::Zilla workflows', 'META.json and cpanfile', 'POD documentation and podchecker', 'CPAN Testers compatibility'],
          practice:
            'Package one of your core modules into a complete CPAN-style tarball with Makefile.PL, POD docs, and t/ tests, then install it cleanly into a fresh local::lib directory with cpanm.',
        },
        {
          id: 'production-hardening-and-deployment',
          title: 'Hardening, taint mode, and PSGI/Plack deployment',
          summary:
            'Production Perl services face distinct security risks: untrusted input reaching system() or open(), deserializing untrusted binary blobs with Storable::thaw, or regex denial-of-service. Running sensitive CLI tools under perl -T (taint mode) forces explicit regex untainting before external side effects, and replacing Storable with JSON::MaybeXS or Sereal removes arbitrary object-blessing exploits. Web services deploy cleanly behind PSGI/Plack servers such as Starman or Mojolicious Hypnotoad with zero-downtime hot reloads.',
          topics: ['perl -T taint mode and untainting', 'Storable deserialization risks', 'PSGI/Plack interface and Starman', 'Hypnotoad zero-downtime reload', 'plenv/perlbrew pinned runtimes'],
          snippet: {
            lang: 'perl',
            code: "#!/usr/bin/env perl -T\nuse v5.36;\n$ENV{PATH} = '/usr/bin:/bin';\nmy ($safe_id) = ($ARGV[0] // '') =~ /\\A([a-z0-9_-]{1,32})\\z/\n    or die 'Invalid identifier';\nsay \"Accepted: $safe_id\";",
            caption: 'Taint mode (-T) refuses external operations until data is validated via a capture group.',
          },
          practice:
            'Audit an existing Perl script under perl -T and perlcritic --gentle, sanitize $ENV{PATH} and CLI inputs via anchored regex captures, and package a PSGI app for Starman.',
        },
      ],
      checkpoint:
        'Ship a profiled, CPAN-structured distribution containing a C-accelerated FFI::Platypus or XS component, full POD docs, Perl::Critic clean checks, and a Devel::NYTProf benchmark comparing pure Perl vs native execution.',
    },
  ],
  projects: [
    {
      id: 'nginx-log-triage-cli',
      title: 'Structured web log triage CLI',
      level: 'foundation',
      pitch:
        'Parse combined Nginx or Apache access logs to summarize HTTP status classes, slowest endpoints, and suspicious 404 bursts. Practice three-argument open, named regex captures, and clean CLI flags without external dependencies.',
      skills: ['three-argument open', 'named regex captures', 'hashes and sorting'],
      milestones: [
        'Stream arbitrarily large log files line-by-line with <$fh> and /x regexes',
        'Aggregate counts by status class, client IP, and route path',
        'Support --since time filtering and human-readable vs TSV output',
      ],
      stretch: 'Add gzipped .log.gz streaming via IO::Uncompress::Gunzip.',
    },
    {
      id: 'dotenv-ini-migrator',
      title: 'Config diff and migration tool',
      level: 'foundation',
      pitch:
        'Compare two .env or INI configuration files across staging and production, highlighting missing keys, changed defaults, and shadowed sections. Catch quoting and whitespace edge cases safely while preserving comments on writeback.',
      skills: ['quoting and scalars', 'slices and exists', 'file I/O'],
      milestones: [
        'Parse sections, quoted values, and inline comments accurately',
        'Emit a structured diff categorizing added, removed, and modified keys',
        'Generate an updated template file without clobbering existing secrets',
      ],
    },
    {
      id: 'jsonl-csv-stream-etl',
      title: 'CSV and JSONL stream transformer',
      level: 'core',
      pitch:
        'Build a streaming Unix filter that converts between CSV and JSON Lines while applying user-specified field renames, regex redactions, and type coercions. Leverage Text::CSV_XS and JSON::MaybeXS to handle embedded commas, quotes, and UTF-8 cleanly.',
      skills: ['Text::CSV_XS', 'JSON::MaybeXS', 'references and closures'],
      milestones: [
        'Stream records without loading entire files into memory',
        'Support composable filter and redaction rules from a config file',
        'Verify malformed rows and Unicode edge cases with a Test2::V0 suite',
      ],
      stretch: 'Emit a dead-letter file containing rejected rows with line numbers and reasons.',
    },
    {
      id: 'filesystem-dedup-scanner',
      title: 'Content-addressed file deduplicator',
      level: 'core',
      pitch:
        'Walk directory trees to locate duplicate files by grouping first on file size, then partial header hashes, and finally full Digest::SHA256 digests. Output reclaimable space and provide a safe dry-run mode before optional hardlinking.',
      skills: ['File::Find', 'Digest::SHA', 'Schwartzian transform'],
      milestones: [
        'Skip symlinks and special files while grouping candidates by byte size',
        'Compute 4 KB prefix hashes before hashing full files to avoid wasted I/O',
        'Report duplicate groups sorted by reclaimable bytes with a Test2::V0 fixture tree',
      ],
    },
    {
      id: 'markdown-site-builder',
      title: 'Regex-driven static site generator',
      level: 'core',
      pitch:
        'Convert a directory of Markdown notes with YAML-style frontmatter into a static HTML blog with tag indexes and an RSS feed. Practice modular package design, /xms regex grammars, and proper HTML entity escaping.',
      skills: ['package design', 'regex /xms pipelines', 'Unicode and PerlIO'],
      milestones: [
        'Parse frontmatter metadata and Markdown blocks (headings, fences, lists, links)',
        'Render HTML templates with strict UTF-8 encoding and escaped text nodes',
        'Generate per-tag index pages and validate output with prove -lr t/',
      ],
    },
    {
      id: 'mojolicious-uptime-monitor',
      title: 'Async HTTP health monitor and dashboard',
      level: 'advanced',
      pitch:
        'Monitor dozens of HTTP endpoints concurrently using Mojo::UserAgent promises and Mojo::IOLoop timers without blocking on slow hosts. Persist latency history in SQLite via DBI and expose a live status page and JSON API.',
      skills: ['Mojolicious', 'Mojo::UserAgent async', 'DBI and SQLite'],
      milestones: [
        'Schedule periodic non-blocking health probes with per-host timeouts',
        'Store status codes, TLS/DNS errors, and response times via prepared DBI statements',
        'Expose JSON metrics and a status page tested end-to-end with Test::Mojo',
      ],
      stretch: 'Push live state transitions to the dashboard over Mojolicious WebSockets.',
    },
    {
      id: 'sqlite-issue-tracker-cli',
      title: 'Transactional CLI issue tracker',
      level: 'advanced',
      pitch:
        'Design a Git-friendly local issue tracker backed by SQLite, Moo domain models, and versioned schema migrations. Practice safe transactions, Type::Tiny validation, and UTF-8 terminal rendering.',
      skills: ['Moo and Type::Tiny', 'DBI transactions', 'CLI subcommands'],
      milestones: [
        'Model issues, labels, and state transitions with Moo and roles',
        'Implement idempotent SQL schema migrations inside DBI transactions',
        'Add full-text filtering, export to JSON, and integration tests using temp databases',
      ],
    },
    {
      id: 'recursive-regex-json-parser',
      title: 'Recursive-grammar JSON and S-expression parser',
      level: 'advanced',
      pitch:
        'Write a strict RFC 8259 JSON parser using Perl recursive regex constructs and atomic groups, returning native Perl references with line/column diagnostics on failure. Audit the grammar with use re "debug" to prove linear-time behavior on adversarial inputs.',
      skills: ['recursive regexes (?R)', 'atomic groups and ReDoS defense', 'Unicode escape decoding'],
      milestones: [
        'Validate and parse strings, surrogates, numbers, arrays, and nested objects',
        'Eliminate catastrophic backtracking using possessive quantifiers and (?>...)',
        'Run the JSONTestSuite conformance fixtures and compare speed against JSON::PP',
      ],
    },
    {
      id: 'ffi-bloom-filter-module',
      title: 'C-accelerated Bloom filter via FFI::Platypus and XS',
      level: 'expert',
      pitch:
        'Implement a bit-packed Bloom filter with MurmurHash3 in pure Perl, then accelerate the hot hashing and bitset operations via FFI::Platypus and an optional XS backend. Quantify speedups and memory footprints using Devel::NYTProf, Benchmark::cmpthese, and Devel::Size.',
      skills: ['FFI::Platypus', 'XS and Perl C API', 'Devel::NYTProf and Benchmark'],
      milestones: [
        'Build a pure-Perl reference implementation with false-positive rate tests',
        'Expose the C shared library through FFI::Platypus and verify identical bitsets',
        'Profile insertion and lookup throughput at 1M keys and document NYTProf flamegraphs',
      ],
      stretch: 'Add a second XS backend and benchmark call-overhead differences against FFI::Platypus.',
    },
    {
      id: 'cpan-ready-logfmt-dist',
      title: 'Publishable CPAN logfmt parser distribution',
      level: 'expert',
      pitch:
        'Author a production-grade CPAN distribution for streaming logfmt parsing and formatting with ExtUtils::MakeMaker, strict taint-mode safety, POD documentation, and zero reference leaks. Validate quality with Perl::Critic, Devel::Cycle, and multi-version Perl testing.',
      skills: ['CPAN packaging', 'Perl::Critic and taint mode', 'Devel::Cycle and POD'],
      milestones: [
        'Create Makefile.PL, META.json, Changes, POD docs, and a comprehensive t/ suite',
        'Pass perlcritic --severity 3, perl -T taint checks, and Devel::Cycle leak tests',
        'Verify clean installation into an isolated local::lib via cpanm on two Perl versions',
      ],
    },
  ],
  books: [
    {
      title: 'Learning Perl',
      author: 'Randal L. Schwartz, brian d foy, and Tom Phoenix',
      kind: 'book',
      note: 'The classic introduction to scalars, context, regexes, and idiomatic Perl foundations.',
    },
    {
      title: 'Intermediate Perl',
      author: 'Randal L. Schwartz, brian d foy, and Tom Phoenix',
      kind: 'book',
      note: 'Covers references, closures, objects, packages, testing, and CPAN distribution craft.',
    },
    {
      title: 'Modern Perl',
      author: 'chromatic',
      kind: 'book',
      free: true,
      note: 'Focuses on modern idioms, Moose/Moo, context, and avoiding legacy Perl pitfalls.',
    },
    {
      title: 'Higher-Order Perl',
      author: 'Mark Jason Dominus',
      kind: 'book',
      free: true,
      note: 'Deep exploration of closures, iterators, memoization, lazy streams, and parser combinators in Perl.',
    },
  ],
  resources: [
    {
      title: 'Perldoc (Official Perl documentation)',
      kind: 'docs',
      url: 'https://perldoc.perl.org/',
      free: true,
      note: 'Authoritative manual pages covering syntax, built-ins, perlre, perlref, perlguts, and perlxs.',
    },
    {
      title: 'MetaCPAN',
      kind: 'tool',
      url: 'https://metacpan.org/',
      free: true,
      note: 'Searchable archive of CPAN modules, source code, dependency graphs, and test matrices.',
    },
    {
      title: 'Mojolicious documentation',
      kind: 'docs',
      url: 'https://docs.mojolicious.org/',
      free: true,
      note: 'Guides and API reference for modern async web services, Mojo::UserAgent, and Test::Mojo.',
    },
    {
      title: 'Exercism Perl track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/perl',
      free: true,
      note: 'Hands-on exercises with automated test suites and mentor feedback.',
    },
  ],
}
