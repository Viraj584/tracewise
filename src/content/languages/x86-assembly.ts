import type { Language } from '../schema'

export const language: Language = {
  id: 'x86-assembly',
  name: 'x86 assembly',
  family: 'systems',
  year: 1978,
  creators: 'Intel (and AMD for x86-64)',
  paradigms: ['imperative', 'low-level'],
  typing: 'untyped machine words with explicit operand widths',
  usedFor: ['OS kernels and bootloaders', 'SIMD media and crypto kernels', 'compiler backends and JITs', 'reverse engineering and debugging'],
  tagline: 'Trace how an x86-64 processor turns register values, flags, and memory operands into machine execution.',
  hello: {
    lang: 'asm',
    code: "section .rodata\nmsg: db 'Hello from x86-64', 10\nmsg_len equ $ - msg\n\nsection .text\nglobal _start\n_start:\n    mov eax, 1          ; sys_write\n    mov edi, 1          ; stdout\n    lea rsi, [rel msg]\n    mov edx, msg_len\n    syscall\n    mov eax, 60         ; sys_exit\n    xor edi, edi        ; status 0\n    syscall",
  },
  visual: 'cpu-pipeline',
  related: ['arm-assembly', 'c', 'cpp', 'rust', 'zig', 'webassembly'],
  stages: [
    {
      level: 'foundation',
      title: 'Registers, flags, memory, and Linux syscalls',
      goal: 'Assemble and link NASM x86-64 programs on Linux, trace register widths and flags in GDB, and invoke kernel syscalls directly.',
      lessons: [
        {
          id: 'nasm-elf64-and-registers',
          title: 'NASM workflow, ELF64 linking, and register widths',
          summary:
            'x86-64 exposes sixteen 64-bit general-purpose registers (rax through r15), each accessible at 64-, 32-, 16-, and 8-bit widths (such as rax, eax, ax, al). A crucial architectural rule is that writing a 32-bit sub-register like mov eax, 42 automatically zero-extends into the full 64-bit rax, which saves instruction bytes and avoids partial-register stalls. Beginners frequently get bitten by writing 8-bit or 16-bit sub-registers (mov al, 1) without clearing the upper bits first, leaving stale garbage in the upper 56 bits of rax.',
          topics: ['nasm -f elf64 and ld toolchain', '16 GPRs (rax..r15) and rip/rsp', '32-bit implicit zero-extension', 'partial-register hazards on al/ax', 'Intel vs AT&T syntax orientation'],
          snippet: {
            lang: 'asm',
            code: '; Assemble: nasm -f elf64 demo.asm && ld demo.o -o demo\nmov rax, 0x1122334455667788\nmov al,  0x99      ; rax becomes 0x1122334455667799 (upper bits kept)\nmov eax, 42        ; rax becomes 0x000000000000002a (upper 32 bits zeroed)',
            caption: '32-bit writes zero-extend to 64 bits; 8-bit and 16-bit writes preserve upper bits.',
          },
          practice:
            'Assemble a minimal NASM file with nasm -f elf64 -g -F dwarf, link with ld, and single-step in GDB using si and info registers rax to observe how mov al, mov ax, and mov eax alter rax.',
        },
        {
          id: 'arithmetic-and-rflags',
          title: 'Integer arithmetic and reading RFLAGS',
          summary:
            'Instructions like add, sub, and imul write both a destination value and status bits in RFLAGS: Zero (ZF), Sign (SF), Carry (CF) for unsigned overflow, and Overflow (OF) for signed two\'s-complement overflow. Division with div (unsigned) or idiv (signed) uses the 128-bit dividend pair rdx:rax, placing the quotient in rax and remainder in rdx. The most common beginner crash (#DE, SIGFPE) comes from forgetting to zero rdx before div or sign-extend rax into rdx with cqo before idiv.',
          topics: ['add, sub, neg, imul', 'CF (unsigned) vs OF (signed)', 'ZF and SF status flags', 'div/idiv rdx:rax pair and cqo', 'SIGFPE on division overflow or zero'],
          snippet: {
            lang: 'asm',
            code: 'mov al, 127\nadd al, 1          ; al = 0x80 (-128 signed, 128 unsigned): OF=1, CF=0, SF=1\n\nmov rax, -17\ncqo                ; sign-extend rax into rdx:rax before signed divide\nmov rcx, 5\nidiv rcx           ; rax = -3 (quotient), rdx = -2 (remainder)',
            caption: 'Always pair idiv with cqo (or cdq for 32-bit) so rdx holds the sign extension of rax.',
          },
          practice:
            'Write four 8-bit additions in NASM covering each combination of (CF, OF) in {0,1}x{0,1}, step through them in GDB with info reg eflags, and record which flag fires for signed versus unsigned overflow.',
        },
        {
          id: 'bitwise-shifts-and-masks',
          title: 'Bitwise logic, shifts, and the xor zeroing idiom',
          summary:
            'Bitwise instructions (and, or, xor, not, test) and shifts (shl, shr, sar, rol, ror) are the workhorses of masks, flags, and fast power-of-two scaling. Use shr for unsigned logical right shifts (inserting zeros at the top) and sar for signed arithmetic right shifts (preserving the sign bit); mixing them corrupts negative numbers. Compilers clear registers with xor eax, eax instead of mov rax, 0 because xor eax, eax is only 2 bytes long and recognized by the CPU front end as dependency-breaking.',
          topics: ['and, or, xor, not, test', 'shr (logical) vs sar (arithmetic)', 'shl, rol, ror, and cl shift count', 'xor eax, eax zeroing idiom', 'extracting and packing bitfields'],
          snippet: {
            lang: 'asm',
            code: 'xor eax, eax       ; fast 2-byte zeroing of full 64-bit rax\nmov ebx, -16\nsar ebx, 2         ; arithmetic shift right: ebx = -4 (sign bit preserved)\n\nmov ecx, 0xAB\nshr ecx, 4         ; high nibble: 0x0A\nand edx, 0x0F      ; mask low nibble without shifting',
            caption: 'Use sar for signed integers and shr for unsigned bit extraction.',
          },
          practice:
            'Write a NASM routine that packs an 8-bit red, green, and blue triple into a 24-bit integer and unpacks each channel back into separate registers, verifying with negative and boundary values in GDB.',
        },
        {
          id: 'sections-data-and-endianness',
          title: 'ELF sections, static data, and little-endian memory',
          summary:
            'An ELF executable separates executable code (.text), read-only constants (.rodata), initialized mutable globals (.data), and zero-initialized storage (.bss) so the OS can enforce W^X memory protections. NASM allocates literal bytes with db/dw/dd/dq and uninitialized buffers with resb/resw/resd/resq. Because x86-64 is little-endian, storing 0x11223344 at address p places 0x44 at p and 0x11 at p+3—confusing raw byte dumps if you read memory left-to-right as big-endian.',
          topics: ['.text, .rodata, .data, .bss sections', 'db, dw, dd, dq and resb directives', 'equ and $ - label length calculations', 'little-endian byte layout in RAM', 'inspecting bytes with objdump -s and GDB x/'],
          snippet: {
            lang: 'asm',
            code: 'section .rodata\nmagic:  dd 0x11223344          ; bytes in memory: 44 33 22 11\nbanner: db "TRACE", 10\nbanner_len equ $ - banner\n\nsection .bss\nbuf:    resb 64                ; 64 zeroed bytes, takes 0 bytes on disk',
            caption: 'Putting uninitialized buffers in .bss keeps the compiled binary small on disk.',
          },
          practice:
            'Define 16-, 32-, and 64-bit hex constants in .rodata, inspect the compiled object with objdump -s -j .rodata, and read individual bytes back in GDB with x/16xb.',
        },
        {
          id: 'addressing-modes-and-lea',
          title: 'SIB memory addressing, movzx/movsx, and lea',
          summary:
            'x86-64 supports rich memory operands of the form [base + index*scale + disp], where scale must be 1, 2, 4, or 8, enabling single-instruction struct-field and array indexing. When loading narrow elements into 64-bit registers, use movzx (zero-extend unsigned) or movsx/movsxd (sign-extend signed) explicitly. The lea (Load Effective Address) instruction evaluates the exact same address expression without dereferencing memory or modifying RFLAGS, making it a staple for both pointer arithmetic and fast multiply-add like lea rax, [rdi + rdi*4].',
          topics: ['[base + index*scale + disp] addressing', 'explicit size qualifiers (byte/dword/qword)', 'movzx and movsx/movsxd widening loads', 'lea pointer and fast arithmetic', 'memory-to-memory mov is illegal'],
          snippet: {
            lang: 'asm',
            code: '; Load unsigned byte from table[rsi] and widen to 64-bit rax\nmovzx eax, byte [rdi + rsi]\n\n; Compute rax = rdi * 5 + 8 without touching memory or RFLAGS\nlea rax, [rdi + rdi*4 + 8]\n\n; Load 32-bit int from int32 array at rdi[rsi] and sign-extend to rdx\nmovsxd rdx, dword [rdi + rsi*4]',
            caption: 'lea computes scaled offsets in one instruction without reading memory or clobbering flags.',
          },
          practice:
            'Implement three address calculations with lea (multiplying by 3, 5, and 9 plus an offset) and load both signed and unsigned elements from a byte array using movsx and movzx.',
        },
        {
          id: 'linux-syscalls-and-gdb',
          title: 'Linux x86-64 syscalls and GDB instruction debugging',
          summary:
            'Without libc, a Linux x86-64 program communicates with the kernel through the syscall instruction, passing the syscall number in rax and up to six arguments in rdi, rsi, rdx, r10, r8, and r9. Notice that r10 replaces rcx because the syscall hardware instruction itself overwrites rcx (with the return rip) and r11 (with RFLAGS)—a classic trap when invoking syscalls in a loop. Return values come back in rax, with values in [-4095, -1] encoding negated Linux errno codes.',
          topics: ['syscall ABI (rax, rdi, rsi, rdx, r10, r8, r9)', 'rcx and r11 clobbered by syscall', 'sys_read (0), sys_write (1), sys_exit (60)', 'negative -errno return convention', 'GDB layout asm, si, info reg, x/s'],
          snippet: {
            lang: 'asm',
            code: '; Read up to 64 bytes from stdin (fd 0) into buf\nxor eax, eax        ; 0 = sys_read\nxor edi, edi        ; fd 0 = stdin\nlea rsi, [rel buf]\nmov edx, 64\nsyscall             ; rax = bytes read (or -errno); rcx & r11 clobbered!',
            caption: 'The syscall instruction overwrites rcx and r11—never expect them to survive a kernel call.',
          },
          practice:
            'Build a standalone NASM echo program using sys_read, sys_write, and sys_exit that echoes stdin to stdout in a loop until EOF (rax == 0), and trace one iteration in GDB.',
        },
      ],
      checkpoint:
        'Assemble and link a freestanding Linux x86-64 program that reads a line from stdin via sys_read, converts each byte to two uppercase hexadecimal ASCII characters in a .bss buffer using shifts and a .rodata lookup table, and writes the hex dump to stdout via sys_write.',
    },
    {
      level: 'core',
      title: 'Control flow, stack frames, and the System V AMD64 ABI',
      goal: 'Write structured loops, branchless conditionals, scalar SSE2 floating-point code, and System V ABI-compliant functions linked directly into C programs.',
      lessons: [
        {
          id: 'comparisons-branches-and-cmov',
          title: 'Comparisons, signed vs unsigned jumps, and cmov',
          summary:
            'The cmp a, b instruction performs a - b solely to set RFLAGS without storing the result, while test a, b computes bitwise a & b (making test rax, rax the shortest zero/sign check). Always match the branch mnemonic to the operand signedness: use jg/jge/jl/jle for signed integers (inspecting SF and OF) and ja/jae/jb/jbe for unsigned integers and pointers (inspecting CF and ZF). For unpredictable conditions like array max/min, conditional move (cmovg, cmova) removes branches entirely and eliminates branch-misprediction stalls.',
          topics: ['cmp vs test flag setting', 'signed (jg/jl) vs unsigned (ja/jb) jumps', 'setcc byte materialization', 'cmovcc branchless selection', 'branch misprediction costs'],
          snippet: {
            lang: 'asm',
            code: '; Return unsigned max(rdi, rsi) without any branch\nmax_u64:\n    mov rax, rdi\n    cmp rdi, rsi\n    cmovb rax, rsi     ; if rdi < rsi (unsigned below), rax = rsi\n    ret',
            caption: 'cmovb executes both paths unconditionally, avoiding misprediction penalties on random data.',
          },
          practice:
            'Write both signed and unsigned clamp(x, lo, hi) functions using cmovcc, and test them from C with INT64_MIN, -1, 0, and UINT64_MAX to confirm signed/unsigned mnemonics are not swapped.',
        },
        {
          id: 'loops-pointers-and-strings',
          title: 'Counted loops, pointer iteration, and zero-length guards',
          summary:
            'Idiomatic x86-64 loops test for an empty count once before entering, then place a single conditional backward jump at the bottom of the loop body to cut branch count per iteration in half. Use pointer increments or indexed addressing with dec/jnz or cmp/jb, and avoid the legacy loop instruction because it is microcoded and slow on modern Intel/AMD cores. Always guard length == 0 explicitly before a bottom-tested loop, or decrementing 0 wraps to 2^64 - 1 and causes an immediate segfault.',
          topics: ['top-guarded bottom-tested loops', 'guarding length == 0 inputs', 'indexed vs pointer-walk loops', 'why the legacy loop instruction is slow', 'rep movsb / rep stosb ERMS'],
          snippet: {
            lang: 'asm',
            code: '; uint64_t sum_u32(const uint32_t *ptr, size_t n)\nglobal sum_u32\nsum_u32:\n    xor eax, eax\n    test rsi, rsi\n    jz .done\n.loop:\n    mov edx, [rdi]     ; 32-bit load zero-extends into rdx\n    add rax, rdx\n    add rdi, 4\n    dec rsi\n    jnz .loop\n.done:\n    ret',
            caption: 'Testing rsi == 0 upfront prevents underflow while keeping the hot loop to one backward branch.',
          },
          practice:
            'Implement C-callable strlen and memchr functions in NASM with explicit empty-input guards, and verify them against glibc on empty strings, 1-byte buffers, and 4 KB buffers.',
        },
        {
          id: 'the-stack-and-call-ret',
          title: 'The hardware stack, call, ret, and local storage',
          summary:
            'The stack register rsp points to the lowest currently allocated address on a stack that grows downward toward lower memory addresses. Executing call target pushes the address of the following instruction onto the stack (decrementing rsp by 8) and jumps to target; ret pops that 8-byte return address back into rip. If a function pushes a register or subtracts from rsp along one path and forgets to balance it on an early-return path, ret pops corrupt data into rip and crashes immediately.',
          topics: ['downward-growing stack and rsp', 'push and pop mechanics', 'call and ret return-address transfer', 'allocating stack locals with sub rsp', 'unbalanced stack return corruption'],
          snippet: {
            lang: 'asm',
            code: '; Allocate 16 bytes of local scratch space cleanly\nwith_scratch:\n    sub rsp, 16\n    mov qword [rsp], rdi\n    mov qword [rsp + 8], rsi\n    mov rax, [rsp]\n    add rax, [rsp + 8]\n    add rsp, 16        ; must mirror sub rsp before ret\n    ret',
            caption: 'Every stack adjustment must be symmetrically undone on every exit path before ret.',
          },
          practice:
            'Trace two nested function calls in GDB using bt and x/8gx $rsp at each entry and exit, labeling every saved return address and local slot.',
        },
        {
          id: 'system-v-amd64-abi',
          title: 'System V AMD64 ABI: registers, red zone, and 16-byte alignment',
          summary:
            'On Linux, BSD, and macOS, the System V AMD64 ABI passes the first six integer/pointer arguments in rdi, rsi, rdx, rcx, r8, r9 and up to eight floats in xmm0–xmm7, returning results in rax (plus rdx for 128-bit values) or xmm0. Functions may freely clobber caller-saved registers (rax, rcx, rdx, rsi, rdi, r8–r11, all xmm) but must preserve rbx, rbp, rsp, and r12–r15. Most critically, rsp must be 16-byte aligned immediately before any call instruction—since call pushes an 8-byte return address, rsp is 8 mod 16 at function entry, and failing to subtract an odd multiple of 8 before calling printf or malloc triggers a SIGSEGV inside aligned SSE movaps instructions.',
          topics: ['integer args (rdi, rsi, rdx, rcx, r8, r9)', 'callee-saved (rbx, rbp, r12..r15)', 'caller-saved scratch registers', '16-byte stack alignment before call', '128-byte leaf red zone'],
          snippet: {
            lang: 'asm',
            code: '; At entry rsp % 16 == 8 (call pushed 8-byte return addr)\nglobal call_helper\nextern helper\ncall_helper:\n    push rbx           ; rsp is now 16-byte aligned!\n    mov rbx, rdi\n    call helper        ; safe: rsp % 16 == 0 before call\n    add rax, rbx\n    pop rbx\n    ret',
            caption: 'Pushing one 8-byte register (or sub rsp, 8) restores 16-byte stack alignment before nested calls.',
          },
          practice:
            'Deliberately misalign rsp by 8 bytes before calling glibc printf from a NASM routine to observe the movaps SIGSEGV in GDB, then fix alignment with push rbp / pop rbp.',
        },
        {
          id: 'non-leaf-frames-and-c-interop',
          title: 'Prologues, linking with C, and non-executable stacks',
          summary:
            'Integrating assembly into C/C++ projects requires matching extern declarations, preserving callee-saved registers across nested calls, and exporting entry points with global. Always append section .note.GNU-stack noalloc noexec nowrite progbits to NASM files on Linux so the GNU linker keeps the stack non-executable instead of emitting a security warning or enabling NX bypass. Compile your C test harness with gcc -O2 -Wall -fsanitize=address,undefined so ABI violations surface immediately.',
          topics: ['global and extern ELF linkage', 'prologue/epilogue and frame pointer rbp', 'linking NASM .o with gcc/clang', '.note.GNU-stack non-executable marker', 'testing assembly from C with ASan'],
          snippet: {
            lang: 'asm',
            code: 'default rel\nsection .text\nglobal dot_i64\ndot_i64:\n    xor eax, eax\n    test rdx, rdx\n    jz .done\n.loop:\n    mov rcx, [rdi + rdx*8 - 8]\n    imul rcx, [rsi + rdx*8 - 8]\n    add rax, rcx\n    dec rdx\n    jnz .loop\n.done:\n    ret\nsection .note.GNU-stack noalloc noexec nowrite progbits',
            caption: 'Adding .note.GNU-stack tells ld the object does not require an executable stack.',
          },
          practice:
            'Write a non-leaf recursive assembly function (such as binary search or mergesort partition) that calls a C comparator callback, link it with gcc -O2, and validate with canary values in rbx and r12–r15.',
        },
        {
          id: 'floating-point-scalar-sse2',
          title: 'Scalar IEEE-754 floating-point math with SSE2',
          summary:
            'x86-64 mandates SSE2 on every processor, replacing the archaic x87 FPU stack with sixteen 128-bit xmm0–xmm15 registers for scalar single-precision (ss: movss, addss, mulss) and double-precision (sd: movsd, addsd, mulsd, sqrtsd) math. Conversions between integers and doubles use cvtsi2sd and cvttsd2si (truncating toward zero). Comparisons use ucomisd, which sets unsigned flags (CF, ZF) plus the Parity Flag (PF=1) when either operand is NaN—forgetting to check jp lets NaN slip silently through threshold comparisons.',
          topics: ['xmm0..xmm15 scalar float/double ABI', 'addsd, subsd, mulsd, divsd, sqrtsd', 'cvtsi2sd and cvttsd2si conversions', 'ucomisd flags and NaN parity (jp)', 'sign-bit negation via xorpd mask'],
          snippet: {
            lang: 'asm',
            code: '; double lerp(double a, double b, double t) -> a + (b - a) * t\nglobal lerp\nlerp:\n    subsd xmm1, xmm0   ; xmm1 = b - a\n    mulsd xmm1, xmm2   ; xmm1 = (b - a) * t\n    addsd xmm0, xmm1   ; xmm0 = a + (b - a) * t\n    ret',
            caption: 'System V passes double arguments in xmm0, xmm1, xmm2 and returns the result in xmm0.',
          },
          practice:
            'Implement a C-callable double clamp_nan_safe(double x, double lo, double hi) in NASM using ucomisd and jp so NaN inputs return NaN rather than being clamped to lo or hi.',
        },
      ],
      checkpoint:
        'Build a C-callable library of four NASM functions (memchr_asm, ascii_to_upper, dot_f64, and binary_search_i64) linked with gcc -O2, verified against scalar C reference implementations across empty, odd, boundary, and NaN test cases while asserting all callee-saved registers remain unchanged.',
    },
    {
      level: 'advanced',
      title: 'SIMD vectorization, ELF PIC linking, and lock-free atomics',
      goal: 'Accelerate data-parallel loops with SSE2/AVX2 SIMD, build position-independent shared objects, and implement correct x86-64 TSO atomic primitives.',
      lessons: [
        {
          id: 'sse2-and-avx2-packed-simd',
          title: 'Packed integer and float SIMD with SSE2 and AVX2',
          summary:
            'SIMD instructions operate on 16 bytes at a time in 128-bit XMM registers (SSE2–SSE4.2) or 32 bytes at a time in 256-bit YMM registers (AVX2), using non-destructive three-operand VEX encodings like vpaddd ymm0, ymm1, ymm2. Byte-level comparisons paired with vpmovmskb turn 32 lane matches into a 32-bit bitmask inspectable with tzcnt/bsf—the trick behind ultra-fast strlen, JSON lexers, and UTF-8 validators. Whenever an AVX2 function uses upper YMM bits before returning to unknown callers, execute vzeroupper to prevent costly AVX-to-SSE state-transition penalties.',
          topics: ['XMM (128-bit) and YMM (256-bit) lanes', 'packed integer ops (vpaddd, vpcmpeqb, vpmovmskb)', 'FMA (vfmadd231ps/pd)', 'horizontal reductions across lanes', 'vzeroupper transition hygiene'],
          snippet: {
            lang: 'asm',
            code: '; Count occurrences of byte sil in 32-byte chunk at [rdi]\nvmovd  xmm1, esi\nvpbroadcastb ymm1, xmm1        ; splat target byte across 32 lanes\nvpcmpeqb ymm0, ymm1, [rdi]     ; 0xFF where equal, 0x00 otherwise\nvpmovmskb eax, ymm0            ; 32-bit mask of matching positions\npopcnt eax, eax                ; count set bits in mask\nvzeroupper',
            caption: 'vpbroadcastb + vpcmpeqb + vpmovmskb + popcnt scans 32 bytes in four instructions.',
          },
          practice:
            'Write an AVX2 byte-counting routine using vpcmpeqb, vpmovmskb, and popcnt, comparing its throughput on a 16 MB buffer against a scalar C loop.',
        },
        {
          id: 'simd-alignment-tails-and-masking',
          title: 'SIMD alignment, page boundaries, and arbitrary-length tails',
          summary:
            'Aligned loads like movdqa/vmovdqa fault with SIGSEGV if an address is not 16- or 32-byte aligned, whereas unaligned loads (movdqu/vmovdqu) run at full speed on modern CPUs whenever the access does not cross a 64-byte cache-line boundary. Real buffers rarely have lengths divisible by 32, so you must handle the final 1–31 tail bytes safely via a scalar epilogue, masked loads (vmaskmovd), or an overlapping final vector load (when length >= 32). Never read blindly past the end of a caller buffer with a full 32-byte load: if the buffer ends right before an unmapped 4 KB page, over-reading causes intermittent crashes.',
          topics: ['vmovdqu vs vmovdqa alignment faults', 'scalar tail cleanup loops', 'overlapping final-chunk trick (n >= 32)', '4 KB page-boundary over-read crashes', 'peeling unaligned prologues'],
          snippet: {
            lang: 'asm',
            code: '; Process 16 bytes/iter with SSE2, then clean up 0..15 tail bytes\n.vec_loop:\n    cmp rdx, 16\n    jb  .scalar_tail\n    movdqu xmm0, [rdi]\n    paddb  xmm0, [rsi]\n    movdqu [rdi], xmm0\n    add rdi, 16\n    add rsi, 16\n    sub rdx, 16\n    jmp .vec_loop\n.scalar_tail:\n    test rdx, rdx\n    jz .done',
            caption: 'Checking rdx < 16 before each vector load ensures we never read past the end of the buffer.',
          },
          practice:
            'Allocate a buffer placed flush against an mprotect(PROT_NONE) guard page in C and test your SIMD kernel on lengths 0 through 65 to prove zero out-of-bounds reads.',
        },
        {
          id: 'pic-rip-relative-and-elf-linking',
          title: 'Position-independent code (PIC), RIP-relative data, and ELF relocations',
          summary:
            'Modern Linux systems build Position-Independent Executables (PIE) and shared libraries (.so) randomized by ASLR, so absolute 32-bit addresses in .text fail linking with R_X86_64_32S relocation errors. Enabling default rel in NASM makes local data references RIP-relative ([rel table]), while external functions in shared libraries are called via the Procedure Linkage Table (call foo wrt ..plt) and external globals are loaded via the Global Offset Table (wrt ..got). Inspecting objects with readelf -r and nm demystifies how the dynamic linker resolves symbols at load time.',
          topics: ['default rel and RIP-relative addressing', 'PIE and shared library (.so) builds', 'GOT (wrt ..got) and PLT (wrt ..plt)', 'readelf -r relocation inspection', 'symbol visibility and hidden helpers'],
          snippet: {
            lang: 'asm',
            code: 'default rel\nsection .rodata\nhex_digits: db "0123456789abcdef"\n\nsection .text\nextern puts\nglobal print_hex_table\nprint_hex_table:\n    lea rdi, [rel hex_digits]  ; R_X86_64_PC32 / no text relocation\n    jmp puts wrt ..plt         ; tail-call external libc function in PIC/SO',
            caption: 'RIP-relative data plus PLT calls allow assembling clean shared libraries with gcc -shared.',
          },
          practice:
            'Assemble a NASM module with local .rodata tables and an external printf call, link it into a shared library (libdemo.so), and inspect its relocations using readelf -r and objdump -d.',
        },
        {
          id: 'lock-prefixes-and-memory-ordering',
          title: 'x86-64 TSO memory model, lock prefixes, and atomics',
          summary:
            'x86-64 provides a relatively strong memory model called Total Store Order (TSO): loads are not reordered with loads, stores are not reordered with stores, and loads are not reordered with older stores—only older stores can be buffered past younger loads via the CPU store buffer. Atomic read-modify-write primitives use the lock prefix (lock xadd, lock cmpxchg) or xchg (implicitly locked), which also act as full memory barriers; plain mfence drains the store buffer without modifying memory. In spinloops, test with a plain load before attempting lock cmpxchg and include pause to prevent memory-order pipeline flushes and cache-line ping-ponging.',
          topics: ['x86-64 TSO and store buffers', 'lock xadd and lock cmpxchg (CAS)', 'mfence vs compiler barriers', 'test-and-test-and-set spinloops with pause', '64-byte cache-line false sharing'],
          snippet: {
            lang: 'asm',
            code: '; Atomic max update: while (*ptr < val) CAS(*ptr, old, val)\nglobal atomic_max_u64\natomic_max_u64:\n    mov rax, [rdi]             ; load expected value into rax\n.retry:\n    cmp rax, rsi\n    jae .done                  ; already >= rsi\n    lock cmpxchg [rdi], rsi    ; if [rdi]==rax, [rdi]=rsi & ZF=1; else rax=[rdi]\n    jnz .retry\n.done:\n    ret',
            caption: 'On CAS failure, lock cmpxchg reloads the fresh memory value into rax automatically.',
          },
          practice:
            'Implement atomic_fetch_add and atomic_max_u64 in NASM, stress-test them from 8 pthreads in C for 10 million updates, and compare against non-locked add to observe lost updates.',
        },
        {
          id: 'structs-bitfields-and-varargs',
          title: 'C struct layouts, large returns, and System V varargs',
          summary:
            'Accessing C structs from assembly requires respecting field alignment padding (matching C offsetof and sizeof), and knowing that structs up to 16 bytes split across rax:rdx (or xmm0:xmm1) while larger structs are returned via a hidden destination pointer passed in rdi. Calling variadic C functions such as printf requires setting al to the number of XMM vector registers passed (0 through 8) so the callee only spills the used XMM registers into its va_list save area. Forgetting xor eax, eax before calling printf with integer-only arguments is a famous source of sporadic crashes when al happens to contain a value greater than 8.',
          topics: ['struct padding and NASM struc/endstruc', '16-byte vs hidden-pointer struct return', 'al vector-register count for varargs', 'calling printf/snprintf safely from NASM', 'aligning structs for SIMD loads'],
          snippet: {
            lang: 'asm',
            code: 'default rel\nextern printf\nsection .rodata\nfmt: db "sum=%ld avg=%.2f", 10, 0\n\nsection .text\nglobal log_stats\nlog_stats:                     ; rdi = sum, xmm0 = avg\n    push rbp\n    mov rsi, rdi               ; 2nd arg: sum\n    lea rdi, [rel fmt]         ; 1st arg: format string\n    mov eax, 1                 ; 1 XMM register (xmm0) passed to varargs!\n    call printf wrt ..plt\n    pop rbp\n    ret',
            caption: 'System V varargs requires al to declare how many XMM registers carry floating-point arguments.',
          },
          practice:
            'Define a C struct with mixed uint8_t, uint32_t, and double fields, mirror its layout with NASM struc, write a NASM formatter that prints the fields via printf, and verify every offset against C offsetof.',
        },
        {
          id: 'inline-asm-and-compiler-explorer',
          title: 'Reading compiler output, intrinsics, and GCC inline assembly',
          summary:
            'Before hand-writing assembly, inspect what GCC or Clang already emits with gcc -O2 -S -masm=intel (or Compiler Explorer) to see whether auto-vectorization or C intrinsics (<immintrin.h>) already achieve optimal codegen. When you genuinely need a specific instruction inside C or Rust (like rdtscp, syscall, or custom carry chains), GCC extended inline assembly lets you declare exact input, output, early-clobber (&), and memory clobbers. Getting constraints wrong—such as omitting "memory" or marking an input-only register that gets overwritten—causes subtle optimizer miscompilations under -O2/-O3.',
          topics: ['gcc/clang -O2 -S -masm=intel', 'Compiler Explorer (godbolt.org) diffs', 'C SIMD intrinsics (<immintrin.h>)', 'GCC extended asm constraints (=r, +r, &r)', 'memory and cc clobbers'],
          snippet: {
            lang: 'c',
            code: '#include <stdint.h>\n// 128-bit unsigned add with carry using GCC extended inline asm\nstatic inline void add128(uint64_t *lo, uint64_t *hi, uint64_t alo, uint64_t ahi) {\n    __asm__("addq %2, %0\\n\\t"\n            "adcq %3, %1"\n            : "+r"(*lo), "+r"(*hi)\n            : "r"(alo), "r"(ahi)\n            : "cc");\n}',
            caption: 'Declaring "+r" read-write operands and the "cc" flag clobber keeps GCC -O3 sound.',
          },
          practice:
            'Take a C dot-product loop, compare gcc -O2, gcc -O3 -march=native, and an AVX2 intrinsic version in objdump -d -M intel, and note where the compiler succeeds or stalls on aliasing.',
        },
      ],
      checkpoint:
        'Build a position-independent shared library (libfastbuf.so) exporting an AVX2 whitespace/delimiter scanner and an atomic CAS ring-buffer helper, tested with a multithreaded C harness and guard-page boundary tests.',
    },
    {
      level: 'expert',
      title: 'Microarchitecture, CPUID dispatch, profiling, and system internals',
      goal: 'Analyze out-of-order execution bottlenecks, inspect binary encodings, dispatch kernels safely with CPUID/XGETBV, and understand x86-64 ABI and privilege mechanics.',
      lessons: [
        {
          id: 'out-of-order-latency-and-throughput',
          title: 'Out-of-order pipelines, latency chains, and port saturation',
          summary:
            'Modern x86-64 cores decode instructions into micro-ops (uops), rename registers across hundreds of physical entries, and issue uops out of order onto parallel execution ports. A single accumulator loop (vaddpd ymm0, ymm0, [rdi]) is bounded by floating-point add latency (3–4 cycles per step), whereas unrolling with four independent accumulators (ymm0..ymm3) breaks the loop-carried dependency chain and hits full port throughput (2 vector ops/cycle). Tools like llvm-mca and uops.info predict port pressure and critical-path latency before you even benchmark.',
          topics: ['latency vs reciprocal throughput', 'loop-carried dependency chains', 'multiple independent accumulators', 'register renaming and ROB', 'llvm-mca static pipeline analysis'],
          snippet: {
            lang: 'asm',
            code: '; Four independent accumulators hide 4-cycle vaddpd latency\n.unrolled:\n    vaddpd ymm0, ymm0, [rdi]\n    vaddpd ymm1, ymm1, [rdi + 32]\n    vaddpd ymm2, ymm2, [rdi + 64]\n    vaddpd ymm3, ymm3, [rdi + 96]\n    add rdi, 128\n    sub rcx, 16\n    jnz .unrolled',
            caption: 'Splitting one accumulator into four parallel chains multiplies throughput up to L1 bandwidth.',
          },
          practice:
            'Benchmark a 1-accumulator versus 4-accumulator AVX2 float sum over L1-resident arrays (16 KB) and pipe both assembly loops into llvm-mca to verify predicted vs measured cycles per element.',
        },
        {
          id: 'encoding-alignment-and-uop-cache',
          title: 'Instruction encoding, macro-fusion, and uop-cache alignment',
          summary:
            'x86-64 instructions vary from 1 to 15 bytes, assembled from optional legacy/REX/VEX/EVEX prefixes, opcode bytes, ModR/M, SIB, displacement, and immediate fields. Disassembling linked binaries with objdump -d -M intel reveals hidden costs such as unexpected REX prefixes on r8–r15, 32-bit vs 8-bit branch displacements, and hot loops crossing 32-byte uop-cache boundaries (the infamous Jump Conditional Code erratum). Ordering cmp/sub immediately before jcc allows Intel and AMD front ends to macro-fuse the pair into a single uop.',
          topics: ['REX, ModR/M, SIB, VEX/EVEX byte layout', 'objdump -d -M intel bytecode reading', 'align 16 / align 32 hot loop headers', 'cmp/test + jcc macro-fusion', 'DSB uop cache and JCC alignment'],
          snippet: {
            lang: 'asm',
            code: 'align 32, nop       ; align hot loop header to 32-byte uop-cache boundary\n.hot_loop:\n    add rax, [rdi + rcx*8]\n    inc rcx\n    cmp rcx, rdx    ; paired directly with jb for front-end macro-fusion\n    jb  .hot_loop',
            caption: 'Aligning hot loops and keeping cmp adjacent to jcc maximizes front-end decode bandwidth.',
          },
          practice:
            'Inspect objdump -d -M intel on a loop using rax..rdx versus r8..r11, observe the extra 0x41/0x49 REX prefix bytes, and compare code size and alignment padding.',
        },
        {
          id: 'cpuid-xgetbv-and-ifunc-dispatch',
          title: 'Safe runtime dispatch with CPUID, XGETBV, and GNU IFUNC',
          summary:
            'Distributing binaries that run everywhere yet exploit AVX2, BMI2, or AVX-512 requires runtime feature dispatch rather than hardcoding -march=native. Checking cpuid leaf 1 (OSXSAVE) and leaf 7 (AVX2) is not enough: you must also execute xgetbv (ecx=0) to confirm the OS kernel saves YMM/ZMM registers in XCR0[2:1], otherwise AVX2 code throws SIGILL inside minimal VMs or older kernels. On Linux ELF binaries, GNU IFUNC resolvers let the dynamic linker patch the PLT once at startup so callers pay zero indirect-branch overhead.',
          topics: ['cpuid leaf 1 and leaf 7 feature bits', 'OSXSAVE and xgetbv XCR0 verification', 'baseline SSE2 fallback path', 'function-pointer vs GNU IFUNC dispatch', 'preventing SIGILL across CPUs'],
          snippet: {
            lang: 'asm',
            code: '; Check OSXSAVE (leaf 1 ecx.27), XCR0 YMM support (xgetbv), and AVX2 (leaf 7 ebx.5)\nmov eax, 1\ncpuid\nbt ecx, 27          ; OSXSAVE enabled?\njnc .no_avx2\nxor ecx, ecx\nxgetbv              ; eax = XCR0 low 32 bits\nand eax, 0x06       ; bits 1 (XMM) and 2 (YMM) both set?\ncmp eax, 0x06\njne .no_avx2',
            caption: 'Always validate both CPUID and XGETBV XCR0 state before dispatching to AVX2/AVX-512.',
          },
          practice:
            'Write a CPUID+XGETBV detector in NASM that selects between an SSE2 baseline and an AVX2 kernel at runtime, verifying both paths produce bit-identical outputs.',
        },
        {
          id: 'profiling-with-perf-and-rdtsc',
          title: 'Hardware performance counters with perf and rdtscp',
          summary:
            'Wall-clock timers hide whether a kernel is bound by front-end decode, branch mispredictions, L1 cache misses, or DRAM bandwidth. Linux perf stat -e cycles,instructions,branches,branch-misses,L1-dcache-load-misses reveals true IPC and bottlenecks, while perf record + perf annotate attributes cycle counts down to individual assembly instructions. For nanosecond micro-timing, serialize the out-of-order pipeline around rdtsc/rdtscp using lfence or cpuid and pin threads with taskset so core migration and Turbo Boost do not skew numbers.',
          topics: ['perf stat IPC and cache/branch events', 'perf record and perf annotate per-instruction', 'serialized timing with lfence + rdtsc / rdtscp', 'pinning cores with taskset', 'roofline: compute-bound vs memory-bound'],
          snippet: {
            lang: 'asm',
            code: '; Read serialized timestamp counter into rax\nglobal read_tsc_end\nread_tsc_end:\n    rdtscp             ; waits for prior ops, returns edx:eax (clobbers ecx)\n    lfence             ; prevent subsequent ops from starting early\n    shl rdx, 32\n    or  rax, rdx\n    ret',
            caption: 'Pairing rdtscp with lfence prevents out-of-order execution from sliding instructions outside the window.',
          },
          practice:
            'Profile a strided versus contiguous matrix traversal using perf stat and perf annotate, documenting IPC, L1-dcache-load-misses, and cycles per element across L1, L2, L3, and RAM sizes.',
        },
        {
          id: 'windows-x64-abi-and-cross-platform',
          title: 'Microsoft x64 ABI differences and cross-platform NASM macros',
          summary:
            'Porting x86-64 assembly between Linux and Windows catches engineers off guard because the Microsoft x64 ABI differs sharply from System V: it passes only four register arguments (rcx, rdx, r8, r9 or xmm0–xmm3), requires the caller to reserve 32 bytes of shadow space on the stack before every call, and treats rdi, rsi, and xmm6–xmm15 as callee-saved. Windows also requires structured exception handling (SEH) unwind metadata (.pdata/.xdata) for non-leaf functions so stack walkers and debuggers work reliably. Clean NASM %ifidn __OUTPUT_FORMAT__, win64 macros isolate register mapping so one core loop builds for both OSes.',
          topics: ['Windows x64 args (rcx, rdx, r8, r9)', '32-byte shadow/home space requirement', 'callee-saved rsi, rdi, xmm6..xmm15', 'SEH unwind info vs DWARF CFI', 'NASM %ifidn cross-platform macros'],
          practice:
            'Refactor a four-argument SIMD kernel with NASM macros so it assembles cleanly for both -f elf64 (System V) and -f win64 (Microsoft x64) without duplicating the inner loop.',
        },
        {
          id: 'privilege-rings-interrupts-and-boot',
          title: 'Privilege rings, paging, MSRs, and interrupt stubs',
          summary:
            'Beneath user space, x86-64 boots in 16-bit real mode, loads a Global Descriptor Table (GDT), enables 4-level paging (CR3/CR4/EFER.LME) to enter 64-bit long mode, and separates kernel (Ring 0) from user code (Ring 3). Hardware exceptions and IRQs vector through the Interrupt Descriptor Table (IDT), pushing ss, rsp, rflags, cs, and rip automatically onto the kernel stack until the handler finishes with iretq. User-space syscall jumps directly to the kernel entry address stored in the IA32_LSTAR MSR and returns via sysretq—understanding these transitions lets you read Linux entry_64.S and kernel panic dumps fluently.',
          topics: ['real -> protected -> 64-bit long mode', 'Ring 0 vs Ring 3 and GDT/IDT', 'CR3 page tables and TLB', 'IA32_LSTAR MSR and syscall/sysretq', 'interrupt stack frame and iretq'],
          practice:
            'Disassemble a minimal multiboot or QEMU kernel interrupt stub (or read Linux arch/x86/entry/entry_64.S) and trace every register saved onto pt_regs before and after iretq.',
        },
      ],
      checkpoint:
        'Ship a C-callable SIMD library with an SSE2 baseline, an AVX2 kernel selected at runtime via CPUID+XGETBV, llvm-mca and perf annotate analyses proving speedup over -O3 C, and guard-page plus randomized fuzz tests.',
    },
  ],
  projects: [
    {
      id: 'flag-and-overflow-explorer',
      title: 'RFLAGS signed/unsigned overflow inspector',
      level: 'foundation',
      pitch:
        'Write a freestanding Linux x86-64 CLI that runs test arithmetic operations, reads RFLAGS via pushfq/pop, and prints the exact state of CF, OF, ZF, and SF to stdout. Build intuition for how identical hardware bit patterns carry distinct signed and unsigned meanings.',
      skills: ['RFLAGS (CF, OF, ZF, SF)', 'bitwise masks and shifts', 'Linux syscalls'],
      milestones: [
        'Capture RFLAGS after add, sub, and imul instructions using pushfq and pop',
        'Decode individual flag bits into ASCII labels without linking libc',
        'Verify all four (CF, OF) combinations on 8-bit and 64-bit edge cases',
      ],
    },
    {
      id: 'hex-dump-syscall-cli',
      title: 'Zero-libc Linux xxd hex-dump utility',
      level: 'foundation',
      pitch:
        'Create a tiny standalone x86-64 executable that reads arbitrary binary input from stdin using sys_read and emits canonical 16-byte offset, hex, and printable-ASCII columns via sys_write. Measure the final stripped ELF binary size in kilobytes.',
      skills: ['sys_read and sys_write', 'nibble shifts and lookup tables', '.bss buffering'],
      milestones: [
        'Read input in 4 KB chunks into a .bss buffer and handle partial final lines',
        'Format 64-bit byte offsets and hex pairs via a .rodata table without division',
        'Verify bit-for-bit output against xxd on empty, binary, and multi-megabyte inputs',
      ],
    },
    {
      id: 'custom-memcmp-strlen-lib',
      title: 'C-callable string and memory primitives library',
      level: 'core',
      pitch:
        'Implement System V ABI-compliant versions of strlen, memchr, memcmp, and memcpy in NASM and link them into a C test harness compiled with AddressSanitizer. Exercise empty buffers, overlapping sizes, and unaligned pointers.',
      skills: ['System V AMD64 ABI', 'pointer loops and guards', 'C/NASM linking'],
      milestones: [
        'Implement scalar strlen, memchr, and memcmp with explicit zero-length guards',
        'Write a C fuzz harness checking 10,000 randomized buffers against glibc',
        'Verify callee-saved registers (rbx, rbp, r12–r15) remain untouched across calls',
      ],
    },
    {
      id: 'bigint-adc-adder',
      title: 'Multi-precision 512-bit integer arithmetic kernel',
      level: 'core',
      pitch:
        'Build an arbitrary-precision unsigned addition, subtraction, and schoolbook multiplication module in x86-64 using add/adc carry chains and 64x64->128-bit mul. Compare how cleanly assembly expresses hardware carry propagation versus pure C.',
      skills: ['adc/sbb carry chains', '128-bit mul (rdx:rax)', 'loop unrolling'],
      milestones: [
        'Implement variable-limb add_n and sub_n preserving CF across loop iterations',
        'Add mul_add_limb using rdx:rax widening multiplication and carry accumulation',
        'Cross-check 1,000 random 512-bit operands against Python arbitrary-precision integers',
      ],
    },
    {
      id: 'c-callable-quicksort',
      title: 'In-place assembly quicksort with C comparator callback',
      level: 'core',
      pitch:
        'Write a non-leaf recursive quicksort in NASM that partitions an array of 64-bit elements by invoking a caller-supplied C comparator function pointer. Master stack frame discipline, 16-byte alignment, and callee-saved register preservation across recursive calls.',
      skills: ['non-leaf stack frames', '16-byte rsp alignment', 'indirect function calls'],
      milestones: [
        'Maintain 16-byte stack alignment and preserve callee-saved registers across comparator calls',
        'Eliminate worst-case stack growth by recursing on the smaller partition and tail-looping',
        'Validate sortedness and stability invariants on already-sorted, reversed, and duplicate arrays',
      ],
    },
    {
      id: 'avx2-utf8-validator',
      title: 'SIMD ASCII and UTF-8 byte-stream validator',
      level: 'advanced',
      pitch:
        'Accelerate UTF-8 validation by fast-pathing pure ASCII chunks 32 bytes at a time with AVX2 vpmovmskb and falling back cleanly on multibyte sequences. Guard against page-boundary over-reads on arbitrarily aligned inputs.',
      skills: ['AVX2 vpmovmskb', 'tail and guard-page safety', 'vzeroupper hygiene'],
      milestones: [
        'Scan 32-byte chunks for high-bit-clear ASCII using vpmovmskb with scalar tail cleanup',
        'Handle multi-byte UTF-8 continuations, overlong encodings, and surrogates accurately',
        'Pass an mprotect guard-page test suite and benchmark throughput in GB/s',
      ],
    },
    {
      id: 'simd-rgba-alpha-blender',
      title: 'SSE2/AVX2 premultiplied RGBA image alpha blender',
      level: 'advanced',
      pitch:
        'Implement a packed 8-bit RGBA image compositing kernel that unpacks channels to 16-bit lanes, blends foreground over background with exact rounding, and repacks with saturating packuswb. Compare frame times against scalar C.',
      skills: ['SSE2/AVX2 unpack and pack', 'fixed-point vector math', 'PIC shared libraries'],
      milestones: [
        'Build a bit-exact scalar C oracle specifying exact 8-bit rounding rules',
        'Implement 16-byte SSE2 and 32-byte AVX2 compositing loops with odd-width tails',
        'Package as a PIC .so library and benchmark across 720p and 4K frame buffers',
      ],
      stretch: 'Add grayscale luminance conversion and separable 3x3 box blur kernels.',
    },
    {
      id: 'lockfree-ring-buffer-cas',
      title: 'Lock-free SPSC/MPMC ring buffer using x86-64 atomics',
      level: 'advanced',
      pitch:
        'Implement atomic queue head/tail operations in NASM using lock cmpxchg, lock xadd, and pause, aligning producer and consumer indices onto separate 64-byte cache lines to eliminate false sharing. Stress-test under heavy multithreaded contention from C.',
      skills: ['lock cmpxchg and lock xadd', 'x86-64 TSO ordering', 'cache-line padding'],
      milestones: [
        'Pad head and tail indices to 64-byte boundaries and verify offsets in C',
        'Implement atomic enqueue/dequeue CAS loops with pause backoff',
        'Verify zero lost or duplicated items across 8 producer/consumer threads',
      ],
    },
    {
      id: 'cpuid-dispatched-sha256-crc32',
      title: 'CPUID-dispatched CRC32C / SHA-256 hardware-accelerated library',
      level: 'expert',
      pitch:
        'Ship a production-style checksum or hashing library with a portable SSE2/scalar baseline and hardware-accelerated paths (SSE4.2 crc32q or SHA-NI / AVX2) chosen at runtime via CPUID and XGETBV. Produce a perf annotate and llvm-mca engineering report.',
      skills: ['CPUID and XGETBV dispatch', 'hardware crc32q / AVX2', 'perf stat and llvm-mca'],
      milestones: [
        'Verify baseline and accelerated kernels against official RFC/NIST test vectors',
        'Implement safe CPUID + XGETBV runtime dispatch with zero SIGILL risk on older CPUs',
        'Publish throughput in GB/s and cycles/byte from perf stat across buffer sizes',
      ],
    },
    {
      id: 'x86-64-jit-expr-compiler',
      title: 'Minimal x86-64 machine-code JIT compiler for arithmetic expressions',
      level: 'expert',
      pitch:
        'Emit raw x86-64 machine bytes (REX, ModR/M, immediate operands, ret) directly into an mmap RW->RX memory buffer from a C or Rust driver to compile arithmetic expressions into native callable functions. Master x86-64 binary encoding firsthand.',
      skills: ['x86-64 binary encoding', 'mmap W^X (mprotect)', 'System V calling convention'],
      milestones: [
        'Encode mov, add, sub, imul, and ret instructions into a byte buffer manually',
        'Flip page permissions from PROT_READ|PROT_WRITE to PROT_READ|PROT_EXEC cleanly',
        'Disassemble emitted JIT buffers with objdump/capstone and verify against an interpreter',
      ],
    },
  ],
  books: [
    {
      title: "Computer Systems: A Programmer's Perspective (3rd Edition)",
      author: "Randal E. Bryant and David R. O'Hallaron",
      kind: 'book',
      note: 'Gold-standard systems textbook connecting x86-64 machine code, ABI frames, caches, and linking to C.',
    },
    {
      title: 'x86-64 Assembly Language Programming with Ubuntu',
      author: 'Ed Jorgensen',
      kind: 'book',
      free: true,
      note: 'Clear, hands-on NASM tutorial on Linux covering registers, System V ABI, SSE/AVX, and GDB.',
    },
    {
      title: 'Modern X86 Assembly Language Programming (3rd Edition)',
      author: 'Daniel Kusswurm',
      kind: 'book',
      note: 'Deep practical reference on x86-64 scalar code, AVX2, AVX-512, and microarchitectural optimization.',
    },
    {
      title: 'Optimizing Subroutines in Assembly Language',
      author: 'Agner Fog',
      kind: 'book',
      free: true,
      note: 'Legendary optimization manuals covering instruction latencies, port pressure, and microarchitecture details.',
    },
  ],
  resources: [
    {
      title: 'Intel 64 and IA-32 Architectures Software Developer Manuals',
      url: 'https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html',
      kind: 'docs',
      free: true,
      note: 'Authoritative ISA specification for every x86-64 instruction, flag effect, and encoding.',
    },
    {
      title: 'NASM Official Documentation',
      url: 'https://www.nasm.us/doc/',
      kind: 'docs',
      free: true,
      note: 'Complete syntax, directive, macro, and ELF64/Win64 output-format reference.',
    },
    {
      title: 'Compiler Explorer (Godbolt)',
      url: 'https://godbolt.org/',
      kind: 'tool',
      free: true,
      note: 'Inspect live GCC, Clang, and Rust x86-64 disassembly side-by-side with source code.',
    },
    {
      title: 'uops.info Instruction Tables',
      url: 'https://uops.info/',
      kind: 'docs',
      free: true,
      note: 'Measured instruction latency, reciprocal throughput, and execution port usage across Intel and AMD CPUs.',
    },
    {
      title: 'Felix Cloutier x86 and amd64 Instruction Reference',
      url: 'https://www.felixcloutier.com/x86/',
      kind: 'docs',
      free: true,
      note: 'Fast, searchable web mirror of the Intel SDM instruction set reference pages.',
    },
  ],
}
