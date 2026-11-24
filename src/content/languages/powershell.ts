import type { Language } from '../schema'

export const language: Language = {
  id: 'powershell',
  name: 'PowerShell',
  family: 'shell',
  year: 2006,
  creators: 'Jeffrey Snover and the Microsoft PowerShell team',
  paradigms: ['pipeline-oriented', 'object-oriented', 'scripting', 'imperative'],
  typing: 'dynamic with strong optional .NET type constraints',
  usedFor: ['cross-platform systems administration', 'cloud and CI/CD automation', 'structured reporting and auditing', 'Windows/Linux fleet orchestration'],
  tagline: 'Automate infrastructure by piping typed .NET objects between composable commands instead of scraping fragile text.',
  hello: {
    lang: 'powershell',
    code: 'Write-Output "Hello from PowerShell"',
  },
  visual: 'shell-pipes',
  related: ['bash', 'c-sharp', 'python', 'f-sharp'],
  stages: [
    {
      level: 'foundation',
      title: 'Object pipelines, discovery, operators, and structured data',
      goal: 'Discover commands interactively, inspect live .NET objects in pipelines, and avoid classic comparison and formatting traps.',
      lessons: [
        {
          id: 'verb-noun-discovery-and-help',
          title: 'PowerShell 7 (pwsh), Verb-Noun naming, and interactive discovery',
          summary:
            'Modern PowerShell 7 (pwsh) runs natively on Linux, macOS, and Windows atop .NET, built around predictable Verb-Noun cmdlet names approved by Get-Verb. Three built-in commands unlock the entire ecosystem without leaving the shell: Get-Command finds commands by noun or wildcard, Get-Help -Examples shows usage, and Get-Member inspects live outputs. Aliases like ls, %, and ? speed up interactive typing, but always spell out full cmdlet and parameter names inside committed scripts.',
          topics: ['pwsh (PowerShell 7+) vs Windows PowerShell 5.1', 'approved Verb-Noun convention (Get-Verb)', 'Get-Command, Get-Help -Examples, Get-Member', 'interactive aliases vs readable scripts', 'strict mode (Set-StrictMode -Version Latest)'],
          snippet: {
            lang: 'powershell',
            code: 'Get-Command -Noun Item*\nGet-Help Get-ChildItem -Examples\nGet-ChildItem -File | Get-Member -MemberType Property',
            caption: 'Get-Command, Get-Help, and Get-Member make every unfamiliar module self-documenting.',
          },
          practice:
            'Run Get-Command -Verb Measure, inspect Measure-Object with Get-Help -Full, and discover every property on a FileInfo object returned by Get-Item.',
        },
        {
          id: 'object-pipeline-and-get-member',
          title: 'The .NET object pipeline and "filter left, format right"',
          summary:
            'Unlike POSIX shells that pipe raw byte streams requiring awk or cut, PowerShell pipes live .NET objects carrying typed properties and methods directly from one command to the next. Always filter as early as possible ("filter left") and place Format-Table or Format-List strictly at the very end ("format right"). Piping after Format-Table is a classic beginner bug because Format-* replaces your domain objects with internal formatting directives that break Export-Csv and Where-Object.',
          topics: ['streaming .NET objects through |', 'Get-Member type names, properties, and methods', '"filter left, format right" golden rule', 'why Format-Table destroys pipeline objects', 'Out-Default display rendering boundary'],
          snippet: {
            lang: 'powershell',
            code: 'Get-ChildItem -File -Recurse |\n    Where-Object Length -gt 1MB |\n    Sort-Object Length -Descending |\n    Select-Object -First 5 Name, Length',
            caption: 'Filtering and sorting operate on typed Int64 Length properties rather than text columns.',
          },
          practice:
            'Pipe Get-Process into Format-Table and then into Get-Member to witness the FormatStartData objects, then rewrite the query cleanly using Select-Object before formatting.',
        },
        {
          id: 'variables-types-and-strings',
          title: 'Variables, optional type constraints, strings, and here-strings',
          summary:
            'PowerShell variables start with $ and accept optional .NET type constraints like [int]$port = 8080 that enforce conversion immediately on assignment. Single-quoted strings are completely literal, while double-quoted strings expand $var variables and complex subexpressions via $($obj.Property)—a crucial rule because "$obj.Property" expands only $obj followed by literal ".Property". Use here-strings (@\'...\'@ and @"..."@) for clean multi-line templates without messy backtick escapes.',
          topics: ['type constraints ([int], [datetime], [uri])', 'single-quoted literal vs double-quoted expandable strings', 'subexpression expansion $($item.Name)', 'literal and expandable here-strings', 'automatic variables ($_, $PSVersionTable, $PSScriptRoot)'],
          snippet: {
            lang: 'powershell',
            code: '[datetime]$stamp = "2026-06-01"\n$file = Get-Item .\n"Dir: $($file.Name) | Year: $($stamp.Year)"',
            caption: 'Wrapping property lookups in $() prevents PowerShell from printing the parent object plus literal text.',
          },
          practice:
            'Build a multi-line expandable here-string report interpolating three object properties with $() and confirm that a single-quoted here-string leaves every $ token untouched.',
        },
        {
          id: 'operators-comparisons-and-null-left',
          title: 'Comparison operators, array filtering, and $null on the left',
          summary:
            'PowerShell uses dashed operators (-eq, -ne, -gt, -lt, -like, -match, -in) because > and < are reserved for file redirection, and string comparisons are case-insensitive by default unless prefixed with c (-ceq, -cmatch). Watch two notorious traps: applying -eq to a collection filters matching elements instead of returning a boolean, so ALWAYS put $null on the left ($null -eq $x) when testing for null. Wrap expressions in @(...) whenever you guarantee an array even if a command returns zero or one item.',
          topics: ['-eq, -ne, -gt, -like, -match, -in, -contains', 'case-sensitive (-ceq) vs default case-insensitive ops', 'why $null -eq $x avoids collection filtering traps', 'regex $Matches automatic variable with -match', 'array subexpression @() vs scalar unwrapping'],
          snippet: {
            lang: 'powershell',
            code: '$items = @("alpha", "beta", "ALPHA")\n$items -eq "alpha"      # returns @("alpha", "ALPHA")\n$items -ceq "alpha"     # returns @("alpha")\nif ($null -eq $missing) { "safely detected null" }',
            caption: 'Operators filter collections on the left, which is why $null belongs on the left of -eq.',
          },
          practice:
            'Demonstrate the bug in @(1, $null, 2) -eq $null versus $null -eq @(1, $null, 2), and extract named capture groups from a log string using -match and $Matches.',
        },
        {
          id: 'where-select-sort-and-group',
          title: 'Transforming streams with Where-Object, Select-Object, and Group-Object',
          summary:
            'Master the core pipeline workhorses: Where-Object filters objects via simplified property syntax or scriptblocks ({ $_.CPU -gt 10 }), Select-Object projects subsets, unwraps single properties with -ExpandProperty, or computes calculated properties via @{Name=...; Expression={...}}, and Group-Object / Measure-Object summarize datasets in one pass. Remember that Select-Object -Property creates new synthetic PSCustomObjects carrying only the chosen properties.',
          topics: ['Where-Object simplified vs scriptblock syntax', 'Select-Object -Property vs -ExpandProperty', 'calculated properties (@{N=...; E={...}})', 'Sort-Object multi-key and hashtable direction', 'Group-Object -AsHashTable and Measure-Object'],
          snippet: {
            lang: 'powershell',
            code: 'Get-ChildItem -File |\n    Group-Object Extension -NoElement |\n    Sort-Object Count -Descending |\n    Select-Object -First 5 Name, Count',
            caption: 'Group-Object -NoElement tallies extension frequencies without retaining full FileInfo arrays.',
          },
          practice:
            'Write a one-pipeline directory audit grouping files by extension and computing total megabytes per extension using calculated properties and Measure-Object -Sum.',
        },
        {
          id: 'hashtables-pscustomobject-and-splatting',
          title: 'Hashtables, [pscustomobject], splatting, and CSV I/O',
          summary:
            'Create structured domain records using the [pscustomobject]@{ Key = Value } type accelerator (far faster and cleaner than legacy New-Object PSObject), preserving key order automatically so Export-Csv and Format-Table render uniform columns. Whenever a cmdlet call grows beyond three parameters, pack arguments into a hashtable and splat them with @params instead of error-prone trailing backticks. Import-Csv and Export-Csv round-trip flat object tables effortlessly—just remember CSV fields always import as strings until cast.',
          topics: ['hashtables @{} and [ordered]@{}', '[pscustomobject]@{} uniform record construction', 'parameter splatting (@params) over backticks', 'Import-Csv / Export-Csv string typing caveat', 'converting hashtables to objects cleanly'],
          snippet: {
            lang: 'powershell',
            code: '$csvParams = @{\n    Path              = "./inventory.csv"\n    NoTypeInformation = $true\n    Encoding          = "utf8NoBOM"\n}\n$row = [pscustomobject]@{ Host = "node-01"; Cores = 8 }\n$row | Export-Csv @csvParams',
            caption: 'Splatting keeps multi-parameter cmdlet calls readable, diffable, and easy to modify conditionally.',
          },
          practice:
            'Emit five uniform [pscustomobject] records, export them to CSV using parameter splatting, re-import with Import-Csv, and cast numeric columns back to [int] before summing.',
        },
      ],
      checkpoint:
        'Build a cross-platform PowerShell 7 script that scans a directory tree, groups files by extension with calculated MB columns, exports normalized CSV via splatting, and enforces Set-StrictMode -Version Latest.',
    },
    {
      level: 'core',
      title: 'Advanced functions, pipeline streaming, streams, errors, and JSON/REST',
      goal: 'Author reusable cmdlet-grade functions with typed parameter validation, streaming begin/process/end blocks, disciplined output streams, and reliable error handling.',
      lessons: [
        {
          id: 'advanced-functions-and-validation',
          title: 'Advanced functions: [CmdletBinding()], param(), and validation',
          summary:
            'Adding [CmdletBinding()] above a param() block upgrades a plain function into a first-class cmdlet supporting -Verbose, -Debug, -ErrorAction, and -OutVariable automatically. Constrain every input at the boundary with types and declarative attributes ([Parameter(Mandatory)], [ValidateRange], [ValidateSet], [ValidatePattern], [ValidateScript]) so invalid arguments fail cleanly with actionable diagnostics before the function body executes. Use ParameterSetName whenever flags are mutually exclusive.',
          topics: ['[CmdletBinding()] common parameters', '[Parameter(Mandatory, Position, ParameterSetName)]', 'ValidateRange, ValidateSet, ValidateNotNullOrEmpty', 'ValidateScript custom boundary checks', 'comment-based help (.SYNOPSIS, .EXAMPLE)'],
          snippet: {
            lang: 'powershell',
            code: 'function ConvertTo-Kilobytes {\n    [CmdletBinding()]\n    param(\n        [Parameter(Mandatory)]\n        [ValidateRange(0, [long]::MaxValue)]\n        [long]$Bytes\n    )\n    [math]::Round($Bytes / 1KB, 2)\n}',
            caption: 'Validation attributes enforce preconditions before a single line of business logic runs.',
          },
          practice:
            'Write an advanced function with two mutually exclusive ParameterSets (-Path vs -LiteralPath), ValidateSet for output units, and comment-based help verified by Get-Help.',
        },
        {
          id: 'pipeline-binding-begin-process-end',
          title: 'Streaming pipeline functions with begin, process, end, and clean',
          summary:
            'To accept upstream pipeline objects one at a time instead of stalling until every input finishes, mark parameters with ValueFromPipeline or ValueFromPipelineByPropertyName and place per-item logic inside a process {} block. Use begin {} for one-time setup (opening connections or initializing counters), end {} for final summaries, and clean {} (PowerShell 7.3+) for guaranteed resource disposal even if a downstream command like Select-Object -First 5 stops the pipeline early.',
          topics: ['ValueFromPipeline vs ValueFromPipelineByPropertyName', 'begin, process, end streaming lifecycle', 'clean {} block (PowerShell 7.3+) for early-stop cleanup', 'handling both pipeline and array-argument callers', 'streaming memory efficiency vs array buffering'],
          snippet: {
            lang: 'powershell',
            code: 'function Get-LineCount {\n    [CmdletBinding()]\n    param([Parameter(Mandatory, ValueFromPipeline)][System.IO.FileInfo]$File)\n    process {\n        $lines = [System.IO.File]::ReadLines($File.FullName) | Measure-Object | Select-Object -ExpandProperty Count\n        [pscustomobject]@{ Name = $File.Name; Lines = $lines }\n    }\n}',
            caption: 'Each FileInfo object streams through process {} immediately without waiting for the entire tree.',
          },
          practice:
            'Build an advanced function accepting FileInfo objects via both pipeline input and -Path array arguments, proving via Write-Verbose timestamps that items stream before upstream finishes.',
        },
        {
          id: 'six-output-streams-and-pollution',
          title: 'The six output streams and preventing Success-stream pollution',
          summary:
            'PowerShell routes output across six numbered streams: 1 Success (the data pipeline), 2 Error, 3 Warning, 4 Verbose, 5 Debug, and 6 Information (Write-Host / Write-Information). The #1 subtle bug in PowerShell functions is accidental Success-stream pollution: ANY uncaptured return value—such as ArrayList.Add($x) returning an integer index or New-Item emitting a DirectoryInfo—gets mixed straight into your function\'s returned objects. Capture unwanted results explicitly with $null = ... or [void], and send diagnostics to Write-Verbose or Write-Warning.',
          topics: ['streams 1..6 (Success, Error, Warning, Verbose, Debug, Info)', 'uncaptured expression output pollution bug', 'discarding values cleanly ($null = ... vs [void])', 'Write-Output vs Write-Verbose vs Write-Information', 'stream redirection (2>&1, 3>$null, *>&1)'],
          snippet: {
            lang: 'powershell',
            code: 'function New-WorkDir {\n    [CmdletBinding()]\n    param([string]$Path)\n    Write-Verbose "Creating $Path"\n    $null = New-Item -ItemType Directory -Path $Path -Force\n    [pscustomobject]@{ Path = $Path; Ready = $true }\n}',
            caption: 'Assigning New-Item to $null keeps the Success stream strictly limited to your clean PSCustomObject.',
          },
          practice:
            'Write a function that calls ArrayList.Add() and New-Item without discarding results, inspect the polluted return array with .GetType(), and clean it up using $null = and Write-Verbose.',
        },
        {
          id: 'error-handling-terminating-vs-nonterminating',
          title: 'Terminating vs non-terminating errors, try/catch, and ErrorAction',
          summary:
            'Most PowerShell cmdlets emit non-terminating errors by default so a failed file in a batch of 1,000 does not halt the pipeline—which means a plain try { Get-Item missing } catch { ... } NEVER enters catch! Pass -ErrorAction Stop on critical calls (or set $ErrorActionPreference = "Stop" inside scripts) to promote failures into catchable terminating exceptions, inspect typed exceptions with catch [System.IO.FileNotFoundException], and emit proper structured errors from your own functions via $PSCmdlet.WriteError or ThrowTerminatingError.',
          topics: ['non-terminating vs terminating error semantics', '-ErrorAction Stop and $ErrorActionPreference', 'typed catch [ExceptionType] and finally cleanup', 'inspecting $_ (ErrorRecord), $Error, Get-Error', '$PSCmdlet.WriteError vs ThrowTerminatingError'],
          snippet: {
            lang: 'powershell',
            code: 'try {\n    $cfg = Get-Content -LiteralPath "./config.json" -Raw -ErrorAction Stop | ConvertFrom-Json\n} catch [System.Management.Automation.ItemNotFoundException] {\n    Write-Warning "Config missing, falling back to defaults."\n    $cfg = [pscustomobject]@{ Retries = 3 }\n}',
            caption: '-ErrorAction Stop ensures missing files transfer control reliably into the typed catch block.',
          },
          practice:
            'Test Get-Item on a missing path inside try/catch with and without -ErrorAction Stop, then inspect the rich diagnostic output of Get-Error -Newest 1.',
        },
        {
          id: 'json-rest-apis-and-encoding',
          title: 'JSON serialization (-Depth), REST APIs, and UTF-8 encoding',
          summary:
            'ConvertTo-Json defaults to -Depth 2, silently replacing deeper nested objects with their .NET type name strings ("System.Collections.Hashtable")—always pass an explicit -Depth (such as -Depth 10) when serializing nested reports. Call HTTP JSON endpoints directly with Invoke-RestMethod (which deserializes JSON automatically into objects) or Invoke-WebRequest when you need status codes and response headers, using -SkipHttpErrorCheck when inspecting 4xx/5xx error payloads. Note that PowerShell 7 writes BOM-free UTF-8 by default, avoiding Windows PowerShell 5.1\'s notorious UTF-16/BOM surprises.',
          topics: ['ConvertTo-Json -Depth truncation trap', 'ConvertFrom-Json and -AsHashtable', 'Invoke-RestMethod vs Invoke-WebRequest', 'authentication headers and retry handling', 'UTF-8 without BOM in PowerShell 7'],
          snippet: {
            lang: 'powershell',
            code: '$report = [pscustomobject]@{\n    Service = "edge"\n    Checks  = @(@{ Name = "db"; Meta = @{ LatencyMs = 4 } })\n}\n$json = $report | ConvertTo-Json -Depth 6\n$roundTrip = $json | ConvertFrom-Json',
            caption: 'Specifying -Depth 6 preserves deeply nested Meta properties instead of stringifying them.',
          },
          practice:
            'Serialize a four-level nested object with default ConvertTo-Json versus -Depth 8, diff the JSON strings, and round-trip with ConvertFrom-Json.',
        },
        {
          id: 'collections-and-loop-performance',
          title: 'Eliminating O(n^2) array += traps with Generic List and foreach',
          summary:
            'Standard PowerShell arrays are fixed-size .NET arrays, so writing $results += $item inside a loop allocates a brand-new array and copies every prior element on every iteration—turning a 50,000-row task from milliseconds into minutes. Either assign directly from a foreach expression ($results = foreach ($x in $xs) { ... }), which streams efficiently into a dynamically grown list, or use [System.Collections.Generic.List[object]]::new() when you need explicit .Add()/.Remove() mutations.',
          topics: ['why $arr += $x is O(n^2) fixed-array reallocation', 'capturing $res = foreach ($x in $xs) { ... }', 'System.Collections.Generic.List[T]', 'Dictionary[string, object] case-sensitive lookups', 'avoiding Get-Content array-of-lines overhead with -Raw'],
          snippet: {
            lang: 'powershell',
            code: '$items = [System.Collections.Generic.List[pscustomobject]]::new()\nforeach ($i in 1..1000) {\n    $items.Add([pscustomobject]@{ Id = $i; Square = $i * $i })\n}\n$items.Count',
            caption: 'Generic List<T>.Add() runs in amortized O(1) and produces zero Success-stream output.',
          },
          practice:
            'Benchmark building 20,000 objects using $a += $obj versus [System.Collections.Generic.List[object]]::new() and $a = foreach (...) with Measure-Command.',
        },
      ],
      checkpoint:
        'Build an advanced streaming log-and-JSON reporting cmdlet using [CmdletBinding()], begin/process/end/clean blocks, Generic List accumulators, -ErrorAction Stop typed error handling, and explicit ConvertTo-Json -Depth.',
    },
    {
      level: 'advanced',
      title: 'ShouldProcess safety, .NET classes, scriptblocks, parallel runspaces, and remoting',
      goal: 'Ship safe idempotent automation with -WhatIf, leverage .NET classes and parallel runspaces, and orchestrate native CLIs and remote sessions cleanly.',
      lessons: [
        {
          id: 'shouldprocess-whatif-and-confirm',
          title: 'Safe mutations with SupportsShouldProcess, -WhatIf, and -Confirm',
          summary:
            'Operational scripts that delete files, rotate keys, or modify cloud resources should never require blind trust. Declaring [CmdletBinding(SupportsShouldProcess, ConfirmImpact = "Medium")] automatically adds -WhatIf and -Confirm parameters and propagates them down to nested cmdlets. Wrap every state-mutating action in if ($PSCmdlet.ShouldProcess($target, "Describe action")) so dry runs report exact planned changes while leaving disk and remote APIs completely untouched.',
          topics: ['SupportsShouldProcess and ConfirmImpact levels', '$PSCmdlet.ShouldProcess($target, $action)', 'automatic -WhatIf and -Confirm propagation', 'ShouldContinue for extra interactive confirmation', 'testing -WhatIf leaves fixtures untouched'],
          snippet: {
            lang: 'powershell',
            code: 'function Remove-StaleLog {\n    [CmdletBinding(SupportsShouldProcess)]\n    param([Parameter(Mandatory)][string]$Path)\n    if ($PSCmdlet.ShouldProcess($Path, "Delete stale log")) {\n        Remove-Item -LiteralPath $Path -ErrorAction Stop\n    }\n}',
            caption: 'Calling Remove-StaleLog ./old.log -WhatIf previews the operation with zero side effects.',
          },
          practice:
            'Write a folder-sync function guarded by ShouldProcess and verify that running with -WhatIf logs every planned creation/deletion while a directory hash remains unchanged.',
        },
        {
          id: 'classes-enums-and-dotnet-interop',
          title: 'PowerShell classes, enums, .NET BCL interop, and Add-Type',
          summary:
            'PowerShell 5+ supports native class and enum declarations for strongly typed domain models, custom validators, and DSC resources—remembering that class methods use explicit return statements (unlike functions!) and never emit uncaptured expressions. Tap directly into the entire .NET Base Class Library ([System.IO.Path], [System.Security.Cryptography.SHA256], [System.Diagnostics.Stopwatch]) whenever cmdlet wrappers are too slow, or compile small C# kernels on the fly with Add-Type.',
          topics: ['class constructors, typed properties, and methods', 'explicit return rule inside class methods', 'enum bit-flags ([Flags()])', 'calling .NET BCL static methods and generics', 'Add-Type for high-speed inline C# helpers'],
          snippet: {
            lang: 'powershell',
            code: 'class RateLimiter {\n    [int]$Limit\n    [int]$Used = 0\n    RateLimiter([int]$limit) { $this.Limit = $limit }\n    [bool] TryAcquire() {\n        if ($this.Used -ge $this.Limit) { return $false }\n        $this.Used++; return $true\n    }\n}',
            caption: 'Inside class methods, only explicit return statements emit values—eliminating stream pollution.',
          },
          practice:
            'Build a PowerShell class wrapping [System.Diagnostics.Stopwatch] and [System.Security.Cryptography.SHA256]::HashData to benchmark hashing a directory of files.',
        },
        {
          id: 'scriptblocks-closures-and-scopes',
          title: 'Scriptblocks, lexical scopes, closures, and dynamic completers',
          summary:
            'Scriptblocks ({ param($x) ... }) are first-class executable values invoked with the call operator (& $sb) in a child scope or dot-sourced (. $sb) in the current scope. Understand PowerShell\'s dynamic scoping (child scopes can READ parent locals, while writes create a new child local unless prefixed with $script: or captured via .GetNewClosure()) to avoid confusing state bugs. Use scriptblocks with Register-ArgumentCompleter to add rich tab completion to your CLI tools.',
          topics: ['first-class scriptblocks { param(...) ... }', 'call operator (&) vs dot-sourcing (.)', 'dynamic scoping vs .GetNewClosure()', 'scope modifiers ($local:, $script:, $global:)', 'Register-ArgumentCompleter custom tab completion'],
          snippet: {
            lang: 'powershell',
            code: 'function New-Multiplier([int]$Factor) {\n    return { param([int]$x) $x * $Factor }.GetNewClosure()\n}\n$triple = New-Multiplier 3\n& $triple 14 # 42',
            caption: '.GetNewClosure() captures $Factor lexically so the scriptblock stays independent after returning.',
          },
          practice:
            'Write a scriptblock-based retry helper Invoke-WithRetry -ScriptBlock { ... } -MaxAttempts 3 that implements exponential backoff and forwards structured errors.',
        },
        {
          id: 'parallel-runspaces-and-threadjobs',
          title: 'Parallelism with ForEach-Object -Parallel, ThreadJobs, and RunspacePools',
          summary:
            'PowerShell 7 introduces lightweight in-process concurrency via ForEach-Object -Parallel -ThrottleLimit N and Start-ThreadJob, running scriptblocks concurrently across separate .NET runspaces without the massive startup penalty of process-based Start-Job. Pass parent variables read-only with $using:var, never mutate plain hashtables or lists from multiple runspaces simultaneously (use [System.Collections.Concurrent.ConcurrentDictionary] or collect emitted output objects cleanly), and throttle concurrency to avoid saturating disk or remote APIs.',
          topics: ['ForEach-Object -Parallel and -ThrottleLimit', '$using: variable passing into runspaces', 'thread safety with ConcurrentDictionary / ConcurrentBag', 'Start-ThreadJob vs process-based Start-Job', 'RunspacePool for custom worker pools'],
          snippet: {
            lang: 'powershell',
            code: '$files = Get-ChildItem -File\n$hashes = $files | ForEach-Object -ThrottleLimit 4 -Parallel {\n    $h = Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256\n    [pscustomobject]@{ Name = $_.Name; Hash = $h.Hash }\n}',
            caption: 'Each parallel runspace computes SHA-256 independently and emits thread-safe result objects.',
          },
          practice:
            'Hash 200 files sequentially and via ForEach-Object -Parallel with ThrottleLimit 2, 4, and 8, confirming identical sorted hashes and comparing wall times.',
        },
        {
          id: 'remoting-ssh-winrm-and-clixml',
          title: 'Cross-platform SSH/WinRM Remoting and CLIXML deserialization',
          summary:
            'PowerShell Remoting executes commands concurrently across fleets of Linux or Windows servers via New-PSSession (-HostName for OpenSSH, -ComputerName for WinRM) and Invoke-Command -Session $sessions -ThrottleLimit 32. Because objects travel over the wire as CLIXML, returned objects arrive as Deserialized.* property bags stripped of live .NET methods—so always call live methods on the remote side inside Invoke-Command before returning lightweight summary objects.',
          topics: ['SSH remoting (New-PSSession -HostName) vs WinRM', 'fan-out Invoke-Command -ThrottleLimit', '$using: local parameter marshaling to remotes', 'CLIXML serialization and Deserialized.* property bags', 'Just Enough Administration (JEA) constrained endpoints'],
          practice:
            'Serialize a live Process object via Export-Clixml and re-import it with Import-Clixml, comparing Get-Member before and after to observe which methods vanish across remoting boundaries.',
        },
        {
          id: 'native-commands-quoting-and-exit-codes',
          title: 'Native CLI interoperability: quoting, stderr, and $LASTEXITCODE',
          summary:
            'Real automation mixes PowerShell cmdlets with native binaries like git, docker, jq, and rg. Native binaries do not throw PowerShell exceptions on non-zero exit codes unless $PSNativeCommandUseErrorActionPreference = $true (PowerShell 7.4+); always check $LASTEXITCODE explicitly after invoking external tools. Understand $PSNativeCommandArgumentPassing ("Standard" in PS 7.3+ fixes legacy embedded-quote bugs) and remember that merging stderr with 2>&1 wraps native error lines in ErrorRecord objects.',
          topics: ['checking $LASTEXITCODE reliably after native tools', '$PSNativeCommandUseErrorActionPreference (PS 7.4+)', '$PSNativeCommandArgumentPassing quoting behavior', 'handling stderr (2>&1 ErrorRecord caveat)', 'parsing JSON outputs cleanly from native CLIs'],
          snippet: {
            lang: 'powershell',
            code: '$PSNativeCommandUseErrorActionPreference = $true\n$branch = git rev-parse --abbrev-ref HEAD\nif ($LASTEXITCODE -ne 0) { throw "git failed with exit $LASTEXITCODE" }\n$branch.Trim()',
            caption: 'Explicitly checking $LASTEXITCODE (or enabling native error preference) prevents silent CLI failures.',
          },
          practice:
            'Write a wrapper function around git status --porcelain=v2 that parses structured file states into [pscustomobject] records and throws cleanly when invoked outside a git repository.',
        },
      ],
      checkpoint:
        'Build a parallel, ShouldProcess-enabled repository and file-integrity auditor combining ForEach-Object -Parallel, native git CLI exit-code checks, custom PowerShell classes, and -WhatIf verification.',
    },
    {
      level: 'expert',
      title: 'Module architecture, Pester v5, AST tooling, ETS views, and .NET binary cmdlets',
      goal: 'Package tested cross-platform modules with Pester v5 and PSScriptAnalyzer, build AST linters and custom ETS format views, and profile or compile binary C# cmdlets.',
      lessons: [
        {
          id: 'module-architecture-and-manifests',
          title: 'Production modules: .psm1, .psd1 manifests, and PSResourceGet',
          summary:
            'Package reusable automation as a proper module directory containing a root .psm1 loader and a .psd1 manifest generated with New-ModuleManifest. Always list exported functions explicitly in FunctionsToExport (never FunctionsToExport = "*") so PowerShell\'s module auto-loading index stays instant without executing your module on startup, keep internal helpers private, and publish versioned releases via Microsoft.PowerShell.PSResourceGet to PSGallery or private NuGet feeds.',
          topics: ['Public/ and Private/ module layout', '.psd1 manifest metadata and RequiredModules', 'explicit FunctionsToExport vs "*" performance penalty', 'Export-ModuleMember and module scope isolation', 'PSResourceGet (Find/Install/Publish-PSResource)'],
          practice:
            'Create a versioned module with separate Public/ and Private/ functions, an explicit .psd1 manifest, and verify in a clean pwsh -NoProfile session that only public functions are exported.',
        },
        {
          id: 'pester-v5-and-psscriptanalyzer',
          title: 'Automated testing with Pester v5 and PSScriptAnalyzer CI gates',
          summary:
            'Pester v5 structures executable specs with Describe, Context, It, and Should assertions, running in two distinct phases: Discovery (scans blocks) and Run (executes tests)—putting setup code outside BeforeAll/BeforeEach is the most common v5 migration bug! Isolate filesystem tests with TestDrive:, stub external commands with Mock and Should -Invoke, and pair Pester with PSScriptAnalyzer (Invoke-ScriptAnalyzer -Severity Error,Warning) in CI to enforce style and security rules automatically.',
          topics: ['Pester v5 Discovery vs Run phase rules', 'BeforeAll, BeforeEach, Describe, Context, It', 'Mock, InModuleScope, and Should -Invoke', 'TestDrive: isolated temporary filesystem', 'PSScriptAnalyzer custom settings and CI gating'],
          snippet: {
            lang: 'powershell',
            code: 'Describe "ConvertTo-Kilobytes" {\n    It "converts exact kibibytes" {\n        ConvertTo-Kilobytes -Bytes 2048 | Should -Be 2\n    }\n    It "rejects negative sizes" {\n        { ConvertTo-Kilobytes -Bytes -1 } | Should -Throw\n    }\n}',
            caption: 'Pester v5 tests assert both return values and terminating exception behavior cleanly.',
          },
          practice:
            'Write a Pester v5 test suite using BeforeAll, TestDrive:, and Mock for a module function, then run Invoke-ScriptAnalyzer across the whole module until zero warnings remain.',
        },
        {
          id: 'binary-cmdlets-in-csharp',
          title: 'Compiled C# binary cmdlets with System.Management.Automation',
          summary:
            'When a module needs millisecond startup, tight parsing loops, async HTTP streaming, or complex third-party NuGet dependencies, implement compiled binary cmdlets in C# referencing PowerShellStandard.Library or System.Management.Automation. Subclass PSCmdlet, override BeginProcessing/ProcessRecord/EndProcessing, emit results via WriteObject(obj), and expose them seamlessly alongside script functions inside a single .psd1 module.',
          topics: ['PSCmdlet vs Cmdlet base classes', 'BeginProcessing, ProcessRecord, EndProcessing', 'WriteObject, WriteVerbose, WriteError from C#', 'hybrid script + compiled DLL module packaging', 'AssemblyLoadContext isolation for conflicting NuGet deps'],
          practice:
            'Scaffold a minimal C# class library targeting net8.0 with one PSCmdlet subclass, build the DLL, Import-Module it into pwsh, and benchmark it against an equivalent script function.',
        },
        {
          id: 'ast-metaprogramming-and-linters',
          title: 'Inspecting and analyzing code with the PowerShell AST Parser',
          summary:
            'PowerShell exposes its own full compiler parser directly in runtime via [System.Management.Automation.Language.Parser]::ParseFile and ParseInput, producing a strongly typed Abstract Syntax Tree (AST). Walk AST nodes using $ast.FindAll({ $args[0] -is [CommandAst] }, $true) to build custom static analyzers, dependency graph extractors, secret scanners, or safe code-refactoring tools—far more accurate than regexes on nested strings and comments.',
          topics: ['[Language.Parser]::ParseFile / ParseInput', 'CommandAst, FunctionDefinitionAst, VariableExpressionAst', '$ast.FindAll() predicate tree traversal', 'building custom PSScriptAnalyzer AST rules', 'detecting unsafe patterns (Invoke-Expression, plaintext secrets)'],
          snippet: {
            lang: 'powershell',
            code: '$tokens = $null; $errors = $null\n$ast = [System.Management.Automation.Language.Parser]::ParseFile("./script.ps1", [ref]$tokens, [ref]$errors)\n$calls = $ast.FindAll({ $args[0] -is [System.Management.Automation.Language.CommandAst] }, $true)\n$calls | ForEach-Object { $_.GetCommandName() } | Sort-Object -Unique',
            caption: 'The built-in Parser AST extracts every invoked command reliably, ignoring comments and string literals.',
          },
          practice:
            'Build an AST static checker that scans a folder of .ps1 files and reports every Invoke-Expression call, alias usage, or unparameterized $arr += loop with exact file and line numbers.',
        },
        {
          id: 'ets-types-and-format-ps1xml',
          title: 'Extended Type System (ETS): .types.ps1xml and .format.ps1xml',
          summary:
            'PowerShell\'s Extended Type System decouples an object\'s data contract from its terminal presentation. Tag your returned [pscustomobject] records with a custom PSTypeName = "MyModule.AuditRow", attach computed ScriptProperty helpers in .types.ps1xml, and ship a .format.ps1xml view defining clean default table columns and $PSStyle ANSI color highlights—so users get crisp tables interactively while still piping raw typed objects into ConvertTo-Json or Export-Csv.',
          topics: ['PSTypeName custom type tagging', '.format.ps1xml table/list/wide view definitions', '.types.ps1xml ScriptProperty and DefaultDisplayPropertySet', '$PSStyle ANSI terminal formatting safely', 'Update-FormatData and Update-TypeData loading'],
          practice:
            'Tag a module\'s output objects with a custom PSTypeName and write a .format.ps1xml view showing four concise columns by default while preserving all ten raw properties in Select-Object *.',
        },
        {
          id: 'profiling-dlr-and-pipeline-internals',
          title: 'Engine internals, pipeline vs foreach overhead, and profiling',
          summary:
            'Under the hood, PowerShell parses scripts into an AST, compiles them into .NET Dynamic Language Runtime (DLR) expression trees, and JIT-compiles hot functions via .NET RyuJIT. Understand the performance hierarchy: raw foreach ($x in $xs) and .NET methods ([System.IO.File]::ReadLines) run 5–20x faster than piping millions of scalars through ForEach-Object, while pipelines win on low memory residency for huge streams. Measure hotspots with Measure-Command, PSProfiler, and [System.GC]::GetTotalMemory($false).',
          topics: ['AST -> DLR Expression Trees -> .NET JIT pipeline', 'foreach statement vs .ForEach() method vs ForEach-Object', 'streaming [System.IO.File]::ReadLines vs Get-Content', 'Measure-Command and PSProfiler line-by-line profiling', 'reducing .NET GC allocations in high-volume loops'],
          practice:
            'Benchmark counting matching lines in a 100 MB log file using Get-Content | Where-Object, Get-Content -ReadCount 1000, Select-String, and [System.IO.File]::ReadLines, recording both time and memory.',
        },
      ],
      checkpoint:
        'Ship a cross-platform PowerShell 7 module with explicit .psd1 manifest, custom .format.ps1xml views, AST-based self-lint checks, full Pester v5 test/mock coverage, and a Measure-Command performance benchmark.',
    },
  ],
  projects: [
    {
      id: 'object-property-cataloger',
      title: 'Interactive .NET object and file-type property explorer',
      level: 'foundation',
      pitch:
        'Build a script that inspects files, directories, processes, and dates using Get-Member to generate a clean comparison catalog of their .NET TypeNames, readable properties, and method signatures. Practice filtering left and formatting right without corrupting pipeline objects.',
      skills: ['Get-Member introspection', 'Select-Object and Group-Object', 'Set-StrictMode'],
      milestones: [
        'Inspect mixed FileInfo and DirectoryInfo streams and group members by MemberType',
        'Emit uniform [pscustomobject] summary records without calling Format-* mid-pipeline',
        'Export the catalog cleanly to CSV via parameter splatting and verify round-trip import',
      ],
    },
    {
      id: 'disk-usage-hotspot-report',
      title: 'Directory storage analyzer with calculated MB and age buckets',
      level: 'foundation',
      pitch:
        'Scan a project directory tree to rank the largest files and summarize disk usage by file extension and modification age bucket. Practice calculated properties, $null-on-the-left guards, and deterministic numeric sorting.',
      skills: ['Where-Object and Sort-Object', 'calculated properties', 'hashtables and splatting'],
      milestones: [
        'Group files by extension and calculate total megabytes and average size per group',
        'Classify files into age buckets (<7d, 7-30d, >30d) using clean switch expressions',
        'Handle empty folders and inaccessible paths gracefully without terminating crashes',
      ],
    },
    {
      id: 'streaming-log-parser-cmdlet',
      title: 'Streaming structured log parser advanced function',
      level: 'core',
      pitch:
        'Author a cmdlet-grade ConvertFrom-AppLog function using [CmdletBinding()], begin/process/end/clean blocks, and ValueFromPipeline to stream raw log files into typed [pscustomobject] records with parsed [datetime] timestamps and severity enums. Keep the Success stream strictly free of diagnostic noise.',
      skills: ['[CmdletBinding()] and validation', 'begin/process/end streaming', 'regex -match and $Matches'],
      milestones: [
        'Accept file paths via both pipeline input and -LiteralPath parameter arrays',
        'Emit cleanly typed log objects while routing parse warnings to Write-Warning/Write-Verbose',
        'Prove streaming execution with Select-Object -First 10 on a multi-megabyte log fixture',
      ],
    },
    {
      id: 'github-release-dashboard',
      title: 'REST API repository health and release dashboard CLI',
      level: 'core',
      pitch:
        'Query public REST endpoints with Invoke-RestMethod and paginate responses cleanly into normalized multi-level JSON/CSV reports using Generic List accumulators. Handle HTTP rate limits and 404 failures reliably via -ErrorAction Stop typed catch blocks.',
      skills: ['Invoke-RestMethod and JSON -Depth', 'try/catch error handling', 'Generic List<T>'],
      milestones: [
        'Fetch repository metadata and latest release info with explicit timeout and error handling',
        'Serialize nested summary reports with ConvertTo-Json -Depth 8 and verify round-trip fidelity',
        'Compare [List[object]]::new() collection speed against += on 10,000 synthetic API records',
      ],
    },
    {
      id: 'asset-inventory-reconciler',
      title: 'Multi-folder structured asset inventory and diff tool',
      level: 'core',
      pitch:
        'Scan multiple asset directories into uniform [pscustomobject] snapshots stored as JSON/CSV, then compare two snapshots to report added, removed, and size-changed files with exact metadata diffs. Enforce strict parameter validation on all inputs.',
      skills: ['[pscustomobject] schemas', 'Compare-Object and hashtables', 'ValidateScript / ParameterSets'],
      milestones: [
        'Generate deterministic sorted inventory snapshots keyed by normalized relative path',
        'Compute O(n) hashtable-indexed diffs highlighting added, deleted, and modified assets',
        'Support both JSON and CSV snapshot formats via mutually exclusive ParameterSets',
      ],
    },
    {
      id: 'parallel-sha256-deduper',
      title: 'Parallel SHA-256 duplicate-file detector with runspaces',
      level: 'advanced',
      pitch:
        'Find duplicate files across huge trees by grouping size collisions first and hashing only candidates concurrently via ForEach-Object -Parallel -ThrottleLimit. Prove deterministic results matching a sequential baseline with zero race conditions.',
      skills: ['ForEach-Object -Parallel', '$using: and thread safety', 'SHA-256 .NET / Get-FileHash'],
      milestones: [
        'Pre-filter unique file sizes so zero I/O is wasted hashing singleton files',
        'Hash size-matched candidate groups concurrently with configurable -ThrottleLimit',
        'Benchmark 1 vs 4 vs 8 runspaces and confirm bit-identical duplicate clusters',
      ],
      stretch: 'Add a -RemoveDuplicates switch guarded by SupportsShouldProcess (-WhatIf / -Confirm).',
    },
    {
      id: 'shouldprocess-workspace-provisioner',
      title: 'Idempotent workspace provisioner with -WhatIf and native git checks',
      level: 'advanced',
      pitch:
        'Build a developer environment bootstrapper that creates folder layouts, symlinks dotfiles, and clones or updates git repositories using explicit $LASTEXITCODE guards and SupportsShouldProcess. Confirm running twice is idempotent and -WhatIf mutates nothing.',
      skills: ['SupportsShouldProcess (-WhatIf)', 'native CLI $LASTEXITCODE', 'PowerShell classes'],
      milestones: [
        'Model desired workspace entries with a typed PowerShell class and enum status states',
        'Guard every filesystem and git mutation with $PSCmdlet.ShouldProcess()',
        'Verify -WhatIf leaves test fixtures untouched and second runs report zero changes',
      ],
    },
    {
      id: 'git-worktree-helper-module',
      title: 'Interactive git helper with custom argument completers',
      level: 'advanced',
      pitch:
        'Wrap native git commands into object-emitting PowerShell functions such as Get-GitBranchStatus and Switch-GitWorktree with strict stderr and $LASTEXITCODE guards. Add live tab completion for active branches and worktrees using Register-ArgumentCompleter.',
      skills: ['Register-ArgumentCompleter', 'native CLI interop', 'scriptblocks and closures'],
      milestones: [
        'Parse git branch/worktree porcelain output into strongly typed [pscustomobject] records',
        'Register dynamic tab completers suggesting active branch and worktree names',
        'Handle non-git directories and non-zero git exit codes with clean terminating errors',
      ],
    },
    {
      id: 'ast-script-auditor-module',
      title: 'PowerShell AST security & performance linter module',
      level: 'expert',
      pitch:
        'Build and package a full PowerShell module with .psd1 manifest and custom .format.ps1xml views that uses [Language.Parser]::ParseFile to scan repositories for += array loops, Invoke-Expression, missing -Depth on ConvertTo-Json, and unquoted aliases. Back every rule with Pester v5 specs.',
      skills: ['PowerShell AST Parser', '.psd1/.format.ps1xml packaging', 'Pester v5 and PSScriptAnalyzer'],
      milestones: [
        'Implement five AST rules reporting exact file, line, column, severity, and remediation advice',
        'Attach custom PSTypeName and .format.ps1xml colorized table views via $PSStyle',
        'Achieve 100% Pester v5 rule test coverage and zero PSScriptAnalyzer warnings in a fresh pwsh session',
      ],
    },
    {
      id: 'hybrid-binary-config-drift-engine',
      title: 'Cross-platform configuration drift engine with Pester mocks & binary cmdlet',
      level: 'expert',
      pitch:
        'Deliver a production-grade drift detector comparing desired JSON/YAML state against observed host state across Linux and Windows adapters, accelerated by a compiled C# PSCmdlet diff kernel. Validate every edge case with Pester v5 mocks and Measure-Command benchmarks.',
      skills: ['C# binary PSCmdlet', 'cross-platform module adapters', 'Pester v5 mocking and profiling'],
      milestones: [
        'Define a uniform PSTypeName drift schema with nested path diffs and platform adapters',
        'Implement a compiled C# PSCmdlet for fast recursive tree comparison packaged inside the module',
        'Mock platform probes in Pester v5 and publish Measure-Command script vs binary benchmarks',
      ],
    },
  ],
  books: [
    {
      title: 'Learn PowerShell in a Month of Lunches (4th Edition)',
      author: 'Travis Plunk, James Petty, Tyler Leonhardt, Don Jones, and Jeffery Hicks',
      kind: 'book',
      note: 'Updated for cross-platform PowerShell 7; the gold standard for mastering pipelines, discovery, and core idioms.',
    },
    {
      title: 'PowerShell in Action (3rd Edition)',
      author: 'Bruce Payette and Richard Siddaway',
      kind: 'book',
      note: 'Written by PowerShell\'s co-designer; deep coverage of the language grammar, ETS, scoping, classes, and engine internals.',
    },
    {
      title: 'Learn PowerShell Scripting in a Month of Lunches (2nd Edition)',
      author: 'Don Jones and Jeffery Hicks',
      kind: 'book',
      note: 'Practical toolmaking guide covering advanced functions, modules, error handling, Pester testing, and formatting views.',
    },
    {
      title: 'PowerShell for Sysadmins',
      author: 'Adam Bertram',
      kind: 'book',
      note: 'Project-focused operational automation guide covering APIs, parsing, testing, and production scripts.',
    },
  ],
  resources: [
    {
      title: 'Microsoft PowerShell Documentation',
      kind: 'docs',
      url: 'https://learn.microsoft.com/en-us/powershell/',
      free: true,
      note: 'Official reference for PowerShell 7 cmdlets, conceptual about_* topics, module authoring, and SDK guides.',
    },
    {
      title: 'Pester Official Documentation',
      kind: 'docs',
      url: 'https://pester.dev/docs/quick-start',
      free: true,
      note: 'Authoritative guide to Pester v5 discovery/run phases, assertions, mocking, and code coverage.',
    },
    {
      title: 'PowerShell Gallery',
      kind: 'tool',
      url: 'https://www.powershellgallery.com/',
      free: true,
      note: 'Central repository for community and official PowerShell modules including PSScriptAnalyzer and Pester.',
    },
    {
      title: 'PSScriptAnalyzer',
      kind: 'tool',
      url: 'https://github.com/PowerShell/PSScriptAnalyzer',
      free: true,
      note: 'Official static code checker and formatter for PowerShell scripts and modules.',
    },
    {
      title: 'PSKoans',
      kind: 'practice',
      url: 'https://github.com/vexx32/PSKoans',
      free: true,
      note: 'Interactive Pester-driven koans teaching PowerShell types, pipelines, operators, and cmdlet design.',
    },
  ],
}
