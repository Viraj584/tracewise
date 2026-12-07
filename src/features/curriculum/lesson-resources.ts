import { mediaFor } from '@/content/media'
import type { Resource, SubjectGuide } from '@/content/schema'

export interface DirectResource {
  title: string
  url: string
  kind: 'docs' | 'read' | 'watch' | 'course' | 'do'
  by?: string
  note?: string
}

interface TopicRef extends DirectResource {
  keywords: readonly string[]
  scopes?: readonly string[]
}

/**
 * Live-verified (HTTP 200) official manuals, books, and interactive references
 * matched directly to lessons and roadmap skills so students never get sent to generic search pages.
 */
const OFFICIAL_TOPIC_REFS: readonly TopicRef[] = [
  // Linux & Shell
  {
    title: 'bash(1) — Official Linux Man Page',
    url: 'https://man7.org/linux/man-pages/man1/bash.1.html',
    kind: 'docs',
    by: 'man7.org',
    note: 'Builtins, PATH lookup, quoting, pipelines, and redirection rules.',
    keywords: ['bash', 'shell', 'builtin', 'builtins', 'path', 'type', 'pipe', 'pipeline', 'redirect', 'redirection', 'quoting', 'subshell', 'script'],
  },
  {
    title: 'man(1) — Manual Sections & Reference',
    url: 'https://man7.org/linux/man-pages/man1/man.1.html',
    kind: 'docs',
    by: 'man7.org',
    note: 'How manual sections (1–8) are organized and searched locally.',
    keywords: ['man', 'manpage', 'manual', 'section', 'sections', 'apropos', 'help'],
  },
  {
    title: 'environ(7) — Environment Variables & PATH',
    url: 'https://man7.org/linux/man-pages/man7/environ.7.html',
    kind: 'docs',
    by: 'man7.org',
    note: 'How PATH, HOME, SHELL, and process environments work.',
    keywords: ['path', 'env', 'environ', 'environment', 'variable', 'export'],
  },
  {
    title: 'Greg’s Wiki — BashGuide',
    url: 'https://mywiki.wooledge.org/BashGuide',
    kind: 'read',
    by: 'Wooledge',
    note: 'Gold-standard practical guide to Bash commands, quoting, and safe scripting.',
    keywords: ['bash', 'shell', 'command', 'quoting', 'script', 'pipe', 'redirect', 'glob', 'parameter'],
  },
  {
    title: 'ExplainShell — Interactive Command Breakdown',
    url: 'https://explainshell.com/',
    kind: 'do',
    by: 'explainshell.com',
    note: 'Paste any Linux command to see each flag mapped to its official man page.',
    keywords: ['shell', 'bash', 'command', 'flag', 'pipe', 'pipeline', 'cli', 'grep', 'sed', 'awk', 'find', 'xargs'],
  },
  {
    title: 'The Linux Command Line (Free Official Book)',
    url: 'https://linuxcommand.org/tlcl.php',
    kind: 'read',
    by: 'William Shotts',
    note: 'Beginner-to-confident guide to shell navigation, I/O redirection, and scripting.',
    keywords: ['linux', 'shell', 'command', 'terminal', 'filesystem', 'permissions', 'path', 'bash'],
    scopes: ['track:linux', 'lang:bash'],
  },
  {
    title: 'MIT Missing Semester of Your CS Education',
    url: 'https://missing.csail.mit.edu/',
    kind: 'course',
    by: 'MIT CSAIL',
    note: 'Free MIT lectures and exercises on shell, Vim, Git, debugging, and profiling.',
    keywords: ['shell', 'terminal', 'cli', 'git', 'debugging', 'profiling', 'ssh', 'tmux', 'dotfiles'],
  },
  {
    title: 'OverTheWire: Bandit Wargame',
    url: 'https://overthewire.org/wargames/bandit/',
    kind: 'do',
    by: 'OverTheWire',
    note: 'Hands-on SSH levels that drill real Linux navigation, pipes, and permissions.',
    keywords: ['linux', 'shell', 'ssh', 'permissions', 'find', 'grep', 'pipe', 'command'],
  },
  {
    title: 'hier(7) — Linux Filesystem Hierarchy',
    url: 'https://man7.org/linux/man-pages/man7/hier.7.html',
    kind: 'docs',
    by: 'man7.org',
    note: 'Official layout of /, /bin, /etc, /proc, /sys, /var, and /home.',
    keywords: ['filesystem', 'hierarchy', 'inode', 'mount', 'proc', 'sysfs', 'etc', 'var', 'symlink', 'directory'],
  },
  {
    title: 'chmod(1) — File Mode Bits & Permissions',
    url: 'https://man7.org/linux/man-pages/man1/chmod.1.html',
    kind: 'docs',
    by: 'man7.org',
    note: 'Symbolic and octal rwx permissions, setuid, setgid, and sticky bit.',
    keywords: ['permission', 'permissions', 'chmod', 'chown', 'umask', 'acl', 'rwx', 'octal', 'uid', 'gid', 'user', 'group'],
  },
  {
    title: 'signal(7) — Linux Signals & Process Control',
    url: 'https://man7.org/linux/man-pages/man7/signal.7.html',
    kind: 'docs',
    by: 'man7.org',
    note: 'SIGTERM, SIGKILL, SIGINT, job control, and process termination semantics.',
    keywords: ['process', 'signal', 'signals', 'sigterm', 'sigkill', 'pid', 'fork', 'exec', 'ps', 'job'],
  },
  {
    title: 'systemd.service(5) — Service Unit Manual',
    url: 'https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html',
    kind: 'docs',
    by: 'freedesktop.org',
    note: 'Authoritative guide to writing, overriding, and sandboxing systemd services.',
    keywords: ['systemd', 'service', 'daemon', 'unit', 'timer', 'boot', 'init', 'systemctl'],
  },
  {
    title: 'journalctl — Querying the systemd Journal',
    url: 'https://www.freedesktop.org/software/systemd/man/latest/journalctl.html',
    kind: 'docs',
    by: 'freedesktop.org',
    note: 'Inspecting boot logs, service failures, and structured kernel logs.',
    keywords: ['journalctl', 'journald', 'log', 'logs', 'logging', 'systemd', 'dmesg', 'triage'],
  },
  {
    title: 'ss(8) — Socket & Port Inspection Manual',
    url: 'https://man7.org/linux/man-pages/man8/ss.8.html',
    kind: 'docs',
    by: 'man7.org',
    note: 'Inspecting listening TCP/UDP sockets, ports, and network states.',
    keywords: ['socket', 'sockets', 'port', 'tcp', 'udp', 'network', 'networking', 'firewall', 'dns', 'routing'],
  },
  {
    title: 'Linux Kernel Admin Guide',
    url: 'https://www.kernel.org/doc/html/latest/admin-guide/index.html',
    kind: 'docs',
    by: 'kernel.org',
    note: 'Official kernel docs covering sysctl, cgroups, namespaces, and boot parameters.',
    keywords: ['kernel', 'cgroup', 'cgroups', 'namespace', 'namespaces', 'sysctl', 'ebpf', 'module', 'driver'],
  },
  {
    title: 'Arch Wiki — Technical Linux Reference',
    url: 'https://wiki.archlinux.org/title/Main_page',
    kind: 'docs',
    by: 'Arch Linux',
    note: 'Deep, practical documentation for bootloaders, filesystems, networking, and Linux internals.',
    keywords: ['arch', 'pacman', 'bootloader', 'grub', 'systemd-boot', 'uefi', 'btrfs', 'lvm', 'partition', 'hyprland', 'wayland'],
  },
  {
    title: 'Fedora Official Documentation',
    url: 'https://docs.fedoraproject.org/en-US/docs/',
    kind: 'docs',
    by: 'Fedora Project',
    note: 'Official guides for DNF, SELinux, Firewalld, Silverblue, and Fedora administration.',
    keywords: ['fedora', 'dnf', 'rpm', 'selinux', 'silverblue', 'ostree', 'redhat', 'rhel'],
  },
  {
    title: 'The Debian Administrator’s Handbook',
    url: 'https://www.debian.org/doc/manuals/debian-handbook/',
    kind: 'read',
    by: 'Debian Project',
    note: 'Free comprehensive handbook on APT, dpkg, services, and Debian/Ubuntu systems.',
    keywords: ['debian', 'ubuntu', 'apt', 'dpkg', 'mint', 'pop-os'],
  },

  // Git
  {
    title: 'Pro Git Book (Official Free Edition)',
    url: 'https://git-scm.com/book/en/v2',
    kind: 'read',
    by: 'git-scm.com',
    note: 'Complete official Git guide from first commits to workflows and internals.',
    keywords: ['git', 'commit', 'stage', 'staging', 'diff', 'log', 'stash', 'remote', 'tag', 'semver', 'bisect'],
    scopes: ['track:git'],
  },
  {
    title: 'Pro Git — Branching in a Nutshell',
    url: 'https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell',
    kind: 'docs',
    by: 'git-scm.com',
    note: 'Visual explanation of HEAD, branch pointers, and three-way merges.',
    keywords: ['branch', 'branching', 'merge', 'head', 'conflict', 'trunk'],
  },
  {
    title: 'Pro Git — Rebasing',
    url: 'https://git-scm.com/book/en/v2/Git-Branching-Rebasing',
    kind: 'docs',
    by: 'git-scm.com',
    note: 'When and how to replay commits cleanly with git rebase without losing work.',
    keywords: ['rebase', 'interactive', 'squash', 'cherry-pick', 'reflog', 'history'],
  },
  {
    title: 'Pro Git — Git Internals (Plumbing & Porcelain)',
    url: 'https://git-scm.com/book/en/v2/Git-Internals-Plumbing-and-Porcelain',
    kind: 'docs',
    by: 'git-scm.com',
    note: 'How Git stores blobs, trees, commits, packfiles, and refs inside .git.',
    keywords: ['internals', 'blob', 'plumbing', 'packfile', 'sha', 'object', 'dag'],
  },
  {
    title: 'Learn Git Branching (Interactive Sandbox)',
    url: 'https://learngitbranching.js.org/',
    kind: 'do',
    by: 'learngitbranching.js.org',
    note: 'Interactive visual levels practicing branches, merges, rebases, and cherry-picking.',
    keywords: ['git', 'branch', 'merge', 'rebase', 'cherry-pick', 'reset', 'revert'],
  },

  // Systems & Languages
  {
    title: 'The Rust Programming Language (Official Book)',
    url: 'https://doc.rust-lang.org/book/',
    kind: 'read',
    by: 'rust-lang.org',
    note: 'Official step-by-step book covering Cargo, traits, errors, and idiomatic Rust.',
    keywords: ['rust', 'cargo', 'crate', 'match', 'enum', 'struct', 'result', 'option', 'macro'],
    scopes: ['lang:rust'],
  },
  {
    title: 'The Rust Book — Understanding Ownership',
    url: 'https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html',
    kind: 'docs',
    by: 'rust-lang.org',
    note: 'Move semantics, references, borrowing rules, and slices explained from first principles.',
    keywords: ['ownership', 'borrow', 'borrowing', 'slice', 'slices', 'move', 'lifetime', 'lifetimes'],
    scopes: ['lang:rust'],
  },
  {
    title: 'The Rust Book — Generics, Traits & Lifetimes',
    url: 'https://doc.rust-lang.org/book/ch10-00-generics.html',
    kind: 'docs',
    by: 'rust-lang.org',
    note: 'Zero-cost polymorphism, trait bounds, and lifetime annotations.',
    keywords: ['trait', 'traits', 'generic', 'generics', 'lifetime', 'lifetimes', 'iterator'],
    scopes: ['lang:rust'],
  },
  {
    title: 'The Rust Book — Fearless Concurrency',
    url: 'https://doc.rust-lang.org/book/ch16-00-concurrency.html',
    kind: 'docs',
    by: 'rust-lang.org',
    note: 'Threads, channels, Arc/Mutex, and Send/Sync compile-time safety.',
    keywords: ['concurrency', 'thread', 'threads', 'mutex', 'channel', 'send', 'sync', 'async', 'tokio'],
    scopes: ['lang:rust'],
  },
  {
    title: 'Beej’s Guide to C Programming',
    url: 'https://beej.us/guide/bgc/',
    kind: 'read',
    by: 'Brian "Beej" Hall',
    note: 'Clear, practical free book on pointers, arrays, structs, malloc, and C idioms.',
    keywords: ['pointer', 'pointers', 'malloc', 'memory', 'struct', 'array', 'string', 'header', 'preprocessor', 'bit'],
    scopes: ['lang:c'],
  },
  {
    title: 'Beej’s Guide to Network Programming',
    url: 'https://beej.us/guide/bgnet/',
    kind: 'read',
    by: 'Brian "Beej" Hall',
    note: 'Hands-on POSIX sockets guide covering TCP, UDP, select/poll, and IPv4/IPv6.',
    keywords: ['socket', 'sockets', 'tcp', 'udp', 'network', 'posix', 'epoll', 'select', 'packet'],
  },
  {
    title: 'cppreference — C Language Reference',
    url: 'https://en.cppreference.com/w/c',
    kind: 'docs',
    by: 'cppreference.com',
    note: 'Authoritative C standard library and language specification reference.',
    keywords: ['c', 'stdlib', 'stdio', 'pointer', 'undefined', 'ub', 'volatile', 'atomic'],
    scopes: ['lang:c'],
  },
  {
    title: 'cppreference — C++ Reference',
    url: 'https://en.cppreference.com/w/cpp',
    kind: 'docs',
    by: 'cppreference.com',
    note: 'Complete reference for modern C++, STL containers, RAII, templates, and concurrency.',
    keywords: ['cpp', 'c++', 'raii', 'stl', 'template', 'templates', 'smart pointer', 'vector', 'move', 'constexpr'],
    scopes: ['lang:cpp'],
  },
  {
    title: 'Official Python 3 Tutorial',
    url: 'https://docs.python.org/3/tutorial/',
    kind: 'docs',
    by: 'python.org',
    note: 'Official Python tutorial covering data structures, modules, classes, and errors.',
    keywords: ['python', 'list', 'dict', 'comprehension', 'generator', 'decorator', 'module', 'venv', 'typing'],
    scopes: ['lang:python'],
  },
  {
    title: 'Python Docs — asyncio Reference',
    url: 'https://docs.python.org/3/library/asyncio.html',
    kind: 'docs',
    by: 'python.org',
    note: 'Official guide to coroutines, tasks, event loops, and structured async I/O.',
    keywords: ['asyncio', 'coroutine', 'async', 'await', 'event loop', 'concurrency'],
    scopes: ['lang:python'],
  },
  {
    title: 'A Tour of Go (Interactive)',
    url: 'https://go.dev/tour/welcome/1',
    kind: 'do',
    by: 'go.dev',
    note: 'Official interactive Go tutorial covering slices, interfaces, goroutines, and channels.',
    keywords: ['go', 'golang', 'goroutine', 'goroutines', 'channel', 'channels', 'interface', 'slice', 'defer'],
    scopes: ['lang:go'],
  },
  {
    title: 'Effective Go',
    url: 'https://go.dev/doc/effective_go',
    kind: 'read',
    by: 'go.dev',
    note: 'Official guide to writing clean, idiomatic Go programs and concurrent patterns.',
    keywords: ['go', 'golang', 'idiomatic', 'concurrency', 'error', 'package', 'context'],
    scopes: ['lang:go'],
  },
  {
    title: 'MDN JavaScript Guide',
    url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
    kind: 'docs',
    by: 'MDN Web Docs',
    note: 'Authoritative guide to closures, prototypes, promises, modules, and modern JS.',
    keywords: ['javascript', 'closure', 'prototype', 'promise', 'promises', 'async', 'module', 'dom', 'fetch'],
    scopes: ['lang:javascript', 'lang:typescript'],
  },
  {
    title: 'MDN — JavaScript Event Loop & Concurrency',
    url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop',
    kind: 'docs',
    by: 'MDN Web Docs',
    note: 'Exact mechanics of the call stack, microtask queue, and macrotask queue.',
    keywords: ['event loop', 'microtask', 'macrotask', 'call stack', 'promise', 'settimeout', 'async'],
  },
  {
    title: 'TypeScript Official Handbook',
    url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
    kind: 'docs',
    by: 'typescriptlang.org',
    note: 'Official handbook on narrowing, generics, mapped types, and strict compiler checks.',
    keywords: ['typescript', 'narrowing', 'generic', 'union', 'type', 'interface', 'infer'],
    scopes: ['lang:typescript'],
  },
  {
    title: 'Dev.java — Official Java Tutorials',
    url: 'https://dev.java/learn/',
    kind: 'docs',
    by: 'Oracle / OpenJDK',
    note: 'Modern Java guides covering JVM basics, collections, streams, generics, and virtual threads.',
    keywords: ['java', 'jvm', 'stream', 'streams', 'generics', 'collection', 'virtual thread', 'gc'],
    scopes: ['lang:java'],
  },
  {
    title: 'Microsoft Learn — C# Documentation',
    url: 'https://learn.microsoft.com/en-us/dotnet/csharp/',
    kind: 'docs',
    by: 'Microsoft',
    note: 'Official C# guide covering LINQ, async/await, pattern matching, and .NET internals.',
    keywords: ['csharp', 'c#', 'dotnet', 'linq', 'async', 'span', 'clr'],
    scopes: ['lang:c-sharp'],
  },
  {
    title: 'Zig Official Language Reference',
    url: 'https://ziglang.org/documentation/master/',
    kind: 'docs',
    by: 'ziglang.org',
    note: 'Official Zig reference covering allocators, comptime, error unions, and C interop.',
    keywords: ['zig', 'comptime', 'allocator', 'interop'],
    scopes: ['lang:zig'],
  },

  // Web, Databases & Architecture
  {
    title: 'MDN — HTTP Overview & Protocol Reference',
    url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP',
    kind: 'docs',
    by: 'MDN Web Docs',
    note: 'Headers, status codes, caching, CORS, TLS, and HTTP/2–3 behavior.',
    keywords: ['http', 'https', 'rest', 'api', 'cors', 'cache', 'caching', 'cookie', 'header', 'status', 'proxy', 'tls'],
  },
  {
    title: 'MDN — Critical Rendering Path',
    url: 'https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path',
    kind: 'docs',
    by: 'MDN Web Docs',
    note: 'How browsers turn HTML and CSS into DOM, CSSOM, layout, paint, and pixels.',
    keywords: ['dom', 'cssom', 'render', 'rendering', 'layout', 'paint', 'browser', 'css', 'html', 'performance'],
  },
  {
    title: 'web.dev — Learn Core Web Engineering',
    url: 'https://web.dev/learn',
    kind: 'course',
    by: 'Google Chrome Developers',
    note: 'Structured free courses on HTML, CSS, responsive design, accessibility, and performance.',
    keywords: ['html', 'css', 'accessibility', 'a11y', 'responsive', 'frontend', 'pwa', 'performance'],
  },
  {
    title: 'PostgreSQL Official Tutorial & Docs',
    url: 'https://www.postgresql.org/docs/current/tutorial.html',
    kind: 'docs',
    by: 'postgresql.org',
    note: 'Authoritative SQL, joins, transactions, MVCC, and query planning documentation.',
    keywords: ['sql', 'postgres', 'postgresql', 'join', 'transaction', 'acid', 'mvcc', 'schema', 'normalization', 'query'],
  },
  {
    title: 'Use The Index, Luke! (SQL Indexing Guide)',
    url: 'https://use-the-index-luke.com/',
    kind: 'read',
    by: 'Markus Winand',
    note: 'Best free explanation of B-Tree indexes, composite keys, and query execution plans.',
    keywords: ['index', 'indexes', 'indexing', 'b-tree', 'btree', 'explain', 'query plan', 'sql', 'database'],
  },
  {
    title: 'SQLBolt — Interactive SQL Lessons',
    url: 'https://sqlbolt.com/',
    kind: 'do',
    by: 'sqlbolt.com',
    note: 'Interactive browser exercises for SELECT, JOIN, GROUP BY, and subqueries.',
    keywords: ['sql', 'select', 'join', 'aggregate', 'group by', 'query'],
  },
  {
    title: 'Redis Official Documentation',
    url: 'https://redis.io/docs/latest/',
    kind: 'docs',
    by: 'redis.io',
    note: 'In-memory data structures, caching patterns, TTLs, pub/sub, and streams.',
    keywords: ['redis', 'cache', 'caching', 'ttl', 'queue', 'stream', 'pub/sub', 'in-memory'],
  },
  {
    title: 'Operating Systems: Three Easy Pieces (Free Book)',
    url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/',
    kind: 'read',
    by: 'UW-Madison',
    note: 'Classic free textbook on CPU scheduling, virtual memory, concurrency, and filesystems.',
    keywords: ['scheduler', 'scheduling', 'virtual memory', 'paging', 'tlb', 'mutex', 'semaphore', 'deadlock', 'filesystem', 'inode', 'os'],
  },
  {
    title: 'Crafting Interpreters (Free Online Book)',
    url: 'https://craftinginterpreters.com/',
    kind: 'read',
    by: 'Robert Nystrom',
    note: 'Complete walkthrough of lexing, parsing, ASTs, bytecode VMs, and garbage collection.',
    keywords: ['compiler', 'interpreter', 'lexer', 'parser', 'ast', 'bytecode', 'vm', 'garbage collector', 'gc', 'type checker'],
  },

  // DevOps & Cloud
  {
    title: 'Docker Official Get Started Guide',
    url: 'https://docs.docker.com/get-started/',
    kind: 'docs',
    by: 'docs.docker.com',
    note: 'Official hands-on container, image layer, volume, and Compose guide.',
    keywords: ['docker', 'container', 'containers', 'oci', 'image', 'dockerfile', 'compose', 'volume'],
  },
  {
    title: 'Docker Build Best Practices',
    url: 'https://docs.docker.com/build/building/best-practices/',
    kind: 'docs',
    by: 'docs.docker.com',
    note: 'Multi-stage builds, layer caching, minimal images, and non-root containers.',
    keywords: ['dockerfile', 'multi-stage', 'layer', 'layers', 'oci', 'container', 'buildkit'],
  },
  {
    title: 'Kubernetes Official Concepts',
    url: 'https://kubernetes.io/docs/concepts/',
    kind: 'docs',
    by: 'kubernetes.io',
    note: 'Official architecture docs for Pods, Deployments, Services, Ingress, and reconciliation.',
    keywords: ['kubernetes', 'k8s', 'pod', 'pods', 'deployment', 'ingress', 'helm', 'reconciliation', 'cluster'],
  },
  {
    title: 'Terraform Official Documentation',
    url: 'https://developer.hashicorp.com/terraform/docs',
    kind: 'docs',
    by: 'HashiCorp',
    note: 'Declarative IaC syntax, state management, modules, and plan/apply workflows.',
    keywords: ['terraform', 'iac', 'infrastructure', 'opentofu', 'provisioning', 'state'],
  },
  {
    title: 'Prometheus Official Overview & Docs',
    url: 'https://prometheus.io/docs/introduction/overview/',
    kind: 'docs',
    by: 'prometheus.io',
    note: 'Metrics scraping, PromQL, alerting, and SLO observability fundamentals.',
    keywords: ['prometheus', 'monitoring', 'metrics', 'alerting', 'observability', 'grafana', 'slo', 'telemetry'],
  },
  {
    title: 'GitHub Actions Official Docs',
    url: 'https://docs.github.com/en/actions',
    kind: 'docs',
    by: 'GitHub',
    note: 'Workflow YAML, runners, caching, artifacts, OIDC secrets, and deployment gates.',
    keywords: ['ci', 'cd', 'ci/cd', 'pipeline', 'github actions', 'workflow', 'artifact', 'release', 'rollout'],
  },

  // Hardware & Architecture
  {
    title: 'From Nand to Tetris (Official Course Site)',
    url: 'https://www.nand2tetris.org/',
    kind: 'course',
    by: 'Nisan & Schocken',
    note: 'Build logic gates, an ALU, RAM, CPU, assembler, and OS from NAND gates up.',
    keywords: ['logic', 'gate', 'gates', 'nand', 'alu', 'adder', 'flip-flop', 'counter', 'cpu', 'von neumann', 'hdl', 'verilog'],
  },
  {
    title: 'Arduino Official Learn Portal',
    url: 'https://docs.arduino.cc/learn/',
    kind: 'docs',
    by: 'arduino.cc',
    note: 'Official electronics, GPIO, PWM, ADC, and microcontroller circuit tutorials.',
    keywords: ['arduino', 'gpio', 'breadboard', 'led', 'resistor', 'pwm', 'adc', 'sensor', 'microcontroller', 'mcu', 'circuit'],
  },
  {
    title: 'ESP-IDF Official Programming Guide',
    url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32/',
    kind: 'docs',
    by: 'Espressif',
    note: 'Official embedded guide for ESP32, FreeRTOS, SPI, I2C, UART, Wi-Fi, and BLE.',
    keywords: ['esp32', 'embedded', 'freertos', 'rtos', 'spi', 'i2c', 'uart', 'firmware', 'iot'],
  },
  {
    title: 'TI Application Note — Understanding the I2C Bus',
    url: 'https://www.ti.com/lit/an/slva704/slva704.pdf',
    kind: 'docs',
    by: 'Texas Instruments',
    note: 'Authoritative engineering PDF on I2C framing, pull-up resistors, ACK/NACK, and timing.',
    keywords: ['i2c', 'sda', 'scl', 'bus', 'pull-up', 'serial', 'oscilloscope', 'protocol'],
  },
  {
    title: 'RISC-V Official Specifications',
    url: 'https://riscv.org/specifications/',
    kind: 'docs',
    by: 'RISC-V International',
    note: 'Open ISA manuals for instruction formats, registers, pipelining, and privileged modes.',
    keywords: ['risc', 'risc-v', 'isa', 'pipeline', 'assembly', 'register', 'cache', 'architecture'],
  },

  // Algorithms, ML & Security
  {
    title: 'CP-Algorithms (Proofs & Implementations)',
    url: 'https://cp-algorithms.com/',
    kind: 'read',
    by: 'cp-algorithms.com',
    note: 'Rigorous explanations, proofs, and implementations of classic algorithms & data structures.',
    keywords: ['algorithm', 'algorithms', 'dsa', 'graph', 'tree', 'dp', 'dynamic programming', 'segment tree', 'trie', 'dijkstra', 'bfs', 'dfs', 'sort', 'sorting', 'binary search', 'hash'],
  },
  {
    title: 'USACO Guide (Ordered Algorithm Modules)',
    url: 'https://usaco.guide/',
    kind: 'course',
    by: 'USACO Guide',
    note: 'Structured modules from Bronze to Platinum with graded practice problems.',
    keywords: ['dsa', 'algorithm', 'binary search', 'prefix', 'two pointers', 'greedy', 'dp', 'graph', 'tree'],
  },
  {
    title: 'CSES Problem Set (300 Classic Problems)',
    url: 'https://cses.fi/problemset/',
    kind: 'do',
    by: 'University of Helsinki',
    note: 'Clean, canonical problem set ordered by algorithmic topic.',
    keywords: ['dsa', 'practice', 'sorting', 'searching', 'dp', 'graph', 'range', 'tree', 'string', 'math'],
  },
  {
    title: 'PyTorch Official Tutorials',
    url: 'https://pytorch.org/tutorials/',
    kind: 'docs',
    by: 'pytorch.org',
    note: 'Official hands-on notebooks for tensors, autograd, neural nets, and transformers.',
    keywords: ['pytorch', 'neural', 'backprop', 'gradient', 'tensor', 'deep learning', 'transformer', 'attention', 'llm', 'gpu'],
  },
  {
    title: 'scikit-learn Official User Guide',
    url: 'https://scikit-learn.org/stable/user_guide.html',
    kind: 'docs',
    by: 'scikit-learn.org',
    note: 'Clear math + code guide for regression, classification, clustering, and pipelines.',
    keywords: ['machine learning', 'ml', 'clustering', 'kmeans', 'regression', 'classification', 'cross-validation', 'scikit', 'feature'],
  },
  {
    title: 'Practical Deep Learning for Coders (fast.ai)',
    url: 'https://course.fast.ai/',
    kind: 'course',
    by: 'fast.ai',
    note: 'Free top-down course taking you from training real models to neural net internals.',
    keywords: ['deep learning', 'neural', 'machine learning', 'ai', 'fine-tuning', 'vision', 'nlp'],
  },
  {
    title: 'OWASP Top 10 Web Security Risks',
    url: 'https://owasp.org/www-project-top-ten/',
    kind: 'docs',
    by: 'OWASP',
    note: 'Authoritative reference for injection, broken auth, XSS, SSRF, and mitigation.',
    keywords: ['owasp', 'security', 'xss', 'csrf', 'sqli', 'injection', 'auth', 'vulnerability', 'hardening', 'tls'],
  },
  {
    title: 'PortSwigger Web Security Academy (Free Labs)',
    url: 'https://portswigger.net/web-security',
    kind: 'do',
    by: 'PortSwigger',
    note: 'Free interactive security labs covering web exploitation and defense.',
    keywords: ['security', 'pentest', 'offensive', 'defensive', 'xss', 'sqli', 'ssrf', 'jwt', 'oauth', 'attack'],
  },
]

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9+#.-]+/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2),
  )
}

function scoreTopicRef(ref: TopicRef, textLower: string, tokens: Set<string>, scope?: string): number {
  let score = 0
  if (scope && ref.scopes?.includes(scope)) score += 3
  for (const kw of ref.keywords) {
    if (kw.includes(' ')) {
      if (textLower.includes(kw)) score += 4
    } else if (tokens.has(kw)) {
      score += 3
    }
  }
  return score
}

/** Return direct verified official reference links for any topic/text, excluding already-displayed URLs. */
export function resolveOfficialTopicRefs(
  text: string,
  opts?: { scope?: string; excludeUrls?: Set<string>; limit?: number },
): DirectResource[] {
  const limit = opts?.limit ?? 3
  const exclude = opts?.excludeUrls ?? new Set<string>()
  const lower = text.toLowerCase()
  const tokens = tokenize(text)

  return OFFICIAL_TOPIC_REFS.map((ref) => ({ ref, score: scoreTopicRef(ref, lower, tokens, opts?.scope) }))
    .filter((x) => x.score >= 3 && !exclude.has(x.ref.url))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ ref }) => ({
      title: ref.title,
      url: ref.url,
      kind: ref.kind,
      by: ref.by,
      note: ref.note,
    }))
}

/**
 * Resolve 3–4 direct, verified official resources for a single curriculum lesson.
 * Replaces generic YouTube/DuckDuckGo search links with real docs, stage guides, and verified videos.
 */
export function resolveLessonResources({
  scope,
  subjectName,
  stageIndex,
  title,
  topics,
  guide,
  resources = [],
}: {
  scope: string
  subjectName: string
  stageIndex: number
  title: string
  topics: string[]
  guide: SubjectGuide | null
  resources?: Resource[]
}): DirectResource[] {
  const combinedText = `${subjectName} ${title} ${topics.join(' ')}`
  const lower = combinedText.toLowerCase()
  const tokens = tokenize(combinedText)
  const out: DirectResource[] = []
  const seen = new Set<string>()

  const push = (item: DirectResource) => {
    if (!item.url || seen.has(item.url)) return
    seen.add(item.url)
    out.push(item)
  }

  // 1. Best topic-specific official manual / interactive reference (up to 2)
  const officialHits = resolveOfficialTopicRefs(combinedText, { scope, limit: 2 })
  for (const hit of officialHits) push(hit)

  // 2. Stage's verified guide links ranked by relevance to this lesson
  const stageLearn = guide?.stages[stageIndex]?.learn ?? []
  const rankedStage = [...stageLearn]
    .map((l) => {
      const lTokens = tokenize(`${l.title} ${l.part ?? ''} ${l.by ?? ''}`)
      let overlap = 0
      for (const t of lTokens) if (tokens.has(t)) overlap++
      return { l, overlap }
    })
    .sort((a, b) => b.overlap - a.overlap)
  for (const { l } of rankedStage) {
    if (out.length >= 4) break
    push({
      title: l.part ? `${l.title} (${l.part})` : l.title,
      url: l.url,
      kind: l.kind,
      by: l.by,
    })
  }

  // 3. Verified subject video/course from media.json
  if (out.length < 4 && scope) {
    const media = mediaFor(scope)
    const rankedMedia = [...media]
      .map((m) => {
        const mTokens = tokenize(`${m.title} ${m.note} ${m.by}`)
        let overlap = 0
        for (const t of mTokens) if (tokens.has(t)) overlap++
        return { m, overlap }
      })
      .sort((a, b) => b.overlap - a.overlap)
    const topVideo = rankedMedia.find((x) => x.m.kind !== 'course') ?? rankedMedia[0]
    if (topVideo) {
      push({
        title: topVideo.m.title,
        url: topVideo.m.url,
        kind: topVideo.m.kind === 'course' ? 'course' : 'watch',
        by: topVideo.m.by,
      })
    }
  }

  // 4. Subject's own official docs / books fallback
  if (out.length < 3) {
    const withUrls = resources.filter((r) => Boolean(r.url))
    withUrls.sort((a, b) => {
      const aDocs = a.kind === 'docs' ? 2 : 0
      const bDocs = b.kind === 'docs' ? 2 : 0
      const aHit = lower.includes(a.title.toLowerCase()) ? 1 : 0
      const bHit = lower.includes(b.title.toLowerCase()) ? 1 : 0
      return bDocs + bHit - (aDocs + aHit)
    })
    for (const r of withUrls) {
      if (out.length >= 4) break
      push({
        title: r.title,
        url: r.url!,
        kind: r.kind === 'docs' ? 'docs' : r.kind === 'video' ? 'watch' : r.kind === 'course' ? 'course' : r.kind === 'practice' ? 'do' : 'read',
        by: r.author,
      })
    }
  }

  return out.slice(0, 4)
}
