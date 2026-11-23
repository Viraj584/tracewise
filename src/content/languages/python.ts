import type { Language } from '../schema'

export const language: Language = {
  id: 'python',
  name: 'Python',
  family: 'scripting',
  year: 1991,
  creators: 'Guido van Rossum',
  paradigms: ['object-oriented', 'procedural', 'functional', 'imperative'],
  typing: 'dynamic, strong, gradual (type hints)',
  usedFor: ['backend services and APIs', 'data engineering and machine learning', 'automation and DevOps tooling', 'scientific computing'],
  tagline: 'Turn ideas into clean, testable tools by mastering Python\'s object model, protocols, and ecosystem.',
  hello: {
    lang: 'python',
    code: 'print("Hello from Python")',
  },
  visual: 'memory-stack-heap',
  related: ['javascript', 'ruby', 'julia', 'rust', 'c'],
  stages: [
    {
      level: 'foundation',
      title: 'REPL, object references, core containers, and control flow',
      goal: 'Run isolated Python scripts, predict reference-aliasing behavior, and transform text and files cleanly with built-in types.',
      lessons: [
        {
          id: 'repl-uv-and-names-vs-objects',
          title: 'The REPL, virtual environments, and names versus objects',
          summary:
            'In Python, variables are not memory boxes—they are names bound to heap objects. Assigning b = a binds both names to the same object, so mutating a shared list through b immediately changes what a observes, whereas rebinding a = [9] only moves the label. Always isolate dependencies inside a virtual environment (python -m venv or uv venv), use repr() to reveal hidden whitespace or quotes while debugging, and reserve is for None checks while using == for value equality.',
          topics: ['names as object references', 'aliasing vs copying (list.copy, copy.deepcopy)', 'is identity vs == equality', 'repr() vs str() in the REPL', 'isolated environments with venv / uv'],
          snippet: {
            lang: 'python',
            code: 'a = [1, 2]\nb = a           # alias to same list\nc = a.copy()    # shallow copy\nb.append(3)\nassert a == [1, 2, 3] and c == [1, 2]\nassert a is b and a is not c',
            caption: 'Assignment binds a name to an existing object; use .copy() when independent mutation is required.',
          },
          practice:
            'In the Python REPL, inspect id() and repr() on shared lists, nested lists with shallow copy vs copy.deepcopy, and strings containing tabs and newlines.',
        },
        {
          id: 'strings-fstrings-and-slicing',
          title: 'Unicode strings, bytes, slicing, and f-string formatting',
          summary:
            'Python str stores immutable sequences of Unicode code points, while bytes stores raw 8-bit octets—always decode bytes at input boundaries and encode str at output boundaries with explicit UTF-8. Slicing (text[start:stop:step]) uses half-open intervals and supports negative offsets from the end. Because strings are immutable, repeated s += chunk inside a large loop copies the entire string each iteration; collect pieces in a list and finish with "".join(parts).',
          topics: ['str (Unicode) vs bytes (raw octets)', 'half-open slicing [start:stop:step]', 'f-strings and format specifiers (f"{x:.2f}", f"{x=}")', '"".join() vs O(n^2) string concatenation', 'str.split, strip, partition, removeprefix'],
          snippet: {
            lang: 'python',
            code: 'raw = b"temp=23.456\\n"\nline = raw.decode("utf-8").strip()\nkey, _, val = line.partition("=")\nprint(f"{key}: {float(val):.1f} C")  # temp: 23.5 C',
            caption: 'str.partition splits on the first delimiter cleanly without raising IndexError.',
          },
          practice:
            'Write a script that decodes UTF-8 log lines, normalizes whitespace, extracts key=value fields using str.partition, and formats an aligned table with f-string width specifiers.',
        },
        {
          id: 'lists-tuples-dicts-and-sets',
          title: 'Built-in containers: list, tuple, dict, and set',
          summary:
            'Choosing the right built-in container solves most Python performance bugs before they start: lists are contiguous dynamic arrays (O(1) append/index, O(n) membership), tuples are immutable records usable as dictionary keys, and dicts and sets are hash tables giving O(1) average lookup. Since Python 3.7, dicts preserve insertion order guaranteed by the language spec. Reach for collections.Counter and defaultdict(list) instead of hand-rolled key-initialization boilerplate, and remember mutable objects like lists cannot be hashed.',
          topics: ['list dynamic array tradeoffs', 'tuple immutability and unpacking', 'dict insertion order and .get / .setdefault', 'set O(1) membership and algebra (|, &, -)', 'collections.Counter and defaultdict'],
          snippet: {
            lang: 'python',
            code: 'from collections import Counter\n\nwords = ["bus", "pin", "bus", "clk", "pin", "bus"]\ncounts = Counter(words)\nfor word, n in counts.most_common(2):\n    print(f"{word}: {n}")',
            caption: 'Counter counts hashable items in C speed and exposes .most_common() out of the box.',
          },
          practice:
            'Benchmark x in items over 100,000 integers using a list versus a set, then build a deterministic word-frequency counter using collections.Counter and sorted ties.',
        },
        {
          id: 'control-flow-iteration-and-comprehensions',
          title: 'Iteration idioms, comprehensions, and structural pattern matching',
          summary:
            'Idiomatic Python loops directly over elements rather than range(len(xs)), pairing enumerate() for indices and zip(a, b, strict=True) to catch mismatched lengths instead of silently truncating. Comprehensions build lists, dicts, and sets concisely and faster than manual append loops, though any comprehension nested more than two levels belongs in a readable helper function. Python 3.10+ match/case statements destructure nested sequences and mappings cleanly without long elif chains.',
          topics: ['truthiness rules (None, 0, "", [])', 'enumerate() and zip(..., strict=True)', 'list, dict, and set comprehensions', 'match / case structural pattern matching', 'for ... else loop completion clause'],
          snippet: {
            lang: 'python',
            code: 'names = ["vcc", "gnd", "sda"]\nvolts = [3.3, 0.0, 3.3]\nhigh_pins = [\n    f"{idx}:{name}"\n    for idx, (name, v) in enumerate(zip(names, volts, strict=True))\n    if v > 0.5\n]',
            caption: 'zip(..., strict=True) fails loudly if parallel sequences ever drift out of sync.',
          },
          practice:
            'Write a command router using match/case that parses tokenized CLI commands like ["set", key, val] and ["get", key], rejecting malformed shapes with helpful usage messages.',
        },
        {
          id: 'functions-arguments-and-mutable-defaults',
          title: 'Functions, parameter kinds, LEGB scope, and mutable defaults',
          summary:
            'Python resolves names using the LEGB rule (Local, Enclosing, Global, Built-in) and supports positional-only (/), keyword-only (*), *args, and **kwargs parameters to design crisp APIs. One of Python\'s most notorious traps is writing def append_item(x, bucket=[]): default values are evaluated once when def runs, not on each call, so every caller silently shares and mutates the same list. Always default mutable parameters to None and allocate a fresh container inside the function body.',
          topics: ['def, return, docstrings', 'positional-only (/) and keyword-only (*) params', '*args and **kwargs forwarding', 'LEGB scope and nonlocal', 'the mutable default argument bug (None sentinel)'],
          snippet: {
            lang: 'python',
            code: 'def record(reading: float, *, bucket: list[float] | None = None) -> list[float]:\n    if bucket is None:\n        bucket = []\n    bucket.append(reading)\n    return bucket',
            caption: 'Using None as the default sentinel ensures every call receives its own fresh list.',
          },
          practice:
            'Reproduce the mutable default bug intentionally in a small script, inspect fn.__defaults__, and fix it with a None sentinel plus keyword-only configuration flags.',
        },
        {
          id: 'files-pathlib-and-exceptions',
          title: 'Pathlib, context-managed I/O, and exception chaining',
          summary:
            'Use pathlib.Path instead of raw string concatenation for portable paths, and always open files with a with statement and explicit encoding="utf-8" so handles close deterministically even when exceptions fire. Catch the narrowest exception you can actually handle—never write a bare except: that accidentally swallows KeyboardInterrupt or SystemExit. When translating a low-level error into a domain exception, use raise ConfigError("...") from err to preserve the full root-cause traceback.',
          topics: ['pathlib.Path joins, glob, read_text', 'with statement and explicit encoding="utf-8"', 'try / except / else / finally flow', 'exception chaining (raise ... from err)', 'why bare except: hides bugs and Ctrl-C'],
          snippet: {
            lang: 'python',
            code: 'from pathlib import Path\n\ndef load_port(path: Path) -> int:\n    try:\n        return int(path.read_text(encoding="utf-8").strip())\n    except ValueError as err:\n        raise RuntimeError(f"invalid port in {path}") from err',
            caption: 'raise ... from err attaches domain context without erasing the original ValueError.',
          },
          practice:
            'Write a utility using pathlib.Path.rglob that scans a folder of UTF-8 text files, flags unreadable or non-UTF-8 files with chained custom exceptions, and summarizes line counts.',
        },
      ],
      checkpoint:
        'Build a command-line log analyzer that reads UTF-8 files via pathlib and with blocks, tallies severity counts and unique error messages using Counter, formats aligned f-string tables, and handles bad input paths cleanly.',
    },
    {
      level: 'core',
      title: 'Protocols, generators, gradual typing, and pytest workflows',
      goal: 'Build multi-module Python packages using dataclasses, lazy generators, decorators, strict static type checking, and automated pytest suites.',
      lessons: [
        {
          id: 'dataclasses-enums-and-collections',
          title: 'Dataclasses, Enums, and stdlib data structures',
          summary:
            'Instead of passing cryptic tuples or untyped dicts around an application, model domain records with @dataclass(frozen=True, slots=True), which generates __init__, __repr__, value equality, and hashability while cutting per-instance memory. Use Enum or StrEnum for finite states instead of magic strings, and reach for collections.deque whenever you need O(1) appends and pops from both ends—calling list.pop(0) shifts every remaining element in O(n) time.',
          topics: ['@dataclass(frozen=True, slots=True)', 'field(default_factory=list)', 'Enum and StrEnum for finite states', 'collections.deque vs list.pop(0)', 'heapq, bisect, and itertools'],
          snippet: {
            lang: 'python',
            code: 'from dataclasses import dataclass\nfrom enum import StrEnum\n\nclass Level(StrEnum):\n    INFO = "info"\n    ERROR = "error"\n\n@dataclass(frozen=True, slots=True)\nclass Event:\n    level: Level\n    message: str',
            caption: 'frozen=True makes Event hashable and safe as a dict key; slots=True removes per-instance __dict__.',
          },
          practice:
            'Model a priority task queue using @dataclass(frozen=True, order=True), StrEnum priorities, and heapq, verifying deterministic ordering on tied priorities.',
        },
        {
          id: 'iterators-and-generators',
          title: 'Iterators, generators, yield from, and lazy pipelines',
          summary:
            'A generator function suspends its stack frame at each yield and resumes on the next item, letting you chain parsing, filtering, and aggregation over multi-gigabyte logs in constant O(1) memory. Use yield from to delegate cleanly to sub-iterators or recursive directory walks, and combine generators with itertools.islice, chain, and batched. Remember that iterators are single-pass stateful objects: iterating over a generator a second time silently produces zero items.',
          topics: ['__iter__ and __next__ protocol', 'generator functions and yield from', 'generator expressions vs list comprehensions', 'itertools (islice, groupby, batched)', 'single-pass exhaustion pitfall'],
          snippet: {
            lang: 'python',
            code: 'from collections.abc import Iterator\nfrom pathlib import Path\n\ndef error_lines(path: Path) -> Iterator[str]:\n    with path.open(encoding="utf-8") as fh:\n        for line in fh:\n            if "ERROR" in line:\n                yield line.rstrip("\\n")',
            caption: 'Lazy file iteration processes arbitrarily large logs without loading the file into RAM.',
          },
          practice:
            'Chain three generator functions (read lines -> parse CSV rows -> filter anomalies) over a 1-million-row synthetic file and measure peak RSS memory against a list-based version.',
        },
        {
          id: 'decorators-closures-and-functools',
          title: 'Closures, decorators, and the functools toolkit',
          summary:
            'Because functions are first-class objects, decorators wrap functions cleanly to add retry logic, timing, logging, or caching without duplicating code across callers. Always decorate the inner wrapper with @functools.wraps(fn) so the wrapped function keeps its __name__, docstring, and inspect signature intact. Watch out for late binding in loop closures: functions defined inside a for loop capture the loop variable by reference, not its current value, unless bound via a default argument or helper factory.',
          topics: ['closures and cell variables', 'late-binding loop closure pitfall', 'writing decorators with @functools.wraps', 'parameterized decorator factories', 'functools.cache, partial, singledispatch'],
          snippet: {
            lang: 'python',
            code: 'from collections.abc import Callable\nfrom functools import wraps\nimport time\n\ndef timed[**P, R](fn: Callable[P, R]) -> Callable[P, R]:\n    @wraps(fn)\n    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:\n        t0 = time.perf_counter()\n        try:\n            return fn(*args, **kwargs)\n        finally:\n            print(f"{fn.__name__}: {(time.perf_counter()-t0)*1e3:.2f} ms")\n    return wrapper',
            caption: '@wraps preserves metadata and Python 3.12+ ParamSpec syntax keeps argument types intact.',
          },
          practice:
            'Write a configurable @retry(attempts=3, exceptions=(TimeoutError,)) decorator using @functools.wraps and test both eventual success and final exception propagation.',
        },
        {
          id: 'context-managers-and-resource-protocols',
          title: 'Custom context managers, contextlib, and ExitStack',
          summary:
            'Any object implementing __enter__ and __exit__ works with the with statement to guarantee resource teardown—database transactions, temp directories, locks, or timing scopes—even on early return or exception. For lightweight managers, @contextlib.contextmanager turns a single-yield generator into a context manager, provided you put cleanup inside a finally block so exceptions don\'t skip teardown. When opening a dynamic list of files determined at runtime, contextlib.ExitStack enters all of them and unwinds them cleanly in reverse order.',
          topics: ['__enter__ and __exit__ return-value semantics', '@contextlib.contextmanager try/finally rule', 'contextlib.ExitStack for dynamic resources', 'contextlib.suppress and redirect_stdout', 'atomic file writes via temp file + os.replace'],
          snippet: {
            lang: 'python',
            code: 'from contextlib import contextmanager\nfrom collections.abc import Iterator\nimport sqlite3\n\n@contextmanager\ndef transaction(conn: sqlite3.Connection) -> Iterator[sqlite3.Cursor]:\n    cur = conn.cursor()\n    try:\n        yield cur\n        conn.commit()\n    except BaseException:\n        conn.rollback()\n        raise',
            caption: 'Wrapping yield in try/except ensures failed transactions roll back automatically.',
          },
          practice:
            'Implement an atomic_write(path) context manager that writes to a sibling temporary file, flushes/fsyncs, and calls os.replace on clean exit while deleting the temp file on error.',
        },
        {
          id: 'gradual-typing-and-protocols',
          title: 'Gradual typing, Protocols, generics, and mypy/pyright',
          summary:
            'Modern Python type annotations document interfaces and catch entire classes of None, key, and signature bugs statically using mypy --strict or pyright—without affecting runtime speed because annotations are not enforced at runtime. Prefer abstract collection types from collections.abc (Sequence, Mapping, Iterable) in parameters and typing.Protocol for structural duck typing instead of rigid inheritance hierarchies. Use TypedDict for structured JSON payloads and TypeGuard/TypeIs to narrow union types cleanly.',
          topics: ['PEP 604 unions (X | None) and collections.abc', 'typing.Protocol structural subtyping', 'generics (def first[T](xs: Sequence[T]) -> T)', 'TypedDict and Literal types', 'running mypy --strict and pyright'],
          snippet: {
            lang: 'python',
            code: 'from typing import Protocol\n\nclass SupportsRead(Protocol):\n    def read(self, n: int = -1) -> bytes: ...\n\ndef read_magic(src: SupportsRead) -> bytes:\n    return src.read(4)',
            caption: 'Protocol matches any file, BytesIO, or socket wrapper with a .read() method—no inheritance needed.',
          },
          practice:
            'Add complete type annotations to a 150-line data parser using Protocol, TypedDict, and collections.abc types, and eliminate every error reported by mypy --strict or pyright.',
        },
        {
          id: 'testing-pytest-and-packaging-uv',
          title: 'Testing with pytest, ruff linting, and src-layout projects',
          summary:
            'Structure real Python projects with a pyproject.toml and a src/<package>/ layout so tests import the installed package rather than accidentally importing local files from the working directory. pytest uses plain assert statements with rich diff introspection, composable fixtures (including built-in tmp_path and monkeypatch), and @pytest.mark.parametrize to test dozens of boundary inputs concisely. Pair pytest with ruff check and ruff format in CI to enforce consistent style and catch common bugs in milliseconds.',
          topics: ['src/ package layout and pyproject.toml', 'pytest fixtures, tmp_path, monkeypatch', '@pytest.mark.parametrize table-driven tests', 'pytest.raises and match regexes', 'ruff lint/format and uv lockfiles'],
          practice:
            'Scaffold a src/-layout project with pyproject.toml, add parametrized pytest suites using tmp_path fixtures, and make pytest, ruff check, and mypy pass cleanly.',
        },
      ],
      checkpoint:
        'Build a typed, src/-layout CSV ledger reconciler using dataclasses, lazy generators, ExitStack, and a full pytest suite passing ruff check and mypy --strict.',
    },
    {
      level: 'advanced',
      title: 'The Python data model, descriptors, metaclasses, and asyncio',
      goal: 'Master dunder protocols, attribute lookup and descriptors, cooperative inheritance, structured asyncio concurrency, and Python\'s concurrency models.',
      lessons: [
        {
          id: 'python-data-model-and-dunders',
          title: 'The Python data model and dunder protocols',
          summary:
            'Python\'s syntax delegates directly to special "dunder" methods: len(x) calls __len__, x[k] calls __getitem__, for y in x calls __iter__, and a + b calls __add__ (falling back to b.__radd__ when __add__ returns NotImplemented). Implementing these protocols makes your custom types behave seamlessly with built-ins, slicing, and sorting. A crucial invariant: if you define custom __eq__, Python automatically sets __hash__ = None unless you explicitly define a consistent __hash__ based only on immutable fields.',
          topics: ['__repr__ vs __str__ and __bool__', '__eq__ and __hash__ consistency contract', 'sequence/mapping protocols (__len__, __getitem__, __contains__)', 'rich comparisons and functools.total_ordering', 'binary ops (__add__, __radd__, NotImplemented)'],
          snippet: {
            lang: 'python',
            code: 'class Vector2:\n    __slots__ = ("x", "y")\n    def __init__(self, x: float, y: float) -> None:\n        self.x, self.y = x, y\n    def __add__(self, other: object) -> "Vector2":\n        if not isinstance(other, Vector2):\n            return NotImplemented\n        return Vector2(self.x + other.x, self.y + other.y)\n    def __repr__(self) -> str:\n        return f"Vector2({self.x!r}, {self.y!r})"',
            caption: 'Returning NotImplemented lets Python try the right operand\'s reflected __radd__ method.',
          },
          practice:
            'Implement an immutable Interval(start, end) class supporting __contains__, __len__, __eq__, __hash__, __lt__, and __repr__, and verify it works in sets, dicts, and sorted().',
        },
        {
          id: 'descriptors-properties-and-attribute-lookup',
          title: 'Descriptors, @property, __slots__, and attribute lookup order',
          summary:
            'Descriptors—objects defining __get__, __set__, or __delete__—are the hidden machinery powering Python\'s bound methods, @property, @classmethod, @staticmethod, and ORMs like Django and SQLAlchemy. Understanding lookup precedence resolves subtle bugs: data descriptors (defining __set__ or __delete__) take priority over instance __dict__, whereas non-data descriptors (like functions/methods) yield to instance attributes. Implementing __set_name__ lets a descriptor capture its field name automatically at class creation time.',
          topics: ['data vs non-data descriptor protocol', 'attribute lookup chain (__getattribute__ -> __getattr__)', '__set_name__ automatic field naming', '@property and cached_property mechanics', '__slots__ memory layout tradeoffs'],
          snippet: {
            lang: 'python',
            code: 'class Positive:\n    def __set_name__(self, owner: type, name: str) -> None:\n        self.slot = f"_{name}"\n    def __get__(self, obj: object, objtype: type | None = None) -> float:\n        return getattr(obj, self.slot)\n    def __set__(self, obj: object, value: float) -> None:\n        if value <= 0:\n            raise ValueError(f"{self.slot[1:]} must be positive")\n        setattr(obj, self.slot, value)',
            caption: 'One reusable descriptor enforces validation across any number of classes and fields.',
          },
          practice:
            'Build a typed Column descriptor using __set_name__ that validates values on assignment and stores them in an internal dict, then compare memory usage with and without __slots__.',
        },
        {
          id: 'metaclasses-init-subclass-and-abcs',
          title: 'Class creation, __init_subclass__, MRO, and metaclasses',
          summary:
            'Classes themselves are objects constructed by type(name, bases, namespace). While custom metaclasses (__new__/__prepare__ on a type subclass) can intercept class construction, most real-world needs—like auto-registering plugins or validating subclass attributes—are far simpler and safer with __init_subclass__ or class decorators, avoiding painful metaclass conflicts under multiple inheritance. Always inspect Class.__mro__ (C3 linearization) when designing mixins so cooperative super() calls stay predictable.',
          topics: ['type as default metaclass and __new__ vs __init__', '__init_subclass__ for plugin registration', 'C3 linearization MRO and cooperative super()', 'abc.ABC, @abstractmethod, virtual subclasses', 'when NOT to write a custom metaclass'],
          snippet: {
            lang: 'python',
            code: 'class Parser:\n    registry: dict[str, type["Parser"]] = {}\n\n    def __init_subclass__(cls, *, ext: str, **kwargs: object) -> None:\n        super().__init_subclass__(**kwargs)\n        Parser.registry[ext] = cls\n\nclass JsonParser(Parser, ext=".json"):\n    pass',
            caption: '__init_subclass__ registers subclasses automatically without the complexity of a metaclass.',
          },
          practice:
            'Design a plugin registry using __init_subclass__ and abc.ABC that enforces a required parse() method and maps file extensions to handler classes cleanly.',
        },
        {
          id: 'asyncio-event-loop-and-taskgroup',
          title: 'Structured asyncio: event loops, TaskGroup, and cancellation',
          summary:
            'asyncio multiplexes thousands of concurrent network connections on a single thread by yielding control at every await point. Use Python 3.11+ asyncio.TaskGroup instead of bare asyncio.create_task so child tasks cannot leak as fire-and-forget orphans and sibling tasks cancel cleanly when one fails, surfacing failures as ExceptionGroup (handled via except*). Never call blocking I/O like time.sleep or synchronous requests inside a coroutine—it freezes the entire event loop; offload blocking work via asyncio.to_thread and never swallow asyncio.CancelledError.',
          topics: ['event loop, coroutines, and await suspension', 'asyncio.TaskGroup and ExceptionGroup / except*', 'asyncio.timeout and asyncio.Semaphore rate limits', 'asyncio.Queue backpressure', 'asyncio.to_thread and CancelledError rules'],
          snippet: {
            lang: 'python',
            code: 'import asyncio\n\nasync def fetch_one(sem: asyncio.Semaphore, item: int) -> int:\n    async with sem:\n        await asyncio.sleep(0.05)\n        return item * 2\n\nasync def main() -> list[int]:\n    sem = asyncio.Semaphore(5)\n    async with asyncio.TaskGroup() as tg:\n        tasks = [tg.create_task(fetch_one(sem, i)) for i in range(20)]\n    return [t.result() for t in tasks]',
            caption: 'TaskGroup + Semaphore bounds concurrency and guarantees all tasks complete or cancel together.',
          },
          practice:
            'Build an asyncio producer-consumer pipeline using asyncio.TaskGroup, a bounded asyncio.Queue(maxsize=16), and asyncio.timeout, verifying clean cancellation when a worker raises.',
        },
        {
          id: 'concurrency-gil-threads-and-multiprocessing',
          title: 'The GIL, threading, multiprocessing, and free-threaded Python',
          summary:
            'Standard CPython protects its internal reference counts with the Global Interpreter Lock (GIL), allowing only one thread to execute Python bytecode at a time. That means threading and ThreadPoolExecutor work great for I/O-bound workloads (where C sockets and file reads release the GIL) and NumPy/C extensions that release the GIL, whereas CPU-bound pure Python must use multiprocessing / ProcessPoolExecutor to utilize multiple cores—mindful of pickle serialization costs. Python 3.13+ also introduces experimental free-threaded builds (PEP 703) for true multi-core threads.',
          topics: ['Global Interpreter Lock (GIL) mechanics', 'I/O-bound threading vs CPU-bound multiprocessing', 'concurrent.futures ThreadPoolExecutor / ProcessPoolExecutor', 'multiprocessing.shared_memory and pickle costs', 'PEP 703 free-threaded CPython awareness'],
          practice:
            'Benchmark a CPU-bound hashing/prime workload and an I/O-bound sleep/network workload across sequential code, ThreadPoolExecutor, and ProcessPoolExecutor, plotting speedup vs worker count.',
        },
        {
          id: 'metaprogramming-ast-and-inspect',
          title: 'Introspection, importlib plugins, and safe AST manipulation',
          summary:
            'Python exposes its own structure cleanly at runtime: inspect.signature powers dependency-injection frameworks like FastAPI and pytest fixtures, while importlib.metadata.entry_points lets third-party packages plug into your CLI without hardcoding imports. When evaluating or analyzing user-supplied expressions, never call eval() or exec() on untrusted strings—parse with ast.parse and walk allowed nodes via ast.NodeVisitor, or use ast.literal_eval for safe Python literals.',
          topics: ['inspect.signature and typing.get_type_hints', 'importlib.metadata.entry_points plugin discovery', 'ast.parse, ast.dump, and ast.NodeVisitor', 'ast.literal_eval vs unsafe eval/exec', 'writing lightweight custom lint rules with ast'],
          snippet: {
            lang: 'python',
            code: 'import ast\n\nclass BareExceptFinder(ast.NodeVisitor):\n    def visit_ExceptHandler(self, node: ast.ExceptHandler) -> None:\n        if node.type is None:\n            print(f"bare except at line {node.lineno}")\n        self.generic_visit(node)\n\nBareExceptFinder().visit(ast.parse("try: pass\\nexcept: pass"))',
            caption: 'ast.NodeVisitor lets you write static checkers and safe expression evaluators in 10 lines.',
          },
          practice:
            'Write a safe arithmetic expression evaluator using ast.parse and ast.NodeVisitor that allows only numbers and +-*/** operators while rejecting attribute access and function calls.',
        },
      ],
      checkpoint:
        'Build an async concurrent crawler or feed recorder using asyncio.TaskGroup, bounded asyncio.Queue, descriptor-validated models, and custom dunder containers with graceful cancellation tests.',
    },
    {
      level: 'expert',
      title: 'CPython internals, memory, profiling, and native extensions',
      goal: 'Disassemble CPython bytecode, diagnose memory leaks and CPU hotspots, bridge to C/Rust via the buffer protocol and PyO3, and ship production wheels.',
      lessons: [
        {
          id: 'cpython-bytecode-and-adaptive-interpreter',
          title: 'CPython compilation, bytecode, and the specializing adaptive interpreter',
          summary:
            'CPython compiles source files into .pyc bytecode executed by a stack-based virtual machine (ceval.c) with per-call frame objects. Running dis.dis(fn, adaptive=True) reveals why local variable loads (LOAD_FAST) beat globals (LOAD_GLOBAL), why list comprehensions outperform manual append loops, and how Python 3.11+ PEP 659 specializes hot bytecodes (such as BINARY_OP_ADD_INT and LOAD_ATTR_INSTANCE_VALUE) inline at runtime when types stay monomorphic.',
          topics: ['source -> AST -> CFG -> bytecode (.pyc)', 'dis.dis(fn, adaptive=True) inspection', 'LOAD_FAST vs LOAD_GLOBAL vs LOAD_DEREF', 'PEP 659 specializing adaptive interpreter', 'frame objects and code objects (__code__)'],
          snippet: {
            lang: 'python',
            code: 'import dis\n\ndef saxpy(a: float, x: float, y: float) -> float:\n    return a * x + y\n\nfor _ in range(100):\n    saxpy(2.0, 3.0, 4.0)\ndis.dis(saxpy, adaptive=True)',
            caption: 'After warming up, dis(adaptive=True) shows specialized float opcodes replacing generic ops.',
          },
          practice:
            'Disassemble a loop using a global lookup versus a local variable binding and a list comprehension versus a manual append loop, correlating opcode counts with timeit results.',
        },
        {
          id: 'memory-refcounting-gc-and-tracemalloc',
          title: 'Reference counting, cyclic GC, weakref, and tracemalloc',
          summary:
            'Every Python object starts with a PyObject header holding a type pointer and reference count; when ob_refcnt hits zero, CPython frees the object immediately. Reference counting alone cannot reclaim reference cycles (a -> b -> a), so a separate generational cyclic GC (generations 0, 1, and 2) periodically scans container objects—break long-lived cycles proactively with weakref. To hunt memory leaks in long-running services, diff tracemalloc snapshots around repeated requests or attach memray to capture native and Python allocations together.',
          topics: ['PyObject header and ob_refcnt', 'generational cyclic gc module (generations 0/1/2)', 'weakref.ref and WeakValueDictionary', 'tracemalloc snapshot diffs', 'memray for Python + native C heap profiling'],
          snippet: {
            lang: 'python',
            code: 'import tracemalloc\n\ntracemalloc.start()\nsnap1 = tracemalloc.take_snapshot()\ndata = [bytearray(4096) for _ in range(250)]\nsnap2 = tracemalloc.take_snapshot()\nfor stat in snap2.compare_to(snap1, "lineno")[:3]:\n    print(stat)',
            caption: 'tracemalloc attributes net heap growth directly to the allocating file and line number.',
          },
          practice:
            'Create an intentional cache leak with a reference cycle, locate the exact retaining line using tracemalloc snapshot diffs, and fix it with weakref.WeakValueDictionary.',
        },
        {
          id: 'profiling-cprofile-pyspy-and-optimization',
          title: 'Profiling with cProfile, py-spy, and data-level optimization',
          summary:
            'Optimization starts with evidence: cProfile records exact call counts and cumulative times (great for local runs), while sampling profilers like py-spy attach to live production processes with near-zero overhead and emit flamegraphs. Once you locate the 5% of code burning 95% of CPU, optimize algorithms and C-level stdlib primitives first—replace Python loops with memoryview slicing, struct.Struct precompiled packers, set intersections, or vectorized NumPy operations before reaching for native code.',
          topics: ['cProfile and pstats sorting (cumtime vs tottime)', 'py-spy sampling flamegraphs in production', 'scalene CPU + memory + GPU profiling', 'memoryview zero-copy buffer slicing', 'struct.Struct precompiled binary codecs'],
          practice:
            'Profile a slow log/JSON processor with python -m cProfile -s cumtime and py-spy record, eliminate the top two bottlenecks, and verify the speedup with timeit.',
        },
        {
          id: 'buffer-protocol-and-native-extensions',
          title: 'The buffer protocol, ctypes/cffi, Cython, and Rust PyO3',
          summary:
            'Python owes its dominance in scientific computing and AI to zero-copy native interoperability: the C buffer protocol (memoryview) lets Python, NumPy, Pillow, and C/Rust extensions share contiguous memory without copying bytes. Use ctypes or cffi to call existing shared libraries (.so/.dll), Cython to compile typed Python-like hot loops to C, or Rust with PyO3 and maturin for memory-safe, GIL-releasing native extensions that rival hand-tuned C without manual Py_INCREF/Py_DECREF leaks.',
          topics: ['PEP 3118 buffer protocol and memoryview', 'ctypes and cffi shared-library bindings', 'Cython typed C extensions', 'Rust PyO3 + maturin native modules', 'releasing the GIL (nogil / py.allow_threads)'],
          snippet: {
            lang: 'python',
            code: 'buf = bytearray(b"HEADER:payload-bytes")\nview = memoryview(buf)\npayload = view[7:]          # zero-copy slice\npayload[0:7] = b"UPDATED"   # mutates buf in place\nassert buf.startswith(b"HEADER:UPDATED")',
            caption: 'memoryview slices raw byte buffers in O(1) without allocating or copying.',
          },
          practice:
            'Bind a small C shared library function via ctypes (or build a minimal Rust PyO3 module with maturin) that sums a large byte buffer, benchmarking it against a pure Python loop.',
        },
        {
          id: 'packaging-wheels-and-supply-chain',
          title: 'Packaging wheels, abi3 binaries, and reproducible builds',
          summary:
            'Modern Python packaging centers on PEP 517/518 pyproject.toml files and wheel (.whl) distributions—pre-built ZIP archives that pip or uv install without executing arbitrary setup.py code. Pure-Python libraries ship a single py3-none-any wheel, whereas compiled extensions target manylinux/macOS/Windows tags (or the abi3 Stable ABI so one wheel works across multiple Python 3.x releases). Always expose CLI commands via [project.scripts] entry points and test installing the built wheel into a completely clean virtual environment.',
          topics: ['pyproject.toml build backends (hatchling, maturin)', 'pure py3-none-any vs platform manylinux wheels', 'abi3 Limited C API stable wheels', '[project.scripts] console entry points', 'uv.lock / hash-pinned reproducible installs'],
          practice:
            'Build a wheel and sdist with python -m build (or uv build), inspect the wheel\'s METADATA and entry_points.txt, and install and execute it inside a fresh disposable venv.',
        },
        {
          id: 'production-observability-and-reliability',
          title: 'Production hardening: Hypothesis, faulthandler, and security',
          summary:
            'Long-lived Python services fail in predictable ways unless guarded intentionally: wire faulthandler.enable() so native C-extension segfaults or deadlocks dump Python stack traces, configure structured JSON logging with correlation IDs, and install SIGTERM handlers so asyncio servers drain in-flight requests cleanly. Pair pytest with Hypothesis property-based testing to uncover weird Unicode and boundary bugs automatically, and enforce strict security hygiene—never unpickle untrusted data, never pass shell=True with user input to subprocess, and use yaml.safe_load.',
          topics: ['Hypothesis property-based testing', 'faulthandler for native crashes/deadlocks', 'graceful SIGTERM drain in asyncio', 'structured logging and contextvars', 'security hygiene (pickle, yaml.safe_load, subprocess)'],
          snippet: {
            lang: 'python',
            code: 'import faulthandler\nimport subprocess\n\nfaulthandler.enable()\nres = subprocess.run(\n    ["git", "rev-parse", "--short", "HEAD"],\n    check=True, capture_output=True, text=True,\n)\nprint(res.stdout.strip())',
            caption: 'Pass argument lists with shell=False (the default) to prevent command-injection bugs.',
          },
          practice:
            'Add a Hypothesis @given property test for a custom serializer/parser, plus a contextvars request-ID logger and SIGTERM shutdown handler to a small service.',
        },
      ],
      checkpoint:
        'Deliver a packaged Python tool (with optional native C/Cython/PyO3 hot path) verified with pytest + Hypothesis, profiled with cProfile/py-spy and tracemalloc, and tested from a built wheel in a clean environment.',
    },
  ],
  projects: [
    {
      id: 'token-frequency-analyzer',
      title: 'Deterministic log and token frequency analyzer',
      level: 'foundation',
      pitch:
        'Build a CLI that scans directories of UTF-8 notes or server logs using pathlib, normalizes tokens, and emits aligned f-string tables with deterministic tie-breaking. Reinforce Counter, slicing, encoding hygiene, and clean error reporting.',
      skills: ['pathlib and UTF-8 I/O', 'collections.Counter', 'f-string formatting'],
      milestones: [
        'Traverse input files recursively via Path.rglob while skipping binary or unreadable files cleanly',
        'Count normalized tokens and sort descending by frequency with alphabetical tie-breaking',
        'Verify Unicode text, empty files, and CLI exit codes with automated fixture scripts',
      ],
    },
    {
      id: 'markdown-link-auditor',
      title: 'Local Markdown link and heading anchor auditor',
      level: 'foundation',
      pitch:
        'Validate a folder of Markdown documentation by extracting relative file links and heading anchors, flagging broken targets and duplicate slugs. Practice sets, dicts, string partitioning, and structured exception handling.',
      skills: ['string parsing and sets', 'pathlib resolution', 'custom exceptions'],
      milestones: [
        'Extract ATX headings and generate GitHub-style anchor slugs per file',
        'Resolve relative Markdown links and detect missing files or invalid #fragment targets',
        'Emit a crisp file:line report and return exit status 1 when broken links exist',
      ],
    },
    {
      id: 'streaming-csv-reconciler',
      title: 'Generator-based CSV ledger validator and reconciler',
      level: 'core',
      pitch:
        'Process multi-million-row CSV financial or sensor ledgers using lazy generator pipelines, frozen dataclasses, and exact decimal.Decimal arithmetic rather than floats. Reconcile two feeds and emit line-numbered error reports in constant memory.',
      skills: ['lazy generators', 'dataclasses and Decimal', 'pytest parametrized suites'],
      milestones: [
        'Stream rows via csv.DictReader wrapped in typed generators with line-specific error reporting',
        'Use decimal.Decimal and StrEnum statuses to detect missing or mismatched ledger entries',
        'Verify O(1) memory behavior on a large synthetic CSV and pass mypy --strict and ruff',
      ],
    },
    {
      id: 'archive-dedup-inspector',
      title: 'ZIP and tar archive deduplication inspector',
      level: 'core',
      pitch:
        'Inspect nested ZIP and tar archives without extracting them to disk, streaming member contents through hashlib.file_digest to identify duplicate payloads and wasted space. Practice contextlib.ExitStack, binary streams, and Protocol abstractions.',
      skills: ['zipfile and tarfile', 'typing.Protocol', 'contextlib.ExitStack'],
      milestones: [
        'Define a uniform ArchiveReader Protocol implemented by ZIP and tar adapters',
        'Stream member bytes in fixed chunks to compute SHA-256 digests without exhausting RAM',
        'Group duplicate files by digest and report compression ratios and path-traversal warnings',
      ],
    },
    {
      id: 'typed-config-loader',
      title: 'Schema-validated TOML/env configuration loader',
      level: 'core',
      pitch:
        'Load layered application configuration from tomllib, environment variables, and defaults into frozen dataclasses, validating types and ranges with clear field-path error messages. Enforce strict typing with mypy --strict and pytest tmp_path fixtures.',
      skills: ['tomllib and dataclasses', 'gradual typing (mypy --strict)', 'pytest fixtures'],
      milestones: [
        'Merge defaults, TOML files, and prefixed environment overrides with clear precedence rules',
        'Validate field types, enums, and numeric ranges while accumulating all errors at once',
        'Package cleanly in a src/ layout with pyproject.toml and 100% typed public API',
      ],
    },
    {
      id: 'async-feed-aggregator',
      title: 'Structured asyncio concurrent link checker and feed recorder',
      level: 'advanced',
      pitch:
        'Concurrently poll dozens of HTTP feeds or local endpoints using asyncio.TaskGroup, per-host Semaphore rate limits, bounded asyncio.Queue backpressure, and per-request timeouts. Prove clean SIGINT/SIGTERM drain without orphaned tasks.',
      skills: ['asyncio.TaskGroup', 'Semaphore and bounded Queue', 'cancellation and timeouts'],
      milestones: [
        'Implement rate-limited concurrent fetchers with per-request asyncio.timeout and retry backoff',
        'Decouple fetchers from a batched SQLite writer through a bounded asyncio.Queue',
        'Test cancellation, slow consumers, and ExceptionGroup error propagation cleanly',
      ],
      stretch: 'Expose a live terminal status dashboard updating active workers and latency percentiles.',
    },
    {
      id: 'descriptor-sqlite-orm',
      title: 'Mini SQLite ORM powered by descriptors and __init_subclass__',
      level: 'advanced',
      pitch:
        'Build a lightweight, type-checked SQLite data mapper where model fields are Python descriptors validating types on assignment and __init_subclass__ compiles CREATE TABLE and parameterized CRUD queries automatically. Experience how frameworks like SQLAlchemy work internally.',
      skills: ['descriptors (__set_name__)', '__init_subclass__ registration', 'context-managed SQLite transactions'],
      milestones: [
        'Implement typed Field descriptors validating values and tracking dirty attributes',
        'Auto-register tables in __init_subclass__ and generate strictly parameterized SQL (zero injection)',
        'Wrap multi-statement writes in a rollback-safe transaction context manager tested with pytest',
      ],
    },
    {
      id: 'python-bytecode-expr-vm',
      title: 'AST compiler and stack-based bytecode VM for a mini language',
      level: 'advanced',
      pitch:
        'Parse a small expression and control-flow language into an AST, compile it to your own compact bytecode instruction set with a disassembler, and execute it on a stack VM in pure Python. Deepen your intuition for how CPython\'s own eval loop works.',
      skills: ['AST and NodeVisitor', 'stack bytecode VM design', 'Hypothesis property tests'],
      milestones: [
        'Implement lexer, recursive-descent parser, and bytecode compiler with jump patching',
        'Build a stack VM supporting closures, local slots, and a readable disassembler output',
        'Verify compiler/VM equivalence against a reference tree-walk evaluator using Hypothesis',
      ],
    },
    {
      id: 'native-accelerated-search-wheel',
      title: 'Native-accelerated fuzzy search wheel via PyO3 or Cython',
      level: 'expert',
      pitch:
        'Implement a pure-Python BM25 and fuzzy subsequence scorer, profile it with cProfile and py-spy, and accelerate the hot scoring loop using either Rust (PyO3 + maturin) or Cython with GIL release. Ship a verified wheel with a reproducible benchmark suite.',
      skills: ['PyO3/maturin or Cython', 'buffer protocol and GIL release', 'wheel packaging and benchmarking'],
      milestones: [
        'Establish a pure-Python baseline with pytest + Hypothesis equivalence tests and cProfile trace',
        'Port the inner scoring kernel to Rust PyO3 or Cython releasing the GIL on large batches',
        'Build and install the wheel in a clean venv and document wall-time and memory speedups',
      ],
    },
    {
      id: 'resumable-plugin-etl',
      title: 'Checkpointed plugin-extensible ETL runner audited with tracemalloc',
      level: 'expert',
      pitch:
        'Design a restartable local data pipeline that discovers transform plugins via importlib.metadata.entry_points, checkpoints progress atomically to SQLite, and streams large datasets in bounded memory. Audit heap stability with tracemalloc and CPU profile with py-spy.',
      skills: ['importlib entry_points plugins', 'tracemalloc and py-spy auditing', 'atomic checkpoint recovery'],
      milestones: [
        'Load source and transform plugins dynamically via pyproject.toml entry points and Protocols',
        'Persist stage checkpoints atomically so killing the process mid-run resumes without duplicates',
        'Run a 5-million-record fixture under tracemalloc and py-spy and document zero heap growth',
      ],
    },
  ],
  books: [
    {
      title: 'Fluent Python (2nd Edition)',
      author: 'Luciano Ramalho',
      kind: 'book',
      note: 'The definitive deep dive into the Python data model, protocols, iterators, descriptors, typing, and asyncio.',
    },
    {
      title: 'Effective Python (2nd Edition)',
      author: 'Brett Slatkin',
      kind: 'book',
      note: 'Practical, item-by-item engineering guidance on writing clean, fast, idiomatic Python.',
    },
    {
      title: 'Python Cookbook (3rd Edition)',
      author: 'David Beazley and Brian K. Jones',
      kind: 'book',
      note: 'Battle-tested recipes for iterators, metaprogramming, concurrency, and C extensions.',
    },
    {
      title: 'CPython Internals',
      author: 'Anthony Shaw',
      kind: 'book',
      note: 'Guided tour through the CPython compiler, bytecode eval loop, memory allocator, and garbage collector.',
    },
  ],
  resources: [
    {
      title: 'Official Python 3 documentation',
      kind: 'docs',
      url: 'https://docs.python.org/3/',
      free: true,
      note: 'Authoritative language reference, standard library docs, and the Python Data Model chapter.',
    },
    {
      title: 'Python Enhancement Proposals (PEPs)',
      kind: 'docs',
      url: 'https://peps.python.org/',
      free: true,
      note: 'Primary design specifications for typing, pattern matching, packaging, and CPython runtime evolution.',
    },
    {
      title: 'Python Packaging User Guide',
      kind: 'docs',
      url: 'https://packaging.python.org/',
      free: true,
      note: 'PyPA\'s official reference for pyproject.toml, wheels, virtual environments, and distribution.',
    },
    {
      title: 'Real Python',
      kind: 'article',
      url: 'https://realpython.com/',
      free: true,
      note: 'In-depth tutorials covering asyncio, descriptors, pytest, profiling, and modern Python tooling.',
    },
    {
      title: 'Exercism Python track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/python',
      free: true,
      note: 'Progressive exercises with pytest test suites and idiomatic mentoring feedback.',
    },
  ],
}
