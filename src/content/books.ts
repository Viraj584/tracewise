import type { Book } from './schema'

export const books: Book[] = [
  {
    id: "inclusive-design",
    title: "Inclusive Design Patterns",
    authors: "Heydon Pickering",
    year: 2016,
    topics: ["frontend", "fullstack"],
    level: "core",
    why: "Starts with accessible markup and follows actual keyboard and assistive-technology interactions."
  },
  {
    id: "css-secrets",
    title: "CSS Secrets",
    authors: "Lea Verou",
    year: 2015,
    topics: ["frontend"],
    level: "advanced",
    why: "Derives visual effects from the behavior of gradients, borders and layout."
  },
  {
    id: "ddia",
    title: "Designing Data-Intensive Applications",
    authors: "Martin Kleppmann",
    year: 2017,
    topics: ["backend", "databases", "data-engineering", "fullstack", "cloud", "blockchain"],
    level: "advanced",
    why: "Works from storage engines to distributed consistency and makes each failure assumption explicit."
  },
  {
    id: "api-design",
    title: "API Design Patterns",
    authors: "JJ Geewax",
    year: 2021,
    topics: ["backend"],
    level: "advanced",
    why: "Gives names and worked examples to recurring pagination, resource and lifecycle decisions."
  },
  {
    id: "continuous-delivery",
    title: "Continuous Delivery",
    authors: "Jez Humble and David Farley",
    year: 2010,
    topics: ["devops", "qa-testing"],
    level: "advanced",
    why: "Connects build provenance and automated feedback to release risk."
  },
  {
    id: "sre-book",
    title: "Site Reliability Engineering",
    authors: "Betsy Beyer, Chris Jones, Jennifer Petoff and Niall Richard Murphy (editors)",
    year: 2016,
    topics: ["sre", "devops", "cloud"],
    level: "advanced",
    why: "Uses operational cases to explain error budgets, overload and incident response."
  },
  {
    id: "systems-performance",
    title: "Systems Performance",
    authors: "Brendan Gregg",
    year: 2020,
    topics: ["linux", "sre", "systems-programming"],
    level: "advanced",
    why: "Connects workload symptoms to measured utilization, saturation and errors."
  },
  {
    id: "isl",
    title: "An Introduction to Statistical Learning",
    authors: "Gareth James, Daniela Witten, Trevor Hastie and Robert Tibshirani",
    year: 2013,
    topics: ["data-science", "machine-learning"],
    level: "core",
    why: "Pairs approachable statistical intuition with practical model comparisons."
  },
  {
    id: "practical-stats",
    title: "Practical Statistics for Data Scientists",
    authors: "Peter Bruce, Andrew Bruce and Peter Gedeck",
    year: 2020,
    topics: ["data-science", "python"],
    level: "core",
    why: "Places sampling, experiments and prediction in the same applied workflow."
  },
  {
    id: "data-fundamentals",
    title: "Fundamentals of Data Engineering",
    authors: "Joe Reis and Matt Housley",
    year: 2022,
    topics: ["data-engineering"],
    level: "core",
    why: "Organizes storage and processing decisions around the lifecycle of a dataset."
  },
  {
    id: "deep-learning",
    title: "Deep Learning",
    authors: "Ian Goodfellow, Yoshua Bengio and Aaron Courville",
    year: 2016,
    topics: ["machine-learning", "ai-engineering"],
    level: "advanced",
    why: "Derives learning objectives and gradients before building deep architectures."
  },
  {
    id: "ml-design",
    title: "Designing Machine Learning Systems",
    authors: "Chip Huyen",
    year: 2022,
    topics: ["mlops", "machine-learning", "ai-engineering"],
    level: "advanced",
    why: "Explains how changing inputs and delayed labels alter production evaluation."
  },
  {
    id: "nlp-transformers",
    title: "Natural Language Processing with Transformers",
    authors: "Lewis Tunstall, Leandro von Werra and Thomas Wolf",
    year: 2022,
    topics: ["ai-engineering", "python"],
    level: "core",
    why: "Traces text classification and generation from tokenization through evaluation."
  },
  {
    id: "security-engineering",
    title: "Security Engineering",
    authors: "Ross Anderson",
    year: 2020,
    topics: ["cybersecurity-defensive", "cybersecurity-offensive"],
    level: "advanced",
    why: "Examines how economics, incentives and human procedures affect technical controls."
  },
  {
    id: "security-monitoring",
    title: "The Practice of Network Security Monitoring",
    authors: "Richard Bejtlich",
    year: 2013,
    topics: ["cybersecurity-defensive", "networking"],
    level: "core",
    why: "Shows how analysts connect network observations to an investigative timeline."
  },
  {
    id: "threat-modeling",
    title: "Threat Modeling: Designing for Security",
    authors: "Adam Shostack",
    year: 2014,
    topics: ["cybersecurity-defensive", "cybersecurity-offensive"],
    level: "core",
    why: "Turns architecture diagrams into reviewable assumptions and design questions."
  },
  {
    id: "android-ranch",
    title: "Android Programming: The Big Nerd Ranch Guide",
    authors: "Bryan Sills, Brian Gardner, Kristin Marsicano and Chris Stewart",
    year: 2022,
    topics: ["mobile", "kotlin"],
    level: "core",
    why: "Builds Android applications incrementally while explaining lifecycle and state."
  },
  {
    id: "ios-ranch",
    title: "iOS Programming: The Big Nerd Ranch Guide",
    authors: "Christian Keur, Aaron Hillegass and Mikey Ward",
    year: 2020,
    topics: ["mobile", "swift"],
    level: "core",
    why: "Uses small applications to connect view controllers, navigation and persistence."
  },
  {
    id: "making-embedded",
    title: "Making Embedded Systems",
    authors: "Elecia White",
    year: 2011,
    topics: ["embedded-iot", "hardware", "c"],
    level: "core",
    why: "Teaches hardware bring-up and debugging through observable signals and bounded resources."
  },
  {
    id: "tinyml",
    title: "TinyML",
    authors: "Pete Warden and Daniel Situnayake",
    year: 2019,
    topics: ["embedded-iot", "hardware", "machine-learning"],
    level: "advanced",
    why: "Follows a model from training to inference on a constrained microcontroller."
  },
  {
    id: "game-patterns",
    title: "Game Programming Patterns",
    authors: "Robert Nystrom",
    year: 2014,
    topics: ["game-dev", "cpp"],
    level: "core",
    why: "Shows how update loops, components and object pools interact inside a running game."
  },
  {
    id: "real-time-rendering",
    title: "Real-Time Rendering",
    authors: "Tomas Akenine-Möller, Eric Haines, Naty Hoffman, Angelo Pesce, Michał Iwanicki and Sébastien Hillaire",
    year: 2018,
    topics: ["game-dev", "gpu-hpc"],
    level: "advanced",
    why: "Connects shading and visibility algorithms to real-time frame budgets."
  },
  {
    id: "csapp",
    title: "Computer Systems: A Programmer's Perspective",
    authors: "Randal E. Bryant and David R. O'Hallaron",
    year: 2015,
    topics: ["systems-programming", "c", "os-internals"],
    level: "core",
    why: "Follows C programs through compilation, memory, linking and process execution."
  },
  {
    id: "apue",
    title: "Advanced Programming in the UNIX Environment",
    authors: "W. Richard Stevens and Stephen A. Rago",
    year: 2013,
    topics: ["systems-programming", "linux", "c"],
    level: "advanced",
    why: "Documents Unix process, file and terminal interfaces with runnable programs."
  },
  {
    id: "top-down",
    title: "Computer Networking: A Top-Down Approach",
    authors: "James F. Kurose and Keith W. Ross",
    year: 2021,
    topics: ["networking", "backend"],
    level: "core",
    why: "Starts at familiar applications and traces their requirements down the network stack."
  },
  {
    id: "tcp-illustrated",
    title: "TCP/IP Illustrated, Volume 1: The Protocols",
    authors: "W. Richard Stevens",
    year: 1994,
    topics: ["networking"],
    level: "advanced",
    why: "Annotated packet traces make sequence numbers, windows and timers tangible."
  },
  {
    id: "database-internals",
    title: "Database Internals",
    authors: "Alex Petrov",
    year: 2019,
    topics: ["databases", "systems-programming"],
    level: "advanced",
    why: "Links page layouts and compaction to the behavior of distributed storage."
  },
  {
    id: "mastering-ethereum",
    title: "Mastering Ethereum",
    authors: "Andreas M. Antonopoulos and Gavin Wood",
    year: 2018,
    topics: ["blockchain", "solidity"],
    level: "core",
    why: "Explains the transaction, execution and contract models underlying Ethereum applications."
  },
  {
    id: "testing-lisa",
    title: "Agile Testing",
    authors: "Lisa Crispin and Janet Gregory",
    year: 2009,
    topics: ["qa-testing"],
    level: "core",
    why: "Organizes testing responsibilities around a team's decisions and feedback needs."
  },
  {
    id: "unit-testing",
    title: "Unit Testing Principles, Practices, and Patterns",
    authors: "Vladimir Khorikov",
    year: 2020,
    topics: ["qa-testing", "c-sharp"],
    level: "core",
    why: "Evaluates tests by regression protection, coupling and maintenance cost."
  },
  {
    id: "crafting-interpreters",
    title: "Crafting Interpreters",
    authors: "Robert Nystrom",
    year: 2021,
    topics: ["compilers", "c", "java"],
    level: "core",
    why: "Builds two interpreters and makes each representation transition visible."
  },
  {
    id: "dragon-book",
    title: "Compilers: Principles, Techniques, and Tools",
    authors: "Alfred V. Aho, Monica S. Lam, Ravi Sethi and Jeffrey D. Ullman",
    year: 2006,
    topics: ["compilers"],
    level: "advanced",
    why: "Develops the formal tools behind parsing, data flow and code generation."
  },
  {
    id: "ostep",
    title: "Operating Systems: Three Easy Pieces",
    authors: "Remzi H. Arpaci-Dusseau and Andrea C. Arpaci-Dusseau",
    year: 2018,
    topics: ["os-internals", "linux"],
    level: "core",
    why: "Breaks operating systems into virtualization, concurrency and persistence with exercises."
  },
  {
    id: "xv6-book",
    title: "xv6: a simple, Unix-like teaching operating system",
    authors: "Russ Cox, M. Frans Kaashoek and Robert Morris",
    year: 2020,
    topics: ["os-internals", "c"],
    level: "advanced",
    why: "Walks directly from kernel source to the invariants behind traps, locks and filesystem operations."
  },
  {
    id: "cuda-programming",
    title: "Programming Massively Parallel Processors",
    authors: "David B. Kirk and Wen-mei W. Hwu",
    year: 2010,
    topics: ["gpu-hpc", "cuda"],
    level: "core",
    why: "Builds parallel algorithms around memory access, thread cooperation and measured throughput."
  },
  {
    id: "parallel-computer",
    title: "Computer Architecture: A Quantitative Approach",
    authors: "John L. Hennessy and David A. Patterson",
    year: 2017,
    topics: ["gpu-hpc", "vlsi-digital-design"],
    level: "expert",
    why: "Uses workload measurements to evaluate pipeline, memory and parallelism tradeoffs."
  },
  {
    id: "harris-digital",
    title: "Digital Design and Computer Architecture",
    authors: "David Money Harris and Sarah L. Harris",
    year: 2012,
    topics: ["hardware", "vlsi-digital-design", "verilog", "vhdl"],
    level: "core",
    why: "Builds from combinational logic to a working processor with HDL examples."
  },
  {
    id: "cmos-vlsi",
    title: "CMOS VLSI Design: A Circuits and Systems Perspective",
    authors: "Neil H. E. Weste and David Money Harris",
    year: 2011,
    topics: ["vlsi-digital-design"],
    level: "advanced",
    why: "Connects transistor circuits to delay, power and physical design decisions."
  },
  {
    id: "modern-robotics",
    title: "Modern Robotics: Mechanics, Planning, and Control",
    authors: "Kevin M. Lynch and Frank C. Park",
    year: 2017,
    topics: ["robotics"],
    level: "advanced",
    why: "Uses a consistent frame convention for kinematics, dynamics and planning."
  },
  {
    id: "probabilistic-robotics",
    title: "Probabilistic Robotics",
    authors: "Sebastian Thrun, Wolfram Burgard and Dieter Fox",
    year: 2005,
    topics: ["robotics"],
    level: "advanced",
    why: "Derives localization and mapping from explicit probabilistic sensor models."
  },
  {
    id: "quantum-computation",
    title: "Quantum Computation and Quantum Information",
    authors: "Michael A. Nielsen and Isaac L. Chuang",
    year: 2000,
    topics: ["quantum-computing"],
    level: "advanced",
    why: "Develops circuits, algorithms and channels from a common mathematical model."
  },
  {
    id: "quantum-country",
    title: "Quantum Computing Since Democritus",
    authors: "Scott Aaronson",
    year: 2013,
    topics: ["quantum-computing"],
    level: "advanced",
    why: "Connects quantum computation to information, complexity and the limits of efficient algorithms."
  },
  {
    id: "electronics-art",
    title: "The Art of Electronics",
    authors: "Paul Horowitz and Winfield Hill",
    year: 2015,
    topics: ["hardware", "embedded-iot"],
    level: "advanced",
    why: "Shows how component imperfections change the behavior of real analog and digital circuits."
  },
  {
    id: "practical-electronics",
    title: "Practical Electronics for Inventors",
    authors: "Paul Scherz and Simon Monk",
    year: 2016,
    topics: ["hardware", "robotics"],
    level: "foundation",
    why: "Pairs component selection and circuit diagrams with practical bench measurements."
  },
  {
    id: "computer-organization",
    title: "Computer Organization and Design: The Hardware/Software Interface",
    authors: "David A. Patterson and John L. Hennessy",
    year: 2014,
    topics: ["hardware", "systems-programming", "vlsi-digital-design"],
    level: "core",
    why: "Follows a program through instructions, datapaths, caches and I/O."
  },
  {
    id: "pro-git",
    title: "Pro Git",
    authors: "Scott Chacon and Ben Straub",
    year: 2014,
    topics: ["git", "devops"],
    level: "foundation",
    why: "Connects everyday branching and recovery to Git's object graph."
  },
  {
    id: "linux-command",
    title: "The Linux Command Line",
    authors: "William Shotts",
    year: 2019,
    topics: ["linux", "bash"],
    level: "foundation",
    why: "Builds terminal fluency from navigation through pipelines to complete shell scripts."
  },
  {
    id: "linux-interface",
    title: "The Linux Programming Interface",
    authors: "Michael Kerrisk",
    year: 2010,
    topics: ["linux", "c", "os-internals"],
    level: "advanced",
    why: "Pairs syscall semantics with detailed experiments on processes and file descriptors."
  },
  {
    id: "how-linux",
    title: "How Linux Works",
    authors: "Brian Ward",
    year: 2021,
    topics: ["linux"],
    level: "core",
    why: "Follows boot, storage and networking through inspectable system interfaces."
  },
  {
    id: "algorithm-design",
    title: "The Algorithm Design Manual",
    authors: "Steven S. Skiena",
    year: 2020,
    topics: ["dsa"],
    level: "core",
    why: "Connects problem recognition to concrete algorithm selection through worked cases."
  },
  {
    id: "clrs",
    title: "Introduction to Algorithms",
    authors: "Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest and Clifford Stein",
    year: 2022,
    topics: ["dsa"],
    level: "advanced",
    why: "Derives correctness and time bounds alongside pseudocode."
  },
  {
    id: "competitive",
    title: "Guide to Competitive Programming",
    authors: "Antti Laaksonen",
    year: 2020,
    topics: ["dsa", "cpp"],
    level: "advanced",
    why: "Connects constraints and contest techniques with concise implementations."
  },
  {
    id: "sicp",
    title: "Structure and Interpretation of Computer Programs",
    authors: "Harold Abelson and Gerald Jay Sussman with Julie Sussman",
    year: 1996,
    topics: ["compilers", "dsa"],
    level: "core",
    why: "Builds procedures, interpreters and machines from a small set of abstractions."
  },
  {
    id: "code-petzold",
    title: "Code: The Hidden Language of Computer Hardware and Software",
    authors: "Charles Petzold",
    year: 2022,
    topics: ["hardware", "systems-programming"],
    level: "foundation",
    why: "Constructs a working mental model of computation from switches and encodings."
  },
  {
    id: "elements-computing",
    title: "The Elements of Computing Systems",
    authors: "Noam Nisan and Shimon Schocken",
    year: 2021,
    topics: ["hardware", "compilers"],
    level: "core",
    why: "Guides readers through building a computer and its software stack in layers."
  },
  {
    id: "discrete-math",
    title: "Discrete Mathematics and Its Applications",
    authors: "Kenneth H. Rosen",
    year: 2019,
    topics: ["dsa"],
    level: "core",
    why: "Supplies the logic, counting and graph foundations behind algorithm proofs."
  },
  {
    id: "concrete-math",
    title: "Concrete Mathematics",
    authors: "Ronald L. Graham, Donald E. Knuth and Oren Patashnik",
    year: 1994,
    topics: ["dsa"],
    level: "advanced",
    why: "Works through sums and recurrences used to analyze algorithms."
  },
  {
    id: "algorithm-design-kt",
    title: "Algorithm Design",
    authors: "Jon Kleinberg and Éva Tardos",
    year: 2005,
    topics: ["dsa"],
    level: "advanced",
    why: "Develops proof techniques for greedy algorithms, reductions and dynamic programming."
  },
  {
    id: "functional-ds",
    title: "Purely Functional Data Structures",
    authors: "Chris Okasaki",
    year: 1998,
    topics: ["dsa", "compilers"],
    level: "advanced",
    why: "Uses structural sharing and amortization to explain persistent collections."
  },
  {
    id: "pearls",
    title: "Programming Pearls",
    authors: "Jon Bentley",
    year: 1999,
    topics: ["dsa", "systems-programming"],
    level: "core",
    why: "Turns constraints on space and time into specific data representation choices."
  },
  {
    id: "kr-c",
    title: "The C Programming Language",
    authors: "Brian W. Kernighan and Dennis M. Ritchie",
    year: 1988,
    topics: ["c"],
    level: "core",
    why: "Compact exercises expose the relationship between arrays, pointers and interfaces."
  },
  {
    id: "modern-c",
    title: "Modern C",
    authors: "Jens Gustedt",
    year: 2019,
    topics: ["c"],
    level: "core",
    why: "Develops modern C semantics through types, object lifetimes and atomics."
  },
  {
    id: "c-interfaces",
    title: "C Interfaces and Implementations",
    authors: "David R. Hanson",
    year: 1997,
    topics: ["c", "systems-programming"],
    level: "advanced",
    why: "Demonstrates how opaque types and narrow interfaces make C modules reusable."
  },
  {
    id: "cpp-tour",
    title: "A Tour of C++",
    authors: "Bjarne Stroustrup",
    year: 2022,
    topics: ["cpp"],
    level: "core",
    why: "Surveys resource management, generic programming and the standard library together."
  },
  {
    id: "effective-modern-cpp",
    title: "Effective Modern C++",
    authors: "Scott Meyers",
    year: 2014,
    topics: ["cpp"],
    level: "advanced",
    why: "Uses concrete cases to expose deduction and ownership surprises."
  },
  {
    id: "cpp-concurrency",
    title: "C++ Concurrency in Action",
    authors: "Anthony Williams",
    year: 2019,
    topics: ["cpp", "systems-programming"],
    level: "advanced",
    why: "Builds from thread lifetime to synchronization and the memory model."
  },
  {
    id: "rust-book",
    title: "The Rust Programming Language",
    authors: "Steve Klabnik and Carol Nichols",
    year: 2019,
    topics: ["rust"],
    level: "foundation",
    why: "Introduces ownership through compiler feedback and progressively larger programs."
  },
  {
    id: "programming-rust",
    title: "Programming Rust",
    authors: "Jim Blandy, Jason Orendorff and Leonora F. S. Tindall",
    year: 2021,
    topics: ["rust", "systems-programming"],
    level: "core",
    why: "Links borrowing and traits to practical systems interfaces."
  },
  {
    id: "rust-rustaceans",
    title: "Rust for Rustaceans",
    authors: "Jon Gjengset",
    year: 2021,
    topics: ["rust"],
    level: "advanced",
    why: "Explains interface design, dispatch and asynchronous code for experienced Rust users."
  },
  {
    id: "go-language",
    title: "The Go Programming Language",
    authors: "Alan A. A. Donovan and Brian W. Kernighan",
    year: 2015,
    topics: ["go"],
    level: "core",
    why: "Uses small composable examples to explain interfaces and concurrent pipelines."
  },
  {
    id: "go-concurrency",
    title: "Concurrency in Go",
    authors: "Katherine Cox-Buday",
    year: 2017,
    topics: ["go"],
    level: "advanced",
    why: "Develops cancellation and pipeline patterns with clear ownership of channels."
  },
  {
    id: "learning-go",
    title: "Learning Go",
    authors: "Jon Bodner",
    year: 2021,
    topics: ["go", "backend"],
    level: "foundation",
    why: "Shows how Go's types and error handling shape idiomatic program structure."
  },
  {
    id: "python-crash",
    title: "Python Crash Course",
    authors: "Eric Matthes",
    year: 2023,
    topics: ["python"],
    level: "foundation",
    why: "Combines first programs with projects that require organizing multiple modules."
  },
  {
    id: "fluent-python",
    title: "Fluent Python",
    authors: "Luciano Ramalho",
    year: 2022,
    topics: ["python"],
    level: "advanced",
    why: "Explains protocols and the data model beneath familiar Python syntax."
  },
  {
    id: "effective-python",
    title: "Effective Python",
    authors: "Brett Slatkin",
    year: 2015,
    topics: ["python"],
    level: "core",
    why: "Uses paired examples to explain Python interface and iteration choices."
  },
  {
    id: "python-data",
    title: "Python for Data Analysis",
    authors: "Wes McKinney",
    year: 2022,
    topics: ["python", "data-science"],
    level: "core",
    why: "Works through indexing, joining and reshaping tabular data in pandas."
  },
  {
    id: "eloquent-js",
    title: "Eloquent JavaScript",
    authors: "Marijn Haverbeke",
    year: 2018,
    topics: ["javascript", "frontend"],
    level: "foundation",
    why: "Builds interpreters, browser programs and asynchronous applications through exercises."
  },
  {
    id: "javascript-guide",
    title: "JavaScript: The Definitive Guide",
    authors: "David Flanagan",
    year: 2020,
    topics: ["javascript"],
    level: "core",
    why: "Explains language semantics alongside browser and server APIs."
  },
  {
    id: "effective-ts",
    title: "Effective TypeScript",
    authors: "Dan Vanderkam",
    year: 2024,
    topics: ["typescript"],
    level: "core",
    why: "Uses small type-checking examples to clarify inference and API boundaries."
  },
  {
    id: "programming-ts",
    title: "Programming TypeScript",
    authors: "Boris Cherny",
    year: 2019,
    topics: ["typescript"],
    level: "core",
    why: "Derives safe interfaces from unions, narrowing and generic constraints."
  },
  {
    id: "effective-java",
    title: "Effective Java",
    authors: "Joshua Bloch",
    year: 2018,
    topics: ["java"],
    level: "advanced",
    why: "Uses library design examples to reason about generics, immutability and equality."
  },
  {
    id: "java-concurrency",
    title: "Java Concurrency in Practice",
    authors: "Brian Goetz, Tim Peierls, Joshua Bloch, Joseph Bowbeer, David Holmes and Doug Lea",
    year: 2006,
    topics: ["java"],
    level: "advanced",
    why: "Explains visibility and safe publication before introducing concurrent building blocks."
  },
  {
    id: "head-first-java",
    title: "Head First Java",
    authors: "Kathy Sierra, Bert Bates and Trisha Gee",
    year: 2022,
    topics: ["java"],
    level: "foundation",
    why: "Introduces objects and collections through visual explanations and exercises."
  },
  {
    id: "kotlin-action",
    title: "Kotlin in Action",
    authors: "Dmitry Jemerov and Svetlana Isakova",
    year: 2017,
    topics: ["kotlin"],
    level: "core",
    why: "Explains nullability and lambdas in the context of JVM interoperability."
  },
  {
    id: "kotlin-coroutines",
    title: "Kotlin Coroutines: Deep Dive",
    authors: "Marcin Moskala",
    year: 2022,
    topics: ["kotlin", "mobile"],
    level: "advanced",
    why: "Develops structured concurrency from suspension, scopes and cancellation."
  },
  {
    id: "csharp-depth",
    title: "C# in Depth",
    authors: "Jon Skeet",
    year: 2019,
    topics: ["c-sharp"],
    level: "advanced",
    why: "Traces the semantics behind language features such as async and generics."
  },
  {
    id: "csharp-nutshell",
    title: "C# 10 in a Nutshell",
    authors: "Joseph Albahari",
    year: 2022,
    topics: ["c-sharp"],
    level: "core",
    why: "Pairs a language reference with explanations of runtime and library behavior."
  },
  {
    id: "swift-programming",
    title: "Swift Programming: The Big Nerd Ranch Guide",
    authors: "Matthew Mathias and John Gallagher",
    year: 2016,
    topics: ["swift"],
    level: "core",
    why: "Builds value semantics and protocol-oriented design through incremental programs."
  },
  {
    id: "dart-action",
    title: "Dart in Action",
    authors: "Chris Buckett",
    year: 2013,
    topics: ["dart"],
    level: "core",
    why: "Documents the original language and isolate model for readers studying Dart's evolution."
  },
  {
    id: "flutter-action",
    title: "Flutter in Action",
    authors: "Eric Windmill",
    year: 2019,
    topics: ["dart", "mobile"],
    level: "core",
    why: "Follows widget composition through interaction, navigation and application state."
  },
  {
    id: "sql-learning",
    title: "Learning SQL",
    authors: "Alan Beaulieu",
    year: 2020,
    topics: ["sql", "databases"],
    level: "foundation",
    why: "Uses repeatable queries to show how joins and grouping change result sets."
  },
  {
    id: "sql-antipatterns",
    title: "SQL Antipatterns",
    authors: "Bill Karwin",
    year: 2010,
    topics: ["sql", "databases"],
    level: "core",
    why: "Diagnoses schema and query designs through the failures they produce."
  },
  {
    id: "sql-performance",
    title: "SQL Performance Explained",
    authors: "Markus Winand",
    year: 2012,
    topics: ["sql", "databases"],
    level: "advanced",
    why: "Uses access paths to explain compound indexes and efficient predicates."
  },
  {
    id: "shell-classic",
    title: "Classic Shell Scripting",
    authors: "Arnold Robbins and Nelson H. F. Beebe",
    year: 2005,
    topics: ["bash", "linux"],
    level: "core",
    why: "Composes standard text-processing tools into portable scripts."
  },
  {
    id: "bash-learning",
    title: "Learning the bash Shell",
    authors: "Cameron Newham",
    year: 2005,
    topics: ["bash"],
    level: "foundation",
    why: "Develops quoting, expansion and process control from interactive examples."
  },
  {
    id: "verilog-hdl",
    title: "Verilog HDL",
    authors: "Samir Palnitkar",
    year: 2003,
    topics: ["verilog", "vlsi-digital-design"],
    level: "core",
    why: "Distinguishes structural and behavioral models with simulation examples."
  },
  {
    id: "vhdl-designers",
    title: "The Designer's Guide to VHDL",
    authors: "Peter J. Ashenden",
    year: 2008,
    topics: ["vhdl", "vlsi-digital-design"],
    level: "advanced",
    why: "Connects simulation semantics to practical hardware description."
  },
  {
    id: "fpga-verilog",
    title: "FPGA Prototyping by Verilog Examples",
    authors: "Pong P. Chu",
    year: 2008,
    topics: ["verilog", "hardware"],
    level: "core",
    why: "Develops synthesizable peripherals alongside testable RTL."
  },
  {
    id: "fpga-vhdl",
    title: "FPGA Prototyping by VHDL Examples",
    authors: "Pong P. Chu",
    year: 2008,
    topics: ["vhdl", "hardware"],
    level: "core",
    why: "Builds a progression from simple gates to complete FPGA peripheral interfaces."
  },
  {
    id: "cuda-example",
    title: "CUDA by Example",
    authors: "Jason Sanders and Edward Kandrot",
    year: 2010,
    topics: ["cuda", "gpu-hpc"],
    level: "core",
    why: "Introduces the GPU execution model through small testable kernels."
  },
  {
    id: "solidity-programming",
    title: "Solidity Programming Essentials",
    authors: "Ritesh Modi",
    year: 2018,
    topics: ["solidity", "blockchain"],
    level: "core",
    why: "Documents contract structure and deployment in the early Solidity ecosystem."
  },
  {
    id: "clean-code",
    title: "Clean Code",
    authors: "Robert C. Martin",
    year: 2008,
    topics: ["java", "qa-testing"],
    level: "core",
    why: "Provides review exercises around names, function boundaries and test readability."
  },
  {
    id: "pragmatic",
    title: "The Pragmatic Programmer",
    authors: "David Thomas and Andrew Hunt",
    year: 2019,
    topics: ["fullstack", "backend"],
    level: "core",
    why: "Frames debugging, contracts and automation as everyday engineering habits."
  },
  {
    id: "refactoring",
    title: "Refactoring",
    authors: "Martin Fowler",
    year: 2018,
    topics: ["javascript", "qa-testing"],
    level: "core",
    why: "Demonstrates behavior-preserving design changes as a sequence of small steps."
  },
  {
    id: "working-legacy",
    title: "Working Effectively with Legacy Code",
    authors: "Michael Feathers",
    year: 2004,
    topics: ["qa-testing", "fullstack"],
    level: "advanced",
    why: "Finds test seams in systems whose dependencies are hard to isolate."
  },
  {
    id: "software-philosophy",
    title: "A Philosophy of Software Design",
    authors: "John Ousterhout",
    year: 2018,
    topics: ["systems-programming", "backend"],
    level: "core",
    why: "Relates module interfaces to the complexity callers must understand."
  },
  {
    id: "site-workbook",
    title: "The Site Reliability Workbook",
    authors: "Betsy Beyer, Niall Richard Murphy, David K. Rensin, Kent Kawahara and Stephen Thorne (editors)",
    year: 2018,
    topics: ["sre"],
    level: "advanced",
    why: "Turns service objectives and incident response into operational exercises."
  },
  {
    id: "release-it",
    title: "Release It!",
    authors: "Michael T. Nygard",
    year: 2018,
    topics: ["sre", "backend"],
    level: "advanced",
    why: "Relates failure patterns to concrete timeout, isolation and capacity decisions."
  },
  {
    id: "accelerate",
    title: "Accelerate",
    authors: "Nicole Forsgren, Jez Humble and Gene Kim",
    year: 2018,
    topics: ["devops"],
    level: "core",
    why: "Explains how to study delivery performance using explicit measures."
  },
  {
    id: "kubernetes-action",
    title: "Kubernetes in Action",
    authors: "Marko Lukša",
    year: 2018,
    topics: ["cloud", "devops"],
    level: "core",
    why: "Connects pods, services and controllers through a deployed application."
  },
  {
    id: "terraform-running",
    title: "Terraform: Up & Running",
    authors: "Yevgeniy Brikman",
    year: 2022,
    topics: ["cloud", "devops"],
    level: "core",
    why: "Explains modules, state and change review through infrastructure examples."
  },
  {
    id: "distributed-systems",
    title: "Distributed Systems",
    authors: "Maarten van Steen and Andrew S. Tanenbaum",
    year: 2017,
    topics: ["backend", "cloud", "databases"],
    level: "advanced",
    why: "Develops coordination, replication and failure models using a common vocabulary."
  },
  {
    id: "database-system",
    title: "Database System Concepts",
    authors: "Abraham Silberschatz, Henry F. Korth and S. Sudarshan",
    year: 2019,
    topics: ["databases", "sql"],
    level: "core",
    why: "Connects the relational model to query execution and transaction processing."
  },
  {
    id: "streaming-systems",
    title: "Streaming Systems",
    authors: "Tyler Akidau, Slava Chernyak and Reuven Lax",
    year: 2018,
    topics: ["data-engineering"],
    level: "advanced",
    why: "Works through event time, triggers and the meaning of completeness in an unbounded stream."
  },
  {
    id: "warehouse-toolkit",
    title: "The Data Warehouse Toolkit",
    authors: "Ralph Kimball and Margy Ross",
    year: 2013,
    topics: ["data-engineering", "sql"],
    level: "core",
    why: "Shows how grain and dimensional keys determine which questions a warehouse can answer."
  },
  {
    id: "pattern-recognition",
    title: "Pattern Recognition and Machine Learning",
    authors: "Christopher M. Bishop",
    year: 2006,
    topics: ["machine-learning"],
    level: "advanced",
    why: "Develops probabilistic inference and prediction from mathematical foundations."
  },
  {
    id: "reinforcement-learning",
    title: "Reinforcement Learning: An Introduction",
    authors: "Richard S. Sutton and Andrew G. Barto",
    year: 2018,
    topics: ["machine-learning", "robotics"],
    level: "advanced",
    why: "Builds value estimation and policy learning from interacting agent examples."
  },
  {
    id: "hands-on-ml",
    title: "Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow",
    authors: "Aurélien Géron",
    year: 2022,
    topics: ["machine-learning", "python"],
    level: "core",
    why: "Works through preprocessing, training and validation in complete pipelines."
  },
  {
    id: "design-web",
    title: "Designing with Web Standards",
    authors: "Jeffrey Zeldman",
    year: 2003,
    topics: ["frontend"],
    level: "core",
    why: "Explains the separation of document structure and presentation in the evolution of web design."
  },
  {
    id: "web-accessibility",
    title: "A Web for Everyone",
    authors: "Sarah Horton and Whitney Quesenbery",
    year: 2014,
    topics: ["frontend", "qa-testing"],
    level: "core",
    why: "Uses user personas to connect accessibility requirements to interface decisions."
  },
  {
    id: "distributed-observability",
    title: "Distributed Systems Observability",
    authors: "Cindy Sridharan",
    year: 2018,
    topics: ["sre", "backend"],
    level: "core",
    why: "Explains when logs, metrics or traces can answer a production question."
  },
  {
    id: "linkers",
    title: "Linkers and Loaders",
    authors: "John R. Levine",
    year: 1999,
    topics: ["compilers", "systems-programming"],
    level: "advanced",
    why: "Traces symbols and relocations from object files to running images."
  },
  {
    id: "network-programming",
    title: "UNIX Network Programming, Volume 1",
    authors: "W. Richard Stevens, Bill Fenner and Andrew M. Rudoff",
    year: 2003,
    topics: ["networking", "c"],
    level: "advanced",
    why: "Develops socket lifecycle and I/O multiplexing with concrete client-server examples."
  },
  {
    id: "signals",
    title: "The Scientist and Engineer's Guide to Digital Signal Processing",
    authors: "Steven W. Smith",
    year: 1997,
    topics: ["hardware", "embedded-iot"],
    level: "core",
    why: "Uses sampled signals to build intuition for filtering and spectral analysis."
  },
  {
    id: "microelectronics",
    title: "Microelectronic Circuits",
    authors: "Adel S. Sedra and Kenneth C. Smith",
    year: 2015,
    topics: ["hardware", "vlsi-digital-design"],
    level: "advanced",
    why: "Relates transistor operating regions to amplifier and digital circuit behavior."
  },
  {
    id: "control",
    title: "Feedback Systems",
    authors: "Karl J. Åström and Richard M. Murray",
    year: 2008,
    topics: ["robotics", "hardware"],
    level: "advanced",
    why: "Explains stability and feedback from physical models and response curves."
  },
  {
    id: "real-time-collision",
    title: "Real-Time Collision Detection",
    authors: "Christer Ericson",
    year: 2005,
    topics: ["game-dev"],
    level: "advanced",
    why: "Connects spatial data structures to robust geometric intersection tests."
  },
  {
    id: "game-ai",
    title: "Artificial Intelligence for Games",
    authors: "Ian Millington and John Funge",
    year: 2009,
    topics: ["game-dev"],
    level: "advanced",
    why: "Coordinates movement, planning and decision-making techniques in game agents."
  },
  {
    id: "quantum-programming",
    title: "Programming Quantum Computers",
    authors: "Eric R. Johnston, Nic Harrigan and Mercedes Gimeno-Segovia",
    year: 2019,
    topics: ["quantum-computing"],
    level: "core",
    why: "Visualizes phase and interference while developing small executable quantum programs."
  }
]

