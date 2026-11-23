import type { Language } from '../schema'

export const language: Language = {
  id: 'bash',
  name: 'Bash',
  family: 'shell',
  year: 1989,
  creators: 'Brian Fox and the GNU Project',
  paradigms: ['command-oriented', 'procedural', 'pipeline'],
  typing: 'strings by default, indexed/associative arrays, arithmetic contexts',
  usedFor: ['Unix and Linux automation', 'CI/CD and build orchestration', 'container entrypoints and ops tooling', 'text and log pipeline gluing'],
  tagline: 'Compose Unix tools reliably while preserving arbitrary filenames, exit statuses, and process lifecycles.',
  hello: {
    lang: 'bash',
    code: '#!/usr/bin/env bash\nprintf \'%s\\n\' "Hello from Bash"',
  },
  visual: 'shell-pipes',
  related: ['python', 'go', 'c', 'perl', 'powershell'],
  stages: [
    {
      level: 'foundation',
      title: 'Quoting, expansions, exit statuses, streams, and safe loops',
      goal: 'Write ShellCheck-clean Bash scripts that preserve arbitrary whitespace, handle exit codes accurately, and redirect streams cleanly.',
      lessons: [
        {
          id: 'shebang-printf-and-quoting',
          title: 'Shebangs, printf over echo, and the quoting discipline',
          summary:
            'Start executable scripts with #!/usr/bin/env bash so they locate Bash cleanly across Linux and macOS. Prefer printf \'%s\\n\' "$var" over echo—echo behaves inconsistently across shells when given flags like -n or -e or strings containing backslashes. Master Bash\'s two quote types immediately: single quotes (\'...\') keep every character strictly literal, while double quotes ("$var") allow variable and command expansion while suppressing word splitting and filename globbing—always double-quote expansions by default.',
          topics: ['#!/usr/bin/env bash shebang', 'why printf \'%s\\n\' beats echo', 'single quotes (literal) vs double quotes', 'suppressing word splitting and globbing', 'checking syntax with bash -n'],
          snippet: {
            lang: 'bash',
            code: '#!/usr/bin/env bash\nlabel=\'-n field notes * 2\'\nprintf \'<%s>\\n\' "$label"\n# Prints: <-n field notes * 2> (echo would interpret -n and unquoted * would glob!)',
            caption: 'Constant printf formats plus double-quoted expansions handle dashes, spaces, and globs safely.',
          },
          practice:
            'Write a small script that prints every positional argument wrapped in <...> using printf, then pass arguments containing spaces, -e, *, and empty strings "" to verify boundaries.',
        },
        {
          id: 'word-splitting-globbing-and-arguments',
          title: 'Expansion order, word splitting, nullglob, and -- guards',
          summary:
            'Before executing a command, Bash performs expansions in a fixed pipeline (brace -> tilde -> parameter -> command substitution -> arithmetic -> word splitting -> pathname globbing). Leaving $file unquoted causes spaces to break one filename into multiple arguments and * or ? characters inside the variable to expand into matching files! Enable shopt -s nullglob before looping over *.log so an empty directory yields zero iterations instead of a literal "*.log" string, and pass -- before user paths (rm -- "$file") so filenames starting with - are never parsed as flags.',
          topics: ['Bash expansion pipeline order', 'word splitting ($IFS) and accidental globbing', 'shopt -s nullglob and dotglob', 'end-of-options -- guard (rm -- "$f")', 'command substitution $(...) vs obsolete backticks'],
          snippet: {
            lang: 'bash',
            code: 'shopt -s nullglob\nfor log in *.log; do\n  printf \'checking: %s\\n\' "$log"\ndone',
            caption: 'With nullglob enabled, zero matching .log files cleanly executes zero loop iterations.',
          },
          practice:
            'Create test files named "two words.log" and "-weird.log" in a temp directory, then test iterating and inspecting them safely with nullglob, quotes, and --.',
        },
        {
          id: 'exit-status-and-conditional-commands',
          title: 'Exit statuses, [[ ... ]], case, and the && || anti-pattern',
          summary:
            'Every Unix command exits with an 8-bit status code ($?): 0 means success and 1–255 means failure, and if directly tests a command\'s exit status without needing brackets. Use Bash\'s [[ ... ]] keyword instead of legacy [ ... ] because [[ suppresses word splitting on variables and supports pattern matching (==) and regex (=~)—remember to quote the right-hand side ([[ $a == "$b" ]]) when testing literal equality. Never write cmd1 && cmd2 || cmd3 as a shorthand for if/else: if cmd2 fails, cmd3 unexpectedly runs too!',
          topics: ['exit status ($?: 0 success, 1-255 failure)', 'if command; then ... fi directly on exit codes', '[[ ... ]] vs POSIX [ ... ] and quoting RHS', 'case pattern matching for dispatch', 'why cmd1 && cmd2 || cmd3 is NOT if/else'],
          snippet: {
            lang: 'bash',
            code: 'if [[ -f $cfg && $env == "prod" ]]; then\n  printf \'loading production config: %s\\n\' "$cfg"\nelse\n  printf \'using defaults\\n\' >&2\nfi',
            caption: 'Inside [[ ... ]], quoting "$env" is optional on the left but essential on the right for literals.',
          },
          practice:
            'Demonstrate a failing cmd2 triggering cmd3 in cmd1 && cmd2 || cmd3, rewrite it cleanly as an if/else block, and dispatch CLI subcommands using a case statement.',
        },
        {
          id: 'redirections-file-descriptors-and-pipes',
          title: 'File descriptors (0/1/2), redirection order, pipes, and heredocs',
          summary:
            'Every process inherits three standard file descriptors: 0 (stdin), 1 (stdout), and 2 (stderr)—send errors and logs to stderr (>&2) so stdout remains clean machine-readable data for pipelines. Redirections are evaluated strictly left to right: >out.log 2>&1 points stdout to out.log and then points stderr to that same file, whereas 2>&1 >out.log sends stderr to the original terminal! Use quoted heredocs (<<\'EOF\') to embed multi-line templates without accidentally expanding $variables inside them.',
          topics: ['stdin (0), stdout (1), stderr (2) separation', 'left-to-right redirection order (>f 2>&1 vs 2>&1 >f)', 'pipes (|) and tee', 'quoted (<<\'EOF\') vs unquoted heredocs', 'herestrings (<<< "$var")'],
          snippet: {
            lang: 'bash',
            code: 'cat <<\'EOF\' > report.txt\nLiteral $HOME is not expanded here.\nEOF\n\n# Redirect both stdout and stderr into build.log (order matters!):\nmake all >build.log 2>&1',
            caption: 'Quoting the heredoc delimiter (\'EOF\') prevents surprise variable or command expansion.',
          },
          practice:
            'Run a command that writes to both stdout and stderr and compare >out 2>&1 against 2>&1 >out, then generate a config file cleanly using a quoted heredoc.',
        },
        {
          id: 'parameter-expansion-and-arithmetic',
          title: 'Parameter expansion and integer arithmetic contexts',
          summary:
            'Bash parameter expansion slices paths, supplies defaults, and performs string substitutions entirely in-process without spawning slow sed, cut, or basename subprocesses: ${var:-default} provides a fallback, ${var:?msg} aborts if unset/empty, ${path##*/} extracts the basename, and ${file%.tar.gz} strips an extension. Perform integer arithmetic inside (( ... )) or $(( ... ))—watching one sneaky trap: (( count++ )) evaluates to 0 on the first increment and returns exit status 1, which aborts scripts running under set -e unless written (( ++count )) or count=$(( count + 1 ))!',
          topics: ['defaults and assertions (${v:-def}, ${v:?err})', 'prefix/suffix stripping (${p##*/}, ${f%.*})', 'length (${#v}) and substitution (${v//a/b})', 'arithmetic (( ... )) and $(( ... ))', 'the (( i++ )) == 0 exit-status trap under set -e'],
          snippet: {
            lang: 'bash',
            code: 'archive="/var/backups/db-2026.tar.gz"\nname="${archive##*/}"        # db-2026.tar.gz\nstem="${name%.tar.gz}"       # db-2026\nport="${APP_PORT:-8080}"\ncount=0; count=$(( count + 1 ))',
            caption: 'In-process parameter expansion handles path manipulation cleanly without forking basename.',
          },
          practice:
            'Rewrite a script that calls basename, dirname, and sed inside a loop to use pure Bash parameter expansions, and verify the (( x++ )) set -e trap firsthand.',
        },
        {
          id: 'reading-lines-and-for-loops',
          title: 'Safe line reading (IFS= read -r) and never parsing ls',
          summary:
            'Never write for f in $(ls) or for line in $(cat file)—word splitting destroys filenames and lines containing spaces, tabs, or asterisks. Iterate files directly with globs (for f in ./*.txt), and read files line by line using while IFS= read -r line || [[ -n $line ]]; do ... done < input.txt: clearing IFS prevents stripping leading/trailing spaces, -r stops backslashes from being eaten as escapes, and || [[ -n $line ]] ensures a final line missing a trailing newline is still processed.',
          topics: ['why parsing ls and for x in $(cat) break', 'while IFS= read -r line idiom', 'handling final lines without trailing newline', 'safe glob loops (for f in ./*.txt)', 'reading delimited columns with IFS=: read -r a b'],
          snippet: {
            lang: 'bash',
            code: 'while IFS= read -r line || [[ -n $line ]]; do\n  case $line in\n    ERROR*) printf \'alert: %s\\n\' "$line" ;;\n  esac\ndone < app.log',
            caption: 'IFS= read -r preserves spaces and backslashes while || [[ -n $line ]] catches unterminated tails.',
          },
          practice:
            'Write a log-level counter using while IFS= read -r line and case that accurately counts INFO, WARN, and ERROR lines including lines with leading spaces, backslashes, and no final newline.',
        },
      ],
      checkpoint:
        'Build an argument-microscope and log-severity counter script formatted cleanly, passing shellcheck with zero warnings, handling filenames with spaces/dashes and lines with leading spaces and backslashes.',
    },
    {
      level: 'core',
      title: 'Arrays, functions, strict mode, CLI flags, and Unix glue',
      goal: 'Compose multi-function Bash scripts with argument arrays, local scoping, safe temp cleanup, getopts CLI parsing, and NUL-safe Unix pipelines.',
      lessons: [
        {
          id: 'indexed-and-associative-arrays',
          title: 'Indexed arrays, mapfile, and associative maps (declare -A)',
          summary:
            'Whenever you build command flags dynamically, store them in a Bash indexed array—NEVER concatenate flags into a plain string! Expanding "${cmd[@]}" preserves every element\'s exact word boundary even when filenames contain spaces. Use mapfile -t lines < file to load lines safely into an array, and use Bash 4+ associative arrays (declare -A counts=()) for fast key-value lookup tables—quoting keys safely and checking existence with [[ -v counts[$key] ]].',
          topics: ['indexed arrays and "${arr[@]}" boundary preservation', 'why storing CLI flags in strings breaks', 'mapfile -t / readarray line loading', 'declare -A associative arrays and [[ -v map[$k] ]]', 'array slicing and length (${#arr[@]})'],
          snippet: {
            lang: 'bash',
            code: 'declare -a curl_args=(--silent --show-error --fail)\ncurl_args+=(--header "User-Agent: tracewise 1.0")\n\ndeclare -A counts=([info]=0 [error]=0)\ncounts[error]=$(( counts[error] + 1 ))\nprintf \'flags=%d errors=%d\\n\' "${#curl_args[@]}" "${counts[error]}"',
            caption: 'Expanding "${curl_args[@]}" passes "User-Agent: tracewise 1.0" as one intact argument.',
          },
          practice:
            'Build a wrapper script that constructs dynamic rsync or grep options in an indexed array and tallies file extensions in a declare -A associative array.',
        },
        {
          id: 'functions-local-scope-and-arguments',
          title: 'Functions, local variables, "$@" forwarding, and SC2155',
          summary:
            'Variables assigned inside a Bash function are GLOBAL by default and silently clobber caller variables unless declared with local. Forward all function arguments intact via "$@", return small status codes (0–255) via return, and pass string outputs via stdout or caller-supplied variables. Watch one notorious bug flagged by ShellCheck SC2155: writing local res=$(failing_cmd) masks failing_cmd\'s non-zero exit status because the local builtin itself exits 0! Always split declaration and assignment onto two lines.',
          topics: ['function syntax and "$@" argument forwarding', 'local variable scoping discipline', 'SC2155: split local x; x=$(cmd) to keep exit status', 'returning exit codes vs emitting data on stdout', 'shift for positional argument consumption'],
          snippet: {
            lang: 'bash',
            code: 'git_short_rev() {\n  local rev\n  rev=$(git rev-parse --short HEAD) || return 1\n  printf \'%s\\n\' "$rev"\n}',
            caption: 'Declaring local rev on its own line preserves git\'s exit status instead of masking it with local.',
          },
          practice:
            'Demonstrate local x=$(false) hiding exit code 1 under set -e, then fix it by splitting local x and x=$(false) inside a build-phase helper library.',
        },
        {
          id: 'strict-mode-and-set-e-pitfalls',
          title: 'Unofficial strict mode (set -euo pipefail) and errexit pitfalls',
          summary:
            'Starting scripts with set -euo pipefail catches unbound variables (-u), pipeline failures masked by a succeeding final stage (-o pipefail), and unchecked failing commands (-e). However, senior Bash engineers know set -e is NOT a magic safety net: Bash silently disables errexit inside if/while conditions, left sides of &&/||, and ENTIRE function bodies whenever that function is called inside an if or || expression! Check critical commands explicitly (cmd || die "msg") and capture individual pipeline codes with "${PIPESTATUS[@]}" when needed.',
          topics: ['set -e (errexit), -u (nounset), -o pipefail', 'shopt -s inherit_errexit for command substitutions', 'why set -e turns off inside functions called by if/||', 'capturing "${PIPESTATUS[@]}" immediately after pipes', 'explicit error helpers (die() { ...; exit 1; })'],
          snippet: {
            lang: 'bash',
            code: 'set -euo pipefail\n\nfalse | true || true\ncodes=("${PIPESTATUS[@]}")\nprintf \'stage statuses: %s\\n\' "${codes[*]}" # 1 0',
            caption: 'Save PIPESTATUS immediately on the very next command before it gets overwritten.',
          },
          practice:
            'Test calling a failing multi-step function directly versus inside if my_func; then ... under set -e to observe how errexit disables inside conditional contexts.',
        },
        {
          id: 'cli-parsing-getopts-and-usage',
          title: 'Clean CLI option parsing with getopts and long flags',
          summary:
            'Robust automation scripts behave like real Unix citizens: they support -h/--help usage printed cleanly, reject unknown flags with exit code 2 on stderr, and respect -- to separate flags from filenames. Use Bash\'s built-in getopts for concise POSIX short options (-f file -v) or a clean while (( $# )) case loop supporting --flag=value, --flag value, and -- end-of-options cleanly without brittle positional-only $1 $2 assumptions.',
          topics: ['getopts short-option loop and OPTIND/OPTARG', 'long-option while (( $# )) case parser', 'supporting -- end-of-options separator', 'writing usage and diagnostics to >&2', 'standard exit codes (0 ok, 1 error, 2 usage)'],
          snippet: {
            lang: 'bash',
            code: 'verbose=0; out_file=""\nwhile getopts \':vo:h\' opt; do\n  case $opt in\n    v) verbose=1 ;;\n    o) out_file=$OPTARG ;;\n    h) printf \'usage: %s [-v] [-o file] args...\\n\' "$0"; exit 0 ;;\n    *) printf \'invalid option: -%s\\n\' "$OPTARG" >&2; exit 2 ;;\n  esac\ndone\nshift $(( OPTIND - 1 ))',
            caption: 'Leading : in getopts silences default errors so your script formats consistent messages on stderr.',
          },
          practice:
            'Add a full flag parser supporting -v/--verbose, -o/--output FILE, -h/--help, and -- to a script, testing missing option arguments and unknown flags.',
        },
        {
          id: 'mktemp-traps-and-signal-cleanup',
          title: 'Private temp staging with mktemp and EXIT cleanup traps',
          summary:
            'Never hardcode temporary files like /tmp/work.$$—predictable paths invite race conditions and collisions when two script instances run concurrently. Create private 0700 staging directories via tmpdir=$(mktemp -d) and register trap cleanup EXIT immediately AFTER verifying mktemp succeeded so intermediate files vanish automatically on normal exit, errors, or SIGINT/SIGTERM. Always quote "${tmpdir:?}" inside cleanup so an uninitialized variable can never run rm -rf /!',
          topics: ['mktemp and mktemp -d private staging', 'trap cleanup EXIT (covers errors and signals in Bash)', 'preserving original exit code inside trap handlers', 'guarding rm -rf -- "${tmpdir:?}"', 'handling SIGINT and SIGTERM gracefully'],
          snippet: {
            lang: 'bash',
            code: 'tmpdir=$(mktemp -d)\ncleanup() {\n  local rc=$?\n  rm -rf -- "${tmpdir:?}"\n  exit "$rc"\n}\ntrap cleanup EXIT',
            caption: 'Capturing rc=$? first ensures cleanup does not overwrite a failing script\'s exit code.',
          },
          practice:
            'Write a staging script using mktemp -d and trap cleanup EXIT, interrupt it mid-run with Ctrl-C (SIGINT), and verify the temp directory is completely removed.',
        },
        {
          id: 'combining-find-xargs-awk-and-jq',
          title: 'NUL-delimited find pipelines, awk summaries, and jq JSON',
          summary:
            'On Unix, filenames can legally contain spaces, tabs, quotes, and even literal newlines—the ONLY two bytes forbidden in a filename are / and NUL (\\0). Always pair find ... -print0 with xargs -0 or while IFS= read -r -d \'\' path to handle every possible filename safely. Delegate structured work to the right companion tool: use awk for columnar text math and jq for parsing or constructing JSON—never try to parse JSON with grep and sed.',
          topics: ['NUL-delimited streams (find -print0 | xargs -0)', 'while IFS= read -r -d \'\' file NUL loop', 'awk single-pass field aggregation', 'jq -r / --arg safe JSON reading and generation', 'curl --fail-with-body -sS error handling'],
          snippet: {
            lang: 'bash',
            code: 'while IFS= read -r -d \'\' file; do\n  printf \'found: %q\\n\' "$file"\ndone < <(find . -type f -name \'*.log\' -print0)',
            caption: 'Combining -print0, read -d \'\', and process substitution survives spaces and newlines in filenames.',
          },
          practice:
            'Create a filename containing both a space and a literal newline inside a temp dir, then catalog its size and SHA-256 hash safely using find -print0 and read -r -d \'\'.',
        },
      ],
      checkpoint:
        'Build a ShellCheck-clean build-phase wrapper and NUL-safe filename catalog using indexed/associative arrays, getopts, split local assignments, mktemp + EXIT traps, and find -print0.',
    },
    {
      level: 'advanced',
      title: 'Subshells, process substitution, job control, locking, and regex',
      goal: 'Master subshell boundaries, custom file descriptors, bounded wait -n parallelism, flock concurrency locks, and in-process regex/namerefs.',
      lessons: [
        {
          id: 'subshells-pipelines-and-lastpipe',
          title: 'Subshell boundaries, pipeline state loss, and { ...; } groups',
          summary:
            'One of Bash\'s most confusing bugs hits when you pipe into a while loop: printf \'a\\nb\\n\' | while read -r x; do ((++n)); done leaves n equal to 0 afterward because each side of a pipeline runs in a forked subshell whose variable updates vanish when it exits! Fix it by feeding the loop from a file redirection or process substitution (done < <(cmd)) so the loop runs in the current shell, and know when to group commands in the current shell ({ cmd1; cmd2; }) versus intentionally isolating directory/option changes in a subshell (( cd dir && cmd )).',
          topics: ['why pipeline stages run in subshells', 'fixing lost loop state with < <(cmd)', 'shopt -s lastpipe (non-interactive) nuance', 'current-shell groups { ...; } vs subshells ( ... )', 'inspecting $BASH_SUBSHELL depth'],
          snippet: {
            lang: 'bash',
            code: 'count=0\nwhile IFS= read -r line; do\n  count=$(( count + 1 ))\ndone < <(printf \'%s\\n\' alpha beta gamma)\nprintf \'counted %d lines in current shell\\n\' "$count" # 3',
            caption: 'Redirecting from process substitution keeps the while loop in the parent shell so count survives.',
          },
          practice:
            'Reproduce pipeline variable loss with printf ... | while read, inspect $BASH_SUBSHELL inside the loop, and fix it cleanly using < <(...).',
        },
        {
          id: 'process-substitution-and-custom-fds',
          title: 'Process substitution (<(...), >(...)) and custom file descriptors',
          summary:
            'Process substitution wires a command\'s stdout or stdin to a temporary /dev/fd/N path, letting tools that expect filenames operate directly on live streams—like diff -u <(sort a.txt) <(sort b.txt) or tee >(gzip > out.gz) >(sha256sum > out.sha) >/dev/null. Inside a while read loop, external commands like ssh or ffmpeg can silently consume the rest of your input file from stdin; stop stdin hijacking by redirecting the inner command </dev/null or reading the loop from a dedicated dynamic file descriptor (exec {fd}<file and read -u "$fd").',
          topics: ['input <(cmd) and output >(cmd) process substitution', 'multi-sink streaming with tee >(cmd1) >(cmd2)', 'preventing ssh/ffmpeg stdin hijacking (</dev/null)', 'dynamic file descriptors (exec {fd}<file, read -u "$fd")', 'closing custom descriptors cleanly (exec {fd}>&-)'],
          snippet: {
            lang: 'bash',
            code: 'exec {in_fd}<hosts.txt\nwhile IFS= read -r -u "$in_fd" host; do\n  # Commands inside cannot accidentally consume hosts.txt from stdin:\n  printf \'probing %s\\n\' "$host"\ndone\nexec {in_fd}<&-',
            caption: 'Reading from a dedicated FD {in_fd} completely isolates the loop stream from stdin.',
          },
          practice:
            'Compare diff -u on two sorted command streams using <(...), and build a loop reading hosts from a custom {fd} while verifying child commands cannot eat unread lines.',
        },
        {
          id: 'background-jobs-wait-and-concurrency',
          title: 'Background jobs, PID tracking, and bounded wait -n pools',
          summary:
            'Appending & runs a command asynchronously as a child process with its PID in $!. Always record PIDs and call wait "$pid" so you collect each child\'s exact exit status—bare wait exits 0 even if every child failed! In Bash 4.3+ (and 5.1+ with wait -p pid -n), wait -n blocks until ANY running child finishes, letting you implement a clean bounded N-worker parallel batch runner in 15 lines of pure Bash without busy-sleeping or overloading the CPU.',
          topics: ['background execution (&) and $! PID capture', 'wait "$pid" preserving individual exit statuses', 'why bare wait hides child failures', 'Bash 4.3+ wait -n bounded worker pool', 'killing child jobs cleanly on EXIT/INT traps'],
          snippet: {
            lang: 'bash',
            code: 'max_jobs=4; active=0; failed=0\nfor item in "$@"; do\n  process_item "$item" &\n  active=$(( active + 1 ))\n  if (( active >= max_jobs )); then\n    wait -n || failed=1\n    active=$(( active - 1 ))\n  fi\ndone\nwhile (( active > 0 )); do wait -n || failed=1; active=$(( active - 1 )); done',
            caption: 'wait -n keeps exactly max_jobs workers busy and tracks whether any child exited non-zero.',
          },
          practice:
            'Build a bounded 4-worker parallel file hasher using wait -n where one deliberately failing worker causes the driver to exit non-zero after draining active children.',
        },
        {
          id: 'flock-locking-and-atomic-updates',
          title: 'Concurrency safety with flock and atomic mv file updates',
          summary:
            'Cron jobs and CI runners frequently overlap; naive PID-file checks race and leave stale lock files behind after crashes. Instead, acquire a kernel-managed advisory lock via flock -n "$lock_fd" on an open file descriptor—the kernel automatically releases the lock even if the script is killed with SIGKILL! When updating config or manifest files read by other processes, never truncate in place (> file): write to a mktemp file in the SAME directory and atomically swap it into place with mv -f.',
          topics: ['why naive PID lockfiles race and go stale', 'flock -n / flock -w on an open file descriptor', 'automatic kernel lock release on SIGKILL', 'same-filesystem temp file + atomic mv -f', 'avoiding cmd file > file self-truncation bug'],
          snippet: {
            lang: 'bash',
            code: 'exec {lock_fd}>/tmp/backup.lock\nflock -n "$lock_fd" || { printf \'already running\\n\' >&2; exit 1; }\n\ntmp=$(mktemp "${target}.XXXXXX")\nemit_manifest > "$tmp"\nmv -f -- "$tmp" "$target" # atomic replace on same filesystem',
            caption: 'flock prevents overlapping runs cleanly while same-directory mktemp + mv prevents half-written reads.',
          },
          practice:
            'Launch two copies of a flock-protected script simultaneously in the background, proving the second exits cleanly without corrupting the atomically replaced output file.',
        },
        {
          id: 'indirect-expansion-namerefs-and-eval-dangers',
          title: 'Namerefs (local -n), ${var@Q}, and banning unsafe eval',
          summary:
            'Using eval to build dynamic variable names or pass arrays into functions is a classic source of severe command-injection bugs whenever input contains $(...) or backticks. Bash 4.3+ provides safe namerefs (local -n target=$1) so functions can read or mutate caller-owned indexed or associative arrays cleanly by name (just avoid name collisions by prefixing internal nameref locals with underscores!). When generating shell snippets or SSH remote commands, escape values safely with Bash\'s ${var@Q} operator or printf \'%q\'.',
          topics: ['command injection hazards of eval', 'Bash 4.3+ namerefs (local -n ref=$1)', 'avoiding circular nameref name collisions', 'safe shell quoting with ${var@Q} and printf \'%q\'', 'building SSH remote commands safely'],
          snippet: {
            lang: 'bash',
            code: 'append_unique() {\n  local -n _arr=$1\n  local item=$2 x\n  for x in "${_arr[@]}"; do [[ $x == "$item" ]] && return 0; done\n  _arr+=("$item")\n}\ntags=(alpha); append_unique tags beta; append_unique tags alpha',
            caption: 'local -n lets append_unique mutate the caller\'s tags array safely without eval.',
          },
          practice:
            'Write a reusable array helper library (array_contains, array_push_unique) using local -n namerefs and verify it handles elements containing spaces, quotes, and $(whoami) literally.',
        },
        {
          id: 'bash-regex-globstar-and-extglob',
          title: 'In-process regex (=~), BASH_REMATCH, globstar, and extglob',
          summary:
            'Instead of forking grep or sed to extract a version number or timestamp from a single line, use Bash\'s built-in ERE regex operator [[ $line =~ $re ]] and read capture groups from "${BASH_REMATCH[1]}". Always store the regex in a variable and leave $re UNQUOTED on the right-hand side of =~ (quoting turns it into a literal string match!). For rich path matching without find, enable shopt -s globstar (recursive **/*.sh) and shopt -s extglob (negated patterns like !(*.tmp|*.bak)).',
          topics: ['[[ $s =~ $re ]] POSIX ERE matching', 'storing regex in a variable (unquoted RHS)', 'capture groups in "${BASH_REMATCH[@]}"', 'shopt -s globstar (** recursive globs)', 'shopt -s extglob (!(pat), +(pat), @(a|b))'],
          snippet: {
            lang: 'bash',
            code: 're=\'^[[:space:]]*v([0-9]+)\\.([0-9]+)\\.([0-9]+)$\'\nif [[ "v2.14.0" =~ $re ]]; then\n  printf \'major=%s minor=%s patch=%s\\n\' \\\n    "${BASH_REMATCH[1]}" "${BASH_REMATCH[2]}" "${BASH_REMATCH[3]}"\nfi',
            caption: 'In-process =~ + BASH_REMATCH parses structured strings orders of magnitude faster than forking sed.',
          },
          practice:
            'Parse a semver tag and structured log lines using =~ and BASH_REMATCH, then collect all non-temporary scripts recursively with globstar and extglob.',
        },
      ],
      checkpoint:
        'Build a flock-locked, wait -n bounded parallel batch runner and fixture snapshot tool using custom file descriptors, process substitution, nameref array helpers, and verified SIGINT cleanup.',
    },
    {
      level: 'expert',
      title: 'ShellCheck, Bats testing, performance, POSIX sh, and security',
      goal: 'Audit scripts with ShellCheck and BASH_XTRACEFD, test contracts with Bats under env -i, eliminate fork bottlenecks, and engineer secure automation.',
      lessons: [
        {
          id: 'shellcheck-bash-n-and-xtrace',
          title: 'Static analysis with ShellCheck and rich xtrace debugging',
          summary:
            'Make shellcheck -S style (or -x following sourced files) a mandatory pre-commit and CI gate on every Bash script—it catches unquoted expansions (SC2086), masked local return codes (SC2155), useless cats, and broken globs instantly. When debugging runtime logic, upgrade plain set -x by setting PS4=\'+ ${BASH_SOURCE}:${LINENO}:${FUNCNAME[0]:-main}: \' and routing traces to a separate file descriptor via exec {BASH_XTRACEFD}>trace.log so debug output never corrupts a script\'s stdout pipeline!',
          topics: ['bash -n syntax check vs shellcheck -S style', 'following sourced libraries with shellcheck -x', 'custom PS4 with BASH_SOURCE, LINENO, FUNCNAME', 'BASH_XTRACEFD keeping stdout clean while tracing', 'targeted # shellcheck disable=SCxxxx justifications'],
          snippet: {
            lang: 'bash',
            code: 'export PS4=\'+ ${BASH_SOURCE[0]}:${LINENO}:${FUNCNAME[0]:-main}: \'\nexec {BASH_XTRACEFD}>debug.trace\nset -x\n# All traced commands go to debug.trace; stdout stays untouched!',
            caption: 'BASH_XTRACEFD prevents set -x traces from polluting stdout or stderr during live debugging.',
          },
          practice:
            'Run shellcheck -S style across your scripts to clear every diagnostic, and wire a --trace flag that enables PS4 + BASH_XTRACEFD logging to a dedicated trace file.',
        },
        {
          id: 'testing-scripts-with-bats',
          title: 'Contract testing with Bats-core, PATH mocks, and env -i',
          summary:
            'Untested shell scripts rot quickly during refactors. Use Bats-core (Bash Automated Testing System) to test scripts black-box through their real CLI flags, stdout/stderr streams, and exit codes using run, $status, and $output inside isolated $BATS_TEST_TMPDIR sandboxes. Mock external tools like curl or git cleanly by writing tiny executable stubs into a temporary bin/ prepended to PATH, and execute tests under env -i PATH=/usr/bin:/bin to expose hidden reliance on personal shell aliases or environment variables.',
          topics: ['bats-core @test, run, $status, $output', 'per-test sandboxes with $BATS_TEST_TMPDIR', 'mocking external binaries via temporary PATH stubs', 'exposing hidden env dependencies with env -i', 'testing failure paths, unusual filenames, and exit codes'],
          snippet: {
            lang: 'bash',
            code: '# Example tests/cli.bats test case:\n# @test "rejects missing manifest with exit 2" {\n#   run env -i PATH="$PATH" ./bin/verify.sh\n#   [ "$status" -eq 2 ]\n#   [[ "$output" == *"usage:"* ]]\n# }',
            caption: 'Running under env -i catches undeclared environment assumptions before CI or cron hits them.',
          },
          practice:
            'Write a 6-test Bats suite (or pure-Bash test harness) exercising valid runs, missing files, filenames with spaces, mocked curl failures, and env -i execution.',
        },
        {
          id: 'subprocess-budgeting-and-performance',
          title: 'Subprocess budgeting, fork/exec overhead, and profiling',
          summary:
            'Bash itself runs fast for orchestration, but spawning an external binary (sed, tr, cut, date) inside a 10,000-line while read loop incurs 10,000 Linux fork()+exec() syscalls and turns a 20 ms job into a 15-second crawl. Profile critical sections using Bash 5\'s built-in $EPOCHREALTIME (zero forks—unlike $(date +%s.%N)!), replace per-line external calls with pure parameter expansion or printf \'%(%Y-%m-%d)T\' -1, or hand the whole file in ONE shot to awk/sort/jq.',
          topics: ['fork() + exec() cost inside while loops', 'zero-fork timing with $EPOCHREALTIME', 'printf \'%(%F %T)T\' replacing $(date) forks', 'batching work into single awk / xargs invocations', 'pure-Bash builtins vs external GNU coreutils'],
          practice:
            'Time processing 5,000 lines using $(sed ...) inside a while loop versus pure parameter expansion and a single awk invocation using $EPOCHREALTIME, recording the speedup.',
        },
        {
          id: 'posix-sh-portability-vs-bashisms',
          title: 'POSIX /bin/sh portability versus intentional Bash',
          summary:
            'Minimal Docker images (Alpine/BusyBox), Debian\'s /bin/sh (dash), and Makefile recipes run strict POSIX sh—not Bash—so silently relying on Bashisms ([[ ]], indexed arrays, local, <(...), source, ${v//a/b}, set -o pipefail) crashes on deployment. Make an explicit architectural choice per script: either declare #!/usr/bin/env bash to leverage arrays and [[ safely, or write strict #!/bin/sh verified with shellcheck -s sh and dash -n.',
          topics: ['Debian dash and Alpine BusyBox ash /bin/sh', 'common Bashisms ([[, arrays, <(...), source, ==)', 'verifying POSIX sh with shellcheck -s sh and dash -n', 'POSIX set -- "$@" as the single portable array', 'deciding cleanly between POSIX sh and Bash 5'],
          practice:
            'Take a 40-line Bash script, port a minimal entrypoint version to strict #!/bin/sh passing shellcheck -s sh and dash -n, and note every construct that required changing.',
        },
        {
          id: 'defensive-security-and-ci-hardening',
          title: 'Security hygiene, secret handling, and knowing when to leave Bash',
          summary:
            'Shell scripts frequently run with elevated CI or root privileges, making sloppy quoting or secret handling dangerous. Never pass tokens or passwords as CLI arguments (--token "$SECRET" is visible to every local user via ps aux)—pass secrets via stdin, file descriptors, or 0600 credential files; disable set -x around sensitive sections; never execute curl | bash blindly from unpinned URLs; and recognize the engineering threshold: once a script needs nested JSON structs, complex HTTP retries, or crosses ~250 lines, rewrite it in Python or Go.',
          topics: ['ps aux secret exposure on command lines', 'passing secrets via stdin / FDs / 0600 files', 'preventing command injection in SSH/CI scripts', 'turning off set -x before handling credentials', 'recognizing when to migrate from Bash to Python/Go'],
          practice:
            'Audit an existing deployment script for unquoted vars, command-line secret exposure, unsafe /tmp paths, and eval usage, producing a hardened version verified by shellcheck.',
        },
        {
          id: 'packaging-completions-and-ops-architecture',
          title: 'Multi-file sourcing, idempotent drivers, and tab completion',
          summary:
            'Organize reusable ops tooling with a clean entry script that resolves its own directory via script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P), sources pure library files guarded by readonly constants, and makes every build or deploy step idempotent so retrying after a transient failure produces deterministic artifacts. Add programmable Bash tab-completion (complete -F _mytool mytool) using COMPREPLY and compgen to make internal CLIs a joy to operate.',
          topics: ['resolving script_dir via BASH_SOURCE[0]', 'sourcing library modules and readonly constants', 'idempotent retry-safe build/deploy drivers', 'programmable completion (complete -F, COMPREPLY, compgen)', 'structured failure logs and retained diagnostics'],
          practice:
            'Structure a two-file tool (bin/tool.sh + lib/common.sh) with BASH_SOURCE resolution, readonly constants, idempotent marker checks, and a small complete -F tab-completion script.',
        },
      ],
      checkpoint:
        'Deliver a Bats-tested, ShellCheck-clean reproducible multi-target build driver or release verifier featuring flock locking, wait -n bounded parallelism, BASH_XTRACEFD diagnostics, env -i contract tests, and $EPOCHREALTIME profiling.',
    },
  ],
  projects: [
    {
      id: 'argument-microscope-cli',
      title: 'Argument microscope and expansion diagnostics CLI',
      level: 'foundation',
      pitch:
        'Print every incoming positional argument with its index, byte length, and %q escaped form so learners can see exactly how quoting, word splitting, and globbing alter argv. Test empty strings, leading dashes, spaces, and wildcard characters directly.',
      skills: ['printf %s and %q', 'quoting and "$@" boundaries', 'exit-status hygiene'],
      milestones: [
        'Format each argument with 1-based index, length ${#arg}, and unambiguous delimiters',
        'Handle zero arguments, empty string arguments "", and leading-dash flags cleanly',
        'Pass shellcheck -S style with zero warnings and document five quoting experiments',
      ],
    },
    {
      id: 'log-severity-summarizer',
      title: 'Pure-Bash log severity and latency summarizer',
      level: 'foundation',
      pitch:
        'Stream application log files with while IFS= read -r line || [[ -n $line ]] and classify entries via case and parameter expansion without spawning grep or sed per line. Emit aligned severity counts on stdout and malformed-line warnings on stderr.',
      skills: ['IFS= read -r intact lines', 'parameter expansion', 'stdout/stderr separation'],
      milestones: [
        'Preserve leading/trailing whitespace, backslashes, and unterminated final lines accurately',
        'Extract severity tags and durations in-process using Bash parameter expansion and case',
        'Verify clean exit codes and accurate totals against messy log fixtures',
      ],
    },
    {
      id: 'nul-safe-filename-catalog',
      title: 'NUL-safe filename catalog and extension auditor',
      level: 'core',
      pitch:
        'Walk arbitrary directory trees using find -print0 and while IFS= read -r -d \'\' to catalog file counts and total byte sizes per extension inside a declare -A associative array. Survive filenames containing spaces, globs (*, ?), quotes, dashes, and literal newlines.',
      skills: ['find -print0 and read -d \'\'', 'declare -A associative arrays', 'nullglob and -- guards'],
      milestones: [
        'Stream NUL-delimited paths safely from process substitution without losing subshell state',
        'Aggregate per-extension counts and sizes in associative arrays and emit sorted tables',
        'Verify against a fixture generator creating filenames with spaces, asterisks, dashes, and newlines',
      ],
    },
    {
      id: 'getopts-build-phase-runner',
      title: 'Strict-mode multi-phase build runner with getopts and traps',
      level: 'core',
      pitch:
        'Orchestrate lint, test, and package phases via a clean CLI supporting -v, -k (keep logs), and -f (filter phase) parsed with getopts, storing dynamic command vectors in indexed arrays and staging logs in mktemp -d cleaned by an EXIT trap. Report the exact failing phase and exit code.',
      skills: ['getopts CLI parsing', 'indexed command arrays', 'mktemp -d and EXIT traps'],
      milestones: [
        'Build dynamic phase command invocations using indexed arrays ("${cmd[@]}") with zero eval',
        'Record per-phase elapsed seconds via $EPOCHREALTIME and print structured pass/fail summaries',
        'Verify temp staging cleans up cleanly on both failing phases and Ctrl-C interrupts',
      ],
    },
    {
      id: 'json-config-jq-auditor',
      title: 'Resilient JSON/API configuration auditor with curl and jq',
      level: 'core',
      pitch:
        'Fetch or load local JSON service manifests using curl --fail-with-body and jq --arg, validating required fields, flagging insecure defaults, and generating a clean Markdown audit report via quoted heredocs. Enforce strict mode and split local assignments (no SC2155).',
      skills: ['jq --arg safe queries', 'curl error handling', 'quoted heredocs and strict mode'],
      milestones: [
        'Pass shell variables safely into jq via --arg / --argjson without string interpolation',
        'Handle HTTP 4xx/5xx failures, malformed JSON, and missing keys with actionable stderr messages',
        'Pass shellcheck -S style cleanly and validate against both local fixtures and mock responses',
      ],
    },
    {
      id: 'bounded-wait-n-runner',
      title: 'Bounded wait -n parallel batch task runner',
      level: 'advanced',
      pitch:
        'Execute independent file-processing jobs concurrently capped at -j N workers using Bash\'s wait -n job control, capturing per-job stdout/stderr into mktemp logs and aggregating every child exit status accurately. Terminate remaining children cleanly on SIGINT.',
      skills: ['wait -n bounded parallelism', 'PID and exit-status tracking', 'signal-safe child cleanup'],
      milestones: [
        'Maintain at most N active background jobs using wait -n without busy polling',
        'Preserve and print logs of any failed child job while returning a non-zero overall exit code',
        'Test fail-fast mode, slow jobs, and SIGINT cleanup leaving zero orphaned background processes',
      ],
    },
    {
      id: 'flock-fixture-snapshotter',
      title: 'flock-locked atomic fixture snapshot and diff tool',
      level: 'advanced',
      pitch:
        'Stage generated build outputs inside a flock-protected private workspace, compare them against golden references via process substitution (diff -u <(sort ...) <(sort ...)), and update baselines atomically with same-directory mktemp + mv -f. Guarantee zero half-written snapshots on interruption.',
      skills: ['flock advisory FD locking', 'process substitution diffing', 'atomic mv -f updates'],
      milestones: [
        'Acquire non-blocking flock on an open FD so concurrent updates fail fast cleanly',
        'Compare normalized streams via <(...) without writing intermediate temporary sort files',
        'Verify atomic baseline swaps and complete temp cleanup when interrupted by SIGINT/SIGTERM',
      ],
    },
    {
      id: 'fd-log-stream-multiplexer',
      title: 'Custom-FD and process-substitution log tee multiplexer',
      level: 'advanced',
      pitch:
        'Ingest live application logs through a dedicated file descriptor and split them simultaneously via tee >(...) into compressed archives and real-time regex alert filters using =~ / BASH_REMATCH. Keep rolling summary counters intact in the current shell without subshell state loss.',
      skills: ['custom file descriptors ({fd})', 'tee >(...) output substitution', 'in-process =~ BASH_REMATCH'],
      milestones: [
        'Avoid stdin hijacking and pipeline subshell loss by reading from a dedicated {fd}',
        'Fan out one stream simultaneously to gzip archiving and live alert extraction via tee >(...)',
        'Benchmark pure-Bash =~ filtering against a naive per-line grep fork loop with $EPOCHREALTIME',
      ],
      stretch: 'Add automatic log rotation triggered safely by file size with atomic rename.',
    },
    {
      id: 'bats-release-verifier',
      title: 'Bats-tested SHA-256 release artifact manifest verifier',
      level: 'expert',
      pitch:
        'Build a strict, ShellCheck-clean release verification CLI that parses SHA-256 checksum manifests, verifies arbitrary release filenames including spaces and special characters, and emits JSON or tabular results. Prove its calling contract with a full Bats-core suite run under env -i and mocked PATH tools.',
      skills: ['Bats-core contract testing', 'env -i and PATH stubbing', 'shellcheck -S style hygiene'],
      milestones: [
        'Parse and verify SHA-256 manifests handling missing files, hash mismatches, and odd filenames',
        'Support --trace via BASH_XTRACEFD + custom PS4 without corrupting JSON stdout output',
        'Verify all success and error exit codes in Bats under env -i with isolated $BATS_TEST_TMPDIR',
      ],
    },
    {
      id: 'reproducible-dag-build-driver',
      title: 'Multi-target DAG build driver with flock, wait -n, and completion',
      level: 'expert',
      pitch:
        'Orchestrate a multi-target local build graph defined in a declarative manifest with dependency ordering, flock concurrency protection, bounded wait -n parallel phase execution, idempotent artifact caching, and retained failure logs. Ship a programmable complete -F tab-completion script and Bats test suite.',
      skills: ['multi-file BASH_SOURCE architecture', 'flock + wait -n orchestration', 'Bats testing and tab completion'],
      milestones: [
        'Resolve target dependency waves using associative arrays and nameref helpers cleanly',
        'Run independent targets per wave concurrently with wait -n and cache deterministic artifacts',
        'Provide complete -F tab completion, BASH_XTRACEFD tracing, and full Bats + ShellCheck CI gates',
      ],
    },
  ],
  books: [
    {
      title: 'The Linux Command Line (2nd Edition)',
      author: 'William Shotts',
      kind: 'book',
      free: true,
      note: 'Approachable, rock-solid foundation covering redirection, expansions, text pipelines, and scripting basics.',
    },
    {
      title: 'Learning the bash Shell (3rd Edition)',
      author: 'Cameron Newham',
      kind: 'book',
      note: 'Thorough walkthrough of Bash flow control, job control, signal traps, debugging, and customization.',
    },
    {
      title: 'bash Cookbook (2nd Edition)',
      author: 'Carl Albing and JP Vossen',
      kind: 'book',
      note: 'Practical engineering recipes for quoting, arrays, argument parsing, security, and production scripts.',
    },
    {
      title: 'Classic Shell Scripting',
      author: 'Arnold Robbins and Nelson H. F. Beebe',
      kind: 'book',
      note: 'Deep Unix philosophy guide connecting POSIX sh with sed, awk, grep, find, and clean pipeline design.',
    },
  ],
  resources: [
    {
      title: 'GNU Bash Reference Manual',
      kind: 'docs',
      url: 'https://www.gnu.org/software/bash/manual/',
      free: true,
      note: 'The authoritative specification for Bash expansions, builtins, arrays, shopt options, and job control.',
    },
    {
      title: 'Greg\'s Wiki — BashGuide & BashPitfalls',
      kind: 'docs',
      url: 'https://mywiki.wooledge.org/BashGuide',
      free: true,
      note: 'Essential, brutally accurate reference on quoting, arrays, set -e myths, and classic shell pitfalls.',
    },
    {
      title: 'ShellCheck',
      kind: 'tool',
      url: 'https://www.shellcheck.net/',
      free: true,
      note: 'Indispensable static analyzer for Bash and POSIX sh with detailed wiki explanations for every SC code.',
    },
    {
      title: 'Bats-core (Bash Automated Testing System)',
      kind: 'tool',
      url: 'https://github.com/bats-core/bats-core',
      free: true,
      note: 'TAP-compliant testing framework for verifying shell scripts, exit codes, and CLI contracts in CI.',
    },
    {
      title: 'Exercism Bash track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/bash',
      free: true,
      note: 'Hands-on Bash challenges backed by Bats test suites and idiomatic mentoring feedback.',
    },
  ],
}
