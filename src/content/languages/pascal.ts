import type { Language } from '../schema'

export const language: Language = {
  id: 'pascal',
  name: 'Pascal',
  family: 'legacy',
  year: 1970,
  creators: 'Niklaus Wirth (evolved into Object Pascal by Apple, Borland/Delphi, and the Free Pascal team)',
  paradigms: ['structured', 'procedural', 'object-oriented (Object Pascal)', 'generic'],
  typing: 'static, strong, nominal',
  usedFor: [
    'cross-platform native desktop apps with Free Pascal and Lazarus (LCL)',
    'long-lived industrial, medical, and enterprise Delphi Windows systems',
    'fast-compiling native CLIs, parsers, and tooling with zero runtime dependencies',
    'teaching structured programming, data structures, and compiler design',
  ],
  tagline: 'Combine Niklaus Wirth\'s crystal-clear structured types with modern Object Pascal, Lazarus native GUIs, and instant single-pass compilation.',
  hello: {
    lang: 'pascal',
    code: 'program Hello;\n{$mode objfpc}{$H+}\nbegin\n  WriteLn(\'Hello from Free Pascal\');\nend.',
  },
  visual: 'compile-pipeline',
  related: ['ada', 'c', 'nim', 'c-sharp', 'rust'],
  stages: [
    {
      level: 'foundation',
      title: 'Free Pascal, {$mode objfpc}, scalar types, sets, and control flow',
      goal: 'Compile native programs with Free Pascal using explicit declarations, subranges, bitsets, structured loops, and parameter modes.',
      lessons: [
        {
          id: 'fpc-modes-and-program-structure',
          title: 'Free Pascal (fpc), {$mode objfpc}{$H+}, and block structure',
          summary:
            'Modern Pascal compiles straight to fast, dependency-free native binaries in milliseconds via Free Pascal (`fpc`) or Delphi. Always place `{$mode objfpc}{$H+}` at the top of every source file: `objfpc` activates modern Object Pascal (classes, exceptions, generics), and `{$H+}` makes `string` a heap-managed `AnsiString` instead of legacy Turbo Pascal\'s 255-character `ShortString`—forgetting `{$H+}` silently truncates long strings! Notice that every declaration section (`const`, `type`, `var`) precedes `begin ... end.`, and semicolons separate statements.',
          topics: ['fpc CLI and compiler directives ({$mode objfpc}{$H+})', 'ShortString (255-byte trap) vs AnsiString', 'program, const, type, var, begin ... end.', 'assignment (:=) vs equality (=) clarity', 'enabling -gl -gh -Cr -Co during development'],
          snippet: {
            lang: 'pascal',
            code: 'program MeterBanner;\n{$mode objfpc}{$H+}\nconst\n  AppName = \'Tracewise Pascal\';\nvar\n  Samples: Int64;\nbegin\n  Samples := 1024;\n  WriteLn(AppName, \': \', Samples, \' samples\');\nend.',
            caption: '{$mode objfpc}{$H+} unlocks modern Object Pascal and unbounded AnsiStrings in every Free Pascal file.',
          },
          practice:
            'Compile a program with fpc -gl -Cr -Co, intentionally omit {$H+} and assign a 300-character string to observe silent truncation at 255 characters, then re-enable {$H+} to fix it.',
        },
        {
          id: 'scalars-div-mod-and-subranges',
          title: 'Numeric widths, div/mod, Currency, and checked subranges',
          summary:
            'Pascal separates integer division (`div` and `mod`) from floating-point division (`/`) so you never accidentally truncate a ratio in an expression. Use explicit fixed-width types (`Int32`, `Int64`, `QWord`, `Double`, and exact 4-decimal fixed-point `Currency` for money) rather than platform-varying `Integer` when binary sizes matter. Subrange types (`type TPercent = 0..100;`) express domain limits cleanly and are verified automatically at runtime whenever range checking (`-Cr` / `{$R+}`) is enabled.',
          topics: ['Int32, Int64, Double, and fixed-point Currency', 'integer div and mod vs floating-point /', 'subrange types (0..100) and {$R+} range checking', 'Inc, Dec, Ord, Chr, and Pred/Succ intrinsics', 'why Integer width varies between fpc and objfpc modes'],
          snippet: {
            lang: 'pascal',
            code: 'type\n  TPercent = 0..100;\nvar\n  Row, Col, Index: Int32;\n  Load: TPercent;\nbegin\n  Index := 17;\n  Row := Index div 5; Col := Index mod 5;\n  Load := 85;\n  WriteLn(\'cell=(\', Row, \',\', Col, \') load=\', Load, \'%\');\nend.',
            caption: 'Distinct div and / operators eliminate C\'s classic integer-division truncation bug.',
          },
          practice:
            'Write a grid-index mapper and currency tax calculator using Currency, div/mod, and a 0..100 subrange compiled with fpc -Cr, verifying that assigning 105 raises an ERangeError.',
        },
        {
          id: 'enumerations-and-first-class-sets',
          title: 'Enumerations and Pascal\'s signature first-class bitsets',
          summary:
            'One of Pascal\'s most beloved features is native `set of` over enumerations or subranges (up to 256 elements), compiled down to compact CPU bitmasks with clean mathematical notation: membership (`Day in [Sat, Sun]`), union (`+`), intersection (`*`), and difference (`-`). Instead of error-prone manual C bit-shifting flags (`FLAGS & (1 << 3)`), sets give you type-checked, self-documenting bitmask operations that execute in single CPU instructions.',
          topics: ['enumerated types (TEnum = (A, B, C))', 'set of TEnum compact bitmask representation', 'set operators (in, +, *, -, Include, Exclude)', 'subrange sets (set of \'a\'..\'z\')', 'Ord, Low, High, Succ, Pred over ordinals'],
          snippet: {
            lang: 'pascal',
            code: 'type\n  TPerm = (pRead, pWrite, pExec);\n  TPerms = set of TPerm;\nvar\n  Mode: TPerms;\nbegin\n  Mode := [pRead, pWrite];\n  if pWrite in Mode then WriteLn(\'Writable\');\n  Exclude(Mode, pWrite);\nend.',
            caption: 'Pascal sets replace cryptic bitwise flag arithmetic with readable, type-checked set algebra.',
          },
          practice:
            'Model Unix file permissions and weekday schedules using enumerations and sets, writing functions that compute union, intersection, and missing permissions with in, +, *, and -.',
        },
        {
          id: 'control-flow-case-and-loops',
          title: 'Structured control flow: case ranges, for, while, and repeat',
          summary:
            'Pascal provides crisp, readable flow control: `case ... of` branches cleanly over discrete values, subranges (`\'0\'..\'9\'`), and lists without accidental C fall-through bugs (and in Free Pascal even supports `case` on strings!). Choose among `for i := Lo to Hi` (or `downto`, inclusive bounds), `for elem in arr`, `while cond do`, and post-tested `repeat ... until cond`. Note that operator precedence binds `and`/`or` tighter than `=` and `<`, so always parenthesize compound boolean conditions like `(a > 0) and (b < 10)`.',
          topics: ['case ... of with ranges and else branch', 'for .. to / downto and for .. in iteration', 'while .. do vs repeat .. until', 'boolean precedence trap ((a > 0) and (b < 10))', 'Break, Continue, and Exit early returns'],
          snippet: {
            lang: 'pascal',
            code: 'var\n  Ch: Char;\nbegin\n  Ch := \'7\';\n  case Ch of\n    \'0\'..\'9\': WriteLn(\'Digit\');\n    \'a\'..\'z\', \'A\'..\'Z\': WriteLn(\'Letter\');\n  else\n    WriteLn(\'Symbol\');\n  end;\nend.',
            caption: 'case statements support contiguous character and integer ranges with zero implicit fall-through.',
          },
          practice:
            'Write a character-class tokenizer classifying digits, identifiers, whitespace, and punctuation using case ranges and repeat ... until loops, verifying operator precedence on compound conditions.',
        },
        {
          id: 'procedures-functions-and-parameter-modes',
          title: 'Procedures, functions, Result, and const/var/out parameters',
          summary:
            'Pascal separates `procedure` (action without return value) from `function` (returns a value assigned to the implicit `Result` variable in `objfpc` mode or returned via `Exit(val)`). Parameter passing is explicit and expressive: default pass-by-value copies data, `const` guarantees read-only access and lets the compiler avoid copying large strings or records, `var` passes by mutable reference, and `out` signals an output-only slot whose incoming value is ignored.',
          topics: ['procedure vs function and implicit Result', 'value vs const vs var vs out parameter modes', 'const avoiding copies on AnsiString and records', 'nested local procedures (lexical scoping)', 'default parameter values and overload directive'],
          snippet: {
            lang: 'pascal',
            code: 'function SplitQuotRem(Dividend, Divisor: Int64; out Rem: Int64): Int64;\nbegin\n  Rem := Dividend mod Divisor;\n  Result := Dividend div Divisor;\nend;',
            caption: 'out parameters make output arguments self-documenting and let the compiler optimize initialization.',
          },
          practice:
            'Implement overloaded Clamp functions and a Swap procedure using var, const, and out parameters, plus a nested helper procedure inside a recursive quick-sort routine.',
        },
        {
          id: 'strings-sysutils-and-formatting',
          title: 'AnsiString copy-on-write, SysUtils, and safe parsing',
          summary:
            'Under `{$H+}`, Pascal `string` is a 1-indexed, reference-counted, copy-on-write `AnsiString` with O(1) `Length(s)`—far safer than NUL-terminated C buffers, though you must remember index `1` is the first character (not `0`!). Import `SysUtils` for `Format`, `Trim`, `IntToStr`, `TryStrToInt`, and `TryStrToFloat` (prefer `TryStrTo*` over `StrTo*` so malformed user input returns `False` instead of throwing an exception).',
          topics: ['1-based AnsiString indexing and Length/Copy/Pos', 'copy-on-write reference counting mechanics', 'SysUtils Format, Trim, LowerCase, SplitString', 'TryStrToInt / TryStrToFloat safe parsing', 'UTF-8 handling in Lazarus/FPC (LazUTF8)'],
          practice:
            'Write a CLI CSV-line parser using SysUtils.TryStrToInt and Format that validates numeric columns, handles whitespace, and prints aligned reports without throwing exceptions on bad lines.',
        },
      ],
      checkpoint:
        'Compile a Free Pascal CLI with -gl -Cr -Co that reads a fixture of operational codes, classifies them with enumerations, sets, and case ranges, and prints a formatted summary table with TryStrToInt validation.',
    },
    {
      level: 'core',
      title: 'Units, arrays, records, streams, and structured exceptions',
      goal: 'Organize modular Object Pascal units using static/dynamic arrays, records, TStream I/O, and exception-safe try/finally resource blocks.',
      lessons: [
        {
          id: 'units-interface-and-implementation',
          title: 'Units: interface, implementation, initialization, and uses cycles',
          summary:
            'Pascal pioneered fast separate compilation via `unit` files split into a public `interface` section (published types, constants, and routine headers) and a private `implementation` section (bodies and internal helpers), plus optional `initialization` and `finalization` lifecycle hooks. Keep `uses` lists in `interface` minimal and place implementation-only dependencies in the `implementation` `uses` clause—this prevents circular unit-dependency errors and keeps rebuilds instantaneous.',
          topics: ['unit structure (interface / implementation)', 'initialization and finalization sections', 'breaking circular uses dependencies', 'namespace qualification (UnitName.Symbol)', 'separate compilation speed (.ppu / .o files)'],
          snippet: {
            lang: 'pascal',
            code: 'unit UnitStats;\n{$mode objfpc}{$H+}\ninterface\nfunction Mean(const Data: array of Double): Double;\nimplementation\nfunction Mean(const Data: array of Double): Double;\nvar x, s: Double;\nbegin\n  if Length(Data) = 0 then Exit(0.0);\n  s := 0.0; for x in Data do s := s + x;\n  Result := s / Length(Data);\nend;\nend.',
            caption: 'Open array parameters (const Data: array of Double) accept both fixed and dynamic arrays seamlessly.',
          },
          practice:
            'Split a monolithic program into a main program plus two cooperating units (DataModel and StatsCalc), keeping internal helpers private in implementation and testing separate compilation.',
        },
        {
          id: 'static-dynamic-and-open-arrays',
          title: 'Static arrays, dynamic arrays, aliasing traps, and open arrays',
          summary:
            'Static arrays (`array[1..7] of Int32`) live inline on the stack with arbitrary index bounds; always loop from `Low(A)` to `High(A)` so changing bounds never breaks loops. Dynamic arrays (`array of Int32`) are always 0-based, heap-allocated, and reference-counted via `SetLength(A, n)`—beware a major gotcha: assigning `B := A` aliases the SAME underlying array (unlike `AnsiString`, dynamic arrays are NOT copy-on-write on element mutation!), so call `B := Copy(A)` when you need an independent clone.',
          topics: ['static arrays with custom bounds (Low/High)', '0-based dynamic arrays (SetLength, Length, Insert, Delete)', 'dynamic array aliasing trap vs Copy(A)', 'open array parameters (array of T)', 'slice and Concat on dynamic arrays'],
          snippet: {
            lang: 'pascal',
            code: 'var\n  A, B: array of Int32;\nbegin\n  A := [10, 20, 30];\n  B := Copy(A);   // independent clone; B := A would alias!\n  B[0] := 99;\n  WriteLn(A[0], \' vs \', B[0]); // 10 vs 99\nend.',
            caption: 'Always use Copy(A) before mutating a copied dynamic array to avoid surprising shared-buffer bugs.',
          },
          practice:
            'Demonstrate dynamic array aliasing vs Copy(A) in a short test program, then write an open-array binary search and histogram function accepting both static 1-based and dynamic 0-based arrays.',
        },
        {
          id: 'records-variants-and-advanced-records',
          title: 'Records, variant records, and Object Pascal advanced records',
          summary:
            'Pascal records are value-typed structs allocated inline with zero heap indirection, ideal for points, colors, and table rows; variant records (`case Kind: TKind of ...`) share storage like tagged unions when packing compact data. Enabling `{$modeswitch advancedrecords}` lets value records carry methods, constructors, properties, and operator overloads (`class operator +`), giving you C++/Rust-style zero-allocation value types without class heap overhead.',
          topics: ['stack-allocated record types', 'passing large records by const/var reference', 'variant records (case tag of)', '{$modeswitch advancedrecords} methods and operators', 'avoiding the with statement shadowing trap'],
          snippet: {
            lang: 'pascal',
            code: '{$modeswitch advancedrecords}\ntype\n  TVec2 = record\n    X, Y: Double;\n    class operator +(const A, B: TVec2): TVec2;\n  end;\nclass operator TVec2.+(const A, B: TVec2): TVec2;\nbegin\n  Result.X := A.X + B.X; Result.Y := A.Y + B.Y;\nend;',
            caption: 'Advanced records combine stack value semantics with clean methods and operator overloading.',
          },
          practice:
            'Build an immutable TVec2 or TRational advanced record with +, -, = operators and a ToString method, verifying stack allocation and zero heap leaks under -gh.',
        },
        {
          id: 'exceptions-and-try-finally-discipline',
          title: 'Structured exceptions and the try/finally ownership idiom',
          summary:
            'Object Pascal uses `SysUtils` structured exceptions (`raise Exception.Create(...)`, `try ... except on E: EInOutError do ...`), and because classes are manually freed rather than garbage-collected, `try ... finally` is the single most important reliability pattern in the language. Always allocate an object immediately BEFORE `try` and release it inside `finally` (`Obj.Free;`), never inside the `try` block—if `Create` itself fails, `finally` must not run on an uninitialized pointer.',
          topics: ['try ... finally deterministic cleanup pattern', 'try ... except on E: SpecificError do', 'custom Exception subclasses', 'why Create belongs outside try', 're-raising cleanly with bare raise'],
          snippet: {
            lang: 'pascal',
            code: 'var\n  Lines: TStringList;\nbegin\n  Lines := TStringList.Create;\n  try\n    Lines.LoadFromFile(\'stations.txt\');\n    WriteLn(\'Loaded \', Lines.Count, \' lines\');\n  finally\n    Lines.Free;\n  end;\nend.',
            caption: 'Allocating before try and calling Free inside finally guarantees zero leaks even when LoadFromFile raises.',
          },
          practice:
            'Write a unit that opens two files simultaneously using nested try ... finally blocks, deliberately raise an exception mid-copy, and confirm under -gh (heaptrc) that zero bytes are leaked.',
        },
        {
          id: 'streams-files-and-rtl-collections',
          title: 'TStream hierarchy, TStringList, and RTL file utilities',
          summary:
            'Skip legacy `AssignFile`/`Reset` for complex data and build on the Object Pascal `Classes` stream hierarchy (`TStream`, `TFileStream`, `TMemoryStream`, `TStringStream`, `TBufStream`), which decouples parsers and encoders from files, memory buffers, and network sockets. Combine `TStringList` for line-oriented text and key-value configs with `SysUtils` path helpers (`IncludeTrailingPathDelimiter`, `FileExists`, `FindFirst`/`FindNext`).',
          topics: ['TStream polymorphic I/O (ReadBuffer, WriteBuffer)', 'TFileStream, TMemoryStream, and TStringStream', 'TStringList sorting, duplicates, and key-value pairs', 'binary record serialization onto streams', 'SysUtils directory traversal (FindFirst/FindNext/FindClose)'],
          practice:
            'Write a stream-agnostic binary key-value writer/reader operating on any TStream, test it in memory via TMemoryStream, and persist it to disk via TFileStream.',
        },
        {
          id: 'generics-and-standard-collections',
          title: 'Generics and Generics.Collections (TList, TDictionary)',
          summary:
            'Free Pascal 3.2+ ships the modern `Generics.Collections` unit (`TList<T>`, `TObjectList<T>`, `TDictionary<K,V>`, `TQueue<T>`, `TStack<T>`) giving full compile-time type safety without unsafe `Pointer` casts from older `TList` code. In `{$mode objfpc}` use `generic` / `specialize` syntax (or `{$mode delphi}` for angle-bracket `<T>` syntax), and set `OwnsObjects := True` on `TObjectList` when the container should free its child instances automatically on destruction.',
          topics: ['generic / specialize syntax in objfpc mode', 'Generics.Collections (TList, TObjectList, TDictionary)', 'TObjectList OwnsObjects automatic child cleanup', 'generic sorting with custom IComparer', 'objfpc vs delphi generic syntax compatibility'],
          snippet: {
            lang: 'pascal',
            code: 'uses Generics.Collections;\ntype\n  TWordCounts = specialize TDictionary<string, Int64>;\nvar\n  Counts: TWordCounts;\nbegin\n  Counts := TWordCounts.Create;\n  try\n    Counts.AddOrSetValue(\'pascal\', 1);\n  finally\n    Counts.Free;\n  end;\nend.',
            caption: 'Generics.Collections brings type-safe hash maps and lists with zero boxing to Free Pascal.',
          },
          practice:
            'Implement a word-frequency index using specialize TDictionary<string, Int64> and a sorted top-N list via specialize TList<...>, verifying zero memory leaks with -gh.',
        },
      ],
      checkpoint:
        'Build a multi-unit Free Pascal CLI using advanced records, open arrays, TFileStream/TMemoryStream, Generics.Collections TDictionary, and nested try/finally blocks with zero reported leaks under fpc -gh.',
    },
    {
      level: 'advanced',
      title: 'Object Pascal OOP, interfaces, events, and Lazarus native GUIs',
      goal: 'Design clean Object Pascal class hierarchies, reference-counted interfaces, event-driven Lazarus LCL desktop apps, and thread-safe background workers.',
      lessons: [
        {
          id: 'classes-constructors-and-polymorphism',
          title: 'Classes, properties, virtual/override dispatch, and FreeAndNil',
          summary:
            'Every Object Pascal class inherits from `TObject`, is allocated on the heap as a reference, and encapsulates fields behind `property` declarations (`property Count: Integer read FCount write SetCount;`) so callers use field syntax while validation runs transparently. Mark polymorphic methods `virtual` in the base class and `override` in subclasses (forgetting `override` silently creates a static redeclared method—always watch compiler warnings!). Use `FreeAndNil(Obj)` whenever a field reference outlives a local scope so double-frees become safe no-ops.',
          topics: ['TObject lifecycle (Create, Destroy, Free, FreeAndNil)', 'properties with getters, setters, and indexed properties', 'virtual, override, abstract, and inherited calls', 'visibility (strict private, private, protected, public, published)', 'class references (class of TBase) factory pattern'],
          snippet: {
            lang: 'pascal',
            code: 'type\n  TExporter = class\n  public\n    procedure ExportTo(S: TStream); virtual; abstract;\n  end;\n  TCsvExporter = class(TExporter)\n  public\n    procedure ExportTo(S: TStream); override;\n  end;',
            caption: 'Always pair virtual with override (and override Destroy calling inherited Destroy at the end).',
          },
          practice:
            'Build a class hierarchy of TExporter (TCsvExporter, TJsonExporter) plus a class-reference registry (class of TExporter) that instantiates the right exporter by name and frees everything cleanly.',
        },
        {
          id: 'interfaces-com-refcounting-and-corba',
          title: 'Interfaces: COM reference counting vs CORBA interfaces',
          summary:
            'Object Pascal interfaces come in two distinct flavors: default COM interfaces (`IInterface` / `TInterfacedObject`) which are automatically reference-counted—freeing the object deterministically when the last interface variable leaves scope—and CORBA interfaces (`{$interfaces corba}`) which act as lightweight zero-overhead contracts without refcounting. Never mix raw object references (`Obj.Free`) with live COM interface references to the same instance, or double-free corruption will crash your program!',
          topics: ['interface declarations and GUIDs', 'TInterfacedObject automatic ARC-like lifetime', 'mixing class vs interface references hazard', '{$interfaces corba} non-refcounted interfaces', 'Supports() and as/is runtime queries'],
          snippet: {
            lang: 'pascal',
            code: 'type\n  ILogger = interface\n    procedure Log(const Msg: string);\n  end;\n  TConsoleLogger = class(TInterfacedObject, ILogger)\n    procedure Log(const Msg: string);\n  end;\n// Held as ILogger: automatically freed when scope exits!',
            caption: 'TInterfacedObject + ILogger gives automatic deterministic cleanup without manual try/finally.',
          },
          practice:
            'Define an IStorage interface with TMemoryStorage and TFileStorage implementations inheriting from TInterfacedObject, inject it into a service class, and confirm under -gh that reference counting frees all instances automatically.',
        },
        {
          id: 'method-pointers-events-and-callbacks',
          title: 'Procedural types, method pointers (of object), and event wiring',
          summary:
            'Delphi and Lazarus popularized the event-driven component model using `procedure(...) of object`—a two-pointer closure pairing a method address with its receiver `Self`. Publishing `property OnProgress: TProgressEvent read FOnProgress write FOnProgress;` decouples domain engines from console printers and GUI forms cleanly, and Free Pascal 3.3+/Delphi also supports anonymous functions (`reference to procedure`) for concise inline callbacks.',
          topics: ['standalone procedural types vs method pointers (of object)', 'TNotifyEvent and custom event signatures', 'Assigned(FOnEvent) nil-safe invocation', 'decoupling core engines from UI forms via events', 'anonymous methods / closures in modern Object Pascal'],
          snippet: {
            lang: 'pascal',
            code: 'type\n  TProgressEvent = procedure(Pct: Integer; var Cancel: Boolean) of object;\n\nprocedure TImporter.Report(Pct: Integer; var Cancel: Boolean);\nbegin\n  if Assigned(FOnProgress) then\n    FOnProgress(Pct, Cancel);\nend;',
            caption: 'Checking Assigned(FOnProgress) before calling lets domain units run headlessly in CLI or unit tests.',
          },
          practice:
            'Add OnProgress and OnError events to a file-scanning class, attach a console observer in a CLI program, and verify clean cancellation via the var Cancel parameter.',
        },
        {
          id: 'lazarus-lcl-native-gui-architecture',
          title: 'Lazarus & LCL: cross-platform native desktop applications',
          summary:
            'Lazarus and the Lazarus Component Library (LCL) compile one Object Pascal codebase to true native widgets on Linux (GTK2/GTK3/Qt5/Qt6), Windows (Win32), and macOS (Cocoa) with tiny standalone binaries and instant startup—no 150 MB Electron runtime required. Keep `.lfm` form event handlers paper-thin (Model-View-Presenter): place all business logic, parsing, and persistence in headless units with zero `Forms` dependency so everything stays fast to test under `FPCUnit`.',
          topics: ['Lazarus IDE, .lpr / .lpi / .lfm files, and lazbuild CLI', 'LCL native widgetsets (GTK, Qt, Win32, Cocoa)', 'TComponent ownership tree (Owner frees children)', 'Model-View-Presenter separation from form events', 'OwnerData virtual TListView / TStringGrid for huge tables'],
          practice:
            'Structure a Lazarus project (buildable headlessly with lazbuild) with a strictly separated headless model unit and a thin form presenting filtered log rows via an event callback.',
        },
        {
          id: 'threads-synchronization-and-ui-marshaling',
          title: 'Multithreading with TThread, critical sections, and UI marshaling',
          summary:
            'Long file scans or network fetches must never freeze an LCL GUI thread. Subclass `TThread` (overriding `Execute` and polling `Terminated` for cooperative cancellation), protect shared data with `TCriticalSection` (`SyncObjs`) inside `try ... finally Leave; end;`, and marshal UI updates safely back to the main thread via `TThread.Queue` (non-blocking) or `TThread.Synchronize` (blocking)—remembering to call `cthreads` as the very first unit in `.lpr` on Linux/Unix!',
          topics: ['uses cthreads mandatory first unit on Unix/Linux', 'TThread.Execute and cooperative Terminated checks', 'TCriticalSection and TEvent synchronization', 'TThread.Queue vs TThread.Synchronize UI marshaling', 'avoiding deadlocks on WaitFor during form close'],
          practice:
            'Implement a cancellable background directory hashing TThread that reports progress safely via TThread.Queue, and verify clean shutdown when cancelled mid-scan.',
        },
        {
          id: 'json-xml-and-fcl-standard-libraries',
          title: 'Free Component Library (FCL): fpjson, fcl-xml, fcl-net, and SQLDB',
          summary:
            'Free Pascal ships an impressive batteries-included Free Component Library (FCL) out of the box: `fpjson` and `jsonparser` for JSON, `DOM`/`XMLRead`/`XMLWrite` for XML, `fphttpclient` for HTTPS clients, `fphttpserver` for embedded web services, and `SQLDB` (`TSQLite3Connection`, `TPQConnection`) for parameterized relational queries. Always free the root `TJSONData` parsed by `GetJSON` in a `try ... finally` block.',
          topics: ['fpjson / jsonparser (GetJSON, TJSONObject)', 'DOM / XMLRead / XMLWrite', 'fphttpclient and fphttpserver', 'SQLDB parameterized queries (SQLite, PostgreSQL)', 'freeing parsed JSON/XML trees cleanly'],
          practice:
            'Parse a JSON configuration file with fpjson, validate required fields, and write filtered records into a SQLite database via SQLDB using parameterized queries.',
        },
      ],
      checkpoint:
        'Build a multi-unit Object Pascal application combining polymorphic classes, COM-interface dependency injection, an event-emitting background TThread, fpjson config loading, and zero leaks under heaptrc.',
    },
    {
      level: 'expert',
      title: 'Memory diagnostics, binary layouts, C FFI, FPC internals, and shipping',
      goal: 'Audit leaks with heaptrc, decode portable binary formats, interface with C libraries, tune FPC native builds and cross-compilation, and automate FPCUnit/lazbuild CI.',
      lessons: [
        {
          id: 'heaptrc-checks-and-memory-auditing',
          title: 'Memory and safety auditing: heaptrc (-gh), -gl, and runtime checks',
          summary:
            'Free Pascal includes built-in memory leak detection: compiling with `-gh -gl` links `heaptrc` and DWARF/line-number tables so every unfreed block prints its exact size and allocation call stack when the binary exits—zero external setup required. Pair debug builds with `-Cr` (range), `-Co` (overflow), `-Ct` (stack), `-Ci` (I/O), and `-Sa` (assertions) to catch bugs immediately, and test against Valgrind or AddressSanitizer when calling external C libraries.',
          topics: ['fpc -gh (heaptrc) exact leak call-stack reports', '-gl line info and BackTraceStrFunc', 'runtime safety switches (-Cr -Co -Ct -Ci -Sa)', 'distinguishing managed types (string/dynarray) vs manual classes', 'catching use-after-free with heaptrc KeepReleased'],
          practice:
            'Intentionally leak one TStringList and overflow a subrange in a test binary, compile with fpc -g -gl -gh -Cr -Co, inspect the exact file/line leak report from heaptrc, and fix every defect.',
        },
        {
          id: 'packed-records-endianness-and-binary-codecs',
          title: 'Packed records, alignment, endianness, and portable binary I/O',
          summary:
            'Adding `packed` to a record removes alignment padding so field sizes match wire or file headers, and `bitpacked record` packs sub-byte bitfields tightly—but `packed` does NOT guarantee byte order across little-endian x86/ARM and big-endian CPUs, nor is unaligned pointer access safe on strict-alignment targets! Always convert multi-byte integers explicitly with FPC\'s `LEtoN`/`NtoLE` and `BEtoN`/`NtoBE` intrinsics and check `SizeOf(THeader)` with compile-time assertions.',
          topics: ['packed record vs bitpacked record layout', 'LEtoN / NtoLE / BEtoN / NtoBE byte-order intrinsics', 'unaligned access hazards on strict ARM targets', 'SizeOf layout verification and TStream binary decoders', 'versioned binary file formats with forward compatibility'],
          snippet: {
            lang: 'pascal',
            code: 'type\n  TChunkHdr = packed record\n    Magic: array[0..3] of AnsiChar;\n    LengthLE: UInt32;\n  end;\n// Always normalize endianness after reading:\nChunkLen := LEtoN(Hdr.LengthLE);',
            caption: 'Combining packed records with LEtoN/BEtoN makes binary decoders portable across CPU architectures.',
          },
          practice:
            'Write a portable BMP or PNG chunk header decoder using packed records and BEtoN/LEtoN, verifying exact byte offsets and rejecting corrupt magic bytes or truncated streams.',
        },
        {
          id: 'c-ffi-calling-conventions-and-shared-libs',
          title: 'C interoperability: ctypes, external, cdecl/stdcall, and libraries',
          summary:
            'Free Pascal calls C libraries and OS APIs directly with zero glue via `uses ctypes;` (`cint`, `cdouble`, `csize_t`, `PChar`), `external \'libname\' name \'sym\';`, and explicit calling conventions (`cdecl` on Unix/C, `stdcall` on Win32). You can also compile Pascal `library` projects exporting C-callable `.so`/`.dll`/`.dylib` shared libraries for Python, C, or Rust consumers—remembering never to pass Pascal managed `AnsiString` across a raw C ABI (use `PChar` + explicit length instead) and to catch all Pascal exceptions before crossing back into C.',
          topics: ['ctypes portable C scalar bindings', 'external declarations and cdecl / stdcall conventions', 'marshaling AnsiString <-> PChar safely', 'exporting C-compatible shared libraries (library / exports)', 'h2pas automated C header translation'],
          snippet: {
            lang: 'pascal',
            code: 'uses ctypes;\n\nfunction c_hypot(x, y: cdouble): cdouble; cdecl; external \'m\' name \'hypot\';\n\nbegin\n  WriteLn(c_hypot(3.0, 4.0):0:2);\nend.',
            caption: 'Direct external cdecl bindings call native C and system libraries with zero marshaling overhead.',
          },
          practice:
            'Bind two functions from libm or zlib via ctypes and external cdecl, and build a tiny Pascal shared library (.so) exporting a C-callable function tested from a 10-line C host.',
        },
        {
          id: 'fpc-compiler-internals-and-optimization',
          title: 'FPC compiler internals, optimization flags, and native profiling',
          summary:
            'Free Pascal\'s single-pass design compiles hundreds of thousands of lines per second directly to native x86_64, AArch64, ARM, RISC-V, and even WebAssembly/JVM targets without needing LLVM (though an LLVM backend also exists). Tune release builds with `-O3` (or `-O4` with whole-program optimizations), `-CX -XX` smartlinking to strip unused RTL code into tiny sub-megabyte executables, `-al` to inspect generated assembly alongside Pascal source lines, and Linux `perf` / `valgrind --tool=callgrind` to profile hot loops.',
          topics: ['FPC single-pass native codegen and RTL architecture', 'optimization levels (-O1..-O4, -Cp, -Cf)', 'smartlinking (-CX -XX) and stripping (-Xs) binary size', 'inspecting annotated assembly with fpc -al', 'profiling native binaries with perf and callgrind'],
          practice:
            'Compile a tight numerical or parsing kernel with fpc -O1 vs -O3 -al, inspect the generated .s assembly file for inlining and register allocation, and measure binary size before and after -CX -XX -Xs.',
        },
        {
          id: 'cross-compilation-and-modern-ecosystem',
          title: 'Cross-compilation, fpcupdeluxe, and modern Pascal ecosystems',
          summary:
            'Free Pascal makes cross-compiling from Linux to Windows (`-Twin64`), macOS, ARM Linux, or bare-metal embedded targets (`-Tembedded`) remarkably straightforward once target binutils and RTL units are built (automated effortlessly by `fpcupdeluxe`). Understand Pascal\'s real modern footprint: Lazarus cross-platform desktop utilities, Delphi enterprise/industrial/medical Windows applications, Castle Game Engine 3D apps, Ultibo bare-metal Raspberry Pi OS kernels, and high-speed standalone system tools.',
          topics: ['fpc -T<os> -P<cpu> cross-compilation workflow', 'fpcupdeluxe toolchain and cross-compiler manager', 'Delphi compatibility mode ({$mode delphi}) for legacy migration', 'modern ecosystem: Lazarus, Delphi, Castle Game Engine, Ultibo', 'packaging native Linux/Windows/macOS release bundles'],
          practice:
            'Set up explicit debug and release build modes in a .lpi or fpc.cfg script (debug: -g -gl -gh -Cr -Co; release: -O3 -CX -XX -Xs) and compare binary size, runtime speed, and safety behavior.',
        },
        {
          id: 'fpcunit-testing-and-ci-automation',
          title: 'Automated testing with FPCUnit, lazbuild, and CI pipelines',
          summary:
            'Ship reliable Pascal code by automating console test runners with `FPCUnit` (`TTestCase`, `CheckEquals`, `CheckException`, XML/plain output) and headless project compilation via `lazbuild --build-mode=Release`. Run your entire `FPCUnit` test suite compiled with `-gh -Cr -Co` inside CI so any memory leak (`heaptrc` exits non-zero when `HaltOnNotReleased := True`!) or range violation fails the build automatically.',
          topics: ['FPCUnit TTestCase, SetUp/TearDown, and Check* assertions', 'console test runners (fpcunitconsolerunner)', 'enforcing zero leaks in CI via heaptrc HaltOnNotReleased', 'headless Lazarus compilation with lazbuild', 'reproducible build modes and golden-file regression tests'],
          practice:
            'Add a console FPCUnit test suite for a core parser or binary codec unit, enable HaltOnNotReleased := True under -gh, and verify CI catches both logic regressions and simulated memory leaks.',
        },
      ],
      checkpoint:
        'Deliver an FPCUnit-tested, heaptrc-verified Free Pascal native utility (with optional Lazarus LCL frontend) featuring portable packed binary decoding, C FFI or SQLDB persistence, -al assembly inspection, and reproducible release builds.',
    },
  ],
  projects: [
    {
      id: 'bitset-permission-calendar',
      title: 'Bitset scheduler and Unix permission algebra CLI',
      level: 'foundation',
      pitch:
        'Use Pascal\'s native enumerations and set-of bitmasks to model weekly availability schedules and POSIX permission masks without a single manual bit shift. Compute overlapping windows, missing permissions, and formatted summaries with range checking enabled.',
      skills: ['enumerations and set of', 'case ranges', 'fpc -Cr range checking'],
      milestones: [
        'Define TWeekday, TSlot, and TPerm enumerations and set types',
        'Implement union, intersection, and conflict queries using +, *, -, and in',
        'Parse textual permission and schedule specs safely with TryStrToInt and case ranges',
      ],
    },
    {
      id: 'fixed-point-invoice-formatter',
      title: 'Exact-Currency invoice calculator and table formatter',
      level: 'foundation',
      pitch:
        'Compute line-item discounts, tiered VAT rates, and totals using Pascal\'s fixed-point Currency type and div/mod arithmetic so penny rounding never drifts. Emit cleanly aligned invoices with SysUtils.Format and explicit out parameters.',
      skills: ['Currency fixed-point math', 'SysUtils.Format and TryStrToFloat', 'out and const parameter modes'],
      milestones: [
        'Parse line items from stdin/file rejecting malformed amounts without crashing',
        'Apply tiered discounts via case statements and exact Currency arithmetic',
        'Verify penny-exact totals against hand-worked rounding fixtures',
      ],
    },
    {
      id: 'unit-concordance-indexer',
      title: 'Modular text concordance and keyword indexer',
      level: 'core',
      pitch:
        'Build a multi-unit Free Pascal CLI using Generics.Collections TDictionary<string, Int64> and open-array sorting to index word frequencies and line numbers across directories of Markdown/text files. Confirm zero leaked bytes via heaptrc (-gh).',
      skills: ['unit interface/implementation', 'Generics.Collections TDictionary', 'heaptrc (-gh) verification'],
      milestones: [
        'Separate tokenizer, index engine, and CLI reporter into cleanly decoupled units',
        'Traverse directories via FindFirst/FindNext/FindClose inside try/finally guards',
        'Pass full heaptrc leak verification and edge-case tests on empty and UTF-8 files',
      ],
    },
    {
      id: 'advanced-record-geometry-kit',
      title: 'Zero-allocation 2D geometry & SVG plotter library',
      level: 'core',
      pitch:
        'Implement stack-allocated TVec2, TMatrix2D, and TRect2D types using {$modeswitch advancedrecords} with overloaded +, -, * operators and convex-hull / intersection routines. Export plotted scenes to SVG via TStringStream/TFileStream.',
      skills: ['advancedrecords and operators', 'dynamic arrays and Copy', 'TStream serialization'],
      milestones: [
        'Implement operator-overloaded vector/matrix math with zero class allocations',
        'Write a monotone-chain convex hull algorithm over dynamic arrays without aliasing bugs',
        'Emit valid SVG drawings to any TStream and validate with FPCUnit tests',
      ],
    },
    {
      id: 'binary-bmp-png-inspector',
      title: 'Portable binary BMP/PNG chunk and pixel inspector',
      level: 'core',
      pitch:
        'Parse real BMP or PNG binary headers and scanlines using packed records, explicit LEtoN/BEtoN endianness conversions, and TFileStream. Detect corrupted headers, padded row strides, and truncated files cleanly with custom Exception subclasses.',
      skills: ['packed records and LEtoN/BEtoN', 'TFileStream binary I/O', 'custom Exception classes'],
      milestones: [
        'Decode file and DIB/IHDR headers while asserting exact SizeOf record layouts',
        'Handle 4-byte padded BMP scanlines and compute color histograms',
        'Verify malformed and truncated fixtures raise descriptive typed exceptions with zero leaks',
      ],
    },
    {
      id: 'pluggable-etl-interface-pipeline',
      title: 'Interface-driven JSON/CSV-to-SQLite ETL pipeline',
      level: 'advanced',
      pitch:
        'Design a modular data ingestion pipeline powered by TInterfacedObject COM interfaces (ISource, ITransform, ISink), parsing JSON via fpjson and writing normalized rows into SQLite via SQLDB parameterized queries. Prove automatic reference-counted cleanup under heaptrc.',
      skills: ['TInterfacedObject COM interfaces', 'fpjson and SQLDB', 'polymorphic pipeline composition'],
      milestones: [
        'Define clean ISource/ITransform/ISink interfaces with zero manual Free calls on interfaced objects',
        'Implement JSON and CSV sources plus a transactional parameterized SQLite sink',
        'Test pipeline error rollback and verify 0 unfreed blocks under fpc -gh',
      ],
    },
    {
      id: 'threaded-duplicate-file-finder',
      title: 'Multithreaded content-hash deduplicator with progress events',
      level: 'advanced',
      pitch:
        'Scan large directory trees on a background TThread, group candidate duplicates by size, hash colliding files in streaming buffers, and report live progress via method-pointer events (`of object`) with cooperative cancellation. Support both headless CLI and Lazarus GUI frontends.',
      skills: ['TThread and cthreads', 'method-pointer events (of object)', 'TCriticalSection synchronization'],
      milestones: [
        'Keep the entire scanning and hashing engine UI-agnostic using OnProgress/OnMatch events',
        'Implement thread-safe cooperative cancellation and clean WaitFor teardown',
        'Verify deterministic duplicate reports and zero leaks on interrupted runs',
      ],
    },
    {
      id: 'lazarus-virtual-log-explorer',
      title: 'Lazarus native cross-platform log explorer with virtual grid',
      level: 'advanced',
      pitch:
        'Build a snappy, sub-5 MB native desktop log viewer in Lazarus (LCL) that indexes 500,000+ log lines into byte offsets on a background TThread and renders them smoothly via OwnerData virtual TListView without loading full text into GUI widgets.',
      skills: ['Lazarus LCL and lazbuild', 'OwnerData virtual list rendering', 'TThread.Queue UI marshaling'],
      milestones: [
        'Separate the line-offset indexer and filter engine into an FPCUnit-tested headless unit',
        'Render filtered rows lazily via OnData virtual callbacks with sub-50ms filter updates',
        'Build headlessly via lazbuild and verify zero leaks under -gh on form close',
      ],
    },
    {
      id: 'versioned-save-migration-toolkit',
      title: 'Versioned binary archive migration toolkit with C-ABI shared library',
      level: 'expert',
      pitch:
        'Create a portable versioned binary format (v1 -> v2 -> v3) with packed chunk headers, CRC-32 verification, unknown-chunk preservation, and both a native CLI and a C-callable shared library (`library` / `exports` / `cdecl`). Verify byte-exact round-trips, FPCUnit suites, and zero leaks under heaptrc and Valgrind.',
      skills: ['packed binary codecs and endianness', 'C shared library export (cdecl)', 'FPCUnit and heaptrc CI gate'],
      milestones: [
        'Specify versioned TLV chunk codecs preserving unknown forward-compatible sections',
        'Export a panic/exception-safe C ABI (.so/.dll) and verify from a C host under Valgrind',
        'Automate FPCUnit regression tests with HaltOnNotReleased := True',
      ],
    },
    {
      id: 'sprite-atlas-packer-bench',
      title: 'Cross-platform native sprite-atlas packer with -al optimization audit',
      level: 'expert',
      pitch:
        'Implement a MaxRects bin-packing engine in Object Pascal with both a batch CLI and a Lazarus preview canvas that exports packed texture atlases and JSON metadata. Audit the inner packing loop with fpc -al assembly output, compare -O1 vs -O3 -CX -XX builds, and publish benchmarks.',
      skills: ['MaxRects algorithm and advanced records', 'fpc -al assembly & smartlinking', 'Lazarus canvas and FPCUnit'],
      milestones: [
        'Implement MaxRects packing in a headless unit verified by FPCUnit geometry overlap tests',
        'Connect an interactive Lazarus preview canvas with live padding/heuristic toggles',
        'Document -O1 vs -O3 throughput, -al inner-loop assembly, and stripped binary size',
      ],
      stretch: 'Cross-compile native release binaries for both Linux x86_64 and Windows win64 from one codebase.',
    },
  ],
  books: [
    {
      title: 'Object Pascal Handbook',
      author: 'Marco Cantù',
      kind: 'book',
      note: 'Comprehensive modern guide to Object Pascal classes, generics, interfaces, RTTI, anonymous methods, and memory management.',
    },
    {
      title: 'Modern Object Pascal Introduction for Programmers',
      author: 'Michalis Kamburelis',
      kind: 'book',
      free: true,
      note: 'Concise, up-to-date guide specifically written for Free Pascal and Castle Game Engine developers.',
    },
    {
      title: 'Algorithms + Data Structures = Programs',
      author: 'Niklaus Wirth',
      kind: 'book',
      note: 'Computer science classic by Pascal\'s creator showing how clean types and structured control flow clarify algorithms.',
    },
  ],
  resources: [
    {
      title: 'Free Pascal Official Documentation & Manuals',
      kind: 'docs',
      url: 'https://www.freepascal.org/docs.html',
      free: true,
      note: 'Complete Reference Guide, Programmer\'s Guide, RTL/FCL reference, and compiler flag manuals.',
    },
    {
      title: 'Lazarus & Free Pascal Wiki',
      kind: 'docs',
      url: 'https://wiki.freepascal.org/',
      free: true,
      note: 'Community hub covering LCL cross-platform GUIs, Generics.Collections, multithreading, and cross-compilation.',
    },
    {
      title: 'Modern Object Pascal Introduction (Online)',
      kind: 'book',
      url: 'https://castle-engine.io/modern_pascal',
      free: true,
      note: 'Free online book introducing modern {$mode objfpc}{$H+} Free Pascal cleanly.',
    },
    {
      title: 'Lazarus IDE Homepage',
      kind: 'tool',
      url: 'https://www.lazarus-ide.org/',
      free: true,
      note: 'Official home for the open-source cross-platform RAD IDE and LCL widget library.',
    },
  ],
}
