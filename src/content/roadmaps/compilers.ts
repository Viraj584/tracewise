import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: 'compilers',
  title: 'Compiler engineering',
  summary:
    'Design and implement frontends, type checkers, SSA intermediate representations, optimizers, virtual machines, and native code generators with crisp diagnostics.',
  visual: 'compile-pipeline',
  outcome: 'Compiler engineer, language runtime engineer, or developer tools engineer',
  nodes: [
    {
      "id": "compiler-implementation-language",
      "title": "Implementation language (Rust, C++, or OCaml)",
      "level": "foundation",
      "summary": "Compilers manipulate recursive trees, symbol tables, and graphs at high speed. Mastering algebraic data types / enums, pattern matching, ownership or manual memory management, and Arena allocation in Rust, C++, or OCaml makes lexers, parsers, and IR passes clean and fast.",
      "topics": [
        "Tagged unions / enums and exhaustive pattern matching for AST and IR nodes",
        "Memory management: ownership & arenas (Rust), RAII/pointers (C++), or immutable ASTs (OCaml)",
        "String interning, hash maps, bitsets, and graph representations",
        "Snapshot testing and fuzzing compiler frontends"
      ],
      "dependsOn": [],
      "languages": [
        "rust",
        "cpp",
        "ocaml",
        "c"
      ],
      "resources": [
        {
          "title": "The Rust Programming Language",
          "kind": "book",
          "url": "https://doc.rust-lang.org/book/",
          "free": true
        },
        {
          "title": "cppreference.com",
          "kind": "docs",
          "url": "https://en.cppreference.com/",
          "free": true
        }
      ]
    },
    {
      id: 'formal-languages-automata',
      title: 'Regular languages, DFAs & CFGs',
      level: 'foundation',
      summary:
        'Compiler frontends rest on formal language theory: regular languages describe lexical tokens, while Context-Free Grammars (CFGs) describe nested program syntax. Understanding NFAs, DFAs, ambiguity, left recursion, and the Chomsky hierarchy explains why regexes cannot parse nested expressions and how parser generators resolve shift/reduce conflicts. Writing an ambiguous grammar for if-else statements or binary operators leads to silent mis-parses and fragile ad-hoc hacks.',
      topics: [
        'Regular expressions, Thompson NFA construction, subset construction to DFAs, and DFA minimization',
        'Context-Free Grammars (BNF/EBNF), derivations, parse trees, and grammar ambiguity (dangling else)',
        'Encoding operator precedence and left/right associativity cleanly in grammar productions',
        'Left recursion elimination, FIRST/FOLLOW sets, and the boundaries between LL(k) and LR(1)/LALR(1)',
      ],
      dependsOn: [],
      languages: ['rust', 'c', 'cpp', 'ocaml'],
      resources: [
        {
          title: 'Stanford CS143: Compilers (Course Materials)',
          kind: 'course',
          url: 'https://web.stanford.edu/class/cs143/',
          free: true,
          note: 'Classic compiler course lectures covering lexing, parsing, semantics, and codegen.',
        },
      ],
    },
    {
      id: 'lexical-analysis-spans',
      title: 'Lexing, source spans & interning',
      level: 'foundation',
      summary:
        'A lexer (scanner) turns a raw UTF-8 byte stream into typed tokens while recording exact byte offsets (spans) for downstream error reporting. Pairing longest-match scanning with string interning lets the rest of the compiler compare identifiers in O(1) integer equality instead of allocating and hashing strings repeatedly. Forgetting to preserve byte spans or mishandling nested block comments and escaped string literals ruins diagnostic accuracy across every later phase.',
      topics: [
        'Hand-written single-pass scanners vs generated table-driven lexers (Flex, re2c, Logos)',
        'Longest-match (maximal munch) rule, keyword lookup, and Unicode/UTF-8 identifier handling',
        'Compact source spans (file ID + byte start/end) and lazy line/column tables for diagnostics',
        'String interning (symbol pools) and arena allocation to avoid per-token heap overhead',
      ],
      dependsOn: ['compiler-implementation-language', 'formal-languages-automata'],
      languages: ['rust', 'c', 'cpp'],
      resources: [
        {
          title: 'Crafting Interpreters: Scanning (Free Web Edition)',
          kind: 'book',
          author: 'Robert Nystrom',
          url: 'https://craftinginterpreters.com/scanning.html',
          free: true,
          note: 'Clear, practical walkthrough of hand-written lexing and error handling.',
        },
      ],
    },
    {
      id: 'parsing-recursive-descent-pratt',
      title: 'Recursive descent, Pratt & LR parsing',
      level: 'foundation',
      summary:
        'Real-world production compilers (Clang, rustc, Go, V8) almost universally combine hand-written recursive descent for statements and declarations with Pratt (top-down operator precedence) parsing for expressions. Understanding both recursive descent/Pratt and bottom-up LR(1)/LALR parsing lets you control error messages precisely and evaluate parser generators (Bison, Menhir, Tree-sitter) honestly. Reaching straight for a naive recursive-descent grammar with left recursion causes infinite stack overflows on the very first expression.',
      topics: [
        'Hand-written recursive descent for statements, blocks, and type declarations',
        'Pratt parsing (top-down operator precedence) using left/right binding power tables',
        'Bottom-up shift-reduce parsing: LR(0), SLR, LALR(1), and resolving shift/reduce conflicts',
        'Parsing tricky real-world syntax: generic angle brackets (`>>`), offside indentation, and semicolons',
      ],
      dependsOn: ['lexical-analysis-spans'],
      languages: ['rust', 'c', 'cpp', 'ocaml'],
      resources: [
        {
          title: 'Simple but Powerful Pratt Parsing',
          kind: 'article',
          author: 'Aleksey Kladov (matklad)',
          url: 'https://matklad.github.io/2020/04/13/simple-but-powerful-pratt-parsing.html',
          free: true,
          note: 'Concise, idiomatic derivation of Pratt parsing from the creator of rust-analyzer.',
        },
        {
          title: 'Crafting Interpreters: Parsing Expressions',
          kind: 'book',
          author: 'Robert Nystrom',
          url: 'https://craftinginterpreters.com/parsing-expressions.html',
          free: true,
        },
      ],
    },
    {
      id: 'ast-diagnostics-recovery',
      title: 'AST design, recovery & diagnostics',
      level: 'foundation',
      summary:
        'The Abstract Syntax Tree (AST) or Concrete Syntax Tree (CST) is the primary data structure shared by every frontend pass, formatter, and IDE tool. Designing typed arena-allocated AST nodes with explicit Error sentinel nodes and synchronization-point recovery allows your compiler to report ten genuine mistakes in a single pass instead of bailing out on the first missing semicolon. Throwing an exception on the first syntax error makes a compiler painful to use and unusable in editors.',
      topics: [
        'AST vs lossless Concrete Syntax Trees (CST / Red-Green trees like Roslyn and rust-analyzer)',
        'Arena/slab-indexed node representation for cache locality and compact NodeId handles',
        'Panic-mode synchronization, token insertion/deletion recovery, and poisoned Error AST nodes',
        'Multi-span source diagnostics with underlined labels, notes, and actionable fix suggestions',
      ],
      dependsOn: ['parsing-recursive-descent-pratt'],
      languages: ['rust', 'cpp', 'ocaml'],
      resources: [
        {
          title: 'rustc-dev-guide: Diagnostics & Errors',
          kind: 'docs',
          url: 'https://rustc-dev-guide.rust-lang.org/diagnostics.html',
          free: true,
          note: 'Real-world design principles behind Rust’s industry-leading compiler error messages.',
        },
      ],
    },
    {
      id: 'name-resolution-scopes',
      title: 'Symbol tables, scopes & modules',
      level: 'core',
      summary:
        'Name resolution binds every identifier reference to its exact declaration across nested blocks, lexical closures, imports, and mutually recursive functions. Separating lexical scope chains, visibility rules, and module dependency graphs turns string names into stable SymbolIds before type checking begins. Confusing declaration order with evaluation order—or failing to distinguish shadowed locals from captured outer variables—creates subtle miscompilations in closures.',
      topics: [
        'Lexical scoping, nested environment chains, variable shadowing, and duplicate declaration checks',
        'Two-pass item collection for mutually recursive functions, structs, and methods',
        'Module graphs, import/export namespaces, visibility rules, and cycle detection',
        'Resolving lexical captures (upvalues) and distinguishing local slots from free variables',
      ],
      dependsOn: ['ast-diagnostics-recovery'],
      languages: ['rust', 'cpp', 'ocaml'],
      resources: [
        {
          title: 'Crafting Interpreters: Resolving and Binding',
          kind: 'book',
          author: 'Robert Nystrom',
          url: 'https://craftinginterpreters.com/resolving-and-binding.html',
          free: true,
        },
      ],
    },
    {
      id: 'type-checking-systems',
      title: 'Type systems, subtyping & generics',
      level: 'core',
      summary:
        'A static type checker proves at compile time that operations receive valid values, lays out memory sizes deterministically, and guides overload or trait dispatch. Implementing bidirectional type checking, algebraic data types with exhaustiveness checking, and parametric polymorphism (monomorphization vs type erasure) forms the semantic heart of a modern language. Ignoring variance (covariance vs contravariance) in generic mutable containers quietly breaks type soundness.',
      topics: [
        'Static vs dynamic, nominal vs structural typing, and bidirectional type checking (synth vs check)',
        'Algebraic data types (structs, tagged unions), pattern-match exhaustiveness, and definite assignment',
        'Parametric polymorphism: C++/Rust monomorphization vs Java/OCaml boxed erasure trade-offs',
        'Subtyping, variance (covariant, contravariant, invariant), and traits/typeclasses/interfaces',
        'Propagating Error types quietly to prevent cascading false-positive type errors',
      ],
      dependsOn: ['name-resolution-scopes'],
      languages: ['rust', 'ocaml', 'haskell', 'cpp'],
      resources: [
        {
          title: 'rustc-dev-guide: Type Checking',
          kind: 'docs',
          url: 'https://rustc-dev-guide.rust-lang.org/type-checking.html',
          free: true,
        },
      ],
    },
    {
      id: 'tree-walk-interpreters',
      title: 'Tree-walk evaluation & closures',
      level: 'core',
      summary:
        'Building a tree-walk interpreter directly over your resolved AST gives you an executable reference oracle in days, letting you validate language semantics long before writing a code generator. Implementing environments, first-class closures, lexical captures, and tail-call behavior clarifies evaluation order and value representation immediately. Relying on a naive interpreter as a final runtime without measuring pointer-chasing overhead hides 10–50x performance gaps compared to bytecode or native code.',
      topics: [
        'Big-step AST evaluation, value tagging, and reference vs value semantics',
        'Closures, environment frames, and mutable upvalue capture across returning functions',
        'Control-flow transfer (break, continue, return, exceptions) and evaluation-order guarantees',
        'Using the tree-walk interpreter as a differential testing oracle for your compiler backend',
      ],
      dependsOn: ['name-resolution-scopes'],
      languages: ['rust', 'c', 'ocaml'],
      resources: [
        {
          title: 'Crafting Interpreters: Evaluating Expressions & Functions',
          kind: 'book',
          author: 'Robert Nystrom',
          url: 'https://craftinginterpreters.com/evaluating-expressions.html',
          free: true,
        },
      ],
    },
    {
      id: 'bytecode-vm-design',
      title: 'Bytecode ISAs & virtual machines',
      level: 'core',
      summary:
        'Languages like Python, Lua, Ruby, Erlang, Java, and WebAssembly compile source code into compact bytecode executed by a virtual machine. Designing a stack-based or register-based bytecode ISA, compiling control flow into jump offsets, and tuning the dispatch loop (computed goto / direct threading, NaN-boxing) dramatically improves locality and speed. Ignoring stack-height invariants or failing to provide a readable bytecode disassembler turns VM debugging into guesswork.',
      topics: [
        'Stack-based VMs (JVM, CPython, Wasm) vs register-based VMs (Lua 5, Dalvik/ART)',
        'Lowering structured control flow (if/while/short-circuit &&) into jump/patch bytecode sequences',
        'Compact value representations: tagged unions, pointer tagging, and IEEE-754 NaN-boxing',
        'Dispatch loop performance: switch loop vs computed goto (direct threading) and superinstructions',
        'Constant pools, call-frame stacks, closures/upvalues, and writing a bytecode disassembler',
      ],
      dependsOn: ['type-checking-systems', 'tree-walk-interpreters'],
      languages: ['c', 'rust', 'cpp'],
      resources: [
        {
          title: 'Crafting Interpreters: A Bytecode Virtual Machine (clox)',
          kind: 'book',
          author: 'Robert Nystrom',
          url: 'https://craftinginterpreters.com/a-bytecode-virtual-machine.html',
          free: true,
          note: 'Complete C implementation of a bytecode compiler, VM, closures, and mark-sweep GC.',
        },
      ],
    },
    {
      id: 'ir-design-cfg',
      title: 'Intermediate representations & CFGs',
      level: 'core',
      summary:
        'Optimizing directly on an AST is clumsy because high-level constructs mix control flow, implicit coercions, and evaluation order. Lowering the typed AST into a linear three-address Intermediate Representation (IR) partitioned into Basic Blocks forming a Control-Flow Graph (CFG) decouples source languages from target CPUs. Failing to write an IR verifier pass that runs after every transformation lets invalid IR silently corrupt code generation ten passes later.',
      topics: [
        'High-level IR (HIR/MIR) vs mid-level three-address CFG IR vs low-level machine IR',
        'Basic blocks, single-entry/single-exit invariants, explicit terminators (br, condbr, ret), and CFG edges',
        'Lowering nested expressions, short-circuit logic, and struct/array addressing (GEP) to flat IR',
        'Writing a strict IR verifier checking types, block terminators, and use-def validity after every pass',
      ],
      dependsOn: ['type-checking-systems'],
      languages: ['rust', 'cpp', 'c'],
      resources: [
        {
          title: 'LLVM Language Reference Manual',
          kind: 'docs',
          url: 'https://llvm.org/docs/LangRef.html',
          free: true,
          note: 'Authoritative specification of a production typed SSA intermediate representation.',
        },
      ],
    },
    {
      id: 'abi-calling-conventions',
      title: 'Stack frames, ABIs & calling conventions',
      level: 'core',
      summary:
        'Compiled functions must agree to the exact byte on how arguments are passed, which CPU registers must be preserved, how structs are padded, and how the stack is aligned. Mastering System V AMD64, Windows x64, and AAPCS64 (ARM64) calling conventions allows your generated assembly to interoperate directly with C libraries and OS syscalls. Violating 16-byte stack alignment on x86-64 before calling libc causes mysterious SIGSEGV crashes inside SIMD instructions like movaps.',
      topics: [
        'Data layout: struct alignment, padding, endianness, and C ABI struct passing (registers vs sret)',
        'Calling conventions: System V AMD64, Windows x64, and ARM64 AAPCS64',
        'Caller-saved (volatile) vs callee-saved (non-volatile) registers and red-zone rules',
        'Function prologues, epilogues, frame pointers, 16-byte stack alignment, and tail-call optimization',
      ],
      dependsOn: ['ir-design-cfg'],
      languages: ['c', 'x86-assembly', 'arm-assembly', 'rust'],
      resources: [
        {
          title: 'System V Application Binary Interface (x86-64 Supplement)',
          kind: 'docs',
          url: 'https://gitlab.com/x86-psABIs/x86-64-ABI',
          free: true,
          note: 'Official specification for Linux/BSD/macOS x86-64 register usage, stack alignment, and ELF.',
        },
      ],
    },
    {
      id: 'type-inference-hindley-milner',
      title: 'Constraint solving & Hindley-Milner',
      level: 'advanced',
      optional: true,
      summary:
        'Languages like Haskell, OCaml, and Rust let developers omit most local type annotations while retaining full static soundness through constraint generation and unification. Implementing Algorithm W or constraint-based Hindley-Milner inference with let-polymorphism, occurs checks, and trait/typeclass resolution turns type theory into clean, compact code. Omitting the occurs check allows infinite self-referential types (`a = List<a>`) that loop forever, while mutability without the value restriction breaks soundness.',
      topics: [
        'Type variables, substitutions, Robinson unification, and the occurs check',
        'Algorithm W vs decoupled constraint generation and union-find solving',
        'Let-polymorphism, generalization/instantiation, and the value restriction for mutable refs',
        'Bidirectional inference for higher-rank types, trait bounds, and clear unification error spans',
      ],
      dependsOn: ['type-checking-systems'],
      languages: ['ocaml', 'haskell', 'rust'],
      resources: [
        {
          title: 'Cornell CS 3110: Hindley-Milner Type Inference',
          kind: 'docs',
          url: 'https://cs3110.github.io/textbook/chapters/interp/inference.html',
          free: true,
        },
      ],
    },
    {
      id: 'ssa-construction-dominance',
      title: 'Dominance frontiers & SSA form',
      level: 'advanced',
      summary:
        'Static Single Assignment (SSA) form requires every virtual register to be defined at exactly one program point, merging diverging control-flow paths via phi nodes or block parameters. Computing dominator trees and dominance frontiers (Cytron et al. or Braun et al.) makes sparse dataflow optimizations like constant propagation and dead-code elimination dramatically simpler and faster. Mishandling critical edges or parallel copy semantics during SSA destruction (out-of-SSA) causes subtle lost-copy bugs in loops.',
      topics: [
        'Dominator trees (Cooper-Harvey-Kennedy iterative algorithm) and dominance frontiers',
        'SSA construction: Cytron mem2reg phi-placement vs Braun on-the-fly SSA construction',
        'Phi nodes (LLVM) vs basic-block parameters (MLIR, Cranelift, Swift SIL)',
        'SSA destruction: critical edge splitting, lost-copy / swap problems, and parallel copy lowering',
      ],
      dependsOn: ['ir-design-cfg'],
      languages: ['rust', 'cpp', 'c'],
      resources: [
        {
          title: 'Cornell CS 6120: Advanced Compilers (Self-Guided Online Course)',
          kind: 'course',
          author: 'Adrian Sampson',
          url: 'https://www.cs.cornell.edu/courses/cs6120/2020fa/self-guided/',
          free: true,
          note: 'Outstanding open course with Bril IR covering CFGs, dataflow, SSA, and LLVM passes.',
        },
      ],
    },
    {
      id: 'dataflow-local-global-opts',
      title: 'Dataflow analysis & scalar opts',
      level: 'advanced',
      summary:
        'Once IR is in SSA form, formal dataflow frameworks (monotone lattices and worklist fixpoint solvers) let you prove properties about every path in a function safely. Implementing Sparse Conditional Constant Propagation (SCCP), Global Value Numbering (GVN), Dead Code Elimination (DCE), and function inlining removes huge amounts of abstraction overhead automatically. Writing peephole rewrites without accounting for signed overflow, floating-point NaN/negative-zero, or poison/undef semantics introduces silent miscompilations.',
      topics: [
        'Dataflow framework: lattices, transfer functions, meet operators, and forward/backward worklists',
        'Local and global passes: constant folding, algebraic simplification, SCCP, GVN, and DCE',
        'Control-flow simplification: dead block removal, jump threading, and tail-call detection',
        'Interprocedural optimization: call graphs, inlining heuristics, and escape analysis',
        'Soundness hazards: IEEE-754 floating-point edge cases, UB, undef, and poison values',
      ],
      dependsOn: ['ssa-construction-dominance'],
      languages: ['rust', 'cpp'],
      resources: [
        {
          title: 'Cornell CS 6120: Data Flow Analysis & Optimizations',
          kind: 'course',
          url: 'https://www.cs.cornell.edu/courses/cs6120/2020fa/lesson/4/',
          free: true,
        },
      ],
    },
    {
      id: 'loop-memory-optimizations',
      title: 'Loop opts, alias analysis & SIMD',
      level: 'advanced',
      summary:
        'Programs spend the majority of their runtime inside inner loops, where hoisting invariants and auto-vectorizing into SIMD registers yield 4x to 16x speedups. Doing so safely requires natural loop detection, Scalar Evolution (SCEV), and alias analysis proving that two pointers cannot overlap in memory. Hoisting a load out of a loop when an aliased store might mutate that address—or hoisting a trapping division past a guard—breaks program correctness.',
      topics: [
        'Natural loops via back-edges, loop preheaders, Loop-Invariant Code Motion (LICM), and strength reduction',
        'Alias analysis: type-based (TBAA), Andersen/Steensgaard points-to analysis, and C restrict / Rust noalias',
        'Loop transformations: unrolling, loop-invariant bounds check elimination, tiling, and interchange',
        'Auto-vectorization: loop vectorization vs SLP vectorization targeting AVX2/AVX-512 and ARM NEON',
      ],
      dependsOn: ['dataflow-local-global-opts'],
      languages: ['cpp', 'rust'],
      resources: [
        {
          title: 'LLVM Documentation: Alias Analysis Infrastructure',
          kind: 'docs',
          url: 'https://llvm.org/docs/AliasAnalysis.html',
          free: true,
        },
      ],
    },
    {
      id: 'instruction-selection-scheduling',
      title: 'Instruction selection & scheduling',
      level: 'advanced',
      summary:
        'Instruction selection bridges target-independent SSA IR and concrete CPU opcodes like x86-64 `lea`, ARM64 fused multiply-add, or addressing modes with scaled offsets. Techniques like maximal-munch tree covering, dynamic-programming BURS, SelectionDAG, or Isle/GlobalISel map IR graphs onto legal machine instructions while scheduling reorders independent instructions to hide pipeline latency. Ignoring operand constraints (such as x86-64 `idiv` forcing `rax`/`rdx` or two-address destructive ops) causes broken encodings during register allocation.',
      topics: [
        'Tree/DAG pattern matching: maximal munch, BURS dynamic programming, and rule-based ISel (ISLE/TableGen)',
        'Legalizing unsupported types and operations (e.g., 128-bit math or wide vectors)',
        'Two-address vs three-address ISAs and fixed-register instruction constraints (shifts, divides, calls)',
        'List scheduling on data-dependency DAGs to hide load/multiply latencies without blowing register pressure',
      ],
      dependsOn: ['ssa-construction-dominance', 'abi-calling-conventions'],
      languages: ['rust', 'cpp', 'x86-assembly', 'arm-assembly'],
      resources: [
        {
          title: 'LLVM Documentation: The LLVM Target-Independent Code Generator',
          kind: 'docs',
          url: 'https://llvm.org/docs/CodeGenerator.html',
          free: true,
          note: 'Detailed architectural map from IR through ISel, scheduling, regalloc, and MC emission.',
        },
      ],
    },
    {
      id: 'register-allocation',
      title: 'Liveness, graph coloring & linear scan',
      level: 'advanced',
      summary:
        'Real CPUs provide only 16 to 32 general-purpose registers, while SSA functions may hold hundreds of virtual values simultaneously. Computing live ranges via backward liveness analysis and assigning physical registers via Chaitin-Briggs graph coloring, iterated register coalescing, or Poletto-Sarkar linear scan balances compile speed against spill code quality. Poor spill placement inside hot inner loops—or failing to model caller-saved clobbers across function calls—wrecks generated code performance and correctness.',
      topics: [
        'Backward liveness analysis, live-in/live-out sets, and live-interval holes',
        'Interference graphs, Chaitin-Briggs graph coloring, coalescing, and rematerialization',
        'Linear scan register allocation (fast JITs) vs SSA-based register allocation and regalloc2',
        'Spill-slot coloring, loop-weighted spill heuristics, and call-site register clobber handling',
      ],
      dependsOn: ['instruction-selection-scheduling', 'dataflow-local-global-opts'],
      languages: ['rust', 'cpp'],
      resources: [
        {
          title: 'Cranelift / regalloc2 Design Documentation',
          kind: 'docs',
          url: 'https://github.com/bytecodealliance/regalloc2/blob/main/doc/DESIGN.md',
          free: true,
          note: 'Modern production explanation of backtracking linear/interval register allocation.',
        },
      ],
    },
    {
      id: 'runtime-gc-exceptions',
      title: 'Runtime systems, GC & unwinding',
      level: 'advanced',
      summary:
        'A language is half compiler and half runtime: garbage collection, stack unwinding, green threads, and dynamic dispatch all require tight cooperation between generated code and runtime libraries. Understanding precise stack maps, generational tracing collectors, tri-color incremental marking, write barriers, and zero-cost DWARF exception tables lets you build complete managed or hybrid runtimes. Missing a single GC root on the stack or forgetting a write barrier under generational collection causes non-deterministic heap corruption hours into execution.',
      topics: [
        'Memory management strategies: reference counting (cycle issues), mark-sweep, copying Cheney, and generational GC',
        'Precise vs conservative root scanning, compiler-emitted safepoints, stack maps, and write barriers',
        'Dynamic dispatch: vtables, fat pointers, interface tables, and runtime type information (RTTI)',
        'Zero-cost exception handling and panic unwinding via DWARF `.eh_frame` tables',
      ],
      dependsOn: ['bytecode-vm-design', 'abi-calling-conventions'],
      languages: ['c', 'rust', 'cpp'],
      resources: [
        {
          title: 'Crafting Interpreters: Garbage Collection',
          kind: 'book',
          author: 'Robert Nystrom',
          url: 'https://craftinginterpreters.com/garbage-collection.html',
          free: true,
        },
      ],
    },
    {
      id: 'llvm-mlir-ecosystems',
      title: 'LLVM, Cranelift & MLIR backends',
      level: 'expert',
      summary:
        'Production language teams rarely write x86, ARM, and RISC-V backends from scratch unless compile latency or specialization demands it. Mastering LLVM’s pass pipeline (New Pass Manager), Cranelift for fast JIT/Wasm codegen, and MLIR’s multi-level dialects for domain-specific compilers (AI, GPUs, hardware) lets you leverage decades of target engineering. Treating LLVM as a magic optimizer without feeding clean `noalias`, `noundef`, and well-structured IR leaves massive speedups and compile-time savings on the table.',
      topics: [
        'Targeting LLVM via C++/Rust bindings (inkwell) and inspecting pass effects with `opt` and `llc`',
        'Writing custom LLVM New Pass Manager analysis and transformation passes',
        'Multi-Level IR (MLIR): custom dialects, progressive lowering, and affine/linalg transforms',
        'Evaluating backends: LLVM (peak throughput) vs Cranelift (fast compilation & Wasm/JIT safety)',
      ],
      dependsOn: ['loop-memory-optimizations', 'register-allocation'],
      languages: ['cpp', 'rust'],
      resources: [
        {
          title: 'LLVM Tutorial: My First Language Frontend (Kaleidoscope)',
          kind: 'docs',
          url: 'https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/index.html',
          free: true,
        },
        {
          title: 'MLIR Official Documentation & Toy Tutorial',
          kind: 'docs',
          url: 'https://mlir.llvm.org/docs/Tutorials/Toy/',
          free: true,
        },
      ],
    },
    {
      id: 'object-files-linking-debug',
      title: 'ELF/Mach-O, linkers & DWARF debug',
      level: 'expert',
      summary:
        'Emitting assembly is not the finish line: a real toolchain encodes machine instructions into relocatable object files (ELF, Mach-O, COFF), links symbols across compilation units, and emits DWARF debug info so GDB and LLDB can step through source lines. Understanding sections (`.text`, `.rodata`, `.data`, `.bss`), relocations, GOT/PLT dynamic linking, and Link-Time Optimization (LTO) demystifies every cryptic linker error. Skipping DWARF line tables and `.eh_frame` metadata leaves users unable to profile or debug binaries compiled with your language.',
      topics: [
        'Machine code encoding (x86-64 ModR/M/REX, fixed-width ARM64/RISC-V) and object formats (ELF/Mach-O/PE)',
        'Sections, symbol tables, relocation patching, static archives, and dynamic linking (GOT/PLT, PIC)',
        'Link-Time Optimization (Full LTO vs ThinLTO) and modern fast linkers (`lld`, `mold`)',
        'Emitting DWARF line/variable info and inspecting binaries with `objdump`, `readelf`, and `llvm-dwarfdump`',
      ],
      dependsOn: ['register-allocation'],
      languages: ['c', 'rust', 'x86-assembly', 'arm-assembly'],
      resources: [
        {
          title: 'DWARF Debugging Information Format Standard',
          kind: 'docs',
          url: 'https://dwarfstd.org/',
          free: true,
        },
      ],
    },
    {
      id: 'jit-compilation-deopt',
      title: 'Tiered JITs, inline caches & OSR',
      level: 'expert',
      optional: true,
      summary:
        'Dynamic languages like JavaScript (V8), Java (HotSpot), and LuaJIT approach C speed by profiling running code and compiling hot paths at runtime using speculative assumptions. Building executable W^X memory pages, hidden classes (shapes), polymorphic inline caches (PICs), on-stack replacement (OSR), and safe deoptimization back to the interpreter unlocks speculative speed without violating dynamic semantics. Forgetting to invalidate caches or mishandling deoptimization frame reconstruction causes silent wrong answers on rare type changes.',
      topics: [
        'Runtime code emission: `mmap` W^X (`PROT_WRITE` → `PROT_EXEC`) and ARM64 instruction cache flushing',
        'Tiered execution: fast baseline interpreter/template JIT → optimizing speculative compiler',
        'Hidden classes (shapes/maps), monomorphic and polymorphic inline caches (MIC/PIC)',
        'Speculative type guards, On-Stack Replacement (OSR) for hot loops, and deoptimization frame reconstruction',
      ],
      dependsOn: ['runtime-gc-exceptions', 'register-allocation'],
      languages: ['cpp', 'rust', 'c'],
      resources: [
        {
          title: 'V8 Blog: Sparkplug, Maglev & TurboFan Architecture',
          kind: 'article',
          url: 'https://v8.dev/blog',
          free: true,
          note: 'Deep engineering posts from the V8 team on tiered JITs, inline caches, and deoptimization.',
        },
      ],
    },
    {
      id: 'incremental-compilation-lsp',
      title: 'Query-based compilers & LSP servers',
      level: 'expert',
      summary:
        'Modern developers spend more time typing incomplete code inside an editor than running batch builds from scratch. Replacing rigid batch passes with demand-driven, memoized query engines (like Salsa in rust-analyzer or rustc’s incremental query graph) lets a single codebase power both fast rebuilds and sub-50ms Language Server Protocol (LSP) completions, go-to-definition, and live diagnostics. Treating the IDE server as a separate parser fork guarantees semantic drift between red squiggles and the real compiler.',
      topics: [
        'Batch pass pipelines vs demand-driven memoized query systems (Salsa / Adapton / rustc queries)',
        'Early-cutoff dependency tracking: separating syntax-only edits from signature/API changes',
        'Resilient parsing and partial type checking on incomplete, half-typed source files',
        'Language Server Protocol (LSP): incremental text sync, hover types, go-to-def, rename, and code actions',
      ],
      dependsOn: ['type-checking-systems'],
      languages: ['rust', 'typescript', 'cpp'],
      resources: [
        {
          title: 'Language Server Protocol Specification',
          kind: 'docs',
          url: 'https://microsoft.github.io/language-server-protocol/',
          free: true,
        },
        {
          title: 'rust-analyzer Architecture Guide',
          kind: 'docs',
          url: 'https://rust-analyzer.github.io/book/contributing/architecture.html',
          free: true,
          note: 'Gold-standard blueprint for lossless syntax trees and Salsa incremental queries.',
        },
      ],
    },
    {
      id: 'compiler-testing-verification',
      title: 'Fuzzing, differential testing & Alive2',
      level: 'expert',
      summary:
        'A bug in an application breaks one program; a miscompilation bug breaks every user’s code invisibly. Combining grammar-aware fuzzing (Csmith, custom AST generators), differential testing (comparing `-O0` vs `-O2` or interpreter vs native output), automated test-case reduction (`creduce`/`cvise`), and SMT-based translation validation (Alive2) catches subtle optimizer bugs before release. Relying solely on hand-written positive unit tests almost never uncovers edge-case interactions between register spilling and loop optimizations.',
      topics: [
        'Snapshot/golden testing for lexers, ASTs, IR dumps, and multi-span error messages (`insta`/FileCheck)',
        'Differential testing: comparing tree-walk oracle, unoptimized IR, and optimized native execution',
        'Grammar-aware random program generation and coverage-guided fuzzing (`cargo-fuzz`/libFuzzer)',
        'Delta debugging / automated reproducer reduction (`cvise`, shrinking) and SMT validation (Alive2)',
      ],
      dependsOn: ['llvm-mlir-ecosystems', 'object-files-linking-debug'],
      languages: ['rust', 'cpp', 'python'],
      resources: [
        {
          title: 'LLVM Testing Infrastructure Guide (lit & FileCheck)',
          kind: 'docs',
          url: 'https://llvm.org/docs/TestingGuide.html',
          free: true,
        },
      ],
    },
  ],
  projects: [
    {
      id: 'compilers-diagnostic-lexer-parser',
      title: 'Resilient Pratt parser with Rust-style diagnostics',
      level: 'foundation',
      pitch:
        'Build a single-pass UTF-8 lexer with string interning and a recursive-descent + Pratt parser that constructs an arena-allocated AST and recovers gracefully from multiple syntax errors in one run. Render multi-span underlined diagnostics showing exact line/column context and suggested fixes.',
      skills: ['Lexical analysis', 'Pratt parsing', 'Error recovery', 'Diagnostics'],
      milestones: [
        'Implement a span-tracking lexer with string interning and golden token snapshot tests.',
        'Build a Pratt expression parser handling prefix, infix, postfix, and right-associative operators.',
        'Add panic-mode statement synchronization and Error AST nodes to report 5+ errors in one file.',
        'Format terminal diagnostics with source snippets, caret underlines, and secondary note spans.',
      ],
      stretch: 'Add a lossless Concrete Syntax Tree (CST) mode and build an auto-formatter that preserves comments.',
    },
    {
      id: 'compilers-typed-ast-interpreter',
      title: 'Statically typed language & tree-walk oracle',
      level: 'foundation',
      pitch:
        'Design a small statically typed language with algebraic enums, functions, closures, and lexical scoping, backed by a name resolver, bidirectional type checker with exhaustiveness checks, and a tree-walk reference interpreter.',
      skills: ['Name resolution', 'Type checking', 'Closures', 'AST interpretation'],
      milestones: [
        'Implement two-pass name resolution supporting mutual recursion, lexical shadowing, and capture tracking.',
        'Build a bidirectional type checker catching type mismatches, missing returns, and non-exhaustive matches.',
        'Implement a tree-walk interpreter handling closures, recursion, and structured control flow.',
        'Compile a suite of 50 positive and negative diagnostic tests covering every semantic error.',
      ],
      stretch: 'Add Hindley-Milner type inference with let-polymorphism and clear unification error messages.',
    },
    {
      id: 'compilers-bytecode-vm-gc',
      title: 'Register- or stack-based bytecode VM with GC',
      level: 'core',
      pitch:
        'Compile your typed language into compact bytecode with a readable disassembler, constant pools, lexical upvalue closures, and a precise mark-and-sweep garbage collector. Verify every test program matches the tree-walk interpreter output identically while measuring the speedup.',
      skills: ['Bytecode ISA', 'Virtual machines', 'Closures & upvalues', 'Mark-sweep GC'],
      milestones: [
        'Design a bytecode instruction set, emitter, jump patcher, and human-readable disassembler.',
        'Implement the VM dispatch loop with NaN-boxed or tagged values and call frames.',
        'Add a tracing mark-sweep garbage collector with stress-GC testing mode verifying zero dangling objects.',
        'Run differential tests comparing VM output and timing against your tree-walk interpreter.',
      ],
      stretch: 'Compare switch-based dispatch against computed-goto direct threading on a recursive Fibonacci and ray-tracer benchmark.',
    },
    {
      id: 'compilers-ssa-ir-optimizer',
      title: 'SSA IR builder, verifier & optimization pipeline',
      level: 'core',
      pitch:
        'Lower a C-like or typed functional AST into a three-address CFG intermediate representation, convert mutable locals into SSA form using dominance frontiers (`mem2reg`), and implement SCCP, GVN, DCE, and LICM passes guarded by a strict IR verifier.',
      skills: ['CFG & Basic Blocks', 'SSA construction', 'Dataflow optimization', 'IR verification'],
      milestones: [
        'Define a printable/parseable three-address IR and write a strict structural + type IR verifier.',
        'Compute dominator trees and dominance frontiers to promote stack locals into SSA phi nodes.',
        'Implement Sparse Conditional Constant Propagation, Dead Code Elimination, and Global Value Numbering.',
        'Visualize before/after CFGs in Graphviz DOT and verify semantics via an IR interpreter.',
      ],
      stretch: 'Implement Loop-Invariant Code Motion (LICM) with natural loop detection and preheader insertion.',
    },
    {
      id: 'compilers-native-x64-arm64-backend',
      title: 'Native x86-64 or ARM64 code generator & regalloc',
      level: 'advanced',
      pitch:
        'Build an end-to-end native backend that lowers your SSA IR through instruction selection, liveness analysis, graph-coloring or linear-scan register allocation, and System V / AAPCS64 calling conventions into runnable machine code or assembly linked with libc.',
      skills: ['Instruction selection', 'Register allocation', 'Calling conventions', 'Assembly'],
      milestones: [
        'Lower SSA IR out of SSA form and select x86-64 or ARM64 instructions respecting fixed-register constraints.',
        'Compute liveness intervals and allocate physical registers with stack spilling for high-pressure functions.',
        'Implement compliant function prologues/epilogues, 16-byte stack alignment, and C FFI calls (`printf`).',
        'Compile and run multi-function recursive and iterative programs natively on Linux or macOS.',
      ],
      stretch: 'Emit relocatable ELF or Mach-O object files directly without shelling out to an external assembler.',
    },
    {
      id: 'compilers-llvm-language-frontend',
      title: 'LLVM-backed language with DWARF debugging',
      level: 'advanced',
      pitch:
        'Target LLVM IR from your typed frontend with full aggregate struct layout, generics via monomorphization, `noalias` metadata, optimization pipeline tuning, and DWARF debug info so users can set breakpoints and inspect variables directly inside GDB or LLDB.',
      skills: ['LLVM IR', 'Monomorphization', 'DWARF debug info', 'Optimization pipelines'],
      milestones: [
        'Emit verified LLVM IR for functions, closures, structs, tagged unions, and control flow.',
        'Implement generic function/struct monomorphization with deduplication.',
        'Attach DWARF `DISubprogram` and `DILocation` metadata and step through compiled code in GDB/LLDB.',
        'Benchmark `-O0` vs `-O2` vs `-O3` and inspect LLVM optimization remarks (`-Rpass`).',
      ],
      stretch: 'Write a custom LLVM New Pass Manager pass that counts or optimizes a domain-specific pattern.',
    },
    {
      id: 'compilers-incremental-lsp-server',
      title: 'Query-based incremental compiler & LSP',
      level: 'advanced',
      pitch:
        'Architect your frontend as a demand-driven memoized query graph (using Salsa or a custom dependency engine) and expose it over the Language Server Protocol for VS Code or Neovim with live diagnostics, hover types, go-to-definition, and symbol rename.',
      skills: ['Incremental queries', 'Resilient parsing', 'LSP protocol', 'Type checking'],
      milestones: [
        'Model parsing, name resolution, and type checking as memoized queries with early-cutoff invalidation.',
        'Verify that editing inside a function body does not re-typecheck unrelated modules.',
        'Implement an LSP server supporting incremental document sync, diagnostics, hover, and go-to-definition.',
        'Test live editing in an editor on intentionally broken, half-typed source files.',
      ],
      stretch: 'Add automated quick-fix code actions (e.g., insert missing match arms or unused import cleanup).',
    },
    {
      id: 'compilers-baseline-jit-pic',
      title: 'Baseline JIT with inline caches & deopt',
      level: 'expert',
      pitch:
        'Extend a dynamic bytecode VM with a runtime W^X native JIT compiler that compiles hot functions on the fly, accelerates property lookups via hidden classes and polymorphic inline caches, and safely deoptimizes back to the interpreter when a speculative type guard fails.',
      skills: ['JIT compilation', 'Inline caches', 'Deoptimization', 'W^X runtime memory'],
      milestones: [
        'Allocate W^X executable pages and emit native x86-64/ARM64 machine code for hot arithmetic loops.',
        'Implement hidden classes (shapes) and monomorphic/polymorphic inline caches for object field loads.',
        'Add speculative integer-addition guards that reconstruct interpreter frames cleanly on overflow/type change.',
        'Benchmark tight numeric and object-heavy loops comparing interpreter, baseline JIT, and IC hit rates.',
      ],
      stretch: 'Implement On-Stack Replacement (OSR) to enter compiled machine code mid-loop without waiting for the next call.',
    },
    {
      id: 'compilers-differential-fuzzer-suite',
      title: 'Grammar fuzzer & differential miscompile hunter',
      level: 'expert',
      pitch:
        'Build an automated compiler-reliability harness featuring a type-correct random program generator, differential execution comparing your interpreter against `-O0` and optimized native builds, and an automated AST shrinker that reduces failing programs to minimal 5-line reproducers.',
      skills: ['Compiler fuzzing', 'Differential testing', 'Test reduction', 'Optimizer soundness'],
      milestones: [
        'Write a bounded, well-typed random program generator avoiding undefined behavior (zero-div, infinite loops).',
        'Run 10,000 generated programs comparing tree-walk oracle, unoptimized IR, and optimized native exit codes/stdout.',
        'Implement a delta-debugging AST shrinker that minimizes any mismatch into a tiny standalone test case.',
        'Log and fix real edge-case bugs uncovered in your parser, optimizer, or register allocator.',
      ],
      stretch: 'Verify your peephole integer rewrite rules formally using Z3 or Alive2.',
    },
  ],
  certifications: [],
  books: ['crafting-interpreters', 'dragon-book', 'linkers', 'sicp', 'csapp'],
}
