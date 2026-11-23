import type { Language } from '../schema'

export const language: Language = {
  id: 'verilog',
  name: 'Verilog',
  family: 'hardware',
  year: 1984,
  creators: 'Phil Moorby, Prabhu Goel, Chi-Lai Huang, and Douglas Warmke',
  paradigms: ['hardware description', 'concurrent', 'event-driven', 'RTL'],
  typing: 'static, weak, bit-vector oriented (4-state)',
  usedFor: ['FPGA digital design', 'ASIC RTL design', 'hardware simulation', 'soft-core CPUs'],
  tagline: 'Describe parallel digital hardware—from logic gates to full RISC-V processors—that synthesizes directly onto real FPGAs and silicon.',
  hello: {
    lang: 'verilog',
    code: `module hello;
  initial begin
    $display("Hello from Verilog!");
    $finish;
  end
endmodule`,
    caption: 'Minimal Verilog simulation module',
  },
  visual: 'logic-gates',
  stages: [
    {
      level: 'foundation',
      title: 'Thinking in hardware, wires, and flip-flops',
      goal: 'Write clean combinational and sequential Verilog modules and verify their waveforms in simulation.',
      checkpoint:
        'Build and simulate a parameterized 4-bit ALU and an 8-bit synchronous up/down counter with load and reset, verifying every control combination in Icarus Verilog and GTKWave.',
      lessons: [
        {
          id: 'modules-wires-and-four-state',
          title: 'Modules, ports, wires, and 4-state logic',
          summary:
            'Verilog describes interconnected hardware blocks called modules rather than sequential instructions running on a CPU. Every net carries a 4-state value—0, 1, x (unknown), or z (high-impedance)—and continuous assign statements represent physical wires driven constantly by logic gates. A classic beginner mistake is thinking reg always means a physical flip-flop; in Verilog-2001, reg simply means a signal assigned inside a procedural always block, whether combinational or clocked.',
          topics: [
            'Module headers, ANSI-style port declarations, and named port instantiation',
            '4-state values (0, 1, x, z) and why x propagation catches reset bugs',
            'Continuous assign statements vs procedural always blocks',
            'wire vs reg rules in Verilog-2001 (IEEE 1364-2001)',
            'Implicit net hazards and `default_nettype none',
          ],
          snippet: {
            lang: 'verilog',
            code: '`default_nettype none\nmodule mux2 #(\n  parameter WIDTH = 8\n) (\n  input  wire [WIDTH-1:0] a, b,\n  input  wire             sel,\n  output wire [WIDTH-1:0] y\n);\n  assign y = sel ? b : a;\nendmodule',
            caption: 'Parameterized combinational 2:1 multiplexer with strict net checking',
          },
          practice:
            'Write a 4:1 multiplexer built structurally from three instances of mux2 using named port connections, and add `default_nettype none to catch typos at compile time.',
        },
        {
          id: 'vectors-literals-and-signed-math',
          title: 'Bit vectors, sized literals, and signed arithmetic',
          summary:
            'Hardware datapaths have exact bit widths, so Verilog lets you specify explicit sizes and bases like 8\'hA5 or 4\'b1010 and assemble buses via concatenation {a, b} and replication {4{sign}}. Because Verilog defaults to unsigned arithmetic and silently zero-extends or truncates mismatched widths, mixing signed and unsigned operands in one expression forces the whole expression unsigned. Always size every constant explicitly and use signed wires with $signed() carefully when building arithmetic units.',
          topics: [
            'Sized numeric literals (binary, hex, decimal) and underscores for readability',
            'MSB:LSB bit slicing, indexed part-select (+: and -:), and concatenation',
            'Bitwise (&, |, ^, ~), logical (&&, ||), and reduction (&bus, ^bus) operators',
            'Two’s complement signed declarations and mixed-sign unsigned promotion traps',
            'Carry-out capture via {carry, sum} = a + b + cin',
          ],
          snippet: {
            lang: 'verilog',
            code: `module ripple_add8 (
  input  wire [7:0] a, b,
  input  wire       cin,
  output wire [7:0] sum,
  output wire       cout
);
  assign {cout, sum} = a + b + cin; // 9-bit result captures carry-out
endmodule`,
            caption: 'Capturing carry-out cleanly via left-hand concatenation',
          },
          practice:
            'Implement a sign-extending 8-bit to 16-bit saturating signed adder that clamps overflow to +127 or -128 instead of wrapping around, and verify boundary inputs in simulation.',
        },
        {
          id: 'combinational-always-and-latches',
          title: 'Combinational always blocks and avoiding latches',
          summary:
            'Complex combinational logic such as decoders, priority encoders, and ALUs is clearest inside an always @(*) block using blocking assignments (=). Because synthesis maps unassigned branches in combinational blocks to unintended transparent latches—which break static timing analysis on FPGAs—every output must receive a value along every path. Assigning safe defaults at the top of the always @(*) block guarantees latch-free combinational synthesis.',
          topics: [
            'always @(*) automatic sensitivity list vs manual sensitivity pitfalls',
            'Blocking assignments (=) for combinational datapaths',
            'if-else priority chains vs parallel case statements',
            'How incomplete branches infer unwanted latches in synthesis',
            'Pre-assigning default outputs before case/if blocks',
          ],
          snippet: {
            lang: 'verilog',
            code: `always @(*) begin
  result = 8'd0; // Default prevents latch inference
  case (op)
    2'b00: result = a + b;
    2'b01: result = a - b;
    2'b10: result = a & b;
    default: result = a ^ b;
  endcase
end`,
            caption: 'Latch-free combinational ALU using top-of-block default assignment',
          },
          practice:
            'Write an 8-to-3 priority encoder with a valid flag inside an always @(*) block, then deliberately remove the default branch and inspect the synthesis warning in Yosys or Verilator.',
        },
        {
          id: 'sequential-flipflops-and-resets',
          title: 'Clocked flip-flops, non-blocking <=, and resets',
          summary:
            'State in digital hardware lives inside edge-triggered D flip-flops updated simultaneously on a rising clock edge via always @(posedge clk). Inside sequential blocks, always use non-blocking assignments (<=) so all right-hand sides are sampled at the clock edge before any register updates, modeling real flip-flop propagation cleanly. Choose synchronous resets by default on FPGAs unless external async reset recovery is explicitly required, and never mix blocking and non-blocking assignments to the same register.',
          topics: [
            'Edge-triggered registers with always @(posedge clk)',
            'Non-blocking assignment (<=) semantics for shift registers and pipelines',
            'Synchronous reset vs asynchronous active-low reset (negedge rst_n)',
            'Clock-enable (en) inputs instead of gated clocks',
            'Register initialization vs explicit hardware reset',
          ],
          snippet: {
            lang: 'verilog',
            code: `module counter #(parameter W = 8) (
  input  wire         clk, rst, en,
  output reg  [W-1:0] count
);
  always @(posedge clk) begin
    if (rst)     count <= {W{1'b0}};
    else if (en) count <= count + 1'b1;
  end
endmodule`,
            caption: 'Synchronous-reset enabled binary counter using non-blocking <=',
          },
          practice:
            'Build an 8-bit parallel-load shift register (PIPO/PISO) with synchronous reset and shift-enable, and verify that swapping two registers in one cycle works with <= but fails with =.',
        },
        {
          id: 'hierarchy-parameters-and-generate',
          title: 'Parameters, localparams, and generate blocks',
          summary:
            'Reusable IP blocks—FIFOs, UARTs, width-agnostic buses—depend on compile-time parameters so one verified module adapts across projects. Use parameter for user-configurable values, localparam for derived constants like $clog2(DEPTH), and generate-for or generate-if blocks to stamp out regular hardware arrays structurally. Avoid legacy defparam overrides, which obscure hierarchy and are deprecated in modern toolchains.',
          topics: [
            'Module parameter lists (#(parameter ...)) and instantiation overrides',
            'localparam and $clog2() for computing address widths automatically',
            'Structural replication with genvar and generate-for blocks',
            'Conditional hardware inclusion with generate-if',
            'Keeping module interfaces clean with consistent clk/rst_n conventions',
          ],
          snippet: {
            lang: 'verilog',
            code: `genvar i;
generate
  for (i = 0; i < N; i = i + 1) begin : gen_sync
    sync_2ff u_sync (
      .clk (clk),
      .d   (async_in[i]),
      .q   (sync_out[i])
    );
  end
endgenerate`,
            caption: 'Generating N parallel 2-flop synchronizer instances with named block labels',
          },
          practice:
            'Write a parameterized N-bit ripple-carry adder instantiated from 1-bit full_adder cells inside a generate-for loop, and test it at widths 4, 8, and 16.',
        },
        {
          id: 'simulation-iverilog-and-gtkwave',
          title: 'Writing self-checking testbenches with Icarus Verilog',
          summary:
            'Debugging directly on an FPGA board without simulation wastes hours guessing why an LED stays dark. A good Verilog testbench generates a clock and reset, drives stimuli on negative clock edges (avoiding race conditions with posedge DUT sampling), asserts expected outputs automatically, and dumps a VCD waveform file for GTKWave inspection. Never rely solely on eyeballing waveforms—make your testbench print PASS or exit non-zero on the exact cycle an assertion fails.',
          topics: [
            'Compiling and running simulations with iverilog -g2012 and vvp',
            'Clock generation (`timescale 1ns/1ps, forever #5 clk = ~clk)',
            'Driving inputs on @(negedge clk) to avoid posedge race conditions',
            'Self-checking test tasks, $display, $error, and timeout watchdogs',
            'Dumping waveforms ($dumpfile, $dumpvars) and navigating GTKWave',
          ],
          snippet: {
            lang: 'verilog',
            code: '`timescale 1ns/1ps\nmodule tb_counter;\n  reg clk = 0, rst = 1, en = 0;\n  wire [7:0] count;\n  counter dut (.clk(clk), .rst(rst), .en(en), .count(count));\n  always #5 clk = ~clk;\n  initial begin\n    $dumpfile("counter.vcd"); $dumpvars(0, tb_counter);\n    #20 rst = 0; en = 1; repeat (5) @(posedge clk); #1;\n    if (count !== 8\'d5) $fatal(1, "Expected 5, got %0d", count);\n    $display("PASS"); $finish;\n  end\nendmodule',
            caption: 'Minimal self-checking testbench checking exact count after 5 cycles',
          },
          practice:
            'Write a self-checking testbench for an 8-bit ALU that tests 200 randomized inputs against a golden reference expression and fails loudly with $fatal if any output bit (including x/z via !==) mismatches.',
        },
      ],
    },
    {
      level: 'core',
      title: 'FSMs, memories, and real FPGA peripherals',
      goal: 'Design finite state machines, inferred Block RAMs, UART, SPI, and VGA controllers that run reliably on physical FPGA boards.',
      checkpoint:
        'Synthesize a UART-controlled interactive register bank + VGA color-bar/character generator for an iCE40, ECP5, or Artix-7 FPGA (and verify in simulation) with zero latches and clean timing.',
      lessons: [
        {
          id: 'finite-state-machines',
          title: 'Moore and Mealy finite state machines',
          summary:
            'Every protocol controller—UART, SPI, I2C, SD card, memory arbiter—is a Finite State Machine stepping through states on clock edges. The cleanest Verilog style separates the state register (sequential always @(posedge clk)) from next-state combinational logic (always @(*)), using localparam state encodings and a default recovery branch back to IDLE. Registering Moore outputs eliminates combinational glitches on external FPGA pins at the cost of one predictable cycle of latency.',
          topics: [
            'Moore (output depends on state) vs Mealy (state + input) FSM trade-offs',
            'Two-always-block vs single-clocked-block FSM coding styles',
            'Binary vs one-hot state encoding on flip-flop-rich FPGAs',
            'Safe default state recovery from illegal states',
            'Separating datapath counters/shifters from control FSMs (FSMD)',
          ],
          snippet: {
            lang: 'verilog',
            code: `localparam [1:0] S_IDLE = 2'd0, S_RUN = 2'd1, S_DONE = 2'd2;
reg [1:0] state, next_state;

always @(posedge clk) state <= rst ? S_IDLE : next_state;

always @(*) begin
  next_state = state;
  case (state)
    S_IDLE: if (start) next_state = S_RUN;
    S_RUN:  if (done)  next_state = S_DONE;
    S_DONE:            next_state = S_IDLE;
    default:           next_state = S_IDLE;
  endcase
end`,
            caption: 'Two-block Moore FSM separating state register from next-state decode',
          },
          practice:
            'Design a vending-machine or sequence-detector ("1011" overlapping) FSM using the two-block style, verify every transition in simulation, and compare LUT/FF counts with registered outputs.',
        },
        {
          id: 'debouncers-edge-detectors-and-pwm',
          title: 'Clock enables, debouncers, edge detectors, and PWM',
          summary:
            'External pushbuttons bounce for 5–20 milliseconds and arrive asynchronously to your 12–100MHz FPGA clock. Always pass external inputs through a 2-flip-flop synchronizer first, detect rising edges with a 1-cycle delayed register (sig & ~sig_d), and filter bounce using a saturating millisecond counter driven by a single-cycle tick pulse. Never divide a clock with a flip-flop and feed that output into another always @(posedge slow_clk)—keep one master clock and generate single-cycle enable strobes instead.',
          topics: [
            'Generating single-cycle baud/millisecond clock-enable ticks',
            'Why internally divided ripple clocks break FPGA timing closure',
            '2-flop input synchronizer + saturating counter switch debouncer',
            'Single-cycle rising/falling edge detector pulse generators',
            'Glitch-free PWM generators with double-buffered duty registers',
          ],
          snippet: {
            lang: 'verilog',
            code: `// Rising-edge pulse detector on a synchronized input
reg sig_d;
always @(posedge clk) sig_d <= rst ? 1'b0 : sig_sync;
wire rising_edge = sig_sync & ~sig_d;`,
            caption: 'Single-cycle rising-edge strobe from a synchronized signal',
          },
          practice:
            'Implement a clean pushbutton debouncer (10ms window at 25MHz) + rising-edge detector that increments a 4-bit LED counter by exactly 1 per physical press.',
        },
        {
          id: 'bram-and-rom-inference',
          title: 'Inferred Block RAM, ROM, and synchronous FIFOs',
          summary:
            'Building a 4KB memory out of raw flip-flops wastes thousands of LUTs and fails place-and-route, whereas FPGAs include dedicated Block RAM (BRAM) tiles that synthesis tools infer automatically when you follow exact synchronous templates. To infer true BRAM, register the read address or output data on posedge clk and NEVER attach an asynchronous reset to the memory array. Pair dual-port BRAM with read/write pointers to construct high-speed single-clock FIFOs that decouple producers from consumers.',
          topics: [
            'Single-port and simple dual-port synchronous BRAM inference templates',
            'Why asynchronous reads or array resets force LUT-RAM / register blowup',
            'Initializing ROM/BRAM contents with $readmemh and $readmemb',
            'Synchronous FIFO design: full/empty flags using extra MSB pointer bit',
            'Checking Yosys/Vivado synthesis logs to confirm SB_RAM40 / RAMB36 inference',
          ],
          snippet: {
            lang: 'verilog',
            code: `module bram_sdp #(parameter ADDR_W = 10, DATA_W = 8) (
  input  wire              clk, we,
  input  wire [ADDR_W-1:0] waddr, raddr,
  input  wire [DATA_W-1:0] wdata,
  output reg  [DATA_W-1:0] rdata
);
  reg [DATA_W-1:0] mem [0:(1<<ADDR_W)-1];
  always @(posedge clk) begin
    if (we) mem[waddr] <= wdata;
    rdata <= mem[raddr]; // Synchronous read enables FPGA BRAM inference
  end
endmodule`,
            caption: 'Simple dual-port synchronous Block RAM template',
          },
          practice:
            'Build a parameterized synchronous FIFO backed by bram_sdp with full, empty, and count outputs, and verify simultaneous read/write wraparound in simulation plus BRAM inference in Yosys.',
        },
        {
          id: 'uart-tx-rx-controller',
          title: 'Designing a real FPGA UART transceiver',
          summary:
            'A UART transceiver is the first real-world I/O link every FPGA engineer builds, giving your board a live serial console to any laptop over USB-UART. The transmitter shifts out a start bit (0), 8 LSB-first data bits, and a stop bit (1) at CLKS_PER_BIT intervals, while the receiver synchronizes the incoming RX pin, detects the falling start edge, waits half a bit period to confirm the start bit at mid-cell, and samples each data bit cleanly in the center to tolerate up to ~2% baud mismatch.',
          topics: [
            'Computing CLKS_PER_BIT = CLK_FREQ / BAUD and rounding error budget',
            'UART TX FSM with valid/ready backpressure and idle-high line',
            'UART RX 2-flop sync, falling start-edge detect, and mid-bit sampling',
            '16x oversampling vs direct half-bit offset counters',
            'Connecting TX/RX back-to-back in a loopback testbench and on real hardware',
          ],
          snippet: {
            lang: 'verilog',
            code: `// Sample midpoint of start bit, then every CLKS_PER_BIT cycles
localparam integer CLKS_PER_BIT = CLK_HZ / BAUD;
localparam integer HALF_BIT     = CLKS_PER_BIT / 2;
// In RX_START state:
if (clk_cnt == HALF_BIT - 1) begin
  clk_cnt <= 0;
  if (rx_sync == 1'b0) state <= RX_DATA; // Valid start bit
  else                 state <= RX_IDLE; // Glitch rejected
end`,
            caption: 'Mid-bit start validation rejecting glitches on UART RX',
          },
          practice:
            'Build both uart_tx and uart_rx with ready/valid handshakes, connect them through a 16-byte synchronous FIFO, and verify ASCII echoing at 115200 baud in simulation and on an FPGA board.',
        },
        {
          id: 'spi-and-i2c-masters',
          title: 'SPI and I2C master controllers',
          summary:
            'FPGAs talk to external flash chips, ADCs, IMUs, and OLED displays over SPI and I2C. An SPI master generates SCLK cleanly via a clock-enable toggle counter (never an unguarded derived clock), shifts MOSI out on one edge, and captures MISO on the opposite edge according to CPOL/CPHA. For I2C’s open-drain SDA/SCL wires, drive the bidirectional inout port using a tristate expression (assign sda = sda_drive_low ? 1\'b0 : 1\'bz) so the FPGA pulls low or releases to the external pull-up resistor without ever driving high against a slave ACK.',
          topics: [
            'SPI Mode 0–3 (CPOL/CPHA) timing and chip-select framing',
            'Shift-register TX/RX datapath driven by half-bit SCLK enable ticks',
            'Handling inout open-drain pins with 1\'b0 / 1\'bz tristate buffers',
            'I2C START, STOP, 8-bit shift, ACK sampling, and clock stretching',
            'Writing behavioral slave models in testbenches to validate transactions',
          ],
          snippet: {
            lang: 'verilog',
            code: `// Open-drain I2C pin driver: pull low or release to high-Z pull-up
assign sda = sda_oe_low ? 1'b0 : 1'bz;
assign scl = scl_oe_low ? 1'b0 : 1'bz;
wire sda_in = sda;
wire scl_in = scl;`,
            caption: 'Safe open-drain I2C tristate modeling in Verilog',
          },
          practice:
            'Write an SPI Mode 0 master that reads the 3-byte JEDEC ID (command 0x9F) from an external SPI flash chip or a simulated flash slave model.',
        },
        {
          id: 'vga-and-video-timing',
          title: 'VGA video timing and scanline rendering',
          summary:
            'Driving a real VGA monitor (or TMDS/HDMI encoder) directly from FPGA pins is a classic rite of passage because video demands rock-solid cycle-exact timing. Standard 640×480 @ 60Hz runs on a 25.175MHz (25MHz works on virtually all displays) pixel clock with 800 total horizontal pixels and 525 total vertical lines, emitting active-low HSYNC and VSYNC pulses during porch intervals and forcing RGB outputs to zero during blanking. Forgetting to zero RGB during blanking confuses monitor black-level clamping and washes out your colors.',
          topics: [
            '640×480@60Hz timing: active area, front porch, sync pulse, back porch',
            'Horizontal (0..799) and vertical (0..524) scanline counters',
            'Mandatory RGB zeroing during horizontal and vertical blanking',
            'Racing the beam (combinational/pipelined pattern & sprite generators)',
            'Using resistor-ladder R-2R DACs (RGB444) and BRAM tilemaps / font ROMs',
          ],
          snippet: {
            lang: 'verilog',
            code: `// 640x480@60Hz VGA sync and active region at 25 MHz pixel clock
wire h_active = (h_cnt < 10'd640);
wire v_active = (v_cnt < 10'd480);
assign hsync  = ~((h_cnt >= 10'd656) && (h_cnt < 10'd752));
assign vsync  = ~((v_cnt >= 10'd490) && (v_cnt < 10'd492));
assign video_on = h_active && v_active;`,
            caption: 'Cycle-accurate 640x480 VGA sync and active-region signals',
          },
          practice:
            'Build a 640×480 VGA timing generator feeding a pipelined BRAM character tilemap + 8×8 font ROM that displays live text received over UART, verifying frame sync timing in Verilator/SDL or real hardware.',
        },
      ],
    },
    {
      level: 'advanced',
      title: 'Concurrency hazards, CDC, pipelining, and Verilator',
      goal: 'Eliminate simulation-synthesis mismatches, safely cross clock domains, build backpressured pipelines, and run fast C++ cosimulation with Verilator.',
      checkpoint:
        'Design and verify a dual-clock asynchronous Gray-coded FIFO and a backpressured 4-stage pipelined fixed-point FIR filter using Verilator C++ testbenches with zero lint warnings.',
      lessons: [
        {
          id: 'event-queue-and-sim-synth-mismatch',
          title: 'Verilog event queue and simulation-synthesis mismatches',
          summary:
            'Verilog simulators execute concurrent always blocks using a stratified event queue: active blocking assignments and evaluations run before non-blocking update (NBA) assignments are committed. Using blocking = to communicate between two clocked always blocks creates a race condition whose outcome depends on simulator scheduling order, even though synthesis wires flip-flops identically. Other classic mismatches include full_case/parallel_case pragmas hiding bugs, sensitivity list omissions, and using == instead of === when comparing x values.',
          topics: [
            'IEEE 1364 stratified event queue: Active, Inactive, NBA, Monitor regions',
            'Why blocking = across clocked blocks causes simulator-dependent races',
            'Cummings’ guidelines for blocking vs non-blocking assignments',
            'Dangers of synthesis full_case / parallel_case attributes',
            'Catching lint and width mismatches early with verilator --lint-only -Wall',
          ],
          practice:
            'Run verilator --lint-only -Wall across all your Stage 1–2 modules, catalog every width truncation, unused signal, or blocking/NBA warning, and resolve them cleanly without suppressing real bugs.',
        },
        {
          id: 'clock-domain-crossing-and-async-fifo',
          title: 'Clock domain crossings, metastability, and async FIFOs',
          summary:
            'Whenever a signal leaves one clock domain (e.g., 12MHz USB) and is sampled by an unrelated clock (e.g., 50MHz system core), it can violate a flip-flop’s setup/hold window and enter metastability—an indeterminate voltage that resolves randomly and corrupts downstream logic. Single control bits cross safely via a 2-flip-flop synchronizer, but synchronizing a multi-bit binary bus directly fails because bits skew across cycles (0111→1000 can sample as 1111). Transfer multi-bit streams across domains using an asynchronous FIFO whose read and write pointers are Gray-coded so only one bit changes per increment.',
          topics: [
            'Setup/hold windows, metastability physics, and Mean Time Between Failures (MTBF)',
            '2-flip-flop synchronizer (with ASYNC_REG placement constraints) for single bits',
            'Why multi-bit binary buses cannot simply be 2-flop synchronized',
            'Binary-to-Gray conversion (g = b ^ (b >> 1)) and Gray-to-binary',
            'Cummings asynchronous FIFO architecture: full/empty comparison across domains',
          ],
          snippet: {
            lang: 'verilog',
            code: `// Convert binary pointer to Gray code before crossing clock domains
wire [ADDR_W:0] wptr_bin_next  = wptr_bin + (w_en & ~full);
wire [ADDR_W:0] wptr_gray_next = (wptr_bin_next >> 1) ^ wptr_bin_next;
// Full when top 2 Gray bits differ and lower bits match synced rptr_gray
wire full_next = (wptr_gray_next == {~rptr_gray_sync2[ADDR_W:ADDR_W-1],
                                      rptr_gray_sync2[ADDR_W-2:0]});`,
            caption: 'Gray-coded write pointer and full-flag detection in an async FIFO',
          },
          practice:
            'Implement Clifford Cummings’ asynchronous dual-clock FIFO and stress-test it in simulation with non-harmonic clocks (e.g., 37MHz write, 53MHz read) and random burst stalls over 50,000 bytes.',
        },
        {
          id: 'pipelining-and-ready-valid',
          title: 'Pipelining, ready/valid handshakes, and skid buffers',
          summary:
            'If a combinational datapath has too many logic levels to meet your target clock frequency, inserting pipeline registers splits the critical path so the circuit runs faster at one result per clock cycle. To prevent losing data when a downstream consumer stalls, stages communicate via AXI-Stream style valid/ready handshakes where a transfer occurs iff valid && ready on posedge clk. Cutting long combinational ready chains back through many stages requires a 2-entry elastic skid buffer so both data and backpressure are registered.',
          topics: [
            'Throughput vs latency and balancing combinational delay across stages',
            'AXI-Stream valid/ready handshake rules (never wait for ready to assert valid)',
            'Stalling a pipeline safely vs inserting bubbles',
            'Registering the ready path with a 2-slot elastic skid buffer',
            'Retiming registers across combinational clouds',
          ],
          snippet: {
            lang: 'verilog',
            code: `// Handshake transfer condition for a single pipeline register stage
wire in_fire  = s_valid && s_ready;
wire out_fire = m_valid && m_ready;
assign s_ready = !m_valid || m_ready; // Accept new data if empty or draining

always @(posedge clk) begin
  if (rst)          m_valid <= 1'b0;
  else if (s_ready) m_valid <= s_valid;
  if (in_fire)      m_data  <= s_data;
end`,
            caption: 'Single-stage valid/ready pipeline register (combinational ready)',
          },
          practice:
            'Build a 2-slot skid buffer that registers both m_valid/m_data and s_ready, then chain three skid buffers together and verify zero dropped or duplicated packets under randomized stalls.',
        },
        {
          id: 'fixed-point-and-dsp-pipelines',
          title: 'Fixed-point arithmetic and FPGA DSP pipelines',
          summary:
            'Floating-point units consume huge FPGA resources, so hardware audio, control, and signal processing run in signed Qm.n fixed-point where the binary point is purely an engineer’s scaling convention. Multiplying two Q1.15 numbers produces a Q2.30 product that must be shifted right with convergent or half-up rounding and checked for saturation. Structuring multiply-accumulate (MAC) stages with input and output pipeline registers lets synthesis map them directly into hardened FPGA DSP blocks at 100–300MHz.',
          topics: [
            'Qm.n fixed-point representation, dynamic range, and bit-growth rules',
            'Truncation DC bias vs round-half-up and convergent rounding',
            'Overflow saturation logic after bit shifts',
            'Mapping pipelined signed MACs to FPGA DSP slices (SB_MAC16 / DSP48E1)',
            'Transposed-form FIR filter architecture for high Fmax',
          ],
          snippet: {
            lang: 'verilog',
            code: `// Pipelined Q1.15 * Q1.15 -> Q1.15 multiply with half-up rounding
reg signed [31:0] prod;
always @(posedge clk) begin
  prod <= $signed(a) * $signed(b);
  y    <= (prod + 32'sd16384) >>> 15; // Arithmetic shift right preserves sign
end`,
            caption: 'Signed fixed-point Q1.15 multiplier with arithmetic right shift',
          },
          practice:
            'Implement an 8-tap transposed-form symmetric FIR low-pass filter in Q1.15 fixed-point, feed it a mixed low+high frequency sine wave generated in Python, and verify stopband attenuation matches NumPy.',
        },
        {
          id: 'reset-bridges-and-clock-trees',
          title: 'Reset synchronizers and FPGA clocking discipline',
          summary:
            'An external reset button released asynchronously can exit reset right on a clock edge, releasing half your FSM flip-flops one cycle before the other half and wedging the chip. A reset synchronizer (async assert, sync deassert) holds the internal reset low immediately when pressed, then releases it cleanly aligned to posedge clk. Similarly, always route clocks through dedicated PLLs/MMCMs and global clock buffers rather than LUT fabric to avoid uncontrolled clock skew and hold-time failures.',
          topics: [
            'Async-assert, sync-deassert 2-flop reset bridge',
            'Why partial resets save routing congestion on datapath registers',
            'FPGA PLL/MMCM instantiation and lock-signal gating of system reset',
            'Global clock networks vs local LUT routing skew',
            'Hold-time violations caused by gated or rippled clocks',
          ],
          snippet: {
            lang: 'verilog',
            code: `// Async-assert, sync-deassert active-low reset synchronizer
module reset_sync (
  input  wire clk, ext_rst_n,
  output wire rst_n
);
  reg [1:0] pipe;
  always @(posedge clk or negedge ext_rst_n) begin
    if (!ext_rst_n) pipe <= 2'b00;
    else            pipe <= {pipe[0], 1'b1};
  end
  assign rst_n = pipe[1];
endmodule`,
            caption: 'Standard 2-flop reset bridge preventing asynchronous reset release races',
          },
          practice:
            'Add a reset_sync bridge gated by a PLL lock signal to your UART + VGA top module and simulate releasing ext_rst_n at arbitrary sub-cycle offsets to confirm clean synchronized startup.',
        },
        {
          id: 'verilator-cpp-cosimulation',
          title: 'High-speed C++ cosimulation with Verilator',
          summary:
            'Event-driven simulators like Icarus Verilog become painfully slow when simulating millions of cycles for a full VGA frame or booting a RISC-V C program. Verilator compiles synthesizable Verilog into optimized multi-threaded C++ models that execute 10x–100x faster, letting you attach real SDL2 windows to your VGA pins, run golden C reference models cycle-by-cycle, and dump FST traces only when an assertion triggers. Note that Verilator is a 2-state cycle-accurate simulator—so keep Icarus or XSim around for 4-state x-propagation checks.',
          topics: [
            'Verilator workflow: verilator --cc --exe --build --trace -Wall',
            'Writing C++ main harnesses driving clk, eval(), and VerilatedVcdC/FstC',
            'Rendering live VGA output from Verilog into an SDL2 window in real time',
            '2-state vs 4-state simulation differences (--x-initial unique)',
            'Using Verilator coverage (--coverage) to spot untested RTL branches',
          ],
          snippet: {
            lang: 'bash',
            code: `# Compile Verilog + C++ harness into a fast native binary with FST tracing
verilator -Wall --cc --exe --build --trace-fst \\
  --top-module vga_top rtl/vga_top.v sim/sim_main.cpp
./obj_dir/Vvga_top`,
            caption: 'Building a native Verilator C++ cosimulation binary',
          },
          practice:
            'Wrap your VGA or UART RTL in a Verilator C++ harness that simulates 500,000 cycles in under one second, writes out a PPM screenshot of a rendered frame, and checks every byte against a C reference.',
        },
      ],
    },
    {
      level: 'expert',
      title: 'Timing closure, bus fabrics, formal proofs, and RISC-V silicon',
      goal: 'Close static timing, inspect synthesized netlists, formally prove RTL properties, and deploy a full RISC-V SoC onto an FPGA.',
      checkpoint:
        'Synthesize a pipelined RV32I RISC-V SoC with Wishbone/AXI-Lite RAM, GPIO, and UART running compiled C code on a real FPGA (or Verilator + Yosys gate-level sim), accompanied by SymbiYosys formal proofs of its core FIFO/bus interfaces.',
      lessons: [
        {
          id: 'static-timing-analysis',
          title: 'Static Timing Analysis (STA) and constraints',
          summary:
            'A circuit that passes simulation can still fail randomly on a real FPGA if combinational delay exceeds the clock period (setup violation) or changes too soon after the clock edge (hold violation). Static Timing Analysis computes worst-case arrival times across every launch-to-capture flip-flop path against your clock constraint (create_clock in SDC/XDC or --freq in nextpnr). Reading the critical-path report reveals the exact LUT chain to pipeline, rebalance, or re-encode to reach your target Fmax.',
          topics: [
            'Setup time (T_clk >= T_clk2q + T_comb + T_setup - T_skew) and hold time',
            'Reading nextpnr and Vivado worst negative slack (WNS) critical paths',
            'Pin constraints (.pcf / .lpf / .xdc) and I/O standard declarations',
            'SDC timing exceptions: set_false_path (CDC/reset) and set_multicycle_path',
            'Strategies for closing timing: pipelining, register duplication for high fanout',
          ],
          practice:
            'Synthesize an unpipelined 32-bit multiplier or ALU on iCE40/ECP5 via Yosys + nextpnr, record the critical path and Fmax, then insert one pipeline register stage and measure the Fmax speedup.',
        },
        {
          id: 'yosys-synthesis-internals',
          title: 'Synthesis internals and inspecting netlists in Yosys',
          summary:
            'Writing fast, area-efficient RTL requires seeing the gates your Verilog actually builds. Yosys lowers Verilog into RTLIL, optimizes muxes and state machines, infers BRAMs and DSPs, and maps logic to target FPGA LUTs via ABC. Running yosys stat and show on a single module immediately exposes bloated dividers, unintended priority mux chains, or flip-flops that failed to pack into block RAM.',
          topics: [
            'Yosys synthesis pipeline: proc, opt, fsm, memory, techmap, abc',
            'Reading resource utilization tables (LUT4, DFF, CARRY, BRAM, DSP)',
            'Visualizing RTLIL vs post-techmap schematics with yosys show',
            'Why `/` and `%` by non-powers-of-two explode LUT counts',
            'Post-synthesis gate-level simulation to verify synthesis equivalence',
          ],
          snippet: {
            lang: 'bash',
            code: `# Inspect inferred resources and gate-level netlist for an iCE40 target
yosys -p "read_verilog -formal uart_tx.v; synth_ice40 -top uart_tx; stat"`,
            caption: 'Checking LUT, flip-flop, and BRAM utilization with Yosys',
          },
          practice:
            'Run Yosys synth_ice40 + stat on two versions of a 16-entry priority arbiter (nested if-else vs balanced tree) and compare LUT4 counts and maximum logic depth.',
        },
        {
          id: 'wishbone-and-axi-lite-buses',
          title: 'On-chip interconnects: Wishbone and AXI4-Lite',
          summary:
            'Real SoCs wire a CPU, SRAM, UART, SPI, and GPIO together through a standardized memory-mapped bus rather than ad-hoc wires. Wishbone is lightweight and popular in open-source RISC-V cores (CYC, STB, WE, ADR, DAT, ACK), while AXI4-Lite splits read/write address, data, and response into five independent valid/ready channels used across Xilinx/AMD and ARM ecosystems. The cardinal interconnect rule is enforcing strict address decoding so at most one slave drives read data and every unmapped address still returns a clean ACK/error rather than hanging the CPU forever.',
          topics: [
            'Wishbone B4 classic vs pipelined bus signals (CYC, STB, WE, SEL, ACK)',
            'AXI4-Lite five channels (AW, W, B, AR, R) and independent handshakes',
            'Address decoding, memory maps, and byte-lane write strobes (WSTRB)',
            'Multi-master round-robin and fixed-priority bus arbitration',
            'Preventing deadlocks on unmapped address accesses',
          ],
          practice:
            'Build a 1-master, 3-slave Wishbone or AXI4-Lite crossbar connecting a BRAM, a GPIO LED/switch peripheral, and your UART register block, and verify zero-wait-state and multi-cycle slave reads.',
        },
        {
          id: 'pipelined-riscv-core',
          title: 'Designing a pipelined RV32I RISC-V processor',
          summary:
            'Building a working RV32I RISC-V processor in Verilog turns computer architecture from textbook diagrams into real silicon you can program with gcc. Start with a clean single-cycle or multi-cycle RV32I core passing the official riscv-tests ISA suite, then split it into 5 pipeline stages (IF, ID, EX, MEM, WB) with EX-to-EX and MEM-to-EX forwarding paths, a 1-cycle load-use hazard stall, and branch flush logic. The hardest subtle bugs live in x0 hardwired-to-zero forwarding (never forward a write destined for register x0!) and misaligned/signed byte loads.',
          topics: [
            'RV32I instruction formats (R, I, S, B, U, J) and immediate decoding',
            'Register file with hardwired x0 = 0 and write-before-read bypass',
            '5-stage pipeline registers, forwarding muxes, and load-use bubble insertion',
            'Control hazards: static branch-not-taken flush vs simple BTB prediction',
            'Compiling bare-metal C with riscv32-unknown-elf-gcc and loading via $readmemh',
          ],
          practice:
            'Implement the RV32I immediate generator, ALU, and forwarding unit, then run a compiled C program (such as Fibonacci or UART "Hello") on your core in Verilator and confirm identical register traces against a golden ISA simulator.',
        },
        {
          id: 'formal-verification-symbiyosys',
          title: 'Formal verification with SymbiYosys (BMC & induction)',
          summary:
            'Simulation only tests the input sequences you think to write; formal verification mathematically proves properties over EVERY possible input sequence using SMT solvers. With open-source SymbiYosys (sby) and `ifdef FORMAL blocks inside your Verilog, you declare assumptions about legal inputs (assume), safety invariants (assert), and reachability checks (cover). Always write cover() statements alongside assert()—over-constrained assumptions can make a buggy design pass vacuously by prohibiting all interesting states.',
          topics: [
            'Bounded Model Checking (BMC) vs k-induction (prove) vs cover modes',
            'Formal past-value tracking ($past, f_past_valid) to guard cycle 0',
            'Writing formal contracts for valid/ready handshakes, FIFOs, and arbiters',
            'Spotting vacuous passes with cover() reachability traces',
            'Inspecting counterexample VCD traces generated by sby on failure',
          ],
          snippet: {
            lang: 'verilog',
            code: '`ifdef FORMAL\n  reg f_past_valid = 1\'b0;\n  always @(posedge clk) f_past_valid <= 1\'b1;\n  always @(posedge clk) if (f_past_valid) begin\n    if ($past(rst)) assert(count == 0);\n    assert(count <= MAX_VAL);\n  end\n`endif',
            caption: 'Guarding $past() with f_past_valid in a SymbiYosys formal block',
          },
          practice:
            'Write a SymbiYosys formal proof for your synchronous FIFO verifying that two arbitrary tracked bytes written sequentially always emerge in exact order and count never overflows or underflows.',
        },
        {
          id: 'fpga-bringup-and-ila-debug',
          title: 'FPGA bitstream bring-up and on-chip logic analyzers',
          summary:
            'When a design passes simulation and formal checks yet misbehaves on a physical board, the culprit is usually pin constraints, clock frequency mismatch, active-low vs active-high board resets, or external signal integrity. Bring up boards incrementally: blink an LED to prove clock + bitstream, echo UART bytes to prove I/O voltage standards, and embed a lightweight on-chip logic analyzer (like Xilinx ILA or an open-source UART trigger capture core) to inspect internal bus states at full hardware speed.',
          topics: [
            'Open-source FPGA flows (iCE40/ECP5/Gowin with Apicula) vs Vivado/Quartus',
            'Checking schematic active-low buttons/LEDs and bank I/O voltage (LVCMOS33)',
            'On-chip debugging with Integrated Logic Analyzers and UART register peeks',
            'Programming volatile SRAM vs persistent SPI configuration flash',
            'Diagnosing metastable board glitches and power-rail brownouts',
          ],
          practice:
            'Deploy your UART or RISC-V design onto an iCE40, Tang Nano, or Artix-7 board (or generate a complete verified bitstream via nextpnr), checking every pin constraint against the board schematic.',
        },
      ],
    },
  ],
  projects: [
    {
      id: 'verilog-debounced-hex-counter',
      title: 'Debounced 7-Segment Stopwatch & Reaction Timer (FPGA)',
      level: 'foundation',
      pitch:
        'Build a real FPGA stopwatch and human reaction-time meter driving multiplexed 7-segment displays from debounced physical buttons. It combines clock-enable dividers, BCD counters, edge detectors, and pin constraints on real hardware.',
      skills: ['clock-enable dividers', 'switch debouncing', 'BCD counters', '7-segment multiplexing'],
      milestones: [
        'Implement a 1kHz display mux + 100Hz stopwatch tick generator using clock enables on one master clock.',
        'Add 2-flop synchronizers and 10ms debouncers for Start/Stop and Reset pushbuttons.',
        'Verify rollover from 99.99s to 00.00s in Icarus Verilog and synthesize onto an iCE40 or Artix-7 board.',
      ],
      stretch: 'Add an LFSR pseudo-random delay generator for a millisecond-accurate reaction-time game mode.',
    },
    {
      id: 'verilog-param-alu-testbench',
      title: 'Parameterized 32-Bit RISC ALU with Randomized Verification',
      level: 'foundation',
      pitch:
        'Design a combinational 32-bit ALU supporting add, subtract, logical/arithmetic shifts, signed/unsigned comparisons, and bitwise ops with zero/overflow flags. Back it with a self-checking randomized testbench testing edge cases like INT_MIN.',
      skills: ['combinational RTL', 'signed vs unsigned math', 'barrel shifters', 'self-checking testbenches'],
      milestones: [
        'Implement all 10 RV32I ALU operations cleanly inside a latch-free always @(*) block.',
        'Generate signed overflow, carry, negative, and zero status flags accurately.',
        'Run 10,000 randomized vectors plus corner cases in Icarus Verilog and inspect Yosys LUT area.',
      ],
      stretch: 'Add a pipelined radix-4 Booth multiplier unit alongside the single-cycle ALU.',
    },
    {
      id: 'verilog-pwm-rgb-ws2812',
      title: 'Hardware WS2812B Addressable LED & PWM Controller (FPGA)',
      level: 'foundation',
      pitch:
        'Drive a strip of WS2812B NeoPixels directly from an FPGA pin using cycle-accurate nanosecond timing FSMs and a BRAM color frame buffer. Real-time hardware waveform generation shows why FPGAs shine at strict sub-microsecond protocols.',
      skills: ['sub-microsecond FSMs', 'BRAM framebuffer', 'PWM dimming', 'oscilloscope verification'],
      milestones: [
        'Build the T0H/T1H/reset pulse timing FSM parameterized by board clock frequency.',
        'Stream 24-bit GRB color data sequentially out of a dual-port BRAM supporting 64+ LEDs.',
        'Verify bit waveforms in GTKWave and light a real LED strip from an FPGA board.',
      ],
      stretch: 'Add a hardware HSV-to-RGB rainbow animation engine updating the BRAM during the 50µs latch window.',
    },
    {
      id: 'verilog-uart-command-shell',
      title: 'FPGA Hardware UART Transceiver & Memory Peek/Poke Console',
      level: 'core',
      pitch:
        'Create a rock-solid 115200-baud UART TX/RX core paired with synchronous FIFOs and a hardware ASCII command parser. It lets your laptop read and write onboard LEDs, switches, and BRAM registers over a serial terminal without any CPU.',
      skills: ['UART TX/RX FSM', 'synchronous FIFOs', 'mid-bit oversampling', 'FPGA board I/O'],
      milestones: [
        'Implement valid/ready UART TX and mid-bit-sampled UART RX with loopback simulation.',
        'Buffer TX and RX through 64-byte BRAM-backed synchronous FIFOs to handle burst traffic.',
        'Add an ASCII hex command FSM ("W 01 FF", "R 01") and interact live over picocom on real FPGA hardware.',
      ],
      stretch: 'Add automatic baud-rate detection by measuring the width of an incoming 0x55 (\'U\') calibration byte.',
    },
    {
      id: 'verilog-vga-pong-sprites',
      title: 'FPGA 640×480 VGA Pong & Hardware Tilemap Engine',
      level: 'core',
      pitch:
        'Drive a physical VGA monitor (plus a live Verilator SDL2 desktop preview) directly from FPGA logic with hardware paddles and bouncing ball physics. Score digits render directly from an 8×8 font ROM with zero framebuffer RAM required.',
      skills: ['VGA 640x480 timing', 'font ROM rendering', 'real-time collision FSM', 'Verilator SDL2'],
      milestones: [
        'Verify exact 800×525 timing, HSYNC/VSYNC polarity, and blanking RGB zeroing at 25MHz.',
        'Build a live Verilator + SDL2 C++ harness to render 60fps frames on your desktop before flashing.',
        'Add debounced button/rotary-encoder paddle inputs, collision physics, and 7-segment/on-screen score display.',
      ],
      stretch: 'Add a dual-port BRAM 80×30 text console driven by your UART RX core so your FPGA acts as a hardware VT100 terminal.',
    },
    {
      id: 'verilog-spi-oled-driver',
      title: 'Hardware SPI Master & SSD1306/ST7789 Display Engine (FPGA)',
      level: 'core',
      pitch:
        'Initialize and refresh an SPI OLED or IPS color LCD entirely in synthesizable Verilog without a microcontroller. The design combines a ROM-driven initialization sequencer, an SPI Mode 0 master, and a dual-port BRAM framebuffer.',
      skills: ['SPI Mode 0 master', 'ROM sequencer FSM', 'dual-port BRAM', 'hardware display bring-up'],
      milestones: [
        'Build a parameterized SPI master supporting configurable SCLK divider and DC/CS control.',
        'Store the display power-on command sequence in a `$readmemh` ROM executed automatically after reset.',
        'Stream framebuffer pixels continuously to real display hardware and verify SCLK/MOSI on a logic analyzer.',
      ],
      stretch: 'Expose the framebuffer over UART or Wishbone so an external host or soft CPU can draw graphics.',
    },
    {
      id: 'verilog-async-fifo-formal',
      title: 'Formally Verified Dual-Clock Asynchronous FIFO',
      level: 'advanced',
      pitch:
        'Implement a production-grade Gray-coded asynchronous FIFO crossing arbitrary unrelated clock domains safely. Verify it with both Verilator randomized skewed-clock stress tests and mathematical SymbiYosys formal proofs.',
      skills: ['clock domain crossing', 'Gray-code pointers', 'SymbiYosys formal', 'BRAM dual-port'],
      milestones: [
        'Implement Cummings’ dual-clock FIFO architecture with separate 2-flop Gray pointer synchronizers.',
        'Write SymbiYosys BMC + k-induction proofs guaranteeing no overflow, underflow, or byte reordering.',
        'Stress-test across skewed frequency ratios (e.g., 19MHz↔71MHz) in Verilator with zero data loss.',
      ],
      stretch: 'Add almost-full / almost-empty programmable watermark outputs and prove them formally too.',
    },
    {
      id: 'verilog-i2s-audio-synth',
      title: 'FPGA Polyphonic DDS Audio Synthesizer with I2S DAC & FIR Filter',
      level: 'advanced',
      pitch:
        'Synthesize real-time musical chords on an FPGA using phase-accumulator Direct Digital Synthesis (DDS) and sine/sawtooth wavetable ROMs. Shape the tone through a pipelined fixed-point FIR low-pass filter feeding an I2S stereo DAC (PCM5102A).',
      skills: ['DDS phase accumulators', 'fixed-point FIR DSP', 'I2S serial audio', 'pipelining'],
      milestones: [
        'Implement a 4-voice DDS oscillator bank driven by UART MIDI/keyboard notes.',
        'Add a pipelined Q1.15 16-tap FIR low-pass filter inferring FPGA DSP blocks.',
        'Stream 48kHz 16-bit stereo samples over I2S to a PCM5102A DAC (or PWM audio filter) on real hardware.',
      ],
      stretch: 'Add an ADSR envelope generator FSM per voice and a VGA real-time oscilloscope waveform display.',
    },
    {
      id: 'verilog-sha256-accelerator',
      title: 'Pipelined Hardware SHA-256 Cryptographic Accelerator',
      level: 'advanced',
      pitch:
        'Translate the NIST FIPS 180-4 SHA-256 compression function into a clean, valid/ready-handshaked hardware accelerator with message-schedule expansion. Verify its digests bit-for-bit against OpenSSL and Python hashlib in Verilator.',
      skills: ['datapath/control split', 'valid/ready handshakes', 'NIST SHA-256', 'timing optimization'],
      milestones: [
        'Implement the 64-round iterative SHA-256 message schedule and compression datapath with ROM round constants.',
        'Verify single-block and multi-block padded messages against Python hashlib in Verilator.',
        'Synthesize for iCE40/Artix-7, analyze the critical adder chain, and apply carry-save or pipeline optimizations.',
      ],
      stretch: 'Wrap the core behind an AXI4-Lite or Wishbone slave interface so a soft CPU can offload hashing.',
    },
    {
      id: 'verilog-riscv-fpga-soc',
      title: 'Pipelined RV32I RISC-V Soft Core & SoC Running C on an FPGA',
      level: 'expert',
      pitch:
        'Design a 5-stage pipelined RV32I RISC-V processor with data forwarding, hazard detection, Wishbone bus interconnect, BRAM memory, GPIO, and UART. Compile real bare-metal C programs with riscv32-unknown-elf-gcc and boot them on physical FPGA silicon.',
      skills: ['RV32I microarchitecture', 'pipeline forwarding & stalls', 'Wishbone SoC bus', 'bare-metal RISC-V C'],
      milestones: [
        'Pass the full rv32ui official ISA test suite on your 5-stage pipelined core in Verilator.',
        'Attach BRAM instruction/data memory, GPIO LEDs, and your UART TX/RX via a memory-mapped bus.',
        'Compile a bare-metal C monitor/game (e.g., interactive UART Mandelbrot or Pong) and run it on a real FPGA board.',
      ],
      stretch: 'Add the RV32M multiply/divide extension, direct-mapped L1 instruction cache, and timer interrupts (CLINT).',
    },
  ],
  books: [
    {
      title: 'Digital Design and Computer Architecture (RISC-V Edition)',
      kind: 'book',
      author: 'Sarah L. Harris & David Harris',
      note: 'Superb progression from Boolean gates and Verilog RTL straight into single-cycle and pipelined RISC-V processors.',
    },
    {
      title: 'FPGA Prototyping by Verilog Examples (2nd Edition)',
      kind: 'book',
      author: 'Pong P. Chu',
      note: 'Hands-on gold standard for real synthesizable UART, SPI, I2C, VGA, and SoC peripherals.',
    },
    {
      title: 'Verilog by Example: A Concise Introduction for FPGA Design',
      kind: 'book',
      author: 'Blaine C. Readler',
      note: 'Short, focused manual on clean synthesizable idioms without simulation-only clutter.',
    },
  ],
  resources: [
    {
      title: 'HDLBits — Verilog Practice Problems',
      kind: 'practice',
      url: 'https://hdlbits.01xz.net/',
      free: true,
      note: 'Over 180 interactive Verilog exercises with instant automated waveform verification in the browser.',
    },
    {
      title: 'ZipCPU Blog (FPGA Design & Formal Verification)',
      kind: 'article',
      url: 'https://zipcpu.com/',
      free: true,
      note: 'Deep, practical guides on Verilog skid buffers, formal proofs with SymbiYosys, Wishbone/AXI, and CDC.',
    },
    {
      title: 'Verilator Official Documentation',
      kind: 'docs',
      url: 'https://verilator.org/',
      free: true,
      note: 'Fast open-source Verilog/SystemVerilog linter and C++ cycle-accurate simulator.',
    },
    {
      title: 'Yosys Open SYnthesis Suite',
      kind: 'docs',
      url: 'https://yosyshq.net/yosys/',
      free: true,
      note: 'Open-source RTL synthesis framework targeting iCE40, ECP5, Gowin, and formal verification.',
    },
    {
      title: 'Sunburst Design Papers (Clifford Cummings)',
      kind: 'article',
      url: 'http://www.sunburst-design.com/papers/',
      free: true,
      note: 'Essential industry papers on non-blocking assignments, FSM styles, and Gray-coded asynchronous FIFOs.',
    },
  ],
  related: ['systemverilog', 'vhdl', 'c'],
}
