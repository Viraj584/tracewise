import type { Language } from '../schema'

export const language: Language = {
  id: 'vhdl',
  name: 'VHDL',
  family: 'hardware',
  year: 1983,
  creators: 'US Department of Defense VHSIC Program (Intermetrics, IBM, Texas Instruments)',
  paradigms: ['hardware description', 'concurrent', 'strongly typed', 'RTL'],
  typing: 'static, very strong, explicit conversions',
  usedFor: ['aerospace & defense FPGAs', 'safety-critical ASIC/FPGA RTL', 'telecom hardware', 'European silicon & research'],
  tagline: 'Catch width, sign, and interface bugs at compile time with an Ada-inspired hardware description language trusted in safety-critical FPGAs.',
  hello: {
    lang: 'vhdl',
    code: `library ieee;
use ieee.std_logic_1164.all;

entity hello is
end entity hello;

architecture sim of hello is
begin
  process
  begin
    report "Hello from VHDL!";
    wait;
  end process;
end architecture sim;`,
    caption: 'Minimal VHDL simulation entity and architecture',
  },
  visual: 'logic-gates',
  stages: [
    {
      level: 'foundation',
      title: 'Entities, architectures, and strong hardware typing',
      goal: 'Describe combinational and clocked digital hardware cleanly using IEEE std_logic_1164 and numeric_std without implicit type bugs.',
      checkpoint:
        'Build and simulate a generic-width ALU and synchronous up/down counter in GHDL + GTKWave using only standard ieee.numeric_std types and zero compiler warnings.',
      lessons: [
        {
          id: 'entity-architecture-and-std-logic',
          title: 'Entities, architectures, and 9-value std_logic',
          summary:
            'VHDL strictly separates a module’s external pins (the entity) from its internal circuit implementation (the architecture), allowing multiple architectures—behavioral, structural, or optimized—to share one verified interface. Every physical wire uses std_logic from ieee.std_logic_1164, a 9-value resolved type (\'U\', \'X\', \'0\', \'1\', \'Z\', \'W\', \'L\', \'H\', \'-\') that explicitly distinguishes uninitialized power-on signals (\'U\') from multi-driver bus contention (\'X\'). Never use raw bit or bit_vector on top-level ports if you want realistic simulation of reset and tristate faults.',
          topics: [
            'Library/use clauses, entity port lists, and architecture bodies',
            '9-value std_logic system (\'U\', \'X\', \'0\', \'1\', \'Z\') and resolution functions',
            'Concurrent signal assignments (<=), when-else, and with-select',
            'downto vs to bit-vector indexing convention (always prefer N-1 downto 0)',
            'Direct entity instantiation (entity work.my_mod) vs legacy component declarations',
          ],
          snippet: {
            lang: 'vhdl',
            code: `library ieee;
use ieee.std_logic_1164.all;

entity mux2 is
  generic (WIDTH : positive := 8);
  port (
    a, b : in  std_logic_vector(WIDTH - 1 downto 0);
    sel  : in  std_logic;
    y    : out std_logic_vector(WIDTH - 1 downto 0)
  );
end entity mux2;

architecture rtl of mux2 is
begin
  y <= b when sel = '1' else a;
end architecture rtl;`,
            caption: 'Generic combinational 2:1 multiplexer in clean VHDL',
          },
          practice:
            'Write a 4:1 multiplexer built structurally by instantiating three mux2 units via `entity work.mux2(rtl)` and simulate all select inputs in GHDL.',
        },
        {
          id: 'numeric-std-and-strong-typing',
          title: 'Strict typing and ieee.numeric_std arithmetic',
          summary:
            'Unlike Verilog, VHDL refuses to silently add a 4-bit vector to an 8-bit vector or guess whether a bus is signed or unsigned—the compiler forces you to state your arithmetic intent explicitly. Always use the IEEE standard `ieee.numeric_std` package (`unsigned` and `signed` types) with `resize()`, `to_unsigned()`, and `to_integer()` rather than obsolete non-standard `std_logic_arith` or `std_logic_unsigned` libraries. Treating ports as `std_logic_vector` at chip boundaries while doing internal math in `unsigned`/`signed` catches whole classes of sign-extension bugs before simulation even runs.',
          topics: [
            'Why ieee.numeric_std replaces deprecated std_logic_arith/std_logic_unsigned',
            'Explicit type casts: unsigned(slv), std_logic_vector(u), to_integer(u)',
            'Bit-width preservation on + and -, and explicit resize() for carry-out',
            'Integer ranges (integer range 0 to 255) and natural/positive subtypes',
            'Aggregates: (others => \'0\') and named slice assignments',
          ],
          snippet: {
            lang: 'vhdl',
            code: `library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;
-- Inside architecture: 9-bit sum capturing carry-out explicitly
signal sum_ext : unsigned(8 downto 0);
begin
  sum_ext <= resize(unsigned(a), 9) + resize(unsigned(b), 9);
  sum     <= std_logic_vector(sum_ext(7 downto 0));
  cout    <= sum_ext(8);`,
            caption: 'Explicit carry-out capture with ieee.numeric_std resize()',
          },
          practice:
            'Implement an 8-bit signed saturating adder/subtractor using ieee.numeric_std `signed` and `resize(..., 9)` that clamps overflow cleanly to -128..+127.',
        },
        {
          id: 'signals-vs-variables-in-processes',
          title: 'Processes, signals vs variables, and latch prevention',
          summary:
            'Inside a VHDL `process`, understanding `signal` (`<=`) versus `variable` (`:=`) is essential. Signals schedule updates for the next simulation delta cycle (matching real wires and flip-flops), whereas variables update immediately in place within that process execution—great for intermediate combinational math or loop accumulators, dangerous if read before being assigned inside a clocked process (which infers unexpected registers). In combinational processes, use VHDL-2008 `process(all)` and assign defaults to every output at the top to guarantee zero inferred latches.',
          topics: [
            'Delta-cycle scheduled signal updates (<=) vs immediate variable updates (:=)',
            'Combinational process sensitivity lists and VHDL-2008 process(all)',
            'How incomplete if/case branches infer transparent latches',
            'When variables simplify combinational bit-counting or CRC loops cleanly',
            'Avoiding accidental shared variables in synthesizable RTL',
          ],
          snippet: {
            lang: 'vhdl',
            code: `process(all)
  variable tmp : unsigned(7 downto 0);
begin
  result <= (others => '0'); -- Prevent latches on all paths
  case op is
    when "00"   => tmp := unsigned(a) + unsigned(b);
    when "01"   => tmp := unsigned(a) - unsigned(b);
    when "10"   => tmp := unsigned(a and b);
    when others => tmp := unsigned(a xor b);
  end case;
  result <= std_logic_vector(tmp);
end process;`,
            caption: 'Latch-free combinational process using VHDL-2008 process(all)',
          },
          practice:
            'Write a combinational 16-bit population-count (count set bits) module using a `for` loop and an intermediate `variable`, then verify all boundary inputs in GHDL.',
        },
        {
          id: 'clocked-processes-and-resets',
          title: 'Clocked processes, rising_edge, and reset styles',
          summary:
            'Synchronous flip-flops are inferred from a process sensitive to the clock (and optionally an async reset) guarded by `if rising_edge(clk) then`. Prefer `rising_edge(clk)` over legacy `clk\'event and clk = \'1\'` because it cleanly ignores spurious \'U\'→\'1\' or \'H\'→\'1\' transitions during simulation startup. On modern FPGAs, synchronous resets inside `rising_edge(clk)` map cleanly onto dedicated register control sets and avoid high-fanout asynchronous reset recovery timing issues.',
          topics: [
            'rising_edge(clk) vs legacy clk\'event semantics',
            'Synchronous reset vs asynchronous active-low reset templates',
            'Clock-enable gating inside rising_edge(clk)',
            'Why every signal assigned inside rising_edge(clk) becomes a flip-flop',
            'Reading output ports directly in VHDL-2008 (vs internal copy signals in VHDL-93)',
          ],
          snippet: {
            lang: 'vhdl',
            code: `process(clk)
begin
  if rising_edge(clk) then
    if rst = '1' then
      cnt <= (others => '0');
    elsif en = '1' then
      cnt <= cnt + 1;
    end if;
  end if;
end process;`,
            caption: 'Idiomatic synchronous-reset enabled counter using rising_edge(clk)',
          },
          practice:
            'Implement an 8-bit loadable up/down counter with terminal-count strobe (`tc`) and synchronous reset, verifying wraparound in both directions.',
        },
        {
          id: 'generics-records-and-generate',
          title: 'Generics, custom types, records, and generate loops',
          summary:
            'VHDL’s rich type system lets you bundle whole buses—like AXI-Stream or UART interfaces—into named `record` types declared in a shared `package`, slashing port-list clutter and eliminating signal-order mistakes. Combined with `generic` parameters, unconstrained array ports, and `for ... generate` / `if ... generate` structural loops, you can architect clean, parameterized FPGA IP libraries that read like formal hardware specifications.',
          topics: [
            'Packages and package bodies for shared constants, types, and pure functions',
            'Record types for grouping related bus signals (data, valid, last)',
            'Enumerated types for readable state machines and opcodes',
            'for-generate and if-generate structural hardware elaboration',
            'Attributes: \'length, \'range, \'high, \'low for width-agnostic code',
          ],
          snippet: {
            lang: 'vhdl',
            code: `package bus_pkg is
  type byte_stream_t is record
    data  : std_logic_vector(7 downto 0);
    valid : std_logic;
    last  : std_logic;
  end record;
  constant STREAM_IDLE : byte_stream_t := (data => (others => '0'), valid => '0', last => '0');
end package bus_pkg;`,
            caption: 'Grouping bus signals cleanly in a reusable VHDL package record',
          },
          practice:
            'Create a package defining a parameterized fixed-size shift-register chain using `for ... generate` and a `record` stream interface, then test it at depths 4 and 16.',
        },
        {
          id: 'ghdl-simulation-and-assertions',
          title: 'Self-checking testbenches with GHDL and assertions',
          summary:
            'GHDL is a fast, open-source VHDL-2008 compiler and simulator that runs natively on Linux and integrates cleanly with GTKWave and Yosys. A disciplined VHDL testbench drives clocks and resets, checks every expected output with `assert ... report ... severity failure;`, and halts cleanly using `std.env.stop` (VHDL-2008) rather than spinning forever. Always compile with `--std=08` and enable `-Wall` so GHDL flags unused signals and missing sensitivity entries immediately.',
          topics: [
            'GHDL workflow: ghdl -a --std=08, ghdl -e, ghdl -r --wave=out.ghw',
            'Self-checking assert/report with severity note, warning, error, failure',
            'Clean simulation termination using use std.env.stop;',
            'Using procedures inside testbenches for bus transactions (uart_send, spi_xfer)',
            'Inspecting enumerated state names directly in GTKWave via .ghw waves',
          ],
          snippet: {
            lang: 'bash',
            code: `# Analyze, elaborate, and run a VHDL-2008 testbench with GHDL
ghdl -a --std=08 counter.vhd tb_counter.vhd
ghdl -e --std=08 tb_counter
ghdl -r --std=08 tb_counter --wave=counter.ghw --assert-level=error`,
            caption: 'Running a self-checking VHDL-2008 simulation with GHDL',
          },
          practice:
            'Write a self-checking testbench with a reusable `tick(n)` procedure and `assert ... severity failure` checks for your ALU, dumping a `.ghw` waveform and inspecting enumerated states in GTKWave.',
        },
      ],
    },
    {
      level: 'core',
      title: 'FSMs, BRAMs, and real FPGA hardware peripherals',
      goal: 'Build enumerated finite state machines, inferred dual-port Block RAMs, UART, SPI, and VGA controllers that synthesize onto physical FPGAs.',
      checkpoint:
        'Synthesize a UART-to-BRAM command controller and 640×480 VGA display engine using GHDL + Yosys (ghdl-yosys-plugin) or Vivado, passing self-checking simulations and real-board pin constraints.',
      lessons: [
        {
          id: 'enumerated-fsms-in-vhdl',
          title: 'Enumerated FSMs and single- vs two-process styles',
          summary:
            'Enumerated types (`type state_t is (S_IDLE, S_START, S_DATA, S_STOP)`) make VHDL state machines self-documenting and let GTKWave display human-readable state names directly on the waveform. Many senior VHDL engineers prefer the single-clocked-process style (everything inside `if rising_edge(clk)`), which guarantees glitch-free registered outputs and makes accidental latch inference impossible; use two-process FSMs only when zero-cycle Mealy response is genuinely required.',
          topics: [
            'Custom enumerated state types and synthesis encoding attributes (fsm_encoding)',
            'Single-process registered FSM vs two-process combinational/sequential FSM',
            'Using `when others => state <= S_IDLE` for fault recovery',
            'Combining control FSMs with datapath counters cleanly',
            'Preventing off-by-one latency bugs on registered Moore outputs',
          ],
          snippet: {
            lang: 'vhdl',
            code: `type state_t is (S_IDLE, S_SHIFT, S_DONE);
signal state : state_t := S_IDLE;
-- Inside rising_edge(clk):
case state is
  when S_IDLE  => if start = '1' then state <= S_SHIFT; end if;
  when S_SHIFT => if bit_cnt = 7 then state <= S_DONE;  end if;
  when S_DONE  =>                     state <= S_IDLE;
end case;`,
            caption: 'Self-documenting enumerated single-process FSM in VHDL',
          },
          practice:
            'Implement an SPI or sequence-detector FSM in both single-process and two-process styles, simulate both with GHDL, and verify waveform state names in GTKWave.',
        },
        {
          id: 'synchronizers-debouncers-and-pwm',
          title: 'Synchronizers, clock-enable ticks, and hardware PWM',
          summary:
            'Real buttons, switches, and external sensors are asynchronous to the FPGA clock and bounce mechanically for milliseconds. Pass every asynchronous input through a 2-flip-flop synchronizer, generate single-cycle millisecond or baud enable pulses using integer counters (`integer range 0 to MAX_CNT - 1`), and derive clean edge strobes without ever creating gated or divided clocks in logic fabric. Constraining integer counter ranges tightly prevents synthesis from building wasteful 32-bit adders.',
          topics: [
            'Constraining integer ranges to infer exact bit-width counters',
            'Single-cycle clock-enable strobe generators vs ripple clocks',
            '2-flip-flop synchronizer + saturating debounce counter',
            'Double-buffered glitch-free PWM period and duty registers',
            'Applying synthesis attributes (ASYNC_REG / keep) on synchronizer chains',
          ],
          practice:
            'Write a generic-frequency pushbutton debouncer + 8-bit PWM dimmer where two buttons step LED brightness up and down smoothly on an FPGA board.',
        },
        {
          id: 'inferred-bram-rom-and-fifo',
          title: 'Inferring Block RAM, ROM functions, and FIFOs',
          summary:
            'VHDL lets you initialize synthesis-time ROM tables cleanly using pure functions—for example computing a 256-entry sine lookup table with `ieee.math_real` at elaboration time—while inferring real FPGA Block RAM for larger memories. As in Verilog, Block RAM inference requires synchronous reads inside `rising_edge(clk)` and no reset clause on the memory array. Wrap a simple dual-port BRAM in a generic synchronous FIFO with `full`, `empty`, and `fill_count` outputs for clean inter-module buffering.',
          topics: [
            'Array-of-vectors memory declaration and synchronous BRAM inference rules',
            'Compile-time ROM generation using pure VHDL functions and ieee.math_real',
            'Read-first vs write-first vs no-change BRAM collision behavior',
            'Generic synchronous FIFO with power-of-two wraparound pointers',
            'Checking Vivado or GHDL+Yosys synthesis logs for BRAM utilization',
          ],
          snippet: {
            lang: 'vhdl',
            code: `type ram_t is array (0 to 2**ADDR_W - 1) of std_logic_vector(DATA_W - 1 downto 0);
signal ram : ram_t;
-- Inside architecture:
process(clk)
begin
  if rising_edge(clk) then
    if we = '1' then ram(to_integer(unsigned(waddr))) <= wdata; end if;
    rdata <= ram(to_integer(unsigned(raddr)));
  end if;
end process;`,
            caption: 'Synthesizable simple dual-port Block RAM in VHDL',
          },
          practice:
            'Write a pure VHDL function using `ieee.math_real` that generates a 256-sample 12-bit quarter-wave sine ROM at compile time, and verify the synthesized waveform in GHDL.',
        },
        {
          id: 'uart-transceiver-vhdl',
          title: 'Synthesizable UART TX/RX transceiver',
          summary:
            'A generic-baud UART transceiver gives your VHDL designs immediate visibility from any PC terminal. Parameterize `CLK_FREQ_HZ` and `BAUD_RATE` as generics, compute `CLKS_PER_BIT` as a constant, protect RX with a 2-flop synchronizer, and validate the start bit halfway through the first bit cell before shifting 8 LSB-first bits. Expose clean `data`/`valid`/`ready` ports so your UART drops straight into FIFOs, debug consoles, or a soft-core CPU.',
          topics: [
            'Generic CLK_FREQ_HZ and BAUD_RATE calculation with static assertion on baud error',
            'UART TX shift FSM with valid/ready handshake',
            'UART RX 2-flop synchronizer, start-bit midpoint check, and framing-error detection',
            'Loopback simulation with a testbench procedure sending arbitrary ASCII strings',
            'Testing real hardware loopback over USB-UART with picocom',
          ],
          snippet: {
            lang: 'vhdl',
            code: `constant CLKS_PER_BIT : positive := CLK_FREQ_HZ / BAUD_RATE;
constant HALF_BIT     : positive := CLKS_PER_BIT / 2;
-- Verify clock/baud ratio stays within 2% tolerance at elaboration time
assert abs(CLK_FREQ_HZ - CLKS_PER_BIT * BAUD_RATE) * 50 <= CLK_FREQ_HZ
  report "UART baud rate error exceeds 2%" severity failure;`,
            caption: 'Elaboration-time static assertion guarding UART baud-rate tolerance',
          },
          practice:
            'Implement `uart_tx` and `uart_rx` with generics for clock/baud, add a `severity failure` compile-time assert if baud error exceeds 2%, and echo characters live through a FIFO.',
        },
        {
          id: 'spi-and-i2c-vhdl',
          title: 'SPI and I2C peripheral controllers',
          summary:
            "Driving external flash, accelerometers, and displays in VHDL reinforces clean bus timing and bidirectional pin modeling. An SPI master uses a mode generic (`CPOL`, `CPHA`) and half-bit clock-enable ticks to shift data cleanly without dividing clocks, while an I2C master uses `'0'` and `'Z'` assignments on `inout std_logic` SDA/SCL lines with `to_x01()` normalization in simulation so `'H'` weak pull-ups read cleanly as `'1'`.",
          topics: [
            'Generic CPOL/CPHA SPI master with configurable clock divider',
            'Chip-select setup/hold guard cycles before and after SCLK bursts',
            'Open-drain I2C modeling (\'0\' vs \'Z\') and testbench weak pull-up (\'H\')',
            'Using to_x01() so simulated weak \'H\' pull-ups behave like \'1\'',
            'Checking slave ACK/NACK and recovering cleanly on bus timeouts',
          ],
          practice:
            'Build an SPI master with generic `CPOL`/`CPHA` plus a simulated SPI slave model in VHDL, and verify all four SPI modes automatically in one GHDL testbench.',
        },
        {
          id: 'vga-display-engine-vhdl',
          title: '640×480 VGA timing and tilemap renderer',
          summary:
            'Generating real 640×480 @ 60Hz VGA video in VHDL demonstrates exact multi-counter synchronization and pipeline alignment. Track horizontal (`0..799`) and vertical (`0..524`) counters on a 25MHz pixel clock, align your `hsync`, `vsync`, and `video_on` control signals by the exact number of BRAM read latency cycles in your tile/font renderer, and blank RGB to zero outside the active window. Off-by-one pipeline skew between sync signals and pixel data shows up immediately as shifted leftmost columns.',
          topics: [
            '640×480@60Hz timing constants packaged cleanly in a vga_pkg',
            'Sync pulse polarity and mandatory zeroing during blanking intervals',
            'Delay-matching hsync/vsync/blank pipelines to BRAM font/tile lookup latency',
            'Writing a VHDL testbench that exports a rendered frame directly to a .ppm image file',
            'Deploying to an FPGA board with a resistor-ladder VGA Pmod',
          ],
          snippet: {
            lang: 'vhdl',
            code: `-- Inside 25 MHz pixel-clock process:
hsync <= '0' when (h_cnt >= 656 and h_cnt < 752) else '1';
vsync <= '0' when (v_cnt >= 490 and v_cnt < 492) else '1';
if h_cnt < 640 and v_cnt < 480 then
  vga_rgb <= pixel_rgb;
else
  vga_rgb <= (others => '0'); -- Mandatory blanking
end if;`,
            caption: 'VGA sync generation and mandatory blanking inside a clocked process',
          },
          practice:
            'Build a VGA timing generator + character ROM renderer and add a `std.textio` testbench writer that dumps one simulated 640×480 frame to `frame.ppm` so you can view it locally.',
        },
      ],
    },
    {
      level: 'advanced',
      title: 'VHDL-2008, fixed-point DSP, CDC, and modern verification',
      goal: 'Leverage VHDL-2008 features, fixed-point packages, safe clock-domain crossings, and structured VUnit/OSVVM verification suites.',
      checkpoint:
        'Build a verified dual-clock Gray-coded FIFO and a pipelined fixed-point DSP filter tested with an automated VUnit runner and randomized self-checking scoreboards.',
      lessons: [
        {
          id: 'vhdl-2008-modern-idioms',
          title: 'Modern VHDL-2008 and VHDL-2019 features',
          summary:
            'Much of VHDL’s verbose reputation comes from 1993 tutorials; VHDL-2008 fixed nearly every paper cut while keeping full type safety. You gain `process(all)`, reading `out` ports directly without dummy internal signals, unconstrained record elements and array ports, matching case (`case?`) with don’t-care `\'-\'` wildcards, and external names (`<< signal .tb.dut.state : state_t >>`) for white-box testbench probing. Always verify your target synthesis tool (Vivado, Quartus, or GHDL+Yosys) supports the specific VHDL-2008 subset you adopt.',
          topics: [
            'process(all), direct output port reads, and conditional signal assignments inside processes',
            'Unconstrained array ports and unconstrained record fields (VHDL-2008)',
            'Matching case? with \'-\' don’t-care bits for priority encoders and instruction decode',
            'External hierarchical names in testbenches for non-invasive monitoring',
            'VHDL-2019 interfaces/views overview and current toolchain support status',
          ],
          snippet: {
            lang: 'vhdl',
            code: `-- VHDL-2008 matching case? for a clean priority encoder
process(all)
begin
  valid <= '1';
  case? req is
    when "1---" => idx <= "11";
    when "01--" => idx <= "10";
    when "001-" => idx <= "01";
    when "0001" => idx <= "00";
    when others => idx <= "00"; valid <= '0';
  end case?;
end process;`,
            caption: 'Concise priority encoder using VHDL-2008 matching case?',
          },
          practice:
            'Refactor an older VHDL-93 module to use VHDL-2008 `process(all)`, direct `out` port reading, and `case?` instruction decoding, verifying synthesis cleanly in GHDL + Yosys.',
        },
        {
          id: 'cdc-and-async-fifo-vhdl',
          title: 'Clock domain crossings and Gray-coded async FIFOs',
          summary:
            'Crossing clock domains safely in VHDL uses the same physics as Verilog—2-flop synchronizers for single control bits and Gray-coded pointer exchanges for multi-bit FIFOs—plus explicit synthesis attributes to stop tools from packing synchronizer flip-flops into shift-register LUTs (SRL16). Setting `attribute ASYNC_REG of sync_ff : signal is "TRUE";` on Xilinx/AMD or `attribute keep` on Lattice keeps the two synchronizer registers adjacent on the same slice for maximum metastability settling time.',
          topics: [
            'Metastability, MTBF, and preventing SRL16 inference on synchronizer chains',
            'Applying ASYNC_REG / shreg_extract="no" attributes cleanly in VHDL',
            'Binary-to-Gray and Gray-to-binary pure functions',
            'Full dual-clock asynchronous FIFO architecture with independent clocks',
            'Pulse synchronizers (toggle-flop + edge detect) for rare cross-domain strobes',
          ],
          snippet: {
            lang: 'vhdl',
            code: `function bin_to_gray(b : unsigned) return unsigned is
begin
  return b xor shift_right(b, 1);
end function;

attribute ASYNC_REG : string;
signal sync_ff : std_logic_vector(1 downto 0) := (others => '0');
attribute ASYNC_REG of sync_ff : signal is "TRUE";`,
            caption: 'Pure Gray-code function and ASYNC_REG placement attribute',
          },
          practice:
            'Implement a generic dual-clock asynchronous FIFO in VHDL and stress-test it in GHDL across 25,000 words with coprime clock periods (e.g., 13ns write, 19ns read) and random stalls.',
        },
        {
          id: 'fixed-point-pkg-and-dsp',
          title: 'Fixed-point math with ieee.fixed_pkg and DSP pipelines',
          summary:
            'One of VHDL-2008’s standout superpowers is `ieee.fixed_pkg`, which tracks integer and fractional bit indices directly in the type (`sfixed(3 downto -12)` represents a signed Q4.12 number). When you add or multiply two `sfixed` signals, the compiler automatically tracks bit growth and `resize()` handles rounding (`fixed_round`) and overflow saturation (`fixed_saturate`) explicitly—eliminating the silent bit-shift scaling errors that plague manual fixed-point arithmetic.',
          topics: [
            'sfixed and ufixed negative-index fractional notation (e.g., 3 downto -12)',
            'Automatic bit-growth rules for sfixed addition and multiplication',
            'Explicit resize() with fixed_saturate and fixed_round/fixed_truncate',
            'Pipelining sfixed MAC chains for FPGA DSP48 / SB_MAC16 inference',
            'Avoiding division in hardware via reciprocal scaling or shift-add',
          ],
          snippet: {
            lang: 'vhdl',
            code: `library ieee;
use ieee.fixed_pkg.all;
-- Signed Q1.15 inputs multiplied and rounded back to Q1.15:
signal a, b, y : sfixed(0 downto -15);
-- Inside rising_edge(clk):
y <= resize(a * b, y'high, y'low, fixed_saturate, fixed_round);`,
            caption: 'Self-documenting saturating/rounding Q1.15 multiply via ieee.fixed_pkg',
          },
          practice:
            'Implement a pipelined 8-tap FIR filter using `ieee.fixed_pkg` `sfixed(0 downto -15)` and compare its impulse and step responses in GHDL against a Python SciPy reference.',
        },
        {
          id: 'axi-stream-and-skid-buffers',
          title: 'Pipelined datapaths, AXI-Stream, and skid buffers',
          summary:
            'High-throughput FPGA pipelines exchange packets over `tvalid`/`tready`/`tdata`/`tlast` handshakes where every stage can stall cleanly without corrupting data. Simply wiring `s_ready <= m_ready` across ten pipeline stages creates a huge combinational backpressure path that kills Fmax. Inserting a VHDL 2-slot skid buffer cuts the `tready` combinational path with a flip-flop while preserving 100% bubble-free throughput on every clock cycle.',
          topics: [
            'AXI-Stream handshake protocol rules and packet framing (TLAST/TKEEP)',
            'Breaking combinational backpressure chains with 2-entry skid buffers',
            'Zero-bubble pipeline stalling vs credit-based flow control',
            'Width converters (8-bit to 32-bit packing/unpacking)',
            'Checking protocol compliance with inline VHDL assertions',
          ],
          practice:
            'Implement a generic AXI-Stream skid buffer with inline `assert` checks verifying `tdata` remains stable whenever `tvalid = \'1\' and tready = \'0\'`, and test under randomized 10%–90% backpressure.',
        },
        {
          id: 'vunit-and-osvvm-verification',
          title: 'Automated verification with VUnit and OSVVM',
          summary:
            'Manual single-file testbenches do not scale to multi-module FPGA systems. VUnit adds a Python-driven test runner and reusable VHDL verification components (AXI-Stream BFMs, UART/Wishbone actors, check libraries, and parallel GHDL execution), while OSVVM (Open Source VHDL Verification Methodology) brings constrained randomization and functional coverage directly to pure VHDL without needing a SystemVerilog license.',
          topics: [
            'Structuring multi-test VHDL testbenches with VUnit run.py and runner_cfg',
            'Using VUnit check_equal, check_true, and AXI-Stream / Wishbone BFMs',
            'Constrained random stimulus and functional coverage with OSVVM',
            'File-driven golden-vector testing with std.textio',
            'Running regression suites automatically in CI with GHDL',
          ],
          practice:
            'Convert a manual testbench into a multi-test VUnit suite (or structured multi-case GHDL runner using `std.textio` vectors) covering reset-mid-transfer, backpressure, and boundary data.',
        },
        {
          id: 'ghdl-yosys-open-synthesis',
          title: 'Open-source VHDL synthesis with GHDL + Yosys',
          summary:
            'Historically VHDL locked learners into multi-gigabyte vendor IDEs, but the `ghdl-yosys-plugin` lets GHDL parse VHDL-2008 directly into Yosys RTLIL and target real open-source Lattice iCE40 and ECP5 FPGAs via `nextpnr`. You can also emit clean synthesized Verilog (`ghdl --synth --out=verilog`) for mixed-language SoC integration or formal verification with SymbiYosys—while still keeping Vivado/Quartus compatibility for Xilinx and Intel/Altera boards.',
          topics: [
            'Synthesizing VHDL directly with ghdl --synth and yosys -m ghdl',
            'Inspecting inferred LUTs, flip-flops, and BRAMs in Yosys stat',
            'Running SymbiYosys formal verification on VHDL PSL assertions via GHDL',
            'Mixed-language VHDL + Verilog integration in Vivado and Yosys',
            'Pin constraints and timing reports in nextpnr and Vivado',
          ],
          snippet: {
            lang: 'bash',
            code: `# Synthesize VHDL-2008 directly to Lattice iCE40 via GHDL + Yosys
yosys -m ghdl -p "ghdl --std=08 uart_top.vhd -e uart_top; synth_ice40 -json top.json"
nextpnr-ice40 --up5k --package sg48 --json top.json --pcf board.pcf --asc top.asc`,
            caption: 'Open-source VHDL-to-FPGA synthesis flow using GHDL, Yosys, and nextpnr',
          },
          practice:
            'Synthesize your UART or VGA design using `ghdl --synth` (or Vivado), inspect the resource report to confirm BRAM inference and zero latches, and check the maximum clock frequency.',
        },
      ],
    },
    {
      level: 'expert',
      title: 'Timing closure, PSL formal proofs, safety rigor, and RISC-V SoCs',
      goal: 'Architect bus-connected RISC-V SoCs, prove invariants with PSL formal verification, close timing, and apply aerospace-grade VHDL design discipline.',
      checkpoint:
        'Design and verify a complete VHDL RV32I RISC-V SoC with Wishbone/AXI-Lite peripherals (BRAM, UART, SPI, GPIO) running compiled C firmware on an FPGA, backed by PSL formal assertions and timing closure reports.',
      lessons: [
        {
          id: 'timing-closure-and-constraints',
          title: 'Static timing closure and FPGA architecture tuning',
          summary:
            'Meeting 100–250MHz timing on an FPGA requires aligning your VHDL code with physical silicon primitives: carry chains, LUT6 inputs, DSP48 registers, and BRAM output registers. Enabling the optional output pipeline register inside BRAMs cuts clock-to-out delay nearly in half, while duplicating high-fanout control registers or balancing mux trees shrinks routing congestion. Always constrain every clock and CDC path explicitly in XDC/SDC so the placer optimizes real critical paths instead of false paths.',
          topics: [
            'Setup/hold slack analysis and routing delay vs logic delay breakdown',
            'BRAM output pipeline registers and DSP48 M/P register packing',
            'Register retiming and high-fanout net mitigation',
            'Writing XDC/SDC clock, I/O delay, and false-path constraints',
            'Diagnosing congestion and hold failures after place-and-route',
          ],
          practice:
            'Synthesize a 32-bit MAC or ALU critical path, add one balanced pipeline stage plus BRAM output registering, and document the before/after Fmax and critical-path logic levels.',
        },
        {
          id: 'psl-formal-verification',
          title: 'Formal verification in VHDL with PSL assertions',
          summary:
            'VHDL-2008 natively embeds Property Specification Language (PSL) temporal assertions right inside your RTL comments or architecture body, and GHDL + SymbiYosys can formally prove them using SMT solvers. Writing `default clock is rising_edge(clk);` and `assert always (req -> next ack);` turns timing-diagram requirements into mathematically proven contracts that catch obscure corner-case deadlocks no random testbench would hit.',
          topics: [
            'Embedding PSL default clock, assert always, assume, and cover in VHDL',
            'Temporal operators: next, until, eventually!, and rose()/fell()',
            'Proving FIFO ordering, arbiter mutual exclusion, and handshake stability',
            'Driving formal proofs via GHDL + SymbiYosys (.sby)',
            'Using cover statements to verify your formal environment is not over-constrained',
          ],
          snippet: {
            lang: 'vhdl',
            code: `-- psl default clock is rising_edge(clk);
-- psl assert always (valid = '1' and ready = '0' -> next (valid = '1' and stable(data)));
-- psl assert always not (wr_en = '1' and full = '1');
-- psl cover {full = '1'; empty = '1'};`,
            caption: 'Embedded PSL formal assertions verifying handshake stability and reachability',
          },
          practice:
            'Add PSL formal assertions and cover properties to your synchronous FIFO or bus arbiter and run a bounded model check with GHDL + SymbiYosys to verify zero counterexamples.',
        },
        {
          id: 'wishbone-and-axi-interconnects',
          title: 'Structured Wishbone and AXI4-Lite SoC fabrics',
          summary:
            'VHDL records shine when wiring an SoC interconnect: defining `wb_m2s_t` (master-to-slave) and `wb_s2m_t` (slave-to-master) records in a bus package lets you instantiate an entire CPU-to-peripheral crossbar with clean array-of-records ports. Design the decoder to route byte-enable strobes (`sel`), return clean error/ACK responses for unmapped addresses, and allow zero-wait BRAMs to coexist with slower multi-cycle SPI or UART peripherals.',
          topics: [
            'Record-based Wishbone B4 and AXI4-Lite master/slave port bundles',
            'Memory map tables as constant arrays of address-mask records',
            'Byte-lane write enables (sel / wstrb) mapped to byte-write BRAMs',
            'Round-robin multi-master arbitration without starvation',
            'Register-file CSR conventions (RO, RW, W1C interrupt status bits)',
          ],
          snippet: {
            lang: 'vhdl',
            code: `package wb_pkg is
  type wb_m2s_t is record
    cyc, stb, we : std_logic;
    sel          : std_logic_vector(3 downto 0);
    adr, dat     : std_logic_vector(31 downto 0);
  end record;
  type wb_s2m_t is record
    ack, err : std_logic;
    dat      : std_logic_vector(31 downto 0);
  end record;
end package wb_pkg;`,
            caption: 'Clean Wishbone B4 bus bundles defined as VHDL package records',
          },
          practice:
            'Build a record-based Wishbone crossbar connecting a master to BRAM, GPIO, and UART slaves, including W1C (write-1-to-clear) interrupt status registers.',
        },
        {
          id: 'riscv-cpu-in-vhdl',
          title: 'Designing an RV32I RISC-V processor in VHDL',
          summary:
            'VHDL’s strong typing, `case?` decoding, and structured record pipelines make building a clean RV32I RISC-V CPU remarkably bug-resistant—you can pass an entire `id_ex_t` pipeline stage record between flip-flops in one line. Build the decoder, ALU, register file (keeping x0 hardwired to zero), and control/forwarding unit cleanly, then validate against the official RISC-V compliance tests and boot bare-metal C compiled with GCC.',
          topics: [
            'Clean RV32I instruction decoding using VHDL-2008 case? and record bundles',
            'Pipeline stage records (if_id_t, id_ex_t, ex_mem_t, mem_wb_t)',
            'Data forwarding, load-use interlocks, and branch flush logic',
            'Byte/halfword sign-extending load/store alignment unit',
            'Generating VHDL ROM bootloaders from ELF binaries via objcopy',
          ],
          practice:
            'Implement the RV32I fetch/decode/execute/memory/writeback pipeline records in VHDL, run a compiled C UART banner program in GHDL, and check cycle-accurate retirement logs.',
        },
        {
          id: 'safety-critical-do254-design',
          title: 'Safety-critical design, ECC, and radiation fault tolerance',
          summary:
            'Aerospace, avionics (DO-254), and automotive FPGAs pick VHDL specifically for determinism and formal traceability. Designing for high reliability means protecting state machines with Hamming-distance-3 safe encodings so a single-event upset (SEU) bit flip recovers cleanly, protecting Block RAMs with SECDED Hamming Error-Correcting Codes (ECC), isolating fault domains with hardware watchdogs, and eliminating every latch, unconstrained loop, or uninitialized register.',
          topics: [
            'DO-254 hardware lifecycle concepts: requirements traceability and code coverage',
            'Single-Event Upsets (SEU) and Triple Modular Redundancy (TMR) voters',
            'Safe FSM encoding (Hamming distance ≥ 3) and illegal-state traps',
            'SECDED (Single-Error Correct, Double-Error Detect) Hamming ECC for BRAM',
            'Hardware watchdog timers and fail-safe pin states on fault',
          ],
          practice:
            'Build a 32-bit data + 7-bit parity SECDED Hamming encoder/decoder in VHDL and inject single-bit and double-bit errors in GHDL to verify automatic correction and double-error flagging.',
        },
        {
          id: 'board-integration-and-mixed-ecosystems',
          title: 'Vendor IP integration, constraints, and real-board bring-up',
          summary:
            'Shipping real FPGA hardware combines custom VHDL RTL with vendor clocking wizards (MMCM/PLL), DDR/QPSI memory controllers, and JTAG Integrated Logic Analyzers. Keep vendor primitives wrapped behind clean, generic VHDL adapter entities so your core RTL stays portable across GHDL simulation, Lattice/Yosys boards, and Xilinx Vivado/Intel Quartus deployments.',
          topics: [
            'Wrapping vendor PLL/MMCM and I/O primitives behind portable entities',
            'Dual-edge I/O (ODDR/IDDR) and tri-state IOBUF instantiation',
            'Non-project TCL build scripts for reproducible Vivado/Quartus builds',
            'Integrating on-chip ILA probes and UART debug monitors',
            'Hardware bring-up verification against oscilloscope and logic analyzer traces',
          ],
          practice:
            'Write a reproducible build script (Makefile or Vivado TCL) that simulates your top-level FPGA project in GHDL, synthesizes the bitstream cleanly, and fails automatically if timing slack is negative.',
        },
      ],
    },
  ],
  projects: [
    {
      id: 'vhdl-7seg-digital-clock',
      title: 'Debounced FPGA Digital Clock & Countdown Timer',
      level: 'foundation',
      pitch:
        'Build an FPGA real-time clock and programmable countdown timer driving multiplexed 7-segment displays and a buzzer from debounced pushbuttons. You will practice strict numeric_std counters, clock enables, and real pin constraints.',
      skills: ['ieee.numeric_std', 'clock-enable dividers', 'debouncing', '7-segment multiplexing'],
      milestones: [
        'Build parameterized 1kHz display scan and 1Hz timebase enable generators.',
        'Implement BCD seconds/minutes counters with debounced set/start/pause buttons.',
        'Verify rollover and alarm trigger in GHDL and flash onto an Artix-7, Cyclone, or iCE40 board.',
      ],
      stretch: 'Add a 24-bit LFSR chime tone generator driving a piezo buzzer when the countdown hits zero.',
    },
    {
      id: 'vhdl-crc32-packet-checker',
      title: 'Ethernet CRC-32 & Packet Framer Engine',
      level: 'foundation',
      pitch:
        'Implement a byte-wide parallel IEEE 802.3 CRC-32 generator and checker using clean VHDL variable loops inside a clocked process. Verify its output bit-for-bit against Python’s zlib.crc32 across 1,000 random Ethernet payloads in GHDL.',
      skills: ['variables vs signals', 'LFSR/CRC math', 'GHDL assertions', 'test vector validation'],
      milestones: [
        'Write a pure VHDL function advancing CRC-32 by 8 bits per clock cycle.',
        'Wrap it in a clocked framer checking incoming byte streams against expected FCS bytes.',
        'Verify against standard "123456789" (0xCBF43926) and randomized payloads in GHDL.',
      ],
      stretch: 'Extend to 32-bit-per-cycle throughput and check maximum clock frequency in synthesis.',
    },
    {
      id: 'vhdl-pwm-servo-controller',
      title: '8-Channel Precision RC Servo & LED PWM Controller (FPGA)',
      level: 'foundation',
      pitch:
        'Control eight independent RC servos (50Hz, 1.0–2.0ms microsecond resolution) simultaneously in parallel hardware. The design uses a VHDL generate-for loop and double-buffered pulse-width registers so updates never glitch mid-frame.',
      skills: ['for-generate loops', 'microsecond counters', 'double buffering', 'FPGA GPIO'],
      milestones: [
        'Build one glitch-free servo PWM channel parameterized by board clock frequency.',
        'Replicate 8 channels cleanly with `for ... generate` driven from a shared register bank.',
        'Verify pulse widths from 1000µs to 2000µs in GTKWave and test on a real servo or oscilloscope.',
      ],
      stretch: 'Add smooth linear ramp interpolation so servos glide gently between target angles.',
    },
    {
      id: 'vhdl-uart-register-shell',
      title: 'FPGA UART Transceiver & Hardware Register Inspector',
      level: 'core',
      pitch:
        'Build a generic-baud UART TX/RX pair buffered by inferred BRAM synchronous FIFOs and wired to an ASCII command FSM. It lets you inspect and modify FPGA registers live from a Linux serial console with zero soft CPU required.',
      skills: ['UART TX/RX FSM', 'inferred BRAM FIFO', 'VHDL records', 'FPGA hardware I/O'],
      milestones: [
        'Implement generic `uart_tx` and mid-bit-sampled `uart_rx` with framing-error detection.',
        'Connect both through synchronous dual-port BRAM FIFOs with full/empty flags.',
        'Add an ASCII hex monitor allowing live register read/write over USB-UART on physical hardware.',
      ],
      stretch: 'Expose an onboard I2C temperature sensor through the UART command console.',
    },
    {
      id: 'vhdl-vga-terminal-console',
      title: 'FPGA 640×480 VGA Text Terminal Driven by UART',
      level: 'core',
      pitch:
        'Turn an FPGA board into a standalone 80×30 hardware VGA terminal that prints live text sent from your laptop. Incoming UART characters write into dual-port BRAM while a 25MHz VGA scanline engine renders crisp 8×8 bitmap glyphs in real time.',
      skills: ['VGA 640x480 timing', 'dual-port BRAM', 'font ROM lookup', 'pipeline delay alignment'],
      milestones: [
        'Build a cycle-exact 640×480@60Hz VGA sync core and verify rendered frames via `.ppm` testbench dump.',
        'Add an 8×8 CP437 font ROM and dual-port 80×30 character RAM with newline/cursor-wrap logic.',
        'Connect your UART RX module and type live text from a PC onto a real VGA monitor.',
      ],
      stretch: 'Support hardware scrolling via a circular top-line offset register and ANSI 8-color attributes.',
    },
    {
      id: 'vhdl-spi-flash-imu-logger',
      title: 'Generic SPI Master & Real-Time Sensor Reader (FPGA)',
      level: 'core',
      pitch:
        'Design a configurable CPOL/CPHA SPI master paired with a ROM-driven transaction sequencer in synthesizable VHDL. Poll an external SPI accelerometer or onboard SPI flash continuously and stream live readings over UART.',
      skills: ['SPI Modes 0–3', 'sequencer FSM', 'clock-enable timing', 'logic analyzer verification'],
      milestones: [
        'Implement a generic SPI master validated across all four CPOL/CPHA modes in GHDL.',
        'Add a periodic polling FSM reading multi-byte sensor registers at 100Hz.',
        'Verify SCLK/MOSI/MISO/CS timing on a logic analyzer and stream live samples over UART.',
      ],
      stretch: 'Add an SPI-to-Wishbone bridge so external microcontrollers can read/write internal FPGA registers.',
    },
    {
      id: 'vhdl-fixed-point-dsp-equalizer',
      title: 'Pipelined Fixed-Point Audio FIR Filter & DDS Synth (FPGA)',
      level: 'advanced',
      pitch:
        'Use VHDL-2008 `ieee.fixed_pkg` and compile-time `ieee.math_real` ROM generation to build a pipelined 16-tap FIR audio filter and DDS sine synthesizer. Synthesize it onto real FPGA hardware driving an I2S DAC with switchable filter bypass.',
      skills: ['ieee.fixed_pkg', 'compile-time ROM math', 'pipelined DSP MACs', 'I2S audio'],
      milestones: [
        'Generate quantized FIR coefficients and a sine wavetable automatically using pure VHDL functions.',
        'Implement a pipelined `sfixed` MAC chain inferring DSP blocks and verify frequency response in GHDL.',
        'Drive an I2S stereo DAC (or delta-sigma 1-bit audio pin) with switchable filter bypass on an FPGA.',
      ],
      stretch: 'Make the FIR filter coefficients dynamically reloadable over UART for a live graphic equalizer.',
    },
    {
      id: 'vhdl-psl-async-fifo',
      title: 'PSL-Verified Dual-Clock Asynchronous FIFO',
      level: 'advanced',
      pitch:
        'Build a robust Gray-coded dual-clock FIFO using `ASYNC_REG` placement attributes to cross unrelated clock domains safely. Verify it with both a GHDL/VUnit randomized stress suite and embedded PSL formal proofs via GHDL + SymbiYosys.',
      skills: ['clock domain crossing', 'Gray pointers', 'PSL formal verification', 'ASYNC_REG constraints'],
      milestones: [
        'Implement the dual-clock BRAM FIFO with Gray pointer synchronizers and clean reset bridges.',
        'Write embedded PSL assertions proving no overflow, no underflow, and valid cover reachability.',
        'Run a randomized coprime-clock stress test in GHDL verifying 50,000 consecutive words with zero errors.',
      ],
      stretch: 'Package it with an AXI-Stream `tvalid`/`tready`/`tlast` packet-mode wrapper.',
    },
    {
      id: 'vhdl-secded-ecc-ram',
      title: 'Aerospace-Grade SECDED Hamming ECC Memory Controller',
      level: 'advanced',
      pitch:
        'Wrap FPGA Block RAM in a pipelined Single-Error-Correcting, Double-Error-Detecting (SECDED) Hamming(39,32) controller with background memory scrubbing. Fault-injection tests mirror the reliability standards used in satellite and avionics FPGAs.',
      skills: ['SECDED Hamming codes', 'fault injection testing', 'background scrubbing', 'DO-254 style RTL'],
      milestones: [
        'Implement 32-bit data + 7-bit SEC/DED parity encode, syndrome decode, and single-bit correction.',
        'Add a fault-injection testbench flipping 0, 1, and 2 random bits per word and asserting exact detection/correction.',
        'Implement an idle-cycle memory scrubber that writes back corrected words automatically.',
      ],
      stretch: 'Add Triple Modular Redundancy (TMR) voting around the scrubber FSM state register.',
    },
    {
      id: 'vhdl-riscv-fpga-soc',
      title: 'Pipelined RV32I RISC-V SoC with Record-Based Wishbone Bus (FPGA)',
      level: 'expert',
      pitch:
        'Design a strongly typed 5-stage pipelined RV32I RISC-V processor using VHDL-2008 pipeline records and `case?` decoding. Wire it via a record-based Wishbone crossbar to BRAM, GPIO, Timer, and UART to boot real bare-metal C on an FPGA.',
      skills: ['RV32I pipeline records', 'Wishbone interconnect', 'timing closure', 'bare-metal C on FPGA'],
      milestones: [
        'Build the 5-stage RV32I core with forwarding, load-use stalls, and pass the rv32ui ISA test suite in GHDL.',
        'Wire BRAM, GPIO, timer, and UART peripherals onto a record-based Wishbone crossbar.',
        'Compile a C program with riscv32-unknown-elf-gcc, pack into BRAM ROM, close timing, and boot on real FPGA silicon.',
      ],
      stretch: 'Add machine-mode timer/UART interrupts (`mtvec`, `mepc`, `mret`) and port a tiny cooperative scheduler.',
    },
  ],
  books: [
    {
      title: 'The Designer’s Guide to VHDL (3rd Edition)',
      kind: 'book',
      author: 'Peter J. Ashenden',
      note: 'Comprehensive authoritative reference covering VHDL-2008 types, processes, packages, and synthesis semantics.',
    },
    {
      title: 'FPGA Prototyping by VHDL Examples (2nd Edition)',
      kind: 'book',
      author: 'Pong P. Chu',
      note: 'Practical hands-on guide to building real UART, SPI, I2C, VGA, and SoC peripherals on physical FPGAs.',
    },
    {
      title: 'Effective Coding with VHDL: Principles and Best Practice',
      kind: 'book',
      author: 'Ricardo Jasinski',
      note: 'Modern engineering best practices for clean FSMs, numeric_std, CDC, and maintainable production RTL.',
    },
  ],
  resources: [
    {
      title: 'GHDL Official Documentation',
      kind: 'docs',
      url: 'https://ghdl.github.io/ghdl/',
      free: true,
      note: 'Open-source VHDL-2008 compiler, simulator, and Yosys synthesis frontend.',
    },
    {
      title: 'VUnit — Open Source Unit Testing for VHDL/SystemVerilog',
      kind: 'tool',
      url: 'https://vunit.github.io/',
      free: true,
      note: 'Modern automated test runner and reusable verification components (AXI, Wishbone, UART) for VHDL.',
    },
    {
      title: 'OSVVM (Open Source VHDL Verification Methodology)',
      kind: 'docs',
      url: 'https://osvvm.org/',
      free: true,
      note: 'Industry-standard pure-VHDL constrained randomization, functional coverage, and scoreboard libraries.',
    },
    {
      title: 'VHDLwhiz Tutorials & Reference',
      kind: 'article',
      url: 'https://vhdlwhiz.com/',
      free: true,
      note: 'Clear, pragmatic explanations of processes, signals vs variables, BRAM inference, and FPGA timing.',
    },
  ],
  related: ['verilog', 'systemverilog', 'ada'],
}
