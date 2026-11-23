import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "cloud",
  title: "Cloud architecture",
  summary: "Design cloud services with explicit identity, failure and cost boundaries.",
  visual: "cloud-regions",
  outcome: "Portfolio evidence: Restore sample data and measure time to serve a verified request.",
  nodes: [
    {
      id: "regions-and-zones",
      title: "Regions and zones",
      level: "foundation",
      summary: "Draw physical failure boundaries.",
      topics: ["Regions and zones"],
      dependsOn: [],
      languages: ["python", "bash"]
    },
    {
      id: "identity-policies",
      title: "Identity policies",
      level: "foundation",
      summary: "Grant a workload narrowly scoped access.",
      topics: ["Identity policies"],
      dependsOn: [],
      languages: ["python", "bash"]
    },
    {
      id: "account-setup",
      title: "Account setup",
      level: "foundation",
      summary: "Isolate a learning workload and set a billing alert.",
      topics: ["Account setup", "Regions and zones", "Identity policies"],
      dependsOn: ["regions-and-zones", "identity-policies"],
      languages: ["python", "bash"]
    },
    {
      id: "address-planning",
      title: "Address planning",
      level: "core",
      summary: "Allocate subnets without overlaps.",
      topics: ["Address planning"],
      dependsOn: ["account-setup"],
      languages: ["python", "bash"]
    },
    {
      id: "routes",
      title: "Routes",
      level: "core",
      summary: "Trace a packet through gateways and interfaces.",
      topics: ["Routes"],
      dependsOn: ["regions-and-zones"],
      languages: ["python", "bash"]
    },
    {
      id: "private-networking",
      title: "Private networking",
      level: "core",
      summary: "Connect two private application tiers.",
      topics: ["Private networking", "Address planning", "Routes"],
      dependsOn: ["address-planning", "routes"],
      languages: ["python", "bash"]
    },
    {
      id: "compute-choices",
      title: "Compute choices",
      level: "core",
      summary: "Compare instance and managed runtime constraints.",
      topics: ["Compute choices"],
      dependsOn: ["private-networking"],
      languages: ["python", "bash"]
    },
    {
      id: "object-storage",
      title: "Object storage",
      level: "core",
      summary: "Choose retention and lifecycle policies.",
      topics: ["Object storage"],
      dependsOn: ["address-planning"],
      languages: ["python", "bash"]
    },
    {
      id: "static-delivery",
      title: "Static delivery",
      level: "core",
      summary: "Serve versioned assets from object storage.",
      topics: ["Static delivery", "Compute choices", "Object storage"],
      dependsOn: ["compute-choices", "object-storage"],
      languages: ["python", "bash"]
    },
    {
      id: "managed-databases",
      title: "Managed databases",
      level: "advanced",
      summary: "Choose a consistency and backup model.",
      topics: ["Managed databases"],
      dependsOn: ["static-delivery"],
      languages: ["python", "bash"]
    },
    {
      id: "load-balancing",
      title: "Load balancing",
      level: "advanced",
      summary: "Distribute requests across healthy instances.",
      topics: ["Load balancing"],
      dependsOn: ["compute-choices"],
      languages: ["python", "bash"]
    },
    {
      id: "failure-domains",
      title: "Failure domains",
      level: "advanced",
      summary: "Place replicas across independent zones.",
      topics: ["Failure domains", "Managed databases", "Load balancing"],
      dependsOn: ["managed-databases", "load-balancing"],
      languages: ["python", "bash"]
    },
    {
      id: "elasticity",
      title: "Elasticity",
      level: "advanced",
      summary: "Select a scaling signal tied to demand.",
      topics: ["Elasticity"],
      dependsOn: ["failure-domains"],
      languages: ["python", "bash"]
    },
    {
      id: "cost-allocation",
      title: "Cost allocation",
      level: "advanced",
      summary: "Attribute spend to workload owners.",
      topics: ["Cost allocation"],
      dependsOn: ["managed-databases"],
      languages: ["python", "bash"]
    },
    {
      id: "capacity-planning",
      title: "Capacity planning",
      level: "advanced",
      summary: "Compare scaling behavior against a budget.",
      topics: ["Capacity planning", "Elasticity", "Cost allocation"],
      dependsOn: ["elasticity", "cost-allocation"],
      languages: ["python", "bash"]
    },
    {
      id: "recovery-objectives",
      title: "Recovery objectives",
      level: "expert",
      summary: "Translate business needs into restore targets.",
      topics: ["Recovery objectives"],
      dependsOn: ["capacity-planning"],
      languages: ["python", "bash"]
    },
    {
      id: "infrastructure-plans",
      title: "Infrastructure plans",
      level: "expert",
      summary: "Review dependencies before rebuilding.",
      topics: ["Infrastructure plans"],
      dependsOn: ["elasticity"],
      languages: ["python", "bash"]
    },
    {
      id: "regional-recovery",
      title: "Regional recovery",
      level: "expert",
      summary: "Reconstruct a service in an alternate location.",
      topics: ["Regional recovery", "Recovery objectives", "Infrastructure plans"],
      dependsOn: ["recovery-objectives", "infrastructure-plans"],
      languages: ["python", "bash"]
    }
  ],
  projects: [
    {
      id: "cloud-sandbox-account-plan",
      title: "Sandbox account plan",
      level: "foundation",
      pitch: "Document principal permissions and a cleanup procedure.",
      skills: ["Regions and zones", "Identity policies", "Account setup"]
    },
    {
      id: "cloud-subnet-atlas",
      title: "Subnet atlas",
      level: "core",
      pitch: "Diagram and verify a private application route.",
      skills: ["Address planning", "Routes", "Private networking"]
    },
    {
      id: "cloud-asset-publisher",
      title: "Asset publisher",
      level: "core",
      pitch: "Publish hashed assets and recover an older version.",
      skills: ["Compute choices", "Object storage", "Static delivery"]
    },
    {
      id: "cloud-resilient-catalog",
      title: "Resilient catalog",
      level: "advanced",
      pitch: "Measure service continuity when a replica stops.",
      skills: ["Managed databases", "Load balancing", "Failure domains"]
    },
    {
      id: "cloud-burst-calculator",
      title: "Burst calculator",
      level: "advanced",
      pitch: "Replay a demand trace against two provisioning policies.",
      skills: ["Elasticity", "Cost allocation", "Capacity planning"]
    },
    {
      id: "cloud-recovery-rehearsal",
      title: "Recovery rehearsal",
      level: "expert",
      pitch: "Restore sample data and measure time to serve a verified request.",
      skills: ["Recovery objectives", "Infrastructure plans", "Regional recovery"]
    }
  ],
  certifications: ["aws-saa", "gcp-ace", "azure-admin"],
  books: ["ddia", "sre-book"]
}

