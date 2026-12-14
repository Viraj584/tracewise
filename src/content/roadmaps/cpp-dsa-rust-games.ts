import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: 'cpp-dsa-rust-games',
  title: 'C++, DSA & Rust via games',
  summary:
    'A 16-week path from modern C++ through data structures and algorithms into Rust, taught by building games. You will master vectors, pointers, sorting, graphs, ownership, ECS, and pathfinding while shipping projects in Raylib and Rust. Each node pairs a real algorithm or systems concept with a concrete game-oriented exercise.',
  visual: 'game-loop',
  outcome: 'Systems, game, or software engineer fluent in modern C++, Rust, and core algorithms',
  nodes: [
    {
      id: 'cpp-vectors-local-toolchain',
      title: 'C++ vectors & local toolchain',
      level: 'foundation',
      summary:
        'Modern C++ starts with the standard toolchain and its workhorse container, std::vector. You will install a local compiler (GCC or Clang), build with CMake/Make, and track work in Git before writing any game code. Vectors teach contiguous memory, bounds-checked access, and why reallocation invalidates references—lessons that carry straight into DSA and Rust ownership later.',
      topics: [
        'C++ toolchain: GCC/Clang compiler, CMake build files, Make, and Git version control',
        'std::vector: dynamic arrays, push_back/emplace_back, iterator invalidation, and reallocation',
        'Contiguous memory layout, capacity vs size, and bounds-checked at() access',
        'Binary Search on a sorted vector and why sorted data enables O(log n) lookup',
      ],
      dependsOn: [],
      languages: ['cpp', 'bash'],
      resources: [
        {
          title: 'Learn C++ (learncpp.com)',
          kind: 'docs',
          url: 'https://www.learncpp.com/',
          free: true,
        },
        {
          title: 'GNU Make Manual',
          kind: 'docs',
          url: 'https://www.gnu.org/software/make/manual/make.html',
          free: true,
        },
      ],
    },
    {
      id: 'gdb-sanitizers-debugging',
      title: 'GDB, sanitizers & debugging',
      level: 'foundation',
      summary:
        'A program that compiles is not necessarily correct, so you need debuggers and sanitizers to catch memory errors early. You will run GDB to inspect crashes, set breakpoints, and read backtraces, then compile with AddressSanitizer and UndefinedBehaviorSanitizer to detect out-of-bounds access and undefined behavior. These tools make C++ memory bugs deterministic instead of intermittent, which is essential before touching raw pointers or game engines.',
      topics: [
        'GDB: breakpoints, watchpoints, backtraces, and inspecting program state at a crash',
        'AddressSanitizer (ASan) and UndefinedBehaviorSanitizer (UBSan) compile-time instrumentation',
        'Valgrind Memcheck for heap leaks and invalid reads/writes',
        'Reading core dumps and reproducing crashes deterministically across runs',
      ],
      dependsOn: ['cpp-vectors-local-toolchain'],
      languages: ['cpp', 'bash'],
      resources: [
        {
          title: 'GDB: The GNU Project Debugger Documentation',
          kind: 'docs',
          url: 'https://sourceware.org/gdb/documentation/',
          free: true,
        },
        {
          title: 'Clang Documentation: AddressSanitizer',
          kind: 'docs',
          url: 'https://clang.llvm.org/docs/AddressSanitizer.html',
          free: true,
        },
      ],
    },
    {
      id: 'big-o-arrays-strings',
      title: 'Big-O, arrays & strings',
      level: 'foundation',
      summary:
        'Algorithm analysis begins with Big-O notation, which predicts how running time and memory grow as input size increases. You will study C arrays, C-style strings, and std::string, measuring linear scans, quadratic nested loops, and logarithmic Binary Search. Understanding these costs is the foundation for choosing the right data structure in every later game and DSA node.',
      topics: [
        'Big-O notation: constant, linear, quadratic, and logarithmic time complexity',
        'C arrays, C-style strings, and std::string memory layout and operations',
        'Linear search vs Binary Search on sorted arrays',
        'Merge Sort as a canonical O(n log n) divide-and-conquer sorting algorithm',
      ],
      dependsOn: ['cpp-vectors-local-toolchain'],
      languages: ['cpp'],
      resources: [
        {
          title: 'Codingame (practice DSA problems)',
          kind: 'practice',
          url: 'https://www.codingame.com/',
          free: true,
        },
        {
          title: 'CSES Problem Set',
          kind: 'practice',
          url: 'https://cses.fi/',
          free: true,
        },
      ],
    },
    {
      id: 'cpp-references-pointers-structs',
      title: 'C++ references, pointers & structs',
      level: 'foundation',
      summary:
        'C++ references and pointers are the bridge between safe abstractions and raw machine memory. You will learn when to pass by reference versus pointer, how structs lay out fields in memory, and how to avoid dangling references and null dereferences. Mastering value semantics here prepares you for RAII, smart pointers, and eventually Rust\'s ownership model.',
      topics: [
        'C++ references vs pointers: nullability, reassignment, and const correctness',
        'Struct layout, padding, alignment, and passing structs by value or by reference',
        'Pointer arithmetic, nullptr, and avoiding dangling pointers after free',
        'Value semantics vs pointer aliasing in C++ and Rust ownership',
      ],
      dependsOn: ['gdb-sanitizers-debugging'],
      languages: ['cpp'],
      resources: [
        {
          title: 'cppreference: C++ language reference',
          kind: 'docs',
          url: 'https://en.cppreference.com/w/cpp',
          free: true,
        },
        {
          title: 'Learn C++: pointers and references (learncpp.com)',
          kind: 'docs',
          url: 'https://www.learncpp.com/',
          free: true,
        },
      ],
    },
    {
      id: 'hash-maps-two-pointers-window',
      title: 'Hash maps, two pointers & sliding window',
      level: 'foundation',
      summary:
        'Hash tables give you expected constant-time lookups, while two pointers and sliding windows solve array and string problems in a single pass. You will build intuition for hash collisions, load factor, and std::unordered_map, then apply two-pointer and sliding-window patterns to classic problems. These patterns appear constantly in timed DSA interviews and real-time game systems.',
      topics: [
        'Hash Table: std::unordered_map, collisions, load factor, and rehashing',
        'Two-pointer technique for sorted arrays and palindrome checks',
        'Sliding window for substring and subarray problems in O(n) time',
        'Hashing strings and custom hashers in C++ unordered containers',
      ],
      dependsOn: ['big-o-arrays-strings'],
      languages: ['cpp'],
      resources: [
        {
          title: 'cppreference: unordered_map container',
          kind: 'docs',
          url: 'https://en.cppreference.com/w/cpp/container/unordered_map',
          free: true,
        },
        {
          title: 'Codingame (practice DSA problems)',
          kind: 'practice',
          url: 'https://www.codingame.com/',
          free: true,
        },
      ],
    },
    {
      id: 'cpp-classes-sorting-binary-search',
      title: 'C++ classes, sorting & Binary Search',
      level: 'foundation',
      summary:
        'Classes and objects let you model game entities with encapsulated state and behavior. Combined with sorting algorithms—Merge Sort and Quick Sort—and Binary Search, you can build ordered collections and fast lookups for game data. You will implement comparison operators, understand sort stability, and analyze worst-case Quick Sort behavior before moving to Raylib.',
      topics: [
        'C++ classes: constructors, member functions, encapsulation, and operator overloading',
        'Merge Sort: stable O(n log n) divide-and-conquer sorting algorithm',
        'Quick Sort: in-place partitioning, pivot choice, and worst-case O(n^2) behavior',
        'Binary Search: O(log n) lookup in sorted arrays and lower_bound/upper_bound',
      ],
      dependsOn: ['cpp-references-pointers-structs', 'hash-maps-two-pointers-window'],
      languages: ['cpp'],
      resources: [
        {
          title: 'Learn C++: classes and objects (learncpp.com)',
          kind: 'docs',
          url: 'https://www.learncpp.com/',
          free: true,
        },
        {
          title: 'cppreference: C++ algorithms library',
          kind: 'docs',
          url: 'https://en.cppreference.com/w/cpp/algorithm',
          free: true,
        },
      ],
    },
    {
      id: 'raylib-2d-game-loop',
      title: 'Raylib 2D game loop',
      level: 'core',
      summary:
        'Raylib is a lightweight C++ game library perfect for learning real-time loops without engine complexity. You will build a fixed-timestep game loop that polls input, updates simulation state, and renders frames at a stable rate. Rendering 2D shapes, sprites, and handling window events here creates the foundation every later game project reuses.',
      topics: [
        'Raylib: window lifecycle, drawing 2D shapes, sprites, and textures',
        'Fixed-timestep game loop: input, update, render, and delta-time clamping',
        'Game states: menu, gameplay, pause, and game-over screens',
        'Frame-rate independence and render interpolation for smooth motion',
      ],
      dependsOn: ['cpp-classes-sorting-binary-search'],
      languages: ['cpp'],
      resources: [
        {
          title: 'Raylib (official site)',
          kind: 'docs',
          url: 'https://www.raylib.com/',
          free: true,
        },
        {
          title: 'Raylib examples and cheatsheet',
          kind: 'docs',
          url: 'https://www.raylib.com/examples.html',
          free: true,
        },
      ],
    },
    {
      id: 'stack-heap-dynamic-memory',
      title: 'Stack, heap & dynamic memory',
      level: 'core',
      summary:
        'The stack and heap are where every C++ program\'s memory lives, and confusing them is a source of subtle bugs. You will allocate with new/delete, see stack frames grow and shrink with function calls, and learn why returning pointers to locals is undefined behavior. This mental model transfers directly to Rust\'s ownership and to RAII resource handles in Raylib.',
      topics: [
        'Stack frames, local variables, and automatic storage duration',
        'Heap allocation with new/delete and memory leaks on early returns',
        'Dangling pointers, stack overflow, and returning addresses of locals',
        'RAII: tying resource lifetime to object scope in C++',
      ],
      dependsOn: ['cpp-references-pointers-structs'],
      languages: ['cpp'],
      resources: [
        {
          title: 'Learn C++: stack and heap (learncpp.com)',
          kind: 'docs',
          url: 'https://www.learncpp.com/',
          free: true,
        },
        {
          title: 'The Rust Programming Language: ownership (Brown mirror)',
          kind: 'book',
          url: 'https://rust-book.cs.brown.edu/ch04-01-what-is-ownership.html',
          free: true,
        },
      ],
    },
    {
      id: 'stacks-queues-recursion-backtracking',
      title: 'Stacks, queues, recursion & backtracking',
      level: 'core',
      summary:
        'Stacks and queues are fundamental linear data structures with opposite access rules, and recursion turns problems into smaller copies of themselves. You will implement LIFO stacks, FIFO queues, and recursive algorithms, then use backtracking to explore solution spaces for puzzles and game AI. Depth-First Search (DFS) is the graph traversal that powers backtracking and maze generation.',
      topics: [
        'Stack: LIFO push/pop and call stack mechanics during recursion',
        'Queue: FIFO enqueue/dequeue and breadth-first traversal order',
        'Recursion: base cases, recursive steps, and tail recursion optimization',
        'Backtracking and Depth-First Search (DFS) on graphs and mazes',
      ],
      dependsOn: ['hash-maps-two-pointers-window'],
      languages: ['cpp'],
      resources: [
        {
          title: 'cppreference: stack and queue containers',
          kind: 'docs',
          url: 'https://en.cppreference.com/w/cpp/container',
          free: true,
        },
        {
          title: 'CSES Problem Set',
          kind: 'practice',
          url: 'https://cses.fi/',
          free: true,
        },
      ],
    },
    {
      id: 'cpp-raii-move-smart-pointers',
      title: 'C++ RAII, move semantics & smart pointers',
      level: 'core',
      summary:
        'RAII (Resource Acquisition Is Initialization) binds every resource—memory, file handles, textures—to an object\'s lifetime so cleanup is automatic and exception-safe. Move semantics let you transfer ownership without copying, while smart pointers (unique_ptr, shared_ptr) automate heap memory management. These are C++\'s answer to safe resource handling and the closest analogue to Rust\'s ownership.',
      topics: [
        'RAII: constructors acquire, destructors release resources deterministically',
        'Move semantics: std::move, move constructors, and transfer of ownership',
        'Smart pointers: unique_ptr, shared_ptr, and weak_ptr for heap memory',
        'Custom deleters and RAII handles for Raylib textures and sounds',
      ],
      dependsOn: ['stack-heap-dynamic-memory', 'cpp-classes-sorting-binary-search'],
      languages: ['cpp'],
      resources: [
        {
          title: 'Learn C++: smart pointers and RAII (learncpp.com)',
          kind: 'docs',
          url: 'https://www.learncpp.com/',
          free: true,
        },
        {
          title: 'cppreference: smart pointers library',
          kind: 'docs',
          url: 'https://en.cppreference.com/w/cpp/memory',
          free: true,
        },
      ],
    },
    {
      id: 'linked-lists-binary-trees-bst',
      title: 'Linked lists, binary trees & BST',
      level: 'core',
      summary:
        'Linked lists and binary trees introduce pointer-based structures that grow and shrink without contiguous memory. A Binary Search Tree (BST) keeps keys ordered for fast insertion, deletion, and lookup, while in-order traversal visits elements in sorted order. You will implement node allocation, tree traversal, and understand why unbalanced trees degrade to linked-list performance.',
      topics: [
        'Singly and doubly linked lists: node allocation and traversal',
        'Binary Search Tree (BST): insert, delete, and search operations',
        'In-order, pre-order, and post-order tree traversals',
        'Tree balance, height, and why an unbalanced BST degrades to O(n)',
      ],
      dependsOn: ['stack-heap-dynamic-memory', 'stacks-queues-recursion-backtracking'],
      languages: ['cpp'],
      resources: [
        {
          title: 'cppreference: list and tree containers',
          kind: 'docs',
          url: 'https://en.cppreference.com/w/cpp/container',
          free: true,
        },
        {
          title: 'CSES Problem Set',
          kind: 'practice',
          url: 'https://cses.fi/',
          free: true,
        },
      ],
    },
    {
      id: 'heaps-tries-graph-traversals',
      title: 'Heaps, tries & graph traversals',
      level: 'core',
      summary:
        'Heaps give you priority queues with O(log n) insertion and extraction, ideal for schedulers and game AI. Tries store string prefixes efficiently for autocomplete and spell-checking, while graph traversals—Breadth-First Search (BFS) and Depth-First Search (DFS)—explore nodes and edges. These structures underlie pathfinding, networking, and compiler symbol tables.',
      topics: [
        'Binary heap: push, pop, and O(log n) priority queue operations',
        'Trie: prefix tree for strings, autocomplete, and spell-checking',
        'Breadth-First Search (BFS) for shortest paths on unweighted graphs',
        'Depth-First Search (DFS) for cycle detection and topological ordering',
      ],
      dependsOn: ['linked-lists-binary-trees-bst'],
      languages: ['cpp'],
      resources: [
        {
          title: 'cppreference: priority_queue container',
          kind: 'docs',
          url: 'https://en.cppreference.com/w/cpp/container/priority_queue',
          free: true,
        },
        {
          title: 'CSES Problem Set',
          kind: 'practice',
          url: 'https://cses.fi/',
          free: true,
        },
      ],
    },
    {
      id: 'shortest-paths-dsu-astar',
      title: 'Shortest paths, DSU & A*',
      level: 'advanced',
      summary:
        'Shortest-path algorithms are the heart of game navigation and network routing. Dijkstra finds optimal paths on weighted graphs, A* adds heuristics to aim toward a goal, and Union-Find (Disjoint Set Union) tracks connected components for maze generation and Kruskal\'s minimum spanning tree. You will implement all three and visualize them in a 2D Raylib world.',
      topics: [
        'Dijkstra algorithm: single-source shortest paths on weighted graphs',
        'A* search: heuristic-guided pathfinding for games and maps',
        'Union-Find (Disjoint Set Union): connected components and Kruskal MST',
        'Graph representations: adjacency lists, matrices, and edge lists',
      ],
      dependsOn: ['heaps-tries-graph-traversals'],
      languages: ['cpp'],
      resources: [
        {
          title: 'CSES Problem Set: graph algorithms',
          kind: 'practice',
          url: 'https://cses.fi/',
          free: true,
        },
        {
          title: 'Raylib (official site)',
          kind: 'docs',
          url: 'https://www.raylib.com/',
          free: true,
        },
      ],
    },
    {
      id: 'cmake-polymorphism-ray-tracing',
      title: 'CMake, polymorphism & ray tracing',
      level: 'advanced',
      summary:
        'CMake manages multi-file C++ projects, while polymorphism lets you treat derived objects through base-class interfaces. Ray tracing renders 3D scenes by tracing rays from a camera through pixels to objects, computing lighting and shadows. You will build a CMake project with abstract shape classes and a minimal ray tracer that outputs an image.',
      topics: [
        'CMake: targets, dependencies, and multi-file C++ builds',
        'Polymorphism: virtual functions, abstract base classes, and dynamic dispatch',
        'Ray tracing: ray-sphere intersection, lighting, and shadows',
        'Virtual destructors and safe inheritance hierarchies in C++',
      ],
      dependsOn: ['cpp-raii-move-smart-pointers', 'raylib-2d-game-loop'],
      languages: ['cpp'],
      resources: [
        {
          title: 'CMake Documentation',
          kind: 'docs',
          url: 'https://cmake.org/documentation/',
          free: true,
        },
        {
          title: 'Ray Tracing in One Weekend',
          kind: 'book',
          url: 'https://raytracing.github.io/',
          free: true,
        },
      ],
    },
    {
      id: 'dynamic-programming-cses',
      title: 'Dynamic Programming with CSES',
      level: 'advanced',
      summary:
        'Dynamic Programming (DP) solves overlapping subproblems by caching results, turning exponential recursion into polynomial time. You will apply memoization and bottom-up tables to classic problems like Fibonacci, knapsack, and longest common subsequence using CSES as a practice ground. DP is essential for game AI, optimization, and competitive programming under time pressure.',
      topics: [
        'Dynamic Programming: memoization and bottom-up tabulation',
        'Fibonacci, coin change, and knapsack as canonical DP problems',
        'Longest common subsequence and edit distance',
        'State-space reduction and recognizing DP problem shapes',
      ],
      dependsOn: ['stacks-queues-recursion-backtracking', 'heaps-tries-graph-traversals'],
      languages: ['cpp', 'python'],
      resources: [
        {
          title: 'CSES Problem Set: dynamic programming',
          kind: 'practice',
          url: 'https://cses.fi/',
          free: true,
        },
        {
          title: 'Codingame (practice DSA problems)',
          kind: 'practice',
          url: 'https://www.codingame.com/',
          free: true,
        },
      ],
    },
    {
      id: 'rust-ownership-borrowing-enums',
      title: 'Rust ownership, borrowing & enums',
      level: 'advanced',
      summary:
        'Rust\'s ownership system enforces memory safety at compile time without a garbage collector, using borrowing rules that prevent data races and dangling pointers. Enums (including Option and Result) model choice and error handling explicitly instead of null pointers or exceptions. Moving from C++ RAII to Rust ownership is the core skill that makes Rust reliable for systems and game code.',
      topics: [
        'Rust ownership: move semantics, borrowing, and the borrow checker',
        'References and lifetimes: shared vs mutable borrows at compile time',
        'Enums: Option<T>, Result<T, E>, and pattern matching',
        'Error handling without exceptions: propagate or handle explicitly',
      ],
      dependsOn: ['cpp-raii-move-smart-pointers'],
      languages: ['rust'],
      resources: [
        {
          title: 'The Rust Programming Language: ownership (Brown mirror)',
          kind: 'book',
          url: 'https://rust-book.cs.brown.edu/ch04-01-what-is-ownership.html',
          free: true,
        },
        {
          title: 'Rustlings (official Rust exercises)',
          kind: 'tool',
          url: 'https://github.com/rust-lang/rustlings',
          free: true,
        },
      ],
    },
    {
      id: 'rust-traits-lifetimes-iterators',
      title: 'Rust traits, lifetimes & iterators',
      level: 'advanced',
      summary:
        'Traits are Rust\'s interfaces, letting you define shared behavior across unrelated types, while explicit lifetimes guarantee references never outlive their data. Iterators provide lazy, zero-cost abstractions over collections, and trait objects enable dynamic polymorphism. Together they let you write generic, safe, and high-performance game systems in Rust.',
      topics: [
        'Traits: defining and implementing shared behavior across types',
        'Lifetimes: annotating reference validity to satisfy the borrow checker',
        'Iterators: lazy sequences, map/filter/collect, and zero-cost abstractions',
        'Trait objects (dyn Trait) and dynamic dispatch in Rust',
      ],
      dependsOn: ['rust-ownership-borrowing-enums'],
      languages: ['rust'],
      resources: [
        {
          title: 'The Rust Programming Language: traits and lifetimes',
          kind: 'book',
          url: 'https://rust-book.cs.brown.edu/ch10-00-traits.html',
          free: true,
        },
        {
          title: 'Rustlings (official Rust exercises)',
          kind: 'tool',
          url: 'https://github.com/rust-lang/rustlings',
          free: true,
        },
      ],
    },
    {
      id: 'rust-chip8-emulator-architecture',
      title: 'Rust CHIP-8 emulator architecture',
      level: 'advanced',
      summary:
        'A CHIP-8 emulator is a classic systems project that teaches you how a CPU fetches, decodes, and executes opcodes cycle by cycle. You will implement memory, registers, a stack, timers, and a hex keypad, then render graphics to a display. Emulation deepens your understanding of computer architecture, bit manipulation, and the stack/heap split from the C++ nodes.',
      topics: [
        'CPU emulation: fetch-decode-execute cycle and opcode dispatch',
        'Memory map, registers, program counter, and call stack',
        'Timers, sound, and hex keypad input in CHIP-8',
        'Rendering sprites to a framebuffer with XOR drawing',
      ],
      dependsOn: ['rust-traits-lifetimes-iterators', 'stack-heap-dynamic-memory'],
      languages: ['rust'],
      resources: [
        {
          title: 'Rustlings (official Rust exercises)',
          kind: 'tool',
          url: 'https://github.com/rust-lang/rustlings',
          free: true,
        },
        {
          title: 'Wikipedia: CHIP-8',
          kind: 'article',
          url: 'https://en.wikipedia.org/wiki/CHIP-8',
          free: true,
        },
      ],
    },
    {
      id: 'cpp-multithreading-perf-basics',
      title: 'C++ multithreading & performance basics',
      level: 'advanced',
      optional: true,
      summary:
        'Multithreading lets your game or simulation use multiple CPU cores, but shared mutable state introduces data races and deadlocks. You will spawn std::thread workers, protect data with mutexes, and measure performance with perf and CPU profilers. Understanding false sharing, cache lines, and thread synchronization keeps real-time systems predictable under load.',
      topics: [
        'std::thread: spawning, joining, and detaching OS threads',
        'Mutexes, locks, and condition variables for thread synchronization',
        'Data races, deadlocks, and lock ordering conventions',
        'Performance profiling: perf, cache misses, and false sharing',
      ],
      dependsOn: ['cmake-polymorphism-ray-tracing'],
      languages: ['cpp'],
      resources: [
        {
          title: 'Learn C++: multithreading (learncpp.com)',
          kind: 'docs',
          url: 'https://www.learncpp.com/',
          free: true,
        },
        {
          title: 'Brendan Gregg: Linux perf & flamegraphs',
          kind: 'article',
          url: 'https://www.brendangregg.com/perf.html',
          free: true,
        },
      ],
    },
    {
      id: 'rust-roguelike-ecs-fov',
      title: 'Rust roguelike, ECS & field of view',
      level: 'expert',
      summary:
        'An Entity Component System (ECS) separates game data from behavior, making roguelike entities easy to compose and systems fast to run. Field-of-view (FOV) algorithms determine which tiles a player can see, casting rays or shadowcasting through a grid. Combined with A* pathfinding from earlier nodes, you can build a complete turn-based roguelike in Rust.',
      topics: [
        'Entity Component System (ECS): entities, components, and systems',
        'Field-of-view (FOV): raycasting and shadowcasting on grids',
        'Turn-based roguelike: player input, enemies, and procedural dungeons',
        'Integrating A* pathfinding for monster navigation',
      ],
      dependsOn: ['rust-chip8-emulator-architecture', 'shortest-paths-dsu-astar'],
      languages: ['rust'],
      resources: [
        {
          title: 'The Rust Programming Language',
          kind: 'book',
          url: 'https://rust-book.cs.brown.edu/',
          free: true,
        },
        {
          title: 'Rustlings (official Rust exercises)',
          kind: 'tool',
          url: 'https://github.com/rust-lang/rustlings',
          free: true,
        },
      ],
    },
    {
      id: 'game-ai-minimax-mcts',
      title: 'Game AI, minimax & MCTS',
      level: 'expert',
      summary:
        'Game AI for turn-based and real-time games uses Minimax with alpha-beta pruning to search adversarial game trees, while Monte Carlo Tree Search (MCTS) handles large branching factors by sampling. Dynamic Programming overlaps here through memoized transposition tables. You will build an AI opponent for a board game and tune its search depth and evaluation function.',
      topics: [
        'Minimax algorithm and alpha-beta pruning for adversarial search',
        'Monte Carlo Tree Search (MCTS): selection, expansion, simulation, backpropagation',
        'Evaluation functions and heuristic scoring for board positions',
        'Transposition tables and memoized Dynamic Programming in game AI',
      ],
      dependsOn: ['shortest-paths-dsu-astar', 'dynamic-programming-cses'],
      languages: ['rust', 'cpp'],
      resources: [
        {
          title: 'Codingame (practice DSA & AI problems)',
          kind: 'practice',
          url: 'https://www.codingame.com/',
          free: true,
        },
        {
          title: 'Wikipedia: Minimax',
          kind: 'article',
          url: 'https://en.wikipedia.org/wiki/Minimax',
          free: true,
        },
      ],
    },
    {
      id: 'intervals-greedy-bit-manipulation',
      title: 'Intervals, greedy & bit manipulation',
      level: 'expert',
      summary:
        'Interval scheduling and greedy algorithms solve problems where locally optimal choices lead to a global optimum, such as meeting rooms and minimum spanning trees. Bit manipulation lets you pack flags, compute parity, and optimize hot loops with shifts and masks. You will solve interval merging, greedy activity selection, and bit-twiddling problems under time constraints.',
      topics: [
        'Greedy algorithms: activity selection, interval scheduling, and merge intervals',
        'Bit manipulation: shifts, masks, parity, and population count',
        'Interval trees and sweeping line algorithms for overlapping ranges',
        'Proving greedy choice correctness and exchange arguments',
      ],
      dependsOn: ['dynamic-programming-cses'],
      languages: ['cpp', 'rust'],
      resources: [
        {
          title: 'CSES Problem Set: greedy and sorting',
          kind: 'practice',
          url: 'https://cses.fi/',
          free: true,
        },
        {
          title: 'Wikipedia: Greedy algorithm',
          kind: 'article',
          url: 'https://en.wikipedia.org/wiki/Greedy_algorithm',
          free: true,
        },
      ],
    },
    {
      id: 'timed-dsa-problem-solving',
      title: 'Timed DSA problem solving',
      level: 'expert',
      summary:
        'Timed DSA problem solving is the bridge between knowing algorithms and passing interviews under pressure. You will solve CSES and Codingame problems with strict time limits, practicing hash tables, BFS/DFS, Dijkstra, A*, and Dynamic Programming until patterns become reflexive. This node consolidates the whole roadmap into interview-ready speed and accuracy.',
      topics: [
        'Timed problem solving: CSES and Codingame under time pressure',
        'Pattern recognition: hash table, two pointers, BFS, DFS, Dijkstra, A*',
        'Dynamic Programming under constraints and time limits',
        'Post-mortem analysis: optimizing wrong or slow submissions',
      ],
      dependsOn: ['intervals-greedy-bit-manipulation', 'shortest-paths-dsu-astar'],
      languages: ['cpp', 'rust', 'python'],
      resources: [
        {
          title: 'CSES Problem Set',
          kind: 'practice',
          url: 'https://cses.fi/',
          free: true,
        },
        {
          title: 'Codingame (practice DSA problems)',
          kind: 'practice',
          url: 'https://www.codingame.com/',
          free: true,
        },
      ],
    },
    {
      id: 'ml-from-scratch-bridge',
      title: 'ML from scratch & C++/Rust bridge',
      level: 'expert',
      optional: true,
      summary:
        'Building machine learning from scratch demystifies gradient descent, linear regression, and neural network backpropagation without hiding math behind a library. You will implement matrix math, a small neural network, and a bridge that calls it from both C++ and Rust. This connects systems programming to modern AI tooling used in game AI and data engineering.',
      topics: [
        'Linear regression and gradient descent from first principles',
        'Neural network forward pass and backpropagation',
        'Matrix math and vectorized operations in C++ and Rust',
        'Calling ML inference across a C++/Rust boundary (FFI)',
      ],
      dependsOn: ['cmake-polymorphism-ray-tracing', 'rust-traits-lifetimes-iterators'],
      languages: ['cpp', 'rust', 'python'],
      resources: [
        {
          title: 'Wikipedia: Gradient descent',
          kind: 'article',
          url: 'https://en.wikipedia.org/wiki/Gradient_descent',
          free: true,
        },
        {
          title: 'Wikipedia: Backpropagation',
          kind: 'article',
          url: 'https://en.wikipedia.org/wiki/Backpropagation',
          free: true,
        },
      ],
    },
  ],
  projects: [
    {
      id: 'cpp-vector-game-inventory',
      title: 'C++ game inventory with std::vector',
      level: 'foundation',
      pitch:
        'Build a text-based game inventory that stores items in std::vector, supporting add, drop, sort by weight, and search operations. You will practice vector reallocation, iterator safety, and Big-O analysis while working entirely in C++ with a local GCC/Clang toolchain.',
      skills: ['std::vector', 'Big-O analysis', 'C++ toolchain', 'Iterator safety'],
      milestones: [
        'Implement add/drop/list operations backed by std::vector with bounds-checked access.',
        'Sort inventory by item weight and name using std::sort and custom comparators.',
        'Add Binary Search lookup for items by name after sorting, verifying O(log n) behavior.',
        'Compile with -Wall -Wextra -fsanitize=address,undefined and fix all memory errors.',
      ],
    },
    {
      id: 'cpp-debug-sanitizer-lab',
      title: 'C++ debugging & sanitizer lab',
      level: 'foundation',
      pitch:
        'Write several small C++ programs that deliberately contain out-of-bounds reads, use-after-free, and memory leaks, then diagnose them with GDB and AddressSanitizer. You will learn to reproduce crashes deterministically and interpret sanitizer reports before touching raw pointers in games.',
      skills: ['GDB debugging', 'AddressSanitizer', 'UndefinedBehaviorSanitizer', 'Core dumps'],
      milestones: [
        'Create buggy programs with buffer overflows, dangling pointers, and leaks.',
        'Run each under GDB to capture backtraces and inspect state at the crash.',
        'Compile with -fsanitize=address,undefined,leak and interpret the sanitizer output.',
        'Document the fix for each bug and verify it is clean under sanitizers.',
      ],
    },
    {
      id: 'raylib-sort-visualizer',
      title: 'Raylib sorting & Binary Search visualizer',
      level: 'core',
      pitch:
        'Build a Raylib application that animates Merge Sort and Quick Sort on arrays of bars, plus a Binary Search visualization over sorted data. You will control frame pacing with a fixed-timestep game loop and watch comparisons, swaps, and recursion unfold in real time.',
      skills: ['Raylib', 'Merge Sort', 'Quick Sort', 'Binary Search', 'Game loop'],
      milestones: [
        'Set up a Raylib window and fixed-timestep game loop for deterministic animation.',
        'Animate Merge Sort with recursive call visualization and bar-height updates.',
        'Animate Quick Sort partitioning and Binary Search probe highlighting.',
        'Add input to regenerate arrays, adjust speed, and toggle algorithms.',
      ],
    },
    {
      id: 'cpp-bst-maze',
      title: 'C++ BST maze with DFS backtracking',
      level: 'core',
      pitch:
        'Implement a Binary Search Tree with insert, delete, and traversals, then generate a perfect maze using Depth-First Search backtracking. Render both the BST structure and the maze in Raylib so you can see tree shape and maze corridors side by side.',
      skills: ['Binary Search Tree', 'Depth-First Search', 'Backtracking', 'Raylib'],
      milestones: [
        'Build a BST with insert, delete, search, and in-order/pre-order/post-order traversal.',
        'Implement recursive DFS maze generation with backtracking on a grid.',
        'Render the BST node tree and the generated maze using Raylib drawing primitives.',
        'Measure BST height and demonstrate degradation on sorted input.',
      ],
    },
    {
      id: 'raylib-pathfinder',
      title: 'Raylib Dijkstra & A* pathfinder',
      level: 'core',
      pitch:
        'Create a Raylib pathfinding visualizer that runs Dijkstra and A* on a weighted grid, drawing open and closed sets as the search progresses. Add Union-Find to generate random mazes via Kruskal\'s algorithm, then solve them with A* to compare path quality.',
      skills: ['Dijkstra', 'A* search', 'Union-Find', 'Graph traversal', 'Raylib'],
      milestones: [
        'Represent a weighted grid as a graph with adjacency lists and edge weights.',
        'Implement Dijkstra and A* search with a binary-heap priority queue.',
        'Visualize open/closed sets and the final path in real time with Raylib.',
        'Generate mazes with Kruskal + Union-Find and solve them with A*.',
      ],
    },
    {
      id: 'rust-chip8-emulator',
      title: 'Rust CHIP-8 emulator',
      level: 'advanced',
      pitch:
        'Write a CHIP-8 emulator in Rust that fetches, decodes, and executes opcodes, complete with memory, registers, timers, and a hex keypad. Render sprites to a framebuffer and run classic ROMs to verify your CPU behaves cycle-accurately.',
      skills: ['Rust ownership', 'CPU emulation', 'Opcodes', 'Framebuffer rendering', 'Bit manipulation'],
      milestones: [
        'Implement the fetch-decode-execute loop with opcode dispatch and a program counter.',
        'Model memory, 16 registers, a call stack, timers, and the hex keypad.',
        'Render CHIP-8 sprites to a framebuffer using XOR drawing and display updates.',
        'Load and run several public-domain CHIP-8 ROMs and verify correct behavior.',
      ],
    },
    {
      id: 'rust-traits-game-save',
      title: 'Rust traits & lifetimes save-game system',
      level: 'advanced',
      pitch:
        'Design a Rust save-game system using traits to abstract storage backends (file, memory, network) and explicit lifetimes to keep borrows valid across serialization. Use iterators to transform game state into save records, then restore them without cloning unnecessarily.',
      skills: ['Rust traits', 'Lifetimes', 'Iterators', 'Serialization', 'Generics'],
      milestones: [
        'Define a Storage trait with save/load methods and implement file and in-memory backends.',
        'Annotate lifetimes so borrowed game data lives long enough during serialization.',
        'Use iterators and zero-cost abstractions to convert state to save records.',
        'Round-trip save and load a game session and verify state integrity.',
      ],
    },
    {
      id: 'cpp-ray-tracer',
      title: 'CMake C++ ray tracer',
      level: 'advanced',
      pitch:
        'Build a C++ ray tracer managed by CMake that renders spheres and planes with lighting, shadows, and reflections to an image file. Use polymorphism for shape types, smart pointers for scene objects, and RAII for image buffer lifetimes.',
      skills: ['CMake', 'Polymorphism', 'Ray tracing', 'Smart pointers', '3D math'],
      milestones: [
        'Set up a CMake project that compiles and links a command-line ray tracer.',
        'Implement ray-sphere and ray-plane intersection with lighting and shadows.',
        'Use polymorphic shape classes and smart pointers for the scene graph.',
        'Render a test scene to a PPM/PNG image and verify shadows and reflections.',
      ],
    },
    {
      id: 'rust-roguelike-ecs',
      title: 'Rust roguelike with ECS & FOV',
      level: 'expert',
      pitch:
        'Create a turn-based roguelike in Rust using an Entity Component System where entities are composed of components and systems process them in batches. Implement a field-of-view algorithm and A* pathfinding so monsters can hunt the player through procedurally generated dungeon rooms.',
      skills: ['ECS', 'Field-of-view', 'A* pathfinding', 'Rust ownership', 'Procedural generation'],
      milestones: [
        'Build an ECS with entities, components, and systems processing archetypes.',
        'Implement grid-based field-of-view using raycasting or shadowcasting.',
        'Add A* pathfinding for monster navigation toward the player.',
        'Generate dungeon rooms and corridors and run a complete turn-based loop.',
      ],
    },
    {
      id: 'cpp-ml-from-scratch',
      title: 'ML from scratch with C++/Rust FFI bridge',
      level: 'expert',
      pitch:
        'Implement linear regression and a small neural network from scratch in C++ using only matrix math and gradient descent, with no ML library. Then expose inference through a C ABI so Rust code can call the trained model, bridging systems languages and AI.',
      skills: ['Gradient descent', 'Backpropagation', 'Matrix math', 'C ABI/FFI', 'C++/Rust interop'],
      milestones: [
        'Implement matrix operations and linear regression trained with gradient descent.',
        'Build a small feedforward neural network with backpropagation from scratch.',
        'Expose model inference through a versioned C ABI with opaque handles.',
        'Call the trained model from Rust via FFI and verify predictions match.',
      ],
    },
  ],
  certifications: [],
  books: [
    'cpp-tour',
    'effective-modern-cpp',
    'algorithm-design',
    'game-patterns',
    'rust-book',
    'programming-rust',
    'game-ai',
  ],
}
