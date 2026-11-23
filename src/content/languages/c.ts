import type { Language } from '../schema'

export const language: Language = {
  id: 'c',
  name: 'C',
  family: 'systems',
  year: 1972,
  creators: 'Dennis Ritchie',
  paradigms: ['procedural', 'structured', 'imperative'],
  typing: 'static, weak, explicit',
  usedFor: ['operating system kernels', 'embedded firmware', 'compilers and language runtimes', 'high-performance native libraries'],
  tagline: 'Learn what a running program owes to its compiler, memory layout, and operating system.',
  hello: {
    lang: 'c',
    code: '#include <stdio.h>\n\nint main(void) {\n    puts("Hello from C");\n    return 0;\n}',
  },
  visual: 'memory-stack-heap',
  related: ['cpp', 'rust', 'zig', 'x86-assembly', 'arm-assembly'],
  stages: [
    {
      level: 'foundation',
      title: 'Compilation, types, control flow, and byte I/O',
      goal: 'Compile strict C17 programs with warnings enabled, reason about integer representations, and process text or binary streams safely.',
      lessons: [
        {
          id: 'compiler-pipeline-and-main',
          title: 'The C compilation pipeline, flags, and main',
          summary:
            'C source code travels through four distinct phases—preprocessing, compilation to assembly, assembling into object files, and linking with the C runtime—before becoming an executable. Always compile with -std=c17 -Wall -Wextra -Wpedantic so the compiler catches uninitialized reads, format mismatches, and implicit conversions before they become runtime crashes. Write int main(void) rather than int main() in C17, because empty parentheses in C declare a function taking unspecified arguments instead of zero arguments.',
          topics: ['preprocessing, compilation, assembly, linking', 'gcc/clang -std=c17 -Wall -Wextra -Wpedantic', 'int main(void) and argc/argv', 'EXIT_SUCCESS and EXIT_FAILURE', 'standard headers (<stdio.h>, <stdlib.h>)'],
          snippet: {
            lang: 'c',
            code: '#include <stdio.h>\n#include <stdlib.h>\n\nint main(int argc, char **argv) {\n    if (argc < 2) {\n        fprintf(stderr, "usage: %s <name>\\n", argv[0]);\n        return EXIT_FAILURE;\n    }\n    printf("ready: %s\\n", argv[1]);\n    return EXIT_SUCCESS;\n}',
            caption: 'Compile with: cc -std=c17 -Wall -Wextra -Wpedantic main.c -o app',
          },
          practice:
            'Compile a small greeting CLI with cc -E, cc -S, and cc -c to inspect the preprocessed source, generated assembly, and object file separately before linking.',
        },
        {
          id: 'integer-types-and-conversions',
          title: 'Fixed-width integers, promotions, and overflow rules',
          summary:
            'Built-in types like int and long vary in width across platforms (LP64 on Linux versus LLP64 on Windows), so systems code relies on <stdint.h> types such as uint32_t, int64_t, and size_t whenever bit width matters. C implicitly promotes types narrower than int and converts mixed signed/unsigned operands to unsigned, which turns expressions like -1 < 1u into false. Unsigned arithmetic wraps cleanly modulo 2^N, whereas signed integer overflow is undefined behavior that lets optimizing compilers delete your bounds checks.',
          topics: ['<stdint.h> (int32_t, uint64_t, size_t)', 'signed vs unsigned two\'s complement', 'integer promotion and usual arithmetic conversions', 'unsigned wraparound vs signed overflow UB', '<inttypes.h> PRIu64 format macros'],
          snippet: {
            lang: 'c',
            code: '#include <inttypes.h>\n#include <stdint.h>\n#include <stdio.h>\n\nint main(void) {\n    uint32_t a = 3000000000u;\n    uint64_t doubled = (uint64_t)a * 2u;\n    printf("doubled = %" PRIu64 "\\n", doubled);\n    return 0;\n}',
            caption: 'Widen an operand before multiplying so intermediate arithmetic does not overflow.',
          },
          practice:
            'Write a program that prints sizeof and min/max bounds from <limits.h> and <stdint.h>, then test what -Wsign-compare warns about when comparing an int against a size_t.',
        },
        {
          id: 'control-flow-and-functions',
          title: 'Control flow, block scope, and pass-by-value functions',
          summary:
            'Every argument in C is passed by value: a function receives its own private copy on the call stack and cannot mutate the caller\'s variable directly unless given its address. Declare loop counters inside for (size_t i = 0; i < n; ++i) to keep scope tight, and end every switch case with break unless you document an intentional fallthrough. A classic beginner bug is writing if (x = 0) instead of if (x == 0), which silently assigns zero and evaluates false unless -Wparentheses catches it.',
          topics: ['for, while, do-while loop invariants', 'switch statements and fallthrough traps', 'pass-by-value parameter copying', 'function prototypes vs definitions', 'automatic vs static storage duration'],
          snippet: {
            lang: 'c',
            code: '#include <stddef.h>\n\nstatic int clamp(int value, int lo, int hi) {\n    if (value < lo) return lo;\n    if (value > hi) return hi;\n    return value;\n}',
            caption: 'Mark file-private helpers static so they do not pollute the global link namespace.',
          },
          practice:
            'Implement a temperature and unit converter CLI using a switch statement over unit flags, compiling with -Wimplicit-fallthrough to catch missing break statements.',
        },
        {
          id: 'arrays-and-c-strings',
          title: 'Contiguous arrays, NUL-terminated strings, and safe formatting',
          summary:
            'A C array is a contiguous block of identically typed elements with no runtime length field and no automatic bounds checking. C strings are char arrays terminated by a zero byte (\'\\0\'), meaning a string of five characters requires six bytes of storage; forgetting that extra byte corrupts adjacent stack memory. Never call removed or unbounded functions like gets or raw strcpy on untrusted input—use fgets, snprintf, and explicit buffer capacities everywhere.',
          topics: ['contiguous array storage and sizeof(a) / sizeof(a[0])', 'NUL-terminated char arrays vs string literals', 'why string literals are read-only', 'fgets and snprintf bounded text handling', 'buffer overflow mechanics'],
          snippet: {
            lang: 'c',
            code: '#include <stdio.h>\n\nint main(void) {\n    char buf[32];\n    int n = snprintf(buf, sizeof buf, "sensor-%03d", 7);\n    if (n < 0 || (size_t)n >= sizeof buf) {\n        fprintf(stderr, "label truncated\\n");\n    }\n    puts(buf);\n    return 0;\n}',
            caption: 'snprintf always NUL-terminates and returns the length it would have written.',
          },
          practice:
            'Write a line-trimming helper using fgets and strcspn that reads arbitrarily long lines from stdin without overflowing a fixed 64-byte stack buffer, flagging truncated lines.',
        },
        {
          id: 'byte-io-and-eof',
          title: 'Stream I/O, binary mode, and the getchar EOF trap',
          summary:
            'Standard library streams (FILE *) wrap OS file descriptors with user-space buffering: stdout is line-buffered on terminals and block-buffered when piped, while stderr is unbuffered so diagnostics appear immediately. Functions like getchar and fgetc return int—not char—so they can represent all 256 unsigned byte values plus the negative EOF sentinel. Storing getchar() into a char either turns valid 0xFF bytes into false EOF on signed-char platforms or creates an infinite loop on unsigned-char platforms like ARM.',
          topics: ['FILE *, fopen ("rb"/"wb"), fclose', 'why getchar returns int instead of char', 'fread and fwrite for binary records', 'feof vs ferror distinction', 'stdout vs stderr buffering and fflush'],
          snippet: {
            lang: 'c',
            code: '#include <stdio.h>\n\nint main(void) {\n    unsigned long count = 0;\n    int ch;\n    while ((ch = getchar()) != EOF) {\n        if (ch == \'\\n\') ++count;\n    }\n    if (ferror(stdin)) return 1;\n    printf("%lu lines\\n", count);\n    return 0;\n}',
            caption: 'Keep ch as int until after checking EOF so 0xFF bytes are never misread.',
          },
          practice:
            'Write a binary-safe byte counter that opens a file in "rb" mode, tallies all 256 byte values using an unsigned long[256] table, and verifies embedded NUL and 0xFF bytes.',
        },
        {
          id: 'bitwise-and-representations',
          title: 'Bitwise masks, shifting hazards, and endianness',
          summary:
            'C maps directly onto CPU bit instructions (&, |, ^, ~, <<, >>), making it ideal for packing protocol headers, hardware register flags, and compact bitsets. Always perform bit manipulation on unsigned types (such as uint32_t) because left-shifting into a signed bit or shifting by a count greater than or equal to the type\'s width is undefined behavior. When reading multi-byte integers from files or networks, assemble bytes explicitly with shifts and masks rather than assuming host endianness matches the wire format.',
          topics: ['bit masks, set/clear/toggle idioms', 'unsigned shift safety vs signed shift UB', 'little-endian vs big-endian byte order', 'inspecting object bytes via unsigned char *', 'bit-fields vs explicit masks'],
          snippet: {
            lang: 'c',
            code: '#include <stdint.h>\n\nstatic uint32_t read_le32(const uint8_t b[4]) {\n    return (uint32_t)b[0]\n         | ((uint32_t)b[1] << 8)\n         | ((uint32_t)b[2] << 16)\n         | ((uint32_t)b[3] << 24);\n}',
            caption: 'Explicit shift-and-OR decoding is portable across both little- and big-endian CPUs.',
          },
          practice:
            'Implement read_be32, write_be32, and a 64-bit flag-set printer that tests, sets, clears, and toggles individual bits while decoding a sample binary packet header.',
        },
      ],
      checkpoint:
        'Build a hex-dump and byte-frequency CLI compiled with -std=c17 -Wall -Wextra -Werror that reads any binary file via "rb" mode, displays 16-byte hex/ASCII rows, and reports embedded NUL and non-ASCII counts.',
    },
    {
      level: 'core',
      title: 'Pointers, structs, heap memory, and multi-file builds',
      goal: 'Design multi-module C libraries with explicit pointer ownership, padded structs, safe heap growth, and deterministic cleanup paths.',
      lessons: [
        {
          id: 'pointers-addresses-and-decay',
          title: 'Pointers, pointer arithmetic, const correctness, and array decay',
          summary:
            'A pointer holds a typed memory address; adding 1 to a T * advances the address by sizeof(T) bytes, which is why indexing a[i] is defined identically to *(a + i). When an array is passed to a function it decays to a pointer to its first element, losing its size—so every buffer API must accept an explicit (const T *ptr, size_t len) pair. Master const placement by reading right-to-left: const int *p cannot mutate the integer, whereas int * const p cannot be reseated to another address.',
          topics: ['address-of (&) and dereference (*)', 'scaled pointer arithmetic', 'array-to-pointer decay and (ptr, len) pairs', 'const T * vs T * const', 'NULL checks and dangling stack pointers'],
          snippet: {
            lang: 'c',
            code: '#include <stddef.h>\n\ndouble sum_doubles(const double *xs, size_t n) {\n    double acc = 0.0;\n    for (size_t i = 0; i < n; ++i) {\n        acc += xs[i];\n    }\n    return acc;\n}',
            caption: 'Accepting const double * communicates read-only access and lets callers pass const arrays.',
          },
          practice:
            'Implement in-place array reversal, binary search returning a const int * pointer, and a safe slice-copy helper, testing empty and single-element ranges.',
        },
        {
          id: 'structs-unions-and-alignment',
          title: 'Structs, padding, alignment, and tagged unions',
          summary:
            'CPUs load aligned words efficiently, so the compiler inserts invisible padding bytes between struct members and at the end of a struct to satisfy each member\'s alignment requirement. Ordering members from largest alignment to smallest often shrinks a struct dramatically—reducing cache pressure across large arrays—and you can verify offsets with offsetof and _Alignof. To model sum types safely, wrap a union inside a struct paired with an enum tag so readers always know which union member is active.',
          topics: ['struct declaration and designated initializers', 'alignment, padding, offsetof, _Alignof', 'field ordering for compact layouts', 'tagged unions (enum + union)', 'why raw struct fwrite is non-portable'],
          snippet: {
            lang: 'c',
            code: '#include <stdint.h>\n\ntypedef enum { VAL_INT, VAL_DOUBLE } ValKind;\n\ntypedef struct {\n    ValKind kind;\n    union {\n        int64_t i;\n        double d;\n    } as;\n} Value;\n\nValue v = { .kind = VAL_DOUBLE, .as.d = 3.14 };',
            caption: 'Designated initializers (.field = ...) zero-initialize omitted members and resist field reordering.',
          },
          practice:
            'Compare sizeof and offsetof for two structs containing the same char, double, char, and uint32_t fields in naive versus alignment-sorted order.',
        },
        {
          id: 'heap-allocation-and-ownership',
          title: 'Dynamic memory: malloc, calloc, realloc, and ownership rules',
          summary:
            'Stack frames vanish when a function returns, so variable-sized or long-lived data lives on the heap via malloc, calloc (which zero-initializes and checks multiplication overflow), and realloc. Always size allocations from the pointer expression (T *p = malloc(n * sizeof *p)) and check for both size_t multiplication overflow and NULL returns. Never assign realloc directly back to the live pointer—p = realloc(p, sz) leaks the original block if allocation fails; assign to a temporary pointer first.',
          topics: ['malloc, calloc, realloc, free', 'sizeof *p idiom and overflow checks', 'safe realloc temporary-pointer pattern', 'use-after-free and double-free bugs', 'clear caller-owns vs callee-owns contracts'],
          snippet: {
            lang: 'c',
            code: '#include <stdint.h>\n#include <stdlib.h>\n\nint *grow_ints(int *buf, size_t *cap) {\n    size_t next = *cap ? *cap * 2 : 16;\n    if (next > SIZE_MAX / sizeof *buf) return NULL;\n    int *tmp = realloc(buf, next * sizeof *buf);\n    if (!tmp) return NULL;\n    *cap = next;\n    return tmp;\n}',
            caption: 'Guarding overflow and using a temporary pointer keeps the old buffer intact on failure.',
          },
          practice:
            'Build a growable byte buffer (struct buf { uint8_t *data; size_t len, cap; }) supporting append, reserve, and free, and run a stress test under -fsanitize=address.',
        },
        {
          id: 'translation-units-headers-and-make',
          title: 'Headers, linkage, translation units, and Makefiles',
          summary:
            'Real C programs are split into translation units (.c files) compiled independently into .o object files and joined by the linker. Public headers (.h) contain include guards, type definitions, and function declarations only—defining non-inline functions or global variables in a header triggers multiple-definition linker errors. Mark module-private helpers and globals static, and use a Makefile with -MMD -MP auto-generated dependency files so editing a header automatically rebuilds every affected object file.',
          topics: ['include guards (#ifndef / #define)', 'declarations in .h vs definitions in .c', 'static internal linkage vs extern', 'separate compilation into .o files', 'Makefile pattern rules and -MMD -MP'],
          practice:
            'Split a dynamic vector implementation into vec.h, vec.c, and main.c with a Makefile that builds debug (ASan/UBSan) and release (-O2) targets cleanly.',
        },
        {
          id: 'function-pointers-and-generic-callbacks',
          title: 'Function pointers, void * context, and dispatch tables',
          summary:
            'Function pointers let C express polymorphism, plugin hooks, state machines, and generic algorithms like qsort without runtime object overhead. Always wrap complex function-pointer declarations in a typedef so signatures remain readable, and pair every callback parameter with an opaque void *ctx pointer so callers can pass per-instance state instead of resorting to global variables. Casting a function pointer to the wrong signature and calling it is undefined behavior.',
          topics: ['typedef for function pointers', 'qsort and bsearch comparators', 'callback + void *ctx state pattern', 'jump/dispatch tables for state machines', 'type-safety discipline with void *'],
          snippet: {
            lang: 'c',
            code: '#include <stdlib.h>\n\nstatic int cmp_ints(const void *a, const void *b) {\n    int x = *(const int *)a;\n    int y = *(const int *)b;\n    return (x > y) - (x < y);\n}\n\nvoid sort_ints(int *xs, size_t n) {\n    qsort(xs, n, sizeof *xs, cmp_ints);\n}',
            caption: '(x > y) - (x < y) avoids the signed overflow bug hidden in naive x - y comparators.',
          },
          practice:
            'Write a generic for_each_line(FILE *fp, LineCallback fn, void *ctx) iterator that streams lines to a caller-supplied callback accumulating stats inside a caller-owned struct.',
        },
        {
          id: 'error-handling-and-cleanup-goto',
          title: 'Error propagation, errno, and single-exit goto cleanup',
          summary:
            'C has no exceptions or destructors, so every fallible call must be checked explicitly and every acquired resource (file handles, heap buffers, mutexes) must be released on all failure paths. When a function acquires three resources sequentially, duplicating free/fclose calls before every early return inevitably leaks on edge cases. Adopt the kernel-proven goto cleanup idiom: initialize handles to NULL/-1 at the top, jump to a single cleanup label on error, and release resources in reverse acquisition order.',
          topics: ['return status enums and out-parameters', 'errno, perror, and strerror', 'single-exit goto cleanup idiom', 'initializing handles to NULL before first jump', 'checking fclose error on writable streams'],
          snippet: {
            lang: 'c',
            code: '#include <stdio.h>\n#include <stdlib.h>\n\nint read_chunk(const char *path, size_t n, char **out) {\n    int rc = -1;\n    FILE *fp = fopen(path, "rb");\n    char *buf = fp ? malloc(n) : NULL;\n    if (!fp || !buf || fread(buf, 1, n, fp) != n) goto cleanup;\n    *out = buf; buf = NULL; rc = 0;\ncleanup:\n    free(buf);\n    if (fp) fclose(fp);\n    return rc;\n}',
            caption: 'Stealing ownership (buf = NULL) on success lets one cleanup block cover every path.',
          },
          practice:
            'Refactor a multi-resource file copier that opens input, output, and a heap buffer so every failure path exits through a single goto cleanup block without leaking.',
        },
      ],
      checkpoint:
        'Build a multi-file WAV/RIFF audio header inspector and growable buffer library with a Makefile, zero compiler warnings under -Wall -Wextra -Werror, single-exit goto cleanup, and clean ASan/UBSan runs on malformed inputs.',
    },
    {
      level: 'advanced',
      title: 'Undefined behavior, allocators, POSIX, and concurrency',
      goal: 'Navigate the C memory model and strict aliasing, build arena allocators, drive non-blocking POSIX I/O, and harden code with sanitizers and fuzzers.',
      lessons: [
        {
          id: 'undefined-behavior-and-strict-aliasing',
          title: 'Undefined behavior, strict aliasing, and safe type punning',
          summary:
            'Undefined behavior (UB) does not merely mean "platform-dependent"—the compiler assumes UB never happens and transforms code accordingly, sometimes deleting null checks or loops completely at -O2. Under C\'s strict aliasing rule, accessing an object of one type through an incompatible pointer type (such as *(uint32_t *)&float_val) is UB; use memcpy into a local variable instead, which modern GCC and Clang compile down to a single register move. Only char *, signed char *, and unsigned char * may legally alias any object\'s bytes.',
          topics: ['what UB permits optimizers to assume', 'strict aliasing rule and effective type', 'safe type punning with memcpy', 'unsequenced modifications (i++ + ++i)', 'out-of-bounds pointer formation UB'],
          snippet: {
            lang: 'c',
            code: '#include <stdint.h>\n#include <string.h>\n\nuint32_t float_bits(float f) {\n    uint32_t bits;\n    memcpy(&bits, &f, sizeof bits);\n    return bits;\n}',
            caption: 'memcpy obeys strict aliasing and compiles to a single movd instruction at -O2.',
          },
          practice:
            'Compile float_bits with cc -O2 -S alongside a pointer-cast version, compare the generated assembly, and run a signed-overflow test under -fsanitize=undefined.',
        },
        {
          id: 'arena-and-pool-allocators',
          title: 'Arena (bump) and fixed-size pool allocators',
          summary:
            'Calling malloc and free per AST node or network message scatters objects across RAM, slows down allocation with lock and metadata overhead, and invites leaks. An arena (bump) allocator reserves large contiguous blocks, aligns each allocation up to max_align_t with simple pointer arithmetic, and frees thousands of objects at once in O(1) time by resetting a single offset. Pair arenas for phase-scoped lifetimes with fixed-size free-list pools when individual objects must be recycled independently.',
          topics: ['bump/arena allocator mechanics', 'aligning pointers to _Alignof(max_align_t)', 'O(1) bulk reset vs per-object free', 'fixed-size slab/pool intrusive free lists', 'cache locality wins from contiguous allocation'],
          snippet: {
            lang: 'c',
            code: '#include <stdalign.h>\n#include <stddef.h>\n#include <stdint.h>\n\ntypedef struct { uint8_t *base; size_t cap, off; } Arena;\n\nvoid *arena_alloc(Arena *a, size_t size, size_t align) {\n    size_t aligned = (a->off + (align - 1)) & ~(align - 1);\n    if (aligned > a->cap || size > a->cap - aligned) return NULL;\n    a->off = aligned + size;\n    return a->base + aligned;\n}',
            caption: 'Power-of-two bitmask alignment keeps arena allocation to a few instructions.',
          },
          practice:
            'Extend Arena to chain overflow blocks when capacity is exceeded, add arena_reset and arena_destroy, and benchmark 1 million node allocations against standard malloc/free.',
        },
        {
          id: 'posix-syscalls-and-io-multiplexing',
          title: 'POSIX file descriptors, mmap, sockets, and poll/epoll',
          summary:
            'Below stdio lies the POSIX kernel boundary: integer file descriptors manipulated by open, read, write, close, socket, and mmap. Unlike stdio, raw read and write may return fewer bytes than requested or fail with EINTR when interrupted by a signal, so robust code loops until the full buffer transfers or EOF arrives. For concurrent network servers, set sockets O_NONBLOCK and drive hundreds of connections on one thread via poll or Linux epoll_wait without per-connection thread stacks.',
          topics: ['POSIX open/read/write/close and EINTR loops', 'handling short reads and writes', 'mmap for zero-copy file scanning', 'TCP sockets (getaddrinfo, bind, listen, accept)', 'non-blocking I/O with poll / epoll'],
          snippet: {
            lang: 'c',
            code: '#include <errno.h>\n#include <unistd.h>\n\nssize_t write_all(int fd, const void *buf, size_t len) {\n    const char *p = buf;\n    size_t left = len;\n    while (left > 0) {\n        ssize_t n = write(fd, p, left);\n        if (n < 0) { if (errno == EINTR) continue; return -1; }\n        p += n; left -= (size_t)n;\n    }\n    return (ssize_t)len;\n}',
            caption: 'Always loop on partial writes and retry on EINTR when talking to pipes or sockets.',
          },
          practice:
            'Write a single-threaded TCP echo server using getaddrinfo, O_NONBLOCK sockets, and poll(2) that handles multiple simultaneous netcat clients cleanly.',
        },
        {
          id: 'preprocessor-macros-and-xmacros',
          title: 'Safe macros, X-macros, and C11 _Generic dispatch',
          summary:
            'The C preprocessor performs blind token substitution before the compiler sees types, so naive macros like #define MAX(a,b) a > b ? a : b break on operator precedence and evaluate arguments with side effects (MAX(i++, j++)) twice. Wrap multi-statement macros in do { ... } while (0) so they behave like real statements inside unbraced if/else blocks. Use X-macros to generate synchronized enums, string tables, and switch arms from one list, and C11 _Generic for compile-time type dispatch.',
          topics: ['macro parenthesization and double-evaluation hazards', 'do { ... } while (0) statement wrapper', 'stringification (#) and token pasting (##)', 'X-macros for DRY enum/string tables', 'C11 _Generic type selection'],
          snippet: {
            lang: 'c',
            code: '#define ERROR_LIST(X) \\\n    X(ERR_OK, "ok") \\\n    X(ERR_EOF, "unexpected end of input") \\\n    X(ERR_NOMEM, "out of memory")\n\n#define AS_ENUM(id, msg) id,\ntypedef enum { ERROR_LIST(AS_ENUM) } ErrCode;\n\n#define AS_STR(id, msg) [id] = msg,\nstatic const char *const ERR_MSG[] = { ERROR_LIST(AS_STR) };',
            caption: 'X-macros guarantee enum values and diagnostic strings can never drift out of sync.',
          },
          practice:
            'Use an X-macro table to define a toy bytecode instruction set (opcode enum, mnemonic string, operand count) and print a disassembler table from that single source of truth.',
        },
        {
          id: 'concurrency-pthreads-and-c11-atomics',
          title: 'POSIX threads, mutexes, condition variables, and C11 atomics',
          summary:
            'In C11 and later, a data race—two threads accessing the same non-atomic memory location concurrently where at least one writes—is undefined behavior, not just a stale read. Protect shared structures with pthread_mutex_t, and always check condition-variable predicates inside a while loop (never if) because pthread_cond_wait permits spurious wakeups. For lock-free counters or state flags, use <stdatomic.h> types with explicit acquire/release or sequentially consistent memory ordering, and verify every concurrent test under -fsanitize=thread.',
          topics: ['pthread_create, pthread_join, pthread_mutex_t', 'pthread_cond_wait and spurious wakeup while-loops', 'C11 <stdatomic.h> and memory_order', 'data races as UB in the C11 memory model', 'ThreadSanitizer (-fsanitize=thread)'],
          snippet: {
            lang: 'c',
            code: '#include <stdatomic.h>\n#include <stdbool.h>\n\nstatic atomic_bool stop_flag = false;\n\nvoid request_stop(void) {\n    atomic_store_explicit(&stop_flag, true, memory_order_release);\n}\nbool should_stop(void) {\n    return atomic_load_explicit(&stop_flag, memory_order_acquire);\n}',
            caption: 'Acquire/release atomics synchronize cross-thread visibility without a mutex.',
          },
          practice:
            'Implement a thread-safe bounded work queue with pthread_mutex_t and two condition variables (not_empty, not_full), then stress-test it with four producers and four consumers under -fsanitize=thread.',
        },
        {
          id: 'sanitizers-valgrind-and-fuzzing',
          title: 'Dynamic hardening: ASan, UBSan, Valgrind, and libFuzzer',
          summary:
            'Human code review alone cannot catch every subtle off-by-one read, uninitialized stack byte, or integer overflow in C. Make -fsanitize=address,undefined -fno-omit-frame-pointer -g your default test build, use valgrind --leak-check=full and --tool=massif to inspect heap profiles, and wire parsers into Clang\'s coverage-guided fuzzer (-fsanitize=fuzzer,address). A ten-line LLVMFuzzerTestOneInput harness routinely uncovers edge-case crashes in seconds that hand-written unit tests miss for years.',
          topics: ['-fsanitize=address,undefined (ASan/UBSan)', 'Valgrind Memcheck and Massif heap profiling', 'Clang libFuzzer (LLVMFuzzerTestOneInput)', 'corpus minimization and crash regression fixtures', 'testing allocation failure injection'],
          snippet: {
            lang: 'c',
            code: '#include <stddef.h>\n#include <stdint.h>\n\nint parse_packet(const uint8_t *data, size_t size);\n\nint LLVMFuzzerTestOneInput(const uint8_t *data, size_t size) {\n    parse_packet(data, size);\n    return 0;\n}',
            caption: 'Build with: clang -g -O1 -fsanitize=fuzzer,address,undefined fuzz.c parser.c -o fuzz',
          },
          practice:
            'Write a libFuzzer harness for your binary or JSON parser, intentionally plant an off-by-one read, watch libFuzzer synthesize a minimal crashing input, and save it as a regression test.',
        },
      ],
      checkpoint:
        'Build an arena-allocated JSON or binary protocol parser and a non-blocking poll/epoll server that passes 60 seconds of libFuzzer fuzzing and multi-client load testing under -fsanitize=address,undefined with zero leaks.',
    },
    {
      level: 'expert',
      title: 'ABI design, ELF/linkers, CPU microarchitecture, and freestanding C',
      goal: 'Ship binary-stable C libraries, dissect ELF binaries and CPU cache bottlenecks, build lock-free SPSC queues, and write freestanding/embedded C.',
      lessons: [
        {
          id: 'opaque-types-and-c-abi',
          title: 'Opaque handles, symbol visibility, and C ABI stability',
          summary:
            'C is the universal foreign-function lingua franca: Python, Rust, Go, and Zig all bind to C ABIs directly. To evolve a shared library without breaking binary compatibility (ABI), expose only incomplete opaque pointers (typedef struct kv_db kv_db;) in public headers, compile with -fvisibility=hidden, and export strictly the public API with visibility("default") or a linker version script. Changing a public struct\'s field layout or enum size silently corrupts downstream callers compiled against an older header.',
          topics: ['opaque incomplete structs (typedef struct S S)', '-fvisibility=hidden and linker version scripts', 'System V AMD64 calling convention', 'SONAME versioning (libfoo.so.1)', 'designing clean FFI-friendly C APIs'],
          snippet: {
            lang: 'c',
            code: '#if defined(__GNUC__) || defined(__clang__)\n#  define API_EXPORT __attribute__((visibility("default")))\n#else\n#  define API_EXPORT\n#endif\n\ntypedef struct kv_store kv_store;\n\nAPI_EXPORT kv_store *kv_open(const char *path);\nAPI_EXPORT void      kv_close(kv_store *db);',
            caption: 'Opaque pointers let you add fields to struct kv_store without breaking callers\' ABI.',
          },
          practice:
            'Build a shared library with -fvisibility=hidden, add a new internal struct field and rebuild only the .so, then verify an un-recompiled client binary still runs cleanly.',
        },
        {
          id: 'elf-object-files-and-linkers',
          title: 'ELF sections, static vs dynamic linking, and link maps',
          summary:
            'Understanding the ELF binary format demystifies every linker error and binary-size mystery: executable instructions live in .text, constants in .rodata, initialized globals in .data, and zero-initialized globals in .bss (which occupies zero bytes on disk). Static libraries (.a) are simple archives of .o files pulled on demand, whereas shared libraries (.so) require position-independent code (-fPIC) and resolve external calls lazily through the PLT and GOT. Inspect symbol tables, sections, and bloat using nm, readelf -S, objdump -d, and -Wl,-Map=build.map.',
          topics: ['ELF sections (.text, .rodata, .data, .bss)', 'static archives (ar rcs) vs shared objects (-fPIC)', 'PLT/GOT dynamic symbol resolution', 'nm, readelf, objdump, size, and -Wl,-Map', 'Link-Time Optimization (-flto) and -gc-sections'],
          practice:
            'Inspect a compiled binary with size, nm --size-sort, and readelf -S, then enable -ffunction-sections -fdata-sections -Wl,--gc-sections and -flto to measure the binary size reduction.',
        },
        {
          id: 'cache-locality-and-data-oriented-c',
          title: 'Cache lines, SoA vs AoS, false sharing, and restrict',
          summary:
            'On modern CPUs, an L1 cache hit takes roughly a nanosecond while a main-memory miss stalls for hundreds of cycles, so memory layout dominates algorithmic big-O in hot loops. Splitting hot fields into Structure-of-Arrays (SoA) lets hardware prefetchers stream 64-byte cache lines densely instead of dragging cold metadata along, while _Alignas(64) prevents false sharing when two threads mutate adjacent counters on the same cache line. Adding the C99 restrict qualifier promises non-overlapping buffers, unlocking SIMD auto-vectorization.',
          topics: ['64-byte cache lines and hardware prefetching', 'Structure-of-Arrays (SoA) vs Array-of-Structures (AoS)', 'false sharing and _Alignas(64) padding', 'C99 restrict aliasing guarantees', 'compiler auto-vectorization (-O3 -fopt-info-vec)'],
          snippet: {
            lang: 'c',
            code: '#include <stddef.h>\n\nvoid scale_add(float *restrict dst, const float *restrict src,\n               float k, size_t n) {\n    for (size_t i = 0; i < n; ++i) {\n        dst[i] += src[i] * k;\n    }\n}',
            caption: 'restrict proves dst and src do not alias, letting GCC/Clang emit packed SIMD instructions.',
          },
          practice:
            'Compile scale_add with and without restrict using gcc -O3 -fopt-info-vec-optimized -S and compare both the compiler vectorization report and row-major vs column-major matrix sum timings.',
        },
        {
          id: 'profiling-perf-and-assembly-reading',
          title: 'Hardware profiling with perf and reading optimized assembly',
          summary:
            'Never optimize C by intuition—measure real hardware counters with Linux perf stat (instructions per cycle, L1/LLC cache misses, branch mispredictions) and perf record / perf report to locate hot functions and assembly lines. When microbenchmarking, remember that aggressive optimizers delete computations whose outputs are unused; consume results through an observable checksum or volatile sink, and inspect the emitted assembly with objdump -d -M intel or Compiler Explorer to verify what the CPU actually executes.',
          topics: ['perf stat (IPC, cache-misses, branch-misses)', 'perf record, perf report, and flamegraphs', 'reading x86-64/ARM64 assembly (-S -fverbose-asm)', 'preventing dead-code elimination in benchmarks', 'branchless idioms vs predictable branches'],
          practice:
            'Profile two versions of a binary search or hash table lookup with perf stat -e cycles,instructions,cache-misses,branch-misses and explain the measured IPC and miss-rate difference.',
        },
        {
          id: 'lock-free-ring-buffers-and-memory-ordering',
          title: 'Lock-free SPSC ring buffers and why volatile is not atomic',
          summary:
            'A single-producer single-consumer (SPSC) lock-free ring buffer passes telemetry or audio frames between threads with zero mutexes using only acquire/release atomics on head and tail indices. Pad head and tail to separate 64-byte cache lines so the producer and consumer cores never bounce cache-line ownership back and forth. Never misuse volatile for thread synchronization: volatile stops the compiler from caching a read/write in a register (essential for hardware MMIO and sig_atomic_t signal flags), but emits no CPU memory fences and permits data races.',
          topics: ['SPSC lock-free ring buffer invariants', 'acquire/release pairing on head/tail indices', 'cache-line separation of producer/consumer state', 'volatile (MMIO, signals) vs _Atomic (threads)', 'power-of-two masking without modulo division'],
          snippet: {
            lang: 'c',
            code: '#include <stdalign.h>\n#include <stdatomic.h>\n#include <stdbool.h>\n#include <stddef.h>\n\ntypedef struct {\n    alignas(64) atomic_size_t head;\n    alignas(64) atomic_size_t tail;\n    size_t mask;\n    int *slots;\n} SpscQueue;',
            caption: 'Separating head and tail onto distinct 64-byte cache lines eliminates false sharing.',
          },
          practice:
            'Complete spsc_push and spsc_pop using memory_order_relaxed for the owner\'s index and release/acquire for the peer\'s index, then verify 10 million messages under -fsanitize=thread.',
        },
        {
          id: 'embedded-freestanding-and-static-analysis',
          title: 'Freestanding C, linker scripts, MMIO, and static analyzers',
          summary:
            'In kernels and bare-metal microcontrollers compiled with -ffreestanding -nostdlib, there is no OS loader or libc: your linker script places code in flash and variables in RAM, and your reset handler copies .data from flash and zeroes .bss before calling main. Hardware registers are accessed through volatile pointers (such as volatile uint32_t *) so the compiler never merges or elides register writes. Supplement sanitizers with GCC\'s -fanalyzer, clang-tidy, and cppcheck to catch null dereferences and leaks statically across rare error branches.',
          topics: ['-ffreestanding and -nostdlib environments', 'linker scripts (.ld) and startup .data/.bss init', 'volatile uint32_t * MMIO register access', 'GCC -fanalyzer and clang-tidy static analysis', 'CERT C secure coding discipline'],
          practice:
            'Run gcc -fanalyzer and clang-tidy across an existing multi-file C codebase, resolve every real diagnostic, and inspect a minimal ARM Cortex-M linker script to trace where .text, .data, and .bss land.',
        },
      ],
      checkpoint:
        'Ship a versioned C17 static and shared library with hidden internal symbols, linker map audit, lock-free SPSC or arena hot path, perf stat SoA-vs-AoS benchmark report, and passing ASan/UBSan + libFuzzer suites.',
    },
  ],
  projects: [
    {
      id: 'hex-dump-and-entropy',
      title: 'Binary-safe hex dump and byte frequency analyzer',
      level: 'foundation',
      pitch:
        'Build an xxd-inspired CLI that streams any file in binary mode, prints aligned 16-byte hex and ASCII columns, and reports a full 256-byte histogram with Shannon entropy. Practice handling EOF as int, embedded NUL bytes, and clean error reporting on stderr.',
      skills: ['stdio binary I/O', 'EOF int handling', 'bitwise formatting'],
      milestones: [
        'Read arbitrary binary files with fopen("rb") and fread without truncating on NUL or 0xFF',
        'Format offset, hex bytes, and printable ASCII columns matching standard hex dump conventions',
        'Compute 256-byte frequency counts and test against empty, text, and random binary fixtures',
      ],
    },
    {
      id: 'ppm-ray-gradient',
      title: 'Procedural PPM image generator and mandelbrot renderer',
      level: 'foundation',
      pitch:
        'Emit binary P6 PPM images directly from pure C17 arithmetic—starting with color gradients and scaling up to an escape-time Mandelbrot fractal with smooth color palettes. Reinforce fixed-width integer clamping, command-line argument parsing, and binary fwrite.',
      skills: ['<stdint.h> types', 'control flow and functions', 'binary P6 PPM output'],
      milestones: [
        'Write valid P6 PPM headers and pack RGB byte triples for configurable image dimensions',
        'Implement Mandelbrot escape-time iteration with zoom and center CLI flags',
        'Verify output opens cleanly in standard image viewers and passes -Wall -Wextra -Werror',
      ],
    },
    {
      id: 'wav-riff-inspector',
      title: 'WAV/RIFF binary chunk parser and PCM analyzer',
      level: 'core',
      pitch:
        'Decode real uncompressed WAV audio files by walking RIFF chunk headers with explicit little-endian byte decoding rather than fragile struct casts. Report sample rate, channels, bit depth, duration, and peak amplitude while safely skipping unknown metadata chunks.',
      skills: ['portable endian decoding', 'binary file seeking', 'goto cleanup error handling'],
      milestones: [
        'Parse RIFF/WAVE headers and walk arbitrary chunk IDs with even-byte pad alignment',
        'Validate truncated files, non-PCM formats, and overflowing chunk lengths safely',
        'Compute peak and RMS amplitude across 16-bit PCM samples and verify under ASan/UBSan',
      ],
    },
    {
      id: 'generic-ring-and-vector-lib',
      title: 'Multi-file dynamic vector and ring buffer library',
      level: 'core',
      pitch:
        'Design a clean multi-translation-unit C17 library providing a fixed-capacity ring buffer and a dynamically resizing byte/record vector with overflow-safe realloc. Build it with a proper Makefile generating debug sanitizer targets and automated unit tests.',
      skills: ['pointer arithmetic', 'safe realloc growth', 'Makefiles and headers'],
      milestones: [
        'Separate public headers (.h) from static internal helpers (.c) with clean include guards',
        'Guard capacity doubling against size_t overflow and preserve buffers on allocation failure',
        'Pass full unit and edge-case tests compiled under -fsanitize=address,undefined',
      ],
    },
    {
      id: 'streaming-mini-grep',
      title: 'High-speed streaming grep clone with context lines',
      level: 'core',
      pitch:
        'Create a command-line text searcher supporting literal and case-insensitive matching, line numbers, before/after context rings, and multi-file traversal without loading whole files into RAM. Learn buffered chunk scanning and clean POSIX exit codes (0 match, 1 none, 2 error).',
      skills: ['buffered streaming I/O', 'ring buffer context', 'CLI exit-code contracts'],
      milestones: [
        'Scan arbitrarily long lines across fixed buffer refills without fixed line-length crashes',
        'Implement -n (line numbers), -i (case-insensitive), and -C N (ring-buffered context lines)',
        'Handle binary files, unreadable paths, and stdin piping with standard grep exit statuses',
      ],
    },
    {
      id: 'arena-json-parser',
      title: 'Arena-allocated JSON parser hardened with libFuzzer',
      level: 'advanced',
      pitch:
        'Implement a strict RFC 8259 recursive-descent JSON parser whose entire AST lives inside a custom bump arena, freeing the whole parsed tree in one O(1) call. Wire it to a Clang libFuzzer harness to prove zero crashes, leaks, or stack overflows on adversarial inputs.',
      skills: ['arena allocators', 'tagged union ASTs', 'libFuzzer and ASan/UBSan'],
      milestones: [
        'Build an aligned chaining arena allocator supporting O(1) bulk reset and destruction',
        'Parse objects, arrays, numbers, and UTF-8/\\uXXXX escaped strings with recursion-depth limits',
        'Run libFuzzer with ASan/UBSan for 1 million executions and archive regression test fixtures',
      ],
      stretch: 'Add a JSONPath query evaluator that formats matching nodes back to minified JSON.',
    },
    {
      id: 'http11-epoll-server',
      title: 'Non-blocking HTTP/1.1 static file server on POSIX sockets',
      level: 'advanced',
      pitch:
        'Write an event-driven HTTP/1.1 server from raw POSIX sockets using O_NONBLOCK and poll or epoll_wait, serving static files with keep-alive connections and path-traversal protection. Experience short reads, partial writes, and per-connection state machines firsthand.',
      skills: ['POSIX sockets and poll/epoll', 'non-blocking state machines', 'HTTP/1.1 framing'],
      milestones: [
        'Implement non-blocking accept, incremental request parsing, and partial-write queuing',
        'Canonicalize paths safely against ../ traversal and stream files with proper Content-Length',
        'Benchmark concurrent clients with wrk or ab while verifying zero fd or memory leaks',
      ],
    },
    {
      id: 'tiny-lisp-gc-interpreter',
      title: 'Mark-and-sweep garbage-collected Lisp interpreter',
      level: 'advanced',
      pitch:
        'Build a lexical-scoped Scheme-like interpreter in pure C17 supporting closures, tail-call optimization, cons pairs, and a tracing mark-and-sweep garbage collector. Learn how dynamic runtimes manage tagged values, root sets, and heap sweeps under the hood.',
      skills: ['tagged value representation', 'mark-and-sweep GC', 'recursive evaluation'],
      milestones: [
        'Implement an S-expression lexer, reader, and lexical environment frames with closures',
        'Add a tracing mark-and-sweep collector triggered on allocation thresholds with GC stress mode',
        'Verify deep recursion via tail-call elimination and zero leaks under Valgrind',
      ],
    },
    {
      id: 'btree-kv-pager',
      title: 'SQLite-inspired B-tree pager and WAL key-value store',
      level: 'expert',
      pitch:
        'Engineer a persistent embedded key-value database with fixed 4 KB disk pages, an LRU page cache, a B-tree index supporting splits, and a write-ahead log (WAL) with CRC32 checksums for crash recovery. Expose it as an opaque-handle C shared library with hidden internal symbols.',
      skills: ['on-disk B-tree paging', 'crash recovery and fsync', 'opaque C ABI design'],
      milestones: [
        'Design a portable big-endian 4 KB page format and LRU buffer pool with dirty-page flushing',
        'Implement B-tree search, insert, and node splitting alongside CRC-verified WAL replay',
        'Expose an opaque-pointer C API (-fvisibility=hidden) and verify recovery after simulated kills',
      ],
    },
    {
      id: 'chip8-emulator',
      title: 'Cycle-stepped CHIP-8 / Game Boy CPU emulator',
      level: 'expert',
      pitch:
        'Implement a bit-accurate virtual machine emulating CPU registers, opcode fetch-decode-execute dispatch tables, memory-mapped I/O, timers, and a framebuffer renderer. Profile hot fetch loops with perf stat and validate every opcode against open test ROMs.',
      skills: ['bitwise opcode decoding', 'function-pointer dispatch tables', 'perf profiling and debugging'],
      milestones: [
        'Implement the complete instruction decoder, register file, stack, and 60 Hz delay/sound timers',
        'Add a headless disassembler, single-step debugger, and automated test-ROM verification harness',
        'Profile instruction throughput with perf stat and inspect generated assembly for the dispatch loop',
      ],
    },
  ],
  books: [
    {
      title: 'The C Programming Language (2nd Edition)',
      author: 'Brian W. Kernighan and Dennis M. Ritchie',
      kind: 'book',
      note: 'The classic, terse benchmark written by C\'s creator; still unbeatable for mastering pointers and idioms.',
    },
    {
      title: 'C Programming: A Modern Approach (2nd Edition)',
      author: 'K. N. King',
      kind: 'book',
      note: 'Comprehensive, crystal-clear textbook with thorough coverage of C99, headers, pointers, and common pitfalls.',
    },
    {
      title: 'Modern C',
      author: 'Jens Gustedt',
      kind: 'book',
      free: true,
      note: 'Rigorous modern C17/C23 treatment covering the abstract machine, atomics, alignment, and type-generic macros.',
    },
    {
      title: 'Expert C Programming: Deep C Secrets',
      author: 'Peter van der Linden',
      kind: 'book',
      note: 'Illuminating deep dive into declarations, arrays vs pointers, linkers, ELF segments, and runtime layout.',
    },
  ],
  resources: [
    {
      title: 'cppreference C reference',
      kind: 'docs',
      url: 'https://en.cppreference.com/w/c',
      free: true,
      note: 'Fast, accurate reference for C11/C17/C23 standard headers, UB rules, and library specifications.',
    },
    {
      title: 'Beej\'s Guide to C Programming',
      kind: 'book',
      url: 'https://beej.us/guide/bgc/',
      free: true,
      note: 'Friendly, thorough modern C guide covering pointers, structs, multi-file builds, and subtle language rules.',
    },
    {
      title: 'Compiler Explorer (Godbolt)',
      kind: 'tool',
      url: 'https://godbolt.org/',
      free: true,
      note: 'Inspect live GCC and Clang x86-64/ARM64 assembly output and optimization passes side by side.',
    },
    {
      title: 'ISO C working group (WG14)',
      kind: 'docs',
      url: 'https://www.open-std.org/jtc1/sc22/wg14/',
      free: true,
      note: 'Official committee portal hosting C standard drafts, defect reports, and C23/C2y proposals.',
    },
    {
      title: 'Exercism C track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/c',
      free: true,
      note: 'Progressive C exercises with Unity test suites and community code reviews.',
    },
  ],
}
