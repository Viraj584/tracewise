import type { Language } from '../schema'

export const language: Language = {
  id: 'visual-basic',
  name: 'Visual Basic',
  family: 'dotnet',
  year: 1991,
  creators: 'Alan Cooper and Microsoft (re-architected for .NET as VB.NET in 2002)',
  paradigms: ['object-oriented', 'event-driven', 'imperative', 'declarative (LINQ/XML)'],
  typing: 'static, strong (with Option Strict On); optional late binding',
  usedFor: [
    'enterprise Windows Forms and WPF line-of-business desktop systems',
    'maintaining and modernizing .NET Framework estates onto .NET 8+',
    'mixed-language C#/VB.NET solutions sharing the full .NET BCL',
    'COM/Office automation wrappers and rapid internal financial tooling',
  ],
  tagline: 'Build and modernize readable, strongly typed .NET applications with LINQ, native XML literals, events, and seamless C# interop.',
  hello: {
    lang: 'vb',
    code: 'Option Strict On\n\nModule Program\n    Sub Main()\n        Console.WriteLine("Hello from Visual Basic .NET")\n    End Sub\nEnd Module',
  },
  visual: 'event-loop',
  related: ['c-sharp', 'f-sharp', 'pascal', 'powershell', 'sql'],
  stages: [
    {
      level: 'foundation',
      title: 'SDK-style .NET CLI, Option Strict, types, and control flow',
      goal: 'Create and compile modern VB.NET projects with dotnet CLI using Option Strict On, Decimal arithmetic, safe parsing, and short-circuiting control flow.',
      lessons: [
        {
          id: 'dotnet-cli-and-option-strict',
          title: 'Modern .NET CLI, .vbproj, and mandatory Option Strict On',
          summary:
            'Modern Visual Basic (VB.NET) runs on the cross-platform .NET 8+ runtime using the exact same Roslyn compiler infrastructure and Base Class Library as C# (`dotnet new console -lang VB`). Always set `<OptionStrict>On</OptionStrict>`, `<OptionExplicit>On</OptionExplicit>`, and `<OptionInfer>On</OptionInfer>` in your `.vbproj`! Leaving `Option Strict Off` allows silent narrowing conversions (`"abc" + 1`) and slow reflection-based late binding that turn trivial type typos into production runtime crashes.',
          topics: ['dotnet new console -lang VB / dotnet run / dotnet test', 'SDK-style .vbproj (<OptionStrict>On</OptionStrict>)', 'Option Explicit, Option Strict, Option Infer', 'Module vs Class entry points (Sub Main)', 'VB.NET vs legacy VB6/VBA distinctions'],
          snippet: {
            lang: 'vb',
            code: 'Option Strict On\nOption Explicit On\n\nModule Program\n    Sub Main(args As String())\n        Dim target = If(args.Length > 0, args(0), "world")\n        Console.WriteLine($"Ready for {target}")\n    End Sub\nEnd Module',
            caption: 'SDK-style VB.NET shares the exact same .NET CLI and BCL as modern C#.',
          },
          practice:
            'Run dotnet new console -lang VB -n strict_demo, enable <OptionStrict>On</OptionStrict> in the .vbproj, try assigning a Double to an Integer to observe compiler rejection, and fix it with explicit conversion.',
        },
        {
          id: 'scalars-decimal-nothing-and-nullable',
          title: 'Numeric types, Decimal precision, and the Nothing trap',
          summary:
            'VB.NET maps directly to CLR types: `Integer` (32-bit), `Long` (64-bit), `Double`, `Decimal` (`12.50D`, 128-bit base-10—essential for currency), and `Date`. Beware two classic VB pitfalls: first, `/` always performs floating-point division while `\\` performs integer division; second, `Nothing` means `null` for reference types (`String`) AND default zero (`0`, `False`) for value types (`Integer`), so use `Nullable(Of Integer)` (`Integer?`) and `HasValue` whenever a scalar may legitimately be absent.',
          topics: ['Integer, Long, Double, Decimal (D suffix), Date', 'floating division (/) vs integer division (\\) and Mod', 'Nothing semantics for value vs reference types', 'Nullable(Of T) / T? and null-conditional (?.)', 'string interpolation ($"{amount:C2}") and InvariantCulture'],
          snippet: {
            lang: 'vb',
            code: 'Dim price As Decimal = 19.95D\nDim qty As Integer = 3\nDim discount As Decimal? = Nothing\nDim total As Decimal = price * qty - discount.GetValueOrDefault(0D)\nConsole.WriteLine($"Total: {total:F2}")',
            caption: 'Use Decimal with the D suffix for money and Decimal? when an optional amount can be absent.',
          },
          practice:
            'Write a receipt calculator comparing Double vs Decimal across 10,000 additions of 0.01, and handle optional discount rates using Decimal? and GetValueOrDefault.',
        },
        {
          id: 'short-circuit-andalso-and-select-case',
          title: 'AndAlso/OrElse short-circuiting and expressive Select Case',
          summary:
            'One of the biggest bugs written by newcomers to VB.NET is using `And` or `Or` in `If` statements: in Visual Basic, `And` and `Or` evaluate BOTH sides eagerly (and also act as bitwise operators!), so `If s IsNot Nothing And s.Length > 0` throws a `NullReferenceException`! Always use `AndAlso` and `OrElse` for logical short-circuiting. Take full advantage of VB\'s expressive `Select Case`, which supports comma lists, inclusive ranges (`Case 1 To 5`), and relational predicates (`Case Is >= 100`).',
          topics: ['AndAlso / OrElse short-circuiting vs eager And / Or', 'Is / IsNot reference equality vs = value equality', 'Select Case with ranges (To) and relational Is clauses', 'ternary If(cond, trueVal, falseVal) vs null-coalescing If(a, b)', 'avoiding legacy IIf() eager-evaluation trap'],
          snippet: {
            lang: 'vb',
            code: 'Function ClassifyScore(code As String, score As Integer) As String\n    If code IsNot Nothing AndAlso code.Length > 0 Then\n        Select Case score\n            Case 90 To 100 : Return "A"\n            Case 80 To 89  : Return "B"\n            Case Is < 0    : Return "Invalid"\n            Case Else      : Return "C"\n        End Select\n    End If\n    Return "Missing"\nEnd Function',
            caption: 'AndAlso protects code.Length from null dereference, and Select Case handles ranges cleanly.',
          },
          practice:
            'Write a shipping-tier classifier using AndAlso/OrElse and Select Case with To and Is clauses, verifying that null strings never throw NullReferenceException.',
        },
        {
          id: 'tryparse-sub-function-and-byref',
          title: 'Sub vs Function, ByVal/ByRef, and safe TryParse boundaries',
          summary:
            'Visual Basic distinguishes `Sub` (void routine) from `Function` (returns a typed value) and passes arguments `ByVal` by default. Methods like `Integer.TryParse` and `Decimal.TryParse` return a `Boolean` success flag and populate their output through a `ByRef` parameter, avoiding expensive exception-driven parsing on dirty inputs. Always pass `NumberStyles` and `CultureInfo.InvariantCulture` when parsing file or network numbers so decimal commas vs dots never break across regional Windows locales.',
          topics: ['Sub vs Function and explicit As ReturnType', 'ByVal default vs ByRef parameter passing', 'Optional parameters and named arguments (param:=val)', 'Decimal.TryParse with CultureInfo.InvariantCulture', 'value tuples (Function Split() As (Quot As Integer, Rem As Integer))'],
          snippet: {
            lang: 'vb',
            code: 'Imports System.Globalization\n\nFunction ParseAmount(raw As String, ByRef amount As Decimal) As Boolean\n    Return Decimal.TryParse(raw.Trim(), NumberStyles.Number,\n                            CultureInfo.InvariantCulture, amount)\nEnd Function',
            caption: 'InvariantCulture guarantees "12.50" parses identically on US, German, and French Windows machines.',
          },
          practice:
            'Build an interactive CLI ledger parser that accepts lines of "CODE,AMOUNT", validates both via TryParse with InvariantCulture, and returns a named ValueTuple summary.',
        },
        {
          id: 'arrays-upper-bound-and-generic-lists',
          title: 'Arrays (upper-bound quirk!), List(Of T), and Dictionary(Of K, V)',
          summary:
            'Watch Visual Basic\'s notorious array declaration quirk: `Dim items(4) As Integer` allocates FIVE elements indexed `0` through `4` (the number specifies the upper bound, NOT the length!), whereas `New Integer(4) {}` has `Length = 5`. In daily .NET work, prefer generic `System.Collections.Generic` collections—`List(Of T)`, `Dictionary(Of TKey, TValue)`, `HashSet(Of T)`, and `Queue(Of T)`—iterated with `For Each` and queried via `TryGetValue` to avoid double lookups.',
          topics: ['VB array upper-bound syntax (Dim a(4) => 5 slots)', 'For i = 0 To arr.Length - 1 vs For Each', 'List(Of T) and collection initializers (From {...})', 'Dictionary(Of K, V) and TryGetValue', 'avoiding legacy non-generic ArrayList / Hashtable'],
          snippet: {
            lang: 'vb',
            code: 'Dim counts As New Dictionary(Of String, Integer)(StringComparer.OrdinalIgnoreCase)\nFor Each station In {"West", "East", "west"}\n    Dim cur As Integer\n    counts.TryGetValue(station, cur)\n    counts(station) = cur + 1\nNext',
            caption: 'StringComparer.OrdinalIgnoreCase and TryGetValue keep frequency maps fast and locale-safe.',
          },
          practice:
            'Write a frequency counter over a text file using Dictionary(Of String, Integer) and List(Of T), explicitly checking array upper-bound lengths vs List.Count.',
        },
        {
          id: 'strings-stringbuilder-and-file-io',
          title: 'String immutability, StringBuilder, Path, and File helpers',
          summary:
            '.NET strings are immutable UTF-16 objects, so concatenating strings with `&` inside a loop allocates O(n²) temporary buffers—use `System.Text.StringBuilder` whenever assembling multi-line output or large CSVs. Note that VB uses `&` for string concatenation (never `+`, which risks numeric coercion when `Option Strict Off` lurks in legacy files), and use `System.IO.Path.Combine` and `File.ReadLines` (lazy streaming) instead of hard-coded backslashes or loading huge files into RAM with `ReadAllText`.',
          topics: ['& string concatenation vs + trap', 'StringBuilder avoiding O(n^2) allocations', 'StringComparison.Ordinal vs current-culture compares', 'System.IO.Path.Combine cross-platform paths', 'lazy File.ReadLines streaming vs File.ReadAllLines'],
          practice:
            'Stream a large log file line-by-line with File.ReadLines, filter matching entries into a StringBuilder report, and verify cross-platform path construction with Path.Combine.',
        },
      ],
      checkpoint:
        'Build an Option-Strict-On VB.NET console project that streams a CSV ledger via File.ReadLines, validates rows with InvariantCulture TryParse, aggregates totals in a Dictionary(Of String, Decimal), and outputs an aligned report.',
    },
    {
      level: 'core',
      title: 'Classes, interfaces, IDisposable, LINQ, XML literals, and testing',
      goal: 'Architect cleanly encapsulated VB.NET libraries using classes/structures, explicit interfaces, Using resource guards, LINQ queries, XML literals, and xUnit tests.',
      lessons: [
        {
          id: 'classes-structures-and-properties',
          title: 'Classes, Structures, auto-properties, and constructor invariants',
          summary:
            'Choose `Class` (heap reference type supporting inheritance) for domain entities and services, and `Structure` (inline value type) strictly for small, immutable values like coordinates or money pairs. Use auto-implemented and `ReadOnly` properties initialized in `Sub New(...)` to enforce invariants at construction time, and implement `Overrides Function ToString()` plus `IEquatable(Of T)` cleanly so objects log and compare predictably inside collections.',
          topics: ['Class vs Structure (reference vs value semantics)', 'Sub New constructors and ReadOnly properties', 'full properties with backing-field validation', 'Shared methods/properties vs Module members', 'Inherits, Overridable, Overrides, MustInherit'],
          snippet: {
            lang: 'vb',
            code: 'Public NotInheritable Class LedgerEntry\n    Public ReadOnly Property Account As String\n    Public ReadOnly Property Amount As Decimal\n\n    Public Sub New(account As String, amount As Decimal)\n        If String.IsNullOrWhiteSpace(account) Then Throw New ArgumentException("Required", NameOf(account))\n        Me.Account = account.Trim()\n        Me.Amount = amount\n    End Sub\nEnd Class',
            caption: 'Validating in Sub New and exposing ReadOnly properties keeps domain records immutable and valid.',
          },
          practice:
            'Model an immutable Money Structure (Amount + Currency) implementing IEquatable(Of Money) and an Account Class enforcing non-negative balance invariants via validated methods.',
        },
        {
          id: 'interfaces-explicit-implements-and-di',
          title: 'Interfaces, explicit Implements clauses, and dependency injection',
          summary:
            'Visual Basic makes interface implementation crystal clear: every implementing member carries an explicit `Implements IRepository.FindById` clause, letting you keep a clean method name or expose multiple colliding interface methods without ambiguity. Depend on interfaces (`ILedgerStore`, `IClock`) passed via `Sub New(...)` constructor injection so business rules can be tested with in-memory fakes without touching databases, filesystems, or WinForms dialogs.',
          topics: ['Interface declarations and explicit Implements', 'decoupling business logic from I/O and UI', 'constructor dependency injection', 'implementing IComparable(Of T) and IEnumerable(Of T)', 'Microsoft.Extensions.DependencyInjection in VB.NET'],
          snippet: {
            lang: 'vb',
            code: 'Public Interface IClock\n    Function UtcNow() As DateTimeOffset\nEnd Interface\n\nPublic Class SystemClock\n    Implements IClock\n    Public Function UtcNow() As DateTimeOffset Implements IClock.UtcNow\n        Return DateTimeOffset.UtcNow\n    End Function\nEnd Class',
            caption: 'Explicit Implements clauses make interface contracts immediately traceable when refactoring.',
          },
          practice:
            'Define an IRateProvider interface with a real file-backed implementation and an in-memory fake, inject it into a BillingService class, and verify deterministic tests.',
        },
        {
          id: 'using-blocks-and-idisposable',
          title: 'Deterministic cleanup with Using blocks and IDisposable',
          summary:
            'The .NET garbage collector reclaims managed memory automatically, NOT OS file handles, database connections, or GDI+ WinForms pens/brushes! Always wrap every `IDisposable` (`StreamReader`, `FileStream`, `SqlConnection`, `HttpResponseMessage`) in a `Using ... End Using` block so `Dispose()` executes deterministically even if an exception unwinds the scope. When your own class owns `IDisposable` fields, implement `IDisposable` cleanly to release them.',
          topics: ['Using ... End Using deterministic disposal', 'nested or multi-resource Using declarations', 'implementing IDisposable properly', 'why GC finalizers are too late for files/sockets/GDI handles', 'Try ... Catch When ... Finally exception filters'],
          snippet: {
            lang: 'vb',
            code: 'Using reader As New IO.StreamReader(inputPath),\n      writer As New IO.StreamWriter(outputPath)\n    While Not reader.EndOfStream\n        writer.WriteLine(reader.ReadLine()?.ToUpperInvariant())\n    End While\nEnd Using',
            caption: 'Multi-resource Using guarantees both file handles flush and close even on I/O errors.',
          },
          practice:
            'Write a file processor using multi-resource Using blocks and Catch ex As IO.IOException When ... exception filters, verifying handles are never left locked on simulated failures.',
        },
        {
          id: 'linq-queries-and-deferred-execution',
          title: 'LINQ query comprehensions, Group By, and deferred execution',
          summary:
            'Visual Basic has arguably the richest LINQ query syntax in .NET, with built-in keywords for `From`, `Where`, `Order By ... Descending`, `Aggregate`, `Distinct`, `Take`, and `Group By ... Into Sum(...)` right in the grammar. Understand deferred execution: a LINQ query builds a lazy pipeline that re-executes EVERY time you iterate it—call `.ToList()` or `.ToDictionary(...)` once when materializing results to avoid executing expensive filters or database queries twice.',
          topics: ['From / Where / Order By / Select query syntax', 'Group By ... Into Count(), Sum(), Group', 'Aggregate queries and anonymous types', 'deferred execution vs .ToList() materialization', 'writing <Extension()> methods in a Module'],
          snippet: {
            lang: 'vb',
            code: 'Dim byAccount = From e In entries\n                Where e.Amount <> 0D\n                Group e By e.Account Into Total = Sum(e.Amount), Hits = Count()\n                Order By Total Descending\n                Select Account, Total, Hits',
            caption: 'VB\'s built-in Group By ... Into Sum(...) syntax makes financial aggregations remarkably concise.',
          },
          practice:
            'Write five LINQ queries over a list of LedgerEntry objects (filtering, multi-key sorting, Group By with Sum/Average, Join against an account metadata list) and demonstrate deferred execution with a counter side-effect.',
        },
        {
          id: 'xml-literals-and-axis-properties',
          title: 'VB\'s superpower: native XML literals and XML axis properties',
          summary:
            'One feature where Visual Basic genuinely outshines C# is first-class LINQ-to-XML syntax: you can embed validated `XElement` and `XDocument` trees directly in code using `<invoice id=<%= inv.Id %>>` with embedded `<%= ... %>` expressions, and query XML cleanly via child (`.<item>`), descendant (`...<price>`), and attribute (`.@currency`) axis properties. This makes generating and transforming SOAP/XML invoices, SVG graphics, and config files effortless and injection-safe.',
          topics: ['native XElement / XDocument XML literals', 'embedded expressions (<%= expr %>) inside XML', 'child (.<tag>), descendant (...<tag>), and attribute (.@attr) axes', 'automatic XML escaping preventing injection bugs', 'converting XML documents to/from typed domain objects'],
          snippet: {
            lang: 'vb',
            code: 'Dim report As XElement =\n    <ledger count=<%= entries.Count %>>\n        <%= From e In entries\n            Select <entry acct=<%= e.Account %>><%= e.Amount.ToString("F2") %></entry> %>\n    </ledger>\nDim firstAcct As String = report.<entry>.First().@acct',
            caption: 'XML literals combine LINQ comprehensions with compile-time syntax checking and automatic escaping.',
          },
          practice:
            'Build an XML invoice generator and parser using VB XML literals and axis properties (.<line>, ...<tax>, .@code) that round-trips a list of typed orders cleanly.',
        },
        {
          id: 'unit-testing-xunit-and-json-io',
          title: 'Automated testing with xUnit/MSTest and System.Text.Json',
          summary:
            'Modern VB.NET solutions pair class libraries with `dotnet new xunit -lang VB` test projects running via `dotnet test` in CI, using `<Fact>` and `<Theory>` with `<InlineData(...)>` to verify edge cases, rounding rules, and exceptions (`Assert.Throws(Of ArgumentException)`). For modern data interchange, use `System.Text.Json.JsonSerializer` with explicit `JsonSerializerOptions` instead of obsolete `BinaryFormatter` (which is disabled in .NET 8+ due to security vulnerabilities).',
          topics: ['dotnet new xunit -lang VB and dotnet test', '<Fact>, <Theory>, and <InlineData> parameterized tests', 'testing exceptions with Assert.Throws(Of T)', 'System.Text.Json serialization and options', 'why BinaryFormatter is deprecated and unsafe'],
          snippet: {
            lang: 'vb',
            code: 'Imports Xunit\n\nPublic Class LedgerTests\n    <Theory>\n    <InlineData(100, 120)>\n    <InlineData(0, 0)>\n    Public Sub GrossAppliesTwentyPercent(net As Decimal, expected As Decimal)\n        Assert.Equal(expected, net * 1.2D)\n    End Sub\nEnd Class',
            caption: 'xUnit <Theory> + <InlineData> runs one specification across every boundary input cleanly.',
          },
          practice:
            'Add an xUnit VB test project to a solution, write <Theory> tests verifying Decimal rounding and XML/JSON serialization round-trips, and run dotnet test cleanly.',
        },
      ],
      checkpoint:
        'Deliver a two-project VB.NET solution (library + xUnit test suite) featuring immutable LedgerEntry classes, interface injection, LINQ Group By reports, XML literal export, and System.Text.Json persistence.',
    },
    {
      level: 'advanced',
      title: 'Events, Async/Await, generics, WinForms/WPF, and C# interop',
      goal: 'Build responsive event-driven and asynchronous VB.NET applications with proper cancellation, generic APIs, clean WinForms/WPF separation, and mixed C#/VB solutions.',
      lessons: [
        {
          id: 'events-withevents-and-handler-leaks',
          title: 'Events, RaiseEvent, Handles, and AddHandler/RemoveHandler leaks',
          summary:
            'Events are woven directly into Visual Basic\'s grammar: declare `Public Event ProgressChanged As EventHandler(Of ProgressEventArgs)`, fire it with `RaiseEvent`, and subscribe either declaratively (`WithEvents` + `Handles btn.Click`) or dynamically (`AddHandler`/`RemoveHandler`). Watch out for the classic .NET event memory leak: if a long-lived publisher holds an `AddHandler` delegate pointing to a short-lived form or listener, the GC can NEVER collect that listener until you call `RemoveHandler` during `Dispose`!',
          topics: ['Event / RaiseEvent and standard EventHandler(Of TEventArgs)', 'WithEvents and Handles declarative wiring', 'AddHandler vs mandatory RemoveHandler cleanup', 'how forgotten event subscriptions leak closed forms', 'custom Event AddHandler/RemoveHandler accessors'],
          snippet: {
            lang: 'vb',
            code: 'Public Event BatchCompleted As EventHandler(Of Integer)\n\nProtected Overridable Sub OnBatchCompleted(count As Integer)\n    RaiseEvent BatchCompleted(Me, count)\nEnd Sub\n\' Dynamic subscribers must always pair AddHandler with RemoveHandler in Dispose!',
            caption: 'Standard EventHandler(Of T) keeps VB events 100% idiomatic for both VB.NET and C# consumers.',
          },
          practice:
            'Create a long-lived FileWatcher publisher and a disposable Subscriber class wiring and unwiring via AddHandler/RemoveHandler, proving via WeakReference + GC.Collect() that unsubscribed listeners are reclaimed.',
        },
        {
          id: 'async-await-cancellation-and-progress',
          title: 'Async/Await, Task(Of T), CancellationToken, and Async Sub hazards',
          summary:
            'Modern .NET I/O uses `Async Function ... As Task(Of T)` and `Await` to keep desktop UIs responsive and servers scalable without blocking thread-pool threads. Always accept a `CancellationToken` (passing it into `ReadLineAsync`, `GetAsync`, `Task.Delay`) and report UI updates via `IProgress(Of T)`. Reserve `Async Sub` EXCLUSIVELY for top-level GUI event handlers (`btnLoad_Click`), wrapped in `Try/Catch`, because an unhandled exception inside an `Async Sub` cannot be awaited and crashes the entire process!',
          topics: ['Async Function returning Task / Task(Of T)', 'why Async Sub is dangerous outside UI event handlers', 'CancellationTokenSource and OperationCanceledException', 'IProgress(Of T) / Progress(Of T) thread-safe UI progress', 'Task.WhenAll concurrent I/O fan-out'],
          snippet: {
            lang: 'vb',
            code: 'Public Async Function CountLinesAsync(path As String, ct As CancellationToken) As Task(Of Integer)\n    Dim count = 0\n    Using reader As New IO.StreamReader(path)\n        While Not reader.EndOfStream\n            ct.ThrowIfCancellationRequested()\n            Await reader.ReadLineAsync(ct)\n            count += 1\n        End While\n    End Using\n    Return count\nEnd Function',
            caption: 'Returning Task(Of Integer) and honoring CancellationToken keeps background work cancellable and testable.',
          },
          practice:
            'Write an async multi-file analyzer using Task.WhenAll, IProgress(Of Integer), and CancellationTokenSource.CancelAfter, verifying OperationCanceledException cancels cleanly without leaking StreamReaders.',
        },
        {
          id: 'delegates-lambdas-and-generics',
          title: 'Delegates, multi-line lambdas, Func/Action, and generic constraints',
          summary:
            'VB.NET supports first-class delegates (`Func(Of T, TResult)`, `Action(Of T)`, `Predicate(Of T)`) and both single-line (`Function(x) x * 2`) and multi-line lambdas (`Function(x) ... End Function`) with lexical closure capture. Build reusable algorithms and repositories with generic classes and methods (`Public Class Result(Of T)`), tightening type parameters with `Of T As {Class, IComparable(Of T), New}` constraints and `In`/`Out` interface variance.',
          topics: ['Func(Of ...) and Action(Of ...) standard delegates', 'single-line and multi-line lambdas with closures', 'generic classes/methods and Of T As {...} constraints', 'covariance (Out T) and contravariance (In T) interfaces', 'loop-variable closure capture awareness'],
          snippet: {
            lang: 'vb',
            code: 'Public Function MaxBy(Of T, TKey As IComparable(Of TKey))(\n        items As IEnumerable(Of T), selector As Func(Of T, TKey)) As T\n    Dim best = items.First()\n    For Each item In items.Skip(1)\n        If selector(item).CompareTo(selector(best)) > 0 Then best = item\n    Next\n    Return best\nEnd Function',
            caption: 'Generic constraints with Func(Of T, TKey) let one helper work across any domain entity cleanly.',
          },
          practice:
            'Implement a generic Result(Of T, TError) type with Map and Bind methods taking Func(Of ...) delegates, plus a generic RetryAsync(Of T) helper with exponential backoff.',
        },
        {
          id: 'winforms-wpf-architecture-and-virtual-mode',
          title: 'Windows Forms & WPF architecture: MVP/MVVM and virtual grids',
          summary:
            'Millions of line-of-business Windows desktop tools run on VB.NET Windows Forms and WPF (now supported directly on modern .NET 8 Windows Desktop SDK!). Avoid putting SQL queries and business calculations directly inside `Button_Click` code-behind files—extract a testable Presenter/ViewModel implementing `INotifyPropertyChanged` and bind controls cleanly. When displaying 100,000+ ledger rows in WinForms `DataGridView`, enable `VirtualMode = True` with `CellValueNeeded` so rendering stays instant and memory stays flat.',
          topics: ['Windows Forms and WPF on modern .NET 8 (net8.0-windows)', 'separating Presenter/ViewModel from form code-behind', 'INotifyPropertyChanged and BindingSource data binding', 'DataGridView VirtualMode for huge datasets', 'keeping form handlers thin and Async Sub exception-safe'],
          practice:
            'Design a UI-agnostic Presenter class implementing INotifyPropertyChanged that drives filtering, sorting, and async import progress, and test every UI state transition headlessly via xUnit.',
        },
        {
          id: 'ado-net-dapper-and-http-clients',
          title: 'Data access with ADO.NET/Dapper and modern HttpClientFactory',
          summary:
            'Enterprise VB.NET apps talk constantly to SQL Server, PostgreSQL, SQLite, and REST APIs. Always use parameterized SQL (`cmd.Parameters.AddWithValue` or typed `Parameters.Add`, or micro-ORM `Dapper`)—never string-concatenate user input with `&` into SQL! For outbound HTTP, reuse a shared `HttpClient` (or `IHttpClientFactory`) instead of creating `Using client As New HttpClient()` inside a loop, which exhausts OS sockets in `TIME_WAIT`.',
          topics: ['parameterized ADO.NET queries preventing SQL injection', 'transactions (BeginTransaction / Commit / Rollback)', 'Dapper lightweight typed mapping in VB.NET', 'reusing HttpClient / IHttpClientFactory avoiding socket exhaustion', 'System.Text.Json deserialization of REST payloads'],
          snippet: {
            lang: 'vb',
            code: 'Using cmd = conn.CreateCommand()\n    cmd.CommandText = "SELECT Balance FROM Accounts WHERE Id = @id"\n    cmd.Parameters.AddWithValue("@id", accountId)\n    Dim balance = CDec(cmd.ExecuteScalar())\nEnd Using',
            caption: 'Parameterized SQL commands neutralize injection attacks and allow database query plan caching.',
          },
          practice:
            'Build a SQLite-backed repository using Microsoft.Data.Sqlite with parameterized INSERT/SELECT queries inside an explicit transaction, tested against an in-memory SQLite database.',
        },
        {
          id: 'mixed-csharp-vbnet-solutions',
          title: 'Seamless C# and VB.NET interoperability in one .NET solution',
          summary:
            'Because C# and VB.NET compile to the exact same Common Intermediate Language (CIL) on the CLR, one `.sln` solution can mix VB.NET WinForms/business libraries and C# ASP.NET Core / Minimal API / source-generator libraries effortlessly! Know the subtle interop boundaries: VB.NET is case-insensitive (never expose two C# public members differing only by case!), C# nullable reference types (`string?`) appear as standard references in VB, and CLS-compliant public APIs (`<Assembly: CLSCompliant(True)>`) ensure frictionless cross-language consumption.',
          topics: ['shared CIL/CLR type system between VB.NET and C#', 'case-insensitivity boundary rules (<CLSCompliant(True)>)', 'consuming modern C# libraries (Span, async, records) from VB', 'incremental strangler-fig modernization of legacy VB apps', 'project-reference sharing across one .sln'],
          practice:
            'Create a multi-project .NET solution containing a VB.NET domain library referenced by a C# or VB CLI/test project, enable CLSCompliant(True), and verify clean cross-language calls.',
        },
      ],
      checkpoint:
        'Build an async, cancellable VB.NET data-ingestion and reconciliation engine with custom events, generic Result(Of T, E) error flows, parameterized SQLite persistence, and a tested MVP presenter.',
    },
    {
      level: 'expert',
      title: 'CLR internals, boxing, COM/VB6 modernization, profiling, and publishing',
      goal: 'Diagnose boxing and late-binding in IL, control UI thread affinity, isolate legacy COM/Office interop cleanly, profile CLR allocations, and ship reproducible .NET 8+ builds.',
      lessons: [
        {
          id: 'roslyn-il-boxing-and-late-binding',
          title: 'Roslyn vbc, inspecting CIL, boxing traps, and late-binding cliffs',
          summary:
            'Inspecting compiled VB.NET assemblies with `ILSpy` or `ildasm` reveals hidden costs invisible in source code: storing a `Structure` or `Integer` inside an `Object` or legacy `ArrayList` allocates a heap box (`box` IL instruction), and compiling even one file with `Option Strict Off` emits calls to `Microsoft.VisualBasic.CompilerServices.LateBinding.LateCall`—which runs 50x–200x slower than static dispatch and can fail at runtime! Also understand `Microsoft.VisualBasic.dll` helper calls generated by VB\'s `=` string operator vs `String.Equals(..., Ordinal)`.',
          topics: ['Roslyn VB compiler (vbc) and CIL disassembly (ILSpy/ildasm)', 'value-type boxing/unboxing IL overhead', 'Microsoft.VisualBasic.CompilerServices.LateBinding cost', 'String.Equals(Ordinal) vs VB = operator helper', 'enforcing zero warnings with <TreatWarningsAsErrors>true</TreatWarningsAsErrors>'],
          snippet: {
            lang: 'vb',
            code: '\' Fast: generic List(Of Integer) avoids heap boxing completely\nDim fast As New List(Of Integer) From {1, 2, 3}\n\' Slow: ArrayList boxes every Integer onto the managed heap\nDim boxed As New Collections.ArrayList From {1, 2, 3}',
            caption: 'Replacing legacy ArrayList/Object loops with List(Of T) eliminates millions of heap boxes.',
          },
          practice:
            'Compare a 1-million-element numeric loop using List(Of Integer) (Option Strict On) against ArrayList / Object (Option Strict Off), inspect both in ILSpy or benchmark with Stopwatch, and measure allocation differences.',
        },
        {
          id: 'ui-affinity-synchronization-context-and-deadlocks',
          title: 'UI thread affinity, SynchronizationContext, and avoiding deadlocks',
          summary:
            'Windows Forms and WPF controls have strict single-thread affinity: mutating a control from a background thread throws `InvalidOperationException` (cross-thread call). Understand how `Await` captures `SynchronizationContext.Current` to resume on the UI thread automatically—and why calling `.Result` or `.Wait()` on an `Async` method from the UI thread causes an instant classic deadlock! Use `ConfigureAwait(False)` inside general-purpose library code, throttle high-frequency progress updates, and never mix blocking `.Wait()` with async UI paths.',
          topics: ['WinForms/WPF single-thread UI affinity', 'SynchronizationContext capture on Await', 'the .Result / .Wait() UI deadlock mechanism', 'ConfigureAwait(False) in shared library code', 'throttling progress callbacks to avoid flooding the UI message loop'],
          snippet: {
            lang: 'vb',
            code: 'Public Async Function LoadPayloadAsync(path As String) As Task(Of String)\n    \' Library code does not need the UI SynchronizationContext:\n    Dim raw = Await IO.File.ReadAllTextAsync(path).ConfigureAwait(False)\n    Return raw.Trim()\nEnd Function',
            caption: 'ConfigureAwait(False) avoids unnecessary UI-thread hops and prevents classic .Result deadlocks.',
          },
          practice:
            'Write a library helper using ConfigureAwait(False) and a progress-throttling wrapper that caps callback delivery to at most 20 updates per second even during a 500,000-row import.',
        },
        {
          id: 'com-interop-office-and-vb6-modernization',
          title: 'Isolating legacy COM/Office interop and VB6/VBA migration',
          summary:
            'Many long-lived VB.NET systems exist specifically because they integrate with Excel, Outlook, ERP COM servers, or migrated VB6 ActiveX libraries. Quarantine every COM dependency behind a small, `Option Strict On` adapter interface (converting variants, `ByRef` out-params, and optional `Type.Missing` parameters at the boundary), never chain two dots on COM objects (`wb.Worksheets(1).Cells(1, 1)` leaks hidden RCW wrappers leaving ghost `EXCEL.EXE` processes!), and prefer modern open libraries like `ClosedXML`/`EPPlus` over headless Excel COM automation on servers.',
          topics: ['Runtime Callable Wrappers (RCW) and COM interop boundaries', 'the two-dot COM leak trap (ghost EXCEL.EXE processes)', 'Marshal.ReleaseComObject / FinalReleaseComObject discipline', 'replacing server-side Office COM with OpenXML/ClosedXML', 'strangler-fig migration from VB6 / .NET Framework 4.8 to .NET 8'],
          practice:
            'Design a clean IWorkbookReader interface with a fake in-memory adapter and a CSV/XML adapter demonstrating strict boundary translation without leaking untyped Object values into domain code.',
        },
        {
          id: 'clr-gc-profiling-and-benchmarkdotnet',
          title: 'CLR GC generations, Span(Of T), dotnet-counters, and BenchmarkDotNet',
          summary:
            'The .NET CLR uses a generational copying garbage collector (Gen 0, Gen 1, Gen 2, and Large Object Heap ≥ 85 KB). Diagnose Gen 2 pauses and LOH fragmentation with `dotnet-counters monitor`, `dotnet-trace`, and `dotnet-gcdump`, and benchmark hot parsing/reconciliation kernels scientifically with `BenchmarkDotNet` (with `[MemoryDiagnoser]`). Even in VB.NET, reusing pooled buffers (`ArrayPool(Of Byte).Shared`) and minimizing per-line string allocations can slash GC pressure by 90%.',
          topics: ['CLR Gen 0 / Gen 1 / Gen 2 and Large Object Heap (85 KB)', 'live diagnostics with dotnet-counters, dotnet-trace, dotnet-gcdump', 'BenchmarkDotNet with MemoryDiagnoser', 'ArrayPool(Of T).Shared buffer reuse', 'eliminating hidden LINQ/closure allocations on hot paths'],
          practice:
            'Benchmark two implementations of a large CSV ledger aggregator (LINQ + String.Split vs streaming pooled/index parsing) with BenchmarkDotNet or GC.GetTotalAllocatedBytes and compare allocated bytes and Gen 0/2 collections.',
        },
        {
          id: 'upgrading-net-framework-to-modern-dotnet',
          title: 'Upgrading .NET Framework 4.x estates to modern .NET 8/9',
          summary:
            'Migrating legacy Visual Basic applications from `.NET Framework 4.8` to modern `.NET 8+` yields huge JIT/GC speedups, cross-platform CLI/service deployment, and long-term security support. Use Microsoft\'s `.NET Upgrade Assistant` to convert legacy `.vbproj` files to lean SDK-style projects, replace obsolete `App.config`/`ConfigurationManager` with `Microsoft.Extensions.Configuration` (`appsettings.json`), swap `System.Data.SqlClient` for `Microsoft.Data.SqlClient`, and move web workloads off WebForms onto Razor/Minimal APIs while keeping tested VB domain libraries intact.',
          topics: ['legacy vs SDK-style .vbproj migration (.NET Upgrade Assistant)', 'multi-targeting (<TargetFrameworks>net48;net8.0</TargetFrameworks>)', 'replacing App.config with Microsoft.Extensions.Configuration', 'System.Data.SqlClient -> Microsoft.Data.SqlClient migration', 'handling My.Settings and Windows Compatibility Pack cleanly'],
          practice:
            'Configure a VB.NET library with modern appsettings.json configuration via Microsoft.Extensions.Configuration, nullable/strict compiler settings, and clean NuGet Central Package Management (Directory.Packages.props).',
        },
        {
          id: 'publishing-deployment-and-ci-hygiene',
          title: 'Reproducible publishing: dotnet publish, self-contained builds, and CI',
          summary:
            'Modern .NET eliminates "works on my machine" DLL mismatches via `dotnet publish -c Release -r win-x64 --self-contained` (or framework-dependent builds when .NET Desktop Runtime is managed by IT), single-file bundling (`PublishSingleFile`), and ReadyToRun AOT precompilation (`PublishReadyToRun`) for fast desktop startup. Pin NuGet versions with `packages.lock.json` (`RestorePackagesWithLockFile`), enforce `<TreatWarningsAsErrors>true</TreatWarningsAsErrors>` in CI, and test published artifacts on a clean environment.',
          topics: ['dotnet publish (-c Release, -r win-x64 / linux-x64)', 'self-contained vs framework-dependent deployment', 'PublishSingleFile and PublishReadyToRun startup tuning', 'NuGet lock files (packages.lock.json) for reproducible builds', 'CI pipelines running build, xUnit tests, and analyzer checks'],
          practice:
            'Publish a Release build of a VB.NET CLI using dotnet publish -c Release --self-contained false (and test PublishSingleFile), verify startup time and exit codes on boundary fixtures, and pin NuGet dependencies with a lock file.',
        },
      ],
      checkpoint:
        'Deliver a published, reproducible .NET 8 VB.NET reconciliation tool with strict Option Strict On hygiene, isolated adapter interfaces, async/cancellable processing, GC allocation measurements, and a passing xUnit suite.',
    },
  ],
  projects: [
    {
      id: 'decimal-tax-receipt-cli',
      title: 'Exact-Decimal multi-tier invoice & receipt CLI',
      level: 'foundation',
      pitch:
        'Calculate multi-currency line totals, tiered discounts, and sales tax using 128-bit Decimal arithmetic and Select Case ranges so floating-point cent drift never occurs. Validate every user input safely with InvariantCulture TryParse and AndAlso guards.',
      skills: ['Option Strict On and Decimal', 'Select Case ranges and AndAlso', 'InvariantCulture TryParse'],
      milestones: [
        'Parse line items rejecting blank codes, negative quantities, and malformed prices cleanly',
        'Compute exact MidpointRounding.AwayFromZero vs ToEven tax rounding comparisons',
        'Print an aligned receipt using interpolated format strings and StringBuilder',
      ],
    },
    {
      id: 'station-log-frequency-digest',
      title: 'Streaming station-code validator and frequency digest',
      level: 'foundation',
      pitch:
        'Stream large plain-text operational logs line-by-line via File.ReadLines, normalize and classify station codes using StringComparer.OrdinalIgnoreCase and Dictionary(Of String, Integer), and emit a sorted summary of valid and invalid rows.',
      skills: ['File.ReadLines streaming', 'Dictionary TryGetValue', 'StringBuilder and Path.Combine'],
      milestones: [
        'Validate station-code format rules without throwing exceptions on malformed rows',
        'Tally occurrences case-insensitively and sort top-N stations cleanly',
        'Verify behavior on empty files, missing paths, and mixed line endings',
      ],
    },
    {
      id: 'linq-ledger-grouping-engine',
      title: 'LINQ financial ledger grouping and anomaly reporter',
      level: 'core',
      pitch:
        'Build an immutable domain model (LedgerEntry, AccountSummary) and a suite of VB.NET LINQ Group By / Aggregate queries that compute monthly balances, flag outlier transactions, and join account metadata. Test every rule with parameterized xUnit <Theory> suites.',
      skills: ['LINQ Group By ... Into', 'immutable ReadOnly classes', 'xUnit <Theory> testing'],
      milestones: [
        'Model validated immutable LedgerEntry objects rejecting invalid currencies or empty accounts',
        'Implement monthly rollups, running balances, and outlier detection in LINQ',
        'Write comprehensive xUnit <Fact> and <Theory> tests verifying exact Decimal sums',
      ],
    },
    {
      id: 'xml-literal-invoice-translator',
      title: 'Native XML-literal invoice generator and JSON translator',
      level: 'core',
      pitch:
        'Showcase Visual Basic\'s first-class XML literals and axis properties (.<line>, ...<tax>, .@currency) by building a bidirectional XML <-> System.Text.Json invoice converter with schema validation and automatic escaping.',
      skills: ['VB XML literals (<%= %>)', 'XML axis properties', 'System.Text.Json serialization'],
      milestones: [
        'Emit structured XML invoices directly from typed domain lists via XML literals',
        'Parse incoming XML with axis properties while reporting missing required attributes clearly',
        'Verify lossless XML -> Domain -> JSON -> Domain -> XML round-trip tests in xUnit',
      ],
    },
    {
      id: 'sqlite-budget-tracker-di',
      title: 'SQLite-backed expense tracker with interfaces and Using guards',
      level: 'core',
      pitch:
        'Persist transactions in SQLite using parameterized ADO.NET queries wrapped in Using blocks and explicit transactions, separated cleanly behind an ITransactionRepository interface so service logic tests run in memory.',
      skills: ['Interface / Implements DI', 'Using and IDisposable', 'parameterized SQLite transactions'],
      milestones: [
        'Implement ITransactionRepository backed by Microsoft.Data.Sqlite with atomic transfers',
        'Inject a fake repository and IClock into BusinessService for deterministic unit tests',
        'Verify SQL-injection-style strings are stored safely as literal descriptions',
      ],
    },
    {
      id: 'async-cancellable-batch-importer',
      title: 'Async cancellable multi-file importer with events and IProgress',
      level: 'advanced',
      pitch:
        'Ingest dozens of CSV/JSON ledger feeds concurrently using Async/Await, Task.WhenAll bounded by SemaphoreSlim, CancellationToken, and IProgress(Of ImportProgress), firing strongly typed EventHandler(Of T) notifications without leaking subscribers.',
      skills: ['Async/Await and CancellationToken', 'IProgress(Of T) and SemaphoreSlim', 'AddHandler / RemoveHandler hygiene'],
      milestones: [
        'Limit concurrent file reads with SemaphoreSlim while reporting live percentage progress',
        'Handle mid-import cancellation cleanly leaving zero partial database writes or locked files',
        'Prove subscriber cleanup with WeakReference tests and zero unhandled Async Sub crashes',
      ],
    },
    {
      id: 'quarantined-com-spreadsheet-adapter',
      title: 'Quarantined legacy spreadsheet/COM adapter with strict boundary',
      level: 'advanced',
      pitch:
        'Design a clean modernization adapter wrapping untyped spreadsheet or legacy COM-style row records behind an Option-Strict-On IWorkbookSource interface, isolating all type coercion, date-serial parsing, and error mapping at one tested boundary.',
      skills: ['COM/legacy boundary isolation', 'generic Result(Of T, E)', 'culture-safe conversion'],
      milestones: [
        'Define strongly typed domain row records and a generic Result(Of T, RowError) pipeline',
        'Isolate legacy variant/Excel date-serial conversions inside a single adapter assembly',
        'Test corrupted cells, blank rows, and mixed locale decimals against golden fixtures',
      ],
    },
    {
      id: 'mixed-vb-csharp-microservice-cli',
      title: 'Mixed VB.NET + C# .NET 8 solution sharing a CLS-compliant core',
      level: 'advanced',
      pitch:
        'Build a multi-project .NET 8 solution where a CLS-compliant VB.NET financial calculation library is consumed seamlessly by a C# Minimal API or CLI host and tested across both languages, demonstrating modern incremental enterprise modernization.',
      skills: ['CLSCompliant(True) interop', 'multi-project .sln architecture', 'shared System.Text.Json DTOs'],
      milestones: [
        'Author a strictly typed VB.NET core library marked <Assembly: CLSCompliant(True)>',
        'Expose its calculations through an HTTP or CLI host in a companion project',
        'Verify round-trip JSON contracts and case-insensitive compatibility in automated tests',
      ],
    },
    {
      id: 'high-throughput-reconciliation-console',
      title: 'High-throughput dual-ledger reconciliation engine with GC audit',
      level: 'expert',
      pitch:
        'Reconcile two 1-million-row archived financial ledgers (detecting missing rows, penny discrepancies, and duplicate postings) while comparing naive Option Strict Off / LINQ implementations against an optimized Option Strict On + ArrayPool/streaming engine profiled with GC metrics and ILSpy.',
      skills: ['CLR GC and allocation profiling', 'IL/boxing audit (Option Strict On)', 'async streaming reconciliation'],
      milestones: [
        'Build a deterministic Decimal matching engine handling 1-to-1 and split settlements',
        'Measure elapsed time and Gen 0/1/2 allocations before and after eliminating boxing/splits',
        'Publish a self-contained Release build via dotnet publish with a benchmark report',
      ],
      stretch: 'Add a virtual-mode WinForms or console TUI inspector browsing discrepancies without loading all rows into widgets.',
    },
    {
      id: 'event-timeline-virtual-inspector',
      title: 'Virtual-mode desktop/headless event timeline inspector',
      level: 'expert',
      pitch:
        'Architect a responsive high-volume operational log inspector using an MVP presenter, throttled SynchronizationContext-safe progress reporting, virtualized row windowing, and pinned reproducible dotnet publish builds. Audit memory and UI-thread latency under 500,000 synthetic events.',
      skills: ['MVP/INotifyPropertyChanged', 'SynchronizationContext & throttling', 'reproducible dotnet publish'],
      milestones: [
        'Index 500k events into a compact offset table supporting instant virtualized window queries',
        'Throttle async background search progress safely with ConfigureAwait(False) in library layers',
        'Verify zero event-handler memory leaks and publish with packages.lock.json and xUnit CI',
      ],
    },
  ],
  books: [
    {
      title: 'Visual Basic 2015 Unleashed',
      author: 'Alessandro Del Sole',
      kind: 'book',
      note: 'Thorough, practical reference covering VB.NET OOP, LINQ, XML literals, async/await, and desktop development.',
    },
    {
      title: 'Programming Microsoft Visual Basic .NET',
      author: 'Francesco Balena',
      kind: 'book',
      note: 'Classic deep dive into VB.NET internals, CLR behavior, and migrating idioms cleanly from classic VB6.',
    },
    {
      title: 'CLR via C# (4th Edition)',
      author: 'Jeffrey Richter',
      kind: 'book',
      note: 'Although examples are in C#, every chapter on the CLR, boxing, GC, threads, and assemblies applies directly to expert VB.NET.',
    },
  ],
  resources: [
    {
      title: 'Microsoft Visual Basic (.NET) Official Documentation',
      kind: 'docs',
      url: 'https://learn.microsoft.com/en-us/dotnet/visual-basic/',
      free: true,
      note: 'Authoritative language reference, programming guide, Option Strict docs, and .NET migration guides.',
    },
    {
      title: '.NET Upgrade Assistant Documentation',
      kind: 'tool',
      url: 'https://learn.microsoft.com/en-us/dotnet/core/porting/upgrade-assistant-overview',
      free: true,
      note: 'Official Microsoft tooling for modernizing legacy .NET Framework VB.NET projects to modern .NET.',
    },
    {
      title: 'Exercism Visual Basic .NET Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/vbnet',
      free: true,
      note: 'Hands-on exercises practicing idiomatic Option-Strict-On VB.NET and LINQ.',
    },
  ],
}
