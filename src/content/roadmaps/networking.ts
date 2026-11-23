import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "networking",
  title: "Computer networking",
  summary: "Trace traffic across links and diagnose failures using protocol evidence.",
  visual: "packet-journey",
  outcome: "Portfolio evidence: Demonstrate expected paths before and after a simulated outage.",
  nodes: [
    {
      id: "frames",
      title: "Frames",
      level: "foundation",
      summary: "Identify source and destination link addresses.",
      topics: ["Frames"],
      dependsOn: [],
      languages: ["python", "go"]
    },
    {
      id: "ip-prefixes",
      title: "IP prefixes",
      level: "foundation",
      summary: "Compute whether addresses share a subnet.",
      topics: ["IP prefixes"],
      dependsOn: [],
      languages: ["python", "go"]
    },
    {
      id: "local-delivery",
      title: "Local delivery",
      level: "foundation",
      summary: "Trace neighbor discovery before packet transmission.",
      topics: ["Local delivery", "Frames", "IP prefixes"],
      dependsOn: ["frames", "ip-prefixes"],
      languages: ["python", "go"]
    },
    {
      id: "routing-tables",
      title: "Routing tables",
      level: "core",
      summary: "Choose a next hop by longest prefix.",
      topics: ["Routing tables"],
      dependsOn: ["local-delivery"],
      languages: ["python", "go"]
    },
    {
      id: "hop-limits",
      title: "Hop limits",
      level: "core",
      summary: "Explain why a looped packet eventually expires.",
      topics: ["Hop limits"],
      dependsOn: ["frames"],
      languages: ["python", "go"]
    },
    {
      id: "path-diagnosis",
      title: "Path diagnosis",
      level: "core",
      summary: "Locate a routing mismatch from supplied tables.",
      topics: ["Path diagnosis", "Routing tables", "Hop limits"],
      dependsOn: ["routing-tables", "hop-limits"],
      languages: ["python", "go"]
    },
    {
      id: "udp-datagrams",
      title: "UDP datagrams",
      level: "core",
      summary: "Preserve message boundaries at the receiver.",
      topics: ["UDP datagrams"],
      dependsOn: ["path-diagnosis"],
      languages: ["python", "go"]
    },
    {
      id: "tcp-streams",
      title: "TCP streams",
      level: "core",
      summary: "Distinguish sequence space from packet boundaries.",
      topics: ["TCP streams"],
      dependsOn: ["routing-tables"],
      languages: ["python", "go"]
    },
    {
      id: "transport-analysis",
      title: "Transport analysis",
      level: "core",
      summary: "Interpret retransmission and flow control in a capture.",
      topics: ["Transport analysis", "UDP datagrams", "TCP streams"],
      dependsOn: ["udp-datagrams", "tcp-streams"],
      languages: ["python", "go"]
    },
    {
      id: "dns-records",
      title: "DNS records",
      level: "advanced",
      summary: "Follow aliases and answer lifetimes.",
      topics: ["DNS records"],
      dependsOn: ["transport-analysis"],
      languages: ["python", "go"]
    },
    {
      id: "tls-identity",
      title: "TLS identity",
      level: "advanced",
      summary: "Verify the endpoint name against its certificate.",
      topics: ["TLS identity"],
      dependsOn: ["udp-datagrams"],
      languages: ["python", "go"]
    },
    {
      id: "application-diagnosis",
      title: "Application diagnosis",
      level: "advanced",
      summary: "Distinguish lookup errors from connection failures.",
      topics: ["Application diagnosis", "DNS records", "TLS identity"],
      dependsOn: ["dns-records", "tls-identity"],
      languages: ["python", "go"]
    },
    {
      id: "queueing",
      title: "Queueing",
      level: "advanced",
      summary: "Relate offered load to waiting time.",
      topics: ["Queueing"],
      dependsOn: ["application-diagnosis"],
      languages: ["python", "go"]
    },
    {
      id: "congestion-control",
      title: "Congestion control",
      level: "advanced",
      summary: "Observe sender behavior as capacity changes.",
      topics: ["Congestion control"],
      dependsOn: ["dns-records"],
      languages: ["python", "go"]
    },
    {
      id: "capacity-analysis",
      title: "Capacity analysis",
      level: "advanced",
      summary: "Separate propagation time from queue delay.",
      topics: ["Capacity analysis", "Queueing", "Congestion control"],
      dependsOn: ["queueing", "congestion-control"],
      languages: ["python", "go"]
    },
    {
      id: "routing-policy",
      title: "Routing policy",
      level: "expert",
      summary: "Separate path selection from forwarding.",
      topics: ["Routing policy"],
      dependsOn: ["capacity-analysis"],
      languages: ["python", "go"]
    },
    {
      id: "redundancy",
      title: "Redundancy",
      level: "expert",
      summary: "Model convergence after a link loss.",
      topics: ["Redundancy"],
      dependsOn: ["queueing"],
      languages: ["python", "go"]
    },
    {
      id: "network-operations",
      title: "Network operations",
      level: "expert",
      summary: "Validate reachability against an intended topology.",
      topics: ["Network operations", "Routing policy", "Redundancy"],
      dependsOn: ["routing-policy", "redundancy"],
      languages: ["python", "go"]
    }
  ],
  projects: [
    {
      id: "networking-lan-diagram",
      title: "LAN diagram",
      level: "foundation",
      pitch: "Annotate an owned host's interface and neighbor tables.",
      skills: ["Frames", "IP prefixes", "Local delivery"]
    },
    {
      id: "networking-route-workbook",
      title: "Route workbook",
      level: "core",
      pitch: "Predict forwarding decisions for overlapping prefixes.",
      skills: ["Routing tables", "Hop limits", "Path diagnosis"]
    },
    {
      id: "networking-trace-notebook",
      title: "Trace notebook",
      level: "core",
      pitch: "Annotate a provided transfer from handshake to close.",
      skills: ["UDP datagrams", "TCP streams", "Transport analysis"]
    },
    {
      id: "networking-service-diary",
      title: "Service diary",
      level: "advanced",
      pitch: "Classify sample client failures by protocol stage.",
      skills: ["DNS records", "TLS identity", "Application diagnosis"]
    },
    {
      id: "networking-link-simulator",
      title: "Link simulator",
      level: "advanced",
      pitch: "Compare latency under light and saturated traffic.",
      skills: ["Queueing", "Congestion control", "Capacity analysis"]
    },
    {
      id: "networking-branch-network-plan",
      title: "Branch network plan",
      level: "expert",
      pitch: "Demonstrate expected paths before and after a simulated outage.",
      skills: ["Routing policy", "Redundancy", "Network operations"]
    }
  ],
  certifications: ["ccna", "network-plus"],
  books: ["top-down", "tcp-illustrated"]
}

