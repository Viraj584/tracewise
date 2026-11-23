import type { Language } from '../schema'

export const language: Language = {
  id: 'arm-assembly',
  name: 'Arm assembly',
  family: 'systems',
  year: 1985,
  creators: 'Sophie Wilson, Steve Furber, and the Acorn ARM team',
  paradigms: ['imperative', 'low-level'],
  typing: 'untyped machine words with explicit register and load/store widths',
  usedFor: ['mobile and Apple Silicon optimization', 'embedded firmware and bootloaders', 'cloud ARM64 server kernels', 'compiler and OS study'],
  tagline: 'Master AArch64 load-store architecture, AAPCS64 calling conventions, NEON SIMD, and weak memory ordering.',
  hello: {
    lang: 'asm',
    code: '.section .rodata\nmsg: .ascii "Hello from AArch64\\n"\nmsg_len = . - msg\n\n.text\n.global _start\n_start:\n    mov x0, #1          // stdout\n    adr x1, msg\n    mov x2, #msg_len\n    mov x8, #64         // sys_write\n    svc #0\n    mov x0, #0\n    mov x8, #93         // sys_exit\n    svc #0',
  },
  visual: 'cpu-pipeline',
  related: ['x86-assembly', 'c', 'cpp', 'rust', 'zig', 'swift'],
  stages: [
    {
      level: 'foundation',
      title: 'AArch64 registers, load-store RISC, and Linux syscalls',
      goal: 'Assemble GNU A64 syntax for Linux AArch64, trace W/X registers and NZCV flags under QEMU and GDB, and invoke kernel syscalls directly.',
      lessons: [
        {
          id: 'aarch64-registers-and-zero',
          title: 'Fixed 32-bit encoding, X/W registers, and xzr',
          summary:
            'Every AArch64 (A64) instruction is exactly 32 bits wide and operates on thirty-one 64-bit general-purpose registers (x0–x30), whose lower 32-bit halves are addressed as w0–w30. Writing to a W register automatically zero-extends into the upper 32 bits of the corresponding X register, while the dedicated zero register (xzr/wzr) always reads as zero and silently discards writes. Unlike x86, the stack pointer sp is distinct from general registers and cannot be used freely in arbitrary arithmetic instructions.',
          topics: ['fixed 32-bit instruction width', 'x0..x30 and w0..w30 zero-extension', 'xzr/wzr hardware zero register', 'separate sp register rules', 'GNU as (aarch64-linux-gnu-as) workflow'],
          snippet: {
            lang: 'asm',
            code: '// Assemble: aarch64-linux-gnu-as demo.s -o demo.o && aarch64-linux-gnu-ld demo.o -o demo\nmov x0, #0x1234\nmov w0, #42          // upper 32 bits of x0 are zeroed automatically\nmov x1, xzr          // fast idiom to zero x1 using the hardware zero register',
            caption: 'Every A64 instruction is 32 bits wide, and writing wN always clears the upper half of xN.',
          },
          practice:
            'Cross-assemble a tiny AArch64 program with aarch64-linux-gnu-as -g, run it under qemu-aarch64 -g 1234, attach gdb-multiarch, and step through mov x0, mov w0, and mov x1, xzr.',
        },
        {
          id: 'arithmetic-immediates-and-shifts',
          title: 'Three-operand ALU, shifted operands, and 64-bit constants',
          summary:
            'AArch64 uses clean non-destructive three-operand arithmetic (add dst, src1, src2), plus hardware multiply-accumulate (madd) and integer division (udiv, sdiv). Because every instruction fits inside 32 bits, you cannot encode an arbitrary 64-bit immediate in a single mov—instead you build wide constants with movz (move 16 bits, zero rest) followed by movk (insert 16 bits at shift 16/32/48, keeping other bits). Many ALU instructions also accept a free barrel-shifted second register (add x0, x1, x1, lsl #2 computes x1 * 5 in one cycle).',
          topics: ['three-operand add/sub/mul/madd', 'udiv and sdiv (zero returns 0, no trap!)', '12-bit immediates and movz/movk', 'barrel-shifted operands (lsl, lsr, asr)', 'ldr x0, =const literal-pool pseudo-op'],
          snippet: {
            lang: 'asm',
            code: '// Compute x0 = x1 * 5 in one instruction using shifted operand\nadd  x0, x1, x1, lsl #2\n\n// Materialize 0x0000_0001_CAFE_BABE into x2 with movz + movk\nmovz x2, #0xBABE\nmovk x2, #0xCAFE, lsl #16\nmovk x2, #0x0001, lsl #32',
            caption: 'movz/movk builds wide constants without memory loads, and sdiv/udiv by zero yields 0 instead of trapping.',
          },
          practice:
            'Materialize a 64-bit magic constant using movz/movk, compute 10*x + y using shifted add, and verify in GDB what udiv x0, x1, xzr returns when dividing by zero.',
        },
        {
          id: 'nzcv-flags-and-s-suffix',
          title: 'Explicit flag updates (S suffix) and Arm carry semantics',
          summary:
            'Unlike x86 where almost every arithmetic operation mutates flags, AArch64 instructions leave the NZCV condition flags (Negative, Zero, Carry, Overflow) untouched unless you append an s suffix (adds, subs, ands) or use cmp/tst aliases. A famous gotcha for x86 programmers is Arm subtraction carry: subs and cmp set C=1 when there is NO borrow (a >= b unsigned) and C=0 when a borrow occurs (a < b). Forgetting the s suffix before a conditional branch silently branches on stale flags from an earlier instruction.',
          topics: ['NZCV condition flags', 's suffix (adds, subs, ands)', 'cmp and tst aliases writing xzr', 'Arm inverted borrow (C=1 means no borrow)', 'multi-word adc / sbc carry chains'],
          snippet: {
            lang: 'asm',
            code: '// 128-bit addition: (x1:x0) += (x3:x2)\nadds x0, x0, x2      // update NZCV flags from low 64-bit addition\nadc  x1, x1, x3      // add high halves plus carry flag C\n\n// Decrement and set flags (sub alone would NOT set Z!)\nsubs x4, x4, #1',
            caption: 'Only S-suffixed instructions (or cmp/tst) update NZCV flags.',
          },
          practice:
            'Trace subs w0, w1, w2 on (5, 5), (5, 6), and (0x80000000, 1) in gdb-multiarch, printing info reg cpsr to verify N, Z, C (no-borrow), and V bits.',
        },
        {
          id: 'load-store-and-addressing-modes',
          title: 'Load-store discipline and pre/post-indexed addressing',
          summary:
            'Arm is a strict load-store architecture: arithmetic instructions never accept memory operands, so data must be loaded into registers with ldr, computed on, and written back with str. Narrow loads specify exact width and sign extension (ldrb/ldrsb for bytes, ldrh/ldrsh for 16-bit halfwords, ldrsw for signed 32-to-64-bit loads). Pre-indexed ([x0, #8]!) and post-indexed ([x0], #1) modes update the base pointer automatically during the memory access, eliminating separate pointer-increment instructions in tight loops.',
          topics: ['strict load-store separation', 'ldrb/ldrsb, ldrh/ldrsh, ldrsw widths', 'offset [x0, #imm] addressing', 'pre-indexed [x0, #-16]! and post-indexed [x0], #1', 'scaled register index [x0, x1, lsl #2]'],
          snippet: {
            lang: 'asm',
            code: 'ldrb  w2, [x0], #1         // load unsigned byte at x0, then x0 += 1\nldrsb x3, [x0]             // load signed byte, sign-extended to 64 bits\nldr   w4, [x1, x5, lsl #2] // load uint32_t from x1[x5]\nstr   w4, [x6, #4]!        // x6 += 4, then store w4 at new x6',
            caption: 'Post-indexed and scaled-register modes fold pointer arithmetic into the load or store.',
          },
          practice:
            'Write an A64 snippet that walks a signed int8_t array using ldrsb with post-indexed [x0], #1 and stores widened int32_t values into a destination array using str with [x1], #4.',
        },
        {
          id: 'pc-relative-adr-and-sections',
          title: 'ELF sections, alignment directives, and PC-relative adr',
          summary:
            'GNU assembler organizes code and data with .text, .rodata, .data, and .bss directives alongside .ascii, .asciz, .word, .quad, and .skip. Because A64 instructions must sit on 4-byte boundaries, always follow variable-length byte data in the same section with .balign 4 (or place data in .rodata) to prevent alignment errors. Form nearby addresses within ±1 MB using adr x0, label—note that adr computes the address itself, whereas ldr x0, label loads the 64-bit value stored at that label.',
          topics: ['.text, .rodata, .data, .bss', '.ascii, .asciz, .byte, .quad, .skip', '.balign 4 instruction alignment', 'adr ±1 MB PC-relative addressing', 'adr (address) vs ldr literal (value)'],
          snippet: {
            lang: 'asm',
            code: '.section .rodata\n.balign 8\ncoeffs: .quad 10, 20, 30\nlabel:  .asciz "sensor"\n\n.text\n.balign 4\n    adr x0, coeffs         // x0 = address of coeffs array\n    ldr x1, [x0, #8]       // x1 = 20 (second quadword)',
            caption: 'adr forms a PC-relative pointer without touching memory; brackets then dereference it.',
          },
          practice:
            'Inspect an object file containing .rodata strings and .quad arrays using aarch64-linux-gnu-objdump -s -d and verify that every code label is 4-byte aligned.',
        },
        {
          id: 'linux-aarch64-syscalls-and-qemu',
          title: 'Linux AArch64 syscalls and cross-debugging with QEMU',
          summary:
            'Linux AArch64 invokes kernel system calls with svc #0, placing the syscall number in x8 and up to six arguments in x0–x5, with the result (or negated -errno) returned in x0. Note that Linux AArch64 syscall numbers follow the generic asm-generic table (read=63, write=64, exit=93)—completely different from x86-64 numbers (0, 1, 60). Even on an x86 laptop, installing aarch64-linux-gnu binutils, qemu-aarch64, and gdb-multiarch gives you a fast, scriptable AArch64 lab.',
          topics: ['svc #0 supervisor call', 'x8 syscall number, x0..x5 args', 'asm-generic numbers (63 read, 64 write, 93 exit)', 'qemu-aarch64 user-mode emulation', 'remote debugging via qemu-aarch64 -g and gdb-multiarch'],
          snippet: {
            lang: 'asm',
            code: '// Read up to 128 bytes from stdin (fd 0) into buf\nmov x0, #0          // stdin\nadr x1, buf\nmov x2, #128\nmov x8, #63         // __NR_read on Linux AArch64\nsvc #0              // returns byte count or -errno in x0',
            caption: 'AArch64 uses x8 for the syscall number and asm-generic Linux syscall IDs.',
          },
          practice:
            'Build a standalone Linux AArch64 stdin-to-stdout cat loop using sys_read (63), sys_write (64), and sys_exit (93), and test it with piped files under qemu-aarch64.',
        },
      ],
      checkpoint:
        'Assemble a freestanding Linux AArch64 utility that reads raw bytes from stdin via svc #0, formats each byte as hexadecimal and binary bits using shifts and lookup tables, writes the report to stdout, and passes automated checks under qemu-aarch64.',
    },
    {
      level: 'core',
      title: 'Control flow, AAPCS64 calling convention, and C interop',
      goal: 'Implement loops, branchless selection, scalar floating-point routines, and AAPCS64-compliant functions linked into C programs.',
      lessons: [
        {
          id: 'branches-cbz-and-tbnz',
          title: 'Conditional branches, cbz/cbnz, and bit-test tbnz',
          summary:
            'After cmp or subs, conditional branches use .eq/.ne, signed .lt/.le/.gt/.ge, or unsigned .lo/.ls/.hi/.hs—using .lt on unsigned lengths or pointers is a classic bug when high bits are set. AArch64 also provides dedicated zero- and bit-testing branches (cbz, cbnz, tbz, tbnz) that inspect a register directly without modifying NZCV flags at all. Local numeric labels (1:, 2:) referenced as 1f (forward) and 1b (backward) keep small loop and guard targets clean without polluting the symbol table.',
          topics: ['signed (.lt/.gt) vs unsigned (.lo/.hi) conditions', 'cbz and cbnz zero branches', 'tbz and tbnz single-bit branches', 'GNU local numeric labels (1f, 1b)', 'guarding empty buffers with cbz'],
          snippet: {
            lang: 'asm',
            code: '// uint64_t sum_bytes(const uint8_t *p, size_t n)\n.global sum_bytes\nsum_bytes:\n    mov  x2, xzr\n    cbz  x1, 2f          // guard empty input without touching flags\n1:  ldrb w3, [x0], #1\n    add  x2, x2, x3\n    subs x1, x1, #1\n    b.ne 1b\n2:  mov  x0, x2\n    ret',
            caption: 'cbz handles n == 0 in a single instruction without modifying condition flags.',
          },
          practice:
            'Write a C-callable routine that counts odd elements in a uint64_t array using tbz (bit 0 test) and cbz, testing lengths 0, 1, and 1000 under qemu-aarch64.',
        },
        {
          id: 'branchless-csel-and-bitfields',
          title: 'Branchless csel/csinc and single-cycle bitfield ops',
          summary:
            'Unpredictable branches flush deep pipelines; AArch64 eliminates them with conditional select instructions—csel (pick reg A or B), csinc (pick A or B+1), csneg (pick A or -B), and cset (materialize 0 or 1 from flags). Combined with bitfield instructions like ubfx/sbfx (unsigned/signed bitfield extract), bfi (bitfield insert), clz (count leading zeros), and rbit (reverse bits), many protocol-parsing and clamping routines run completely branch-free.',
          topics: ['csel, csinc, csneg, cset', 'branchless abs, min, max, clamp', 'ubfx and sbfx bitfield extraction', 'bfi bitfield insertion', 'clz, rbit, rev byte-swap'],
          snippet: {
            lang: 'asm',
            code: '// Branchless signed abs(int64_t x)\n.global abs_i64\nabs_i64:\n    cmp   x0, #0\n    csneg x0, x0, x0, ge   // if x0 >= 0 keep x0, else negate x0\n    ret\n\n// Extract bits [11:4] from w0 as an unsigned integer\n    ubfx  w0, w0, #4, #8',
            caption: 'csneg and ubfx replace multi-instruction branch/shift-mask sequences with single instructions.',
          },
          practice:
            'Implement branchless signed clamp(x, lo, hi) with cmp/csel and a 32-bit network-header bitfield unpacker using rev and ubfx, validating every field from C.',
        },
        {
          id: 'aapcs64-calling-convention',
          title: 'AAPCS64 calling convention and register roles',
          summary:
            'The Arm Procedure Call Standard (AAPCS64) passes up to eight integer/pointer arguments in x0–x7 and up to eight float/SIMD arguments in v0–v7, returning results in x0 (and x1 for 128-bit values) or v0. Registers x0–x15 are caller-saved scratch registers, x16–x17 are intra-procedure veneer scratch registers, x19–x28 must be preserved by the callee, x29 is the frame pointer (fp), and x30 is the link register (lr). Always avoid touching x18 in portable code because macOS, iOS, and Windows reserve it as a platform register.',
          topics: ['args in x0..x7 and v0..v7', 'caller-saved x0..x15 and x16/x17', 'callee-saved x19..x28 and v8..v15 (low 64b)', 'frame pointer x29 and link register x30', 'platform-reserved x18 warning'],
          snippet: {
            lang: 'asm',
            code: '// Leaf function: uses only caller-saved x0..x3, zero stack needed\n.global weighted_avg\nweighted_avg:              // (x0=a, x1=b, x2=wa, x3=wb)\n    mul  x0, x0, x2\n    madd x0, x1, x3, x0    // x0 = a*wa + b*wb\n    add  x2, x2, x3\n    udiv x0, x0, x2\n    ret',
            caption: 'Because bl stores the return address in x30 rather than on the stack, leaf functions need no prologue.',
          },
          practice:
            'Write a C harness with inline-assembly register clobber checks verifying that your A64 assembly functions leave x19–x28 and d8–d15 untouched across calls.',
        },
        {
          id: 'bl-ret-stp-ldp-and-sp-alignment',
          title: 'Non-leaf stack frames, bl/x30, and hardware 16-byte sp alignment',
          summary:
            'Branch-with-link (bl target) places the return address into register x30 instead of pushing it onto the stack, which means calling a nested function overwrites x30 unless you save it first. Non-leaf functions establish a standard frame by pairing frame pointer x29 and link register x30 in a single store-pair instruction: stp x29, x30, [sp, #-16]! followed by mov x29, sp, and restore with ldp x29, x30, [sp], #16 before ret. Unlike x86 where misalignment only fails on certain SIMD ops, AArch64 hardware enforces 16-byte sp alignment on every sp-based load/store—subtracting 8 from sp triggers an immediate SIGBUS.',
          topics: ['bl overwriting x30 (link register)', 'stp x29, x30, [sp, #-16]! prologue', 'ldp x29, x30, [sp], #16 epilogue', 'mandatory 16-byte hardware sp alignment', 'saving callee-saved pairs (x19/x20)'],
          snippet: {
            lang: 'asm',
            code: '.global add_via_helper\n.extern helper\nadd_via_helper:\n    stp x29, x30, [sp, #-32]!   // allocate 32 bytes (16-byte aligned!) and save fp/lr\n    mov x29, sp\n    str x19, [sp, #16]          // preserve callee-saved x19\n    mov x19, x1\n    bl  helper                  // overwrites x30; x0 gets helper(x0)\n    add x0, x0, x19\n    ldr x19, [sp, #16]\n    ldp x29, x30, [sp], #32\n    ret',
            caption: 'Always adjust sp in multiples of 16 bytes and save x29/x30 before executing bl.',
          },
          practice:
            'Implement a recursive AArch64 function (such as tree depth or binary search invoking a C callback) using stp/ldp frames, and inspect the live backtrace in gdb-multiarch.',
        },
        {
          id: 'scalar-fp-and-linking-with-c',
          title: 'Scalar IEEE-754 floating point and linking with C',
          summary:
            'AArch64 provides thirty-two 128-bit FP/SIMD registers whose scalar single- and double-precision views are s0–s31 and d0–d31, supporting IEEE-754 fadd, fsub, fmul, fdiv, fsqrt, and fused multiply-add fmadd without intermediate rounding. Convert between integers and floats explicitly with scvtf/ucvtf (int to float) and fcvtzs/fcvtzu (float to int truncating toward zero), and compare with fcmp. When linking .s files into C executables with aarch64-linux-gnu-gcc, include .section .note.GNU-stack,"",@progbits so the stack stays non-executable.',
          topics: ['s0..s31 and d0..d31 scalar FP registers', 'fadd, fmul, fmadd, fsqrt', 'scvtf / fcvtzs conversions', 'fcmp and NaN unordered (.vs) flag', '.note.GNU-stack and C linkage'],
          snippet: {
            lang: 'asm',
            code: '// double poly2(double x, double a, double b, double c) -> (a*x + b)*x + c\n.global poly2\npoly2:\n    fmadd d1, d1, d0, d2    // d1 = a*x + b (single fused rounding)\n    fmadd d0, d1, d0, d3    // d0 = (a*x + b)*x + c\n    ret\n.section .note.GNU-stack,"",@progbits',
            caption: 'fmadd computes a*x + b with a single rounding step and one instruction.',
          },
          practice:
            'Write a C-callable Euclidean distance and NaN-safe clamp in AArch64 FP assembly, compile with aarch64-linux-gnu-gcc -O2, and verify results including -0.0, Inf, and NaN.',
        },
        {
          id: 'ldp-stp-memcpy-and-structured-loops',
          title: 'High-bandwidth pair loads (ldp/stp) and unrolled scalar loops',
          summary:
            'Even before reaching for NEON, AArch64 moves 16 bytes per instruction using register-pair loads and stores (ldp x2, x3, [x1], #16 and stp x2, x3, [x0], #16), or 32 bytes per instruction with 128-bit q-register pairs (ldp q0, q1, [x1], #32). Structuring loops with a fast 32-byte or 64-byte main block followed by a cleanly bounded tail lets simple routines approach memory-bus saturation. Always check pointer aliasing or overlap direction before writing custom copy loops.',
          topics: ['ldp and stp 16-byte register pairs', 'q-register pair transfers (32 bytes/insn)', 'bulk loop + tail decomposition', 'pointer overlap (memcpy vs memmove)', 'restrict aliasing assumptions'],
          snippet: {
            lang: 'asm',
            code: '// Copy 32-byte chunks using two 128-bit q registers per iteration\n.Lbulk32:\n    cmp  x2, #32\n    b.lo .Ltail\n    ldp  q0, q1, [x1], #32\n    stp  q0, q1, [x0], #32\n    sub  x2, x2, #32\n    b    .Lbulk32',
            caption: 'ldp/stp on q registers transfers 32 bytes in two instructions while auto-advancing pointers.',
          },
          practice:
            'Implement a C-callable fast memcpy in AArch64 using q-register ldp/stp for bulk chunks plus a scalar tail, verifying all sizes from 0 to 1024 bytes and all start alignments 0..15.',
        },
      ],
      checkpoint:
        'Build an AAPCS64-compliant static library linked into a C test suite implementing fast byte-sum, branchless bitfield packet unpacking, recursive C-callback quicksort, and fused-multiply-add dot product, passing all tests under qemu-aarch64.',
    },
    {
      level: 'advanced',
      title: 'NEON SIMD, weak memory ordering, atomics, and platform ABIs',
      goal: 'Write vectorized NEON kernels with structured loads and table shuffles, synchronize threads correctly on Arm weak memory, and handle PIC ELF and Apple Silicon ABIs.',
      lessons: [
        {
          id: 'neon-vectors-and-lane-arrangements',
          title: 'NEON 128-bit SIMD lanes, widening, and saturating math',
          summary:
            'Every AArch64 CPU includes Advanced SIMD (NEON) with thirty-two 128-bit vector registers (v0–v31) that can be interpreted as .16b (16x8-bit), .8h (8x16-bit), .4s (4x32-bit), or .2d (2x64-bit) lanes. Beyond standard arithmetic (add, mul, fmla), NEON provides hardware saturating instructions (uqadd, sqsub) that clamp overflow cleanly for audio and pixels, plus widening/narrowing ops (uaddl, uxtn) that prevent intermediate overflow. Remember that AAPCS64 only preserves the lower 64 bits (d8–d15) of v8–v15 across calls—the upper 64 bits are caller-saved!',
          topics: ['v0..v31 lane suffixes (.16b, .8h, .4s, .2d)', 'dup broadcast and fmla vector FMA', 'saturating ops (uqadd, sqsub, sqxtn)', 'widening ops (uaddl, umull, uadalp)', 'd8..d15 low-64-bit callee-saved rule'],
          snippet: {
            lang: 'asm',
            code: '// Saturating brightness boost on 16 unsigned 8-bit pixels\n// x0 = dst, x1 = src, w2 = delta\ndup   v1.16b, w2            // broadcast delta to all 16 byte lanes\nld1   {v0.16b}, [x1], #16\nuqadd v0.16b, v0.16b, v1.16b // unsigned saturating add (clamps at 255)\nst1   {v0.16b}, [x0], #16',
            caption: 'uqadd clamps every pixel lane at 255 in hardware with zero branches or unpacking.',
          },
          practice:
            'Implement a NEON 16-bit saturating audio mixer using sqadd and an unsigned 8-bit image brightness/invert kernel using uqadd/not, validating edge pixels 0 and 255 from C.',
        },
        {
          id: 'neon-permute-tbl-and-tails',
          title: 'De-interleaving ld3/ld4, tbl shuffles, and safe vector tails',
          summary:
            'One of NEON\'s signature superpowers is structured memory loads (ld2, ld3, ld4): a single ld3 {v0.16b, v1.16b, v2.16b}, [x0], #48 loads 16 interleaved RGB pixels and splits R, G, and B into three separate registers automatically. For arbitrary byte permutations, lookup tables, or Base64 encoding, tbl maps 16 index lanes across up to four contiguous 16-byte table registers in parallel. As on x86, guard arbitrary-width buffers with scalar tails or safe overlapping final loads so you never touch an unmapped guard page.',
          topics: ['ld2/ld3/ld4 structured de-interleaving', 'st2/st3/st4 interleaved stores', 'tbl/tbx multi-register byte lookup', 'addv / uaddlv horizontal reductions', 'arbitrary-length tail safety'],
          snippet: {
            lang: 'asm',
            code: '// Split 16 interleaved RGB pixels into R (v0), G (v1), B (v2)\nld3  {v0.16b, v1.16b, v2.16b}, [x1], #48\n// Weighted grayscale approximation: (77*R + 150*G + 29*B) >> 8\numull v3.8h, v0.8b, v4.8b     // v4 holds 77\numlal v3.8h, v1.8b, v5.8b     // v5 holds 150\numlal v3.8h, v2.8b, v6.8b     // v6 holds 29\nshrn  v7.8b, v3.8h, #8        // narrow right-shift by 8',
            caption: 'ld3 de-interleaves RGB channels on load, and umull/umlal/shrn computes exact integer luminance.',
          },
          practice:
            'Build a NEON RGB-to-grayscale converter using ld3 and umull/umlal/shrn with a scalar tail for widths not divisible by 16, and check bit-exactness against a C reference.',
        },
        {
          id: 'weak-memory-ordering-ldar-stlr',
          title: 'Arm weak memory model, ldar/stlr, and barriers (dmb/dsb/isb)',
          summary:
            'Unlike x86\'s Total Store Order, Arm implements a weakly ordered memory model where independent loads and stores can be reordered aggressively across cores—so lock-free code that happened to work on x86 often silently breaks on Arm! Publish shared data safely using one-way release-acquire instructions: stlr (store-release) ensures all prior writes become visible before the flag update, and ldar (load-acquire) ensures subsequent reads observe everything published before the matching stlr. When full ordering or device I/O ordering is required, use dmb ish (inner-shareable memory barrier), dsb (completion sync), or isb (instruction pipeline flush after self-modifying code).',
          topics: ['weak memory reordering vs x86 TSO', 'stlr store-release and ldar load-acquire', 'dmb ish / dmb ishst / dmb ishld', 'dsb and isb pipeline/cache barriers', 'publishing ring-buffer payloads safely'],
          snippet: {
            lang: 'asm',
            code: '// Producer: write payload, then publish ready flag with release semantics\nstr  x1, [x0]          // write payload\nmov  w2, #1\nstlr w2, [x3]          // release: payload write visible before ready=1\n\n// Consumer: acquire ready flag before reading payload\n1: ldar w2, [x3]       // acquire: prevents payload load from hoisting early\n   cbz  w2, 1b\n   ldr  x1, [x0]',
            caption: 'Pairing stlr and ldar establishes a happens-before edge across cores without a heavy full dmb.',
          },
          practice:
            'Implement a lock-free SPSC message slot in AArch64 using stlr and ldar, and test it under heavy multi-core stress on Arm hardware (or with C11 atomic equivalents verified in objdump).',
        },
        {
          id: 'llsc-ldxr-stxr-and-lse-atomics',
          title: 'LL/SC (ldxr/stxr) loops versus ARMv8.1 LSE atomics',
          summary:
            'Baseline ARMv8.0 implements atomic read-modify-write via Load-Exclusive / Store-Exclusive pairs (ldaxr and stlxr): the hardware monitors the cache line, and stlxr returns 0 on success or 1 if another core modified the line, requiring a retry loop. Under heavy core counts (like 64-core cloud Arm servers), LL/SC loops suffer cache-line livelock, so ARMv8.1 introduced Large System Extensions (LSE) single-instruction atomics such as ldaddal, casal, and swpal. Never place extra memory loads/stores or function calls between ldxr and stxr, as doing so clears the local exclusive monitor and causes an infinite retry loop.',
          topics: ['ldxr/stxr and ldaxr/stlxr LL/SC', 'exclusive monitor livelock pitfalls', 'ARMv8.1 LSE (ldaddal, casal, swpal)', 'wfe / sev low-power spin waits', '-march=armv8.1-a and -moutline-atomics'],
          snippet: {
            lang: 'asm',
            code: '// ARMv8.0 LL/SC atomic fetch-add with acquire-release ordering\natomic_add_llsc:\n1: ldaxr x2, [x0]\n   add   x3, x2, x1\n   stlxr w4, x3, [x0]\n   cbnz  w4, 1b            // retry if exclusive store failed\n   mov   x0, x2\n   ret\n\n// ARMv8.1 LSE equivalent: single non-looping instruction!\n// ldaddal x1, x0, [x0]',
            caption: 'LSE collapses a 5-instruction LL/SC retry loop into one atomic instruction (ldaddal).',
          },
          practice:
            'Compile a C atomic increment with -march=armv8-a versus -march=armv8.1-a versus -moutline-atomics, disassemble all three with objdump -d, and compare LL/SC against LSE.',
        },
        {
          id: 'adrp-got-pic-and-relocations',
          title: 'Page-relative adrp/:lo12:, GOT access, and PIC shared libraries',
          summary:
            'Because adr only reaches ±1 MB, position-independent executables and shared libraries (.so) form addresses up to ±4 GB away using a two-instruction sequence: adrp x0, sym loads the 4 KB page base of sym, and add x0, x0, :lo12:sym (or ldr x1, [x0, :lo12:sym]) adds the 12-bit offset within that page. For external symbols that may be interposed across shared objects, load the symbol pointer via the Global Offset Table using :got: and :got_lo12:. Auditing relocations with aarch64-linux-gnu-readelf -r confirms zero forbidden text relocations.',
          topics: ['adrp ±4 GB 4 KB page addressing', ':lo12: low 12-bit relocation', ':got: and :got_lo12: external globals', 'building .so with -fPIC -shared', 'readelf -r R_AARCH64_ADR_PREL_PG_HI21'],
          snippet: {
            lang: 'asm',
            code: '// Access a local .rodata table up to +-4 GB away in PIC code\nadrp x0, lookup_table\nadd  x0, x0, :lo12:lookup_table\n\n// Access an external global variable via the GOT in a shared library\nadrp x1, :got:external_counter\nldr  x1, [x1, :got_lo12:external_counter]\nldr  w0, [x1]',
            caption: 'adrp + :lo12: is the standard PIC addressing pair on Linux ELF AArch64.',
          },
          practice:
            'Assemble a PIC AArch64 shared library referencing both a local lookup table and an external C global, link with -shared, and inspect every relocation via readelf -r.',
        },
        {
          id: 'macos-apple-silicon-vs-linux-abi',
          title: 'Linux ELF64 versus Apple Silicon (macOS/iOS) ABI differences',
          summary:
            'Writing AArch64 that builds on both Linux servers and Apple Silicon laptops exposes subtle OS ABI divergences beyond AAPCS64. On macOS/iOS Mach-O, C symbols require a leading underscore (_my_func), page relocations use @PAGE and @PAGEOFF instead of :lo12:, x18 is strictly reserved by the kernel, and variadic arguments (such as printf extra arguments) are ALWAYS passed on the stack rather than in x1–x7. Wrapping symbol prefixes and relocation syntax in C preprocessor macros (.S files compiled through gcc/clang) lets one source file assemble cleanly on both platforms.',
          topics: ['Mach-O leading underscore (_sym)', '@PAGE and @PAGEOFF vs :lo12:', 'macOS variadic args passed on stack', 'strict x18 reservation on Apple/Windows', 'portable .S files with #ifdef __APPLE__'],
          snippet: {
            lang: 'asm',
            code: '#ifdef __APPLE__\n#define SYM(name) _##name\n#define LOAD_ADDR(reg, sym) adrp reg, sym@PAGE; add reg, reg, sym@PAGEOFF\n#else\n#define SYM(name) name\n#define LOAD_ADDR(reg, sym) adrp reg, sym; add reg, reg, :lo12:sym\n#endif\n\n.global SYM(get_magic)\nSYM(get_magic):\n    LOAD_ADDR(x0, SYM(magic_table))\n    ret',
            caption: 'Preprocessor macros in .S files cleanly abstract ELF64 and Mach-O symbol/relocation differences.',
          },
          practice:
            'Convert a Linux AArch64 assembly module with a lookup table into a portable .S file using #ifdef __APPLE__ macros and verify assembly with clang --target=aarch64-linux-gnu and --target=arm64-apple-darwin.',
        },
      ],
      checkpoint:
        'Deliver a PIC AArch64 shared library exporting a NEON RGB-to-grayscale converter (ld3), a NEON Base64 or hex encoder (tbl), and an LSE/LL-SC atomic queue helper, verified with C unit tests and readelf -r under qemu-aarch64.',
    },
    {
      level: 'expert',
      title: 'SVE vectorization, security extensions, hardware profiling, and bare metal',
      goal: 'Write vector-length-agnostic SVE loops, adopt PAC/BTI hardening, profile on real Arm hardware, and navigate exception levels and Cortex-M Thumb-2.',
      lessons: [
        {
          id: 'sve-scalable-vector-extension',
          title: 'Vector-length-agnostic programming with SVE and SVE2',
          summary:
            'Arm Scalable Vector Extension (SVE/SVE2) breaks away from fixed 128-bit registers: the exact same binary runs on 128-bit, 256-bit, 512-bit, or 2048-bit hardware vector lengths (z0–z31) without recompiling. Sixteen predicate registers (p0–p15) paired with whilelt mask out lanes beyond the array end automatically, eliminating separate scalar cleanup loops entirely. Loop counters advance by the runtime hardware vector count via incw/incd instead of hardcoded constants like #4 or #16.',
          topics: ['scalable z0..z31 registers (128..2048b)', 'predicate registers p0..p15', 'whilelt automatic loop predication', 'zero scalar tail code needed', 'incb/inch/incw/incd runtime strides'],
          snippet: {
            lang: 'asm',
            code: '// Vector-length-agnostic float32 SAXPY: y[i] += a * x[i] (no tail loop!)\n// x0=y, x1=x, x2=n, s0=a\n    mov     x3, #0\n    mov     z2.s, s0                // broadcast scalar a across all lanes\n    whilelt p0.s, x3, x2\n1:  ld1w    z0.s, p0/z, [x1, x3, lsl #2]\n    ld1w    z1.s, p0/z, [x0, x3, lsl #2]\n    fmla    z1.s, p0/m, z0.s, z2.s\n    st1w    z1.s, p0,   [x0, x3, lsl #2]\n    incw    x3                      // advance by runtime number of 32-bit lanes\n    whilelt p0.s, x3, x2\n    b.first 1b',
            caption: 'whilelt + incw runs the exact same SVE loop on any hardware vector width with zero tail code.',
          },
          practice:
            'Assemble and run an SVE SAXPY kernel under qemu-aarch64 -cpu max,sve128=on and -cpu max,sve512=on to confirm identical results across vector lengths.',
        },
        {
          id: 'pointer-authentication-and-bti',
          title: 'Hardware security: Pointer Authentication (PAC) and BTI',
          summary:
            'Modern Arm CPUs (ARMv8.3+ and v8.5+, including Apple Silicon and recent Graviton/Neoverse servers) defend against ROP and JOP exploits in silicon. Pointer Authentication signs return addresses in x30 with paciasp at function entry and verifies the cryptographic signature with autiasp before ret—if a buffer overflow corrupts the saved link register on the stack, authentication strips it into an invalid address and faults immediately. Branch Target Identification (BTI) enforces that indirect branches (br/blr) only land on explicit bti c or bti j landing pads; both instructions live in the legacy HINT space so older CPUs execute them safely as NOPs.',
          topics: ['paciasp and autiasp return-address signing', 'HINT-space backward compatibility', 'bti c / bti j indirect branch landing pads', 'ELF GNU_PROPERTY_AARCH64_FEATURE_1_AND', '-mbranch-protection=standard compiler flag'],
          snippet: {
            lang: 'asm',
            code: '.global secure_leaf_or_call\nsecure_leaf_or_call:\n    paciasp                     // sign x30 using sp context (NOP on pre-v8.3)\n    stp x29, x30, [sp, #-16]!\n    mov x29, sp\n    bl  work\n    ldp x29, x30, [sp], #16\n    autiasp                     // verify signature before returning\n    ret',
            caption: 'paciasp/autiasp live in the NOP HINT space, adding ROP protection while staying compatible with older cores.',
          },
          practice:
            'Compile a C function with aarch64-linux-gnu-gcc -O2 -mbranch-protection=standard -S and verify the emitted paciasp, bti c, autiasp, and .note.gnu.property ELF metadata.',
        },
        {
          id: 'uarch-fusion-latencies-and-perf',
          title: 'Hardware profiling, instruction fusion, and cache prefetching',
          summary:
            'Emulators like QEMU verify instruction semantics but tell you nothing about real CPU pipelines, caches, or memory bandwidth—always benchmark on physical Arm silicon (such as Raspberry Pi, AWS Graviton, or Apple Silicon). Use Linux perf stat and perf annotate to measure IPC, branch misses, and L1/L2 cache misses, or llvm-mca -mtriple=aarch64 -mcpu=neoverse-n1 to model execution-port contention. Structure hot loops to take advantage of Arm macro-op fusion (cmp+b.cc, adrp+add) and test software prefetches (prfm pldl1keep) carefully only where hardware stride prefetchers fall short.',
          topics: ['QEMU correctness vs silicon timing', 'perf stat / perf annotate on Arm', 'llvm-mca -mtriple=aarch64 analysis', 'macro-op fusion (cmp+b.cc, adrp+add)', 'prfm pldl1keep cache prefetching'],
          practice:
            'Run llvm-mca -mtriple=aarch64 -mcpu=cortex-a76 on a 1-accumulator versus 4-accumulator NEON dot product and compare predicted IPC and vector-pipe pressure.',
        },
        {
          id: 'exception-levels-and-boot-vectors',
          title: 'Exception levels (EL0–EL3), VBAR_EL1, and bare-metal bring-up',
          summary:
            'Arm divides privilege cleanly into four Exception Levels: EL0 (user applications), EL1 (OS kernel), EL2 (hypervisor), and EL3 (secure monitor). System configuration lives in dedicated system registers accessed via mrs and msr (such as CurrentEL, SCTLR_EL1, TTBR0_EL1, and VBAR_EL1 which points to the 2 KB aligned exception vector table). Returning from an exception uses eret, which atomically restores PC from ELR_ELx and processor state from SPSR_ELx—knowing these instructions lets you write minimal bare-metal bootloaders and read Linux arch/arm64/kernel/entry.S.',
          topics: ['EL0, EL1, EL2, EL3 privilege model', 'mrs and msr system registers', 'VBAR_EL1 2 KB exception vector table', 'ELR_EL1, SPSR_EL1, ESR_EL1, and eret', 'bare-metal QEMU virt boot sequence'],
          snippet: {
            lang: 'asm',
            code: '// Minimal bare-metal entry: park secondary cores, set stack, jump to C\n_start:\n    mrs  x0, mpidr_el1         // read CPU core ID\n    and  x0, x0, #0xFF\n    cbnz x0, .Lpark            // park non-zero cores\n    adrp x0, __stack_top\n    mov  sp, x0\n    bl   kernel_main\n.Lpark:\n    wfe\n    b    .Lpark',
            caption: 'Bare-metal AArch64 bring-up checks mpidr_el1, initializes sp, and enters C cleanly.',
          },
          practice:
            'Boot a 30-line bare-metal AArch64 assembly startup stub on qemu-system-aarch64 -M virt -cpu cortex-a57 -nographic that prints a string to the PL011 UART (0x09000000).',
        },
        {
          id: 'thumb2-and-cortex-m-embedded',
          title: 'Contrasting AArch64 with Cortex-M Thumb-2 microcontrollers',
          summary:
            'Billions of embedded microcontrollers run 32-bit Arm Cortex-M cores executing the Thumb-2 ISA (mixing compact 16-bit and 32-bit instructions) rather than AArch64. Cortex-M exposes sixteen 32-bit registers (r0–r12, sp=r13, lr=r14, pc=r15), uses hardware-managed NVIC interrupt stacking (automatically pushing r0–r3, r12, lr, pc, xpsr onto the stack so ISRs can be plain C functions!), and enters low-power sleep via wfi/wfe. Understanding both AArch64 and Thumb-2 bridges mobile/server optimization with bare-metal MCU firmware.',
          topics: ['Cortex-M Thumb-2 16/32-bit encoding', 'r0..r12, sp, lr, pc registers', 'NVIC automatic hardware ISR stacking', 'memory-mapped GPIO and volatile registers', 'wfi / wfe low-power sleep'],
          practice:
            'Inspect arm-none-eabi-objdump -d on a compiled Cortex-M4 C interrupt handler and trace the 16-bit vs 32-bit Thumb-2 encodings and EXC_RETURN link-register value.',
        },
        {
          id: 'cross-builds-ci-and-disassembly-audits',
          title: 'Runtime HWCAP dispatch, cross-CI, and disassembly audits',
          summary:
            'Optional AArch64 extensions—such as LSE atomics, DotProd (udot/sdot), AES/SHA2 crypto, and SVE—vary widely across Arm chips, and unlike x86 CPUID, user-space EL0 cannot read CPU ID registers directly on all kernels without trapping. On Linux, query getauxval(AT_HWCAP) and AT_HWCAP2 (or macOS sysctlbyname) at startup to dispatch cleanly between a baseline NEON path and accelerated paths. Automate cross-compilation, qemu-aarch64 unit tests, and objdump disassembly diffing in CI so every kernel stays portable and verified.',
          topics: ['getauxval(AT_HWCAP / AT_HWCAP2)', 'baseline NEON + DotProd/Crypto/SVE dispatch', 'aarch64-linux-gnu-gcc & clang cross-CI', 'qemu-aarch64 automated fixture testing', 'objdump -d and readelf ABI audits'],
          snippet: {
            lang: 'c',
            code: '#include <sys/auxv.h>\n#include <asm/hwcap.h>\n\nint has_arm_dotprod(void) {\n    unsigned long hwcap = getauxval(AT_HWCAP);\n    return (hwcap & HWCAP_ASIMDDP) != 0;\n}',
            caption: 'Linux exposes optional AArch64 ISA features to user space safely through getauxval(AT_HWCAP).',
          },
          practice:
            'Wire a CMake or Makefile cross-build that compiles baseline NEON and DotProd kernels, selects the active kernel via getauxval(AT_HWCAP), and runs tests under qemu-aarch64 -cpu cortex-a53 and -cpu max.',
        },
      ],
      checkpoint:
        'Ship a cross-compiled AArch64 library with getauxval(AT_HWCAP) runtime dispatch between baseline NEON and DotProd/SVE kernels, PAC/BTI annotations, automated qemu-aarch64 CI tests, and an llvm-mca / real-hardware performance report.',
    },
  ],
  projects: [
    {
      id: 'nzcv-borrow-flag-lab',
      title: 'NZCV condition-flag and Arm borrow lab',
      level: 'foundation',
      pitch:
        'Write a standalone Linux AArch64 program that executes signed and unsigned adds/subs test pairs, reads NZCV via mrs x0, nzcv, and prints N, Z, C, and V bits to stdout via svc #0. Cement how Arm carry-as-no-borrow differs from x86.',
      skills: ['mrs nzcv and S-suffix ops', 'Arm borrow semantics', 'Linux AArch64 syscalls'],
      milestones: [
        'Capture NZCV bits after adds and subs using mrs x0, nzcv and bit extraction',
        'Format flag states into readable ASCII lines without libc',
        'Verify unsigned borrow (C=0) vs no-borrow (C=1) and signed overflow (V=1) cases',
      ],
    },
    {
      id: 'aarch64-hex-cat-cli',
      title: 'Zero-libc AArch64 streaming hex and binary dumper',
      level: 'foundation',
      pitch:
        'Build a freestanding Linux AArch64 CLI running under qemu-aarch64 that reads arbitrary binary data from stdin (sys_read 63) and formats offset, hex bytes, and ASCII columns. Use post-indexed ldrb loads and adr lookup tables to avoid division entirely.',
      skills: ['post-indexed ldrb/strb', 'adr lookup tables', 'sys_read/sys_write syscalls'],
      milestones: [
        'Stream 4 KB chunks from stdin into .bss and handle short reads and EOF cleanly',
        'Convert nibbles with ubfx/and and a .rodata table without division',
        'Match reference xxd output byte-for-byte on binary fixtures under qemu-aarch64',
      ],
    },
    {
      id: 'aapcs64-bitfield-packet-parser',
      title: 'Branchless AAPCS64 network packet header decoder',
      level: 'core',
      pitch:
        'Implement a C-callable AArch64 decoder that parses big-endian IPv4/UDP or custom sensor frames using rev/rev16 byte swaps and ubfx/sbfx bitfield extractions. Verify exact field extraction and endianness handling from a C test harness.',
      skills: ['ubfx/sbfx and rev/rev16', 'AAPCS64 struct pointers', 'C/AArch64 linking'],
      milestones: [
        'Byte-swap big-endian headers using rev16/rev and unpack sub-byte fields via ubfx',
        'Guard truncated buffers cleanly with cbz and return structured status codes',
        'Test 1,000 fuzzed packets against a portable C reference implementation',
      ],
    },
    {
      id: 'ldp-fast-memcpy',
      title: 'Pair-transfer (ldp/stp) memcpy and memmove library',
      level: 'core',
      pitch:
        'Write high-throughput C-callable memcpy and memmove routines in AArch64 using 128-bit q-register ldp/stp transfers for bulk data. Add direction selection for overlapping regions and compact branchless paths for small sizes.',
      skills: ['ldp/stp q-register pairs', 'overlap direction logic', 'alignment edge cases'],
      milestones: [
        'Handle sizes 0..31 bytes cleanly and loop 32/64-byte chunks with ldp/stp',
        'Support forward and backward copy paths in memmove for overlapping buffers',
        'Pass exhaustive offset and length tests (0..4096 bytes) under qemu-aarch64',
      ],
    },
    {
      id: 'branchless-binary-search-c-lib',
      title: 'Branchless csel binary search and recursive callback sorter',
      level: 'core',
      pitch:
        'Combine a leaf branchless binary search built with cmp/csel and a non-leaf recursive mergesort/quicksort calling a C comparator callback via blr. Prove strict 16-byte sp alignment and callee-saved register preservation.',
      skills: ['csel branchless search', 'stp/ldp non-leaf frames', '16-byte sp discipline'],
      milestones: [
        'Implement branchless lower_bound using cmp and csel with zero data-dependent branches',
        'Write a non-leaf sorter preserving x19–x24 and x29/x30 across C comparator calls',
        'Verify register preservation and edge cases (empty, single, duplicate keys) from C',
      ],
    },
    {
      id: 'neon-rgb-to-grayscale-ld3',
      title: 'NEON structured-load (ld3) RGB image pipeline',
      level: 'advanced',
      pitch:
        'Accelerate interleaved RGB-to-grayscale conversion, brightness adjustment, and channel swapping by loading 16 pixels per iteration with ld3 and computing exact integer math with umull/umlal/uqadd. Handle odd image widths safely.',
      skills: ['NEON ld3/st3 de-interleaving', 'umull/umlal widening math', 'guard-page tail safety'],
      milestones: [
        'Build a bit-exact scalar C reference for 24-bit RGB luminance and saturation',
        'Implement 16-pixel NEON ld3 loop plus scalar tail for arbitrary row widths',
        'Verify zero over-reads against an mprotect guard page and benchmark speedup',
      ],
    },
    {
      id: 'neon-base64-tbl-encoder',
      title: 'Vectorized Base64 encoder/decoder using NEON tbl shuffles',
      level: 'advanced',
      pitch:
        'Exploit NEON\'s multi-register tbl byte lookup instruction to encode 12 input bytes into 16 Base64 characters per vector pass, using bit shifts and four-register lookup tables. Benchmark throughput against a scalar C encoder.',
      skills: ['NEON tbl 4-register lookup', 'vector bit shifts and masks', 'PIC shared libraries'],
      milestones: [
        'Shuffle 12 bytes into sixteen 6-bit indices and map via tbl across the 64-byte alphabet',
        'Handle = padding for lengths not divisible by 3 in the scalar epilogue',
        'Verify RFC 4648 test vectors and round-trip 10,000 random binary payloads',
      ],
      stretch: 'Add a vectorized Base64 decoder that detects invalid characters in SIMD lanes.',
    },
    {
      id: 'arm-lse-and-llsc-spinlock',
      title: 'Arm weak-memory SPSC queue and LSE/LL-SC mutex lab',
      level: 'advanced',
      pitch:
        'Implement both an ARMv8.0 ldaxr/stlxr and an ARMv8.1 LSE atomic lock plus a lock-free SPSC ring buffer using stlr/ldar and wfe/sev wait hints. Stress-test multi-threaded correctness and compare contention scaling.',
      skills: ['ldar/stlr acquire-release', 'LL/SC vs LSE atomics', 'wfe/sev low-power waiting'],
      milestones: [
        'Implement SPSC push/pop with stlr/ldar and verify zero dropped or reordered items',
        'Build matching ARMv8.0 LL/SC and ARMv8.1 LSE atomic fetch-add/CAS primitives',
        'Run multithreaded C stress tests verifying invariants under heavy core contention',
      ],
    },
    {
      id: 'hwcap-dispatched-dotprod-gemv',
      title: 'HWCAP-dispatched quantized int8 GEMV / DotProd & SVE library',
      level: 'expert',
      pitch:
        'Ship a portable AArch64 matrix-vector kernel with baseline NEON, ARMv8.2 udot/sdot DotProd, and vector-length-agnostic SVE implementations. Select the fastest path cleanly at runtime via getauxval(AT_HWCAP) and harden every entry point with PAC/BTI.',
      skills: ['getauxval(AT_HWCAP) dispatch', 'NEON udot and SVE whilelt', 'PAC/BTI and llvm-mca'],
      milestones: [
        'Implement bit-identical scalar C, NEON, DotProd, and SVE quantized dot-product kernels',
        'Add PAC/BTI branch-protection directives and runtime HWCAP dispatcher',
        'Validate under qemu-aarch64 across CPU models (cortex-a53, max/sve512) and publish llvm-mca analysis',
      ],
    },
    {
      id: 'baremetal-qemu-uart-bootloader',
      title: 'Bare-metal AArch64 QEMU virt boot stub with exception table',
      level: 'expert',
      pitch:
        'Write a freestanding AArch64 bare-metal kernel image booted directly on qemu-system-aarch64 -M virt that parks secondary cores and installs a 2 KB VBAR_EL1 exception vector table. Print diagnostics to the PL011 UART and handle a synchronous svc trap cleanly with eret.',
      skills: ['EL1 bring-up and linker script', 'VBAR_EL1 exception vectors', 'mrs/msr and eret'],
      milestones: [
        'Author a custom linker script placing .text at QEMU RAM base and initializing .bss and sp',
        'Write a PL011 UART driver in assembly to log CurrentEL and core ID',
        'Install VBAR_EL1, trigger a deliberate svc trap, log ESR_EL1, and resume via eret',
      ],
    },
  ],
  books: [
    {
      title: 'Programming with 64-Bit ARM Assembly Language',
      author: 'Stephen Smith',
      kind: 'book',
      note: 'Practical, hands-on AArch64 guide covering Linux, Raspberry Pi, macOS, NEON SIMD, and C interop.',
    },
    {
      title: 'Arm Assembly Language: Fundamentals and Techniques (2nd Edition)',
      author: 'William Hohl and Christopher Hinds',
      kind: 'book',
      note: 'Classic textbook on Arm architecture fundamentals, instruction formats, and embedded programming.',
    },
    {
      title: 'Modern Arm Assembly Language Programming',
      author: 'Daniel Kusswurm',
      kind: 'book',
      note: 'Deep coverage of Armv8-A 64-bit scalar code, floating-point, NEON SIMD optimization, and calling conventions.',
    },
    {
      title: 'The Definitive Guide to Arm Cortex-M3 and Cortex-M4 Processors (3rd Edition)',
      author: 'Joseph Yiu',
      kind: 'book',
      note: 'Essential reference for 32-bit Thumb-2 assembly, NVIC interrupts, and microcontroller architecture.',
    },
  ],
  resources: [
    {
      title: 'Arm Developer Documentation (Architecture Reference Manuals)',
      url: 'https://developer.arm.com/documentation',
      kind: 'docs',
      free: true,
      note: 'Official A64 ISA reference, AAPCS64 calling standard, NEON intrinsics, and SVE programmer guides.',
    },
    {
      title: 'Arm Learning Paths',
      url: 'https://learn.arm.com/',
      kind: 'course',
      free: true,
      note: 'Hands-on tutorials covering Linux cross-compilation, NEON/SVE tuning, and Arm server profiling.',
    },
    {
      title: 'Arm Procedure Call Standard (AAPCS64) on GitHub',
      url: 'https://github.com/ARM-software/abi-aa',
      kind: 'docs',
      free: true,
      note: 'Authoritative ABI specifications for registers, stack frames, DWARF, and ELF relocations.',
    },
    {
      title: 'Compiler Explorer (Godbolt) AArch64',
      url: 'https://godbolt.org/',
      kind: 'tool',
      free: true,
      note: 'Compare GCC, Clang, and Rust codegen across ARMv8-A, LSE, DotProd, and SVE targets.',
    },
    {
      title: 'QEMU User and System Emulation Documentation',
      url: 'https://www.qemu.org/docs/master/',
      kind: 'docs',
      free: true,
      note: 'Reference for running and GDB-debugging AArch64 Linux binaries and bare-metal virt machines.',
    },
  ],
}
