import type { Book } from './schema'

export const books: Book[] = [
  {
    id: "inclusive-design",
    title: "Inclusive Design Patterns",
    authors: "Heydon Pickering",
    year: 2016,
    topics: ["frontend", "fullstack"],
    level: "core",
    why: "Starts with accessible markup and follows actual keyboard and assistive-technology interactions. If you build forms, start with the registration example and follow one field from its label through validation and keyboard submission."
  },
  {
    id: "css-secrets",
    title: "CSS Secrets",
    authors: "Lea Verou",
    year: 2015,
    topics: ["frontend"],
    level: "advanced",
    why: "Derives visual effects from the behavior of gradients, borders and layout. A frontend developer can start with the backgrounds and borders chapter and reproduce a striped background by predicting its color stops."
  },
  {
    id: "ddia",
    title: "Designing Data-Intensive Applications",
    authors: "Martin Kleppmann",
    year: 2017,
    topics: ["backend", "databases", "data-engineering", "fullstack", "cloud", "blockchain"],
    level: "advanced",
    why: "Works from storage engines to distributed consistency and makes each failure assumption explicit. For a backend engineer choosing a consistency guarantee, read replication before transactions and compare what each promises after a writer fails."
  },
  {
    id: "api-design",
    title: "API Design Patterns",
    authors: "JJ Geewax",
    year: 2021,
    topics: ["backend"],
    level: "advanced",
    why: "Gives names and worked examples to recurring pagination, resource and lifecycle decisions. API maintainers should pair the pagination and filtering patterns and decide what a page token means when a collection changes between requests."
  },
  {
    id: "continuous-delivery",
    title: "Continuous Delivery",
    authors: "Jez Humble and David Farley",
    year: 2010,
    topics: ["devops", "qa-testing"],
    level: "advanced",
    why: "Connects build provenance and automated feedback to release risk. Release engineers should start with the deployment pipeline and acceptance testing chapters and trace one binary from commit to production."
  },
  {
    id: "sre-book",
    title: "Site Reliability Engineering",
    authors: "Betsy Beyer, Chris Jones, Jennifer Petoff and Niall Richard Murphy (editors)",
    year: 2016,
    topics: ["sre", "devops", "cloud"],
    level: "advanced",
    why: "Uses operational cases to explain error budgets, overload and incident response. For a first on-call rotation, pair the service level objectives chapter with monitoring distributed systems and design an alert around a user-visible failure."
  },
  {
    id: "systems-performance",
    title: "Systems Performance",
    authors: "Brendan Gregg",
    year: 2020,
    topics: ["linux", "sre", "systems-programming"],
    level: "advanced",
    why: "Connects workload symptoms to measured utilization, saturation and errors. Linux operators can start with the methodologies chapter, then use the CPU and disk chapters to distinguish time spent running from time spent waiting."
  },
  {
    id: "isl",
    title: "An Introduction to Statistical Learning",
    authors: "Gareth James, Daniela Witten, Trevor Hastie and Robert Tibshirani",
    year: 2013,
    topics: ["data-science", "machine-learning"],
    level: "core",
    why: "Pairs approachable statistical intuition with practical model comparisons. For a first modeling course, follow linear regression with resampling and use the labs to see why training error gives an optimistic estimate."
  },
  {
    id: "practical-stats",
    title: "Practical Statistics for Data Scientists",
    authors: "Peter Bruce, Andrew Bruce and Peter Gedeck",
    year: 2020,
    topics: ["data-science", "python"],
    level: "core",
    why: "Places sampling, experiments and prediction in the same applied workflow. Analysts planning an experiment should pair the chapters on sampling distributions and statistical experiments before interpreting a difference in conversion rates."
  },
  {
    id: "data-fundamentals",
    title: "Fundamentals of Data Engineering",
    authors: "Joe Reis and Matt Housley",
    year: 2022,
    topics: ["data-engineering"],
    level: "core",
    why: "Organizes storage and processing decisions around the lifecycle of a dataset. For an engineer taking ownership of a pipeline, read ingestion and serving together and work backwards from a consumer's freshness requirement."
  },
  {
    id: "deep-learning",
    title: "Deep Learning",
    authors: "Ian Goodfellow, Yoshua Bengio and Aaron Courville",
    year: 2016,
    topics: ["machine-learning", "ai-engineering"],
    level: "advanced",
    why: "Derives learning objectives and gradients before building deep architectures. Readers comfortable with linear algebra should pair feedforward networks with optimization and derive the update for a single layer before adding depth."
  },
  {
    id: "ml-design",
    title: "Designing Machine Learning Systems",
    authors: "Chip Huyen",
    year: 2022,
    topics: ["mlops", "machine-learning", "ai-engineering"],
    level: "advanced",
    why: "Explains how changing inputs and delayed labels alter production evaluation. For an ML engineer inheriting a live model, start with data distribution shifts and monitoring, then decide when feedback is reliable enough to trigger retraining."
  },
  {
    id: "nlp-transformers",
    title: "Natural Language Processing with Transformers",
    authors: "Lewis Tunstall, Leandro von Werra and Thomas Wolf",
    year: 2022,
    topics: ["ai-engineering", "python"],
    level: "core",
    why: "Traces text classification and generation from tokenization through evaluation. Python users with a trained classifier should read token classification and question answering together to see how token boundaries change the labels a model receives."
  },
  {
    id: "security-engineering",
    title: "Security Engineering",
    authors: "Ross Anderson",
    year: 2020,
    topics: ["cybersecurity-defensive", "cybersecurity-offensive"],
    level: "advanced",
    why: "Examines how economics, incentives and human procedures affect technical controls. System designers should pair the chapters on protocols and security economics and identify who bears the cost when a technically sound control fails in practice."
  },
  {
    id: "security-monitoring",
    title: "The Practice of Network Security Monitoring",
    authors: "Richard Bejtlich",
    year: 2013,
    topics: ["cybersecurity-defensive", "networking"],
    level: "core",
    why: "Shows how analysts connect network observations to an investigative timeline. A junior analyst can start with the data collection and analysis material and follow a single alert back to the session evidence that supports it."
  },
  {
    id: "threat-modeling",
    title: "Threat Modeling: Designing for Security",
    authors: "Adam Shostack",
    year: 2014,
    topics: ["cybersecurity-defensive", "cybersecurity-offensive"],
    level: "core",
    why: "Turns architecture diagrams into reviewable assumptions and design questions. For an engineer reviewing a new service, read the data-flow modeling and STRIDE material together and mark where a change in trust creates a design obligation."
  },
  {
    id: "android-ranch",
    title: "Android Programming: The Big Nerd Ranch Guide",
    authors: "Bryan Sills, Brian Gardner, Kristin Marsicano and Chris Stewart",
    year: 2022,
    topics: ["mobile", "kotlin"],
    level: "core",
    why: "Builds Android applications incrementally while explaining lifecycle and state. A Kotlin learner should concentrate on the activity lifecycle and saved state chapters and predict which quiz state survives rotation and process death."
  },
  {
    id: "ios-ranch",
    title: "iOS Programming: The Big Nerd Ranch Guide",
    authors: "Christian Keur, Aaron Hillegass and Mikey Ward",
    year: 2020,
    topics: ["mobile", "swift"],
    level: "core",
    why: "Uses small applications to connect view controllers, navigation and persistence. For someone learning UIKit, the view controller and table view chapters explain how a screen delegates row presentation while retaining its underlying model."
  },
  {
    id: "making-embedded",
    title: "Making Embedded Systems",
    authors: "Elecia White",
    year: 2011,
    topics: ["embedded-iot", "hardware", "c"],
    level: "core",
    why: "Teaches hardware bring-up and debugging through observable signals and bounded resources. Firmware developers should read the sections on reading schematics and debugging alongside a board manual and decide which signal to measure first at power-on."
  },
  {
    id: "tinyml",
    title: "TinyML",
    authors: "Pete Warden and Daniel Situnayake",
    year: 2019,
    topics: ["embedded-iot", "hardware", "machine-learning"],
    level: "advanced",
    why: "Follows a model from training to inference on a constrained microcontroller. For a student with a development board, follow the wake-word example from audio features to inference and account for the memory used between stages."
  },
  {
    id: "game-patterns",
    title: "Game Programming Patterns",
    authors: "Robert Nystrom",
    year: 2014,
    topics: ["game-dev", "cpp"],
    level: "core",
    why: "Shows how update loops, components and object pools interact inside a running game. A gameplay programmer should contrast Update Method with Game Loop and use Object Pool to reason about when reused entities become visible again."
  },
  {
    id: "real-time-rendering",
    title: "Real-Time Rendering",
    authors: "Tomas Akenine-Möller, Eric Haines, Naty Hoffman, Angelo Pesce, Michał Iwanicki and Sébastien Hillaire",
    year: 2018,
    topics: ["game-dev", "gpu-hpc"],
    level: "advanced",
    why: "Connects shading and visibility algorithms to real-time frame budgets. Graphics students can start with the rendering pipeline and shading chapters and trace where geometry, fragments and samples incur different costs."
  },
  {
    id: "csapp",
    title: "Computer Systems: A Programmer's Perspective",
    authors: "Randal E. Bryant and David R. O'Hallaron",
    year: 2015,
    topics: ["systems-programming", "c", "os-internals"],
    level: "core",
    why: "Follows C programs through compilation, memory, linking and process execution. C programmers should work the linking and virtual memory chapters together to explain how an address in an object file becomes a usable pointer."
  },
  {
    id: "apue",
    title: "Advanced Programming in the UNIX Environment",
    authors: "W. Richard Stevens and Stephen A. Rago",
    year: 2013,
    topics: ["systems-programming", "linux", "c"],
    level: "advanced",
    why: "Documents Unix process, file and terminal interfaces with runnable programs. For a systems programmer, the file I/O and process control chapters make it possible to predict which open descriptors a child inherits."
  },
  {
    id: "top-down",
    title: "Computer Networking: A Top-Down Approach",
    authors: "James F. Kurose and Keith W. Ross",
    year: 2021,
    topics: ["networking", "backend"],
    level: "core",
    why: "Starts at familiar applications and traces their requirements down the network stack. Students debugging a slow web request should read the application and transport chapters together and separate DNS delay from TCP behavior."
  },
  {
    id: "tcp-illustrated",
    title: "TCP/IP Illustrated, Volume 1: The Protocols",
    authors: "W. Richard Stevens",
    year: 1994,
    topics: ["networking"],
    level: "advanced",
    why: "Annotated packet traces make sequence numbers, windows and timers tangible. For a reader who knows sockets, the TCP connection management and retransmission material explains how to distinguish a missing segment from a delayed acknowledgment."
  },
  {
    id: "database-internals",
    title: "Database Internals",
    authors: "Alex Petrov",
    year: 2019,
    topics: ["databases", "systems-programming"],
    level: "advanced",
    why: "Links page layouts and compaction to the behavior of distributed storage. Storage engineers should pair the chapters on B-trees and log-structured storage and count which reads a single update can induce in each design."
  },
  {
    id: "mastering-ethereum",
    title: "Mastering Ethereum",
    authors: "Andreas M. Antonopoulos and Gavin Wood",
    year: 2018,
    topics: ["blockchain", "solidity"],
    level: "core",
    why: "Explains the transaction, execution and contract models underlying Ethereum applications. Developers studying the protocol should begin with transactions and the EVM and trace how a signed request changes account state."
  },
  {
    id: "testing-lisa",
    title: "Agile Testing",
    authors: "Lisa Crispin and Janet Gregory",
    year: 2009,
    topics: ["qa-testing"],
    level: "core",
    why: "Organizes testing responsibilities around a team's decisions and feedback needs. Testers joining a delivery team should start with the testing quadrants and use them to identify which product risks their automated checks leave uncovered."
  },
  {
    id: "unit-testing",
    title: "Unit Testing Principles, Practices, and Patterns",
    authors: "Vladimir Khorikov",
    year: 2020,
    topics: ["qa-testing", "c-sharp"],
    level: "core",
    why: "Evaluates tests by regression protection, coupling and maintenance cost. For developers maintaining a brittle suite, read the chapters on the four pillars of a good test and mocks, then classify one test that fails after a refactor."
  },
  {
    id: "crafting-interpreters",
    title: "Crafting Interpreters",
    authors: "Robert Nystrom",
    year: 2021,
    topics: ["compilers", "c", "java"],
    level: "core",
    why: "Builds two interpreters and makes each representation transition visible. Language implementers should compare the closures chapters across the tree walker and bytecode VM to see how each preserves a captured local."
  },
  {
    id: "dragon-book",
    title: "Compilers: Principles, Techniques, and Tools",
    authors: "Alfred V. Aho, Monica S. Lam, Ravi Sethi and Jeffrey D. Ullman",
    year: 2006,
    topics: ["compilers"],
    level: "advanced",
    why: "Develops the formal tools behind parsing, data flow and code generation. Compiler students should read syntax analysis before intermediate-code generation and follow one expression from a grammar production to a sequence of instructions."
  },
  {
    id: "ostep",
    title: "Operating Systems: Three Easy Pieces",
    authors: "Remzi H. Arpaci-Dusseau and Andrea C. Arpaci-Dusseau",
    year: 2018,
    topics: ["os-internals", "linux"],
    level: "core",
    why: "Breaks operating systems into virtualization, concurrency and persistence with exercises. A first OS course can pair address translation with paging, then use the persistence chapters to revisit how indirection changes storage layout."
  },
  {
    id: "xv6-book",
    title: "xv6: a simple, Unix-like teaching operating system",
    authors: "Russ Cox, M. Frans Kaashoek and Robert Morris",
    year: 2020,
    topics: ["os-internals", "c"],
    level: "advanced",
    why: "Walks directly from kernel source to the invariants behind traps, locks and filesystem operations. Students who know C should trace a system call through the traps chapter before tackling the logging section of the filesystem chapter."
  },
  {
    id: "cuda-programming",
    title: "Programming Massively Parallel Processors",
    authors: "David B. Kirk and Wen-mei W. Hwu",
    year: 2010,
    topics: ["gpu-hpc", "cuda"],
    level: "core",
    why: "Builds parallel algorithms around memory access, thread cooperation and measured throughput. CUDA programmers should study tiling and parallel reduction and count how often threads fetch the same operand from global memory."
  },
  {
    id: "parallel-computer",
    title: "Computer Architecture: A Quantitative Approach",
    authors: "John L. Hennessy and David A. Patterson",
    year: 2017,
    topics: ["gpu-hpc", "vlsi-digital-design"],
    level: "expert",
    why: "Uses workload measurements to evaluate pipeline, memory and parallelism tradeoffs. For an architecture student, the memory hierarchy and instruction-level parallelism chapters show how the same speedup claim depends on the workload chosen."
  },
  {
    id: "harris-digital",
    title: "Digital Design and Computer Architecture",
    authors: "David Money Harris and Sarah L. Harris",
    year: 2012,
    topics: ["hardware", "vlsi-digital-design", "verilog", "vhdl"],
    level: "core",
    why: "Builds from combinational logic to a working processor with HDL examples. For a first HDL project, read sequential logic before the microarchitecture chapter and trace one instruction through the state elements it updates."
  },
  {
    id: "cmos-vlsi",
    title: "CMOS VLSI Design: A Circuits and Systems Perspective",
    authors: "Neil H. E. Weste and David Money Harris",
    year: 2011,
    topics: ["vlsi-digital-design"],
    level: "advanced",
    why: "Connects transistor circuits to delay, power and physical design decisions. Chip design students should pair the delay and power chapters and examine why enlarging a gate helps one path while adding load to the preceding stage."
  },
  {
    id: "modern-robotics",
    title: "Modern Robotics: Mechanics, Planning, and Control",
    authors: "Kevin M. Lynch and Frank C. Park",
    year: 2017,
    topics: ["robotics"],
    level: "advanced",
    why: "Uses a consistent frame convention for kinematics, dynamics and planning. A robotics student should work through rigid-body motions before forward kinematics and write down the frame of every transform in a two-joint example."
  },
  {
    id: "probabilistic-robotics",
    title: "Probabilistic Robotics",
    authors: "Sebastian Thrun, Wolfram Burgard and Dieter Fox",
    year: 2005,
    topics: ["robotics"],
    level: "advanced",
    why: "Derives localization and mapping from explicit probabilistic sensor models. For someone building a mobile robot, the Bayes filter and particle filter chapters explain how ambiguous observations leave multiple plausible poses."
  },
  {
    id: "quantum-computation",
    title: "Quantum Computation and Quantum Information",
    authors: "Michael A. Nielsen and Isaac L. Chuang",
    year: 2000,
    topics: ["quantum-computing"],
    level: "advanced",
    why: "Develops circuits, algorithms and channels from a common mathematical model. Readers fluent in linear algebra should begin with quantum circuits and return to density operators when reasoning about a subsystem after measurement."
  },
  {
    id: "quantum-country",
    title: "Quantum Computing Since Democritus",
    authors: "Scott Aaronson",
    year: 2013,
    topics: ["quantum-computing"],
    level: "advanced",
    why: "Connects quantum computation to information, complexity and the limits of efficient algorithms. Theory students should pair the lectures on computational complexity and quantum computing and distinguish a query lower bound from a claim about running time."
  },
  {
    id: "electronics-art",
    title: "The Art of Electronics",
    authors: "Paul Horowitz and Winfield Hill",
    year: 2015,
    topics: ["hardware", "embedded-iot"],
    level: "advanced",
    why: "Shows how component imperfections change the behavior of real analog and digital circuits. A student at the bench should read the transistor and operational amplifier chapters with a datasheet and estimate when loading or input offset matters."
  },
  {
    id: "practical-electronics",
    title: "Practical Electronics for Inventors",
    authors: "Paul Scherz and Simon Monk",
    year: 2016,
    topics: ["hardware", "robotics"],
    level: "foundation",
    why: "Pairs component selection and circuit diagrams with practical bench measurements. For a first electronics build, use the passive components and transistor sections to choose a resistor and check the current a switch must handle."
  },
  {
    id: "computer-organization",
    title: "Computer Organization and Design: The Hardware/Software Interface",
    authors: "David A. Patterson and John L. Hennessy",
    year: 2014,
    topics: ["hardware", "systems-programming", "vlsi-digital-design"],
    level: "core",
    why: "Follows a program through instructions, datapaths, caches and I/O. Students learning assembly should pair the processor and memory hierarchy chapters and follow a load from address calculation through a cache miss."
  },
  {
    id: "pro-git",
    title: "Pro Git",
    authors: "Scott Chacon and Ben Straub",
    year: 2014,
    topics: ["git", "devops"],
    level: "foundation",
    why: "Connects everyday branching and recovery to Git's object graph. For someone already comfortable committing, read Git Branching alongside Git Internals and follow a merge from the branch reference down to its tree."
  },
  {
    id: "linux-command",
    title: "The Linux Command Line",
    authors: "William Shotts",
    year: 2019,
    topics: ["linux", "bash"],
    level: "foundation",
    why: "Builds terminal fluency from navigation through pipelines to complete shell scripts. Beginners should read redirection and shell expansion before scripting and predict the arguments that a command receives for a path containing spaces."
  },
  {
    id: "linux-interface",
    title: "The Linux Programming Interface",
    authors: "Michael Kerrisk",
    year: 2010,
    topics: ["linux", "c", "os-internals"],
    level: "advanced",
    why: "Pairs syscall semantics with detailed experiments on processes and file descriptors. For a C developer, pair file I/O with the process creation material and use an inherited descriptor to explain why two processes can share a file offset."
  },
  {
    id: "how-linux",
    title: "How Linux Works",
    authors: "Brian Ward",
    year: 2021,
    topics: ["linux"],
    level: "core",
    why: "Follows boot, storage and networking through inspectable system interfaces. Linux users moving into administration should read the boot and userspace startup chapters in sequence and identify which component first needs the root device."
  },
  {
    id: "algorithm-design",
    title: "The Algorithm Design Manual",
    authors: "Steven S. Skiena",
    year: 2020,
    topics: ["dsa"],
    level: "core",
    why: "Connects problem recognition to concrete algorithm selection through worked cases. For interview or design practice, read the graph traversal material and consult the problem catalog after expressing your own problem as vertices and edges."
  },
  {
    id: "clrs",
    title: "Introduction to Algorithms",
    authors: "Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest and Clifford Stein",
    year: 2022,
    topics: ["dsa"],
    level: "advanced",
    why: "Derives correctness and time bounds alongside pseudocode. Students writing their first correctness proof should compare loop invariants in sorting with the optimal substructure argument in dynamic programming."
  },
  {
    id: "competitive",
    title: "Guide to Competitive Programming",
    authors: "Antti Laaksonen",
    year: 2020,
    topics: ["dsa", "cpp"],
    level: "advanced",
    why: "Connects constraints and contest techniques with concise implementations. Contest beginners should pair time complexity with the sorting and searching material and estimate the largest input their proposed solution can handle."
  },
  {
    id: "sicp",
    title: "Structure and Interpretation of Computer Programs",
    authors: "Harold Abelson and Gerald Jay Sussman with Julie Sussman",
    year: 1996,
    topics: ["compilers", "dsa"],
    level: "core",
    why: "Builds procedures, interpreters and machines from a small set of abstractions. Readers learning interpreters should start with higher-order procedures and the metacircular evaluator, then trace an application in the environment model."
  },
  {
    id: "code-petzold",
    title: "Code: The Hidden Language of Computer Hardware and Software",
    authors: "Charles Petzold",
    year: 2022,
    topics: ["hardware", "systems-programming"],
    level: "foundation",
    why: "Constructs a working mental model of computation from switches and encodings. For a first encounter with hardware, follow the relay and binary addition chapters and work out how a carry travels across a row of switches."
  },
  {
    id: "elements-computing",
    title: "The Elements of Computing Systems",
    authors: "Noam Nisan and Shimon Schocken",
    year: 2021,
    topics: ["hardware", "compilers"],
    level: "core",
    why: "Guides readers through building a computer and its software stack in layers. First-time systems builders should do the ALU and CPU projects before the assembler so each generated instruction has a machine they already understand."
  },
  {
    id: "discrete-math",
    title: "Discrete Mathematics and Its Applications",
    authors: "Kenneth H. Rosen",
    year: 2019,
    topics: ["dsa"],
    level: "core",
    why: "Supplies the logic, counting and graph foundations behind algorithm proofs. For a student struggling with proofs, work from induction to recurrence relations and test a proposed bound against its base case."
  },
  {
    id: "concrete-math",
    title: "Concrete Mathematics",
    authors: "Ronald L. Graham, Donald E. Knuth and Oren Patashnik",
    year: 1994,
    topics: ["dsa"],
    level: "advanced",
    why: "Works through sums and recurrences used to analyze algorithms. Readers analyzing recursive code should work the sums and recurrences chapters with pencil and paper, checking boundary terms on tiny inputs."
  },
  {
    id: "algorithm-design-kt",
    title: "Algorithm Design",
    authors: "Jon Kleinberg and Éva Tardos",
    year: 2005,
    topics: ["dsa"],
    level: "advanced",
    why: "Develops proof techniques for greedy algorithms, reductions and dynamic programming. For a second algorithms course, pair greedy algorithms with network flow and compare an exchange argument with a cut-based optimality certificate."
  },
  {
    id: "functional-ds",
    title: "Purely Functional Data Structures",
    authors: "Chris Okasaki",
    year: 1998,
    topics: ["dsa", "compilers"],
    level: "advanced",
    why: "Uses structural sharing and amortization to explain persistent collections. Functional programmers should study persistent queues and lazy evaluation together to see why a branching version history complicates amortized cost."
  },
  {
    id: "pearls",
    title: "Programming Pearls",
    authors: "Jon Bentley",
    year: 1999,
    topics: ["dsa", "systems-programming"],
    level: "core",
    why: "Turns constraints on space and time into specific data representation choices. For a programmer facing a tight memory budget, begin with the bitmap sorting column and the sections on estimating performance before tuning a loop."
  },
  {
    id: "kr-c",
    title: "The C Programming Language",
    authors: "Brian W. Kernighan and Dennis M. Ritchie",
    year: 1988,
    topics: ["c"],
    level: "core",
    why: "Compact exercises expose the relationship between arrays, pointers and interfaces. For a reader who can already program, work the pointers and arrays chapter alongside structures and draw the storage owned by each function."
  },
  {
    id: "modern-c",
    title: "Modern C",
    authors: "Jens Gustedt",
    year: 2019,
    topics: ["c"],
    level: "core",
    why: "Develops modern C semantics through types, object lifetimes and atomics. C programmers moving beyond syntax should focus on the chapters on storage and execution and follow the lifetime of an object across a function boundary."
  },
  {
    id: "c-interfaces",
    title: "C Interfaces and Implementations",
    authors: "David R. Hanson",
    year: 1997,
    topics: ["c", "systems-programming"],
    level: "advanced",
    why: "Demonstrates how opaque types and narrow interfaces make C modules reusable. Library authors should start with interfaces and implementations, then compare the stack and sequence interfaces and specify who owns each allocation."
  },
  {
    id: "cpp-tour",
    title: "A Tour of C++",
    authors: "Bjarne Stroustrup",
    year: 2022,
    topics: ["cpp"],
    level: "core",
    why: "Surveys resource management, generic programming and the standard library together. Experienced programmers entering C++ should pair classes with resource management and predict which destructor releases a resource after a move."
  },
  {
    id: "effective-modern-cpp",
    title: "Effective Modern C++",
    authors: "Scott Meyers",
    year: 2014,
    topics: ["cpp"],
    level: "advanced",
    why: "Uses concrete cases to expose deduction and ownership surprises. For a C++ developer reviewing generic code, work through the items on auto, forwarding references and move semantics with a const argument."
  },
  {
    id: "cpp-concurrency",
    title: "C++ Concurrency in Action",
    authors: "Anthony Williams",
    year: 2019,
    topics: ["cpp", "systems-programming"],
    level: "advanced",
    why: "Builds from thread lifetime to synchronization and the memory model. Systems developers should read sharing data between threads before the memory model chapter and trace which operation establishes a happens-before edge."
  },
  {
    id: "rust-book",
    title: "The Rust Programming Language",
    authors: "Steve Klabnik and Carol Nichols",
    year: 2019,
    topics: ["rust"],
    level: "foundation",
    why: "Introduces ownership through compiler feedback and progressively larger programs. A first Rust project benefits from reading ownership before error handling and using the command-line project to practice returning borrowed data."
  },
  {
    id: "programming-rust",
    title: "Programming Rust",
    authors: "Jim Blandy, Jason Orendorff and Leonora F. S. Tindall",
    year: 2021,
    topics: ["rust", "systems-programming"],
    level: "core",
    why: "Links borrowing and traits to practical systems interfaces. For a developer coming from C++, start with ownership and references, then read traits and generics to see how APIs express their borrowing requirements."
  },
  {
    id: "rust-rustaceans",
    title: "Rust for Rustaceans",
    authors: "Jon Gjengset",
    year: 2021,
    topics: ["rust"],
    level: "advanced",
    why: "Explains interface design, dispatch and asynchronous code for experienced Rust users. Library maintainers should begin with designing interfaces and asynchronous programming and consider what a caller can observe when dropping a future."
  },
  {
    id: "go-language",
    title: "The Go Programming Language",
    authors: "Alan A. A. Donovan and Brian W. Kernighan",
    year: 2015,
    topics: ["go"],
    level: "core",
    why: "Uses small composable examples to explain interfaces and concurrent pipelines. A programmer new to Go should pair interfaces with goroutines and channels and trace the lifetime of a pipeline stage whose consumer exits early."
  },
  {
    id: "go-concurrency",
    title: "Concurrency in Go",
    authors: "Katherine Cox-Buday",
    year: 2017,
    topics: ["go"],
    level: "advanced",
    why: "Develops cancellation and pipeline patterns with clear ownership of channels. Go developers shipping worker pools should start with concurrency patterns and read the context material before choosing who closes each channel."
  },
  {
    id: "learning-go",
    title: "Learning Go",
    authors: "Jon Bodner",
    year: 2021,
    topics: ["go", "backend"],
    level: "foundation",
    why: "Shows how Go's types and error handling shape idiomatic program structure. For a developer coming from exceptions, start with functions and errors and practice preserving a cause that the caller can inspect."
  },
  {
    id: "python-crash",
    title: "Python Crash Course",
    authors: "Eric Matthes",
    year: 2023,
    topics: ["python"],
    level: "foundation",
    why: "Combines first programs with projects that require organizing multiple modules. Beginners should finish the classes and testing chapters before starting Alien Invasion, where input, game state and rendering become separate responsibilities."
  },
  {
    id: "fluent-python",
    title: "Fluent Python",
    authors: "Luciano Ramalho",
    year: 2022,
    topics: ["python"],
    level: "advanced",
    why: "Explains protocols and the data model beneath familiar Python syntax. Experienced Python users should pair the data model with sequences and implement a collection that works with indexing, iteration and built-in functions."
  },
  {
    id: "effective-python",
    title: "Effective Python",
    authors: "Brett Slatkin",
    year: 2015,
    topics: ["python"],
    level: "core",
    why: "Uses paired examples to explain Python interface and iteration choices. For a code reviewer, the items on comprehensions and generators explain when an apparently concise expression retains an entire input in memory."
  },
  {
    id: "python-data",
    title: "Python for Data Analysis",
    authors: "Wes McKinney",
    year: 2022,
    topics: ["python", "data-science"],
    level: "core",
    why: "Works through indexing, joining and reshaping tabular data in pandas. Analysts should read the pandas indexing material before data wrangling and verify the row count and labels after a many-to-one merge."
  },
  {
    id: "eloquent-js",
    title: "Eloquent JavaScript",
    authors: "Marijn Haverbeke",
    year: 2018,
    topics: ["javascript", "frontend"],
    level: "foundation",
    why: "Builds interpreters, browser programs and asynchronous applications through exercises. For learners ready to go beyond syntax, pair higher-order functions with the small language project and trace an expression through its evaluator."
  },
  {
    id: "javascript-guide",
    title: "JavaScript: The Definitive Guide",
    authors: "David Flanagan",
    year: 2020,
    topics: ["javascript"],
    level: "core",
    why: "Explains language semantics alongside browser and server APIs. Working JavaScript developers should pair iterators and generators with asynchronous programming and trace when an asynchronous iterator yields its next value."
  },
  {
    id: "effective-ts",
    title: "Effective TypeScript",
    authors: "Dan Vanderkam",
    year: 2024,
    topics: ["typescript"],
    level: "core",
    why: "Uses small type-checking examples to clarify inference and API boundaries. For a developer migrating a JavaScript library, the items on structural typing and type declarations explain why extra fields can survive assignment."
  },
  {
    id: "programming-ts",
    title: "Programming TypeScript",
    authors: "Boris Cherny",
    year: 2019,
    topics: ["typescript"],
    level: "core",
    why: "Derives safe interfaces from unions, narrowing and generic constraints. For authors of typed APIs, read advanced types alongside error handling and encode the success and failure cases of a function in its return type."
  },
  {
    id: "effective-java",
    title: "Effective Java",
    authors: "Joshua Bloch",
    year: 2018,
    topics: ["java"],
    level: "advanced",
    why: "Uses library design examples to reason about generics, immutability and equality. Java library authors should read the items on equals and hashCode together, then predict what happens to a map key when its equality-relevant state changes."
  },
  {
    id: "java-concurrency",
    title: "Java Concurrency in Practice",
    authors: "Brian Goetz, Tim Peierls, Joshua Bloch, Joseph Bowbeer, David Holmes and Doug Lea",
    year: 2006,
    topics: ["java"],
    level: "advanced",
    why: "Explains visibility and safe publication before introducing concurrent building blocks. For a Java developer sharing mutable state, start with object publication and task execution and identify which thread owns each object at handoff."
  },
  {
    id: "head-first-java",
    title: "Head First Java",
    authors: "Kathy Sierra, Bert Bates and Trisha Gee",
    year: 2022,
    topics: ["java"],
    level: "foundation",
    why: "Introduces objects and collections through visual explanations and exercises. For a first Java course, start with objects and classes and revisit polymorphism when a collection needs to hold several related implementations."
  },
  {
    id: "kotlin-action",
    title: "Kotlin in Action",
    authors: "Dmitry Jemerov and Svetlana Isakova",
    year: 2017,
    topics: ["kotlin"],
    level: "core",
    why: "Explains nullability and lambdas in the context of JVM interoperability. JVM developers should pair the nullability and type system material with Java interoperability and trace a nullable value across the language boundary."
  },
  {
    id: "kotlin-coroutines",
    title: "Kotlin Coroutines: Deep Dive",
    authors: "Marcin Moskala",
    year: 2022,
    topics: ["kotlin", "mobile"],
    level: "advanced",
    why: "Develops structured concurrency from suspension, scopes and cancellation. Kotlin developers using suspend functions should read the Job hierarchy and cancellation material together and predict which siblings survive a child failure."
  },
  {
    id: "csharp-depth",
    title: "C# in Depth",
    authors: "Jon Skeet",
    year: 2019,
    topics: ["c-sharp"],
    level: "advanced",
    why: "Traces the semantics behind language features such as async and generics. For a C# developer maintaining asynchronous services, read the iterator and async material together and identify what state must survive a suspension."
  },
  {
    id: "csharp-nutshell",
    title: "C# 10 in a Nutshell",
    authors: "Joseph Albahari",
    year: 2022,
    topics: ["c-sharp"],
    level: "core",
    why: "Pairs a language reference with explanations of runtime and library behavior. Developers who know C# syntax can pair disposal and garbage collection with asynchronous programming to decide who owns a stream across an await."
  },
  {
    id: "swift-programming",
    title: "Swift Programming: The Big Nerd Ranch Guide",
    authors: "Matthew Mathias and John Gallagher",
    year: 2016,
    topics: ["swift"],
    level: "core",
    why: "Builds value semantics and protocol-oriented design through incremental programs. Swift newcomers should pair structures and classes with protocols and predict which mutations remain visible after passing a value into a function."
  },
  {
    id: "dart-action",
    title: "Dart in Action",
    authors: "Chris Buckett",
    year: 2013,
    topics: ["dart"],
    level: "core",
    why: "Documents the original language and isolate model for readers studying Dart's evolution. For language-history readers, the sections on asynchronous programming and isolates show how early Dart expressed message passing before modern null safety."
  },
  {
    id: "flutter-action",
    title: "Flutter in Action",
    authors: "Eric Windmill",
    year: 2019,
    topics: ["dart", "mobile"],
    level: "core",
    why: "Follows widget composition through interaction, navigation and application state. For a mobile developer learning Flutter, the widget tree and state management material explains which object owns data when a parent rebuilds a screen."
  },
  {
    id: "sql-learning",
    title: "Learning SQL",
    authors: "Alan Beaulieu",
    year: 2020,
    topics: ["sql", "databases"],
    level: "foundation",
    why: "Uses repeatable queries to show how joins and grouping change result sets. Beginning analysts should pair multi-table queries with grouping and trace a small fixture through the join before predicting its aggregate count."
  },
  {
    id: "sql-antipatterns",
    title: "SQL Antipatterns",
    authors: "Bill Karwin",
    year: 2010,
    topics: ["sql", "databases"],
    level: "core",
    why: "Diagnoses schema and query designs through the failures they produce. Database reviewers should compare the chapters on multicolumn attributes and ambiguous groups and construct a tiny dataset that exposes each design error."
  },
  {
    id: "sql-performance",
    title: "SQL Performance Explained",
    authors: "Markus Winand",
    year: 2012,
    topics: ["sql", "databases"],
    level: "advanced",
    why: "Uses access paths to explain compound indexes and efficient predicates. For application developers tuning a slow query, start with the anatomy of an index and the WHERE clause and predict the range of leaf entries visited."
  },
  {
    id: "shell-classic",
    title: "Classic Shell Scripting",
    authors: "Arnold Robbins and Nelson H. F. Beebe",
    year: 2005,
    topics: ["bash", "linux"],
    level: "core",
    why: "Composes standard text-processing tools into portable scripts. Unix users should begin with searching and substitution and the text-processing chapters, then compose a filter that preserves input record boundaries."
  },
  {
    id: "bash-learning",
    title: "Learning the bash Shell",
    authors: "Cameron Newham",
    year: 2005,
    topics: ["bash"],
    level: "foundation",
    why: "Develops quoting, expansion and process control from interactive examples. Bash users moving from aliases to scripts should concentrate on command-line processing and I/O and test their quoting with an empty argument."
  },
  {
    id: "verilog-hdl",
    title: "Verilog HDL",
    authors: "Samir Palnitkar",
    year: 2003,
    topics: ["verilog", "vlsi-digital-design"],
    level: "core",
    why: "Distinguishes structural and behavioral models with simulation examples. An HDL beginner should compare dataflow and behavioral modeling and sketch the simulation events caused by a clock edge before running the testbench."
  },
  {
    id: "vhdl-designers",
    title: "The Designer's Guide to VHDL",
    authors: "Peter J. Ashenden",
    year: 2008,
    topics: ["vhdl", "vlsi-digital-design"],
    level: "advanced",
    why: "Connects simulation semantics to practical hardware description. Digital designers should pair processes with signals and variables and predict when a signal assignment becomes visible to a neighboring process."
  },
  {
    id: "fpga-verilog",
    title: "FPGA Prototyping by Verilog Examples",
    authors: "Pong P. Chu",
    year: 2008,
    topics: ["verilog", "hardware"],
    level: "core",
    why: "Develops synthesizable peripherals alongside testable RTL. For a first FPGA lab, study the finite-state machine and UART examples and test the receive logic at clock boundaries in simulation."
  },
  {
    id: "fpga-vhdl",
    title: "FPGA Prototyping by VHDL Examples",
    authors: "Pong P. Chu",
    year: 2008,
    topics: ["vhdl", "hardware"],
    level: "core",
    why: "Builds a progression from simple gates to complete FPGA peripheral interfaces. VHDL students should work through register-transfer design and the UART interface and separate clocked state updates from combinational next-state logic."
  },
  {
    id: "cuda-example",
    title: "CUDA by Example",
    authors: "Jason Sanders and Edward Kandrot",
    year: 2010,
    topics: ["cuda", "gpu-hpc"],
    level: "core",
    why: "Introduces the GPU execution model through small testable kernels. A C programmer should start with parallel programming and shared memory and sketch which threads need a barrier before reading a neighbor's value."
  },
  {
    id: "solidity-programming",
    title: "Solidity Programming Essentials",
    authors: "Ritesh Modi",
    year: 2018,
    topics: ["solidity", "blockchain"],
    level: "core",
    why: "Documents contract structure and deployment in the early Solidity ecosystem. For readers maintaining historical contracts, the type and contract chapters help interpret older source against the compiler generation it targeted."
  },
  {
    id: "clean-code",
    title: "Clean Code",
    authors: "Robert C. Martin",
    year: 2008,
    topics: ["java", "qa-testing"],
    level: "core",
    why: "Provides review exercises around names, function boundaries and test readability. Developers running a review group can pair the functions and unit tests chapters and evaluate a proposed extraction against the assertions that protect it."
  },
  {
    id: "pragmatic",
    title: "The Pragmatic Programmer",
    authors: "David Thomas and Andrew Hunt",
    year: 2019,
    topics: ["fullstack", "backend"],
    level: "core",
    why: "Frames debugging, contracts and automation as everyday engineering habits. For a developer inheriting a fragile build, the tracer bullet and automation sections help choose a thin end-to-end change with fast feedback."
  },
  {
    id: "refactoring",
    title: "Refactoring",
    authors: "Martin Fowler",
    year: 2018,
    topics: ["javascript", "qa-testing"],
    level: "core",
    why: "Demonstrates behavior-preserving design changes as a sequence of small steps. For a maintainer with a passing suite, start with the opening worked example and follow Extract Function while checking behavior after each edit."
  },
  {
    id: "working-legacy",
    title: "Working Effectively with Legacy Code",
    authors: "Michael Feathers",
    year: 2004,
    topics: ["qa-testing", "fullstack"],
    level: "advanced",
    why: "Finds test seams in systems whose dependencies are hard to isolate. Developers facing an untested change should read the seam model and characterization testing material and capture one existing behavior before breaking a dependency."
  },
  {
    id: "software-philosophy",
    title: "A Philosophy of Software Design",
    authors: "John Ousterhout",
    year: 2018,
    topics: ["systems-programming", "backend"],
    level: "core",
    why: "Relates module interfaces to the complexity callers must understand. For library designers, read deep modules and information hiding together and list the decisions a caller must make to use a proposed interface."
  },
  {
    id: "site-workbook",
    title: "The Site Reliability Workbook",
    authors: "Betsy Beyer, Niall Richard Murphy, David K. Rensin, Kent Kawahara and Stephen Thorne (editors)",
    year: 2018,
    topics: ["sre"],
    level: "advanced",
    why: "Turns service objectives and incident response into operational exercises. An on-call team can begin with implementing SLOs and alerting on SLOs and calculate when a fast error-budget burn merits waking an operator."
  },
  {
    id: "release-it",
    title: "Release It!",
    authors: "Michael T. Nygard",
    year: 2018,
    topics: ["sre", "backend"],
    level: "advanced",
    why: "Relates failure patterns to concrete timeout, isolation and capacity decisions. Service developers should pair stability antipatterns with stability patterns and trace how a slow downstream call can occupy every worker in a pool."
  },
  {
    id: "accelerate",
    title: "Accelerate",
    authors: "Nicole Forsgren, Jez Humble and Gene Kim",
    year: 2018,
    topics: ["devops"],
    level: "core",
    why: "Explains how to study delivery performance using explicit measures. Engineering leads should read the measurement and research methods sections together before using delivery metrics to draw conclusions about a team."
  },
  {
    id: "kubernetes-action",
    title: "Kubernetes in Action",
    authors: "Marko Lukša",
    year: 2018,
    topics: ["cloud", "devops"],
    level: "core",
    why: "Connects pods, services and controllers through a deployed application. For a developer moving a service into a cluster, read pods and services before deployments and predict what stays reachable during a rollout."
  },
  {
    id: "terraform-running",
    title: "Terraform: Up & Running",
    authors: "Yevgeniy Brikman",
    year: 2022,
    topics: ["cloud", "devops"],
    level: "core",
    why: "Explains modules, state and change review through infrastructure examples. For engineers sharing a first infrastructure repository, start with state and reusable modules and decide how two contributors will coordinate an apply."
  },
  {
    id: "distributed-systems",
    title: "Distributed Systems",
    authors: "Maarten van Steen and Andrew S. Tanenbaum",
    year: 2017,
    topics: ["backend", "cloud", "databases"],
    level: "advanced",
    why: "Develops coordination, replication and failure models using a common vocabulary. Students should pair replication with consistency and fault tolerance and explain which copies a client can observe during a network interruption."
  },
  {
    id: "database-system",
    title: "Database System Concepts",
    authors: "Abraham Silberschatz, Henry F. Korth and S. Sudarshan",
    year: 2019,
    topics: ["databases", "sql"],
    level: "core",
    why: "Connects the relational model to query execution and transaction processing. For a database implementer, the query processing and concurrency control chapters connect a physical plan with the isolation expectations of its caller."
  },
  {
    id: "streaming-systems",
    title: "Streaming Systems",
    authors: "Tyler Akidau, Slava Chernyak and Reuven Lax",
    year: 2018,
    topics: ["data-engineering"],
    level: "advanced",
    why: "Works through event time, triggers and the meaning of completeness in an unbounded stream. Pipeline authors should pair watermarks with triggers and work an example where a late event changes a window after its first published result."
  },
  {
    id: "warehouse-toolkit",
    title: "The Data Warehouse Toolkit",
    authors: "Ralph Kimball and Margy Ross",
    year: 2013,
    topics: ["data-engineering", "sql"],
    level: "core",
    why: "Shows how grain and dimensional keys determine which questions a warehouse can answer. Analysts designing a first star schema should read the retail sales example before inventory and distinguish transaction grain from a periodic snapshot."
  },
  {
    id: "pattern-recognition",
    title: "Pattern Recognition and Machine Learning",
    authors: "Christopher M. Bishop",
    year: 2006,
    topics: ["machine-learning"],
    level: "advanced",
    why: "Develops probabilistic inference and prediction from mathematical foundations. Readers comfortable with probability should pair linear regression with Bayesian linear models and derive how uncertainty changes after a new observation."
  },
  {
    id: "reinforcement-learning",
    title: "Reinforcement Learning: An Introduction",
    authors: "Richard S. Sutton and Andrew G. Barto",
    year: 2018,
    topics: ["machine-learning", "robotics"],
    level: "advanced",
    why: "Builds value estimation and policy learning from interacting agent examples. For a first reinforcement learning experiment, compare Monte Carlo and temporal-difference learning on the same sequence of rewards and states."
  },
  {
    id: "hands-on-ml",
    title: "Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow",
    authors: "Aurélien Géron",
    year: 2022,
    topics: ["machine-learning", "python"],
    level: "core",
    why: "Works through preprocessing, training and validation in complete pipelines. Practitioners should start with the end-to-end project and model evaluation material and fit preprocessing only on training observations in each split."
  },
  {
    id: "design-web",
    title: "Designing with Web Standards",
    authors: "Jeffrey Zeldman",
    year: 2003,
    topics: ["frontend"],
    level: "core",
    why: "Explains the separation of document structure and presentation in the evolution of web design. For frontend developers studying older sites, the markup and CSS material explains why layouts formerly tied to tables could move into stylesheets."
  },
  {
    id: "web-accessibility",
    title: "A Web for Everyone",
    authors: "Sarah Horton and Whitney Quesenbery",
    year: 2014,
    topics: ["frontend", "qa-testing"],
    level: "core",
    why: "Uses user personas to connect accessibility requirements to interface decisions. Product teams should pair the keyboard accessibility and clear purpose material and walk a single task using the personas introduced in the book."
  },
  {
    id: "distributed-observability",
    title: "Distributed Systems Observability",
    authors: "Cindy Sridharan",
    year: 2018,
    topics: ["sre", "backend"],
    level: "core",
    why: "Explains when logs, metrics or traces can answer a production question. For an on-call engineer, the logging, metrics and tracing chapters help choose evidence that distinguishes a slow dependency from a busy caller."
  },
  {
    id: "linkers",
    title: "Linkers and Loaders",
    authors: "John R. Levine",
    year: 1999,
    topics: ["compilers", "systems-programming"],
    level: "advanced",
    why: "Traces symbols and relocations from object files to running images. Systems programmers should pair symbol resolution with relocation and follow a single external reference from an object file into a loaded program."
  },
  {
    id: "network-programming",
    title: "UNIX Network Programming, Volume 1",
    authors: "W. Richard Stevens, Bill Fenner and Andrew M. Rudoff",
    year: 2003,
    topics: ["networking", "c"],
    level: "advanced",
    why: "Develops socket lifecycle and I/O multiplexing with concrete client-server examples. For C programmers writing a server, read elementary TCP sockets before I/O multiplexing and account for partial reads on a connected socket."
  },
  {
    id: "signals",
    title: "The Scientist and Engineer's Guide to Digital Signal Processing",
    authors: "Steven W. Smith",
    year: 1997,
    topics: ["hardware", "embedded-iot"],
    level: "core",
    why: "Uses sampled signals to build intuition for filtering and spectral analysis. For a student processing sensor data, pair convolution with the discrete Fourier transform and predict the response of a moving-average filter."
  },
  {
    id: "microelectronics",
    title: "Microelectronic Circuits",
    authors: "Adel S. Sedra and Kenneth C. Smith",
    year: 2015,
    topics: ["hardware", "vlsi-digital-design"],
    level: "advanced",
    why: "Relates transistor operating regions to amplifier and digital circuit behavior. Electrical engineering students should read the MOSFET material before small-signal amplifiers and compare a bias-point calculation with the gain around that point."
  },
  {
    id: "control",
    title: "Feedback Systems",
    authors: "Karl J. Åström and Richard M. Murray",
    year: 2008,
    topics: ["robotics", "hardware"],
    level: "advanced",
    why: "Explains stability and feedback from physical models and response curves. For a robotics student tuning a controller, read dynamic behavior and stability before PID control and compare a step response with the predicted equilibrium."
  },
  {
    id: "real-time-collision",
    title: "Real-Time Collision Detection",
    authors: "Christer Ericson",
    year: 2005,
    topics: ["game-dev"],
    level: "advanced",
    why: "Connects spatial data structures to robust geometric intersection tests. Game engine developers should pair bounding volume hierarchies with primitive intersection tests and measure how many candidate pairs reach the expensive test."
  },
  {
    id: "game-ai",
    title: "Artificial Intelligence for Games",
    authors: "Ian Millington and John Funge",
    year: 2009,
    topics: ["game-dev"],
    level: "advanced",
    why: "Coordinates movement, planning and decision-making techniques in game agents. Gameplay developers should read movement and decision making together and separate the choice of a destination from steering an agent toward it."
  },
  {
    id: "quantum-programming",
    title: "Programming Quantum Computers",
    authors: "Eric R. Johnston, Nic Harrigan and Mercedes Gimeno-Segovia",
    year: 2019,
    topics: ["quantum-computing"],
    level: "core",
    why: "Visualizes phase and interference while developing small executable quantum programs. For programmers entering quantum computing, the single-qubit and multiple-qubit operations chapters let you predict measurable outcomes from changes in relative phase."
  }
]

