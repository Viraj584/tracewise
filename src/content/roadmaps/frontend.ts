import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "frontend",
  title: "Frontend engineering",
  summary: "Build accessible interfaces that stay responsive as data and devices change.",
  visual: "dom-render",
  outcome: "Portfolio evidence: Ship an offline journal with a tested migration for saved entries.",
  nodes: [
    {
      id: "semantic-html",
      title: "Semantic HTML",
      level: "foundation",
      summary: "Choose landmarks and headings that expose document structure.",
      topics: ["Semantic HTML"],
      dependsOn: [],
      languages: ["javascript", "typescript"]
    },
    {
      id: "css-flow",
      title: "CSS flow",
      level: "foundation",
      summary: "Predict wrapping from intrinsic widths and the box model.",
      topics: ["CSS flow"],
      dependsOn: [],
      languages: ["javascript", "typescript"]
    },
    {
      id: "responsive-pages",
      title: "Responsive pages",
      level: "foundation",
      summary: "Reflow a document at narrow widths and high zoom.",
      topics: ["Responsive pages", "Semantic HTML", "CSS flow"],
      dependsOn: ["semantic-html", "css-flow"],
      languages: ["javascript", "typescript"]
    },
    {
      id: "dom-events",
      title: "DOM events",
      level: "core",
      summary: "Trace a click from target to delegated listener.",
      topics: ["DOM events"],
      dependsOn: ["responsive-pages"],
      languages: ["javascript", "typescript"]
    },
    {
      id: "form-controls",
      title: "Form controls",
      level: "core",
      summary: "Use labels and native constraints to collect input.",
      topics: ["Form controls"],
      dependsOn: ["semantic-html"],
      languages: ["javascript", "typescript"]
    },
    {
      id: "accessible-forms",
      title: "Accessible forms",
      level: "core",
      summary: "Move focus to an error summary after a failed submission.",
      topics: ["Accessible forms", "DOM events", "Form controls"],
      dependsOn: ["dom-events", "form-controls"],
      languages: ["javascript", "typescript"]
    },
    {
      id: "promises",
      title: "Promises",
      level: "core",
      summary: "Trace fulfillment and rejection through a request.",
      topics: ["Promises"],
      dependsOn: ["accessible-forms"],
      languages: ["javascript", "typescript"]
    },
    {
      id: "http-caching",
      title: "HTTP caching",
      level: "core",
      summary: "Distinguish freshness from revalidation.",
      topics: ["HTTP caching"],
      dependsOn: ["dom-events"],
      languages: ["javascript", "typescript"]
    },
    {
      id: "async-views",
      title: "Async views",
      level: "core",
      summary: "Discard stale responses when the selected filter changes.",
      topics: ["Async views", "Promises", "HTTP caching"],
      dependsOn: ["promises", "http-caching"],
      languages: ["javascript", "typescript"]
    },
    {
      id: "component-contracts",
      title: "Component contracts",
      level: "advanced",
      summary: "Model selection with controlled inputs.",
      topics: ["Component contracts"],
      dependsOn: ["async-views"],
      languages: ["javascript", "typescript"]
    },
    {
      id: "state-ownership",
      title: "State ownership",
      level: "advanced",
      summary: "Locate the nearest common owner of shared state.",
      topics: ["State ownership"],
      dependsOn: ["promises"],
      languages: ["javascript", "typescript"]
    },
    {
      id: "design-systems",
      title: "Design systems",
      level: "advanced",
      summary: "Document focus and keyboard behavior for a reusable picker.",
      topics: ["Design systems", "Component contracts", "State ownership"],
      dependsOn: ["component-contracts", "state-ownership"],
      languages: ["javascript", "typescript"]
    },
    {
      id: "rendering-costs",
      title: "Rendering costs",
      level: "advanced",
      summary: "Measure layout and paint during interaction.",
      topics: ["Rendering costs"],
      dependsOn: ["design-systems"],
      languages: ["javascript", "typescript"]
    },
    {
      id: "bundle-boundaries",
      title: "Bundle boundaries",
      level: "advanced",
      summary: "Identify code needed before first interaction.",
      topics: ["Bundle boundaries"],
      dependsOn: ["component-contracts"],
      languages: ["javascript", "typescript"]
    },
    {
      id: "performance-budgets",
      title: "Performance budgets",
      level: "advanced",
      summary: "Compare traces before and after a targeted change.",
      topics: ["Performance budgets", "Rendering costs", "Bundle boundaries"],
      dependsOn: ["rendering-costs", "bundle-boundaries"],
      languages: ["javascript", "typescript"]
    },
    {
      id: "browser-testing",
      title: "Browser testing",
      level: "expert",
      summary: "Select stable assertions across rendering engines.",
      topics: ["Browser testing"],
      dependsOn: ["performance-budgets"],
      languages: ["javascript", "typescript"]
    },
    {
      id: "service-workers",
      title: "Service workers",
      level: "expert",
      summary: "Version cached resources across updates.",
      topics: ["Service workers"],
      dependsOn: ["rendering-costs"],
      languages: ["javascript", "typescript"]
    },
    {
      id: "offline-releases",
      title: "Offline releases",
      level: "expert",
      summary: "Recover from a stale client during deployment.",
      topics: ["Offline releases", "Browser testing", "Service workers"],
      dependsOn: ["browser-testing", "service-workers"],
      languages: ["javascript", "typescript"]
    }
  ],
  projects: [
    {
      id: "frontend-campus-noticeboard",
      title: "Campus noticeboard",
      level: "foundation",
      pitch: "Build a noticeboard that remains readable at 400% zoom.",
      skills: ["Semantic HTML", "CSS flow", "Responsive pages"]
    },
    {
      id: "frontend-application-form",
      title: "Application form",
      level: "core",
      pitch: "Preserve valid answers when one field fails validation.",
      skills: ["DOM events", "Form controls", "Accessible forms"]
    },
    {
      id: "frontend-timetable-finder",
      title: "Timetable finder",
      level: "core",
      pitch: "Simulate two searches returning out of order.",
      skills: ["Promises", "HTTP caching", "Async views"]
    },
    {
      id: "frontend-course-picker",
      title: "Course picker",
      level: "advanced",
      pitch: "Deliver an accessible picker with keyboard interaction tests.",
      skills: ["Component contracts", "State ownership", "Design systems"]
    },
    {
      id: "frontend-slow-device-audit",
      title: "Slow device audit",
      level: "advanced",
      pitch: "Measure a long results list on a throttled browser.",
      skills: ["Rendering costs", "Bundle boundaries", "Performance budgets"]
    },
    {
      id: "frontend-offline-field-journal",
      title: "Offline field journal",
      level: "expert",
      pitch: "Ship an offline journal with a tested migration for saved entries.",
      skills: ["Browser testing", "Service workers", "Offline releases"]
    }
  ],
  certifications: ["github-actions"],
  books: ["inclusive-design", "css-secrets"]
}

