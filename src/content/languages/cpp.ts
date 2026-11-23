import type { Language } from '../schema'

export const language: Language = {
  id: 'cpp',
  name: 'C++',
  family: 'systems',
  year: 1985,
  creators: 'Bjarne Stroustrup',
  paradigms: ['generic', 'object-oriented', 'procedural', 'functional'],
  typing: 'static, nominal, inferred where requested',
  usedFor: ['game engines and real-time graphics', 'databases, browsers, and compilers', 'low-latency finance and robotics', 'numerical and native libraries'],
  tagline: 'Build zero-overhead abstractions with deterministic RAII lifetimes and full control over memory layout.',
  hello: {
    lang: 'cpp',
    code: '#include <iostream>\n\nint main() {\n    std::cout << "Hello from C++\\n";\n}',
  },
  visual: 'compile-pipeline',
  related: ['c', 'rust', 'zig', 'cuda', 'c-sharp'],
  stages: [
    {
      level: 'foundation',
      title: 'Modern C++20 values, containers, views, and safe I/O',
      goal: 'Compile strict C++20 executables using value semantics, standard containers, optional/variant types, and RAII file streams.',
      lessons: [
        {
          id: 'compiling-modern-cpp20',
          title: 'Modern C++20 compilation, brace init, and auto',
          summary:
            'Always compile modern C++ with -std=c++20 -Wall -Wextra -Wpedantic so the compiler rejects outdated patterns and suspicious conversions. Prefer uniform brace initialization (int n{42};) because braces refuse silent narrowing conversions like double-to-int that parentheses or = allow. Use auto when the type is obvious from the initializer (such as make_unique or iterators), and mark variables const by default so intent stays explicit.',
          topics: ['-std=c++20 -Wall -Wextra -Wpedantic', 'brace initialization and narrowing protection', 'auto type deduction and const defaults', 'std::format and iostream formatting', 'fixed-width integers (<cstdint>)'],
          snippet: {
            lang: 'cpp',
            code: '#include <cstdint>\n#include <format>\n#include <iostream>\n\nint main() {\n    const std::uint32_t samples{1024};\n    const auto volts{3.3};\n    std::cout << std::format("{} samples at {:.2f}V\\n", samples, volts);\n}',
            caption: 'Brace initialization catches narrowing bugs while std::format replaces verbose stream manipulators.',
          },
          practice:
            'Compile a C++20 program with g++ or clang++ -std=c++20 -Wall -Wextra -Werror, deliberately testing brace-initializing an int from a double to inspect the narrowing diagnostic.',
        },
        {
          id: 'value-semantics-string-and-string-view',
          title: 'Value semantics: std::string versus std::string_view',
          summary:
            'Modern C++ centers on value semantics: std::string owns its character buffer, copies independently, and frees memory automatically on scope exit (with Small String Optimization avoiding heap allocations for short text). When a function only reads text, accept std::string_view by value to inspect string literals, std::strings, or substrings with zero allocations. Never return a std::string_view pointing into a local or temporary std::string, because the backing characters vanish as soon as that temporary dies.',
          topics: ['std::string ownership and Small String Optimization', 'std::string_view zero-copy read slices', 'dangling string_view lifetime hazard', 'why string_view is not guaranteed NUL-terminated', 'avoiding C char* string pitfalls'],
          snippet: {
            lang: 'cpp',
            code: '#include <string_view>\n\nconstexpr std::string_view strip_prefix(std::string_view s, std::string_view p) {\n    if (s.starts_with(p)) s.remove_prefix(p.size());\n    return s;\n}',
            caption: 'std::string_view slices in O(1) without allocating—and even runs at compile time.',
          },
          practice:
            'Write a key=value line parser accepting std::string_view that trims whitespace without a single heap allocation, and verify why returning a view of a local std::string triggers ASan.',
        },
        {
          id: 'vectors-arrays-and-spans',
          title: 'Contiguous storage: std::vector, std::array, and std::span',
          summary:
            'std::vector is your default container in C++: its contiguous layout maximizes CPU cache prefetching and beats linked lists even for many insertion workloads; call reserve(n) upfront when final size is known to prevent repeated reallocations. Use std::array<T, N> for fixed compile-time sizes instead of raw C arrays that silently decay to pointers. Accept std::span<const T> in function parameters so callers can pass a vector, std::array, or C array uniformly with bounds intact.',
          topics: ['std::vector growth and reserve()', 'std::array<T, N> fixed stack arrays', 'std::span<const T> non-owning contiguous views', 'range-based for loops (const auto&)', 'operator[] vs bounds-checked .at()'],
          snippet: {
            lang: 'cpp',
            code: '#include <numeric>\n#include <span>\n\ndouble mean(std::span<const double> xs) {\n    if (xs.empty()) return 0.0;\n    return std::accumulate(xs.begin(), xs.end(), 0.0) / static_cast<double>(xs.size());\n}',
            caption: 'std::span lets one function read from std::vector, std::array, or sub-slices cleanly.',
          },
          practice:
            'Benchmark pushing 1,000,000 structs into a std::vector with and without reserve(1000000), and compute rolling averages over sub-windows using span.subspan(offset, count).',
        },
        {
          id: 'references-const-and-functions',
          title: 'References, const correctness, and structured bindings',
          summary:
            'Pass small trivially copyable types (int, double, std::string_view, std::span) by value, and pass larger owning types like std::vector or std::string by const T& to avoid copies while promising not to mutate them. Unlike pointers, C++ references cannot be null and cannot be reseated after initialization, making function signatures self-documenting. Return multiple values cleanly via small named structs unpacked with C++17 structured bindings (auto [min_v, max_v] = ...).',
          topics: ['pass by value vs const T& vs T&', 'references vs non-owning raw pointers', 'const member functions', 'returning structs with structured bindings', 'function overloading and default arguments'],
          snippet: {
            lang: 'cpp',
            code: '#include <algorithm>\n#include <span>\n\nstruct Bounds { double lo; double hi; };\n\nBounds minmax_of(std::span<const double> xs) {\n    auto [it_min, it_max] = std::minmax_element(xs.begin(), xs.end());\n    return {*it_min, *it_max};\n}',
            caption: 'Returning a named struct avoids cryptic out-parameters and works seamlessly with auto [a, b].',
          },
          practice:
            'Write a statistics helper returning a struct { double min, max, mean; } unpacked via structured bindings, and test passing const containers to confirm const correctness.',
        },
        {
          id: 'structs-enums-and-optional-variant',
          title: 'Aggregates, enum class, std::optional, and std::variant',
          summary:
            'Group plain data into aggregate structs initialized cleanly with C++20 designated initializers (Reading{.channel = 2, .volts = 3.3}), and always use scoped enum class rather than unscoped C enums so enumerators never leak into outer scope or convert silently to int. Replace sentinel values like -1 or null pointers with std::optional<T> for potentially absent results, and model closed tagged unions safely with std::variant<Ts...> inspected through std::visit.',
          topics: ['aggregate structs and designated initializers', 'scoped enum class safety', 'std::optional<T> and value_or()', 'std::variant<Ts...> and std::visit', 'C++20 defaulted operator<=> (spaceship)'],
          snippet: {
            lang: 'cpp',
            code: '#include <charconv>\n#include <optional>\n#include <string_view>\n\nstd::optional<int> parse_int(std::string_view s) {\n    int val{};\n    auto [ptr, ec] = std::from_chars(s.data(), s.data() + s.size(), val);\n    if (ec != std::errc{} || ptr != s.data() + s.size()) return std::nullopt;\n    return val;\n}',
            caption: 'std::from_chars + std::optional parses integers with zero allocations and explicit failure handling.',
          },
          practice:
            'Model a simple AST node (IntLit, StrLit, Add) with std::variant and write an evaluator using std::visit and an overloaded lambda helper.',
        },
        {
          id: 'streams-files-and-error-basics',
          title: 'RAII file streams, std::filesystem, and error patterns',
          summary:
            'std::ifstream and std::ofstream close their underlying file handles automatically when leaving scope, even if an exception fires. Never loop on while (!in.eof())—that famous C++ bug reads the last line twice because eofbit only flips AFTER a read fails; instead loop directly on while (std::getline(in, line)). Use std::filesystem::path for portable directory walks, and choose between exceptions for rare failures and std::optional / C++23 std::expected for expected parsing errors.',
          topics: ['std::ifstream / std::ofstream RAII closing', 'while (std::getline(in, line)) vs broken !in.eof()', 'std::filesystem::path and directory_iterator', 'exceptions vs std::optional / std::expected', 'opening binary streams with std::ios::binary'],
          practice:
            'Write a tool using std::filesystem::recursive_directory_iterator and std::ifstream that counts lines per file extension, handling missing or unreadable paths without crashing.',
        },
      ],
      checkpoint:
        'Build a C++20 word concordance and PPM gradient generator using std::vector, std::string_view, std::optional, std::filesystem, and zero raw new/delete calls, compiled with -Wall -Wextra -Werror.',
    },
    {
      level: 'core',
      title: 'RAII, smart pointers, move semantics, ranges, and CMake',
      goal: 'Architect multi-file C++20 libraries with Rule-of-Zero ownership, move semantics, C++20 ranges, modern CMake targets, and sanitizer-verified tests.',
      lessons: [
        {
          id: 'raii-and-deterministic-destructors',
          title: 'RAII, deterministic destructors, and the Rule of Zero',
          summary:
            'RAII (Resource Acquisition Is Initialization) is C++\'s defining superpower: every resource—heap memory, file descriptors, mutex locks, GPU buffers—is owned by a stack object whose destructor releases it automatically when the scope ends or an exception unwinds. Follow the Rule of Zero whenever possible: compose classes out of standard RAII members (std::vector, std::string, std::unique_ptr) so you write zero custom destructors, copy constructors, or assignment operators.',
          topics: ['RAII deterministic scope-bound cleanup', 'destructor execution order (reverse of construction)', 'Rule of Zero design principle', 'exception-safe unwinding guarantees', 'wrapping C handles in small RAII guards'],
          snippet: {
            lang: 'cpp',
            code: '#include <cstdio>\n#include <memory>\n\nstruct FileCloser {\n    void operator()(std::FILE* f) const noexcept { if (f) std::fclose(f); }\n};\nusing UniqueFile = std::unique_ptr<std::FILE, FileCloser>;\n\nUniqueFile open_ro(const char* p) { return UniqueFile{std::fopen(p, "rb")}; }',
            caption: 'A custom deleter turns std::unique_ptr into a zero-overhead RAII guard for any C handle.',
          },
          practice:
            'Wrap a POSIX file descriptor or C FILE* in a move-only RAII guard and verify cleanup runs automatically across normal returns, early returns, and thrown exceptions.',
        },
        {
          id: 'smart-pointers-unique-and-shared',
          title: 'Smart pointers: unique_ptr, shared_ptr, and weak_ptr',
          summary:
            'Raw new and delete belong inside low-level allocator implementations, not application code. Reach for std::make_unique<T>(...) by default: unique_ptr expresses exclusive ownership with literally the same size and speed as a raw pointer. Use std::make_shared<T>(...) only when ownership is genuinely shared across lifetimes (combining the control block and object into one allocation), and always break parent-child reference cycles with std::weak_ptr.',
          topics: ['std::unique_ptr and std::make_unique', 'std::shared_ptr atomic refcount control block', 'std::make_shared single-allocation optimization', 'breaking cycles with std::weak_ptr::lock()', 'passing raw T* or T& for non-owning borrowing'],
          snippet: {
            lang: 'cpp',
            code: '#include <memory>\n#include <utility>\n#include <vector>\n\nstruct Node { int id; };\n\nstd::vector<std::unique_ptr<Node>> make_nodes() {\n    std::vector<std::unique_ptr<Node>> out;\n    auto n = std::make_unique<Node>(Node{1});\n    out.push_back(std::move(n)); // transfers ownership; n is now nullptr\n    return out;\n}',
            caption: 'unique_ptr enforces single ownership at compile time—copying fails, moving transfers cleanly.',
          },
          practice:
            'Build a tree where parents own children via std::unique_ptr and children hold non-owning raw Node* parent pointers, verifying zero leaks under -fsanitize=address.',
        },
        {
          id: 'move-semantics-and-rule-of-five',
          title: 'Move semantics, noexcept moves, and the Rule of Five',
          summary:
            'Move semantics transfer expensive internal buffers (like a 10 MB std::vector) in O(1) pointer swaps instead of deep copies. Remember std::move(x) does not actually move anything—it merely casts x to an rvalue reference (T&&) granting permission to steal its guts; the moved-from object stays in a valid-but-unspecified state ready for destruction or reassignment. Always mark custom move constructors and move-assignment operators noexcept: otherwise std::vector must fall back to slow copying during reallocation to uphold the strong exception guarantee.',
          topics: ['lvalues, rvalues, and rvalue references (T&&)', 'std::move as an unconditional cast', 'Rule of Five (dtor, copy/move ctor, copy/move assign)', 'why noexcept move unlocks fast std::vector growth', 'moved-from object invariants'],
          snippet: {
            lang: 'cpp',
            code: 'class Buffer {\n    int* data_{nullptr};\n    std::size_t n_{0};\npublic:\n    explicit Buffer(std::size_t n) : data_(new int[n]{}), n_(n) {}\n    ~Buffer() { delete[] data_; }\n    Buffer(const Buffer&) = delete;\n    Buffer& operator=(const Buffer&) = delete;\n    Buffer(Buffer&& o) noexcept : data_(std::exchange(o.data_, nullptr)), n_(std::exchange(o.n_, 0)) {}\n    Buffer& operator=(Buffer&& o) noexcept { std::swap(data_, o.data_); std::swap(n_, o.n_); return *this; }\n};',
            caption: 'std::exchange leaves the moved-from Buffer safely null so its destructor is a no-op.',
          },
          practice:
            'Instrument a tiny class with print statements in copy and move constructors, push 10 elements into a std::vector with and without noexcept on the move constructor, and observe the difference.',
        },
        {
          id: 'stl-associative-containers-and-algorithms',
          title: 'STL containers, iterator invalidation, and C++20 ranges',
          summary:
            'Know your STL container tradeoffs: std::map is an ordered red-black tree (O(log n)), std::unordered_map is a node-based hash table (O(1) average), and std::vector with binary search often beats both for read-heavy datasets due to cache locality. Watch iterator invalidation—calling push_back on a std::vector can reallocate and silently dangle every iterator, pointer, and std::span pointing into it. C++20 <ranges> upgrades STL algorithms with clean container calls (std::ranges::sort(items, {}, &Reading::volts)) and lazy views.',
          topics: ['std::map vs std::unordered_map vs sorted std::vector', 'iterator/reference invalidation rules', 'std::ranges::sort with member projections', 'lazy std::views::filter and std::views::transform', 'heterogeneous lookup (std::string_view in maps)'],
          snippet: {
            lang: 'cpp',
            code: '#include <algorithm>\n#include <ranges>\n#include <vector>\n\nstruct Reading { int ch; double volts; };\n\nvoid sort_by_volts(std::vector<Reading>& rs) {\n    std::ranges::sort(rs, {}, &Reading::volts);\n}',
            caption: 'C++20 projections (&Reading::volts) sort by any field without writing comparator boilerplate.',
          },
          practice:
            'Rewrite a hand-written loop that filters, transforms, and sorts a vector of structs using std::views::filter, std::views::transform, and std::ranges::sort with a projection.',
        },
        {
          id: 'lambdas-and-polymorphism',
          title: 'Lambdas, capture hazards, and runtime polymorphism',
          summary:
            'Lambdas synthesize anonymous function objects right where you need them, supporting capture by value ([x]), by reference ([&x]), and C++14 move-init captures ([p = std::move(ptr)]). Avoid default reference capture ([&]) on any lambda that outlives the current function (callbacks, threads, futures)—it silently captures dangling stack references! For open plugin hierarchies use virtual interfaces with override and virtual ~Base() = default; for closed sets of types prefer std::variant to avoid heap allocations and vtable indirection.',
          topics: ['lambda closure types and capture clauses', 'init-captures for moving unique_ptr into lambdas', 'dangling [&] capture bugs in async/stored callbacks', 'virtual destructors, override, and final', 'virtual inheritance vs std::variant tradeoffs'],
          snippet: {
            lang: 'cpp',
            code: '#include <algorithm>\n#include <vector>\n\nint count_above(const std::vector<double>& xs, double limit) {\n    return static_cast<int>(std::ranges::count_if(\n        xs, [limit](double v) { return v > limit; }));\n}',
            caption: 'Capturing limit explicitly by value keeps the lambda self-contained and safe.',
          },
          practice:
            'Compare an interface-based Shape hierarchy (virtual area() + unique_ptr<Shape>) against a std::variant<Circle, Rect> vector, checking memory layout and ease of adding operations.',
        },
        {
          id: 'cmake-sanitizers-and-testing',
          title: 'Modern target-based CMake, sanitizers, and Catch2/GTest',
          summary:
            'Modern CMake (3.20+) models builds around targets and transitive usage requirements—not global include_directories or add_compile_options. Declare targets with add_library and wire dependencies via target_link_libraries(app PRIVATE mylib), target_include_directories, and target_compile_features(mylib PUBLIC cxx_std_20). Configure a sanitizer preset (-fsanitize=address,undefined -fno-omit-frame-pointer) and run Catch2 or GoogleTest via ctest on every build.',
          topics: ['target-based CMake (PRIVATE/PUBLIC/INTERFACE)', 'CMakePresets.json for Debug/ASan/Release', 'header vs .cpp translation-unit separation', 'Catch2 / GoogleTest and ctest', 'compile_commands.json for clangd and clang-tidy'],
          practice:
            'Create a CMakeLists.txt with a library target, executable target, and Catch2/GTest unit test target, plus a CMakePresets.json running Debug+ASan/UBSan and Release builds.',
        },
      ],
      checkpoint:
        'Build a multi-file CMake C++20 FEN chess board parser or Ramer-Douglas-Peucker trail simplifier using Rule-of-Zero types, std::span, C++20 ranges, and unit tests passing under ASan/UBSan.',
    },
    {
      level: 'advanced',
      title: 'Templates, Concepts, concurrency, constexpr, and custom memory',
      goal: 'Write concept-constrained generic libraries, safe multi-threaded C++20 programs, compile-time constexpr algorithms, and arena-backed allocators.',
      lessons: [
        {
          id: 'templates-deduction-and-concepts',
          title: 'Templates, C++20 Concepts, and variadic fold expressions',
          summary:
            'C++ templates generate specialized machine code per concrete type at compile time (monomorphization), eliminating runtime dispatch overhead. Before C++20, invalid template arguments produced multi-page error waterfalls; C++20 Concepts (concept, requires) constrain template parameters directly at the API boundary so diagnostics point straight to the violated requirement. Combine concepts with variadic templates and C++17 fold expressions ((args + ...)) to write terse, type-safe generic utilities.',
          topics: ['function and class template instantiation', 'C++20 concept and requires clauses', 'standard concepts (<concepts>: integral, invocable)', 'variadic templates and fold expressions', 'template specialization and header definitions'],
          snippet: {
            lang: 'cpp',
            code: '#include <concepts>\n\ntemplate <typename T>\nconcept Numeric = std::integral<T> || std::floating_point<T>;\n\ntemplate <Numeric... Ts>\nconstexpr auto sum_all(Ts... xs) {\n    return (xs + ... + 0);\n}',
            caption: 'Concepts catch invalid types (like std::string) at the call site with a single crisp error.',
          },
          practice:
            'Define a HashableStreamable concept requiring std::hash<T> and operator<<, then write a variadic log_all(Ts&&...) helper using a fold expression and verify diagnostics on non-conforming types.',
        },
        {
          id: 'perfect-forwarding-and-type-erasure',
          title: 'Perfect forwarding, std::forward, and type erasure',
          summary:
            'In a deduced template parameter T&&, the && is a forwarding (universal) reference that preserves whether the caller passed an lvalue or an rvalue; passing std::forward<T>(arg) forwards that exact value category to inner constructors (how vector::emplace_back constructs objects in place without temporary copies). When you want polymorphic behavior across unrelated value types without forcing a shared base class, use type erasure (the pattern behind std::function) combining a hidden virtual concept with Small Buffer Optimization.',
          topics: ['forwarding references (T&&) vs rvalue refs', 'reference collapsing rules and std::forward<T>', 'in-place construction (emplace_back, std::in_place)', 'std::function overhead and Small Buffer Optimization', 'value-semantic type erasure pattern'],
          snippet: {
            lang: 'cpp',
            code: '#include <memory>\n#include <utility>\n\ntemplate <typename T, typename... Args>\nstd::unique_ptr<T> make_box(Args&&... args) {\n    return std::unique_ptr<T>(new T(std::forward<Args>(args)...));\n}',
            caption: 'std::forward preserves lvalues as copies and rvalues as moves through wrapper layers.',
          },
          practice:
            'Write a generic timed_call(Fn&& fn, Args&&... args) wrapper using std::forward and std::invoke that works for void and non-void return types, including move-only arguments.',
        },
        {
          id: 'constexpr-consteval-and-metaprogramming',
          title: 'Compile-time execution: constexpr, consteval, and if constexpr',
          summary:
            'Modern C++20 lets nearly the entire core language—loops, structs, std::array, even transient std::vector and std::string allocations—run inside the compiler via constexpr (runs at compile time or runtime) and consteval (guaranteed compile-time only). Combine if constexpr with <type_traits> to branch on type properties at compile time without compiling untaken branches, and lock invariants into static_assert so lookup tables, CRC tables, and parsers are validated before the binary ever ships.',
          topics: ['constexpr vs consteval vs constinit', 'compile-time lookup tables and CRC-32 generation', 'if constexpr compile-time branching', '<type_traits> (remove_cvref_t, is_trivially_copyable_v)', 'static_assert compile-time unit tests'],
          snippet: {
            lang: 'cpp',
            code: '#include <array>\n#include <cstdint>\n\nconsteval std::array<std::uint32_t, 256> make_crc_table() {\n    std::array<std::uint32_t, 256> t{};\n    for (std::uint32_t i = 0; i < 256; ++i) {\n        std::uint32_t c = i;\n        for (int b = 0; b < 8; ++b) c = (c & 1) ? (0xEDB88320u ^ (c >> 1)) : (c >> 1);\n        t[i] = c;\n    }\n    return t;\n}\nconstexpr auto CRC32_TABLE = make_crc_table();',
            caption: 'consteval guarantees the 256-entry CRC-32 table is baked into .rodata with zero startup cost.',
          },
          practice:
            'Implement a consteval FNV-1a 64-bit string hash and a constexpr hex-string decoder with static_assert tests, verifying via objdump/Godbolt that the runtime value is a single constant.',
        },
        {
          id: 'concurrency-jthread-mutexes-and-atomics',
          title: 'C++20 concurrency: jthread, scoped_lock, and std::atomic',
          summary:
            'Prefer C++20 std::jthread over raw std::thread: jthread joins automatically in its destructor (preventing accidental std::terminate crashes) and carries a built-in std::stop_token for cooperative cancellation. Lock one or more mutexes cleanly with std::scoped_lock (which uses a deadlock-avoidance algorithm when locking multiple mutexes at once), never invoke unknown user callbacks while holding a lock, and use std::atomic<T> with explicit memory orders for shared flags—verifying every concurrent suite under -fsanitize=thread.',
          topics: ['std::jthread and cooperative std::stop_token', 'std::mutex, std::scoped_lock, std::unique_lock', 'std::condition_variable_any with stop_token', 'std::atomic<T> and memory_order', 'ThreadSanitizer (-fsanitize=thread) verification'],
          snippet: {
            lang: 'cpp',
            code: '#include <mutex>\n#include <thread>\n\nvoid transfer(std::mutex& m1, int& a, std::mutex& m2, int& b, int amt) {\n    std::scoped_lock lock{m1, m2}; // deadlock-free multi-lock\n    a -= amt;\n    b += amt;\n}',
            caption: 'std::scoped_lock acquires both mutexes without lock-order inversion deadlocks.',
          },
          practice:
            'Build a multi-threaded tile renderer or bounded worker pool using std::jthread, std::stop_token, and a mutex/condition_variable queue, passing stress tests under -fsanitize=thread.',
        },
        {
          id: 'custom-allocators-pmr-and-lifetimes',
          title: 'Polymorphic memory resources (pmr), arenas, and std::bit_cast',
          summary:
            'Default global new/delete hits thread-safe heap bookkeeping on every small node, crushing latency in parsers, game frames, and trading engines. Standard C++17 <memory_resource> provides drop-in std::pmr::monotonic_buffer_resource (bump arena) and std::pmr::unsynchronized_pool_resource usable directly with std::pmr::vector and std::pmr::string—resetting an entire request\'s allocations in O(1) time. For low-level binary conversions, use C++20 std::bit_cast<To>(from) instead of pointer casts to reinterpret bits safely without strict-aliasing UB.',
          topics: ['std::pmr::monotonic_buffer_resource stack/heap arenas', 'std::pmr::unsynchronized_pool_resource', 'std::bit_cast<To>(from) safe bit reinterpretation', 'object lifetime, std::construct_at, std::destroy_at', 'eliminating heap fragmentation in parsers/games'],
          snippet: {
            lang: 'cpp',
            code: '#include <array>\n#include <cstddef>\n#include <memory_resource>\n#include <vector>\n\nvoid process_frame() {\n    std::array<std::byte, 4096> stack_buf;\n    std::pmr::monotonic_buffer_resource arena{stack_buf.data(), stack_buf.size()};\n    std::pmr::vector<int> scratch{&arena};\n    scratch.push_back(42); // zero global heap calls while <= 4 KB\n}',
            caption: 'Backing a monotonic_buffer_resource with a stack array eliminates malloc completely for typical frames.',
          },
          practice:
            'Benchmark parsing 50,000 JSON tokens into standard std::vector/std::string versus std::pmr containers backed by a monotonic_buffer_resource.',
        },
        {
          id: 'exception-safety-and-cpp20-coroutines',
          title: 'Exception-safety guarantees and C++20 coroutines',
          summary:
            'Every mutating C++ operation should document its exception guarantee: basic (no leaks, valid invariants), strong (commit-or-rollback via copy-and-swap), or nothrow (noexcept). Never let an exception escape a destructor—if a second exception is already unwinding the stack, C++ immediately calls std::terminate. C++20 also introduces compiler-generated stackless coroutines (co_yield, co_await, co_return) that turn lazy generators and async I/O state machines into linear code (with std::generator standardized in C++23).',
          topics: ['basic, strong (copy-and-swap), and noexcept guarantees', 'why destructors are implicitly noexcept', 'std::expected<T, E> (C++23) value-based errors', 'C++20 stackless coroutines (co_yield, co_await)', 'promise_type and coroutine_handle mechanics'],
          practice:
            'Implement a copy-and-swap assignment operator upholding the strong exception guarantee, then write a minimal C++20 Generator<int> coroutine (or use C++23 std::generator) yielding Fibonacci numbers.',
        },
      ],
      checkpoint:
        'Build a parallel tile ray tracer or PMR arena-backed JSON parser using C++20 Concepts, std::jthread with std::stop_token, std::pmr::monotonic_buffer_resource, and passing ASan/UBSan/TSan suites.',
    },
    {
      level: 'expert',
      title: 'ABI/Pimpl, zero-overhead assembly, SIMD, and C++ library engineering',
      goal: 'Control binary boundaries with Pimpl, audit generated assembly and cache behavior, build lock-free real-time queues, and ship installable CMake packages.',
      lessons: [
        {
          id: 'pimpl-abi-stability-and-modules',
          title: 'Pimpl firewalls, C++ ABI rules, and C++20 Modules',
          summary:
            'In C++, adding a private member variable to a public header class changes sizeof(T) and breaks binary compatibility (ABI) for every downstream library, while also triggering cascading rebuilds across hundreds of .cpp files. The Pimpl (Pointer to Implementation) idiom hides private members behind a std::unique_ptr<Impl>—just remember to declare ~Widget() in the header and define Widget::~Widget() = default in the .cpp file where Impl is complete, otherwise unique_ptr fails to compile. For compile-time speed, understand how C++20 Modules replace textual #include parsing.',
          topics: ['Pimpl idiom with unique_ptr<Impl>', 'defining ~Widget() = default in the .cpp file', 'Itanium C++ ABI name mangling and vtable breakage', 'extern "C" stable FFI boundaries', 'C++20 Modules (export module / import)'],
          snippet: {
            lang: 'cpp',
            code: '// widget.hpp\n#include <memory>\nclass Widget {\n    struct Impl;\n    std::unique_ptr<Impl> impl_;\npublic:\n    Widget();\n    ~Widget(); // defined in widget.cpp where Impl is complete\n    Widget(Widget&&) noexcept;\n    Widget& operator=(Widget&&) noexcept;\n};',
            caption: 'Declaring the destructor in the header and defaulting it in the .cpp lets Pimpl compile cleanly.',
          },
          practice:
            'Refactor an existing C++ class into a Pimpl header/source pair, add private fields inside Impl, and confirm downstream files do not need recompiling when only widget.cpp changes.',
        },
        {
          id: 'inspecting-assembly-and-zero-overhead',
          title: 'Auditing zero-overhead abstractions in generated assembly',
          summary:
            'C++ abstractions are only "zero-overhead" if the optimizer actually eliminates them. Inspect optimized assembly (-O3 on Compiler Explorer or objdump -d) to confirm std::span, std::ranges, lambdas, and small structs inline completely into registers, and rely on C++17 guaranteed copy elision (NRVO/RVO) instead of mistakenly writing return std::move(local) (which actually prevents RVO!). Look for unexpected heap allocations, missed devirtualization, or pointer aliasing blocking SIMD vectorization.',
          topics: ['Compiler Explorer (-O3) assembly auditing', 'guaranteed copy elision and why return std::move(x) hurts', 'inlining and devirtualization (final)', 'aliasing and missed auto-vectorization', 'inspecting template bloat with bloaty / nm'],
          practice:
            'Compare Compiler Explorer -O3 assembly for a raw pointer loop, a std::span range loop, and a virtual interface call over 10,000 floats, observing where SIMD vectorization succeeds or stalls.',
        },
        {
          id: 'data-oriented-design-and-simd',
          title: 'Data-Oriented Design, flat hash maps, and SIMD intrinsics',
          summary:
            'Standard std::unordered_map guarantees pointer stability across rehashes, which forces separate heap-allocated linked-list nodes per entry—causing cache misses on every lookup; high-performance code replaces it with open-addressing flat hash maps (like Abseil flat_hash_map or custom Robin Hood tables). Structure hot entity arrays as Structure-of-Arrays (SoA) for dense cache-line streaming, pad cross-thread atomics with alignas(64), and leverage explicit SIMD (x86 AVX2 / ARM NEON or portable Google Highway) when auto-vectorization falls short.',
          topics: ['why std::unordered_map chases pointers', 'open-addressing flat hash maps', 'Structure-of-Arrays (SoA) cache utilization', 'false sharing and alignas(64) padding', 'portable SIMD (Highway / xsimd / intrinsics)'],
          practice:
            'Benchmark 1 million random lookups in std::unordered_map versus a compact open-addressing linear-probing hash table, measuring LLC cache misses with Linux perf stat.',
        },
        {
          id: 'benchmarking-profiling-and-perf',
          title: 'Microbenchmarking, perf/Tracy profiling, LTO, and PGO',
          summary:
            'Measuring C++ performance accurately requires defeating dead-code elimination using Google Benchmark\'s benchmark::DoNotOptimize(val) and benchmark::ClobberMemory(), pinning CPU frequency scaling, and comparing statistical medians across runs. Pair microbenchmarks with whole-program sampling profilers (Linux perf, Tracy for frame-by-frame engines, or Intel VTune), and measure release-build multipliers like Link-Time Optimization (-flto) and Profile-Guided Optimization (-fprofile-generate / -fprofile-use) on real workloads.',
          topics: ['Google Benchmark (DoNotOptimize, ClobberMemory)', 'Linux perf record/report and flamegraphs', 'Tracy frame-based real-time profiler', 'Link-Time Optimization (-flto / ThinLTO)', 'Profile-Guided Optimization (PGO) workflow'],
          practice:
            'Write a Google Benchmark suite comparing three sorting or graph-traversal implementations, inspect hardware counters via perf stat, and measure the delta from enabling -flto.',
        },
        {
          id: 'lock-free-programming-and-memory-model',
          title: 'C++ memory model, CAS loops, and real-time lock-free queues',
          summary:
            'Hard real-time threads (such as audio DSP callbacks or robotics control loops) must never lock a mutex, allocate on the heap, or perform blocking syscalls—otherwise priority inversion causes audible glitches or missed deadlines. Master the C++11 memory model\'s release-acquire synchronization and compare_exchange_weak CAS loops to build wait-free Single-Producer Single-Consumer (SPSC) ring buffers with cache-line-padded atomic indices, and understand why ABA bugs make multi-producer lock-free structures far trickier.',
          topics: ['happens-before and release-acquire chains', 'compare_exchange_weak vs compare_exchange_strong', 'wait-free SPSC ring buffers for audio/telemetry', 'the ABA problem in lock-free stacks', 'real-time thread rules (no locks, no malloc, no syscalls)'],
          snippet: {
            lang: 'cpp',
            code: '#include <atomic>\n#include <cstddef>\n\nstruct alignas(64) AlignedCursor { std::atomic<std::size_t> idx{0}; };\n\ntemplate <typename T, std::size_t N>\nclass SpscRing {\n    static_assert((N & (N - 1)) == 0, "N must be power of two");\n    AlignedCursor head_{}, tail_{};\n    T slots_[N]{};\n};',
            caption: 'Cache-line alignment keeps producer head writes from invalidating the consumer\'s tail cache line.',
          },
          practice:
            'Complete try_push and try_pop on SpscRing using relaxed/acquire/release memory orders and stress-test 20 million handoffs across two std::jthreads under -fsanitize=thread.',
        },
        {
          id: 'packaging-cmake-exports-and-hardening',
          title: 'Installable CMake packages, vcpkg/Conan, and CI hardening',
          summary:
            'Shipping a reusable C++ library cleanly means exporting a relocatable CMake package (install(TARGETS ... EXPORT ...), install(EXPORT ...), and configure_package_config_file) so downstream consumers simply write find_package(MyLib REQUIRED) and target_link_libraries(app PRIVATE MyLib::MyLib). Manage transitive dependencies reproducibly with vcpkg or Conan manifests, and enforce clang-tidy (cppcoreguidelines-*, bugprone-*, modernize-*), ASan/UBSan/TSan matrices, and libFuzzer targets in CI.',
          topics: ['install(EXPORT) and MyLibConfig.cmake generation', 'namespaced alias targets (MyLib::MyLib)', 'vcpkg and Conan manifest dependency management', 'clang-tidy C++ Core Guidelines checks', 'CI sanitizer and libFuzzer verification'],
          practice:
            'Add CMake install/export rules to a library, install it into a local prefix directory, and build a brand-new consumer project in another folder using find_package.',
        },
      ],
      checkpoint:
        'Deliver an installable CMake C++20 library with a Pimpl ABI boundary, lock-free or SoA hot path, Google Benchmark + perf report, clean clang-tidy/ASan/UBSan/TSan runs, and a standalone find_package consumer.',
    },
  ],
  projects: [
    {
      id: 'ppm-mandelbrot-cpp',
      title: 'C++20 PPM image and Mandelbrot fractal renderer',
      level: 'foundation',
      pitch:
        'Render high-resolution color gradients and escape-time Mandelbrot fractals to binary P6 PPM images using std::vector<std::uint8_t>, brace initialization, and std::format CLI diagnostics. Practice clean C++20 value semantics with zero raw pointers.',
      skills: ['std::vector and <cstdint>', 'std::format and binary fstream', 'strict C++20 compilation'],
      milestones: [
        'Write a reusable RGB framebuffer backed by std::vector with bounds-safe pixel indexing',
        'Implement smooth-coloring Mandelbrot rendering configurable via command-line flags',
        'Verify output opens in standard viewers and builds cleanly under -Wall -Wextra -Werror',
      ],
    },
    {
      id: 'word-concordance-cli',
      title: 'Zero-allocation string_view word concordance CLI',
      level: 'foundation',
      pitch:
        'Walk a directory of text files via std::filesystem, tokenize words with std::string_view, and emit an alphabetically sorted concordance mapping every word to its file and line numbers. Handle malformed or unreadable files gracefully.',
      skills: ['std::string_view', 'std::filesystem', 'std::map and std::vector'],
      milestones: [
        'Traverse input files recursively with std::filesystem::recursive_directory_iterator',
        'Tokenize lines using std::string_view slices without per-token heap allocations',
        'Print deterministic sorted concordance output and verify Unicode/empty-file edge cases',
      ],
    },
    {
      id: 'chess-fen-move-engine',
      title: 'Chess FEN board decoder and pseudo-legal move generator',
      level: 'core',
      pitch:
        'Parse Forsyth-Edwards Notation (FEN) strings into a compact std::array<Piece, 64> board using scoped enum class types, std::optional, and std::from_chars, then render ASCII boards and generate legal knight, slider, and castling moves. Round-trip every position back to FEN.',
      skills: ['std::array and enum class', 'std::optional and from_chars', 'Catch2/GTest unit suites'],
      milestones: [
        'Decode and validate all six FEN fields (ranks, active side, castling, en passant, clocks)',
        'Generate legal moves and verify perft node counts against standard chess benchmark positions',
        'Round-trip parsed boards back to identical FEN strings under -fsanitize=address,undefined',
      ],
    },
    {
      id: 'polyline-rdp-simplifier',
      title: 'Ramer-Douglas-Peucker GPS trail simplifier with C++20 ranges',
      level: 'core',
      pitch:
        'Load GPX/CSV coordinate tracks into contiguous std::vector storage and reduce point counts under configurable distance tolerances using std::span sub-slices and C++20 ranges algorithms. Measure compression ratios and maximum geometric deviation.',
      skills: ['std::span sub-slicing', 'C++20 <ranges> projections', 'CMake and ASan/UBSan'],
      milestones: [
        'Compute perpendicular point-to-segment distances cleanly on immutable Point value structs',
        'Implement recursive or stack-based RDP simplification operating on std::span<const Point>',
        'Verify simplified paths preserve endpoints and stay within epsilon across test tracks',
      ],
    },
    {
      id: 'raii-scratch-pipeline',
      title: 'Move-only RAII temporary-file staging library',
      level: 'core',
      pitch:
        'Design a reusable CMake C++20 library that wraps OS temporary files in move-only RAII handles for safe ownership transfer across pipeline stages. Commit outputs atomically on success while guaranteeing automatic deletion on exceptions or early returns.',
      skills: ['Rule of Five move-only RAII', 'atomic file commits', 'modern target-based CMake'],
      milestones: [
        'Implement a noexcept move-only TempFile handle with std::exchange cleanup semantics',
        'Verify safe storage inside std::vector<TempFile> and automatic unlink on thrown exceptions',
        'Package with a clean CMakeLists.txt, CMakePresets.json, and Catch2/GTest test suite',
      ],
    },
    {
      id: 'parallel-tile-raytracer',
      title: 'Multi-threaded tile ray tracer with std::jthread and stop_token',
      level: 'advanced',
      pitch:
        'Render scenes with diffuse, metallic, and dielectric spheres into a shared pixel buffer partitioned into independent 32×32 tiles dispatched across std::jthread workers using an atomic work counter. Support responsive cooperative cancellation via std::stop_token.',
      skills: ['std::jthread and std::stop_token', 'std::atomic work distribution', 'std::span tile views'],
      milestones: [
        'Implement ray-sphere/BVH intersection and Monte Carlo path sampling in clean value types',
        'Dispatch disjoint 32×32 tiles across hardware_concurrency() jthreads without mutex contention',
        'Verify bit-identical deterministic output vs serial rendering under -fsanitize=thread',
      ],
      stretch: 'Add a BVH acceleration structure and compare rays/sec with Linux perf stat.',
    },
    {
      id: 'pmr-json-parser',
      title: 'PMR arena-backed zero-copy JSON parser and query engine',
      level: 'advanced',
      pitch:
        'Build a strict JSON parser whose AST nodes use std::variant, std::string_view slices into the input buffer, and std::pmr::monotonic_buffer_resource arenas so entire documents parse in a handful of allocations and tear down in O(1). Harden it with libFuzzer.',
      skills: ['std::pmr arenas', 'std::variant and std::visit', 'libFuzzer and ASan/UBSan'],
      milestones: [
        'Represent JSON values via std::variant backed by pmr::vector and pmr::map containers',
        'Benchmark parse + destroy latency against standard std::allocator containers on 10 MB files',
        'Run a Clang libFuzzer harness with ASan/UBSan and enforce recursion-depth safety limits',
      ],
    },
    {
      id: 'constexpr-glob-matcher',
      title: 'Compile-time constexpr glob and perfect-hash library',
      level: 'advanced',
      pitch:
        'Use C++20 Concepts, consteval, and if constexpr to compile static string lookup tables and glob/wildcard matchers at build time with static_assert test suites. Verify via Compiler Explorer that runtime dispatch reduces to constant-time table probes.',
      skills: ['consteval and constexpr', 'C++20 Concepts', 'Compiler Explorer assembly audit'],
      milestones: [
        'Implement a consteval perfect/FNV hash table generator validated with static_assert',
        'Constrain generic lookup and glob-matching APIs cleanly with C++20 Concepts',
        'Audit generated -O3 assembly to verify zero runtime table initialization overhead',
      ],
    },
    {
      id: 'offline-astar-route-library',
      title: 'Installable CMake A* road-graph routing engine with Pimpl ABI',
      level: 'expert',
      pitch:
        'Build a high-speed shortest-path library using Compact Sparse Row (CSR) SoA graph arrays hidden behind a Pimpl ABI boundary, exported as an installable find_package CMake package. Benchmark query latencies with Google Benchmark and perf stat.',
      skills: ['SoA CSR graph layout', 'Pimpl ABI firewall', 'installable CMake and perf'],
      milestones: [
        'Import OpenStreetMap/edge-list graphs into contiguous CSR arrays for cache-friendly A* search',
        'Encapsulate internals behind a Pimpl public header and export a relocatable CMake package',
        'Build an external consumer via find_package and publish Google Benchmark + perf cache metrics',
      ],
    },
    {
      id: 'realtime-lockfree-audio-dsp',
      title: 'Real-time block audio DSP graph with lock-free SPSC control',
      level: 'expert',
      pitch:
        'Engineer a real-time audio synthesizer and filter graph (oscillators, biquad filters, delay lines) with preallocated audio buffers. Pass live parameter updates from UI threads over a wait-free cache-line-aligned SPSC ring buffer with zero locks or allocations on the audio thread.',
      skills: ['wait-free SPSC atomics', 'preallocated real-time DSP', 'SIMD / perf profiling'],
      milestones: [
        'Design zero-allocation block-processing DSP nodes with preallocated scratch buffers',
        'Implement a cache-line-padded SPSC ring buffer for lock-free parameter automation under TSan',
        'Verify zero heap calls on the audio thread and measure worst-case block deadlines with perf',
      ],
    },
  ],
  books: [
    {
      title: 'A Tour of C++ (3rd Edition)',
      author: 'Bjarne Stroustrup',
      kind: 'book',
      note: 'Concise, authoritative overview of modern C++20 by the language\'s creator—ideal for getting up to speed fast.',
    },
    {
      title: 'Effective Modern C++',
      author: 'Scott Meyers',
      kind: 'book',
      note: 'Essential 42-item guide to auto, move semantics, smart pointers, lambdas, and concurrency pitfalls.',
    },
    {
      title: 'C++ Concurrency in Action (2nd Edition)',
      author: 'Anthony Williams',
      kind: 'book',
      note: 'Deep, clear reference covering threads, locks, the C++11 memory model, atomics, and lock-free queues.',
    },
    {
      title: 'C++ Templates: The Complete Guide (2nd Edition)',
      author: 'David Vandevoorde, Nicolai M. Josuttis, and Douglas Gregor',
      kind: 'book',
      note: 'Definitive reference on template deduction, variadic templates, type traits, and generic library design.',
    },
  ],
  resources: [
    {
      title: 'cppreference C++ reference',
      kind: 'docs',
      url: 'https://en.cppreference.com/w/cpp',
      free: true,
      note: 'The indispensable community-maintained reference for every C++11/14/17/20/23 feature and STL algorithm.',
    },
    {
      title: 'C++ Core Guidelines',
      kind: 'docs',
      url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines',
      free: true,
      note: 'Modern best practices curated by Bjarne Stroustrup and Herb Sutter for safe, fast, idiomatic C++.',
    },
    {
      title: 'LearnCpp',
      kind: 'course',
      url: 'https://www.learncpp.com/',
      free: true,
      note: 'Thorough, continuously updated modern C++ tutorial series from first program to templates and RAII.',
    },
    {
      title: 'Compiler Explorer (Godbolt)',
      kind: 'tool',
      url: 'https://godbolt.org/',
      free: true,
      note: 'Inspect GCC, Clang, and MSVC assembly output live to verify inlining, copy elision, and SIMD.',
    },
    {
      title: 'Standard C++ Foundation',
      kind: 'docs',
      url: 'https://isocpp.org/',
      free: true,
      note: 'Official C++ standards news, FAQ, and ISO committee proposal links.',
    },
  ],
}
