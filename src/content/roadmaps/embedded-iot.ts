import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "embedded-iot",
  title: "Embedded systems and IoT",
  summary: "Build devices with measured timing, power consumption and connectivity.",
  visual: "i2c-bus",
  outcome: "Portfolio evidence: Demonstrate disconnected operation and recovery from an interrupted update.",
  nodes: [
    {
      id: "logic-levels",
      title: "Logic levels",
      level: "foundation",
      summary: "Match input limits to output voltages.",
      topics: ["Logic levels"],
      dependsOn: [],
      languages: ["c", "cpp"]
    },
    {
      id: "gpio",
      title: "GPIO",
      level: "foundation",
      summary: "Configure a pin and its idle state.",
      topics: ["GPIO"],
      dependsOn: [],
      languages: ["c", "cpp"]
    },
    {
      id: "input-conditioning",
      title: "Input conditioning",
      level: "foundation",
      summary: "Debounce a switch using sampled transitions.",
      topics: ["Input conditioning", "Logic levels", "GPIO"],
      dependsOn: ["logic-levels", "gpio"],
      languages: ["c", "cpp"]
    },
    {
      id: "timer-clocks",
      title: "Timer clocks",
      level: "core",
      summary: "Calculate tick periods from prescalers.",
      topics: ["Timer clocks"],
      dependsOn: ["input-conditioning"],
      languages: ["c", "cpp"]
    },
    {
      id: "interrupts",
      title: "Interrupts",
      level: "core",
      summary: "Bound work performed inside an interrupt.",
      topics: ["Interrupts"],
      dependsOn: ["logic-levels"],
      languages: ["c", "cpp"]
    },
    {
      id: "periodic-sampling",
      title: "Periodic sampling",
      level: "core",
      summary: "Timestamp measurements against a steady timer.",
      topics: ["Periodic sampling", "Timer clocks", "Interrupts"],
      dependsOn: ["timer-clocks", "interrupts"],
      languages: ["c", "cpp"]
    },
    {
      id: "bus-framing",
      title: "Bus framing",
      level: "core",
      summary: "Decode address and payload fields.",
      topics: ["Bus framing"],
      dependsOn: ["periodic-sampling"],
      languages: ["c", "cpp"]
    },
    {
      id: "datasheets",
      title: "Datasheets",
      level: "core",
      summary: "Locate timing limits and register defaults.",
      topics: ["Datasheets"],
      dependsOn: ["timer-clocks"],
      languages: ["c", "cpp"]
    },
    {
      id: "sensor-drivers",
      title: "Sensor drivers",
      level: "core",
      summary: "Check an identity register before sampling.",
      topics: ["Sensor drivers", "Bus framing", "Datasheets"],
      dependsOn: ["bus-framing", "datasheets"],
      languages: ["c", "cpp"]
    },
    {
      id: "task-scheduling",
      title: "Task scheduling",
      level: "advanced",
      summary: "Choose priorities from timing requirements.",
      topics: ["Task scheduling"],
      dependsOn: ["sensor-drivers"],
      languages: ["c", "cpp"]
    },
    {
      id: "queues",
      title: "Queues",
      level: "advanced",
      summary: "Transfer ownership between tasks.",
      topics: ["Queues"],
      dependsOn: ["bus-framing"],
      languages: ["c", "cpp"]
    },
    {
      id: "rtos-integration",
      title: "RTOS integration",
      level: "advanced",
      summary: "Separate acquisition and reporting deadlines.",
      topics: ["RTOS integration", "Task scheduling", "Queues"],
      dependsOn: ["task-scheduling", "queues"],
      languages: ["c", "cpp"]
    },
    {
      id: "radio-links",
      title: "Radio links",
      level: "advanced",
      summary: "Estimate packet airtime and duty cycle.",
      topics: ["Radio links"],
      dependsOn: ["rtos-integration"],
      languages: ["c", "cpp"]
    },
    {
      id: "sleep-states",
      title: "Sleep states",
      level: "advanced",
      summary: "Measure current across wake cycles.",
      topics: ["Sleep states"],
      dependsOn: ["task-scheduling"],
      languages: ["c", "cpp"]
    },
    {
      id: "energy-budgeting",
      title: "Energy budgeting",
      level: "advanced",
      summary: "Trade sample frequency for battery life.",
      topics: ["Energy budgeting", "Radio links", "Sleep states"],
      dependsOn: ["radio-links", "sleep-states"],
      languages: ["c", "cpp"]
    },
    {
      id: "device-identity",
      title: "Device identity",
      level: "expert",
      summary: "Provision per-device credentials.",
      topics: ["Device identity"],
      dependsOn: ["energy-budgeting"],
      languages: ["c", "cpp"]
    },
    {
      id: "update-recovery",
      title: "Update recovery",
      level: "expert",
      summary: "Retain a known bootable image.",
      topics: ["Update recovery"],
      dependsOn: ["radio-links"],
      languages: ["c", "cpp"]
    },
    {
      id: "fleet-operation",
      title: "Fleet operation",
      level: "expert",
      summary: "Version telemetry and stage updates.",
      topics: ["Fleet operation", "Device identity", "Update recovery"],
      dependsOn: ["device-identity", "update-recovery"],
      languages: ["c", "cpp"]
    }
  ],
  projects: [
    {
      id: "embedded-iot-button-logger",
      title: "Button logger",
      level: "foundation",
      pitch: "Record one event per press and release.",
      skills: ["Logic levels", "GPIO", "Input conditioning"]
    },
    {
      id: "embedded-iot-sampling-scope",
      title: "Sampling scope",
      level: "core",
      pitch: "Compare scheduled and actual sample intervals.",
      skills: ["Timer clocks", "Interrupts", "Periodic sampling"]
    },
    {
      id: "embedded-iot-climate-logger",
      title: "Climate logger",
      level: "core",
      pitch: "Capture calibrated readings with error flags.",
      skills: ["Bus framing", "Datasheets", "Sensor drivers"]
    },
    {
      id: "embedded-iot-telemetry-node",
      title: "Telemetry node",
      level: "advanced",
      pitch: "Measure missed deadlines under a slow consumer.",
      skills: ["Task scheduling", "Queues", "RTOS integration"]
    },
    {
      id: "embedded-iot-power-diary",
      title: "Power diary",
      level: "advanced",
      pitch: "Predict runtime from a measured duty cycle.",
      skills: ["Radio links", "Sleep states", "Energy budgeting"]
    },
    {
      id: "embedded-iot-greenhouse-station",
      title: "Greenhouse station",
      level: "expert",
      pitch: "Demonstrate disconnected operation and recovery from an interrupted update.",
      skills: ["Device identity", "Update recovery", "Fleet operation"]
    }
  ],
  certifications: ["ipc-cis"],
  books: ["making-embedded", "tinyml"]
}

