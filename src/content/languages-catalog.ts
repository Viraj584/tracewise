import type { LanguageFamily } from './schema'

export interface LanguageMeta {
  id: string
  name: string
  family: LanguageFamily
  year: number
  creators: string
  paradigms: string[]
  typing: string
  usedFor: string[]
  tagline: string
  lessonCount: number
}

export const languageCatalog: LanguageMeta[] = [
  {
    "id": "ada",
    "name": "Ada",
    "family": "systems",
    "year": 1983,
    "creators": "Jean Ichbiah and the CII Honeywell Bull team (later Tucker Taft for Ada 95–2022)",
    "paradigms": [
      "imperative",
      "modular",
      "concurrent",
      "contract-based",
      "object-oriented"
    ],
    "typing": "static, strong, nominal, range-constrained",
    "usedFor": [
      "avionics and flight control (DO-178C)",
      "railway signaling and air-traffic control (EN 50128)",
      "spacecraft and bare-metal embedded firmware",
      "high-integrity and formally verified SPARK software"
    ],
    "tagline": "Encode legal value ranges, physical units, contracts, and real-time concurrency directly in the type system.",
    "lessonCount": 24
  },
  {
    "id": "apl",
    "name": "APL",
    "family": "data",
    "year": 1966,
    "creators": "Kenneth E. Iverson, Adin Falkoff, and the IBM APL team (modernized by Dyalog APL)",
    "paradigms": [
      "array-oriented",
      "functional",
      "tacit (point-free)",
      "declarative"
    ],
    "typing": "dynamic, rank- and shape-polymorphic arrays",
    "usedFor": [
      "quantitative finance, derivatives pricing, and actuarial modeling",
      "exploratory numerical analysis, matrix algebra, and algorithmic prototyping",
      "high-density data transformations and GPU-compiled array kernels (Co-dfns)",
      "sharpening vector/tensor thinking directly transferable to NumPy, Julia, and JAX"
    ],
    "tagline": "Think in whole arrays instead of scalar loops using executable mathematical notation, rank polymorphism, and tacit trains.",
    "lessonCount": 24
  },
  {
    "id": "arm-assembly",
    "name": "Arm assembly",
    "family": "systems",
    "year": 1985,
    "creators": "Sophie Wilson, Steve Furber, and the Acorn ARM team",
    "paradigms": [
      "imperative",
      "low-level"
    ],
    "typing": "untyped machine words with explicit register and load/store widths",
    "usedFor": [
      "mobile and Apple Silicon optimization",
      "embedded firmware and bootloaders",
      "cloud ARM64 server kernels",
      "compiler and OS study"
    ],
    "tagline": "Master AArch64 load-store architecture, AAPCS64 calling conventions, NEON SIMD, and weak memory ordering.",
    "lessonCount": 24
  },
  {
    "id": "bash",
    "name": "Bash",
    "family": "shell",
    "year": 1989,
    "creators": "Brian Fox and the GNU Project",
    "paradigms": [
      "command-oriented",
      "procedural",
      "pipeline"
    ],
    "typing": "strings by default, indexed/associative arrays, arithmetic contexts",
    "usedFor": [
      "Unix and Linux automation",
      "CI/CD and build orchestration",
      "container entrypoints and ops tooling",
      "text and log pipeline gluing"
    ],
    "tagline": "Compose Unix tools reliably while preserving arbitrary filenames, exit statuses, and process lifecycles.",
    "lessonCount": 24
  },
  {
    "id": "brainfuck",
    "name": "Brainfuck",
    "family": "esoteric",
    "year": 1993,
    "creators": "Urban Müller",
    "paradigms": [
      "esoteric",
      "imperative",
      "Turing-tape machine"
    ],
    "typing": "untyped (single array of unsigned bytes)",
    "usedFor": [
      "Turing-completeness & computability study",
      "compiler & JIT engineering benchmarks",
      "code-golf & mental models of minimal ISAs"
    ],
    "tagline": "Eight single-character commands on a raw byte tape—useless for production apps, yet one of the best playgrounds ever invented for mastering Turing machines, interpreters, IR optimization, and JIT compilers.",
    "lessonCount": 24
  },
  {
    "id": "c",
    "name": "C",
    "family": "systems",
    "year": 1972,
    "creators": "Dennis Ritchie",
    "paradigms": [
      "procedural",
      "structured",
      "imperative"
    ],
    "typing": "static, weak, explicit",
    "usedFor": [
      "operating system kernels",
      "embedded firmware",
      "compilers and language runtimes",
      "high-performance native libraries"
    ],
    "tagline": "Learn what a running program owes to its compiler, memory layout, and operating system.",
    "lessonCount": 24
  },
  {
    "id": "c-sharp",
    "name": "C#",
    "family": "dotnet",
    "year": 2000,
    "creators": "Anders Hejlsberg and Microsoft",
    "paradigms": [
      "object-oriented",
      "generic",
      "functional",
      "imperative"
    ],
    "typing": "static, strong, nominal, inferred, null-analyzed",
    "usedFor": [
      "high-throughput .NET backends and APIs",
      "cross-platform desktop and mobile apps",
      "Unity/Godot game development",
      "cloud-native microservices and tooling"
    ],
    "tagline": "Pair modern static typing, LINQ, and async/await with low-level Span<T>, SIMD, and Native AOT performance on .NET.",
    "lessonCount": 24
  },
  {
    "id": "cpp",
    "name": "C++",
    "family": "systems",
    "year": 1985,
    "creators": "Bjarne Stroustrup",
    "paradigms": [
      "generic",
      "object-oriented",
      "procedural",
      "functional"
    ],
    "typing": "static, nominal, inferred where requested",
    "usedFor": [
      "game engines and real-time graphics",
      "databases, browsers, and compilers",
      "low-latency finance and robotics",
      "numerical and native libraries"
    ],
    "tagline": "Build zero-overhead abstractions with deterministic RAII lifetimes and full control over memory layout.",
    "lessonCount": 24
  },
  {
    "id": "clojure",
    "name": "Clojure",
    "family": "jvm",
    "year": 2007,
    "creators": "Rich Hickey",
    "paradigms": [
      "functional",
      "data-oriented",
      "Lisp",
      "concurrent"
    ],
    "typing": "dynamic, strong (with optional spec/Malli schemas)",
    "usedFor": [
      "data-intensive JVM backends",
      "distributed analytics and stream processing",
      "interactive REPL-driven tooling and CLIs (Babashka)",
      "full-stack web apps with ClojureScript"
    ],
    "tagline": "Model evolving software as pure transformations over persistent, structurally shared data at a live REPL.",
    "lessonCount": 24
  },
  {
    "id": "cobol",
    "name": "COBOL",
    "family": "legacy",
    "year": 1959,
    "creators": "CODASYL Short Range Committee (inspired by Grace Hopper's FLOW-MATIC)",
    "paradigms": [
      "procedural",
      "record-oriented",
      "batch & transactional"
    ],
    "typing": "static, fixed-width picture-based decimal",
    "usedFor": [
      "core banking, payment clearing, and card settlement on IBM z/OS",
      "insurance policy administration and government payroll/tax engines",
      "high-throughput CICS online transactions and JCL overnight batch jobs",
      "mainframe modernization, DB2 integration, and hybrid-cloud API gateways"
    ],
    "tagline": "Process high-volume financial records with exact decimal arithmetic, copybook contracts, and z/OS CICS/JCL/DB2 rigor.",
    "lessonCount": 24
  },
  {
    "id": "common-lisp",
    "name": "Common Lisp",
    "family": "functional",
    "year": 1984,
    "creators": "ANSI X3J13 Committee (Guy L. Steele Jr., Kent Pitman, Richard P. Gabriel, et al.)",
    "paradigms": [
      "multi-paradigm",
      "functional",
      "object-oriented (CLOS)",
      "macro-based (homoiconic)"
    ],
    "typing": "dynamic, strong (with optional static SBCL compiler declarations)",
    "usedFor": [
      "symbolic computation, AI, and theorem provers",
      "interactive compilers and programmable CAD/audio engines",
      "high-speed numeric backends (SBCL native code)",
      "long-lived extensible image-based applications"
    ],
    "tagline": "Build, inspect, and evolve a live native-compiled image with macros, CLOS multiple dispatch, and restartable conditions.",
    "lessonCount": 24
  },
  {
    "id": "crystal",
    "name": "Crystal",
    "family": "systems",
    "year": 2014,
    "creators": "Ary Borenszweig, Juan Wajnerman, Brian Cardiff, and the Crystal community",
    "paradigms": [
      "object-oriented",
      "concurrent (CSP fibers)",
      "generic",
      "metaprogramming (macros)"
    ],
    "typing": "static, strong, globally inferred, union-typed, nil-safe",
    "usedFor": [
      "high-throughput native web APIs and microservices (Kemal, Lucky, Amber, Athena)",
      "fast standalone developer CLIs with Ruby-like readability and C-like speed",
      "network proxies, stream processors, and systems utilities",
      "wrapping C libraries cleanly without writing glue extensions"
    ],
    "tagline": "Enjoy Ruby-clean syntax with compile-time nil safety, union types, lightweight CSP fibers, and native LLVM performance.",
    "lessonCount": 24
  },
  {
    "id": "cuda",
    "name": "CUDA",
    "family": "systems",
    "year": 2007,
    "creators": "NVIDIA (Ian Buck and the CUDA engineering team)",
    "paradigms": [
      "data-parallel",
      "SIMT",
      "heterogeneous systems"
    ],
    "typing": "static, C++ host and device extensions",
    "usedFor": [
      "deep learning kernels",
      "scientific simulation",
      "image and signal processing",
      "GPU-accelerated databases and graphics"
    ],
    "tagline": "Harness thousands of GPU threads, on-chip shared SRAM, and Tensor Cores with hardware-level precision.",
    "lessonCount": 24
  },
  {
    "id": "dart",
    "name": "Dart",
    "family": "mobile",
    "year": 2011,
    "creators": "Lars Bak and Kasper Lund at Google",
    "paradigms": [
      "object-oriented",
      "functional",
      "asynchronous"
    ],
    "typing": "static, sound null-safe, inferred, reified generics",
    "usedFor": [
      "Flutter cross-platform apps (mobile, desktop, web)",
      "fast AOT CLI tools",
      "client SDKs and WebAssembly apps",
      "Dart backend services"
    ],
    "tagline": "Build responsive apps with sound null safety, Dart 3 records and sealed patterns, isolate parallelism, and native AOT/Wasm builds.",
    "lessonCount": 24
  },
  {
    "id": "elixir",
    "name": "Elixir",
    "family": "functional",
    "year": 2011,
    "creators": "José Valim",
    "paradigms": [
      "functional",
      "concurrent (actor model)",
      "fault-tolerant",
      "metaprogramming"
    ],
    "typing": "dynamic, strong (with gradual set-theoretic type checks)",
    "usedFor": [
      "fault-tolerant distributed backends",
      "real-time Phoenix LiveView web apps",
      "high-concurrency messaging and IoT pipelines",
      "embedded firmware (Nerves)"
    ],
    "tagline": "Build self-healing, soft-real-time distributed systems atop the battle-tested BEAM virtual machine.",
    "lessonCount": 24
  },
  {
    "id": "elm",
    "name": "Elm",
    "family": "web",
    "year": 2012,
    "creators": "Evan Czaplicki",
    "paradigms": [
      "purely functional",
      "declarative",
      "reactive"
    ],
    "typing": "static, strong, Hindley-Milner inferred",
    "usedFor": [
      "reliability-critical browser apps",
      "interactive dashboards and editors",
      "complex forms and workflow tools",
      "teaching pure functional UI architecture"
    ],
    "tagline": "Build browser applications with pure state transitions, exhaustive types, and virtually zero runtime exceptions.",
    "lessonCount": 24
  },
  {
    "id": "erlang",
    "name": "Erlang",
    "family": "functional",
    "year": 1986,
    "creators": "Joe Armstrong, Robert Virding, and Mike Williams (Ericsson CS Lab)",
    "paradigms": [
      "functional",
      "concurrent (actor model)",
      "fault-tolerant",
      "distributed"
    ],
    "typing": "dynamic, strong (with Dialyzer success typing)",
    "usedFor": [
      "telecom switches and 5G core networks",
      "message brokers (RabbitMQ, EMQX, VerneMQ)",
      "distributed databases (CouchDB, Riak)",
      "high-availability chat backends (WhatsApp)"
    ],
    "tagline": "Engineer nine-nines concurrent systems from isolated processes, explicit protocols, and OTP supervision trees.",
    "lessonCount": 24
  },
  {
    "id": "f-sharp",
    "name": "F#",
    "family": "dotnet",
    "year": 2005,
    "creators": "Don Syme and Microsoft Research",
    "paradigms": [
      "functional",
      "object-oriented",
      "concurrent",
      "type-safe domain modeling"
    ],
    "typing": "static, strong, Hindley-Milner inferred (with units of measure)",
    "usedFor": [
      "complex business domain modeling",
      "financial and quantitative analytics",
      "high-throughput .NET web services (Giraffe/ASP.NET)",
      "full-stack TypeScript/JS apps via Fable"
    ],
    "tagline": "Model business rules and physical dimensions with algebraic types backed by the speed and ecosystem of .NET.",
    "lessonCount": 24
  },
  {
    "id": "fortran",
    "name": "Fortran",
    "family": "scientific",
    "year": 1957,
    "creators": "John Backus and the IBM FORTRAN team (evolved through Fortran 90, 2008, 2018, and 2023)",
    "paradigms": [
      "imperative",
      "array-oriented",
      "parallel (PGAS/coarrays)",
      "modular",
      "object-oriented"
    ],
    "typing": "static, strong, explicit-kind",
    "usedFor": [
      "weather, climate, and atmospheric simulation",
      "computational fluid dynamics and quantum chemistry",
      "exascale HPC clusters with coarrays, OpenMP, and MPI",
      "foundational linear algebra libraries (BLAS, LAPACK, SciPy kernels)"
    ],
    "tagline": "Write multidimensional array math with built-in PGAS parallelism and near-metal HPC vectorization.",
    "lessonCount": 24
  },
  {
    "id": "gleam",
    "name": "Gleam",
    "family": "functional",
    "year": 2016,
    "creators": "Louis Pilfold",
    "paradigms": [
      "functional",
      "concurrent",
      "type-safe"
    ],
    "typing": "static, strong, Hindley-Milner inferred",
    "usedFor": [
      "fault-tolerant BEAM backends",
      "type-safe web services",
      "cross-target Erlang and JavaScript libraries",
      "browser SPAs with Lustre"
    ],
    "tagline": "Combine ML-grade static type safety and friendly compiler errors with the fault-tolerant Erlang BEAM runtime and JavaScript.",
    "lessonCount": 24
  },
  {
    "id": "go",
    "name": "Go",
    "family": "systems",
    "year": 2009,
    "creators": "Robert Griesemer, Rob Pike, and Ken Thompson",
    "paradigms": [
      "procedural",
      "concurrent",
      "imperative"
    ],
    "typing": "static, strong, structural (interfaces), inferred",
    "usedFor": [
      "cloud-native microservices and APIs",
      "DevOps and infrastructure tooling",
      "high-concurrency network proxies and brokers",
      "fast single-binary CLIs"
    ],
    "tagline": "Ship reliable, concurrent network services and single-binary tools with clarity and fast builds.",
    "lessonCount": 24
  },
  {
    "id": "groovy",
    "name": "Groovy",
    "family": "jvm",
    "year": 2003,
    "creators": "James Strachan, Bob McWhirter, Guillaume Laforge, Paul King, and the Apache Groovy community",
    "paradigms": [
      "object-oriented",
      "dynamic",
      "functional",
      "declarative (DSLs)"
    ],
    "typing": "optional: dynamic by default with @TypeChecked / @CompileStatic static mode",
    "usedFor": [
      "Gradle build automation, custom build plugins, and JVM tooling",
      "Spock specification testing for Java, Kotlin, and Groovy codebases",
      "Jenkins CI/CD pipelines and enterprise Shared Libraries",
      "embedded domain-specific languages (DSLs) and JVM scripting"
    ],
    "tagline": "Supercharge the JVM with concise closures, expressive Spock tests, Gradle/Jenkins DSLs, and optional @CompileStatic speed.",
    "lessonCount": 24
  },
  {
    "id": "haskell",
    "name": "Haskell",
    "family": "functional",
    "year": 1990,
    "creators": "Haskell Committee (Simon Peyton Jones, Paul Hudak, Philip Wadler, et al.)",
    "paradigms": [
      "purely functional",
      "lazy",
      "declarative"
    ],
    "typing": "static, strong, Hindley-Milner inferred, higher-kinded",
    "usedFor": [
      "compilers and static analyzers",
      "high-assurance backends",
      "parsers and DSLs",
      "formal verification and financial modeling"
    ],
    "tagline": "Make side effects explicit in types and reason about complex software like algebra.",
    "lessonCount": 24
  },
  {
    "id": "java",
    "name": "Java",
    "family": "jvm",
    "year": 1995,
    "creators": "James Gosling and the Sun Microsystems team",
    "paradigms": [
      "object-oriented",
      "generic",
      "imperative",
      "functional"
    ],
    "typing": "static, strong, nominal, local inference (var)",
    "usedFor": [
      "high-scale backend microservices",
      "distributed data systems (Kafka, Flink, Elasticsearch)",
      "financial and enterprise platforms",
      "developer tooling and Android"
    ],
    "tagline": "Build long-lived, observable services on a battle-tested JIT compiler and modern Virtual Threads.",
    "lessonCount": 24
  },
  {
    "id": "javascript",
    "name": "JavaScript",
    "family": "web",
    "year": 1995,
    "creators": "Brendan Eich",
    "paradigms": [
      "event-driven",
      "prototype-based",
      "functional",
      "imperative"
    ],
    "typing": "dynamic, weak (coercive)",
    "usedFor": [
      "interactive web applications",
      "Node.js, Deno, and Bun services",
      "edge workers and CLI tools",
      "browser extensions and desktop apps"
    ],
    "tagline": "Master the event loop, prototypes, and async streams powering both browsers and server runtimes.",
    "lessonCount": 24
  },
  {
    "id": "julia",
    "name": "Julia",
    "family": "scientific",
    "year": 2012,
    "creators": "Jeff Bezanson, Stefan Karpinski, Viral B. Shah, and Alan Edelman",
    "paradigms": [
      "multiple dispatch",
      "generic",
      "functional",
      "numerical"
    ],
    "typing": "dynamic with optional type annotations and LLVM specialization",
    "usedFor": [
      "scientific simulation and differential equations",
      "numerical linear algebra and optimization",
      "high-performance data science and ML",
      "solving the two-language problem"
    ],
    "tagline": "Write high-level generic math with multiple dispatch that compiles through LLVM to C-speed native code.",
    "lessonCount": 24
  },
  {
    "id": "kotlin",
    "name": "Kotlin",
    "family": "jvm",
    "year": 2011,
    "creators": "JetBrains",
    "paradigms": [
      "object-oriented",
      "functional",
      "multiplatform"
    ],
    "typing": "static, strong, inferred, null-safe",
    "usedFor": [
      "Android applications",
      "JVM backend services (Ktor, Spring)",
      "Kotlin Multiplatform libraries",
      "Gradle build DSLs"
    ],
    "tagline": "Combine sound null safety, expressive algebraic types, and structured coroutines across JVM and native targets.",
    "lessonCount": 24
  },
  {
    "id": "lua",
    "name": "Lua",
    "family": "scripting",
    "year": 1993,
    "creators": "Roberto Ierusalimschy, Luiz Henrique de Figueiredo, and Waldemar Celes",
    "paradigms": [
      "procedural",
      "functional",
      "prototype-based",
      "embeddable"
    ],
    "typing": "dynamic, strong (8 core types)",
    "usedFor": [
      "embedded game scripting (Love2D, Roblox, Defold)",
      "editor and server extensions (Neovim, Redis, Nginx/OpenResty)",
      "lightweight configuration DSLs",
      "high-speed C-embedded runtimes"
    ],
    "tagline": "Master a tiny, razor-fast register VM where tables, closures, metatables, and coroutines build any paradigm.",
    "lessonCount": 24
  },
  {
    "id": "matlab",
    "name": "MATLAB",
    "family": "scientific",
    "year": 1984,
    "creators": "Cleve Moler, Jack Little, and Steve Bangert",
    "paradigms": [
      "array-oriented",
      "numerical",
      "imperative",
      "object-oriented"
    ],
    "typing": "dynamic, array-based (double precision default)",
    "usedFor": [
      "signal and image processing",
      "control systems and robotics",
      "scientific linear algebra and PDE simulation",
      "embedded C/C++ algorithm prototyping"
    ],
    "tagline": "Express linear algebra, signal transforms, and differential equations directly as matrix mathematics.",
    "lessonCount": 24
  },
  {
    "id": "mojo",
    "name": "Mojo",
    "family": "systems",
    "year": 2023,
    "creators": "Chris Lattner, Tim Davis, and Modular",
    "paradigms": [
      "systems",
      "imperative",
      "generic",
      "metaprogramming",
      "data-parallel"
    ],
    "typing": "static, strong, parametric (with optional dynamic Python interop)",
    "usedFor": [
      "AI & ML kernels",
      "SIMD & GPU compute",
      "high-performance Python extensions",
      "systems programming"
    ],
    "tagline": "Combine familiar Python-like syntax with MLIR compilation, explicit value ownership, and first-class SIMD and GPU kernels.",
    "lessonCount": 24
  },
  {
    "id": "nim",
    "name": "Nim",
    "family": "systems",
    "year": 2008,
    "creators": "Andreas Rumpf and the Nim community",
    "paradigms": [
      "imperative",
      "systems",
      "metaprogramming (AST macros)",
      "functional",
      "generic"
    ],
    "typing": "static, strong, inferred, effect-tracked",
    "usedFor": [
      "fast standalone native CLIs, parsers, and developer utilities",
      "compilers, DSLs, and compile-time code generation via AST macros",
      "networking daemons, game engines, and C/C++ library wrappers",
      "cross-compiling compact binaries to Linux, Windows, macOS, JS, and embedded targets"
    ],
    "tagline": "Pair Python-like readability with Lisp-grade AST macros, deterministic ARC/ORC memory management, and direct C/C++ speed.",
    "lessonCount": 24
  },
  {
    "id": "objective-c",
    "name": "Objective-C",
    "family": "mobile",
    "year": 1984,
    "creators": "Brad Cox and Tom Love (evolved by NeXT and Apple for Cocoa/iOS/macOS)",
    "paradigms": [
      "object-oriented",
      "message-passing",
      "imperative",
      "reflective"
    ],
    "typing": "static C types + dynamic Smalltalk-style object dispatch",
    "usedFor": [
      "Apple core frameworks (Foundation, UIKit, AppKit, Core Audio)",
      "maintaining and modernizing large iOS and macOS Objective-C/Swift codebases",
      "bridging C and C++ engines (.mm Objective-C++) into Swift apps",
      "dynamic runtime tooling, profiling, and Apple SDK interoperability"
    ],
    "tagline": "Combine C's direct metal access with Smalltalk message passing, ARC, GCD, and deep Apple framework interoperability.",
    "lessonCount": 24
  },
  {
    "id": "ocaml",
    "name": "OCaml",
    "family": "functional",
    "year": 1996,
    "creators": "Xavier Leroy, Jérôme Vouillon, Damien Doligez, Didier Rémy, et al. (Inria)",
    "paradigms": [
      "functional",
      "modular",
      "imperative",
      "multicore concurrent"
    ],
    "typing": "static, strong, Hindley-Milner inferred (strict evaluation)",
    "usedFor": [
      "compilers, type checkers, and static analyzers (Coq, Semgrep, Hack, Flow)",
      "low-latency trading and financial systems",
      "high-assurance infrastructure and unikernels (MirageOS)",
      "theorem provers and formal verification"
    ],
    "tagline": "Combine Hindley-Milner inference, a world-class module system, native speed, and OCaml 5 multicore effects.",
    "lessonCount": 24
  },
  {
    "id": "pascal",
    "name": "Pascal",
    "family": "legacy",
    "year": 1970,
    "creators": "Niklaus Wirth (evolved into Object Pascal by Apple, Borland/Delphi, and the Free Pascal team)",
    "paradigms": [
      "structured",
      "procedural",
      "object-oriented (Object Pascal)",
      "generic"
    ],
    "typing": "static, strong, nominal",
    "usedFor": [
      "cross-platform native desktop apps with Free Pascal and Lazarus (LCL)",
      "long-lived industrial, medical, and enterprise Delphi Windows systems",
      "fast-compiling native CLIs, parsers, and tooling with zero runtime dependencies",
      "teaching structured programming, data structures, and compiler design"
    ],
    "tagline": "Combine Niklaus Wirth's crystal-clear structured types with modern Object Pascal, Lazarus native GUIs, and instant single-pass compilation.",
    "lessonCount": 24
  },
  {
    "id": "perl",
    "name": "Perl",
    "family": "scripting",
    "year": 1987,
    "creators": "Larry Wall",
    "paradigms": [
      "imperative",
      "functional",
      "object-oriented",
      "text-processing"
    ],
    "typing": "dynamic, context-sensitive (scalars, arrays, hashes)",
    "usedFor": [
      "text processing",
      "Unix automation",
      "bioinformatics",
      "legacy web and DevOps tooling"
    ],
    "tagline": "Turn messy text streams, binary records, and Unix glue tasks into concise, battle-tested scripts.",
    "lessonCount": 24
  },
  {
    "id": "php",
    "name": "PHP",
    "family": "web",
    "year": 1995,
    "creators": "Rasmus Lerdorf",
    "paradigms": [
      "object-oriented",
      "procedural",
      "functional"
    ],
    "typing": "dynamic with strict type declarations and static analysis (PHPStan/Psalm)",
    "usedFor": [
      "server-rendered web apps (Laravel, Symfony)",
      "REST and GraphQL web APIs",
      "content management and e-commerce platforms",
      "background workers and CLI tools"
    ],
    "tagline": "Build fast, strictly typed PHP 8 web services with Composer, PDO, static analysis, and battle-tested FPM or worker runtimes.",
    "lessonCount": 24
  },
  {
    "id": "powershell",
    "name": "PowerShell",
    "family": "shell",
    "year": 2006,
    "creators": "Jeffrey Snover and the Microsoft PowerShell team",
    "paradigms": [
      "pipeline-oriented",
      "object-oriented",
      "scripting",
      "imperative"
    ],
    "typing": "dynamic with strong optional .NET type constraints",
    "usedFor": [
      "cross-platform systems administration",
      "cloud and CI/CD automation",
      "structured reporting and auditing",
      "Windows/Linux fleet orchestration"
    ],
    "tagline": "Automate infrastructure by piping typed .NET objects between composable commands instead of scraping fragile text.",
    "lessonCount": 24
  },
  {
    "id": "prolog",
    "name": "Prolog",
    "family": "logic",
    "year": 1972,
    "creators": "Alain Colmerauer and Philippe Roussel",
    "paradigms": [
      "logic",
      "relational",
      "declarative"
    ],
    "typing": "dynamic, homoiconic term-based",
    "usedFor": [
      "constraint solving and scheduling",
      "parsers and natural language processing",
      "symbolic reasoning and knowledge graphs",
      "static analysis and rule engines"
    ],
    "tagline": "State logical relations and constraints declaratively, and let unification and backtracking search for every valid solution.",
    "lessonCount": 24
  },
  {
    "id": "python",
    "name": "Python",
    "family": "scripting",
    "year": 1991,
    "creators": "Guido van Rossum",
    "paradigms": [
      "object-oriented",
      "procedural",
      "functional",
      "imperative"
    ],
    "typing": "dynamic, strong, gradual (type hints)",
    "usedFor": [
      "backend services and APIs",
      "data engineering and machine learning",
      "automation and DevOps tooling",
      "scientific computing"
    ],
    "tagline": "Turn ideas into clean, testable tools by mastering Python's object model, protocols, and ecosystem.",
    "lessonCount": 24
  },
  {
    "id": "r",
    "name": "R",
    "family": "data",
    "year": 1993,
    "creators": "Ross Ihaka and Robert Gentleman",
    "paradigms": [
      "functional",
      "statistical",
      "vector-oriented"
    ],
    "typing": "dynamic, vector-oriented, copy-on-modify",
    "usedFor": [
      "statistical modeling and biostatistics",
      "exploratory data analysis and publication graphics",
      "reproducible scientific reports (Quarto)",
      "high-speed tabular analytics (data.table, DuckDB/Arrow)"
    ],
    "tagline": "Think in vectors, fit interpretable statistical models, and ship reproducible data pipelines and CRAN-grade packages.",
    "lessonCount": 24
  },
  {
    "id": "racket",
    "name": "Racket",
    "family": "functional",
    "year": 1995,
    "creators": "PLT research group led by Matthias Felleisen, Matthew Flatt, and Robert Bruce Findler",
    "paradigms": [
      "functional",
      "language-oriented",
      "multi-paradigm",
      "metaprogramming"
    ],
    "typing": "dynamic, strong, with gradual static typing via Typed Racket",
    "usedFor": [
      "domain-specific languages",
      "compilers and interpreters",
      "programming language research",
      "computer science education"
    ],
    "tagline": "Build custom languages whose syntax, type rules, and error messages fit the exact problem you are solving.",
    "lessonCount": 24
  },
  {
    "id": "ruby",
    "name": "Ruby",
    "family": "scripting",
    "year": 1995,
    "creators": "Yukihiro Matsumoto",
    "paradigms": [
      "object-oriented",
      "functional",
      "metaprogramming"
    ],
    "typing": "dynamic, strong, duck typed (optional RBS/Sorbet static checking)",
    "usedFor": [
      "web applications (Rails, Sinatra, Roda)",
      "developer CLIs and build tools (Homebrew, Bundler)",
      "automation and text pipelines",
      "high-productivity SaaS backends"
    ],
    "tagline": "Express clear domain models with pure objects, composable blocks, Enumerable pipelines, and YJIT-accelerated performance.",
    "lessonCount": 24
  },
  {
    "id": "rust",
    "name": "Rust",
    "family": "systems",
    "year": 2010,
    "creators": "Graydon Hoare and the Rust project",
    "paradigms": [
      "systems",
      "functional",
      "generic",
      "concurrent"
    ],
    "typing": "static, strong, affine (ownership), inferred",
    "usedFor": [
      "systems tools and CLIs",
      "high-throughput network services",
      "databases, browsers, and compilers",
      "WebAssembly and embedded firmware"
    ],
    "tagline": "Guarantee memory safety and data-race freedom at compile time with zero garbage-collector pauses.",
    "lessonCount": 24
  },
  {
    "id": "scala",
    "name": "Scala",
    "family": "jvm",
    "year": 2004,
    "creators": "Martin Odersky",
    "paradigms": [
      "functional",
      "object-oriented",
      "concurrent"
    ],
    "typing": "static, strong, inferred, higher-kinded",
    "usedFor": [
      "distributed data engineering",
      "concurrent backend services",
      "type-safe DSLs",
      "compilers and financial systems"
    ],
    "tagline": "Unify principled functional programming with JVM performance, expressive types, and scalable concurrency.",
    "lessonCount": 24
  },
  {
    "id": "smalltalk",
    "name": "Smalltalk",
    "family": "legacy",
    "year": 1972,
    "creators": "Alan Kay, Dan Ingalls, Adele Goldberg, and the Xerox PARC Learning Research Group",
    "paradigms": [
      "pure object-oriented",
      "message-passing",
      "reflective",
      "live image-based"
    ],
    "typing": "dynamic, strong",
    "usedFor": [
      "live moldable programming and software archaeology (Pharo, Glamorous Toolkit)",
      "rapid domain modeling, live debugging, and DSL environments",
      "high-throughput object databases and financial/logistics systems (GemStone/S, VAST)",
      "studying pure OOP, metaclasses, and JIT virtual machine design (Cog/Spur)"
    ],
    "tagline": "Enter a live object world where syntax fits on a postcard, control flow is message passing, and you edit code inside the debugger.",
    "lessonCount": 24
  },
  {
    "id": "solidity",
    "name": "Solidity",
    "family": "blockchain",
    "year": 2014,
    "creators": "Gavin Wood, Christian Reitwiessner, Alex Beregszaszi, and the Ethereum Foundation",
    "paradigms": [
      "contract-oriented",
      "object-oriented",
      "imperative"
    ],
    "typing": "static, strong, explicit",
    "usedFor": [
      "Ethereum & EVM smart contracts",
      "DeFi protocols",
      "DAOs & governance",
      "on-chain security auditing"
    ],
    "tagline": "Write deterministic, adversarially hardened smart contracts for the Ethereum Virtual Machine where every storage slot costs gas and every bug can lose real funds.",
    "lessonCount": 24
  },
  {
    "id": "sql",
    "name": "SQL",
    "family": "query",
    "year": 1974,
    "creators": "Donald D. Chamberlin and Raymond F. Boyce",
    "paradigms": [
      "declarative",
      "relational",
      "set-based"
    ],
    "typing": "static, schema-based, dialect-dependent",
    "usedFor": [
      "transactional OLTP backends",
      "analytical warehouses and BI",
      "embedded storage (SQLite, DuckDB)",
      "time-series and full-text search"
    ],
    "tagline": "State what data and invariants you want, and let the database optimizer plan how to retrieve it.",
    "lessonCount": 24
  },
  {
    "id": "swift",
    "name": "Swift",
    "family": "mobile",
    "year": 2014,
    "creators": "Chris Lattner and Apple",
    "paradigms": [
      "protocol-oriented",
      "object-oriented",
      "functional",
      "value-oriented"
    ],
    "typing": "static, strong, inferred, ownership-aware",
    "usedFor": [
      "iOS, macOS, and visionOS apps",
      "native cross-platform libraries",
      "high-efficiency Linux server services",
      "systems and C/C++ interop"
    ],
    "tagline": "Combine copy-on-write value semantics, data-race-safe actors, and ~Copyable ownership in a compiled native language.",
    "lessonCount": 24
  },
  {
    "id": "systemverilog",
    "name": "SystemVerilog",
    "family": "hardware",
    "year": 2002,
    "creators": "Accellera and IEEE 1800 Working Group",
    "paradigms": [
      "hardware description",
      "hardware verification",
      "concurrent",
      "object-oriented"
    ],
    "typing": "static, strong-optional (4-state & 2-state)",
    "usedFor": [
      "ASIC & SoC RTL design",
      "FPGA engineering",
      "formal verification (SVA)",
      "constrained-random UVM verification"
    ],
    "tagline": "The modern IEEE 1800 industry standard that upgrades Verilog RTL with strict synthesis-intent blocks, rich structs/interfaces, and full verification power.",
    "lessonCount": 24
  },
  {
    "id": "typescript",
    "name": "TypeScript",
    "family": "web",
    "year": 2012,
    "creators": "Anders Hejlsberg and Microsoft",
    "paradigms": [
      "object-oriented",
      "functional",
      "generic",
      "imperative"
    ],
    "typing": "static, structural, gradual, erasable",
    "usedFor": [
      "full-stack web applications",
      "type-safe SDKs and libraries",
      "large-scale JavaScript codebases",
      "developer tooling and CLIs"
    ],
    "tagline": "Encode JavaScript's runtime contracts in a structural type system that erases to zero overhead.",
    "lessonCount": 24
  },
  {
    "id": "verilog",
    "name": "Verilog",
    "family": "hardware",
    "year": 1984,
    "creators": "Phil Moorby, Prabhu Goel, Chi-Lai Huang, and Douglas Warmke",
    "paradigms": [
      "hardware description",
      "concurrent",
      "event-driven",
      "RTL"
    ],
    "typing": "static, weak, bit-vector oriented (4-state)",
    "usedFor": [
      "FPGA digital design",
      "ASIC RTL design",
      "hardware simulation",
      "soft-core CPUs"
    ],
    "tagline": "Describe parallel digital hardware—from logic gates to full RISC-V processors—that synthesizes directly onto real FPGAs and silicon.",
    "lessonCount": 24
  },
  {
    "id": "vhdl",
    "name": "VHDL",
    "family": "hardware",
    "year": 1983,
    "creators": "US Department of Defense VHSIC Program (Intermetrics, IBM, Texas Instruments)",
    "paradigms": [
      "hardware description",
      "concurrent",
      "strongly typed",
      "RTL"
    ],
    "typing": "static, very strong, explicit conversions",
    "usedFor": [
      "aerospace & defense FPGAs",
      "safety-critical ASIC/FPGA RTL",
      "telecom hardware",
      "European silicon & research"
    ],
    "tagline": "Catch width, sign, and interface bugs at compile time with an Ada-inspired hardware description language trusted in safety-critical FPGAs.",
    "lessonCount": 24
  },
  {
    "id": "visual-basic",
    "name": "Visual Basic",
    "family": "dotnet",
    "year": 1991,
    "creators": "Alan Cooper and Microsoft (re-architected for .NET as VB.NET in 2002)",
    "paradigms": [
      "object-oriented",
      "event-driven",
      "imperative",
      "declarative (LINQ/XML)"
    ],
    "typing": "static, strong (with Option Strict On); optional late binding",
    "usedFor": [
      "enterprise Windows Forms and WPF line-of-business desktop systems",
      "maintaining and modernizing .NET Framework estates onto .NET 8+",
      "mixed-language C#/VB.NET solutions sharing the full .NET BCL",
      "COM/Office automation wrappers and rapid internal financial tooling"
    ],
    "tagline": "Build and modernize readable, strongly typed .NET applications with LINQ, native XML literals, events, and seamless C# interop.",
    "lessonCount": 24
  },
  {
    "id": "webassembly",
    "name": "WebAssembly",
    "family": "web",
    "year": 2017,
    "creators": "W3C WebAssembly Community Group (Luke Wagner, Andreas Rossberg, Ben Titzer, Alon Zakai, and browser teams)",
    "paradigms": [
      "stack-machine",
      "bytecode",
      "portable compilation target",
      "sandboxed"
    ],
    "typing": "static, strong, low-level numeric & reference types",
    "usedFor": [
      "near-native browser compute",
      "sandboxed plugin systems",
      "edge & serverless runtimes (WASI)",
      "portable C/C++/Rust/Zig libraries"
    ],
    "tagline": "A compact, formally specified, sandboxed binary instruction format that runs near-native code safely across browsers, servers, and plugin hosts.",
    "lessonCount": 24
  },
  {
    "id": "x86-assembly",
    "name": "x86 assembly",
    "family": "systems",
    "year": 1978,
    "creators": "Intel (and AMD for x86-64)",
    "paradigms": [
      "imperative",
      "low-level"
    ],
    "typing": "untyped machine words with explicit operand widths",
    "usedFor": [
      "OS kernels and bootloaders",
      "SIMD media and crypto kernels",
      "compiler backends and JITs",
      "reverse engineering and debugging"
    ],
    "tagline": "Trace how an x86-64 processor turns register values, flags, and memory operands into machine execution.",
    "lessonCount": 24
  },
  {
    "id": "zig",
    "name": "Zig",
    "family": "systems",
    "year": 2016,
    "creators": "Andrew Kelley and the Zig Software Foundation",
    "paradigms": [
      "systems",
      "imperative",
      "generic (comptime)",
      "data-oriented"
    ],
    "typing": "static, strong, explicit conversions, comptime-duck-typed",
    "usedFor": [
      "systems tools and native libraries",
      "cross-compilation and C/C++ toolchains",
      "embedded firmware and OS kernels",
      "high-performance databases and game engines"
    ],
    "tagline": "Control every allocation, failure path, and compile-time decision with zero hidden control flow.",
    "lessonCount": 24
  }
]
