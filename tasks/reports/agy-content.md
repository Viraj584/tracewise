# Report: `agy-content`

## What was built

Individually authored all 9 missing deep content files to the full `tasks/codex-deepen.md` standard (zero generator or template scripts used):

### Tracks (`src/content/tracks/`)
1. `src/content/tracks/hardware.ts` (`export const hardwareTrack: Track`, `visual: 'breadboard-blink'`):
   - 4 stages × 6–7 lessons (26 lessons total) covering electricity & Ohm’s law, passive components, diodes/MOSFETs/op-amps, reading datasheets, breadboarding & soldering, multimeter & oscilloscope diagnostics, digital logic levels & debouncing, MCU selection (Arduino/ESP32/STM32/RP2040), GPIO/interrupts/timers, PWM/ADC/DAC, UART, I2C/SPI, CAN bus, sensors & motor drivers, power regulators & LiPo safety, FreeRTOS tasks/queues/mutexes/DMA, KiCad schematic capture & 4-layer PCB layout, safe board bring-up & ESD, open-source FPGA basics (iCE40/Yosys/nextpnr), Wi-Fi/MQTT/OTA, BLE GATT & deep sleep, LoRa sub-GHz RF, TinyML int8 quantization, and hackathon hardware systems engineering.
   - 16 hackathon-ready projects across all 4 levels (`foundation`, `core`, `advanced`, `expert`), each with concrete real-world `parts` BOMs (≥ 3 items), milestones, skills, and stretch goals, plus a 14-row bench cheatsheet, 5 real books, and 6 resources.
2. `src/content/tracks/dsa.ts` (`export const dsaTrack: Track`, `visual: 'sorting'`):
   - 4 stages × 6 lessons (24 lessons total) with C++20 and Python snippets covering Big-O & constraint reading, prefix sums & difference arrays, hashing & Codeforces anti-hash (`splitmix64`), two pointers & sliding windows, binary search on answer, monotonic stacks & deques, heaps, binary trees/BSTs/binary-lifting LCA, tries & binary XOR tries, BFS/0-1 BFS/DFS, Dijkstra/Bellman-Ford/Floyd-Warshall, DSU/MST/toposort/SCC, 1D/2D DP & LIS, knapsack/bitset/meet-in-the-middle, interval & tree rerooting DP, bitmask & digit DP, greedy exchange arguments & regret greedy, backtracking & pruning, Fenwick & lazy segment trees, Sparse Tables/Euler tours/Mo’s algorithm, KMP/Z-function/double rolling hash, Suffix Arrays/Kasai LCP/Aho-Corasick, number theory & modular combinatorics, and contest strategy + bash/ASan stress testing.
   - 12 projects across all 4 levels, complexity cheatsheet, 5 real books, and 6 resources.

### Languages (`src/content/languages/`)
All 7 files export `export const language: Language`, each with 4 stages × 6 lessons (24 lessons), ≥ 16 runnable snippets (≥ 66%), ≥ 10 projects across all 4 levels, real books, and verified official docs/tools:
3. `src/content/languages/mojo.ts` (`visual: 'compile-pipeline'`): Pythonic compiled MLIR basics, value semantics, ownership conventions (`read`/`mut`/`var`/`^`), `UnsafePointer`/`Span`, `SIMD[DType, width]`, compile-time parameters, `vectorize`/`parallelize`, cache tiling/SGEMM, C FFI, quantization, MLIR/GPU kernels, and sober guidance pointing to official Modular docs (`https://docs.modular.com/mojo/`).
4. `src/content/languages/solidity.ts` (`visual: 'blockchain-chain'`): EVM/gas model, 0.8+ checked math & custom errors, storage/memory/calldata, Foundry unit/fuzz/fork/invariant testing, weird ERC-20s & SafeERC20, ERC-721 callback reentrancy, ABI hash collisions & `delegatecall`, access control/timelocks, single/cross-function/read-only reentrancy & CEI, ERC-4626 rounding & inflation defense, flash loans & Chainlink oracle hardening, EIP-712 signatures, UUPS/EIP-1967/ERC-7201 proxies, storage packing & EIP-1153 transient storage, Yul assembly, CREATE2/EIP-1167, ERC-4337, Halmos/SMTChecker, and 10 security-first Foundry-tested projects.
5. `src/content/languages/verilog.ts` (`visual: 'logic-gates'`): 4-state RTL, blocking vs non-blocking & event queue, latch-free combinational blocks, FSMs, BRAM inference, UART/SPI/I2C/VGA, CDC & Cummings Gray-coded async FIFO, skid buffers, fixed-point DSP, Verilator C++/SDL2 cosimulation, STA, Yosys, Wishbone/AXI4-Lite, SymbiYosys formal verification, and 10 FPGA-runnable projects including UART, VGA Pong/tilemap, and a 5-stage RV32I RISC-V SoC running C.
6. `src/content/languages/vhdl.ts` (`visual: 'logic-gates'`): Strong typing, 9-value `std_logic`, `ieee.numeric_std`, signals vs variables, records & packages, GHDL/VUnit/OSVVM, VHDL-2008 (`process(all)`, `case?`, `ieee.fixed_pkg`), CDC + `ASYNC_REG`, GHDL + Yosys open synthesis, PSL formal proofs, aerospace/DO-254 SECDED ECC & safe FSMs, and 10 FPGA-runnable projects including UART, VGA terminal, and a record-based Wishbone RV32I RISC-V SoC.
7. `src/content/languages/systemverilog.ts` (`visual: 'logic-gates'`, shiki lang `'system-verilog'`): IEEE 1800 `logic`/`always_comb`/`always_ff`, typed enums/packed structs/packages, `interface`/`modport`, `parameter type T`, FWFT FIFOs/skid buffers, UART/SPI/VGA, CDC, SVA concurrent assertions, OOP class testbenches, constrained randomization, functional covergroups, DPI-C lockstep verification, UVM architecture, L1 caches, branch prediction, SymbiYosys formal, and 10 FPGA + verification projects including an RV32IM RISC-V SoC with BHT/BTB and L1 cache.
8. `src/content/languages/webassembly.ts` (`visual: 'vm-bytecode'`, shiki lang `'wasm'`): Stack machine & WAT S-expressions, structured `block`/`loop`/`br`, 64KiB linear memory, JS streaming API, `call_indirect` tables, binary `.wasm` & LEB128 encoding, Rust `wasm-bindgen` / bare Clang / Emscripten / Zig, Web Workers & `SharedArrayBuffer`, `v128` SIMD, WASI capability sandboxing, Component Model & WIT, embedding Wasmtime/Wazero with fuel & memory caps, WasmGC, Multi-Memory/Memory64, intra-memory security model, and writing a `.wasm` validator, interpreter, and compiler backend.
9. `src/content/languages/brainfuck.ts` (`visual: 'vm-bytecode'`): 8-command Turing tape model, clear/move/copy/if-else/ASCII idioms, multiplication/division/comparisons/dynamic arrays, O(N) jump-table interpreters, macro assemblers, optimizing IR passes (RLE, `SET_ZERO`, `MUL_ADD` loop folding, `SCAN`/`memchr`, offset coalescing), C/Wasm/LLVM transpilation, Böhm’s `P″` & Turing-completeness, W^X `mmap`/`mprotect` native x86-64/ARM64 JIT with `PROT_NONE` guard pages, and BF-in-BF self-hosting.

## Validation & quality gates

- `npx tsx scripts/validate-content.ts --only tracks --ids hardware,dsa` — **PASSED** (`✓ content passes`)
- `npx tsx scripts/validate-content.ts --only languages --ids mojo,solidity,verilog,vhdl,systemverilog,webassembly,brainfuck` — **PASSED** (`✓ content passes`)
- `npx oxlint` across all 9 created files — **PASSED** (0 errors, 0 warnings)
- `npx tsc --noEmit -p tsconfig.app.json` — **0 errors in all 9 files**

## Anything skipped

- Nothing skipped within the `agy-content` scope.

## Known issues

- `npx tsc --noEmit -p tsconfig.app.json` reports 1 pre-existing error outside this task’s scope in `src/features/coa/lab/visuals/SignedVisual.tsx:103` (`Type 'string | null' must have a '[Symbol.iterator]()' method`). Left untouched per `AGENTS.md` path ownership rules.
- `shiki` has bundled grammars for `mojo`, `solidity`, `verilog`, `vhdl`, `system-verilog`, and `wasm` (all used directly); `brainfuck` is not a bundled Shiki grammar and gracefully falls back to plain monospace rendering in `CodeBlock` while C/Python snippets inside `brainfuck.ts` highlight natively.
- Mojo is pre-1.0 and rapidly evolving; keyword spellings (`read`/`mut`/`var`, `alias`/`comptime`) note their evolution and direct readers to the official Modular documentation.
