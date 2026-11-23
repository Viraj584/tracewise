import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "vlsi-digital-design",
  title: "VLSI and digital design",
  summary: "Design and verify synchronous logic from RTL to timing reports.",
  visual: "logic-gates",
  outcome: "Portfolio evidence: Deliver synthesizable RTL with tests and timing evidence.",
  nodes: [
    {
      id: "boolean-algebra",
      title: "Boolean algebra",
      level: "foundation",
      summary: "Simplify a truth table into equations.",
      topics: ["Boolean algebra"],
      dependsOn: [],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "combinational-rtl",
      title: "Combinational RTL",
      level: "foundation",
      summary: "Assign outputs on every input path.",
      topics: ["Combinational RTL"],
      dependsOn: [],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "logic-verification",
      title: "Logic verification",
      level: "foundation",
      summary: "Compare a simulated circuit with an exhaustive table.",
      topics: ["Logic verification", "Boolean algebra", "Combinational RTL"],
      dependsOn: ["boolean-algebra", "combinational-rtl"],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "flip-flops",
      title: "Flip-flops",
      level: "core",
      summary: "Relate setup and hold windows to sampling.",
      topics: ["Flip-flops"],
      dependsOn: ["logic-verification"],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "clocked-rtl",
      title: "Clocked RTL",
      level: "core",
      summary: "Describe registers with explicit reset behavior.",
      topics: ["Clocked RTL"],
      dependsOn: ["boolean-algebra"],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "state-machines",
      title: "State machines",
      level: "core",
      summary: "Define legal transitions and safe defaults.",
      topics: ["State machines", "Flip-flops", "Clocked RTL"],
      dependsOn: ["flip-flops", "clocked-rtl"],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "arithmetic-widths",
      title: "Arithmetic widths",
      level: "core",
      summary: "Track carry and signed extension.",
      topics: ["Arithmetic widths"],
      dependsOn: ["state-machines"],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "pipelining",
      title: "Pipelining",
      level: "core",
      summary: "Insert registers along a long datapath.",
      topics: ["Pipelining"],
      dependsOn: ["flip-flops"],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "latency-tracking",
      title: "Latency tracking",
      level: "core",
      summary: "Align a valid signal with its computed result.",
      topics: ["Latency tracking", "Arithmetic widths", "Pipelining"],
      dependsOn: ["arithmetic-widths", "pipelining"],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "handshakes",
      title: "Handshakes",
      level: "advanced",
      summary: "Transfer data only on agreed valid and ready edges.",
      topics: ["Handshakes"],
      dependsOn: ["latency-tracking"],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "fifos",
      title: "FIFOs",
      level: "advanced",
      summary: "Track occupancy through simultaneous reads and writes.",
      topics: ["FIFOs"],
      dependsOn: ["arithmetic-widths"],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "flow-control",
      title: "Flow control",
      level: "advanced",
      summary: "Exercise backpressure without dropping words.",
      topics: ["Flow control", "Handshakes", "FIFOs"],
      dependsOn: ["handshakes", "fifos"],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "timing-constraints",
      title: "Timing constraints",
      level: "advanced",
      summary: "Specify clock periods and external delays.",
      topics: ["Timing constraints"],
      dependsOn: ["flow-control"],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "static-timing",
      title: "Static timing",
      level: "advanced",
      summary: "Interpret slack along a register path.",
      topics: ["Static timing"],
      dependsOn: ["handshakes"],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "synthesis-review",
      title: "Synthesis review",
      level: "advanced",
      summary: "Relate critical paths to RTL decisions.",
      topics: ["Synthesis review", "Timing constraints", "Static timing"],
      dependsOn: ["timing-constraints", "static-timing"],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "clock-domains",
      title: "Clock domains",
      level: "expert",
      summary: "Identify unsafe crossings in a block diagram.",
      topics: ["Clock domains"],
      dependsOn: ["synthesis-review"],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "physical-layout",
      title: "Physical layout",
      level: "expert",
      summary: "Trace placement, routing and parasitic effects.",
      topics: ["Physical layout"],
      dependsOn: ["timing-constraints"],
      languages: ["verilog", "vhdl"]
    },
    {
      id: "signoff-evidence",
      title: "Signoff evidence",
      level: "expert",
      summary: "Collect timing, verification and constraint assumptions.",
      topics: ["Signoff evidence", "Clock domains", "Physical layout"],
      dependsOn: ["clock-domains", "physical-layout"],
      languages: ["verilog", "vhdl"]
    }
  ],
  projects: [
    {
      id: "vlsi-digital-design-decoder-bench",
      title: "Decoder bench",
      level: "foundation",
      pitch: "Verify every input of a small address decoder.",
      skills: ["Boolean algebra", "Combinational RTL", "Logic verification"]
    },
    {
      id: "vlsi-digital-design-traffic-controller",
      title: "Traffic controller",
      level: "core",
      pitch: "Test every transition and reset during operation.",
      skills: ["Flip-flops", "Clocked RTL", "State machines"]
    },
    {
      id: "vlsi-digital-design-pipelined-adder",
      title: "Pipelined adder",
      level: "core",
      pitch: "Check ordered outputs against a cycle-aware scoreboard.",
      skills: ["Arithmetic widths", "Pipelining", "Latency tracking"]
    },
    {
      id: "vlsi-digital-design-stream-buffer",
      title: "Stream buffer",
      level: "advanced",
      pitch: "Randomize stalls and prove input and output sequences match.",
      skills: ["Handshakes", "FIFOs", "Flow control"]
    },
    {
      id: "vlsi-digital-design-timing-worksheet",
      title: "Timing worksheet",
      level: "advanced",
      pitch: "Compare timing and resource use before and after retiming.",
      skills: ["Timing constraints", "Static timing", "Synthesis review"]
    },
    {
      id: "vlsi-digital-design-sensor-interface-core",
      title: "Sensor interface core",
      level: "expert",
      pitch: "Deliver synthesizable RTL with tests and timing evidence.",
      skills: ["Clock domains", "Physical layout", "Signoff evidence"]
    }
  ],
  certifications: ["github-actions"],
  books: ["harris-digital", "cmos-vlsi"]
}

