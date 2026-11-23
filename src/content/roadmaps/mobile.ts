import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "mobile",
  title: "Mobile engineering",
  summary: "Ship mobile workflows that survive interruption and unreliable networks.",
  visual: "mobile-lifecycle",
  outcome: "Portfolio evidence: Ship a signed test build with a verified offline upgrade.",
  nodes: [
    {
      id: "screen-layout",
      title: "Screen layout",
      level: "foundation",
      summary: "Adapt constraints to narrow and wide screens.",
      topics: ["Screen layout"],
      dependsOn: [],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "touch-targets",
      title: "Touch targets",
      level: "foundation",
      summary: "Measure reachable and accessible controls.",
      topics: ["Touch targets"],
      dependsOn: [],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "navigation",
      title: "Navigation",
      level: "foundation",
      summary: "Preserve a predictable back path across screens.",
      topics: ["Navigation", "Screen layout", "Touch targets"],
      dependsOn: ["screen-layout", "touch-targets"],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "lifecycle",
      title: "Lifecycle",
      level: "core",
      summary: "Identify when a screen may be recreated.",
      topics: ["Lifecycle"],
      dependsOn: ["navigation"],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "state-ownership",
      title: "State ownership",
      level: "core",
      summary: "Separate transient edits from durable records.",
      topics: ["State ownership"],
      dependsOn: ["screen-layout"],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "state-restoration",
      title: "State restoration",
      level: "core",
      summary: "Recover an unfinished form after recreation.",
      topics: ["State restoration", "Lifecycle", "State ownership"],
      dependsOn: ["lifecycle", "state-ownership"],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "local-storage",
      title: "Local storage",
      level: "core",
      summary: "Version a small database schema.",
      topics: ["Local storage"],
      dependsOn: ["state-restoration"],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "background-work",
      title: "Background work",
      level: "core",
      summary: "Respect scheduler and battery constraints.",
      topics: ["Background work"],
      dependsOn: ["lifecycle"],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "offline-queues",
      title: "Offline queues",
      level: "core",
      summary: "Record pending actions durably.",
      topics: ["Offline queues", "Local storage", "Background work"],
      dependsOn: ["local-storage", "background-work"],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "permissions",
      title: "Permissions",
      level: "advanced",
      summary: "Ask for sensitive capabilities at point of use.",
      topics: ["Permissions"],
      dependsOn: ["offline-queues"],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "sensor-updates",
      title: "Sensor updates",
      level: "advanced",
      summary: "Bound sampling frequency and lifetime.",
      topics: ["Sensor updates"],
      dependsOn: ["local-storage"],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "device-integration",
      title: "Device integration",
      level: "advanced",
      summary: "Degrade gracefully when a permission is declined.",
      topics: ["Device integration", "Permissions", "Sensor updates"],
      dependsOn: ["permissions", "sensor-updates"],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "frame-budgets",
      title: "Frame budgets",
      level: "advanced",
      summary: "Identify work blocking the UI thread.",
      topics: ["Frame budgets"],
      dependsOn: ["device-integration"],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "memory-lifetime",
      title: "Memory lifetime",
      level: "advanced",
      summary: "Find retained screens after navigation.",
      topics: ["Memory lifetime"],
      dependsOn: ["permissions"],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "profiling",
      title: "Profiling",
      level: "advanced",
      summary: "Measure repeated scrolling on a real device.",
      topics: ["Profiling", "Frame budgets", "Memory lifetime"],
      dependsOn: ["frame-budgets", "memory-lifetime"],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "release-signing",
      title: "Release signing",
      level: "expert",
      summary: "Protect keys and identify build variants.",
      topics: ["Release signing"],
      dependsOn: ["profiling"],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "accessibility-tests",
      title: "Accessibility tests",
      level: "expert",
      summary: "Check text scaling and screen reader order.",
      topics: ["Accessibility tests"],
      dependsOn: ["frame-budgets"],
      languages: ["kotlin", "swift", "dart"]
    },
    {
      id: "store-readiness",
      title: "Store readiness",
      level: "expert",
      summary: "Exercise upgrade and recovery paths.",
      topics: ["Store readiness", "Release signing", "Accessibility tests"],
      dependsOn: ["release-signing", "accessibility-tests"],
      languages: ["kotlin", "swift", "dart"]
    }
  ],
  projects: [
    {
      id: "mobile-pocket-index",
      title: "Pocket index",
      level: "foundation",
      pitch: "Build a searchable index with accessible item details.",
      skills: ["Screen layout", "Touch targets", "Navigation"]
    },
    {
      id: "mobile-interrupted-notes",
      title: "Interrupted notes",
      level: "core",
      pitch: "Verify that rotating or reopening preserves a draft.",
      skills: ["Lifecycle", "State ownership", "State restoration"]
    },
    {
      id: "mobile-field-log",
      title: "Field log",
      level: "core",
      pitch: "Capture observations in airplane mode and synchronize later.",
      skills: ["Local storage", "Background work", "Offline queues"]
    },
    {
      id: "mobile-walking-diary",
      title: "Walking diary",
      level: "advanced",
      pitch: "Offer a manual entry when location is unavailable.",
      skills: ["Permissions", "Sensor updates", "Device integration"]
    },
    {
      id: "mobile-feed-profiler",
      title: "Feed profiler",
      level: "advanced",
      pitch: "Explain one dropped frame with a trace.",
      skills: ["Frame budgets", "Memory lifetime", "Profiling"]
    },
    {
      id: "mobile-travel-notebook",
      title: "Travel notebook",
      level: "expert",
      pitch: "Ship a signed test build with a verified offline upgrade.",
      skills: ["Release signing", "Accessibility tests", "Store readiness"]
    }
  ],
  certifications: ["github-actions"],
  books: ["android-ranch", "ios-ranch"]
}

