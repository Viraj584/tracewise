import type { Language } from '../schema'

export const language: Language = {
  id: 'brainfuck',
  name: 'Brainfuck',
  family: 'esoteric',
  year: 1993,
  creators: 'Urban Müller',
  paradigms: ['esoteric', 'imperative', 'Turing-tape machine'],
  typing: 'untyped (single array of unsigned bytes)',
  usedFor: ['Turing-completeness & computability study', 'compiler & JIT engineering benchmarks', 'code-golf & mental models of minimal ISAs'],
  tagline: 'Eight single-character commands on a raw byte tape—useless for production apps, yet one of the best playgrounds ever invented for mastering Turing machines, interpreters, IR optimization, and JIT compilers.',
  hello: {
    lang: 'brainfuck',
    code: `++++++++[>++++[>++>+++>+++>+<<<<-]>+>+>->>+[<]<-]>>.>---.+++++++..+++.>>.<-.<.+++.------.--------.>>+.>++.`,
    caption: 'Classic Hello World computed via nested multiplication loops on the tape',
  },
  visual: 'vm-bytecode',
  stages: [
    {
      level: 'foundation',
      title: 'The 8-command tape machine and fundamental idioms',
      goal: 'Trace the tape pointer by hand, write basic Brainfuck programs without losing cell alignment, and master clear, move, copy, and ASCII I/O idioms.',
      checkpoint:
        'Write a Brainfuck program from scratch (no generator tools) that reads two single-digit ASCII numbers from stdin, adds them, and prints the resulting digit cleanly without corrupting neighboring cells.',
      lessons: [
        {
          id: 'the-eight-commands',
          title: 'The eight commands and the Turing tape model',
          summary:
            'Brainfuck strips computation down to an array of at least 30,000 zero-initialized byte cells, a single movable data pointer, and exactly eight 1-character instructions: `>` and `<` move the pointer, `+` and `-` adjust the current cell, `.` and `,` perform byte I/O, and `[` / `]` loop while the current cell is non-zero. Every other character is ignored as a comment! Because there are no named variables, losing track of which cell the pointer sits on after a loop is the single most common bug—always document your tape layout and pointer invariant on every line.',
          topics: [
            'The complete instruction set: `>` `<` `+` `-` `.` `,` `[` `]`',
            'Data pointer invariants: returning the pointer to a known anchor cell after every loop',
            'Loop semantics: `[` skips past matching `]` if `*p == 0`; `]` jumps back if `*p != 0`',
            'Everything outside the 8 symbols acts as a free inline comment (avoid punctuation like `.` or `-` in comments!)',
            'How Brainfuck mirrors a physical Turing machine tape',
          ],
          snippet: {
            lang: 'brainfuck',
            code: `++       cell 0 = 2
>+++++   cell 1 = 5
[        while cell 1 != 0:
  <+     add 1 to cell 0
  >-     subtract 1 from cell 1
]        loop ends with pointer on cell 1 (= 0) and cell 0 = 7`,
            caption: 'Destructive addition keeping strict comments and pointer invariants',
          },
          practice:
            'Trace `+++[>++++<-]>.` cell-by-cell on paper, identify the resulting byte value, then modify it to print the uppercase letter `A` (ASCII 65) using a multiplication loop.',
        },
        {
          id: 'clearing-moving-and-copying-cells',
          title: 'Zeroing, destructive moves, and non-destructive copying',
          summary:
            'Brainfuck has no assignment (`x = y`) instruction, so every value transfer is built from loops that drain one cell to zero while incrementing targets. Clearing a cell takes just `[-]`, moving cell A into cell B takes `[->+<]`, and copying cell A without destroying it requires moving A into BOTH target B and a temporary cell T (`[->+>+<<]`), then restoring T back into A (`>>[-<<+>>]<<`). Forgetting to clear target/temp cells beforehand silently adds onto stale garbage instead of overwriting.',
          topics: [
            'Zeroing a cell (`[-]`) and why it hangs on negative non-wrapping cells',
            'Destructive move/add (`[->+<]`) and destructive subtract (`[->-<]`)',
            'Non-destructive copy using a temporary scratch cell (`[->+>+<<]>>[-<<+>>]<<`)',
            'Swapping two cells using one temporary cell',
            'Pre-clearing target and temporary cells to enforce clean invariants',
          ],
          snippet: {
            lang: 'brainfuck',
            code: `// Non-destructive copy: cell 0 -> cell 1 using cell 2 as temp
>[-]>[-]<<         clear cell 1 and cell 2
[->+>+<<]          drain cell 0 into cell 1 and cell 2
>>[-<<+>>]<<       restore cell 0 from cell 2`,
            caption: 'Canonical non-destructive copy using one scratch cell',
          },
          practice:
            'Write a Brainfuck snippet that starts with `(A, B, 0)` in cells `(0, 1, 2)` and finishes with `(B, A, 0)` (in-place swap) with the pointer returned to cell 0.',
        },
        {
          id: 'ascii-arithmetic-and-printing',
          title: 'ASCII encoding, multiplication loops, and compact output',
          summary:
            'Printing a human-readable string like `"Hi"` means setting cells to ASCII byte codes (72, 105) without writing 105 `+` signs in a row. Nested multiplication loops (`++++++++[>+++++++++<-]>.` computes `8 * 9 = 72 = \'H\'`) compress constants cleanly, and keeping nearby letters in one cell adjusted by small deltas (`+` / `-`) minimizes code length even further. Watch out for accidental comment characters: writing a period `.` or hyphen `-` inside a Brainfuck comment executes as a real command!',
          topics: [
            'ASCII offsets: `\'0\'` = 48, `\'A\'` = 65, `\'a\'` = 97, newline `\'\\n\'` = 10',
            'Factoring constants with `a * b + r` loop layouts',
            'Multi-cell base-table initialization (e.g., 30/70/100/110 buckets) for strings',
            'Reading single digits from stdin (subtract 48) and printing digits (add 48)',
            'The deadly comment-punctuation trap (never put `. , + - < > [ ]` in comments)',
          ],
          snippet: {
            lang: 'brainfuck',
            code: `++++++[>++++++++<-]  cell 1 = 48 (ASCII '0')
>                    point to cell 1
,                    read digit char into cell 1
<++++++[>--------<-] subtract 48 from cell 1 -> numeric value`,
            caption: 'Converting an ASCII digit character into its numeric value 0..9',
          },
          practice:
            'Write a commented Brainfuck program that prints your first name followed by a newline using fewer than 120 commands by factoring nearby ASCII values into two base cells.',
        },
        {
          id: 'conditionals-and-if-else',
          title: 'Conditionals, boolean negation, and if-else patterns',
          summary:
            'Because `[ ... ]` is a `while` loop, turning it into a one-shot `if (x)` requires zeroing the condition cell (or a temp copy of it) right before the closing `]` so the body runs at most once. Implementing `if (x) { A } else { B }` uses a second flag cell initialized to `1` (`elseFlag = 1`): inside the `if` branch you set `elseFlag = 0`, and immediately afterward run `[ B ]` on `elseFlag`. Always keep the pointer aligned identically whether a branch ran or was skipped, or every subsequent instruction shifts off by one cell.',
          topics: [
            'One-shot `if (x)` by clearing the condition copy at the end of the block',
            'Boolean NOT (`!x`) using a `1`-initialized result cell cleared inside `[ ... ]`',
            'Complete `if (x) { ... } else { ... }` using a dual-flag layout',
            'Non-destructive conditionals preserving the original flag cell',
            'Guaranteeing identical net pointer displacement on both taken and not-taken paths',
          ],
          snippet: {
            lang: 'brainfuck',
            code: `// Boolean NOT: cell 1 = (cell 0 == 0) ? 1 : 0  (consumes cell 0)
>[-]+<     cell 1 = 1 (assume true)
[          if cell 0 != 0:
  >-<      cell 1 = 0
  [-]      clear cell 0 so loop runs once
]          ends on cell 0 (= 0); result is in cell 1`,
            caption: 'Implementing boolean negation (!x) with a single-execution loop',
          },
          practice:
            'Write a Brainfuck program that reads one byte from stdin and prints `Y` if it equals `\'a\'` (97) and `N` otherwise, using non-destructive if-else logic.',
        },
        {
          id: 'wrapping-bytes-and-spec-quirks',
          title: 'Cell width, wrapping arithmetic, and EOF conventions',
          summary:
            'Brainfuck has no single ISO standard, so three implementation details vary across interpreters and can silently break portable programs: cell width (usually 8-bit unsigned wrapping `0..255`, occasionally 16/32-bit or unbounded), tape bounds (fixed 30,000 cells vs dynamically growing, error vs wrap at `<` from cell 0), and EOF behavior on `,` (setting cell to `0`, setting to `-1`/`255`, or leaving the cell unchanged). Portable Brainfuck assumes 8-bit unsigned wrapping (`0 - 1 == 255`), never steps left of cell 0, and pre-initializes the target cell before `,` to detect EOF cleanly.',
          topics: [
            '8-bit unsigned wrapping (`255 + 1 == 0`, `0 - 1 == 255`) vs unbounded cells',
            'Negative offsets via wrapping (`-` from 0 reaches 255) vs non-portable assumptions',
            'Three EOF behaviors for `,`: `0`, `-1` (255), or unchanged cell',
            'Fixed 30,000-cell tape vs dynamic tape expansion',
            'Writing portable EOF detection (`+[, ... ]` or sentinel byte protocols)',
          ],
          snippet: {
            lang: 'brainfuck',
            code: `,       read first byte (0 on EOF)
[       while byte != 0:
  .     echo byte to stdout
  ,     read next byte
]       exits cleanly at EOF on 0-on-EOF interpreters`,
            caption: 'Five-character Brainfuck `cat` loop (0-on-EOF convention)',
          },
          practice:
            'Write a Brainfuck `cat` program (echo stdin until EOF) that works cleanly on `0`-on-EOF interpreters, then adapt it with `+` before `,` to handle `-1`/255-on-EOF interpreters too.',
        },
        {
          id: 'debugging-and-tape-disciplines',
          title: 'Tape layout discipline and interactive debugging',
          summary:
            'Writing non-trivial Brainfuck without a memory map is like writing assembly without knowing your stack frame offsets. Professional esolang authors divide the tape into fixed named slots (`cell 0: acc`, `cell 1: tmp0`, `cell 2: tmp1`, `cell 3+: dynamic array`) and annotate every block with `[ptr before] -> [ptr after]` comments. Adding a single custom debug hook character (like `#` in your own interpreter) to dump the first 16 cells and pointer position turns frustrating blind guesses into instant diagnosis.',
          topics: [
            'Designing fixed register/scratch zones vs dynamic array zones on the tape',
            'Writing pre/post-condition cell diagrams for every reusable snippet',
            'Instrumenting a custom interpreter with a `#` tape-dump breakpoint',
            'Testing individual idioms (copy, compare, multiply) in isolation before composing',
            'Using balanced-bracket linters to catch mismatched `[` and `]` early',
          ],
          practice:
            'Design a 6-cell tape layout and write a Brainfuck program that reads a lowercase string terminated by newline and prints it converted to UPPERCASE (subtracting 32 only on bytes in `97..122`).',
        },
      ],
    },
    {
      level: 'core',
      title: 'Arithmetic, dynamic arrays, and building an interpreter',
      goal: 'Implement multiplication, division, dynamic tape indexing, and write a clean, fast, spec-correct Brainfuck interpreter in C or Python.',
      checkpoint:
        'Build a command-line Brainfuck interpreter in C or Python featuring O(N) bracket jump tables, configurable EOF/cell-width flags, and a `#` tape debugger, and run complex programs like `cat`, `rot13`, and multi-digit arithmetic on it.',
      lessons: [
        {
          id: 'multiplication-and-division-on-tape',
          title: 'Multiplication, division, and decimal printing in Brainfuck',
          summary:
            'Multiplying `A × B` drains `A` one unit at a time while non-destructively adding `B` into the product cell (`O(A × B)`). Integer division `N / D` with remainder is trickier because you must decrement both `N` and a working copy of `D` simultaneously, incrementing the quotient each time `D` hits zero and stopping cleanly the instant `N` runs out. Mastering division immediately unlocks printing arbitrary multi-digit base-10 numbers (0..255) by repeatedly dividing by 10 and stacking remainders on the tape.',
          topics: [
            'Destructive multiplication `A * B` using 4 cells',
            'Simultaneous-decrement `divmod(N, D)` producing quotient and remainder in one pass',
            'Extracting base-10 digits via repeated `divmod(x, 10)` and printing in reverse',
            'Preventing infinite loops when dividing by zero',
            'Representing 16-bit integers across two 8-bit cells with carry propagation',
          ],
          snippet: {
            lang: 'brainfuck',
            code: `// Destructive multiply: cell 2 += cell 0 * cell 1 (uses cell 3 as scratch)
[                   while cell 0 > 0:
  >[->+>+<<]        move cell 1 into cell 2 and cell 3
  >>[-<<+>>]        restore cell 1 from cell 3
  <<<-              decrement cell 0
]                   result sits in cell 2`,
            caption: 'Four-cell tape multiplication loop preserving the multiplier in cell 1',
          },
          practice:
            'Write a Brainfuck routine that takes a byte value in cell 0 (e.g., 217) and prints its exact decimal digits `"217"` to stdout using `divmod` by 10.',
        },
        {
          id: 'comparisons-and-sorting-idioms',
          title: 'Equality, less-than comparisons, and tape control loops',
          summary:
            'Testing `A == B` reduces cleanly to subtracting `B` from a copy of `A` and checking whether the difference is zero. Testing unsigned `A < B` requires decrementing copies of `A` and `B` in lockstep until the first one hits zero—checking on each step whether `A` or `B` vanished first without letting either wrap under to 255! These comparison primitives enable real algorithms in Brainfuck, including ROT13 range checks, FizzBuzz, and bubble sort.',
          topics: [
            'Non-destructive equality (`A == B`) via copy + subtract + boolean NOT',
            'Lockstep simultaneous decrement for unsigned `A < B` and `A <= B`',
            'Range testing (`\'a\' <= c <= \'z\'`) for ROT13 and case conversion',
            'Modulo / remainder checks for FizzBuzz',
            'Minimizing scratch cells so comparisons compose cleanly inside outer loops',
          ],
          practice:
            'Write a Brainfuck program that reads two ASCII characters from stdin and prints `<`, `=`, or `>` based on their unsigned byte comparison.',
        },
        {
          id: 'dynamic-arrays-and-variable-indexing',
          title: 'Dynamic arrays and runtime indexing (`arr[i]`) on a 1D tape',
          summary:
            'Fixed offsets like `>>>` only access compile-time-constant cells—so how does a Brainfuck program index `arr[i]` when `i` is only known at runtime? The classic trick uses a sliding stride-2 or stride-3 tape layout where each array element is paired with a travel counter/marker cell: you drag the index `i` rightward one slot at a time (`[->+>+<<]` style with decrement), read or write the payload when `i` reaches 0, and slide the value back to the fixed home anchor using sentinel zeros.',
          topics: [
            'Why static pointer offsets cannot express dynamic `arr[i]` directly',
            'Stride-2 / stride-3 interleaved array layouts (index-counter, payload, sentinel)',
            'Carrying an index rightward and returning the fetched value home cleanly',
            'Implementing stacks and unbounded string buffers using zero-sentinel scanning (`[>]` / `[<]`)',
            'Quadratic O(N²) movement cost of linear tape indexing',
          ],
          snippet: {
            lang: 'brainfuck',
            code: `>       leave cell 0 as left zero sentinel
,[>,]   read non-zero bytes rightward until EOF (0)
<[.<]   walk backward printing the entire string in reverse`,
            caption: 'Zero-sentinel dynamic buffer reversing an arbitrary-length input string',
          },
          practice:
            'Store a user-entered string up to 30 bytes on the tape bounded by zero sentinels (`0, c0, c1, ..., cN, 0`) and print it out completely reversed using `<` back-scanning.',
        },
        {
          id: 'naive-vs-jumptable-interpreter',
          title: 'Writing a Brainfuck interpreter with O(N) bracket jump tables',
          summary:
            'A naive Brainfuck interpreter scans forward or backward character-by-character every time it hits `[` or `]`, wasting huge CPU time on nested loops. Before execution starts, make a single O(N) preprocessing pass with a stack to strip comments and build a `jump[ip]` array mapping every `[` directly to its matching `]` (and vice versa), rejecting mismatched brackets with exact line/column diagnostics. This 40-line improvement turns a sluggish toy into a clean, fast interpreter.',
          topics: [
            'Filtering non-command characters during load time while preserving source maps for errors',
            'Stack-based O(N) bracket matching and unmatched-bracket error reporting',
            'Safe 8-bit unsigned tape array (`uint8_t tape[30000]`) with bounds checking',
            'Configurable EOF (`0` vs `-1` vs unchanged) and `#` debug dump mode',
            'Handling `getchar()` / `putchar()` unbuffered terminal I/O cleanly',
          ],
          snippet: {
            lang: 'c',
            code: `// Execute pre-filtered ops[] with O(1) precomputed jump[] targets
uint8_t tape[30000] = {0};
size_t ptr = 0;
for (size_t ip = 0; ip < len; ++ip) {
  switch (ops[ip]) {
    case '>': ptr++; break;
    case '<': ptr--; break;
    case '+': tape[ptr]++; break;
    case '-': tape[ptr]--; break;
    case '.': putchar(tape[ptr]); break;
    case ',': { int c = getchar(); tape[ptr] = (c == EOF) ? 0 : (uint8_t)c; break; }
    case '[': if (!tape[ptr]) ip = jump[ip]; break;
    case ']': if (tape[ptr])  ip = jump[ip]; break;
  }
}`,
            caption: 'Clean C Brainfuck interpreter inner loop with O(1) jump-table dispatch',
          },
          practice:
            'Write a complete C or Python Brainfuck interpreter with O(N) bracket matching, bounds error reporting, and a `#` tape-dump command, and benchmark it on `mandelbrot.b` or a prime printer.',
        },
        {
          id: 'testing-interpreters-and-benchmarks',
          title: 'Validating interpreters against classic Brainfuck stress suites',
          summary:
            'Subtle interpreter bugs—like signed `char` overflow, wrong EOF handling, forgetting to guard `ptr < 0`, or mis-nesting `[` when skipping a zero loop—hide on simple Hello World programs. Test your interpreter rigorously against Daniel Cristofani’s classic edge-case tests (nested empty loops, 30,000th cell access, unmatched brackets, wrapping 0→255) and heavy compute benchmarks like Erik Bosman’s `mandelbrot.b` or `hanoi.b` to measure instructions per second honestly.',
          topics: [
            'Edge-case tests: `[]` skipped when cell is 0, obscure `]` unmatched errors, cell 0 wrap',
            'Ensuring unsigned 8-bit `uint8_t` semantics (never platform-signed `char`)',
            'Benchmarking throughput in millions of BF ops/second on `mandelbrot.b`',
            'Preventing out-of-bounds heap corruption when malicious BF runs `<` at cell 0',
            'Differential testing your optimized VM against your simple reference interpreter',
          ],
          practice:
            'Create an automated test suite of 10 Brainfuck programs (including edge wraps, unmatched brackets, ROT13, and nested loops) that validates exit status and exact stdout against expected outputs.',
        },
        {
          id: 'higher-level-abstractions-over-bf',
          title: 'Designing structured macros and mini-compilers to Brainfuck',
          summary:
            'Writing a 10,000-character Brainfuck program directly by hand is masochistic; real complex BF programs (like `mandelbrot.b` or Game of Life) are engineered by building a clean macro assembler or mini-language that allocates named tape slots and expands high-level operations (`set(x, 42)`, `add(dst, src)`, `copy(dst, src, tmp)`, `if_nz(flag)`) into guaranteed-balanced Brainfuck. Building a tiny Python or Rust code-emitter to Brainfuck is a gentle, exhilarating entry point into real compiler construction.',
          topics: [
            'Symbolic cell allocator mapping variable names to static tape indices',
            'Tracking the compiler’s known static pointer position to emit minimal `>`/`<` moves',
            'Composing verified macro building blocks (`clear`, `add`, `copy`, `mul`, `if_else`)',
            'Keeping emitted Brainfuck clean by tracking temporary scratch pools',
            'Validating emitted BF automatically by running it on your interpreter in CI',
          ],
          snippet: {
            lang: 'python',
            code: `class BfEmitter:
    def __init__(self): self.ptr, self.out = 0, []
    def move(self, cell: int):
        d = cell - self.ptr
        self.out.append(('>' * d) if d > 0 else ('<' * -d))
        self.ptr = cell
    def clear(self, cell: int): self.move(cell); self.out.append('[-]')
    def add_const(self, cell: int, k: int):
        self.move(cell); self.out.append(('+' * k) if k > 0 else ('-' * -k))`,
            caption: 'Minimal symbolic Brainfuck code emitter tracking pointer position',
          },
          practice:
            'Expand `BfEmitter` with `copy(dst, src, tmp)` and `mul(dst, a, b, t0, t1)` and use it to generate a working Brainfuck FizzBuzz program for 1..30.',
        },
      ],
    },
    {
      level: 'advanced',
      title: 'IR optimization, native transpilation, and Turing theory',
      goal: 'Design an optimizing bytecode IR that collapses loops into algebraic ops, transpile Brainfuck to C/LLVM/Wasm, and prove its Turing-completeness formally.',
      checkpoint:
        'Build an optimizing Brainfuck bytecode compiler and BF-to-C transpiler supporting run-length folding, clear-cell fusion, multiply-add loop recognition, and scan-loop optimization, achieving >10× speedup over a naive interpreter on `mandelbrot.b`.',
      lessons: [
        {
          id: 'peephole-ir-and-rle-folding',
          title: 'Intermediate Representation and run-length folding',
          summary:
            'Over 80% of raw Brainfuck characters are repetitive streaks like `++++++++` or `>>>>` and cancellation pairs like `+-` or `<>`. Lowering raw text into a typed Bytecode IR `(Op, operand)` immediately collapses `++++++` into `ADD(6)`, `>>>>` into `MOVE(4)`, cancels dead `+-` pairs to nothing, and drops unreachable dead loops right at the start of the program (`[this is a comment loop]`) where cell 0 is guaranteed zero. Just this single pass often cuts instruction dispatch count by 5×.',
          topics: [
            'Designing a compact IR enum (`ADD(i8)`, `MOVE(i32)`, `JZ(u32)`, `JNZ(u32)`, `OUT`, `IN`)',
            'Run-length encoding consecutive `+`/`-` and `>`/`<` with cancellation',
            'Dead-code elimination of initial `[...]` comment loops and loops right after `]`',
            'Compact struct packing (`struct Instr { uint8_t op; int32_t arg; }`) for L1 I-cache',
            'Benchmarking raw char interpreter vs RLE-folded bytecode VM',
          ],
          snippet: {
            lang: 'c',
            code: `typedef enum { OP_ADD, OP_MOVE, OP_SET0, OP_MUL_ADD, OP_JZ, OP_JNZ, OP_OUT, OP_IN } Op;
typedef struct {
  uint8_t op;
  int16_t off;   // Relative tape offset from ptr
  int32_t arg;   // Delta, multiplier, or jump target
} Instr;`,
            caption: 'Compact 8-byte bytecode instruction layout for an optimizing Brainfuck VM',
          },
          practice:
            'Upgrade your interpreter to compile Brainfuck into a flat RLE-folded `Instr` array, verifying identical output on your test suite and measuring the ops/sec speedup.',
        },
        {
          id: 'loop-idiom-recognition',
          title: 'Recognizing clear, copy, multiply-add, and scan loops',
          summary:
            'Real speedups come from recognizing Brainfuck’s canonical inner loops during IR optimization and replacing O(255) loops with O(1) arithmetic instructions! Any loop `[-]` or `[+]` becomes `SET_ZERO`; any flat inner loop with net pointer shift 0 that decrements cell 0 by 1 (like `[->+++>++<<]`) becomes `MUL_ADD(offset=+1, factor=3); MUL_ADD(offset=+2, factor=2); SET_ZERO`! Similarly, `[>]` and `[<]` collapse into `SCAN(step)` using hardware `memchr`—delivering another 5×–20× speedup automatically.',
          topics: [
            'Recognizing clear loops (`[-]` / `[+]`) -> `SET(0)`',
            'Recognizing linear transfer/multiply loops (`[->+>+<<]`, `[->>+++<<]`) -> `MUL_ADD` + `SET(0)`',
            'Safety preconditions: loop must contain no nested loops, no I/O, net ptr delta == 0, and `delta[0] == -1`',
            'Recognizing scan loops (`[>]`, `[<]`, `[>>]`) -> `SCAN(stride)` / `memchr`',
            'Fusing `SET(0)` followed by `ADD(k)` into `SET(k)`',
          ],
          snippet: {
            lang: 'python',
            code: `# Pattern: inner loop with net_shift == 0 and deltas[0] == -1
# Example: [->+>+<<] -> deltas = {0: -1, 1: +1, 2: +1}
# Optimizes O(255) loop into O(1) vector of MUL_ADD ops + zeroing cell 0:
#   tape[p + 1] += tape[p] * 1
#   tape[p + 2] += tape[p] * 1
#   tape[p] = 0`,
            caption: 'Algebraic loop collapsing turning linear Brainfuck loops into O(1) multiply-adds',
          },
          practice:
            'Add clear-loop and multiply-add loop recognition to your bytecode compiler, prove it handles edge cases (like `deltas[0] == -2` which does NOT necessarily terminate cleanly on odd cells!), and measure speedup on `mandelbrot.b`.',
        },
        {
          id: 'offset-coalescing-and-pointer-deferral',
          title: 'Offset coalescing and deferring pointer updates',
          summary:
            'Even after folding multiply-adds, Brainfuck code bounces the pointer back and forth (`>+<+>>-<<<`) constantly inside a basic block. By tracking a running compile-time offset inside each basic block (between `[`, `]`, and `SCAN`), you can emit indexed operations (`ADD(offset=+1, delta=+1)`) directly and update the physical `ptr` register only ONCE at the end of the basic block! This slashes pointer-arithmetic instructions and exposes adjacent memory operations clearly to native optimizers.',
          topics: [
            'Basic-block boundaries in Brainfuck (`[`, `]`, `SCAN`)',
            'Tracking relative `offset` per instruction (`tape[ptr + off] += k`)',
            'Coalescing multiple updates to the same `(ptr + off)` within a basic block',
            'Emitting one single `ptr += block_net_shift` before block exit',
            'Guarding bounds cleanly when offsets can be negative or positive',
          ],
          practice:
            'Add basic-block offset coalescing to your IR so `>+<+>-<` compiles to two indexed `ADD` instructions and zero runtime `ptr` mutations.',
        },
        {
          id: 'transpiling-to-c-and-wasm',
          title: 'Transpiling Brainfuck to C, LLVM IR, and WebAssembly',
          summary:
            'Transpiling your optimized Brainfuck IR to C (or directly to WebAssembly `.wat` / LLVM IR) hands the final register allocation and instruction scheduling to Clang, GCC, or V8. Even a 50-line BF-to-C transpiler compiled with `gcc -O3` executes `mandelbrot.b` in tens of milliseconds—and inspecting GCC’s output assembly (`gcc -O3 -S`) reveals which Brainfuck idioms GCC recognizes on its own versus which ones only your domain-specific `MUL_ADD` and `SCAN` passes unlock.',
          topics: [
            'Emitting clean C from optimized IR (`tape[p + 1] += tape[p] * 3; tape[p] = 0;`)',
            'Using `restrict` / local pointer variables so GCC/Clang keeps `p` in a register',
            'Emitting WebAssembly `.wat` directly to run Brainfuck in the browser at near-native speed',
            'Emitting LLVM IR text (`.ll`) and running `opt -O3` + `llc`',
            'Comparing execution times: naive VM vs optimized IR VM vs transpiled C `-O3`',
          ],
          snippet: {
            lang: 'c',
            code: `/* Generated by optimizing BF-to-C transpiler for [->+++>++<<] */
if (*p) {
  p[1] += (uint8_t)(*p * 3);
  p[2] += (uint8_t)(*p * 2);
  *p = 0;
}`,
            caption: 'C code emitted from an algebraic multiply-add Brainfuck IR node',
          },
          practice:
            'Build a BF-to-C transpiler from your optimized IR, compile the generated C with `gcc -O3`, and compare runtime against transpiling *unoptimized* raw Brainfuck with `gcc -O3` on a heavy benchmark.',
        },
        {
          id: 'turing-completeness-and-p-double-prime',
          title: 'Computability theory: P″ and proving Turing-completeness',
          summary:
            'Brainfuck is almost identical to Corrado Böhm’s 1964 language `P″`, the first GOTO-less imperative language formally proven Turing-complete! Proving Brainfuck Turing-complete is a clean reduction: show how to simulate either a 2-counter Minsky machine (which only needs increment, decrement, and branch-on-zero) or a standard 1-tape Turing machine using Brainfuck’s unbounded tape and `[ ]` loop. Notably, strict 8-bit fixed-size-tape Brainfuck is technically a giant Finite State Automaton—true Turing-completeness requires an unbounded tape (or unbounded cell size).',
          topics: [
            'Corrado Böhm’s `P″` (1964) and structured programming without `goto`',
            'Formal reduction from Minsky 2-counter machines or Turing machines to Brainfuck',
            'Why fixed 30,000 × 8-bit tape is technically a finite automaton vs unbounded tape',
            'Undecidability of the Halting Problem for Brainfuck (why no optimizer can prove all loops terminate)',
            'Minimal Turing-complete derivatives (Smallfuck, Boolfuck, OISC/Subleq)',
          ],
          practice:
            'Write out a concrete encoding showing how any 3-state, 2-symbol Turing machine transition table maps onto Brainfuck’s tape cells and `[ ]` loops without needing `goto`.',
        },
        {
          id: 'designing-a-brainfuck-subset-compiler',
          title: 'Compiling a high-level C-like subset down to Brainfuck',
          summary:
            'Taking the reduction all the way turns theory into jaw-dropping practice: you can compile a small imperative language with `int8` variables, expressions, `if/else`, `while`, and fixed arrays straight into standalone Brainfuck! The compiler uses a static tape-cell symbol table, a temporary expression stack allocated in upper cells, and structured control lowering where every `while (cond)` re-evaluates `cond` into a dedicated flag cell right before the closing `]`.',
          topics: [
            'Mapping AST variables and expression temporaries onto flat tape slots',
            'Compiling `while (expr)` by evaluating `expr` before `[` and again before `]`',
            'Compiling `if (expr) { ... } else { ... }` with flag-cell lowering',
            'Peephole-cleaning redundant `><` / `+-` sequences across emitted macros',
            'Verifying compiled Brainfuck programs on independent third-party interpreters',
          ],
          practice:
            'Write a mini compiler (in Python, TypeScript, or Rust) for a 5-statement language (`var`, `=`, `+=`, `while`, `print`) emitting valid standalone Brainfuck, and compile a prime-checker or Fibonacci generator.',
        },
      ],
    },
    {
      level: 'expert',
      title: 'Native JIT compilation, SIMD scans, and self-hosting',
      goal: 'Emit executable x86-64 or ARM64 machine code at runtime with a W^X JIT compiler, vectorize scan loops, and build a universal Brainfuck-in-Brainfuck interpreter.',
      checkpoint:
        'Ship an x86-64 or ARM64 Brainfuck JIT compiler (`mmap` + `mprotect` W^X) featuring IR loop folding, offset coalescing, and native call-outs for I/O, executing `mandelbrot.b` in under 100ms with zero memory safety faults.',
      lessons: [
        {
          id: 'wx-memory-and-jit-architecture',
          title: 'Executable memory (mmap, mprotect W^X) and ABI conventions',
          summary:
            'A Just-In-Time (JIT) compiler translates your optimized Brainfuck IR directly into raw x86-64 or ARM64 machine-code bytes in a memory buffer and calls it as a C function pointer. On Linux, allocate a page-aligned buffer with `mmap(PROT_READ | PROT_WRITE)`, emit all instructions and patch branch displacements, then flip permissions with `mprotect(PROT_READ | PROT_EXEC)` to respect Write-XOR-Execute (W^X) security—and flush the instruction cache (`__builtin___clear_cache`) on ARM64 where I-cache and D-cache are not coherent. Respect the System V AMD64 / AAPCS64 calling conventions strictly by saving callee-saved registers (`rbx`/`r12` or `x19`/`x20`) that hold your `tape_ptr`.',
          topics: [
            'Allocating code buffers with `mmap` and enforcing W^X via `mprotect(PROT_READ | PROT_EXEC)`',
            'Instruction-cache invalidation (`__builtin___clear_cache`) mandatory on ARM64',
            'System V AMD64 ABI (`rdi` arg0, callee-saved `rbx`/`r12` for tape pointer, 16-byte stack alignment)',
            'AAPCS64 ARM64 ABI (`x0` arg0, callee-saved `x19` for tape pointer, `stp`/`ldp` frame)',
            'Safely invoking C `putchar`/`getchar` helpers from JIT-compiled code',
          ],
          snippet: {
            lang: 'c',
            code: `// Enforce W^X on Linux before jumping into JIT-emitted machine code
void *buf = mmap(NULL, size, PROT_READ | PROT_WRITE, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
emit_machine_code((uint8_t *)buf, ir);
mprotect(buf, size, PROT_READ | PROT_EXEC);
__builtin___clear_cache((char *)buf, (char *)buf + size);
typedef void (*jit_fn)(uint8_t *tape);
((jit_fn)buf)(tape);`,
            caption: 'W^X-compliant Linux JIT code buffer allocation and execution',
          },
          practice:
            'Write a minimal 20-line C program that manually emits a tiny x86-64 or ARM64 function adding 42 to `tape[0]` and returning, enforces W^X via `mprotect`, and executes it cleanly.',
        },
        {
          id: 'emitting-x86-and-arm64-machine-code',
          title: 'Encoding x86-64 / ARM64 instructions and patching loop branches',
          summary:
            'Encoding native machine code for Brainfuck’s compact IR requires fewer than 15 distinct CPU instructions: `add byte [rbx + off], imm8`, `add rbx, imm32`, `mov byte [rbx + off], imm8`, `cmp` + `jz`/`jnz rel32`, and `imul` for `MUL_ADD` loops. For `[` brackets whose matching `]` address is not yet known during single-pass emission, emit a 4-byte placeholder `0x00000000` displacement, push its buffer offset onto a stack, and backpatch the exact signed PC-relative offset `(target - next_ip)` once `]` is emitted.',
          topics: [
            'x86-64 ModR/M, SIB, REX prefixes, and `rel32` PC-relative branch encoding',
            'ARM64 fixed 32-bit instruction bitfields (`ldrb`/`strb`, `cbz`/`cbnz`, `b`)',
            'Single-pass forward-branch backpatching with a label stack',
            'Encoding `MUL_ADD` (`movzx eax, byte [rbx]; imul eax, factor; add [rbx+off], al`)',
            'Disassembling your emitted byte buffer with `objdump -D -b binary` to verify every opcode',
          ],
          snippet: {
            lang: 'c',
            code: `// Emit x86-64 "add byte ptr [rbx], imm8" (0x80 0x03 imm8)
emit_byte(jit, 0x80); emit_byte(jit, 0x03); emit_byte(jit, (uint8_t)delta);
// Emit "cmp byte ptr [rbx], 0; jz rel32" (placeholder patched at matching ']')
emit_bytes(jit, (uint8_t[]){0x80, 0x3B, 0x00, 0x0F, 0x84}, 5);
size_t patch_pos = jit->len;
emit_i32(jit, 0); // Backpatched with (target - (patch_pos + 4))`,
            caption: 'Single-pass x86-64 JIT byte emission with rel32 forward backpatching',
          },
          practice:
            'Build an x86-64 (or ARM64) code emitter for `ADD`, `MOVE`, `SET`, `MUL_ADD`, `JZ`, `JNZ`, and `OUT`/`IN`, dump the raw buffer to disk, inspect it with `objdump`, and run `Hello World` and `mandelbrot.b` live.',
        },
        {
          id: 'guard-pages-and-safe-jit-bounds',
          title: 'JIT tape sandboxing, guard pages, and runtime traps',
          summary:
            'A naive Brainfuck JIT that skips tape bounds checks lets a malicious input string `<<<<<<<<<<<<<<` overwrite the host process’s heap or stack and trigger arbitrary code execution! You can keep JIT loops blazingly fast while staying 100% memory-safe by flanking the allocated tape page(s) with unmapped `PROT_NONE` guard pages via `mmap` (catching runaway pointer sweeps cleanly via `SIGSEGV` handler) or keeping a fast unsigned bounds check before `MOVE`/`SCAN` ops.',
          topics: [
            'Why unchecked JIT pointer arithmetic is an instant host memory-corruption exploit',
            'Flanking the Brainfuck tape with `PROT_NONE` guard pages for zero-overhead trapping',
            'Validating static basic-block offsets (`min_off`, `max_off`) against guard-page sizes',
            'Safe handling of `SIGSEGV` / `siglongjmp` vs explicit branch-predicted bounds checks',
            'Fuzzing your JIT with random malformed Brainfuck programs under AddressSanitizer',
          ],
          snippet: {
            lang: 'c',
            code: `// Allocate [4KB PROT_NONE guard][64KB RW tape][4KB PROT_NONE guard]
uint8_t *region = mmap(NULL, 4096 + 65536 + 4096, PROT_NONE,
                       MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
uint8_t *tape = region + 4096;
mprotect(tape, 65536, PROT_READ | PROT_WRITE);`,
            caption: 'Flanking the JIT tape with PROT_NONE guard pages to trap pointer escapes',
          },
          practice:
            'Flank your JIT’s 64KB tape with `PROT_NONE` guard pages on both sides and verify that running `<<<<` traps safely into a clean error message instead of silently corrupting host memory.',
        },
        {
          id: 'simd-scan-vectorization-and-caching',
          title: 'SIMD scan vectorization and hot-cell register caching',
          summary:
            'Programs with dynamic tape arrays spend huge fractions of runtime inside `[>]` and `[<]` zero-scanning loops. Lowering `SCAN(+1)` to `memchr` (which uses AVX2 `vpcmpeqb` + `vpmovmskb` or ARM NEON to test 16–32 bytes per cycle) and caching the current cell `*ptr` in a CPU register across consecutive arithmetic ops pushes a Brainfuck JIT close to hand-tuned C performance.',
          topics: [
            'Lowering `[>]` to `memchr` and `[<]` to `memrchr` / custom AVX2-NEON reverse zero scan',
            'Vectorizing stride-2 / stride-4 scans (`[>>]`) using masked SIMD comparisons',
            'Keeping `tape[ptr]` cached in a scratch register (`al`/`w9`) across `ADD`/`SET` runs',
            'Benchmarking VM vs basic JIT vs SIMD-scan JIT with `perf stat` IPC counters',
            'Detecting why small programs spend more time compiling than running (JIT warmup trade-off)',
          ],
          snippet: {
            lang: 'c',
            code: `// Lower [>] scan loop directly to libc SIMD-accelerated memchr
uint8_t *scan_right_zero(uint8_t *p, uint8_t *end) {
  uint8_t *hit = memchr(p, 0, (size_t)(end - p));
  return hit ? hit : end;
}`,
            caption: 'Vectorized zero-scan helper replacing O(N) [>] loops via memchr',
          },
          practice:
            'Add a `SCAN(+1)` -> `memchr` and `SCAN(-1)` -> reverse-scan intrinsic call to your JIT and benchmark a dynamic-array Brainfuck program (like Towers of Hanoi or a BF-in-BF interpreter) before and after.',
        },
        {
          id: 'self-hosting-bf-in-bf',
          title: 'Self-hosting: a Brainfuck interpreter written in Brainfuck',
          summary:
            'The ultimate proof of a language’s computational universality is writing a universal interpreter for the language *in itself*—such as Daniel Cristofani’s famous `dbfi.b` (~400 bytes of Brainfuck!). A BF-in-BF interpreter stores the guest program’s instructions and the guest’s data tape side-by-side on the host’s single 1D tape, encoding instructions as tiny integers and shuttling back and forth between the instruction pointer and simulated data pointer. Running `dbfi.b` inside your own JIT while `dbfi.b` interprets `Hello World` is an unforgettable systems milestone.',
          topics: [
            'Memory layout of a universal Brainfuck interpreter on one 1D tape (code zone + tape zone)',
            'Encoding the 8 guest opcodes into compact non-zero markers for fast scanning',
            'Handling guest `[` / `]` bracket nesting counters purely on the tape',
            'Multi-level execution towers (Host CPU → your JIT → `dbfi.b` → guest BF program)',
            'How self-hosting mirrors Alan Turing’s Universal Turing Machine (UTM)',
          ],
          practice:
            'Run a self-hosted Brainfuck-in-Brainfuck interpreter (such as `dbfi.b`) on top of your own JIT compiler feeding it a guest Hello World program, and time how fast the 2-level tower executes.',
        },
        {
          id: 'esolang-compiler-lessons-for-real-systems',
          title: 'Translating Brainfuck compiler craft to real VMs and ISAs',
          summary:
            'Everything you built for Brainfuck—single-pass bracket validation, flat bytecode IR, algebraic peephole fusion, offset coalescing, W^X JIT emission, guard-page sandboxing, and differential fuzzing—is the exact same architecture inside production engines like LuaJIT, Wasmtime, V8, and eBPF JITs, stripped of 100,000 lines of parser complexity. Having built a full optimizing JIT for an 8-opcode ISA in a weekend gives you deep, unshakable confidence when reading or contributing to real compilers and virtual machines.',
          topics: [
            'Mapping Brainfuck JIT techniques directly onto eBPF, WebAssembly, and LuaJIT',
            'Differential fuzzing: generating 10,000 random valid BF programs to test JIT vs reference VM',
            'Comparing IR design choices: stack IR vs register IR vs SSA form',
            'Documenting reproducible microbenchmarks without measurement bias',
            'Designing your own educational minimal ISA or esolang to test new optimization passes',
          ],
          practice:
            'Write a random valid Brainfuck program generator (with step-limit timeouts to reject infinite loops) and differentially fuzz your JIT against your reference interpreter across 5,000 random programs.',
        },
      ],
    },
  ],
  projects: [
    {
      id: 'bf-ascii-art-and-rot13',
      title: 'Hand-Crafted Brainfuck ROT13 Cipher & ASCII Banner',
      level: 'foundation',
      pitch:
        'Write a pure, commented Brainfuck ROT13 text encoder from scratch that reads arbitrary stdin bytes, rotates only `A-Z` and `a-z` by 13 places while leaving punctuation untouched, and outputs the result. It builds fluent mastery of conditionals, non-destructive comparisons, and pointer invariants.',
      skills: ['tape invariants', 'non-destructive conditionals', 'ASCII range checks', 'EOF handling'],
      milestones: [
        'Write a clean `cat` loop echoing stdin until EOF cleanly.',
        'Add range detection distinguishing `A-M`, `N-Z`, `a-m`, `n-z`, and non-letters.',
        'Verify round-trip identity (`rot13(rot13(text)) == text`) across mixed-case sentences.',
      ],
      stretch: 'Support Caesar cipher with a runtime shift key read from the first input byte.',
    },
    {
      id: 'bf-decimal-calculator',
      title: 'Multi-Digit Decimal Adder & Multiplier in Pure Brainfuck',
      level: 'foundation',
      pitch:
        'Implement a pure Brainfuck program that parses two multi-digit ASCII integers up to 255 and computes their sum or product on the tape. Print the decimal answer cleanly without leading zeros using repeated `divmod` by 10.',
      skills: ['ASCII decimal parsing', 'tape multiplication', '`divmod` by 10', 'digit stack printing'],
      milestones: [
        'Parse decimal digits (`acc = acc * 10 + (ch - 48)`) until a delimiter byte arrives.',
        'Implement `divmod(N, 10)` pushing remainder digits onto a zero-terminated stack region.',
        'Test boundary outputs including `0`, `9`, `10`, `100`, and `255` with zero leading zeros.',
      ],
      stretch: 'Extend arithmetic to 16-bit two-cell numbers (0..65535) with carry propagation.',
    },
    {
      id: 'bf-interactive-tui-debugger',
      title: 'Interactive Terminal Brainfuck Debugger & Tape Visualizer',
      level: 'core',
      pitch:
        'Build an interactive TUI debugger in Python, Rust, or C that steps both forward and backward through Brainfuck execution. Highlight the active command, matching brackets, and live hex/ASCII tape cells alongside cycle counts and breakpoints.',
      skills: ['O(N) bracket matching', 'time-travel execution log', 'terminal UI', 'state inspection'],
      milestones: [
        'Implement an O(N) jump-table interpreter recording reversible step deltas for step-back debugging.',
        'Display live source highlighting, pointer position, hex/decimal/ASCII cell values, and stdout buffer.',
        'Support step-into, step-over-loop, breakpoints (`#`), and execution cycle counts.',
      ],
      stretch: 'Highlight hot loops as a flame-heat overlay showing where the program spends 90% of its cycles.',
    },
    {
      id: 'bf-macro-assembler',
      title: 'Symbolic Macro Assembler & Allocator Targeting Brainfuck',
      level: 'core',
      pitch:
        'Build a clean Python or Rust DSL library that allocates named tape cells and tracks static pointer position automatically. Expand verified high-level macros (`copy`, `mul`, `divmod`, `if_else`, `print_str`) into clean, standalone Brainfuck.',
      skills: ['symbolic cell allocation', 'pointer tracking', 'peephole cleanup', 'code generation'],
      milestones: [
        'Implement a symbolic cell allocator and automatic minimal `>`/`<` pointer tracker.',
        'Add verified macros for `clear`, `move`, `copy`, `cmp_lt`, `divmod`, and `if_else`.',
        'Use your assembler to emit a working Brainfuck FizzBuzz (1..100) and verify it on a standard interpreter.',
      ],
      stretch: 'Add a peephole cleanup pass stripping adjacent `+-`, `-+`, `<>`, and `><` cancellations.',
    },
    {
      id: 'bf-optimizing-bytecode-vm',
      title: 'Optimizing Brainfuck Bytecode VM (RLE + Loop Fusion + Scans)',
      level: 'core',
      pitch:
        'Write a high-speed Brainfuck virtual machine in C or Rust that lowers raw source into a compact bytecode IR with run-length folding, clear-cell fusion, linear `MUL_ADD` loop collapsing, and `memchr` scan loops. Benchmark it against a naive char interpreter on `mandelbrot.b`.',
      skills: ['bytecode IR design', 'algebraic loop folding', 'scan-loop intrinsics', 'benchmarking'],
      milestones: [
        'Build a naive reference interpreter and a 10-program correctness + benchmark test suite.',
        'Implement RLE folding, `SET_ZERO`, `MUL_ADD` linear-loop recognition, and `SCAN` ops.',
        'Demonstrate >10× speedup on `mandelbrot.b` with byte-identical output and zero sanitizer warnings.',
      ],
      stretch: 'Add basic-block offset coalescing (`tape[ptr + off]`) and measure the additional speedup.',
    },
    {
      id: 'bf-to-wasm-transpiler',
      title: 'Brainfuck-to-WebAssembly Compiler & Browser Runner',
      level: 'advanced',
      pitch:
        'Compile optimized Brainfuck IR directly into valid WebAssembly `.wasm` binary modules (or `.wat` assembled via WABT). Execute massive programs like `mandelbrot.b` right inside a web browser at near-native V8 speed.',
      skills: ['WebAssembly codegen', 'structured `block`/`loop` emission', 'IR optimization', 'browser integration'],
      milestones: [
        'Map Brainfuck’s `[` / `]` cleanly to WebAssembly’s nested `(block (loop (br_if ...) ... (br ...)))` structure.',
        'Lower `ADD`, `MOVE`, `SET`, and `MUL_ADD` ops to linear-memory `i32.load8_u`/`i32.store8` instructions.',
        'Run `mandelbrot.b` in the browser and compare millisecond runtime against a JS Brainfuck interpreter.',
      ],
      stretch: 'Emit raw binary `.wasm` bytes directly in memory with zero external `wat2wasm` dependency.',
    },
    {
      id: 'bf-to-c-and-llvm-compiler',
      title: 'Brainfuck-to-C & LLVM IR Optimizing Ahead-of-Time Compiler',
      level: 'advanced',
      pitch:
        'Build an AOT compiler translating Brainfuck IR into both clean C and textual LLVM IR (`.ll`). Compare Clang `-O3` auto-optimization of raw Brainfuck against your own domain-specific `MUL_ADD` and `SCAN` passes.',
      skills: ['LLVM IR SSA codegen', 'C transpilation', 'compiler pass benchmarking', 'assembly inspection'],
      milestones: [
        'Emit clean C and valid LLVM IR (passing `opt --passes=verify`) from your optimized Brainfuck IR.',
        'Compile generated LLVM IR to native executables via `clang -O3` and verify output parity.',
        'Inspect generated assembly with `objdump -d` to document what LLVM optimizes vs what your IR passes must catch.',
      ],
      stretch: 'Add dynamic bounds-check elimination for provably safe constant offsets.',
    },
    {
      id: 'bf-mini-c-subset-compiler',
      title: 'High-Level Imperative Language Compiler Targeting Brainfuck',
      level: 'advanced',
      pitch:
        'Design a small C-like language supporting 8-bit variables, arithmetic (`+`, `-`, `*`, `/`), comparisons, `if/else`, `while`, and `print`. Compile programs all the way down to standalone, portable Brainfuck files verified on third-party interpreters.',
      skills: ['recursive-descent parsing', 'tape stack-frame layout', 'structured control lowering', 'end-to-end testing'],
      milestones: [
        'Build a lexer, parser, and AST for variables, expressions, `if/else`, `while`, and I/O.',
        'Lower expressions using a clean temporary-cell stack and compile `while`/`if` reliably.',
        'Compile a prime-number printer and GCD program into standalone `.bf` files verified on an external interpreter.',
      ],
      stretch: 'Add compile-time constant folding and dead-variable elimination before emitting Brainfuck.',
    },
    {
      id: 'bf-native-wx-jit',
      title: 'W^X Native x86-64 / ARM64 Brainfuck JIT Compiler with Guard Pages',
      level: 'expert',
      pitch:
        'Write a zero-dependency native JIT compiler in C or Rust that emits x86-64 or ARM64 machine code straight into `mmap`/`mprotect` W^X memory. Flank the tape with `PROT_NONE` guard pages for memory safety and run `mandelbrot.b` in milliseconds.',
      skills: ['x86-64 / ARM64 machine encoding', 'W^X `mmap`/`mprotect`', 'branch backpatching', 'guard-page sandboxing'],
      milestones: [
        'Implement native machine-code emission and PC-relative forward/backward branch patching.',
        'Enforce W^X (`mprotect(PROT_READ | PROT_EXEC)`), flush I-cache on ARM64, and wire C I/O trampolines.',
        'Flank the tape with `PROT_NONE` guard pages and differentially fuzz 5,000 random valid programs against your reference VM.',
      ],
      stretch: 'Lower `[>]` / `[<]` scans to AVX2/NEON `memchr` calls and benchmark against GCC `-O3` transpiled C.',
    },
    {
      id: 'bf-universal-tower-benchmark',
      title: 'Self-Hosted BF-in-BF Universal Turing Machine & Multi-Engine Suite',
      level: 'expert',
      pitch:
        'Study, document, and run a self-hosted Brainfuck-in-Brainfuck interpreter (or author your own tape-encoded BF-in-BF VM via your macro assembler). Execute it atop your native JIT to benchmark a real 2-level universal Turing machine tower.',
      skills: ['Universal Turing Machines', 'tape-encoded VMs', 'self-hosting', 'multi-tier benchmarking'],
      milestones: [
        'Design the unified 1D tape layout separating guest program code, nesting counter, and guest data tape.',
        'Implement and verify the BF-in-BF interpreter executing simple guest arithmetic and `Hello World`.',
        'Benchmark the 2-level tower across naive interpreter, optimized IR VM, and your native W^X JIT.',
      ],
      stretch: 'Run a 3-level tower (JIT → BF-in-BF → BF-in-BF → tiny guest program) and profile where every cycle goes.',
    },
  ],
  books: [
    {
      title: 'Introduction to the Theory of Computation (3rd Edition)',
      kind: 'book',
      author: 'Michael Sipser',
      note: 'Canonical computer science text on Turing machines, decidability, and reductions that illuminate why Brainfuck’s 8 commands are universal.',
    },
    {
      title: 'The Annotated Turing',
      kind: 'book',
      author: 'Charles Petzold',
      note: 'Guided walkthrough of Alan Turing’s 1936 paper—the direct theoretical ancestor of Brainfuck’s tape and head model.',
    },
    {
      title: 'Crafting Interpreters',
      kind: 'book',
      author: 'Robert Nystrom',
      free: true,
      url: 'https://craftinginterpreters.com/',
      note: 'Clear, hands-on guide to bytecode VMs, dispatch loops, and optimization passes directly applicable when building fast Brainfuck engines.',
    },
  ],
  resources: [
    {
      title: 'Esolangs Wiki — Brainfuck Specification & Idioms',
      kind: 'docs',
      url: 'https://esolangs.org/wiki/Brainfuck',
      free: true,
      note: 'Comprehensive reference covering semantics, portability caveats, classic algorithms, and historical notes.',
    },
    {
      title: 'Eli Bendersky — Adventures in JIT Compilation (Part 1: An Interpreter & Brainfuck JIT)',
      kind: 'article',
      url: 'https://eli.thegreenplace.net/2017/adventures-in-jit-compilation-part-1-an-interpreter/',
      free: true,
      note: 'Classic 4-part engineering series evolving a Brainfuck interpreter into an optimized IR VM, x86-64 DynASM JIT, and LLVM JIT.',
    },
    {
      title: 'Brainfuck Algorithms & Idioms (Esolangs Wiki)',
      kind: 'article',
      url: 'https://esolangs.org/wiki/Brainfuck_algorithms',
      free: true,
      note: 'Catalog of verified tape idioms for copying, conditionals, division, and non-destructive comparisons.',
    },
  ],
  related: ['c', 'x86-assembly', 'arm-assembly', 'webassembly', 'rust'],
}
