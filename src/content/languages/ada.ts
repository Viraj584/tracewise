import type { Language } from '../schema'

export const language: Language = {
  id: 'ada',
  name: 'Ada',
  family: 'systems',
  year: 1983,
  creators: 'Jean Ichbiah and the CII Honeywell Bull team (later Tucker Taft for Ada 95–2022)',
  paradigms: ['imperative', 'modular', 'concurrent', 'contract-based', 'object-oriented'],
  typing: 'static, strong, nominal, range-constrained',
  usedFor: [
    'avionics and flight control (DO-178C)',
    'railway signaling and air-traffic control (EN 50128)',
    'spacecraft and bare-metal embedded firmware',
    'high-integrity and formally verified SPARK software',
  ],
  tagline: 'Encode legal value ranges, physical units, contracts, and real-time concurrency directly in the type system.',
  hello: {
    lang: 'ada',
    code: 'with Ada.Text_IO;\nprocedure Hello is\nbegin\n   Ada.Text_IO.Put_Line ("Hello from Ada");\nend Hello;',
  },
  visual: 'type-checker',
  related: ['rust', 'c', 'cpp', 'pascal', 'vhdl'],
  stages: [
    {
      level: 'foundation',
      title: 'GNAT, Alire, strong scalar types, and control flow',
      goal: 'Compile Ada 2012/2022 programs with Alire and GNAT using range-checked scalar types, enumerations, and exhaustive control flow.',
      lessons: [
        {
          id: 'alire-gnat-and-compilation-units',
          title: 'Alire, GPRbuild, and Ada compilation units',
          summary:
            'Modern Ada development starts with Alire (alr), the package and toolchain manager that fetches GNAT, GPRbuild, and community crates cleanly without wrestling with system compilers. Every Ada unit begins with explicit context clauses (with Ada.Text_IO;) declaring its dependencies; prefer qualified calls or narrowly scoped use clauses so readers always know where an operation originates. Unlike C, Ada enforces strict compilation order and checks interface consistency across specs (.ads) and bodies (.adb) automatically.',
          topics: ['alr init and alr run workflow', 'GPRbuild project files (.gpr)', 'with vs use context clauses', 'Ada.Text_IO and Ada.Integer_Text_IO', 'case-insensitive identifiers and strong readability'],
          snippet: {
            lang: 'ada',
            code: 'with Ada.Text_IO;\n\nprocedure Telemetry_Banner is\nbegin\n   Ada.Text_IO.Put_Line ("GNAT + Alire ready");\nend Telemetry_Banner;',
            caption: 'Explicitly qualifying Ada.Text_IO.Put_Line avoids namespace ambiguity in large safety-critical trees.',
          },
          practice:
            'Run alr init --bin telemetry_demo, inspect the generated .gpr file, add -gnatwa -gnat2022 compiler switches, and compile and run a procedure printing formatted status lines.',
        },
        {
          id: 'subtypes-ranges-and-constraint-error',
          title: 'Constrained subtypes, ranges, and Constraint_Error',
          summary:
            'Ada encourages you to model the exact legal range of every variable rather than defaulting to raw Integer everywhere. A subtype narrows an existing type without creating an incompatible type, inserting automatic runtime range checks that raise Constraint_Error the instant an out-of-bounds assignment occurs. A common beginner mistake is leaving variables uninitialized or picking Integer for percentages and counters, forfeiting compile-time and runtime boundary protection.',
          topics: ['subtype declarations and range constraints', 'Natural and Positive standard subtypes', 'Constraint_Error runtime checks', 'static vs dynamic predicates (Ada 2012)', 'First, Last, and Valid scalar attributes'],
          snippet: {
            lang: 'ada',
            code: 'subtype Throttle_Pct is Integer range 0 .. 100;\nPower : Throttle_Pct := 75;\n\n-- Assigning 105 raises Constraint_Error immediately:\n-- Power := Power + 30;',
            caption: 'Range constraints turn silent data corruption into immediate, locatable Constraint_Error failures.',
          },
          practice:
            'Define subtypes for Celsius (-273 .. 1_000), Percent (0 .. 100), and Even_Percent using Dynamic_Predicate, then write a test harness verifying boundary values and catching Constraint_Error.',
        },
        {
          id: 'derived-numeric-types-and-fixed-point',
          title: 'Derived types, modular integers, and fixed-point arithmetic',
          summary:
            'When mixing feet and metres or thrust and altitude can destroy a spacecraft, subtypes are not enough because subtypes remain implicitly compatible with their base type. Declaring a distinct derived type (type Metres is new Float; or type Volts is delta 0.01 range 0.0 .. 28.0;) forbids accidental mixing at compile time and forces explicit conversions. Ada also provides wrap-around modular types (type Byte is mod 2**8;) for bit masks and deterministic fixed-point types for sensors without FPU hardware.',
          topics: ['distinct derived numeric types (new T)', 'explicit type conversions vs implicit incompatibility', 'modular wrap-around types (mod 2**N)', 'ordinary and decimal fixed-point types', 'Float vs custom digits precision'],
          snippet: {
            lang: 'ada',
            code: 'type Metres  is new Long_Float;\ntype Seconds is new Long_Float;\ntype Byte    is mod 2 ** 8;\n\nDistance : Metres := 120.0;\nMask     : Byte   := 16#F0# and 16#3C#;',
            caption: 'Metres and Seconds cannot be added by accident; modular Byte supports bitwise and/or/xor directly.',
          },
          practice:
            'Declare distinct derived types for Metres, Feet, and Seconds plus a fixed-point Voltage type (delta 0.001), verify that adding Metres + Feet fails to compile, and write an explicit conversion function.',
        },
        {
          id: 'enumerations-and-exhaustive-case',
          title: 'Enumerations, attributes, and exhaustive case statements',
          summary:
            'Ada enumerations are first-class discrete types—not thinly disguised integers—so you can index arrays by them, iterate across them in for loops, and query their ordering with \'First, \'Last, \'Succ, \'Pred, and \'Pos. Every case statement must cover every possible value of its discrete selector, and omitting a newly added enum literal fails compilation immediately unless you explicitly write when others. Avoid reflexively adding when others => null;, which hides newly introduced states from the compiler.',
          topics: ['discrete enumeration declarations', 'exhaustive case statements and ranges', 'enumeration attributes (Image, Value, Pos, Succ)', 'for-loop iteration over enum ranges', 'pitfalls of overusing when others'],
          snippet: {
            lang: 'ada',
            code: 'type Signal_Aspect is (Red, Yellow, Green);\n\nfunction Speed_Limit (A : Signal_Aspect) return Natural is\nbegin\n   case A is\n      when Red    => return 0;\n      when Yellow => return 40;\n      when Green  => return 120;\n   end case;\nend Speed_Limit;',
            caption: 'Adding a Flashing_Yellow literal forces you to update every case statement across the codebase.',
          },
          practice:
            'Model a 5-state railway interlocking signal enum, print all states with \'Image in a for loop, write an exhaustive transition function with zero when others branches, and verify compiler rejection when a 6th state is added.',
        },
        {
          id: 'control-flow-and-expression-functions',
          title: 'Structured loops, named exits, and expression functions',
          summary:
            'Ada separates statements from expressions cleanly while offering Ada 2012/2022 conditional expressions (if ... then ... else ...) and concise expression functions that double as contract specifications. Loops support while, for I in Low .. High, reverse iteration, and named outer loop exits (exit Outer when Done;) without messy flag variables. Unlike C, Ada forbids assignment inside conditions (= is equality, := is assignment) and requires explicit end if and end loop delimiters to prevent dangling-else bugs.',
          topics: ['if/elsif/else and conditional expressions', 'for/while/basic loops and named exit', 'expression functions (is (...))', 'quantified expressions (for all / for some)', 'equality (=) vs assignment (:=) safety'],
          snippet: {
            lang: 'ada',
            code: 'function Clamp (X, Lo, Hi : Integer) return Integer is\n  (if X < Lo then Lo elsif X > Hi then Hi else X);\n\nfunction All_Positive (A : Integer; B : Integer) return Boolean is\n  (A > 0 and then B > 0);',
            caption: 'Expression functions stay crisp and can be invoked directly inside Ada 2012 preconditions and postconditions.',
          },
          practice:
            'Write a 2D grid search using a labeled outer loop with exit Outer when Found, and rewrite three small validator functions as expression functions using short-circuit and then / or else.',
        },
        {
          id: 'subprograms-and-parameter-modes',
          title: 'Procedures, functions, parameter modes, and named association',
          summary:
            'Ada distinguishes procedures (statements that perform actions) from functions (expressions that return a value) and requires explicit parameter modes: in (read-only default), out (must be written), and in out (read and modified). Named parameter association at call sites (Configure (Baud => 115_200, Parity => Even)) prevents catastrophic argument-swapping mistakes when adjacent parameters share a type. Remember that Ada chooses pass-by-copy vs pass-by-reference for elementary vs composite types according to language rules, so never rely on aliasing two in out arguments.',
          topics: ['procedure vs function distinction', 'in, out, and in out parameter modes', 'named parameter association and defaults', 'subprogram overloading on parameter and return types', 'avoiding aliasing bugs on in out parameters'],
          snippet: {
            lang: 'ada',
            code: 'procedure Split_Reading\n  (Raw      : in     Natural;\n   Quotient :    out Natural;\n   Rem_Val  :    out Natural) is\nbegin\n   Quotient := Raw / 10;\n   Rem_Val  := Raw mod 10;\nend Split_Reading;',
            caption: 'Explicit in and out modes make data flow unmistakable at both declaration and review time.',
          },
          practice:
            'Implement a procedure and overloaded helper functions for time-of-day arithmetic using in, out, and in out modes, calling them with named parameter associations.',
        },
      ],
      checkpoint:
        'Build an Alire-managed Ada CLI compiled with -gnatwa -gnatwe that models rail signal aspects, constrained speed/distance derived types, and exhaustive state transitions with zero unchecked conversions.',
    },
    {
      level: 'core',
      title: 'Packages, arrays, records, exceptions, and standard containers',
      goal: 'Design encapsulated multi-unit Ada packages with private types, custom-indexed arrays, discriminated records, structured exceptions, and standard library containers.',
      lessons: [
        {
          id: 'packages-private-and-child-units',
          title: 'Package specs (.ads), bodies (.adb), private types, and child units',
          summary:
            'Packages are Ada\'s primary unit of modularity and information hiding: the specification (.ads) publishes the public contract, the private section declares internal representation needed by the compiler for stack allocation, and the body (.adb) hides all implementation details. Declaring a type limited private prevents callers from copying or comparing handles directly—ideal for file descriptors, mutexes, or hardware buses. Hierarchical child packages (Sensors.Barometer) extend a subsystem cleanly with visibility into the parent\'s private part without recompiling unrelated clients.',
          topics: ['package spec (.ads) vs body (.adb)', 'private and limited private encapsulation', 'hierarchical child packages', 'elaboration order and Preelaborate / Pure pragmas', 'information hiding with zero heap allocation'],
          snippet: {
            lang: 'ada',
            code: 'package Ring_Counters is\n   type Counter is private;\n   procedure Reset (C : out Counter);\n   procedure Tick  (C : in out Counter);\n   function  Value (C : Counter) return Natural;\nprivate\n   type Counter is record\n      Hits : Natural := 0;\n   end record;\nend Ring_Counters;',
            caption: 'Clients can stack-allocate Counter without being able to read or corrupt Hits directly.',
          },
          practice:
            'Create a Bounded_Stack package (.ads and .adb) using a private record type plus a child package Bounded_Stack.Diagnostics that inspects the private fields to print utilization stats.',
        },
        {
          id: 'arrays-arbitrary-bounds-and-slices',
          title: 'Constrained and unconstrained arrays, slices, and aggregates',
          summary:
            'Ada arrays carry their own index type and runtime bounds—you can index an array by -10 .. 10, Character range \'A\' .. \'Z\', or an enumeration type—and unconstrained array types (type Samples is array (Positive range <>) of Long_Float;) let one function operate safely on arrays of any length. Always iterate using A\'Range (or A\'First .. A\'Last) rather than assuming 0-based or 1-based indices, because passing a slice A (3 .. 7) preserves its lower bound of 3! Ignoring slice lower bounds is the single most common Ada array bug.',
          topics: ['constrained vs unconstrained array types', 'array attributes (First, Last, Length, Range)', 'array slices preserving lower bounds', 'positional and named array aggregates', 'String vs Bounded_String vs Unbounded_String'],
          snippet: {
            lang: 'ada',
            code: 'type Reading_List is array (Positive range <>) of Long_Float;\n\nfunction Mean (Data : Reading_List) return Long_Float is\n   Total : Long_Float := 0.0;\nbegin\n   for V of Data loop\n      Total := Total + V;\n   end loop;\n   return Total / Long_Float (Data\'Length);\nend Mean;',
            caption: 'Element iteration (for V of Data) and Data\'Length work identically on full arrays and arbitrary slices.',
          },
          practice:
            'Write a sliding-window average function over an unconstrained Reading_List, pass it slices starting at non-1 indices (e.g., Data (4 .. 9)), and verify zero Constraint_Error crashes.',
        },
        {
          id: 'records-and-discriminated-variants',
          title: 'Records, default initialization, and discriminated variant records',
          summary:
            'Records aggregate heterogeneous fields with optional default initializers, while discriminated records parameterize either an internal array size (type Buffer (Capacity : Positive) is record ...) or a type-safe tagged union (case Kind is ...). Unlike C unions, Ada checks the discriminant at runtime whenever you access a variant field, raising Constraint_Error if you read a field belonging to the wrong branch. Mutable vs immutable discriminants (with or without a default value) control whether a record\'s variant can change after creation.',
          topics: ['record types and default field values', 'parameterized-size discriminated records', 'variant records (safe tagged unions)', 'mutable vs constrained discriminants', 'full named record aggregates'],
          snippet: {
            lang: 'ada',
            code: 'type Packet_Kind is (Heartbeat, Telemetry);\n\ntype Frame (Kind : Packet_Kind := Heartbeat) is record\n   Seq : Natural := 0;\n   case Kind is\n      when Heartbeat => null;\n      when Telemetry => Value : Long_Float := 0.0;\n   end case;\nend record;',
            caption: 'Accessing Frame.Value when Kind = Heartbeat is caught immediately by a discriminant check.',
          },
          practice:
            'Model a bounded telemetry Frame variant record with three packet kinds and a discriminated Fixed_Queue (Max_Size : Positive), testing both valid access and discriminant violation.',
        },
        {
          id: 'exceptions-and-defensive-boundaries',
          title: 'Structured exception handling and Ada.Exceptions diagnostics',
          summary:
            'Ada separates ordinary domain failures from exceptional violations like Constraint_Error, Program_Error, and Storage_Error, and lets packages declare custom exceptions in their specification. Catch specific exceptions locally where you can recover or translate them, inspect Ada.Exceptions.Exception_Information for logging, and use bare raise; to preserve the original occurrence when re-propagating. Never swallow when others => null; in safety-critical code—it masks storage corruption and assertion failures.',
          topics: ['custom exception declarations', 'handled sequence of statements', 'Ada.Exceptions (Exception_Name, Exception_Message)', 're-raising with bare raise', 'designing status returns vs raising exceptions'],
          snippet: {
            lang: 'ada',
            code: 'with Ada.Exceptions;\n\nprocedure Safe_Parse (Text : String; Out_Val : out Integer; Ok : out Boolean) is\nbegin\n   Out_Val := Integer\'Value (Text);\n   Ok      := True;\nexception\n   when Constraint_Error =>\n      Out_Val := 0;\n      Ok      := False;\nend Safe_Parse;',
            caption: 'Convert untrusted input exceptions into explicit status results right at the I/O boundary.',
          },
          practice:
            'Build a line-oriented sensor log parser that converts bad numeric rows into typed error reports using Ada.Exceptions while continuing to process valid subsequent rows.',
        },
        {
          id: 'file-io-and-streams',
          title: 'Text_IO, Sequential_IO, and typed Ada.Streams serialization',
          summary:
            'Ada provides three distinct I/O layers: Ada.Text_IO for human-readable files, Ada.Sequential_IO / Direct_IO for homogeneous typed records, and Ada.Streams.Stream_IO for heterogeneous binary serialization via \'Read and \'Write attributes. Always close files cleanly even on exceptions (or wrap File_Type in a controlled RAII type), and check End_Of_File before calling Get_Line. Remember that raw \'Write uses native host endianness—for portable wire protocols, serialize explicit fixed-width bytes.',
          topics: ['Ada.Text_IO file handles and End_Of_File', 'Ada.Sequential_IO and Ada.Direct_IO', 'Ada.Streams.Stream_IO and \'Read/\'Write', 'Ada.Command_Line arguments and exit status', 'RAII cleanup via Ada.Finalization.Limited_Controlled'],
          practice:
            'Write a command-line utility using Ada.Command_Line and Ada.Streams.Stream_IO that writes and reads back a binary sequence of timestamped sensor records and verifies exact round-trip equality.',
        },
        {
          id: 'generics-and-ada-containers',
          title: 'Generic packages and Ada.Containers (bounded vs unbounded)',
          summary:
            'Ada generics are explicitly instantiated at compile time—generic packages and subprograms declare formal types, values, and subprograms as explicit contracts, yielding zero-overhead specialized machine code. The standard library (Ada.Containers) provides both heap-allocated (Vectors, Ordered_Maps, Hashed_Maps) and zero-heap Bounded variants (Bounded_Vectors, Bounded_Ordered_Maps) critical for avionics and embedded systems where dynamic allocation after startup is forbidden. Use Ada 2012 indexing and cursor iteration (for Elem of Vec loop) cleanly while avoiding tampering with a container mid-iteration.',
          topics: ['generic formal types and formal subprograms', 'explicit generic instantiation', 'Ada.Containers.Vectors and Hashed_Maps', 'Bounded containers for zero-heap allocation', 'cursor safety and tampering checks'],
          snippet: {
            lang: 'ada',
            code: 'with Ada.Containers.Bounded_Vectors;\n\npackage Sample_Lists is new Ada.Containers.Bounded_Vectors\n  (Index_Type   => Positive,\n   Element_Type => Long_Float);\n\n-- Instantiate with fixed capacity (zero heap allocation):\nReadings : Sample_Lists.Vector (Capacity => 64);',
            caption: 'Bounded_Vectors gives full container ergonomics with deterministic static memory footprints.',
          },
          practice:
            'Write a generic Ring_Buffer package parameterized by Element_Type and Capacity, instantiate it for two distinct sensor types, and compare it against Ada.Containers.Bounded_Vectors.',
        },
      ],
      checkpoint:
        'Build a multi-package Alire library and CLI with private types, discriminated packet records, a generic bounded ring buffer, and Ada.Text_IO / Stream_IO round-trip tests.',
    },
    {
      level: 'advanced',
      title: 'Contracts, OOP, tasking, protected objects, and memory control',
      goal: 'Write contract-driven Ada 2012/2022 code, polymorphic tagged hierarchies, race-free protected objects, real-time tasks, and deterministic RAII resource managers.',
      lessons: [
        {
          id: 'contracts-pre-post-and-invariants',
          title: 'Design by Contract: Pre, Post, Type_Invariant, and Ghost code',
          summary:
            'Ada 2012 integrated Design by Contract directly into the language through aspect clauses: Pre states what callers must guarantee, Post relates the return value and \'Old state to the result, and Type_Invariant enforces private representation laws at every public package boundary. Enable runtime checking during development and testing with -gnata (pragma Assertion_Policy (Check)), and declare Ghost functions to write rich specification helpers that are stripped completely from production binaries. Writing executable contracts also lays the exact foundation required by SPARK formal proofs.',
          topics: ['Pre and Post aspects with \'Old and \'Result', 'Type_Invariant on private types', 'Subtype_Predicate and Dynamic_Predicate', 'pragma Assertion_Policy (Check / Ignore) and -gnata', 'Ghost entities for verification-only specifications'],
          snippet: {
            lang: 'ada',
            code: 'procedure Push (B : in out Buffer; Item : Byte)\n  with Pre  => not Is_Full (B),\n       Post => Length (B) = Length (B)\'Old + 1\n               and then Peek_Last (B) = Item;',
            caption: 'Pre and Post contracts are verified by the compiler syntax checker, tested under -gnata, and provable in SPARK.',
          },
          practice:
            'Annotate a Bounded_Stack package with Pre, Post (using \'Old), and a Type_Invariant checking Top in 0 .. Capacity, compile with -gnata, and verify Assertion_Error triggers on a deliberately broken body.',
        },
        {
          id: 'tagged-types-oop-and-dispatch',
          title: 'Tagged types, class-wide dispatching, and interfaces',
          summary:
            'Ada\'s object-oriented programming is explicit and non-magical: only tagged records support inheritance and dynamic dispatch, while plain records stay lightweight value types. Static calls stay monomorphic by default, and dynamic dispatch happens strictly when invoking a primitive operation on a class-wide type (Device\'Class)—preventing accidental virtual-call overhead. Use overriding and not overriding indicators so the compiler catches mistyped method signatures immediately, and compose multiple behaviors via Ada 2005 interface types.',
          topics: ['tagged records and type extension', 'class-wide types (T\'Class) and explicit dynamic dispatch', 'overriding / not overriding compiler checks', 'abstract types and multiple interface inheritance', 'controlling parameters and primitive operations'],
          snippet: {
            lang: 'ada',
            code: 'type Sensor is interface;\nfunction Read_Raw (S : Sensor) return Long_Float is abstract;\n\ntype Temp_Sensor is new Sensor with record\n   Offset : Long_Float := 0.0;\nend record;\noverriding function Read_Raw (S : Temp_Sensor) return Long_Float;',
            caption: 'The overriding keyword catches signature drift at compile time rather than silently hiding a method.',
          },
          practice:
            'Define a Sensor interface with two concrete tagged implementations (Mock_Temp and Mock_Pressure), store heterogeneous handles or call a class-wide polling procedure taking Sensor\'Class, and test dispatch.',
        },
        {
          id: 'protected-objects-and-entry-barriers',
          title: 'Protected objects, reader-writer locks, and entry barriers',
          summary:
            'Ada builds safe shared-state synchronization directly into the language via protected types, eliminating manual mutex lock/unlock bugs and forgotten unlock paths on exceptions. Inside a protected object, functions allow concurrent read-only access, procedures acquire exclusive write access automatically, and entries attach a boolean barrier (when Count > 0) that suspends callers cleanly until another operation satisfies the condition. Never perform blocking I/O or call another potentially blocking operation inside a protected action—doing so violates the language rules and causes deadlocks.',
          topics: ['protected types (functions, procedures, entries)', 'automatic reader-writer mutual exclusion', 'entry barriers (when Condition)', 'requeue for multi-stage coordination', 'forbidden potentially blocking operations inside protected actions'],
          snippet: {
            lang: 'ada',
            code: 'protected type Bounded_Mailbox is\n   entry Put (Msg : Integer);\n   entry Get (Msg : out Integer);\nprivate\n   Value : Integer := 0;\n   Full  : Boolean := False;\nend Bounded_Mailbox;\n\nprotected body Bounded_Mailbox is\n   entry Put (Msg : Integer) when not Full is\n   begin Value := Msg; Full := True; end Put;\n   entry Get (Msg : out Integer) when Full is\n   begin Msg := Value; Full := False; end Get;\nend Bounded_Mailbox;',
            caption: 'Barriers express producer/consumer synchronization declaratively with zero manual condition variables.',
          },
          practice:
            'Implement a multi-element protected circular queue supporting Put and Get entries with barriers, and stress-test it with two producer and two consumer tasks exchanging 50,000 items.',
        },
        {
          id: 'tasks-rendezvous-and-real-time-clocks',
          title: 'Tasks, select/rendezvous, and drift-free Ada.Real_Time periods',
          summary:
            'Ada tasks are first-class language-level concurrent threads with lexical scoping (a scope waits for its child tasks to terminate before exiting) and synchronous message passing via rendezvous (accept and select). For periodic embedded control loops, never use relative delay 0.01;—execution time accumulates into clock drift; instead use Ada.Real_Time.Clock with absolute delay until Next_Release; incrementing Next_Release := Next_Release + Period. Prefer protected objects over raw rendezvous for high-throughput data sharing, reserving rendezvous for tight handshakes.',
          topics: ['task declarations, task types, and activation/termination', 'synchronous rendezvous (entry, accept, select)', 'selective accept with delay and terminate alternatives', 'Ada.Real_Time monotonic Clock and Time_Span', 'drift-free periodic loops with delay until'],
          snippet: {
            lang: 'ada',
            code: 'with Ada.Real_Time; use Ada.Real_Time;\n\ntask body Periodic_Sampler is\n   Period : constant Time_Span := Milliseconds (20);\n   Next   : Time := Clock + Period;\nbegin\n   loop\n      delay until Next;\n      Next := Next + Period;\n   end loop;\nend Periodic_Sampler;',
            caption: 'Absolute delay until guarantees a steady 50 Hz cadence without cumulative drift.',
          },
          practice:
            'Build a two-task simulation where a 50 Hz Periodic_Sampler feeds a protected queue and a consumer logs worst-case release jitter measured with Ada.Real_Time.Clock.',
        },
        {
          id: 'access-types-accessibility-and-raii',
          title: 'Access types, accessibility checks, storage pools, and RAII',
          summary:
            'Because Ada allocates arrays, discriminated records, and private objects on the stack cleanly, idiomatic Ada avoids heap pointers far more than C or C++. When you do need heap indirection, Ada provides pool-specific access types, compile-time accessibility checks that prevent dangling pointers to inner stack frames, custom user-defined Storage_Pools for deterministic arena/slab allocation, and Ada.Finalization.Controlled / Limited_Controlled hooks (Initialize, Adjust, Finalize) for deterministic RAII cleanup.',
          topics: ['general vs pool-specific access types', 'compile-time accessibility rules against dangling pointers', 'Ada.Unchecked_Deallocation discipline', 'custom System.Storage_Pools arena allocators', 'Controlled / Limited_Controlled RAII finalization'],
          practice:
            'Wrap a file or synthetic resource handle inside a Limited_Controlled record implementing Initialize and Finalize, verify Finalize runs automatically even when an exception exits the block, and test an arena storage pool.',
        },
        {
          id: 'interfacing-with-c-and-hardware-abi',
          title: 'Interfacing with C: Interfaces.C, Convention, and Import/Export',
          summary:
            'Ada integrates directly with C libraries, POSIX APIs, and board-support packages through the standard Interfaces.C package (int, double, chars_ptr, char_array) and Convention => C, Import, and Export aspects. Always marshal strings explicitly with Interfaces.C.To_C / To_Ada because Ada strings carry explicit bounds rather than NUL terminators. Calling a C function that expects a NUL-terminated buffer with a raw Ada String is a classic FFI bug that Ada\'s Interfaces.C.Strings eliminates.',
          topics: ['Interfaces.C scalar types and Interfaces.C.Strings', 'Import, Export, and Convention => C aspects', 'External_Name symbol binding', 'marshaling bounded Ada String to NUL-terminated char_array', 'calling Ada libraries from C (adainit / adafinal)'],
          snippet: {
            lang: 'ada',
            code: 'with Interfaces.C; use Interfaces.C;\n\nfunction C_Hypot (X, Y : double) return double\n  with Import        => True,\n       Convention    => C,\n       External_Name => "hypot";',
            caption: 'Aspect-based C imports bind directly to libm or hardware SDK symbols with zero wrapper boilerplate.',
          },
          practice:
            'Bind two functions from C\'s math or POSIX library (e.g., hypot and getenv) using Interfaces.C and Interfaces.C.Strings, wrapping them in a safe Ada package with proper String conversion.',
        },
      ],
      checkpoint:
        'Build a contract-verified concurrent telemetry hub combining Pre/Post contracts, a Sensor\'Class hierarchy, a barrier-protected queue, a 50 Hz Ada.Real_Time task, and a C math binding.',
    },
    {
      level: 'expert',
      title: 'SPARK formal verification, Ravenscar real-time, and hardware layouts',
      goal: 'Prove absence of runtime errors with SPARK/GNATprove, lay out bit-exact hardware registers, schedule deterministic Ravenscar systems, and target bare-metal GNAT runtimes.',
      lessons: [
        {
          id: 'spark-ada-and-gnatprove-avionics-rail',
          title: 'SPARK Ada & GNATprove: formal verification in avionics and rail',
          summary:
            'SPARK is a formally analyzable subset of Ada 2012/2022 deployed today in commercial avionics (DO-178C DAL-A), European rail signaling (EN 50128 / EN 50716), air-traffic control (iFACTS), and NVIDIA\'s automotive and GPU firmware security engines. Using SPARK_Mode => On, Global/Depends data-flow contracts, and SMT solvers (Alt-Ergo, Z3, CVC5) orchestrated by GNATprove, you mathematically prove Stone/Bronze/Silver/Gold assurance levels—including complete absence of integer overflow, division by zero, array out-of-bounds, and uninitialized reads across all possible inputs. Loops require Loop_Invariant and Loop_Variant annotations so the prover can induct across iterations and prove termination.',
          topics: ['SPARK_Mode => On and GNATprove levels (Stone..Gold)', 'Global and Depends information-flow contracts', 'proving absence of runtime errors (AoRTE) with SMT solvers', 'Loop_Invariant and Loop_Variant termination proofs', 'real-world certification under DO-178C and EN 50128'],
          snippet: {
            lang: 'ada',
            code: 'package Saturating with SPARK_Mode is\n   function Add_Clamped (A, B : Natural) return Natural\n     with Post => Add_Clamped\'Result >= A\n                  and then Add_Clamped\'Result <= Natural\'Last;\nend Saturating;',
            caption: 'GNATprove statically proves that Add_Clamped can never overflow Natural\'Last on any input pair.',
          },
          practice:
            'Run gnatprove --mode=all --level=2 on a SPARK-enabled binary search and saturating accumulator package, adding Loop_Invariant and Loop_Variant clauses until 100% of checks prove green.',
        },
        {
          id: 'representation-clauses-and-mmio',
          title: 'Bit-exact representation clauses, endianness, and MMIO registers',
          summary:
            'Unlike C bitfields whose bit layout is implementation-defined, Ada lets you pin exact bit offsets, byte sizes, alignments, and scalar storage order (High_Order_First vs Low_Order_First) on records and overlay them directly onto memory-mapped hardware registers via Address and Volatile_Full_Access aspects. The compiler verifies that fields never overlap illegally and emits exact shift/mask instructions automatically. Always mark memory-mapped I/O registers Volatile_Full_Access so the compiler performs atomic word-width bus reads rather than byte-splitting writes.',
          topics: ['record representation clauses (at Offset range Lo .. Hi)', 'Size, Component_Size, Alignment, and Bit_Order', 'Scalar_Storage_Order for network/hardware endianness', 'Address => System.Storage_Elements.To_Address', 'Volatile and Volatile_Full_Access for MMIO'],
          snippet: {
            lang: 'ada',
            code: 'type UART_Status is record\n   Tx_Empty : Boolean;\n   Rx_Ready : Boolean;\n   Reserved : Natural range 0 .. 63;\nend record with Size => 8;\n\nfor UART_Status use record\n   Tx_Empty at 0 range 0 .. 0;\n   Rx_Ready at 0 range 1 .. 1;\n   Reserved at 0 range 2 .. 7;\nend record;',
            caption: 'Bit-exact layout clauses replace error-prone manual bitmask macros in device drivers and protocol decoders.',
          },
          practice:
            'Model a 32-bit CAN or Ethernet/IPv4 packet header with exact record representation clauses and Scalar_Storage_Order => High_Order_First, then verify byte-for-byte decoding against a raw hex fixture.',
        },
        {
          id: 'ravenscar-jorvik-and-schedulability',
          title: 'Ravenscar & Jorvik profiles and Priority Ceiling Protocol',
          summary:
            'Full dynamic tasking can suffer unbounded blocking and priority inversion—unacceptable in flight control or brake-by-wire controllers. Enabling pragma Profile (Ravenscar) (or Ada 2022\'s slightly more expressive Jorvik profile) restricts tasking to static tasks, single-entry protected objects with simple boolean barriers, and FIFO_Within_Priorities with Ceiling_Locking (the Priority Ceiling Protocol), guaranteeing deadlock freedom and bounded blocking so you can run formal Response-Time Analysis (RTA).',
          topics: ['pragma Profile (Ravenscar) vs Jorvik (Ada 2022)', 'FIFO_Within_Priorities and Ceiling_Locking', 'eliminating priority inversion mathematically', 'static task sets and Suspension_Objects', 'Response-Time Analysis (RTA) and WCET budgeting'],
          practice:
            'Configure a pragma Profile (Ravenscar) GPRbuild project with three prioritized periodic tasks sharing a ceiling-locked protected telemetry table, and deliberately trigger a ceiling violation to inspect the runtime protection.',
        },
        {
          id: 'gnat-runtimes-and-bare-metal-targets',
          title: 'GNAT runtime profiles: light, light-tasking, and embedded targets',
          summary:
            'GNAT decouples the Ada compiler from its runtime library (--RTS=...), letting the exact same Ada language target Linux servers, ARM Cortex-M microcontrollers, or RISC-V boards with kilobytes of flash. Choose light (formerly ZFP, zero footprint—no heap, no tasking, tiny boot stub) for ultra-constrained bootloaders, light-tasking for Ravenscar real-time firmware, or embedded for full containers and exceptions. Use pragma Restrictions (No_Allocators, No_Recursion, Max_Tasks => 4) so the compiler itself enforces safety certification rules across every package.',
          topics: ['GNAT --RTS profiles (light, light-tasking, embedded)', 'pragma Restrictions (No_Allocators, No_Implicit_Heap_Allocations)', 'cross-compiling with arm-eabi-gnat via Alire', 'interrupt handlers with Attach_Handler', 'stack usage analysis (-fcallgraph-info=su)'],
          practice:
            'Compile an Ada module with pragma Restrictions (No_Allocators, No_Recursion) and -fcallgraph-info=su, inspect the emitted .ci stack-usage report, and verify bounded worst-case stack depth.',
        },
        {
          id: 'gnat-internals-checks-and-performance',
          title: 'GNAT optimization, eliminating redundant checks, and profiling',
          summary:
            'A persistent myth is that Ada\'s runtime range and index checks make programs slow; in reality, GNAT\'s GCC backend proves most checks statically redundant (especially when iterating with A\'Range or constrained subtypes) and optimizes away the branch entirely. Audit generated assembly with objdump or -S, profile hot paths with perf or gprof, and use -gnatp (suppress all checks) ONLY on formally SPARK-proven units where GNATprove has already mathematically guaranteed no check can ever fail.',
          topics: ['GCC/GNAT optimization levels (-O2, -gnatn inlining)', 'how static ranges eliminate runtime check overhead', 'when -gnatp / pragma Suppress is safe (after SPARK proof)', 'static analysis with GNATcheck and -gnatwa -gnaty', 'Linux perf / Valgrind / stack-usage profiling'],
          practice:
            'Benchmark a tight matrix or CRC-32 loop in Ada under -O2 with default checks versus after tightening loop index subtypes and comparing with -gnatp, inspecting objdump assembly for eliminated bounds checks.',
        },
        {
          id: 'testing-aunit-ci-and-alire-publishing',
          title: 'AUnit testing, GPRbuild scenarios, and Alire crate publishing',
          summary:
            'Production Ada projects combine GPRbuild scenario variables (-XBUILD=debug|release|prove), AUnit unit-test suites, GNATcoverage structural coverage (statement, decision, and MC/DC coverage required by DO-178C), and Alire manifests (alire.toml) for reproducible builds. Keep library specs clean, pin exact dependency versions in alire.toml, and run build, test, style checks (-gnaty), and gnatprove together in CI.',
          topics: ['GPRbuild scenario variables and abstract projects', 'AUnit test suites and assertions', 'MC/DC structural coverage concepts (GNATcoverage)', 'alire.toml crate metadata and pinned builds', 'GNAT style switches (-gnaty) and warning-as-error (-gnatwe)'],
          practice:
            'Structure a multi-project GPR workspace (library + AUnit test suite + proof project) with a BUILD scenario variable switching between debug (-g -gnata) and release (-O2) builds cleanly.',
        },
      ],
      checkpoint:
        'Deliver an Alire-packaged SPARK-verified and Ravenscar-compatible embedded protocol or control module with 100% GNATprove AoRTE proofs, bit-exact representation clauses, stack-usage audit, and AUnit tests.',
    },
  ],
  projects: [
    {
      id: 'range-checked-avionics-panel',
      title: 'Range-checked cockpit instrument converter',
      level: 'foundation',
      pitch:
        'Build a CLI utility that converts altitude, airspeed, heading, and vertical-rate readings using distinct derived numeric types and constrained subtypes so feet and metres can never be mixed silently. Handle boundary violations cleanly and print exhaustive flight-regime classifications.',
      skills: ['derived types', 'subtypes and range checks', 'exhaustive case and enumerations'],
      milestones: [
        'Declare distinct derived types for Feet, Metres, Knots, and Heading (mod 360)',
        'Write explicit unit conversion functions and an exhaustive flight-envelope classifier',
        'Test out-of-range inputs and verify Constraint_Error handling at the CLI boundary',
      ],
    },
    {
      id: 'rail-interlocking-fsm',
      title: 'Railway interlocking signal state machine',
      level: 'foundation',
      pitch:
        'Simulate a multi-track railway signal interlocking controller where legal aspect transitions, track occupancy, and switch alignments are enforced through discrete enumerations and expression functions. Prove invalid transitions are rejected rather than silently ignored.',
      skills: ['enumerations and attributes', 'expression functions', 'named parameter association'],
      milestones: [
        'Model Track_State, Switch_Pos, and Signal_Aspect enums with exhaustive case transitions',
        'Reject conflicting route requests using explicit status codes and preconditions',
        'Replay a scripted train-movement scenario and print a timestamped aspect log',
      ],
    },
    {
      id: 'bounded-telemetry-ring',
      title: 'Zero-heap generic bounded telemetry ring buffer',
      level: 'core',
      pitch:
        'Implement a reusable generic circular buffer package backed by a private discriminated record with zero dynamic heap allocation. Expose explicit full/empty/count queries and instantiate it for two distinct telemetry payloads.',
      skills: ['generic packages', 'private discriminated records', 'modular wrap-around indexing'],
      milestones: [
        'Design the .ads spec with limited private encapsulation and modular index wrap-around',
        'Add a child package exposing diagnostic utilization metrics without breaking encapsulation',
        'Verify empty, full, overwrite, and wrap-around boundary cases with automated test procedures',
      ],
    },
    {
      id: 'binary-flight-recorder-codec',
      title: 'Typed binary flight-data recorder serializer',
      level: 'core',
      pitch:
        'Encode and decode heterogeneous flight-recorder frames (heartbeat, attitude, fault) modeled as discriminated variant records using Ada.Streams.Stream_IO. Detect truncated files and corrupted frame tags cleanly without crashing.',
      skills: ['discriminated variant records', 'Ada.Streams.Stream_IO', 'Ada.Exceptions handling'],
      milestones: [
        'Define a three-variant Frame record with default field values and sequence numbers',
        'Stream mixed frame logs to disk and reload them while checking End_Of_File and checksums',
        'Verify corrupt and truncated binary fixtures produce structured error summaries',
      ],
    },
    {
      id: 'contract-checked-order-ledger',
      title: 'Contract-verified fixed-point currency ledger',
      level: 'core',
      pitch:
        'Eliminate binary floating-point rounding drift by building a double-entry ledger using Ada decimal fixed-point types (delta 0.01) and Ada.Containers.Bounded_Vectors. Enforce balance conservation invariants with Pre, Post, and Type_Invariant contracts under -gnata.',
      skills: ['decimal fixed-point types', 'Ada.Containers.Bounded_Vectors', 'Pre/Post/Type_Invariant contracts'],
      milestones: [
        'Define decimal Money type and private Ledger type with a sum-to-zero Type_Invariant',
        'Implement atomic transfer procedures with Pre/Post contracts checking \'Old balances',
        'Confirm deliberate invariant bugs trigger Assertion_Error under -gnata',
      ],
    },
    {
      id: 'protected-sensor-hub',
      title: 'Concurrent multi-sensor acquisition hub',
      level: 'advanced',
      pitch:
        'Coordinate multiple periodic Ada.Real_Time sensor tasks feeding a central barrier-protected queue and polymorphic Sensor\'Class processors. Measure release jitter and prove clean task termination on shutdown.',
      skills: ['Ada.Real_Time delay until', 'protected objects and barriers', 'tagged types and interfaces'],
      milestones: [
        'Implement a Sensor interface with three tagged sensor simulators running at distinct rates',
        'Route readings through a barrier-protected mailbox without busy-waiting or race conditions',
        'Record worst-case period jitter and verify clean shutdown across all worker tasks',
      ],
    },
    {
      id: 'bit-exact-can-decoder',
      title: 'Bit-exact CAN / IPv4 packet frame inspector',
      level: 'advanced',
      pitch:
        'Decode raw network or automotive CAN frames using Ada record representation clauses and explicit Scalar_Storage_Order instead of manual bit-shifting macros. Verify exact byte offsets across big-endian and little-endian fixtures.',
      skills: ['record representation clauses', 'Scalar_Storage_Order', 'modular types and streams'],
      milestones: [
        'Specify exact bit positions and Sizes for protocol header flags, IDs, and lengths',
        'Overlay or stream raw hex fixtures into typed Ada records with compile-time layout assertions',
        'Compare decoded fields against Wireshark/reference fixtures and verify zero padding drift',
      ],
    },
    {
      id: 'c-sqlite-raii-binding',
      title: 'RAII-safe Ada binding to a C library',
      level: 'advanced',
      pitch:
        'Wrap a native C library (such as zlib or SQLite) using Interfaces.C, Convention => C, and Limited_Controlled finalization so native handles are guaranteed to close even when exceptions unwind. Hide all raw C pointers behind a clean private Ada specification.',
      skills: ['Interfaces.C and Strings', 'Limited_Controlled RAII', 'private encapsulation'],
      milestones: [
        'Bind the C open/process/close symbols cleanly via Import and External_Name aspects',
        'Wrap the opaque C pointer in a Limited_Controlled type freeing on Finalize',
        'Test normal completion and mid-operation exceptions under Valgrind for zero leaks',
      ],
    },
    {
      id: 'spark-verified-ring-buffer',
      title: 'SPARK-verified avionics ring buffer and binary search',
      level: 'expert',
      pitch:
        'Author a zero-heap ring buffer and sorted lookup table in SPARK Ada with full Global, Depends, Pre, Post, and Loop_Invariant contracts. Run GNATprove until 100% of absence-of-runtime-error and functional postcondition obligations prove mathematically.',
      skills: ['SPARK_Mode and GNATprove', 'Loop_Invariant and Loop_Variant', 'Global/Depends data-flow proofs'],
      milestones: [
        'Write complete functional contracts (Pre, Post, Ghost model functions) in the .ads spec',
        'Achieve 100% green flow analysis and AoRTE proofs under gnatprove --level=2',
        'Publish the GNATprove summary table alongside AUnit tests and -fcallgraph-info=su stack bounds',
      ],
      stretch: 'Prove full functional FIFO ordering (Gold level) using a Ghost sequence model.',
    },
    {
      id: 'ravenscar-periodic-controller',
      title: 'Ravenscar real-time controller with WCET and stack audit',
      level: 'expert',
      pitch:
        'Design a deterministic multi-rate embedded controller adhering strictly to pragma Profile (Ravenscar) and pragma Restrictions (No_Allocators, No_Recursion), complete with priority-ceiling protected state and timing instrumentation. Package the workspace via Alire with reproducible GPRbuild debug, release, and proof profiles.',
      skills: ['Ravenscar profile', 'Priority Ceiling Protocol', 'GPRbuild scenarios and stack analysis'],
      milestones: [
        'Assign rate-monotonic priorities and ceiling priorities to three periodic tasks and shared state',
        'Enforce zero heap allocation and bounded stack depth verified by -fcallgraph-info=su',
        'Measure deadline adherence under synthetic CPU load and document the Response-Time Analysis',
      ],
    },
  ],
  books: [
    {
      title: 'Programming in Ada 2012 (with a Preview of Ada 2022)',
      author: 'John Barnes',
      kind: 'book',
      note: 'The definitive, encyclopedic reference covering Ada\'s type system, packages, OOP, concurrency, and contracts.',
    },
    {
      title: 'Building High Integrity Applications with SPARK',
      author: 'John W. McCormick and Peter C. Chapin',
      kind: 'book',
      note: 'Practical textbook on formal specification, data-flow contracts, loop invariants, and GNATprove verification.',
    },
    {
      title: 'Building Parallel, Embedded, and Real-Time Applications with Ada',
      author: 'John W. McCormick, Frank Singhoff, and Jérôme Hugues',
      kind: 'book',
      note: 'Deep treatment of Ravenscar, protected objects, real-time scheduling, and response-time analysis.',
    },
  ],
  resources: [
    {
      title: 'AdaCore Learn (Ada & SPARK Courses)',
      kind: 'docs',
      url: 'https://learn.adacore.com/',
      free: true,
      note: 'Free interactive courses covering Ada basics, embedded bare-metal development, and SPARK formal verification.',
    },
    {
      title: 'Alire Package Manager & Crate Index',
      kind: 'tool',
      url: 'https://alire.ada.dev/',
      free: true,
      note: 'Official modern toolchain and crate manager for installing GNAT, GPRbuild, GNATprove, and Ada libraries.',
    },
    {
      title: 'Ada 2022 Language Reference Manual',
      kind: 'docs',
      url: 'https://www.adaic.org/ada-resources/standards/ada22/',
      free: true,
      note: 'Official ISO/IEC 8652:2023 specification and rationale.',
    },
    {
      title: 'Exercism Ada Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/ada',
      free: true,
      note: 'Mentored coding exercises building muscle memory with Ada ranges, packages, and strong types.',
    },
  ],
}
