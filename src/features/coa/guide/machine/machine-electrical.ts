import type { Chapter } from '../types'

export const chapter: Chapter = {
  id: 'machine-electrical',
  part: 'machine',
  title: 'Electricity, transistors and logic',
  summary:
    'Go below the instruction set: a transistor is a voltage-controlled switch, CMOS gates compute with it, and a clock decides when millions of gates commit a result.',
  sections: [
    {
      id: 'elec-transistor',
      title: 'A transistor is a voltage-controlled switch',
      tags: ['MOSFET', 'CMOS', 'inverter', 'leakage'],
      scene: 'cmos-logic',
      paragraphs: [
        'A modern processor is built from billions of metal-oxide-semiconductor field-effect transistors, or MOSFETs. Each transistor has a gate electrode separated from a silicon channel by a thin insulating oxide, plus source and drain terminals at either end of that channel. A voltage on the gate attracts or repels carriers underneath the oxide, turning the channel into a low-resistance path or leaving it almost insulating.',
        'Digital design uses two complementary kinds of transistor. An n-channel MOSFET conducts when its gate is near the positive supply, while a p-channel MOSFET conducts when its gate is near ground. A CMOS inverter places one of each in series between the supply rails and ties both gates to the input. A high input turns the n-channel device on and the p-channel device off, pulling the output to ground through a low-resistance path.',
        'The complementary pair is what makes CMOS efficient. In a steady high or low state one transistor is off, so there is no direct path from supply to ground through the gate. Current still leaks through thin oxides and off transistors, and a brief short-circuit current flows while the input crosses the switching threshold. Dynamic power dominates when a circuit switches often, while leakage dominates when it sits idle at high temperature.',
        'Process names such as “3 nm” are marketing labels rather than a single physical dimension. FinFET and gate-all-around transistors wrap the gate around a tall fin or stacked nanosheets to keep control of a very short channel. Designers choose a supply voltage, threshold voltage and transistor width for each standard cell, trading speed against leakage and area across the chip.',
      ],
      rules: [
        'The gate is insulated; it controls current rather than supplying it.',
        'CMOS avoids a steady supply-to-ground path in either logic state.',
        'Dynamic power rises with activity, capacitance and the square of voltage.',
        'A smaller process node does not automatically make every circuit faster.',
      ],
      example:
        'Suppose a block switches 10 pF of load capacitance at 1.0 V and an activity factor of 0.1, one transition per clock at 1 GHz. Dynamic power is 0.1 × 10 pF × (1.0 V)² × 1 GHz = 1 mW. Raising the supply to 1.2 V would push the same switching to about 1.44 mW before any leakage or short-circuit current.',
      practice: [
        ['Why does a CMOS inverter draw so little current while its output is stable?', 'One of the two series transistors is off in each stable state, so the supply-to-ground path is blocked and only leakage remains.'],
        ['What happens to dynamic power if voltage is reduced by 20% at the same frequency and activity?', 'It falls by roughly 36%, because dynamic power is proportional to the square of the supply voltage.'],
        ['Why is a “5 nm” label not enough to compare two processors?', 'The label does not specify gate length, fin pitch, supply voltage, leakage or the standard-cell library, all of which affect real performance and power.'],
      ],
    },
    {
      id: 'elec-gates',
      title: 'Build adders and multiplexers from NAND gates',
      tags: ['logic gates', 'NAND', 'adder', 'propagation delay'],
      scene: 'cmos-logic',
      paragraphs: [
        'Boolean algebra describes a digital circuit as a function of its inputs, and a small set of gates can implement any function. NAND is universal: AND, OR, NOT and XOR can all be built from NAND gates alone. A static CMOS NAND gate uses two p-channel transistors in parallel and two n-channel transistors in series, so it needs four transistors rather than the two of an inverter.',
        'Arithmetic is built by composing those gates. A half adder produces a sum and a carry from two bits, and a full adder adds a carry-in as well. Chaining full adders creates a ripple-carry adder, where each stage must wait for the carry from the stage below it. Carry-lookahead logic computes group generate and propagate signals so wide adders do not pay that serial delay on every operation.',
        'Combinational logic settles after a propagation delay that depends on the number of gate stages, the load capacitance and the drive strength of each cell. A circuit can produce brief wrong outputs, called glitches, while different paths settle at different times. Sequential logic avoids acting on those intermediate values by capturing results only at a clock edge, after the slowest path has had time to settle.',
        'Synthesis tools map a hardware description into a library of standard cells, then place and route those cells on the die. The resulting netlist is not a software program: every gate occupies area, consumes leakage power and adds wire delay. A faster adder may cost more area and power, which is why processor designs choose different adder structures for different pipelines.',
      ],
      rules: [
        'NAND is a universal gate; any Boolean function can be built from it.',
        'A ripple-carry adder delays in proportion to its width.',
        'Propagation delay includes both gate delay and wire delay.',
        'Sequential logic samples combinational results only after they settle.',
      ],
      example:
        'Imagine a 64-bit ripple-carry adder whose full adder needs 200 ps for the carry to cross one stage. The worst-case carry path is about 64 × 200 ps = 12.8 ns. At a 3 GHz clock, one cycle is 333 ps, so this adder cannot finish in a single cycle; a carry-lookahead or prefix structure is needed to shorten the critical path.',
      practice: [
        ['How many transistors does a static CMOS 2-input NAND gate use?', 'Four: two p-channel transistors in parallel and two n-channel transistors in series.'],
        ['Why does a wider ripple-carry adder become slower?', 'The carry must propagate through every stage in sequence, so the critical path grows roughly linearly with width.'],
        ['What is the purpose of a clock edge in front of combinational logic?', 'It gives the logic time to settle and then captures a stable result in a register or flip-flop.'],
      ],
    },
    {
      id: 'elec-storage',
      title: 'Store a bit in a latch, an SRAM cell or a capacitor',
      tags: ['flip-flop', 'SRAM', 'DRAM', 'setup and hold'],
      scene: 'dram-bank',
      paragraphs: [
        'A bit can be stored in several physical ways, and each choice trades area, speed and refresh overhead. A pair of cross-coupled inverters forms a bistable loop: one output reinforces the other, so the loop settles in one of two stable states. A static RAM cell adds two access transistors to that loop, giving the familiar six-transistor 6T SRAM cell used in registers and caches.',
        'A dynamic RAM cell stores the bit as charge on a capacitor and uses a single access transistor to connect that capacitor to a bit line. The capacitor is tiny, so the charge leaks away and must be refreshed periodically. A flash cell traps charge on a floating gate or in a charge-trap layer, retaining data without power but requiring much higher voltages to program and erase.',
        'Sequential storage also imposes timing rules. Data must be stable for a setup time before the clock edge and remain stable for a hold time after it. If those windows are violated, the flip-flop can enter a metastable state and produce an unpredictable value for a while. Synchronizers use multiple stages to reduce the chance that metastability propagates into a clock domain.',
        'The hierarchy follows from those physics. Registers are small and fast because they sit beside the execution units. SRAM caches are larger but still expensive per bit. DRAM offers gigabytes at low cost per bit but needs refresh and a long off-chip trip. Flash and disk trade even more latency for non-volatility and capacity.',
      ],
      rules: [
        'A latch stores state by positive feedback, not by holding a charge.',
        'DRAM needs periodic refresh because its capacitor leaks.',
        'Setup and hold windows define when data must be stable around a clock edge.',
        'Metastability is a probability problem, not a value that can be ignored.',
      ],
      example:
        'DDR5 refresh is commonly specified over a 64 ms window. If a bank has 8192 rows, an average refresh interval is 64 ms ÷ 8192 ≈ 7.8 µs per row. During that refresh the bank is unavailable for normal accesses, which is one reason sustained DRAM bandwidth is lower than the raw pin rate suggests.',
      practice: [
        ['Why does an SRAM cell not need refresh?', 'Its cross-coupled inverters continuously reinforce one of two stable states as long as power is applied.'],
        ['What happens if data changes inside a flip-flop setup window?', 'The flip-flop can become metastable, so the captured value may be unpredictable until the loop resolves.'],
        ['Why is DRAM cheaper per bit than SRAM?', 'A DRAM cell uses one transistor and one capacitor, while an SRAM cell needs several transistors to hold the same bit.'],
      ],
    },
    {
      id: 'elec-clock',
      title: 'Deliver a clock without racing the data',
      tags: ['clock tree', 'PLL', 'skew', 'jitter', 'DVFS'],
      scene: 'cpu-die',
      paragraphs: [
        'A processor does not have one clock everywhere. A phase-locked loop multiplies a stable reference into a faster core clock, and a distribution tree buffers that clock across a large die. The tree is balanced so that the clock arrives at different registers at nearly the same time. Any remaining difference is called skew, while short-term variation is called jitter.',
        'Skew and jitter reduce the time available for logic. If one register launches data late and the next register captures it early, the data has less than a full clock period to propagate. Designers budget for this by analyzing setup and hold paths at the slow and fast corners of the process, voltage and temperature range. They also add margin for aging and supply noise.',
        'Clock frequency is tied to supply voltage. A higher voltage makes transistors switch faster, so a core can run at a higher frequency, but dynamic power rises with the square of that voltage. Dynamic voltage and frequency scaling chooses operating points to fit a power or thermal budget. Clock gating saves even more by stopping the clock to idle blocks instead of letting them switch every cycle.',
        'Chip-to-chip links cannot rely on a shared board clock at multi-gigabit rates. Serial links embed the clock in the data transitions and recover it at the receiver, a technique called clock and data recovery. Source-synchronous interfaces such as DDR forward a strobe alongside the data so the receiver can sample at the right moment despite flight-time differences.',
      ],
      rules: [
        'Clock period is the reciprocal of frequency.',
        'Skew and jitter consume part of every timing budget.',
        'Higher frequency normally requires more supply voltage and more power.',
        'Fast serial links recover timing from the data stream itself.',
      ],
      example:
        'At 4 GHz a clock period is 250 ps. If clock skew plus jitter consumes 50 ps, only about 200 ps remains for the logic path, register setup and any margin. That is a 20% reduction, which can force a design to add pipeline stages or lower the target frequency even though the transistors themselves did not change.',
      practice: [
        ['What is the difference between clock skew and jitter?', 'Skew is a static arrival-time difference between destinations, while jitter is short-term variation around the intended edge.'],
        ['Why does raising frequency usually increase power?', 'It requires more voltage for the same logic depth and switches capacitance more often, and dynamic power depends on both voltage squared and frequency.'],
        ['How does a serial link recover a clock without a separate wire?', 'It uses transitions in the received data to drive a clock-recovery circuit that locks onto the bit rate.'],
      ],
    },
    {
      id: 'elec-signal',
      title: 'Move a bit across copper without losing it',
      tags: ['transmission line', 'differential', 'PCIe', 'eye diagram'],
      scene: 'pcie-dma',
      paragraphs: [
        'At multi-gigabit rates a copper trace is not a simple wire. It behaves as a transmission line with a characteristic impedance, and a signal reflects when it reaches an impedance mismatch. Designers control trace width, dielectric thickness and spacing to hold a target impedance, then terminate the line so energy is absorbed rather than reflected back into the driver.',
        'High-speed links use differential pairs: two traces carry equal and opposite signals, and the receiver looks at the voltage difference. Noise coupled equally into both traces appears as common mode and is largely rejected. The pair also radiates less because the two currents are close together and opposite. PCI Express, USB, Ethernet and DisplayPort all use differential lanes for this reason.',
        'A link must also encode the data so the receiver can recover timing and maintain DC balance. Early PCIe used 8b/10b encoding, which spends two bits for every eight bits of payload. PCIe 3.0 and later use 128b/130b, reducing that overhead to about 1.5%. Scrambling spreads the spectrum, and equalization compensates for the low-pass behaviour of the channel.',
        'Signal integrity is measured with an eye diagram, which overlays many bit transitions. A wide-open eye means the receiver has a clear voltage and timing window in which to sample. Crosstalk, reflections, jitter and power-supply noise all close the eye. A link that trains at a lower width or speed is often protecting itself from a channel that cannot support the higher rate reliably.',
      ],
      rules: [
        'A fast trace behaves as a transmission line, not an ideal wire.',
        'Differential signalling rejects common-mode noise.',
        'Encoding overhead reduces the payload rate below the raw line rate.',
        'A closed eye diagram predicts bit errors, even if the link sometimes works.',
      ],
      example:
        'PCIe 4.0 runs at 16 gigatransfers per second, so one unit interval is 1 ÷ 16 × 10⁹ = 62.5 ps. With 128b/130b encoding, an x4 link carries at most 16 × 4 × (128 ÷ 130) ÷ 8 ≈ 7.88 GB/s in one direction before packet overhead. A narrow eye at 62.5 ps leaves very little margin for reflections or jitter.',
      practice: [
        ['Why does a differential pair reject noise better than a single-ended trace?', 'The receiver subtracts the two signals, so noise that couples equally into both traces cancels at the input.'],
        ['What does 128b/130b encoding cost in payload overhead?', 'Two extra bits per 130 transmitted bits, or about 1.5%, compared with 25% overhead for 8b/10b.'],
        ['What does a closed eye diagram tell you about a link?', 'The voltage and timing margin at the receiver is too small, so the bit error rate will rise or the link may fail to train.'],
      ],
    },
    {
      id: 'elec-power',
      title: 'Deliver current and remove the heat',
      tags: ['VRM', 'decoupling', 'thermal', 'energy'],
      scene: 'motherboard',
      paragraphs: [
        'A desktop power supply delivers 12 V to the board, but a CPU core may need around 1 V at hundreds of amperes. A voltage regulator module converts the higher voltage close to the socket, using switching transistors, inductors and capacitors. Multiple phases share the current and interleave their switching so the output ripple is smaller than a single converter could achieve.',
        'The load can change faster than the regulator’s control loop can respond. Decoupling capacitors near the socket and inside the package release stored charge during that interval, keeping the supply voltage within the range the transistors need. The resulting power delivery network has a low impedance across a wide frequency range, from the board capacitors to the on-die capacitance.',
        'Almost all of the electrical energy delivered to a processor becomes heat. The package spreads heat into a heatsink, and a fan or liquid loop carries it into the air. Thermal resistance relates the temperature rise to the power dissipated, so a smaller heatsink or slower fan raises the junction temperature. Firmware reduces frequency or voltage when a temperature or power limit is reached, which is why a thin laptop can slow down under a sustained load.',
        'Energy and power are different quantities. Power is the rate of energy use, while energy is power multiplied by time. A processor that finishes a task quickly at high power can use less total energy than one that runs slowly for longer, depending on the workload and the idle power of the rest of the system. Battery life and electricity bills depend on energy, not on the peak wattage alone.',
      ],
      rules: [
        'Power is voltage times current; energy is power times time.',
        'Resistive loss grows with the square of current.',
        'Decoupling supplies charge during fast load transients.',
        'Thermal throttling protects the junction by lowering performance.',
      ],
      example:
        'A core draws 250 W at 1.2 V, so its supply current is about 250 ÷ 1.2 ≈ 208 A. If the path from the regulator to the die has just 1 mΩ of resistance, the loss is I²R ≈ 208² × 0.001 ≈ 43 W. That is why power delivery uses many parallel phases, wide copper planes and capacitors close to the load.',
      practice: [
        ['Why does a CPU need a regulator close to the socket?', 'Delivering hundreds of amperes at about 1 V over a long path would lose too much power and produce unacceptable voltage droop.'],
        ['What is the difference between power and energy?', 'Power is the instantaneous rate of energy transfer; energy is that rate integrated over time, so it depends on how long the power is drawn.'],
        ['Why can a laptop slow down after a few minutes of load?', 'The cooling system reaches its thermal limit, so firmware lowers frequency or voltage to keep the processor within a safe temperature.'],
      ],
    },
  ],
}
