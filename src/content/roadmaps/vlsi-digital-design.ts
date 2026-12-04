import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: 'vlsi-digital-design',
  title: 'VLSI & digital design',
  summary:
    'Design, verify, synthesize, and close timing on synchronous digital hardware from Boolean gates and SystemVerilog RTL through FPGA prototyping and ASIC physical signoff.',
  visual: 'logic-gates',
  outcome: 'RTL design engineer, digital verification engineer, FPGA engineer, or ASIC physical design engineer',
  nodes: [
    {
      "id": "vlsi-hdl-python-lang",
      "title": "Verilog / SystemVerilog, VHDL & Python scripting",
      "level": "foundation",
      "summary": "Hardware is designed with Hardware Description Languages (SystemVerilog/Verilog or VHDL) where statements describe concurrent circuits rather than sequential steps—paired with Python/Bash for simulation automation, waveform checks, and cocotb verification.",
      "topics": [
        "Verilog / SystemVerilog basics: modules, wire vs logic, always_comb vs always_ff",
        "Blocking (=) vs non-blocking (<=) assignments and avoiding unintended latches",
        "Writing self-checking testbenches in SystemVerilog or Python (cocotb)",
        "Optional: VHDL strongly-typed RTL fundamentals for aerospace/FPGA teams"
      ],
      "dependsOn": [],
      "languages": [
        "systemverilog",
        "verilog",
        "vhdl",
        "python"
      ],
      "resources": [
        {
          "title": "HDLBits — Interactive Verilog Practice",
          "kind": "practice",
          "url": "https://hdlbits.01xz.net/",
          "free": true,
          "note": "Hands-on browser exercises from basic gates to finite state machines."
        },
        {
          "title": "The Official Python Tutorial",
          "kind": "docs",
          "url": "https://docs.python.org/3/tutorial/",
          "free": true
        }
      ]
    },
    {
      id: 'boolean-logic-number-systems',
      title: 'Boolean algebra & binary arithmetic',
      level: 'foundation',
      summary:
        'Every processor, accelerator, and interface controller reduces to Boolean functions operating over binary encodings. Mastering De Morgan’s laws, Karnaugh maps, two’s complement signed arithmetic, and overflow detection lets you reason about bit widths and logic depth before writing a single line of HDL. Beginners routinely mix signed and unsigned operands or drop carry bits during bit-extension, causing silent wrap-around bugs in datapaths.',
      topics: [
        'Boolean identities, De Morgan’s theorem, canonical SOP/POS forms, and Karnaugh map minimization',
        'Unsigned, two’s complement signed, sign extension, zero extension, and Gray code encodings',
        'Fixed-point Qm.n representation, rounding modes, and saturation vs wrap-around arithmetic',
        'Propagation delay, contamination delay, glitches/hazards in combinational logic',
      ],
      dependsOn: [],
      languages: ['verilog', 'systemverilog', 'vhdl'],
      resources: [
        {
          title: 'HDLBits: Verilog Practice & Digital Logic Problem Sets',
          kind: 'practice',
          url: 'https://hdlbits.01xz.net/',
          free: true,
          note: 'Interactive browser-graded exercises from basic gates through sequential FSMs.',
        },
      ],
    },
    {
      id: 'cmos-transistor-basics',
      title: 'MOSFET switches, CMOS gates & power',
      level: 'foundation',
      summary:
        'Digital logic gates are built physically from complementary NMOS pull-down and PMOS pull-up transistor networks whose charging capacitance governs speed and heat. Understanding static CMOS inverters, NAND/NOR gate sizing, Elmore RC wire delay, and dynamic (`C * V^2 * f`) vs leakage power connects abstract RTL directly to silicon area, frequency, and battery life. Treating gates as ideal zero-delay switches obscures why high-fanout signals and wide multiplexers become critical timing paths.',
      topics: [
        'NMOS and PMOS switch behavior, complementary CMOS inverter/NAND/NOR topologies, and noise margins',
        'Logical effort, fanout-of-4 (FO4) delay intuition, and RC interconnect delay scaling',
        'Dynamic switching power (`alpha * C * V^2 * f`), short-circuit current, and subthreshold static leakage',
        'Standard-cell libraries: drive strengths (X1/X4/X8), multi-Vt cells (HVT/SVT/LVT), and PVT corners',
      ],
      dependsOn: [],
      languages: ['verilog', 'systemverilog'],
      resources: [
        {
          title: 'MIT OpenCourseWare 6.004: Computation Structures',
          kind: 'course',
          url: 'https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/',
          free: true,
          note: 'Connects CMOS physics cleanly to combinational logic, sequential timing, and processors.',
        },
      ],
    },
    {
      id: 'combinational-building-blocks',
      title: 'Muxes, decoders, adders & ALUs',
      level: 'foundation',
      summary:
        'Hardware architectures are assembled from recurring combinational structures: multiplexers, priority encoders, decoders, barrel shifters, comparators, and ripple vs carry-lookahead adders. Knowing the area-delay trade-offs of each building block lets you anticipate what a synthesis tool will infer from an `if/else` chain versus a `case` statement. Writing deep nested `if/else` trees when cases are mutually exclusive synthesizes slow priority chains instead of balanced parallel multiplexers.',
      topics: [
        'Multiplexers, demultiplexers, decoders, one-hot vs binary encoders, and priority arbiters',
        'Ripple-carry vs carry-lookahead (CLA) and Kogge-Stone parallel-prefix adders',
        'Barrel shifters, magnitude comparators, and composable Arithmetic Logic Units (ALUs)',
        'Tri-state hazards inside ASIC/FPGA fabrics vs multiplexed internal buses',
      ],
      dependsOn: ['boolean-logic-number-systems'],
      languages: ['verilog', 'systemverilog', 'vhdl'],
      resources: [
        {
          title: 'Nand2Tetris: From Nand to Tetris (Part I)',
          kind: 'course',
          url: 'https://www.nand2tetris.org/',
          free: true,
          note: 'Hands-on progression building combinational blocks, ALU, and memory from NAND gates.',
        },
      ],
    },
    {
      id: 'sequential-circuits-timing',
      title: 'Flip-flops, clocks & setup/hold time',
      level: 'foundation',
      summary:
        'Synchronous digital systems tame combinational glitches by sampling state cleanly on clock edges using D flip-flops. The two non-negotiable physical laws of synchronous design—setup time (max-delay path: data arrives before the next clock edge) and hold time (min-delay path: data stays stable after the clock edge)—determine both maximum clock frequency and whether a chip functions at all. A setup failure can be slowed down by lowering clock frequency, whereas a hold violation kills silicon permanently at every frequency.',
      topics: [
        'SR/D latches vs edge-triggered D flip-flops and why unintended latches break timing tools',
        'Setup time (`t_setup`), hold time (`t_hold`), clock-to-Q (`t_cq`), clock skew, and jitter equations',
        'Maximum clock frequency (`f_max`) derivation and hold-time frequency independence',
        'Synchronous vs asynchronous reset assertion/deassertion and reset synchronizers',
      ],
      dependsOn: ['combinational-building-blocks', 'cmos-transistor-basics'],
      languages: ['verilog', 'systemverilog', 'vhdl'],
      resources: [
        {
          title: 'ChipVerify: Digital Electronics & Timing Fundamentals',
          kind: 'docs',
          url: 'https://www.chipverify.com/digital-fundamentals/flip-flops',
          free: true,
        },
      ],
    },
    {
      id: 'hdl-synthesizable-rtl',
      title: 'Synthesizable SystemVerilog & VHDL',
      level: 'foundation',
      summary:
        'Hardware Description Languages describe concurrent circuits, not sequential software instructions—every `always` block maps to physical wires and flip-flops. Mastering SystemVerilog (`always_comb`, `always_ff`, `logic`, `enum`, `struct packed`, interfaces, parameters) or VHDL (`process`, `numeric_std`) and strictly separating blocking (`=`) combinational assignments from non-blocking (`<=`) sequential assignments eliminates simulation/synthesis mismatches. Missing a default branch inside a combinational block silently infers unwanted level-sensitive latches.',
      topics: [
        'SystemVerilog RTL discipline: `always_comb` (blocking `=`) vs `always_ff` (non-blocking `<=`)',
        'Synthesizable subset vs simulation-only constructs (`initial`, `#delays`, `real`, unbounded loops)',
        'Preventing inferred latches via default assignments and avoiding multi-driven nets',
        'Parameterized reusable modules, `generate` blocks, `localparam`, packed structs, and linting (`verilator --lint-only`)',
      ],
      dependsOn: ['vlsi-hdl-python-lang', 'sequential-circuits-timing'],
      languages: ['systemverilog', 'verilog', 'vhdl'],
      resources: [
        {
          title: 'Verilator Official Documentation (Lint & Fast Simulation)',
          kind: 'docs',
          url: 'https://verilator.org/guide/latest/',
          free: true,
          note: 'Industry-favorite open-source SystemVerilog linter and high-speed simulator.',
        },
      ],
    },
    {
      id: 'finite-state-machines-rtl',
      title: 'Moore/Mealy FSMs & control paths',
      level: 'core',
      summary:
        'Digital hardware separates into a datapath (registers, adders, muxes) orchestrated by a Finite State Machine (FSM) control unit. Writing clean two-process or registered-output Moore/Mealy FSMs with typed `enum` state encodings, one-hot vs binary trade-offs, and safe recovery from illegal states yields predictable timing and clean waveforms. Driving combinational Mealy outputs straight out of a module boundary often creates accidental combinational timing loops when connected to another block.',
      topics: [
        'Moore vs Mealy state machines: latency vs combinational output timing trade-offs',
        'State encodings: binary, Gray (single-bit transitions), and one-hot (FPGA-friendly fast decode)',
        'Clean two-block (`always_ff` state register + `always_comb` next-state) vs registered-output FSMs',
        'Safe default transitions, reset recovery, and decoupling control FSMs from datapath width',
      ],
      dependsOn: ['hdl-synthesizable-rtl'],
      languages: ['systemverilog', 'verilog', 'vhdl'],
      resources: [
        {
          title: 'Sunburst Design: Synthesizing SystemVerilog FSMs (Cliff Cummings Papers)',
          kind: 'article',
          author: 'Clifford E. Cummings',
          url: 'https://www.sunburst-design.com/papers/',
          free: true,
          note: 'Classic industry papers on non-blocking assignments, FSM styles, resets, and CDC.',
        },
      ],
    },
    {
      id: 'rtl-simulation-testbenches',
      title: 'Self-checking testbenches & waveforms',
      level: 'core',
      summary:
        'Eyeballing GTKWave waveforms by hand works for a 4-bit counter and fails completely for a pipelined controller or protocol engine. Building self-checking testbenches with reference golden models, transaction queues, cycle-accurate scoreboards, and automated regression scripts (using Verilator, Icarus Verilog, or cocotb in Python) catches corner-case bugs every time RTL changes. Testing only happy-path waveforms without random stalls, back-to-back bursts, or mid-operation resets leaves subtle corner-case bugs undiscovered until silicon.',
      topics: [
        'Event-driven Verilog/SystemVerilog simulation scheduling regions (active, NBA, observed)',
        'Self-checking testbenches: stimulus drivers, monitors, golden reference models, and scoreboards',
        'Python-driven RTL verification with cocotb + Verilator/Icarus and waveform inspection in GTKWave/Surfer',
        'Injecting mid-transaction resets, X-propagation hazards, and corner-case boundary vectors',
      ],
      dependsOn: ['hdl-synthesizable-rtl'],
      languages: ['systemverilog', 'python', 'verilog'],
      resources: [
        {
          title: 'cocotb Official Documentation',
          kind: 'docs',
          url: 'https://docs.cocotb.org/en/stable/',
          free: true,
          note: 'Coroutine-based Python verification framework for Verilog, SystemVerilog, and VHDL.',
        },
      ],
    },
    {
      id: 'computer-arithmetic-fixed-point',
      title: 'Fast arithmetic, multipliers & DSP',
      level: 'core',
      summary:
        'Datapath-heavy accelerators, CPUs, and DSP engines live or die on arithmetic efficiency: bit-width growth, Booth/Wallace multipliers, MAC units, and CORDIC or fixed-point filters. Sizing intermediate accumulators accurately, selecting convergent/round-to-nearest-even rounding, and mapping operations cleanly onto FPGA DSP slices or ASIC Booth trees preserves both precision and clock speed. Inferring a 64-bit hardware division (`/`) in one combinational cycle explodes area and ruins frequency by an order of magnitude.',
      topics: [
        'Bit-width growth rules for addition, multiplication, and multiply-accumulate (MAC) datapaths',
        'Radix-4 Booth encoding, Wallace/Dadda partial-product reduction trees, and multi-cycle dividers',
        'Fixed-point DSP pipelines: symmetric saturation, convergent rounding, and FIR filter architectures',
        'Iterative CORDIC for trigonometry/magnitudes and matching RTL patterns to FPGA DSP48 blocks',
      ],
      dependsOn: ['hdl-synthesizable-rtl'],
      languages: ['systemverilog', 'verilog', 'vhdl'],
      resources: [
        {
          title: 'ZipCPU Blog: Digital Logic & DSP Articles',
          kind: 'article',
          author: 'Dan Gisselquist',
          url: 'https://zipcpu.com/',
          free: true,
          note: 'Practical deep dives on fixed-point DSP, pipelining, AXI, and formal verification.',
        },
      ],
    },
    {
      id: 'pipelining-hazards-throughput',
      title: 'Pipelining, retiming & throughput',
      level: 'core',
      summary:
        'Inserting pipeline registers across long combinational paths trades a few cycles of latency for a dramatic jump in clock frequency and throughput (1 result per cycle). Mastering feed-forward pipeline balancing, valid-bit latency alignment, data/control hazards, forwarding paths, and register retiming lets you meet aggressive MHz/GHz targets cleanly. Adding pipeline stages to a feedback loop without checking loop-carried dependencies breaks cycle semantics or forces stalls that erase the speedup.',
      topics: [
        'Latency vs throughput (initiation interval = 1) and balancing combinational delay across stages',
        'Valid-bit sideband pipelines, stall/enable propagation, and flush control on exceptions/mispredicts',
        'Pipeline hazards: Read-After-Write (RAW) forwarding/bypass networks and structural hazards',
        'Manual vs synthesis-driven register retiming and resource sharing vs spatial unrolling',
      ],
      dependsOn: ['finite-state-machines-rtl', 'computer-arithmetic-fixed-point'],
      languages: ['systemverilog', 'verilog', 'vhdl'],
      resources: [
        {
          title: 'MIT 6.191 (formerly 6.004) / RISC-V Pipelining Notes',
          kind: 'docs',
          url: 'https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/',
          free: true,
        },
      ],
    },
    {
      id: 'ready-valid-handshakes-fifos',
      title: 'Ready/valid handshakes, skid buffers & FIFOs',
      level: 'core',
      summary:
        'Real hardware modules rarely run in lockstep; producers burst while downstream memories stall on refresh or arbitration. The universal `valid`/`ready` handshake protocol—paired with synchronous circular FIFOs, registered skid buffers (pipeline slices) that break combinational `ready` chains, and credit-based flow control—decouples modules cleanly with zero dropped or duplicated words. Making `valid` depend combinationally on `ready` violates AXI/Stream rules and triggers immediate combinational deadlock between two compliant blocks.',
      topics: [
        'Ready/valid transfer semantics: data stability once `valid` asserts and prohibiting `ready -> valid` loops',
        'Register slices / skid buffers to pipeline both `valid/data` forward and `ready` backpressure backward',
        'Synchronous ring-buffer FIFOs: full/empty pointer wrap-bit math, almost-full thresholds, and FWFT mode',
        'Round-robin and weighted arbiters, credit-based flow control, and stress-testing randomized stalls',
      ],
      dependsOn: ['pipelining-hazards-throughput'],
      languages: ['systemverilog', 'verilog'],
      resources: [
        {
          title: 'ZipCPU: Building a Skid Buffer for AXI Processing',
          kind: 'article',
          author: 'Dan Gisselquist',
          url: 'https://zipcpu.com/blog/2019/05/22/skidbuffer.html',
          free: true,
          note: 'Clear derivation of ready/valid pipeline decoupling without losing 100% throughput.',
        },
      ],
    },
    {
      id: 'memory-blocks-bus-protocols',
      title: 'SRAMs, register files & AXI4 / Wishbone',
      level: 'core',
      summary:
        'On-chip storage (multi-port register files, single-port and dual-port SRAM macros/BRAMs) and standard interconnects (AXI4, AXI4-Lite, AXI-Stream, APB, Wishbone, TileLink) glue CPUs, DMA engines, and peripherals into an SoC. Coding memory arrays to infer synchronous block RAM cleanly—while obeying AXI4’s decoupled 5-channel burst and ordering rules—lets your IP drop directly into industry SoCs. Adding an asynchronous reset to a large memory array forces synthesis to build it out of tens of thousands of flip-flops instead of dense SRAM.',
      topics: [
        'Register files vs synchronous single-port/true-dual-port SRAM macros and FPGA BRAM inference rules',
        'Read-during-write hazards (read-first vs write-first vs bypass forwarding) and banked memories',
        'AMBA protocols: APB (simple peripherals), AXI4-Lite (CSR registers), AXI4-Stream, and full burst AXI4',
        'Control/Status Register (CSR) maps, memory-mapped I/O, and DMA scatter-gather engines',
      ],
      dependsOn: ['ready-valid-handshakes-fifos'],
      languages: ['systemverilog', 'verilog'],
      resources: [
        {
          title: 'ARM AMBA Specifications (AXI, APB, AHB)',
          kind: 'docs',
          url: 'https://developer.arm.com/Architectures/AMBA',
          free: true,
          note: 'Official specifications for the de-facto standard SoC interconnect protocols.',
        },
      ],
    },
    {
      id: 'clock-domain-crossing-cdc',
      title: 'Clock Domain Crossing (CDC) & async FIFOs',
      level: 'advanced',
      summary:
        'Modern chips contain dozens of asynchronous clocks—CPU core, DDR PHY, Ethernet, PCIe, sensors—and sampling a signal from another clock domain violates flip-flop setup/hold windows, causing metastability that cannot be fixed by static timing alone. Crossing single control bits with 2-FF synchronizers, crossing multi-bit streams with Gray-coded asynchronous FIFOs, and synchronizing reset deassertion (async assert, sync deassert) keep multi-clock silicon reliable across years of field operation. Passing a raw multi-bit binary counter through parallel 2-FF synchronizers produces catastrophic incoherent values due to bit skew.',
      topics: [
        'Metastability physics, Mean Time Between Failures (MTBF), and 2-FF/3-FF synchronizer chains',
        'Pulse synchronizers (toggle + edge detect), closed-loop req/ack handshakes, and MCP formulations',
        'Asynchronous dual-clock FIFOs using Gray-coded read/write pointers and full/empty comparison',
        'Reset Domain Crossing (RDC), reset synchronizers, and CDC lint rules (avoiding combinational logic before sync FFs)',
      ],
      dependsOn: ['ready-valid-handshakes-fifos'],
      languages: ['systemverilog', 'verilog'],
      resources: [
        {
          title: 'Cliff Cummings: Simulation and Synthesis Techniques for Asynchronous FIFO Design',
          kind: 'article',
          author: 'Clifford E. Cummings',
          url: 'https://www.sunburst-design.com/papers/CummingsSNUG2002SJ_FIFO1.pdf',
          free: true,
          note: 'The most widely cited practical reference for Gray-coded async FIFO architecture.',
        },
      ],
    },
    {
      id: 'fpga-architecture-prototyping',
      title: 'FPGA LUTs, BRAM & hardware bring-up',
      level: 'advanced',
      summary:
        'FPGAs let you map real RTL onto physical hardware in minutes using lookup tables (LUTs), carry chains, block RAMs, DSP slices, and PLL/MMCM clock managers—both as final shipping products and as ASIC prototypes. Running full synthesis, place-and-route, pin/I/O constraints, and on-chip logic analyzers (ILA/SignalTap) exposes real-world clock, bounce, and timing issues that pure simulation never shows. Treating FPGA prototyping as "just press build" without pin timing constraints or debounced external inputs causes erratic lab failures.',
      topics: [
        'FPGA fabric internals: 4/6-input LUTs, flip-flops, fast carry chains, BRAM/URAM, DSP slices, and PLL/MMCMs',
        'Open-source (Yosys + nextpnr) and vendor (Vivado / Quartus) build flows and resource utilization reports',
        'Pin assignments, I/O electrical standards (LVCMOS, LVDS), external input synchronizers, and debouncing',
        'Hardware debugging: embedded logic analyzers (ILA), UART/JTAG probes, and oscilloscope bring-up',
      ],
      dependsOn: ['memory-blocks-bus-protocols', 'rtl-simulation-testbenches'],
      languages: ['systemverilog', 'verilog', 'bash'],
      resources: [
        {
          title: 'Yosys Open Synthesis Suite Documentation',
          kind: 'docs',
          url: 'https://yosyshq.readthedocs.io/projects/yosys/en/latest/',
          free: true,
          note: 'Open-source RTL synthesis framework used for both FPGAs and open-source ASIC flows.',
        },
      ],
    },
    {
      id: 'rtl-synthesis-sdc-constraints',
      title: 'Logic synthesis & SDC timing constraints',
      level: 'advanced',
      summary:
        'Logic synthesis translates behavioral RTL into a gate-level netlist mapped to standard cells or FPGA LUTs, guided entirely by Synopsys Design Constraints (SDC). Defining primary and generated clocks, clock uncertainty, input/output external delays, and explicit false/multicycle paths tells the tool which paths genuinely need speed and area. Writing blanket `set_false_path` constraints to silence failing timing reports hides real silicon failures rather than fixing them.',
      topics: [
        'Synthesis stages: RTL elaboration, generic optimization, technology mapping, and timing-driven restructuring',
        'Authoring SDC constraints: `create_clock`, `create_generated_clock`, `set_input_delay`, `set_output_delay`',
        'Timing exceptions: `set_false_path`, `set_multicycle_path`, `set_max_delay`, and `set_clock_groups`',
        'Interpreting area, cell-count, latch warnings, and synthesis-to-RTL critical path attribution',
      ],
      dependsOn: ['pipelining-hazards-throughput', 'rtl-simulation-testbenches'],
      languages: ['systemverilog', 'verilog'],
      resources: [
        {
          title: 'OpenSTA Official Documentation (SDC & Timing Commands)',
          kind: 'docs',
          url: 'https://github.com/The-OpenROAD-Project/OpenSTA',
          free: true,
          note: 'Open-source gate-level static timing analyzer supporting standard SDC constraints and Liberty `.lib` files.',
        },
      ],
    },
    {
      id: 'static-timing-analysis-sta',
      title: 'Static Timing Analysis (STA) & closure',
      level: 'advanced',
      summary:
        'Static Timing Analysis verifies every register-to-register, input-to-register, and register-to-output path exhaustively without needing simulation vectors, checking Worst Negative Slack (WNS) and Total Negative Slack (TNS) across Process-Voltage-Temperature (PVT) corners. Reading launch-clock vs capture-clock timing reports lets you fix negative slack systematically through pipelining, logic restructuring, cell upsizing, or useful skew. Closing setup at the slow/hot corner while forgetting hold checks at the fast/cold corner leaves chips dead on arrival.',
      topics: [
        'Reading STA reports: startpoint, endpoint, data arrival time, data required time, WNS, and TNS',
        'Setup (max-delay, slow-slow hot/low-V) vs Hold (min-delay, fast-fast cold/high-V) PVT corners',
        'On-Chip Variation (OCV/AOCV/POCV), clock skew, CRPR (Clock Reconvergence Pessimism Removal), and slew/cap DRC',
        'Timing closure techniques: pipelining, logic balancing, fanout buffering, and fixing hold via delay buffers',
      ],
      dependsOn: ['rtl-synthesis-sdc-constraints', 'clock-domain-crossing-cdc'],
      languages: ['systemverilog', 'verilog'],
      resources: [
        {
          title: 'The OpenROAD Project Documentation: Timing & STA',
          kind: 'docs',
          url: 'https://openroad.readthedocs.io/en/latest/',
          free: true,
        },
      ],
    },
    {
      id: 'constrained-random-uvm-verification',
      title: 'SVA assertions, coverage & UVM',
      level: 'advanced',
      summary:
        'In modern ASIC projects, verification consumes more engineering time than RTL design because a single missed mask bug costs millions of dollars in respins. Combining SystemVerilog Assertions (SVA) for protocol invariants, constrained-random stimulus generation, functional coverage bins (`covergroup`), and Universal Verification Methodology (UVM) agents/scoreboards systematically uncovers multi-event corner cases that directed tests miss. Measuring only line coverage without functional cross-coverage gives false confidence while leaving critical FIFO-full-plus-reset scenarios completely untested.',
      topics: [
        'SystemVerilog Assertions (SVA): immediate vs concurrent properties, sequences (`|->`, `|=>`), and protocol monitors',
        'Constrained-random verification (`rand`, `constraint`, seed reproducibility) for corner-case discovery',
        'Code coverage (line, branch, toggle, FSM) vs Functional coverage (`covergroup`, cross bins, closure plans)',
        'UVM architecture: sequence items, drivers, monitors, agents, virtual sequences, and TLM scoreboards',
      ],
      dependsOn: ['memory-blocks-bus-protocols', 'rtl-simulation-testbenches'],
      languages: ['systemverilog', 'python'],
      resources: [
        {
          title: 'Accellera: Universal Verification Methodology (UVM) Standard',
          kind: 'docs',
          url: 'https://www.accellera.org/downloads/standards/uvm',
          free: true,
        },
        {
          title: 'ChipVerify: SystemVerilog Assertions & UVM Tutorials',
          kind: 'docs',
          url: 'https://www.chipverify.com/systemverilog/systemverilog-assertions',
          free: true,
        },
      ],
    },
    {
      id: 'formal-verification-equivalence',
      title: 'Formal property verification & LEC',
      level: 'advanced',
      optional: true,
      summary:
        'Simulation checks millions of cycles; formal verification mathematically proves that an invariant holds for ALL possible input sequences—or returns the shortest counterexample waveform showing how it breaks. Using Bounded Model Checking (BMC) and k-induction with SymbiYosys (`sby`) for protocol/FIFO/arbiter proofs, plus Logic Equivalence Checking (LEC) confirming a synthesized netlist matches golden RTL, eliminates entire classes of corner-case bugs. Writing over-constrained `assume` statements accidentally hides real bugs by making failure states unreachable (vacuous proofs).',
      topics: [
        'SAT/SMT-based formal verification: `assert`, `assume`, and `cover` statements in SystemVerilog',
        'Bounded Model Checking (BMC) vs k-induction proofs and avoiding vacuous assumptions',
        'Proving FIFO data integrity, arbiter fairness/no-starvation, and AXI handshake compliance in SymbiYosys',
        'Combinational & sequential Logic Equivalence Checking (LEC) between RTL and post-synthesis/post-PnR netlists',
      ],
      dependsOn: ['constrained-random-uvm-verification'],
      languages: ['systemverilog', 'verilog'],
      resources: [
        {
          title: 'SymbiYosys (sby) Formal Verification Documentation',
          kind: 'docs',
          url: 'https://symbiyosys.readthedocs.io/en/latest/',
          free: true,
          note: 'Open-source formal verification flow supporting BMC, k-induction, and cover proofs.',
        },
      ],
    },
    {
      id: 'low-power-vlsi-architecture',
      title: 'Low-power architecture, clock gating & UPF',
      level: 'expert',
      summary:
        'Power density—not transistor count—limits modern chips from smartphones to AI data centers, forcing power to be designed in from day one. Applying architectural clock gating (ICG cells), operand isolation, multi-Vt cell assignment, voltage/frequency scaling (DVFS), and multi-power-domain isolation/retention specified in UPF slashes both dynamic and leakage dissipation. Gating clocks manually with raw `assign gclk = clk & en` introduces deadly clock glitches instead of using glitch-free Integrated Clock Gating (ICG) cells.',
      topics: [
        'Activity-driven dynamic power analysis (SAIF/VCD toggle rates) and power estimation flows',
        'Glitch-free Integrated Clock Gating (ICG) cells vs unsafe combinational clock gating',
        'Operand isolation, memory banking/sleep modes, and multi-Vt swapping for leakage control',
        'Multi-voltage domains, power gating, level shifters, isolation cells, retention FFs, and UPF/CPF intent',
      ],
      dependsOn: ['static-timing-analysis-sta'],
      languages: ['systemverilog', 'verilog'],
      resources: [
        {
          title: 'IEEE 1801 Unified Power Format (UPF) Overview',
          kind: 'docs',
          url: 'https://www.accellera.org/',
          free: true,
        },
      ],
    },
    {
      id: 'design-for-test-dft',
      title: 'Design for Test (DFT): scan, ATPG & BIST',
      level: 'expert',
      summary:
        'Even a 100%-bug-free RTL design will have manufacturing defects—shorted wires, open vias, resistive bridges—on real silicon wafers. Design for Test (DFT) replaces flip-flops with scannable flip-flops stitched into shift chains, generates Automatic Test Pattern Generation (ATPG) stuck-at and at-speed transition vectors, and embeds Memory BIST (MBIST) and JTAG boundary scan so fab testers bin defective dies in milliseconds. Leaving untestable internal clocks or gated resets un-bypassed in scan mode tanks fault coverage and lets broken chips ship to customers.',
      topics: [
        'Manufacturing defect models: stuck-at-0/1 faults and at-speed transition-delay faults',
        'Scan flip-flops, scan chain stitching, scan compression, and DFT-clean clock/reset muxing',
        'Automatic Test Pattern Generation (ATPG) fault coverage vs test-time cost',
        'Memory Built-In Self-Test (MBIST) for SRAM macros and IEEE 1149.1 JTAG boundary scan',
      ],
      dependsOn: ['rtl-synthesis-sdc-constraints'],
      languages: ['systemverilog', 'verilog'],
      resources: [
        {
          title: 'IEEE 1149.1 JTAG & DFT Concepts Overview',
          kind: 'docs',
          url: 'https://standards.ieee.org/',
          free: true,
        },
      ],
    },
    {
      id: 'asic-physical-design-pnr',
      title: 'Floorplanning, placement, CTS & routing',
      level: 'expert',
      summary:
        'Physical design transforms a synthesized gate-level netlist into geometric polygons (GDSII/OASIS) ready for lithography masks. Stepping through die floorplanning, SRAM macro placement, power delivery network (PDN) grids, timing-driven standard-cell placement, Clock Tree Synthesis (CTS) balancing skew, and global/detailed metal routing determines whether the real wired chip meets frequency and area targets. Placing SRAM macros carelessly without routing channels or halo keepouts causes unroutable metal congestion and severe IR-drop hotspots.',
      topics: [
        'Floorplanning: die utilization, aspect ratio, pin placement, SRAM macro channels, and PDN stripes/rings',
        'Global and detailed placement, timing-driven optimization, legalization, and routing congestion maps',
        'Clock Tree Synthesis (CTS): H-trees, skew/insertion-delay balancing, and post-CTS hold fixing',
        'Global and detailed metal-layer routing, via minimization, crosstalk shielding, and ECO fixes',
      ],
      dependsOn: ['static-timing-analysis-sta', 'design-for-test-dft'],
      languages: ['verilog', 'bash', 'python'],
      resources: [
        {
          title: 'The OpenROAD Project: RTL-to-GDSII Open-Source Flow',
          kind: 'docs',
          url: 'https://openroad.readthedocs.io/en/latest/',
          free: true,
          note: 'Complete open-source physical design suite used for real Sky130 and ASAP7 ASIC tapeouts.',
        },
      ],
    },
    {
      id: 'physical-verification-signoff',
      title: 'Parasitics, DRC/LVS, IR drop & signoff',
      level: 'expert',
      summary:
        'Before sending a GDSII mask set to the foundry, every geometric, electrical, and timing assumption must pass independent signoff checks. Extracting real wire resistance and coupling capacitance (SPEF), running post-route multi-corner STA with signal-integrity crosstalk, verifying Design Rule Checks (DRC), Layout Versus Schematic (LVS), antenna rules, and static/dynamic IR drop prevents catastrophic first-silicon failures. Skipping post-route gate-level timing simulation or ignoring dynamic IR drop during simultaneous clock edges causes chips to pass DC tests and crash under load.',
      topics: [
        'RC parasitic extraction (SPEF) and post-route multi-mode multi-corner (MMMC) signoff STA',
        'Physical verification: DRC (foundry geometry/spacing), LVS (netlist-to-layout match), and ERC/antenna checks',
        'Power grid signoff: static/dynamic IR drop and Electromigration (EM) current-density limits',
        'Post-layout gate-level simulation (SDF back-annotation) and signoff LEC equivalence checks',
      ],
      dependsOn: ['asic-physical-design-pnr', 'low-power-vlsi-architecture'],
      languages: ['verilog', 'bash'],
      resources: [
        {
          title: 'LibreLane / OpenLane ASIC Flow Documentation',
          kind: 'docs',
          url: 'https://openlane2.readthedocs.io/en/latest/',
          free: true,
          note: 'Automated open-source RTL-to-GDSII flow integrating Yosys, OpenROAD, Magic DRC, and Netgen LVS.',
        },
      ],
    },
    {
      id: 'soc-integration-tapeout',
      title: 'SoC architecture, open PDKs & tapeout',
      level: 'expert',
      summary:
        'Bringing a complete System-on-Chip from specification to silicon ties together CPU/accelerator IP, memory controllers, interconnect crossbars, boot ROM, padring I/O, and silicon bring-up hooks. Working through open-source PDKs (SkyWater Sky130, GlobalFoundries GF180MCU, IHP SG13G2) and multi-project wafer shuttles (Tiny Tapeout, Efabless/ChipFoundry) lets students and engineers experience real RTL-to-GDSII tapeout and post-silicon validation firsthand. Omitting debug visibility (JTAG, logic observability muxes, or reset overrides) turns post-silicon bring-up into blind guesswork.',
      topics: [
        'SoC architecture: CPU core (RISC-V), interconnect fabric, SRAM/DRAM controllers, and peripheral subsystem',
        'Chip-top integration: padring/ESD cells, PLLs, power domains, boot sequence, and debug access (JTAG/SWD)',
        'Open-source PDK tapeouts (Sky130, GF180MCU, IHP SG13G2) via OpenLane/LibreLane and Tiny Tapeout',
        'Post-silicon bring-up: shmoo plots (Vdd vs frequency), logic analyzers, and errata workarounds',
      ],
      dependsOn: ['physical-verification-signoff', 'constrained-random-uvm-verification', 'fpga-architecture-prototyping'],
      languages: ['systemverilog', 'verilog', 'c'],
      resources: [
        {
          title: 'Tiny Tapeout: Educational ASIC Tapeout Platform',
          kind: 'docs',
          url: 'https://tinytapeout.com/',
          free: true,
          note: 'Accessible shuttle program letting engineers design and receive physical ASIC silicon.',
        },
        {
          title: 'SkyWater SKY130 Open-Source PDK Documentation',
          kind: 'docs',
          url: 'https://skywater-pdk.readthedocs.io/en/main/',
          free: true,
        },
      ],
    },
  ],
  projects: [
    {
      id: 'vlsi-digital-design-alu-decoder',
      title: 'Parameterized ALU & exhaustive combinational bench',
      level: 'foundation',
      pitch:
        'Design a parameterized N-bit ALU supporting add, sub, signed/unsigned comparisons, shifts, and bitwise ops with carry/overflow/zero flags in clean `always_comb` SystemVerilog. Verify every opcode and signed-overflow boundary automatically against a golden reference model with zero lint warnings or inferred latches.',
      skills: ['Boolean logic', 'Combinational RTL', 'Two’s complement', 'Verilator lint'],
      milestones: [
        'Implement a parameterized combinational ALU with zero latches verified by `verilator --lint-only -Wall`.',
        'Write an exhaustive testbench for N=4 and randomized boundary tests for N=32 checking flags and overflow.',
        'Compare ripple-carry vs carry-lookahead synthesis cell count and logic depth in Yosys.',
        'Document timing-path bottlenecks and bit-extension edge cases.',
      ],
      stretch: 'Add a barrel shifter and a leading-zero counter (CLZ) module with full flag verification.',
    },
    {
      id: 'vlsi-digital-design-uart-fsm',
      title: 'UART TX/RX controller with FSM & cocotb suite',
      level: 'foundation',
      pitch:
        'Build a synthesizable UART transmitter and 16x-oversampled receiver with configurable baud-rate divider, explicit Moore FSMs, input 2-FF synchronizers, and framing-error detection. Prove correctness in cocotb under clock-frequency mismatch (+/- 3% baud drift), noise glitches, and mid-frame resets.',
      skills: ['Finite state machines', 'Clocked RTL', 'cocotb verification', 'Synchronizers'],
      milestones: [
        'Design separate TX and RX FSMs using typed enums, registered outputs, and synchronous reset recovery.',
        'Add 2-FF synchronization and majority-voting oversampling on the asynchronous RX pin.',
        'Write a cocotb testbench sweeping back-to-back bytes, framing errors, +/-3% baud skew, and mid-byte resets.',
        'Synthesize the controller in Yosys and inspect the inferred FSM state registers and LUT count.',
      ],
      stretch: 'Attach TX and RX FIFOs and demonstrate loopback echo on a physical FPGA board.',
    },
    {
      id: 'vlsi-digital-design-pipelined-mac',
      title: 'Pipelined fixed-point FIR filter & latency scoreboard',
      level: 'core',
      pitch:
        'Implement a 4-stage pipelined Q1.15 fixed-point multiply-accumulate / FIR filter supporting 1-sample-per-cycle throughput, convergent rounding, symmetric saturation, and aligned `valid` sideband tracking. Validate outputs against a cycle-aware golden Python/NumPy scoreboard.',
      skills: ['Pipelining', 'Fixed-point DSP', 'Bit-width sizing', 'Scoreboard verification'],
      milestones: [
        'Derive exact internal accumulator bit widths to guarantee zero intermediate overflow.',
        'Pipeline the multiplier and adder tree with aligned `valid` and `stall` control signals.',
        'Implement convergent rounding and symmetric saturation with corner-case tests at `0x8000` and `0x7FFF`.',
        'Compare unpipelined vs pipelined maximum clock frequency (`f_max`) and area in Yosys/OpenSTA.',
      ],
      stretch: 'Convert the direct-form FIR into transposed form and verify the critical path reduction.',
    },
    {
      id: 'vlsi-digital-design-skid-fifo-stream',
      title: 'Ready/valid skid buffer & synchronous FIFO with SVA',
      level: 'core',
      pitch:
        'Build a parameterized ready/valid register slice (skid buffer) and synchronous FWFT ring-buffer FIFO that sustain 100% throughput with zero combinational `ready` paths across boundaries. Verify data order, full/empty occupancy, and AXI-Stream protocol rules using SystemVerilog Assertions under heavy randomized stalls.',
      skills: ['Ready/valid handshakes', 'Skid buffers', 'Synchronous FIFOs', 'SVA assertions'],
      milestones: [
        'Implement a 2-entry skid buffer breaking both forward (`valid`/`data`) and backward (`ready`) timing paths.',
        'Build a parameterized synchronous FIFO supporting simultaneous push/pop when full or empty.',
        'Write SVA protocol assertions verifying data stability while `valid && !ready` and zero dropped/duplicated words.',
        'Run 100,000 randomized stress cycles sweeping producer/consumer stall probabilities from 0% to 95%.',
      ],
      stretch: 'Prove FIFO ordering and non-overflow mathematically for all inputs using SymbiYosys formal verification.',
    },
    {
      id: 'vlsi-digital-design-async-cdc-fifo',
      title: 'Dual-clock Gray-coded asynchronous FIFO',
      level: 'advanced',
      pitch:
        'Architect a production-style dual-clock asynchronous FIFO crossing arbitrary unrelated clock frequencies using Gray-coded pointer synchronization, safe reset synchronizers per domain, and separate full/empty generation. Stress-test across rational and irrational clock ratios (e.g., 100MHz ↔ 37.3MHz) in simulation and formal proofs.',
      skills: ['Clock domain crossing', 'Gray code', 'Async FIFOs', 'Formal verification'],
      milestones: [
        'Implement Gray-to-binary / binary-to-Gray converters with registered Gray outputs before crossing domains.',
        'Add 2-FF pointer synchronizers and independent async-assert/sync-deassert reset synchronizers per clock domain.',
        'Verify zero corrupted words across fast-to-slow, slow-to-fast, and drifting clock-ratio stress tests.',
        'Write SDC constraints (`set_clock_groups` / `set_max_delay -datapath_only`) for the CDC paths.',
      ],
      stretch: 'Add a toggle-based pulse synchronizer and closed-loop handshake bridge for configuration registers.',
    },
    {
      id: 'vlsi-digital-design-axi4-dma-core',
      title: 'AXI4-Lite CSR & AXI-Stream DMA engine',
      level: 'advanced',
      pitch:
        'Design a memory-mapped DMA engine controlled via AXI4-Lite configuration registers that moves burst streams between an SRAM bank and an AXI4-Stream accelerator interface. Build a constrained-random verification environment with functional coverage bins closing burst lengths, alignment boundaries, and error responses.',
      skills: ['AXI4 / AXI-Lite', 'SRAM interfacing', 'Constrained-random verification', 'Functional coverage'],
      milestones: [
        'Implement an AXI4-Lite CSR slave supporting status, base address, transfer length, and interrupt masks.',
        'Build the burst-capable DMA read/write master respecting 4KB address boundary splitting rules.',
        'Verify protocol compliance with SVA/formal AXI monitors and a scoreboard checking exact memory contents.',
        'Define functional coverage bins (burst lengths, backpressure, unaligned sizes) and drive coverage to 100%.',
      ],
      stretch: 'Integrate the DMA engine with your pipelined FIR filter on an FPGA and stream audio or synthetic signals.',
    },
    {
      id: 'vlsi-digital-design-rv32i-pipeline',
      title: '5-stage pipelined RISC-V (RV32I) core on FPGA',
      level: 'advanced',
      pitch:
        'Design and verify a 5-stage pipelined RV32I processor (IF, ID, EX, MEM, WB) with full data-hazard forwarding, load-use stalling, branch flushing, and synchronous instruction/data memories. Pass the official RISC-V architectural compliance suite and boot a C program compiled with GCC on an FPGA or Verilator.',
      skills: ['Microarchitecture', 'Pipeline hazards', 'RISC-V ISA', 'FPGA bring-up'],
      milestones: [
        'Implement decode, register file, ALU, branch comparator, and synchronous memory stages cleanly in SystemVerilog.',
        'Add EX/MEM and MEM/WB forwarding paths plus 1-cycle load-use interlock and taken-branch pipeline flush.',
        'Pass the full RV32I instruction test suite comparing committed architectural state against Spike/ISA oracle.',
        'Compile a C program (e.g., matrix multiply or UART monitor) with `riscv32-unknown-elf-gcc` and run it on your core.',
      ],
      stretch: 'Add a direct-mapped instruction cache and hardware cycle/instruction performance counters (`mcycle`/`minstret`).',
    },
    {
      id: 'vlsi-digital-design-sta-closure-lab',
      title: 'Multi-corner STA timing closure & clock-gating study',
      level: 'expert',
      pitch:
        'Synthesize your RV32I core or DSP accelerator onto the open-source Sky130 or ASAP7 standard-cell library, write complete SDC constraints, and close both setup (slow corner) and hold (fast corner) timing while cutting dynamic power via Integrated Clock Gating.',
      skills: ['SDC constraints', 'Static Timing Analysis', 'Timing closure', 'Low-power design'],
      milestones: [
        'Synthesize RTL to gate-level netlist in Yosys and author clean SDC clock, I/O delay, and uncertainty files.',
        'Analyze WNS/TNS critical paths in OpenSTA across slow/typical/fast PVT corners.',
        'Iterate RTL pipelining and retiming to boost achievable `f_max` by ≥ 40% with zero hold violations.',
        'Add ICG clock gating to idle datapath banks and measure toggle/dynamic power reduction via VCD activity.',
      ],
      stretch: 'Run combinational Logic Equivalence Checking (LEC) proving post-synthesis netlist equals golden RTL.',
    },
    {
      id: 'vlsi-digital-design-rtl-to-gdsii-tapeout',
      title: 'Open-PDK RTL-to-GDSII signoff & tapeout package',
      level: 'expert',
      pitch:
        'Take a complete verified peripheral or processor core all the way through LibreLane / OpenLane on the SkyWater Sky130 PDK—producing a clean GDSII layout with balanced clock tree, zero DRC/LVS/antenna violations, post-route SPEF timing closure, and gate-level SDF simulation evidence.',
      skills: ['Physical design (PnR)', 'DRC / LVS signoff', 'Post-route STA', 'Open-PDK tapeout'],
      milestones: [
        'Configure floorplan utilization, pin placement, PDN stripes, and macro placement in OpenLane/LibreLane.',
        'Run placement, Clock Tree Synthesis, global/detailed routing, and parasitic SPEF extraction.',
        'Close post-route multi-corner setup/hold STA and resolve every Magic DRC, Netgen LVS, and antenna error.',
        'Run post-layout gate-level simulation with SDF timing back-annotation and package a tapeout-ready signoff report.',
      ],
      stretch: 'Submit the hardened macro to a Tiny Tapeout shuttle and write a post-silicon bring-up test plan.',
    },
  ],
  certifications: ['ipc-cis'],
  books: [
    'harris-digital',
    'cmos-vlsi',
    'verilog-hdl',
    'vhdl-designers',
    'fpga-verilog',
    'microelectronics',
  ],
}
