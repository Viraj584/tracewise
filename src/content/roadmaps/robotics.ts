import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "robotics",
  title: "Robotics",
  summary: "Integrate sensing, estimation and feedback into a mobile robot.",
  visual: "i2c-bus",
  outcome: "Portfolio evidence: Complete a delivery and stop safely after sensor loss.",
  nodes: [
    {
      id: "coordinate-frames",
      title: "Coordinate frames",
      level: "foundation",
      summary: "Describe a pose relative to a named frame.",
      topics: ["Coordinate frames"],
      dependsOn: [],
      languages: ["cpp", "python"]
    },
    {
      id: "rigid-transforms",
      title: "Rigid transforms",
      level: "foundation",
      summary: "Compose rotations and translations in order.",
      topics: ["Rigid transforms"],
      dependsOn: [],
      languages: ["cpp", "python"]
    },
    {
      id: "frame-trees",
      title: "Frame trees",
      level: "foundation",
      summary: "Transform a sensor reading into the robot frame.",
      topics: ["Frame trees", "Coordinate frames", "Rigid transforms"],
      dependsOn: ["coordinate-frames", "rigid-transforms"],
      languages: ["cpp", "python"]
    },
    {
      id: "wheel-geometry",
      title: "Wheel geometry",
      level: "core",
      summary: "Map wheel motion to body velocity.",
      topics: ["Wheel geometry"],
      dependsOn: ["frame-trees"],
      languages: ["cpp", "python"]
    },
    {
      id: "encoders",
      title: "Encoders",
      level: "core",
      summary: "Convert tick counts into distance.",
      topics: ["Encoders"],
      dependsOn: ["coordinate-frames"],
      languages: ["cpp", "python"]
    },
    {
      id: "odometry",
      title: "Odometry",
      level: "core",
      summary: "Integrate incremental motion and quantify drift.",
      topics: ["Odometry", "Wheel geometry", "Encoders"],
      dependsOn: ["wheel-geometry", "encoders"],
      languages: ["cpp", "python"]
    },
    {
      id: "sensor-noise",
      title: "Sensor noise",
      level: "core",
      summary: "Estimate bias and variance from stationary readings.",
      topics: ["Sensor noise"],
      dependsOn: ["odometry"],
      languages: ["cpp", "python"]
    },
    {
      id: "time-alignment",
      title: "Time alignment",
      level: "core",
      summary: "Match observations with poses at capture time.",
      topics: ["Time alignment"],
      dependsOn: ["wheel-geometry"],
      languages: ["cpp", "python"]
    },
    {
      id: "state-estimation",
      title: "State estimation",
      level: "core",
      summary: "Fuse uncertain predictions with observations.",
      topics: ["State estimation", "Sensor noise", "Time alignment"],
      dependsOn: ["sensor-noise", "time-alignment"],
      languages: ["cpp", "python"]
    },
    {
      id: "feedback-loops",
      title: "Feedback loops",
      level: "advanced",
      summary: "Relate error to corrective actuation.",
      topics: ["Feedback loops"],
      dependsOn: ["state-estimation"],
      languages: ["cpp", "python"]
    },
    {
      id: "actuator-limits",
      title: "Actuator limits",
      level: "advanced",
      summary: "Model saturation and dead zones.",
      topics: ["Actuator limits"],
      dependsOn: ["sensor-noise"],
      languages: ["cpp", "python"]
    },
    {
      id: "control-tuning",
      title: "Control tuning",
      level: "advanced",
      summary: "Measure overshoot and settling time.",
      topics: ["Control tuning", "Feedback loops", "Actuator limits"],
      dependsOn: ["feedback-loops", "actuator-limits"],
      languages: ["cpp", "python"]
    },
    {
      id: "occupancy-maps",
      title: "Occupancy maps",
      level: "advanced",
      summary: "Represent observed free and occupied space.",
      topics: ["Occupancy maps"],
      dependsOn: ["control-tuning"],
      languages: ["cpp", "python"]
    },
    {
      id: "graph-search",
      title: "Graph search",
      level: "advanced",
      summary: "Choose a feasible route on a grid.",
      topics: ["Graph search"],
      dependsOn: ["feedback-loops"],
      languages: ["cpp", "python"]
    },
    {
      id: "motion-planning",
      title: "Motion planning",
      level: "advanced",
      summary: "Account for footprint and stopping distance.",
      topics: ["Motion planning", "Occupancy maps", "Graph search"],
      dependsOn: ["occupancy-maps", "graph-search"],
      languages: ["cpp", "python"]
    },
    {
      id: "message-interfaces",
      title: "Message interfaces",
      level: "expert",
      summary: "Specify frame, units and time for every topic.",
      topics: ["Message interfaces"],
      dependsOn: ["motion-planning"],
      languages: ["cpp", "python"]
    },
    {
      id: "fault-handling",
      title: "Fault handling",
      level: "expert",
      summary: "Enter a safe stopped state on stale input.",
      topics: ["Fault handling"],
      dependsOn: ["occupancy-maps"],
      languages: ["cpp", "python"]
    },
    {
      id: "system-integration",
      title: "System integration",
      level: "expert",
      summary: "Replay recorded telemetry through the full stack.",
      topics: ["System integration", "Message interfaces", "Fault handling"],
      dependsOn: ["message-interfaces", "fault-handling"],
      languages: ["cpp", "python"]
    }
  ],
  projects: [
    {
      id: "robotics-pose-viewer",
      title: "Pose viewer",
      level: "foundation",
      pitch: "Draw transformed landmarks and verify inverse mappings.",
      skills: ["Coordinate frames", "Rigid transforms", "Frame trees"]
    },
    {
      id: "robotics-virtual-rover",
      title: "Virtual rover",
      level: "core",
      pitch: "Compare an odometry trace against simulated ground truth.",
      skills: ["Wheel geometry", "Encoders", "Odometry"]
    },
    {
      id: "robotics-pose-estimator",
      title: "Pose estimator",
      level: "core",
      pitch: "Plot position error before and after a sensor update.",
      skills: ["Sensor noise", "Time alignment", "State estimation"]
    },
    {
      id: "robotics-heading-controller",
      title: "Heading controller",
      level: "advanced",
      pitch: "Track a step command under two simulated payloads.",
      skills: ["Feedback loops", "Actuator limits", "Control tuning"]
    },
    {
      id: "robotics-indoor-planner",
      title: "Indoor planner",
      level: "advanced",
      pitch: "Reject routes that fit a point but cannot fit the rover.",
      skills: ["Occupancy maps", "Graph search", "Motion planning"]
    },
    {
      id: "robotics-delivery-rover-simulation",
      title: "Delivery rover simulation",
      level: "expert",
      pitch: "Complete a delivery and stop safely after sensor loss.",
      skills: ["Message interfaces", "Fault handling", "System integration"]
    }
  ],
  certifications: ["ipc-cis"],
  books: ["modern-robotics", "probabilistic-robotics"]
}

