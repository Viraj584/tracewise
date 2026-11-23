import type { Language } from '../schema'

export const language: Language = {
  id: 'systemverilog',
  name: 'SystemVerilog',
  family: 'hardware',
  year: 2002,
  creators: 'Accellera and IEEE 1800 Working Group',
  paradigms: ['hardware description', 'hardware verification', 'concurrent', 'object-oriented'],
  typing: 'static, strong-optional (4-state & 2-state)',
  usedFor: ['ASIC & SoC RTL design', 'FPGA engineering', 'formal verification (SVA)', 'constrained-random UVM verification'],
  tagline: 'The modern IEEE 1800 industry standard that upgrades Verilog RTL with strict synthesis-intent blocks, rich structs/interfaces, and full verification power.',
  hello: {
    lang: 'system-verilog',
    code: `module hello;
  initial begin
    $display("Hello from SystemVerilog!");
    $finish;
  end
endmodule`,
    caption: 'Minimal SystemVerilog simulation module',
  },
  visual: 'logic-gates',
  stages: [
    {
      level: 'foundation',
      title: 'Modern synthesizable SystemVerilog RTL',
      goal: 'Replace error-prone Verilog-2001 idioms with logic, always_comb, always_ff, enums, packed structs, and clean packages.',
      checkpoint:
        'Build a parameterized ALU, priority arbiter, and state-machine counter using IEEE 1800 synthesizable constructs (logic, always_comb, always_ff, typedef enum, struct packed) passing Verilator -Wall with zero warnings.',
      lessons: [
        {
          id: 'logic-and-always-intent',
          title: 'logic, always_comb, always_ff, and always_latch',
          summary:
            'SystemVerilog eliminates Verilog’s most notorious footguns by replacing confusing wire/reg distinctions with a single 4-state `logic` type (for any single-driver signal) and splitting generic `always` into intent-checked blocks: `always_comb`, `always_ff`, and `always_latch`. Synthesis and lint tools immediately flag an error if an `always_comb` accidentally infers a latch or if an `always_ff` omits a flip-flop edge or drives a signal from two places. You still need `wire` only for multi-driver bidirectional buses like open-drain I2C.',
          topics: [
            'Replacing wire/reg with single-driver 4-state logic (and 2-state int/bit in testbenches)',
            'always_comb automatic sensitivity (including called functions) and latch rejection',
            'always_ff @(posedge clk) strict flip-flop enforcement and non-blocking <=',
            'Explicit always_latch only when a latch is genuinely intended',
            'Implicit port connections (.port) vs explicit named connections',
          ],
          snippet: {
            lang: 'system-verilog',
            code: `module reg_adder #(parameter int W = 8) (
  input  logic         clk, rst_n,
  input  logic [W-1:0] a, b,
  output logic [W-1:0] sum
);
  logic [W-1:0] next_sum;
  always_comb next_sum = a + b;
  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) sum <= '0;
    else        sum <= next_sum;
  end
endmodule`,
            caption: 'Intent-checked always_comb and always_ff with unsized fill literal \'0',
          },
          practice:
            'Rewrite a legacy Verilog-2001 ALU + counter using `logic`, `always_comb`, `always_ff`, and `\'0` fill literals; then intentionally leave out an `else` branch in `always_comb` and observe Verilator catching the latch.',
        },
        {
          id: 'enums-structs-and-packages',
          title: 'Typedef enums, packed structs, and packages',
          summary:
            'Hardcoded bit slices like `pkt[31:24]` and magic `2\'b10` state constants breed subtle off-by-one bugs across large RTL teams. SystemVerilog lets you define strongly typed `typedef enum logic [1:0]` state machines, `typedef struct packed` bit-exact packet and pipeline bundles, and share them across modules via `package ... endpackage`. Because packed structs map deterministically to contiguous bit vectors, they synthesize with zero overhead while showing named fields directly in waveform viewers.',
          topics: [
            'Strongly typed typedef enum with explicit base width (e.g., logic [2:0])',
            'Packed structs (bit-exact hardware buses) vs unpacked structs',
            'Packed unions for multi-format instruction or header views',
            'Organizing shared types and constants inside packages (import pkg::*)',
            'Using unique case and priority case carefully (and avoiding x-optimism traps)',
          ],
          snippet: {
            lang: 'system-verilog',
            code: `package cpu_pkg;
  typedef enum logic [1:0] { ALU_ADD, ALU_SUB, ALU_AND, ALU_XOR } alu_op_e;
  typedef struct packed {
    alu_op_e     op;
    logic [31:0] lhs;
    logic [31:0] rhs;
  } alu_req_t;
endpackage`,
            caption: 'Synthesizable package holding typed enum opcodes and a packed request struct',
          },
          practice:
            'Define an `rv32_pkg` package with an `opcode_e` enum and a packed `id_ex_t` pipeline struct, import it into a decoder module, and verify field widths with `$bits(id_ex_t)`.',
        },
        {
          id: 'arrays-sizing-and-casting',
          title: 'Packed vs unpacked arrays, literals, and explicit casts',
          summary:
            'SystemVerilog distinguishes packed dimensions (left of the name, representing contiguous sub-fields of a single vector like `logic [3:0][7:0] word`) from unpacked dimensions (right of the name, representing memory arrays like `logic [7:0] mem [0:1023]`). Unsized fill literals (`\'0`, `\'1`, `\'x`) automatically match any target width, while explicit width casts (`W\'(expr)`) silence truncation warnings deliberately instead of hiding them. Mixing packed and unpacked slices without understanding layout is a common early mistake.',
          topics: [
            'Packed multi-dimensional vectors (byte-lane addressing word[i])',
            'Unpacked memory arrays for BRAM and register files',
            'Width-agnostic fill literals (\'0, \'1) and struct assignment patterns (\'{default:\'0})',
            'Explicit static casting: int\'(...), W\'(...), and enum_t\'(...)',
            'Streaming operators ({<<{data}}) for bit/byte endianness reversal',
          ],
          snippet: {
            lang: 'system-verilog',
            code: `// 4 byte lanes accessible either as a 32-bit word or per-byte lane[i]
logic [3:0][7:0] word;
always_ff @(posedge clk) begin
  for (int i = 0; i < 4; i++) begin
    if (byte_we[i]) word[i] <= wdata[i];
  end
end`,
            caption: 'Packed 2D vector enabling clean byte-enable register writes',
          },
          practice:
            'Build a byte-addressable 32-bit register with 4-bit write strobes using `logic [3:0][7:0]` and use the streaming operator `{<<8{word}}` to implement a combinational endianness swapper.',
        },
        {
          id: 'interfaces-and-modports',
          title: 'Interfaces and modports for clean bus wiring',
          summary:
            'Wiring a 12-signal AXI4-Lite or Wishbone bus between ten modules in plain Verilog means copying hundreds of tedious port lines where a single typo swaps read and write data. SystemVerilog `interface` blocks bundle all bus signals into one reusable object, while `modport` declarations enforce directional views (`master` vs `slave` vs `monitor`) at compile time. Parameterized interfaces let you reuse one verified `axis_if #(.DATA_W(32))` definition across an entire SoC.',
          topics: [
            'Declaring parameterized interface blocks encapsulating bus wires',
            'modport master/slave directional enforcement for synthesis',
            'Connecting interfaces through module headers and top-level nets',
            'Embedding protocol assertions directly inside interfaces',
            'Tool compatibility notes (Verilator, Vivado, Yosys/slang/Synlig)',
          ],
          snippet: {
            lang: 'system-verilog',
            code: `interface axis_if #(parameter int W = 8) (input logic clk, input logic rst_n);
  logic [W-1:0] tdata;
  logic         tvalid, tready, tlast;
  modport master (output tdata, tvalid, tlast, input tready);
  modport slave  (input  tdata, tvalid, tlast, output tready);
endinterface`,
            caption: 'Parameterized AXI-Stream interface with directional master/slave modports',
          },
          practice:
            'Create a parameterized `axis_if` interface, wire a producer module (`axis_if.master`) to a consumer module (`axis_if.slave`), and verify that reversing a port direction triggers a compile error.',
        },
        {
          id: 'parameterized-modules-and-generate',
          title: 'Typed parameters, localparams, and generate constructs',
          summary:
            'SystemVerilog upgrades parameters with explicit types (`parameter int DEPTH = 16`, `parameter type T = logic [7:0]`), allowing truly generic hardware containers like a type-parameterized FIFO that stores any packed struct without rewriting a single bit width. Inside `generate` blocks, `for (genvar i = 0; i < N; i++)` and `if (...)` stamp out structured pipelines, arbiters, and crossbar fabrics cleanly at elaboration time.',
          topics: [
            'Typed value parameters (parameter int) and type parameters (parameter type T)',
            'Computing log2 widths safely with $clog2() and $bits(T)',
            'Generate-for, generate-if, and generate-case with named scope labels',
            'Elaboration-time validation via $error / static checks for illegal parameters',
            'Avoiding default parameter width mismatches',
          ],
          snippet: {
            lang: 'system-verilog',
            code: `module skid_buf #(parameter type T = logic [7:0]) (
  input  logic clk, rst_n,
  input  logic s_valid, output logic s_ready, input  T s_data,
  output logic m_valid, input  logic m_ready, output T m_data
);
  // Generic over ANY packed struct or vector type T!`,
            caption: 'Type-parameterized hardware module accepting any packed struct T',
          },
          practice:
            'Build a type-parameterized synchronous FIFO `sync_fifo #(parameter type T, parameter int DEPTH)` and instantiate it once for `logic [7:0]` bytes and once for a packed `alu_req_t` struct.',
        },
        {
          id: 'modern-simulation-and-lint',
          title: 'Simulation, linting, and immediate assertions',
          summary:
            'Modern SystemVerilog teams catch bugs in seconds using strict static linting (`verilator --lint-only -Wall`, `slang`) alongside self-checking testbenches driven by immediate `assert` statements. Always separate 4-state RTL (`logic`) from 2-state testbench bookkeeping (`int`, `byte`) and beware `unique case` or `if (cond)` x-optimism where an unknown `1\'bx` silently takes the `else` branch in simulation.',
          topics: [
            'Fast linting and simulation with Verilator, Icarus (-g2012), and slang',
            'Immediate assertions (assert (expr) else $fatal(1, "..."))',
            'X-optimism vs X-pessimism in simulation and checking $isunknown()',
            'Using tasks and functions inside testbenches for clean bus BFMs',
            'Waveform dumping (.fst / .vcd) and viewing structs/enums in GTKWave or Surfer',
          ],
          practice:
            'Write a SystemVerilog testbench for your type-parameterized FIFO using immediate assertions, `$isunknown()` checks on valid outputs, and FST trace inspection in GTKWave or Surfer.',
        },
      ],
    },
    {
      level: 'core',
      title: 'Synthesizable FPGA subsystems and protocol engines',
      goal: 'Design production-quality FSMs, BRAMs, UART, SPI, VGA/HDMI, and AXI-Stream pipelines in SystemVerilog for real FPGAs.',
      checkpoint:
        'Deploy a SystemVerilog FPGA top-level combining UART TX/RX, a type-parameterized FIFO, an AXI-Stream pixel/text pipeline, and a 640×480 VGA controller verified in Verilator SDL2 and synthesized to an FPGA.',
      lessons: [
        {
          id: 'fsm-and-datapath-design',
          title: 'Clean SystemVerilog FSMs and control/datapath separation',
          summary:
            'Combining `typedef enum` with `always_ff` and `always_comb` produces crystal-clear state machines whose intent is enforced by the compiler. Assign `next_state = state;` and default control outputs at the top of `always_comb` so every branch only specifies what changes, preventing latches automatically. Keep counters and shift registers in dedicated datapath registers driven by clean control pulses from the FSM rather than tangling arithmetic inside state transitions.',
          topics: [
            'Typed enum state machines with always_ff + always_comb',
            'Default-top assignments guaranteeing zero latches',
            'One-hot vs binary encoding and `unique case (state)` trade-offs',
            'Separating control FSMs from datapath counters/shifters',
            'Handling reset recovery and illegal-state safety',
          ],
          snippet: {
            lang: 'system-verilog',
            code: `typedef enum logic [1:0] { IDLE, BUSY, DONE } state_e;
state_e state, next_state;

always_ff @(posedge clk or negedge rst_n)
  state <= !rst_n ? IDLE : next_state;

always_comb begin
  next_state = state;
  case (state)
    IDLE: if (start) next_state = BUSY;
    BUSY: if (last)  next_state = DONE;
    DONE:            next_state = IDLE;
    default:         next_state = IDLE;
  endcase
end`,
            caption: 'Latch-proof SystemVerilog FSM with enum states and default assignment',
          },
          practice:
            'Implement a round-robin 4-port arbiter FSM in SystemVerilog and verify fairness and mutual exclusion across simultaneous request bursts.',
        },
        {
          id: 'bram-fifos-and-skid-buffers',
          title: 'Inferred BRAM, synchronous FIFOs, and elastic skid buffers',
          summary:
            'FPGAs rely on inferred Block RAM for buffers, framebuffers, and caches—and SystemVerilog makes them reusable across any packed payload type `T`. Pair a simple dual-port BRAM (`logic [$bits(T)-1:0] mem [0:DEPTH-1]`) with read/write pointers for high-density buffering, and use a 2-slot registered skid buffer whenever you need to break long `tready` backpressure paths without introducing bubble cycles.',
          topics: [
            'Synchronous BRAM inference with `always_ff @(posedge clk)` (no array reset)',
            'First-Word Fall-Through (FWFT) vs standard 1-cycle-latency FIFOs',
            '2-slot elastic skid buffer registering both forward data and backward ready',
            'Credit-based flow control for multi-cycle pipeline links',
            'Verifying BRAM inference in Vivado or Yosys/Synlig reports',
          ],
          snippet: {
            lang: 'system-verilog',
            code: `module bram_sdp #(parameter type T = logic [7:0], parameter int DEPTH = 256) (
  input  logic clk, we,
  input  logic [$clog2(DEPTH)-1:0] waddr, raddr,
  input  T wdata, output T rdata
);
  T mem [0:DEPTH-1];
  always_ff @(posedge clk) begin
    if (we) mem[waddr] <= wdata;
    rdata <= mem[raddr];
  end
endmodule`,
            caption: 'Type-parameterized synchronous Block RAM supporting any packed struct T',
          },
          practice:
            'Build a First-Word Fall-Through (FWFT) synchronous FIFO parameterized by `type T` and `DEPTH`, and verify zero-bubble back-to-back streaming when transitioning from empty to full and back.',
        },
        {
          id: 'uart-and-serial-peripherals',
          title: 'FPGA UART transceiver with AXI-Stream framing',
          summary:
            'Wrapping a hardware UART TX and RX engine in standard `axis_if` valid/ready handshakes turns a low-level serial wire into a plug-and-play streaming peripheral that connects effortlessly to FIFOs, command parsers, or soft CPUs. Protect the incoming RX wire with a 2-flop synchronizer, reject short glitches by verifying the start bit at the half-bit midpoint, and report framing errors if the stop bit reads low.',
          topics: [
            'Parameterizing CLKS_PER_BIT from CLK_HZ and BAUD with elaboration checks',
            'AXI-Stream valid/ready UART TX and mid-bit-sampled UART RX',
            'Framing-error and overrun status flags',
            'Loopback and baud-drift (+/-2%) stress testing in simulation',
            'Live FPGA console bring-up over USB-UART',
          ],
          practice:
            'Implement AXI-Stream `uart_tx` and `uart_rx` modules, simulate +/-2.5% transmitter clock drift to verify mid-bit sampling margin, and echo bytes through your FWFT FIFO on an FPGA.',
        },
        {
          id: 'spi-i2c-and-io-interfaces',
          title: 'SPI, QSPI, and I2C hardware controllers',
          summary:
            'External sensors, flash memories, and displays interface to FPGAs over SPI, QSPI, and I2C. Design an SPI master with configurable CPOL/CPHA and single-cycle half-bit clock enables so SCLK stays clean without dividing global clocks; for bidirectional I2C or QSPI data lines, keep the tristate `wire` buffer strictly at the chip top level (`assign pad = oe ? out_val : 1\'bz`) while keeping all internal RTL pure single-driver `logic`.',
          topics: [
            'Parameterized SPI master supporting Modes 0–3 and variable transfer lengths',
            'Keeping tristate inout buffers strictly at top-level pad rings',
            'I2C START/STOP/ACK FSM and open-drain pull-up modeling',
            'AXI-Stream command/response framing for SPI flash reads',
            'Testing real hardware transactions with PulseView/logic analyzer',
          ],
          practice:
            'Build a Mode-0 SPI master with an AXI-Stream command interface that reads JEDEC ID and sequential pages from a behavioral SPI flash model (or real FPGA onboard flash).',
        },
        {
          id: 'vga-and-pixel-pipelines',
          title: 'VGA/DVI timing and pipelined hardware graphics',
          summary:
            'Hardware video engines illustrate synchronous pipelining vividly: pixel coordinates `(x, y)` flow through tilemap address calculation, BRAM lookup, font/palette decode, and RGB output across 3–4 pipeline stages while `hsync`, `vsync`, and `active` ride along in a matching packed-struct delay shift register. Bundling `{hsync, vsync, active}` into a single `video_sync_t` struct makes keeping sync signals perfectly aligned with pixel data trivial.',
          topics: [
            '640×480@60Hz VGA timing and TMDS 8b/10b DVI encoding basics',
            'Delay-matching sync signals with packed-struct pipeline shift registers',
            'Dual-port BRAM sprite/tilemap and color palette lookup tables',
            'Real-time Verilator + SDL2 C++ visual simulation at 60fps',
            'Zeroing RGB cleanly during blanking to satisfy monitor clamping',
          ],
          snippet: {
            lang: 'system-verilog',
            code: `typedef struct packed {
  logic hsync, vsync, active;
} vga_sync_t;

vga_sync_t sync_pipe [0:2]; // Aligns sync pulses with 3-cycle pixel pipeline
always_ff @(posedge clk_pix) begin
  sync_pipe[0] <= sync_gen;
  sync_pipe[1] <= sync_pipe[0];
  sync_pipe[2] <= sync_pipe[1];
end`,
            caption: 'Aligning video sync pulses across a 3-stage pixel pipeline using a packed struct',
          },
          practice:
            'Build a 640×480 VGA tilemap + sprite engine in SystemVerilog, render it live in a Verilator + SDL2 window, and synthesize it for an iCE40/ECP5/Artix-7 board.',
        },
        {
          id: 'cdc-and-async-fifo-sv',
          title: 'Clock domain crossings and Gray-coded async FIFOs',
          summary:
            'Real FPGA boards almost always juggle multiple clocks—a 25MHz pixel clock, a 50–100MHz system clock, and external SPI/audio clocks. Synchronize single-bit control signals through a 2-flop chain marked with `(* ASYNC_REG = "TRUE" *)`, never synchronize multi-bit binary buses directly, and pass streaming data across clock domains through a Gray-coded asynchronous FIFO packaged cleanly with `axis_if` ports.',
          topics: [
            'Single-bit 2-flop synchronizers and toggle-pulse synchronizers',
            'Gray-coded read/write pointer crossing in dual-clock FIFOs',
            'Reset synchronizers (async assert, sync deassert) per clock domain',
            'Applying synthesis attributes (* ASYNC_REG = "TRUE" *) safely',
            'Validating CDC rules with lint and skewed-clock simulation',
          ],
          snippet: {
            lang: 'system-verilog',
            code: `module sync_2ff (
  input  logic clk, rst_n, d_async,
  output logic q_sync
);
  (* ASYNC_REG = "TRUE" *) logic [1:0] meta;
  always_ff @(posedge clk or negedge rst_n)
    meta <= !rst_n ? 2'b00 : {meta[0], d_async};
  assign q_sync = meta[1];
endmodule`,
            caption: '2-flip-flop synchronizer annotated with ASYNC_REG placement attribute',
          },
          practice:
            'Implement a type-parameterized dual-clock asynchronous FIFO bridging a 50MHz UART/CPU write domain to a 25.175MHz VGA pixel read domain without tearing or underruns.',
        },
      ],
    },
    {
      level: 'advanced',
      title: 'Verification: SVA assertions, randomization, and coverage',
      goal: 'Verify complex hardware systematically using SystemVerilog Assertions (SVA), object-oriented testbenches, constrained randomization, and functional coverage.',
      checkpoint:
        'Build a self-checking constrained-random verification environment with SVA protocol monitors, a golden reference scoreboard, and functional covergroups hitting 100% bin coverage on a cache or AXI-Stream DMA controller.',
      lessons: [
        {
          id: 'sva-concurrent-assertions',
          title: 'SystemVerilog Assertions (SVA) for temporal protocols',
          summary:
            'Instead of writing fragile procedural checkers to verify multi-cycle timing diagrams, SystemVerilog Assertions (SVA) express temporal protocols declaratively right alongside your RTL or inside bus interfaces. A single concurrent property like `req |-> ##[1:4] ack` checks on every clock cycle that every request is acknowledged within 1 to 4 cycles—and works identically in both dynamic simulation and formal verification engines. Always distinguish overlapping (`|->`, same cycle) from non-overlapping (`|=>`, next cycle) implication, and guard properties with `disable iff (!rst_n)`.',
          topics: [
            'Concurrent properties: @(posedge clk) disable iff (!rst_n)',
            'Overlapping (|->) vs non-overlapping (|=>) implication',
            'Cycle delays (##1, ##[1:4]), repetition ([*3], [->1]), and $rose/$fell/$stable',
            'Binding SVA checker modules non-invasively with bind',
            'Using cover property to confirm corner cases actually triggered',
          ],
          snippet: {
            lang: 'system-verilog',
            code: `// AXI-Stream contract: once tvalid asserts without tready, tvalid & tdata stay stable
property p_axis_stable;
  @(posedge clk) disable iff (!rst_n)
  (tvalid && !tready) |=> (tvalid && $stable(tdata));
endproperty
a_axis_stable: assert property (p_axis_stable)
  else $error("AXI-Stream tdata/tvalid changed while stalled!");`,
            caption: 'Declarative SVA concurrent assertion enforcing AXI-Stream stall stability',
          },
          practice:
            'Write SVA concurrent properties inside your `axis_if` interface verifying handshake stability, post-reset `tvalid == 0`, and bounded stall recovery; intentionally inject a 1-cycle bug to confirm the assertion catches it.',
        },
        {
          id: 'oop-testbench-architecture',
          title: 'Object-oriented verification: classes, mailboxes, and virtual interfaces',
          summary:
            'Verification of modern chips relies on SystemVerilog’s software-like object-oriented layer, completely separate from synthesizable RTL. Transactions become `class` objects flowing through `mailbox` channels between a Generator, Driver, Monitor, and Scoreboard, connected to the static RTL wires through a `virtual interface` handle. Decoupling high-level transaction intent from pin-level toggling lets you reuse the same verification tests even when an RTL pipeline’s internal latency changes.',
          topics: [
            'Classes, constructors (new), inheritance, and polymorphism (virtual methods)',
            'Dynamic arrays, queues ($push_back/$pop_front), and associative arrays',
            'Connecting dynamic classes to static RTL via virtual interface handles',
            'Inter-component communication with parameterized mailbox #(tx_t) and fork..join',
            'Clocking blocks (clocking cb @(posedge clk)) to eliminate testbench race conditions',
          ],
          snippet: {
            lang: 'system-verilog',
            code: `class bus_tx;
  rand bit [15:0] addr;
  rand bit [31:0] data;
  rand bit        write;
  constraint aligned_c { addr[1:0] == 2'b00; }
endclass`,
            caption: 'Transaction class with constrained random fields for verification',
          },
          practice:
            'Structure a layered Generator → Driver → Monitor → Scoreboard testbench using a `bus_tx` class and mailboxes for your Wishbone/AXI-Lite register bank.',
        },
        {
          id: 'constrained-randomization',
          title: 'Constrained-random stimulus generation',
          summary:
            'Directed tests only catch bugs you already imagined; constrained-random verification explores thousands of legal corner cases—back-to-back writes, simultaneous full/empty hits, odd burst lengths—automatically. Declarative `constraint` blocks with `dist` weights, `inside` ranges, and `solve ... before` ordering guide the constraint solver toward tricky boundary conditions while guaranteeing every generated transaction obeys protocol rules. Always check the return value of `assert(tx.randomize())` so conflicting constraints fail immediately instead of silently reusing stale values.',
          topics: [
            'rand vs randc (cyclic permutation without repeat) fields',
            'Constraint operators: inside, dist (:= and :/ weights), implication (->)',
            'Controlling distribution bias with solve x before y',
            'Inline overrides (tx.randomize() with { len == 1; }) and pre/post_randomize()',
            'Reproducible debugging via fixed simulator random seeds',
          ],
          snippet: {
            lang: 'system-verilog',
            code: `class alu_item;
  rand logic [31:0] a, b;
  constraint corner_bias {
    a dist { 32'h0 := 20, 32'hFFFF_FFFF := 20, [32'h1:32'hFFFF_FFFE] :/ 60 };
  }
endclass
// Always assert randomize() return value:
assert (item.randomize()) else $fatal(1, "Constraint solver conflict!");`,
            caption: 'Weighted dist constraints steering random tests toward boundary values',
          },
          practice:
            'Write a constrained-random transaction generator for an ALU or FIFO that heavily weights boundary values (`0`, `1`, `MAX-1`, `MAX`) using `dist` and verifies `tx.randomize()` succeeds over 10,000 seeds.',
        },
        {
          id: 'functional-coverage',
          title: 'Functional coverage, covergroups, and cross bins',
          summary:
            'Line coverage only tells you which RTL lines ran, not whether a cache eviction ever collided with a pending write-back on the exact same cycle. Functional `covergroup` blocks measure what scenarios your verification actually exercised using `coverpoint` bins, transition bins (`0 => 1 => 0`), and `cross` coverage across multiple events. Closing coverage means inspecting uncovered cross bins and tightening constraints or adding targeted tests until every architectural corner case is proven hit.',
          topics: [
            'Code coverage (line, toggle, branch, FSM) vs functional coverage',
            'Declaring covergroups, coverpoints, explicit/auto bins, and illegal_bins',
            'Cross coverage between operations, addresses, and full/empty states',
            'Sampling covergroups on clock events or monitor transactions',
            'Coverage-driven verification closure workflow',
          ],
          snippet: {
            lang: 'system-verilog',
            code: `covergroup cg_fifo @(posedge clk);
  cp_wr:   coverpoint wr_en;
  cp_rd:   coverpoint rd_en;
  cp_stat: coverpoint {full, empty} {
    bins empty_b = {2'b01};
    bins mid_b   = {2'b00};
    bins full_b  = {2'b10};
    illegal_bins both = {2'b11};
  }
  cx_ops: cross cp_wr, cp_rd, cp_stat;
endgroup`,
            caption: 'Functional covergroup tracking simultaneous read/write across FIFO fill states',
          },
          practice:
            'Attach a `cg_fifo` covergroup to your FIFO monitor and tune your constrained-random weights until simultaneous read+write at empty, mid, and full states all reach 100% coverage.',
        },
        {
          id: 'dpi-c-and-golden-models',
          title: 'DPI-C cosimulation and golden reference models',
          summary:
            'When verifying complex math, cryptography, video codecs, or a RISC-V CPU, reimplementing the reference algorithm in testbench SystemVerilog is slow and error-prone. SystemVerilog’s Direct Programming Interface (DPI-C) calls compiled C/C++ functions directly from RTL testbenches with near-zero overhead—letting you feed your RTL into OpenSSL, Spike (the golden RISC-V ISA simulator), or SDL2 display windows cycle-by-cycle.',
          topics: [
            'Importing C functions via import "DPI-C" function ...',
            'Mapping SystemVerilog logic/int/byte types cleanly to svBitVecVal / C types',
            'Building cycle-accurate lockstep RISC-V verification against a C ISS',
            'Using DPI-C with Verilator and commercial simulators',
            'Pure vs context DPI-C functions and performance overhead',
          ],
          snippet: {
            lang: 'system-verilog',
            code: `import "DPI-C" pure function int unsigned crc32_ref(
  input int unsigned prev,
  input byte unsigned data
);
// Call directly inside scoreboard to check RTL output every cycle:
assert (rtl_crc == crc32_ref(exp_crc, rx_byte))
  else $fatal(1, "CRC mismatch!");`,
            caption: 'Calling a C golden reference model directly from SystemVerilog via DPI-C',
          },
          practice:
            'Connect a C reference model (CRC-32, SHA-256, or RISC-V single-step simulator) to your SystemVerilog testbench via DPI-C in Verilator and verify 100,000 randomized cycles in lockstep.',
        },
        {
          id: 'uvm-architecture-concepts',
          title: 'UVM architecture and industry verification patterns',
          summary:
            'In ASIC and large FPGA teams, Universal Verification Methodology (UVM) standardizes SystemVerilog verification into reusable Agents (Sequencer + Driver + Monitor), Environments, Scoreboards, and Sequences built on a factory and phased execution model (`build_phase`, `connect_phase`, `run_phase`). Even on smaller open-source FPGA projects where full UVM is overkill, mastering UVM’s separation of stimulus sequences from protocol agents and TLM analysis ports immediately elevates your verification engineering.',
          topics: [
            'UVM component hierarchy: test → env → agent (sequencer, driver, monitor) + scoreboard',
            'UVM phases (build, connect, run, check, report) and objections',
            'TLM analysis ports/FIFOs for decoupled monitor-to-scoreboard broadcasts',
            'Factory overrides (`uvm_object_utils`, `set_type_override`) and `uvm_config_db`',
            'Virtual sequences coordinating multi-interface SoC traffic',
          ],
          practice:
            'Design a clean mini-UVM (or full UVM if using an EDA simulator) verification diagram and transaction/agent skeleton for an AXI4-Lite peripheral, mapping out sequence items, analysis ports, and scoreboard checks.',
        },
      ],
    },
    {
      level: 'expert',
      title: 'SoC architecture, caches, formal proofs, and silicon timing',
      goal: 'Architect cache-coherent or pipelined RISC-V SoCs, verify critical control logic formally, and achieve timing closure across real FPGA fabrics.',
      checkpoint:
        'Deliver a pipelined RV32I/IM RISC-V SoC with L1 cache, AXI4-Lite/Wishbone crossbar, UART, and VGA running C firmware on an FPGA, verified with SVA formal proofs, DPI-C lockstep simulation, and clean timing closure.',
      lessons: [
        {
          id: 'axi4-and-cache-microarchitecture',
          title: 'AXI4 interconnects and L1 cache controllers',
          summary:
            'Bridging a fast CPU pipeline to slower external SRAM/DRAM requires an L1 cache controller—a classic expert SystemVerilog FSM design. A direct-mapped or 2-way set-associative cache splits addresses into `{tag, index, offset}`, packs tag + valid + dirty bits into BRAM, and coordinates refill/write-back bursts over AXI4 (`ARLEN`, `AWLEN`, `RLAST`, `WLAST`). The hardest bugs hide in back-to-back hit-after-miss forwarding, dirty line eviction ordering, and uncached MMIO bypass regions.',
          topics: [
            'Full AXI4 burst channels (ARLEN, ARSIZE, ARBURST, WLAST, RLAST)',
            'Direct-mapped vs 2-way set-associative tag/data BRAM organization',
            'Write-through vs write-back dirty-bit state machines and pseudo-LRU',
            'Uncached MMIO address range bypass for UART/GPIO peripherals',
            'Verifying cache coherency against a flat golden RAM model',
          ],
          snippet: {
            lang: 'system-verilog',
            code: `typedef struct packed {
  logic        valid;
  logic        dirty;
  logic [19:0] tag;
} cache_meta_t;

cache_meta_t tag_ram [0:63]; // 64-set cache metadata stored cleanly in BRAM`,
            caption: 'Packed cache metadata struct combining valid, dirty, and tag bits',
          },
          practice:
            'Build a 4KB direct-mapped write-back L1 data cache with a packed `{valid, dirty, tag}` metadata BRAM and verify 50,000 random loads/stores against a flat reference memory.',
        },
        {
          id: 'formal-verification-sva-sby',
          title: 'Formal verification of SystemVerilog with SymbiYosys',
          summary:
            'Formal tools turn your SVA assertions into mathematical proofs across every reachable state—ideal for proving arbiters never starve, caches never corrupt dirty lines, and AXI-Lite slaves never deadlock. With open-source SymbiYosys (using Yosys/Synlig/Slang SV frontends) or commercial Jasper/VC Formal, combine `assume` on legal master inputs, `assert` on protocol invariants, and `cover` on full burst completions to achieve bug-free control logic before tape-out or FPGA lab debug.',
          topics: [
            'Immediate and concurrent SVA subsets supported by open-source sby vs commercial formal',
            'Formal bus contracts: proving AXI4-Lite / Wishbone master & slave compliance',
            'Writing auxiliary formal scoreboard counters (outstanding request tracking)',
            'Overcoming state-space explosion via induction invariants and abstraction',
            'Analyzing counterexample waveforms to fix subtle multi-cycle corner cases',
          ],
          practice:
            'Formally prove an AXI4-Lite slave register block or 2-slot skid buffer using SymbiYosys, asserting handshake stability, single-cycle response integrity, and zero dropped beats.',
        },
        {
          id: 'out-of-order-and-branch-prediction',
          title: 'Pipelined RISC-V cores, forwarding, and branch prediction',
          summary:
            'SystemVerilog’s packed structs, enums, and interfaces make complex processor microarchitecture readable and maintainable. Beyond a clean 5-stage RV32IM pipeline with EX/MEM forwarding and precise traps/interrupts, adding a small 2-bit saturating Branch History Table (BHT) and Branch Target Buffer (BTB) cuts control-hazard stalls dramatically—while teaching you exact misprediction flush recovery across pipeline stages.',
          topics: [
            'Clean pipeline stage interfaces using packed structs and valid/stall/flush signals',
            'Precise exceptions, CSRs (mstatus, mtvec, mepc, mcause), and mret handling',
            '2-bit saturating counter BHT + direct-mapped BTB branch prediction',
            'Misprediction detection in EX and speculative instruction squashing',
            'RVFI (RISC-V Formal Interface) lockstep verification concepts',
          ],
          snippet: {
            lang: 'system-verilog',
            code: `// 2-bit saturating predictor update on resolved branch outcome
always_comb begin
  next_ctr = ctr;
  if (branch_taken && ctr != 2'b11)      next_ctr = ctr + 2'b01;
  else if (!branch_taken && ctr != 2'b00) next_ctr = ctr - 2'b01;
end
wire predict_taken = ctr[1]; // MSB selects taken vs not-taken`,
            caption: '2-bit saturating branch predictor counter update logic',
          },
          practice:
            'Add a 64-entry 2-bit saturating branch predictor + BTB to a 5-stage RV32I core and benchmark CPI reduction on CoreMark or a Dhrystone-like sorting loop in Verilator.',
        },
        {
          id: 'static-timing-and-physical-closure',
          title: 'Static timing closure, retiming, and silicon efficiency',
          summary:
            'Closing timing at 100–300MHz on FPGAs (or GHz targets on ASIC standard cells) requires understanding how SystemVerilog expressions map to physical carry chains, LUTs, BRAMs, and routing tracks. Large `case` muxes, unpipelined multipliers, and combinational ready chains dominate worst negative slack (WNS). Use synthesis reports iteratively: pipeline deep logic, pre-decode hot control signals a stage earlier, and mark true false paths cleanly in XDC/SDC.',
          topics: [
            'Reading WNS/TNS and worst-path logic vs routing delay percentages',
            'Pre-decoding control signals and balancing mux trees across stages',
            'Inferring DSP48/MAC and BRAM output registers for maximum Fmax',
            'Clock-domain constraint hygiene (set_clock_groups, set_max_delay -datapath_only)',
            'Area vs frequency vs power Pareto trade-offs on FPGA and ASIC flows',
          ],
          practice:
            'Synthesize your RISC-V core or cache controller in Vivado or Yosys+nextpnr, identify the #1 critical timing path, refactor the RTL to break it, and measure the Fmax gain.',
        },
        {
          id: 'low-power-clock-gating-and-synthesis',
          title: 'Clock gating, multi-cycle paths, and synthesis portability',
          summary:
            'In ASICs and battery-powered FPGAs, dynamic power scales with switching activity (`C × V² × f`). Instead of letting idle datapath registers toggle every cycle, use clean enable conditions (`if (en)`) that ASIC synthesis maps into Integrated Clock Gating (ICG) cells and FPGA tools map onto dedicated flip-flop CE pins. Never gate clocks with raw combinational `assign gclk = clk & en;` logic, which injects glitches and wrecks clock-tree skew.',
          topics: [
            'Dynamic switching power vs static leakage in CMOS hardware',
            'Clean register enable coding for automatic ICG / FPGA CE mapping',
            'Why combinational clock gating glitches and violates hold timing',
            'Keeping RTL portable across Verilator, Vivado, Quartus, and Yosys/Synlig',
            'Lint rulesets (Verible, Verilator, SpyGlass/Ascent concepts)',
          ],
          practice:
            'Run `verible-verilog-lint` and `verilator --lint-only -Wall` across your project tree, eliminating every style, width, and latch warning while ensuring clean CE inference on datapath registers.',
        },
        {
          id: 'open-source-silicon-and-fpga-ecosystems',
          title: 'Open-source FPGA & ASIC ecosystems (FuseSoC, OpenLane, LiteX)',
          summary:
            'Modern hardware engineering embraces software-style packaging, CI, and reproducible builds. Tools like FuseSoC manage versioned SystemVerilog IP cores and multi-tool flows (Verilator, Vivado, Yosys), cocotb lets you drive SystemVerilog testbenches from Python async coroutines, and OpenLane / LibreLane takes clean synthesizable RTL all the way to GDSII layouts on open PDKs like Sky130 and IHP SG13G2.',
          topics: [
            'Packaging reusable SystemVerilog IP with FuseSoC .core files',
            'Hybrid Python + SystemVerilog verification using cocotb + Verilator',
            'Continuous integration for RTL: lint → Verilator sim → formal → FPGA synth',
            'Open-source RTL-to-GDSII ASIC flow concepts (Yosys + OpenROAD / OpenLane)',
            'Production FPGA deployment, flash programming, and lab sign-off checklists',
          ],
          practice:
            'Set up a reproducible Makefile or FuseSoC core description that runs Verilator linting, executes your self-checking testbench, and synthesizes an FPGA bitstream in a single command.',
        },
      ],
    },
  ],
  projects: [
    {
      id: 'sv-param-alu-arbiter',
      title: 'Typed Package ALU & Round-Robin Arbiter with SVA Checks',
      level: 'foundation',
      pitch:
        'Build a clean IEEE 1800 ALU and 4-port round-robin arbiter using packages, enums, packed structs, and immediate assertions. It establishes rock-solid modern SystemVerilog RTL habits verified with Verilator -Wall.',
      skills: ['always_comb / always_ff', 'packages & enums', 'round-robin arbitration', 'Verilator lint'],
      milestones: [
        'Define shared opcodes and request/response packed structs inside a SystemVerilog package.',
        'Implement the 4-port round-robin arbiter ensuring single-cycle fairness with zero latches.',
        'Verify one-hot grant exclusivity and starvation freedom across 10,000 random request cycles.',
      ],
      stretch: 'Add SVA formal assertions and prove mutual exclusion and bounded grant latency with SymbiYosys.',
    },
    {
      id: 'sv-generic-fwft-fifo',
      title: 'Type-Parameterized FWFT Synchronous FIFO & Skid Buffer Library',
      level: 'foundation',
      pitch:
        'Create a reusable hardware building-block library containing a `parameter type T` First-Word Fall-Through BRAM FIFO and a 2-slot registered skid buffer. Wrap both modules cleanly in `axis_if` interfaces to guarantee bubble-free streaming.',
      skills: ['parameter type T', 'axis_if interfaces', 'BRAM inference', 'skid buffers'],
      milestones: [
        'Implement the generic FWFT FIFO and verify zero-bubble streaming at 100% throughput.',
        'Build the 2-slot skid buffer breaking combinational `tready` paths cleanly.',
        'Stress-test both modules with packed structs under randomized backpressure in Verilator.',
      ],
      stretch: 'Synthesize both for an FPGA target and confirm BRAM inference and Fmax > 100MHz.',
    },
    {
      id: 'sv-debounce-pwm-led-matrix',
      title: 'FPGA Debounced Rotary Encoder & RGB Matrix PWM Driver',
      level: 'foundation',
      pitch:
        'Drive an LED matrix or RGB strip from an FPGA with quadrature rotary encoder control and hardware gamma-corrected PWM. Use clean 2-flop input synchronizers and intent-checked SystemVerilog RTL ready for real hardware.',
      skills: ['quadrature decoding', 'gamma lookup ROM', '2-flop synchronizers', 'FPGA pin constraints'],
      milestones: [
        'Implement a synchronized quadrature decoder FSM that never double-counts mechanical bounce.',
        'Build a gamma-corrected 10-bit PWM engine using a ROM lookup table.',
        'Verify in GTKWave/Surfer and run live on an iCE40, Tang Nano, or Artix-7 FPGA board.',
      ],
      stretch: 'Add UART remote brightness and pattern selection over USB-serial.',
    },
    {
      id: 'sv-uart-axi-stream-console',
      title: 'FPGA AXI-Stream UART Transceiver & SVA Protocol Monitor',
      level: 'core',
      pitch:
        'Design a synthesizable 115200-baud UART TX/RX pair using `axis_if` interfaces buffered through your generic FWFT FIFO. Guard the bus with embedded SVA protocol assertions and run the console live on real FPGA hardware.',
      skills: ['UART TX/RX', 'axis_if modports', 'SVA assertions', 'FPGA bring-up'],
      milestones: [
        'Implement AXI-Stream UART TX and mid-bit-sampled UART RX with baud-error elaboration checks.',
        'Attach SVA assertions inside `axis_if` validating `tvalid`/`tdata` stall stability.',
        'Build an interactive register-bank echo demo and test live over USB-UART on physical FPGA silicon.',
      ],
      stretch: 'Add hardware XON/XOFF or RTS/CTS flow control and verify zero dropped bytes under 1MB continuous transfer.',
    },
    {
      id: 'sv-vga-tilemap-gpu',
      title: 'FPGA 640×480 VGA Tilemap & Hardware Sprite Engine',
      level: 'core',
      pitch:
        'Build a retro 2D hardware graphics engine driving a real 640×480 VGA display plus a live Verilator SDL2 desktop preview. Packed-struct pipeline alignment coordinates BRAM tilemaps, color palettes, and moving hardware sprites.',
      skills: ['VGA 640x480 timing', 'packed-struct pipelines', 'dual-port BRAM', 'Verilator SDL2'],
      milestones: [
        'Build the 25MHz VGA timing generator and struct-based pipeline delay chain.',
        'Render a 40×30 BRAM tilemap with 16-color palette lookup and 4 hardware sprites with transparency.',
        'Verify 60fps rendering in Verilator + SDL2 and flash onto a real FPGA board with a VGA Pmod.',
      ],
      stretch: 'Add a Wishbone/AXI-Lite register interface so a soft CPU can animate scrolling backgrounds and sprites.',
    },
    {
      id: 'sv-spi-dma-streamer',
      title: 'SPI Master with AXI-Stream Burst Engine & Logic Analyzer Bring-Up',
      level: 'core',
      pitch:
        'Build a high-speed SPI master supporting Modes 0–3 and continuous back-to-back burst transfers from a FIFO. Use it to drive an external SPI TFT display or read onboard SPI flash on a real FPGA board.',
      skills: ['SPI Modes 0–3', 'burst FSMs', 'AXI-Stream backpressure', 'hardware debugging'],
      milestones: [
        'Implement the configurable SPI master with clean half-bit clock enables and CS guard timing.',
        'Verify all four CPOL/CPHA modes against a SystemVerilog behavioral slave with SVA checks.',
        'Drive a real ST7789/SSD1306 display or dump SPI flash JEDEC ID over UART from an FPGA.',
      ],
      stretch: 'Upgrade to Dual/Quad SPI read support with top-level bidirectional I/O buffers.',
    },
    {
      id: 'sv-async-fifo-cdc-verified',
      title: 'CDC-Safe Dual-Clock AXI-Stream FIFO with Formal & Random Verification',
      level: 'advanced',
      pitch:
        'Design a generic dual-clock Gray-coded FIFO wrapped in AXI-Stream interfaces to cross asynchronous clock domains safely. Verify it with constrained-random skewed-clock tests, SVA checks, and covergroups hitting all full/empty cross bins.',
      skills: ['Gray-coded CDC', 'constrained randomization', 'functional covergroups', 'SVA protocols'],
      milestones: [
        'Implement the Gray-coded dual-clock FIFO with `ASYNC_REG` synchronizers and dual reset bridges.',
        'Build a class-based verification environment with constrained-random stalls and a golden queue scoreboard.',
        'Close 100% functional cross coverage across empty, partial, full, and simultaneous read/write states.',
      ],
      stretch: 'Add packet-mode store-and-forward (`tlast` gating) so partial frames never stall the reader.',
    },
    {
      id: 'sv-axi-lite-crossbar-verif',
      title: 'Parameterized NxM AXI4-Lite Crossbar & Verification Suite',
      level: 'advanced',
      pitch:
        'Architect a parameterized N-master, M-slave AXI4-Lite interconnect with round-robin arbitration, address decoding, and DECERR handling. Back it with an OOP transaction scoreboard and SVA protocol compliance checkers.',
      skills: ['AXI4-Lite 5-channel protocol', 'crossbar arbitration', 'OOP scoreboards', 'SVA compliance'],
      milestones: [
        'Implement clean address decode, byte-strobe routing, and round-robin arbitration across N masters.',
        'Return proper `DECERR` responses for unmapped addresses so masters never deadlock.',
        'Verify concurrent multi-master reads/writes with randomized response latencies and SVA protocol assertions.',
      ],
      stretch: 'Add out-of-order response ID tracking for full AXI4 burst support.',
    },
    {
      id: 'sv-l1-cache-controller',
      title: '2-Way Set-Associative Write-Back L1 Cache Controller',
      level: 'advanced',
      pitch:
        'Design a realistic 8KB 2-way set-associative write-back L1 cache with pseudo-LRU replacement, tag/dirty BRAM arrays, and burst memory refill. Verify coherency via DPI-C or randomized alias-thrashing stress tests against a flat golden RAM.',
      skills: ['set-associative caches', 'write-back eviction FSM', 'pseudo-LRU', 'randomized verification'],
      milestones: [
        'Design tag/valid/dirty/data BRAM arrays and 1-cycle hit path with byte-enable write support.',
        'Implement miss allocation, dirty-line write-back, and uncached MMIO bypass cleanly.',
        'Run 100,000 random read/write/flush sequences (including alias thrashing) against a golden memory model.',
      ],
      stretch: 'Add non-blocking hit-under-miss support with a Miss Status Holding Register (MSHR).',
    },
    {
      id: 'sv-riscv-soc-fpga',
      title: 'Pipelined RV32IM RISC-V SoC with Branch Predictor & Cache on FPGA',
      level: 'expert',
      pitch:
        'Build an industry-style SystemVerilog 5-stage pipelined RV32IM RISC-V SoC with packed-struct stages, a 2-bit BHT/BTB predictor, L1 cache, AXI4-Lite bus, UART, and VGA. Verify every retired instruction in DPI-C lockstep and boot C programs on real FPGA silicon.',
      skills: ['RV32IM microarchitecture', 'branch prediction', 'DPI-C lockstep verification', 'FPGA timing closure'],
      milestones: [
        'Implement the 5-stage RV32IM pipeline with forwarding, hazard interlocks, CSRs, and 64-entry BHT/BTB.',
        'Verify every retired instruction register write and PC against a golden C/Spike ISA model via DPI-C.',
        'Integrate L1 I-cache, AXI4-Lite crossbar, UART, and VGA tilemap, close timing, and boot bare-metal C on an FPGA.',
      ],
      stretch: 'Add SVA formal checks on the forwarding/hazard unit and run CoreMark to benchmark DMIPS/MHz.',
    },
  ],
  books: [
    {
      title: 'RTL Modeling with SystemVerilog for Simulation and Synthesis',
      kind: 'book',
      author: 'Stuart Sutherland',
      note: 'The definitive guide to clean, synthesizable IEEE 1800 RTL—covering logic, always_ff/comb, structs, interfaces, and pitfalls.',
    },
    {
      title: 'SystemVerilog for Verification (3rd Edition)',
      kind: 'book',
      author: 'Chris Spear & Greg Tumbush',
      note: 'Essential roadmap for OOP testbenches, constrained randomization, functional coverage, and DPI-C.',
    },
    {
      title: 'Digital Design and Computer Architecture (RISC-V Edition)',
      kind: 'book',
      author: 'Sarah L. Harris & David Harris',
      note: 'Teaches combinational/sequential hardware and full RISC-V microarchitecture using clean SystemVerilog examples.',
    },
  ],
  resources: [
    {
      title: 'HDLBits — SystemVerilog / Verilog Interactive Practice',
      kind: 'practice',
      url: 'https://hdlbits.01xz.net/',
      free: true,
      note: 'Hands-on browser problems with instant waveform feedback to build RTL muscle memory.',
    },
    {
      title: 'Verilator Official Documentation',
      kind: 'docs',
      url: 'https://verilator.org/',
      free: true,
      note: 'Industry-strength open-source SystemVerilog linter and high-speed C++ simulator.',
    },
    {
      title: 'lowRISC SystemVerilog Coding Style Guide',
      kind: 'docs',
      url: 'https://github.com/lowRISC/style-guides/blob/master/VerilogCodingStyle.md',
      free: true,
      note: 'Battle-tested open-source silicon RTL conventions from the OpenTitan and Ibex RISC-V teams.',
    },
    {
      title: 'Slang — SystemVerilog Compiler & Linter',
      kind: 'tool',
      url: 'https://sv-lang.com/',
      free: true,
      note: 'Strict, fast IEEE 1800 SystemVerilog parser and static analyzer great for checking compliance.',
    },
    {
      title: 'ChipVerify SystemVerilog & SVA Reference',
      kind: 'article',
      url: 'https://www.chipverify.com/systemverilog/systemverilog-tutorial',
      free: true,
      note: 'Clear syntax reference and examples covering SystemVerilog RTL, constraints, covergroups, and SVA.',
    },
  ],
  related: ['verilog', 'vhdl', 'c', 'cpp'],
}
