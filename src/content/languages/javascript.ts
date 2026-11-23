import type { Language } from '../schema';

export const language: Language = {
  id: "javascript",
  name: "JavaScript",
  family: "web",
  year: 1995,
  creators: "Brendan Eich",
  paradigms: [
    "event-driven",
    "prototype-based",
    "functional"
  ],
  typing: "dynamic, coercive",
  usedFor: [
    "browser applications",
    "Node.js services"
  ],
  tagline: "Understand how browser events, promises and rendering share execution time.",
  hello: {
    lang: "javascript",
    code: "console.log('Hello');"
  },
  visual: "event-loop",
  stages: [
    {
      level: "foundation",
      title: "In the browser console",
      goal: "Manipulate text, numbers and collections from the console.",
      lessons: [
        {
          id: "inspect-a-value",
          title: "Inspect a value",
          summary: "The console evaluates expressions in the current page. Use typeof to distinguish a string of digits from a number.",
          topics: [
            "typeof",
            "console"
          ],
          snippet: {
            lang: "javascript",
            code: "console.log(typeof '42', typeof 42);"
          }
        },
        {
          id: "bind-a-collection",
          title: "Bind a collection",
          summary: "A const binding keeps its identity. Elements of its array can still change.",
          topics: [
            "const",
            "array mutation"
          ],
          snippet: {
            lang: "javascript",
            code: "const pins = [2];\npins.push(3);"
          }
        },
        {
          id: "handle-missing-fields",
          title: "Handle missing fields",
          summary: "Optional access stops at a nullish receiver. A nullish fallback preserves meaningful zeroes.",
          topics: [
            "nullish coalescing",
            "optional chaining"
          ],
          snippet: {
            lang: "javascript",
            code: "const sensor = { volts: 0 };\nconsole.log(sensor?.volts ?? 5);"
          }
        },
        {
          id: "compare-explicitly",
          title: "Compare explicitly",
          summary: "Strict equality avoids numeric conversion between strings and numbers. Convert form input deliberately before comparing thresholds.",
          topics: [
            "strict equality",
            "coercion"
          ]
        }
      ],
      checkpoint: "Complete the lap split board project. Verify zero-length laps."
    },
    {
      level: "core",
      title: "Events and state",
      goal: "Connect data transformations to accessible browser interactions.",
      lessons: [
        {
          id: "transform-a-list",
          title: "Transform a list",
          summary: "Array methods invoke callbacks for populated elements. Chain a filter and a mapping to produce display labels.",
          topics: [
            "map",
            "filter"
          ],
          snippet: {
            lang: "javascript",
            code: "const labels = [0, 3, 5].filter(n => n > 0).map(String);"
          }
        },
        {
          id: "capture-state",
          title: "Capture state",
          summary: "A function retains access to its defining scope. Each factory call creates independent captured state.",
          topics: [
            "closures",
            "lexical scope"
          ],
          snippet: {
            lang: "javascript",
            code: "function counter() { let n = 0; return () => ++n; }"
          }
        },
        {
          id: "handle-dom-events",
          title: "Handle DOM events",
          summary: "A click on a child can bubble to its ancestor. Delegate through a container and keep native button keyboard behavior.",
          topics: [
            "addEventListener",
            "bubbling"
          ]
        },
        {
          id: "split-an-es-module",
          title: "Split an ES module",
          summary: "Named exports define a module's public interface. Browser module scripts resolve relative imports as URLs.",
          topics: [
            "export",
            "import"
          ],
          snippet: {
            lang: "javascript",
            code: "export const clamp = x => Math.max(0, Math.min(1, x));"
          }
        }
      ],
      checkpoint: "Complete the bookmark tag index project. Check empty results."
    },
    {
      level: "advanced",
      title: "Jobs and streams",
      goal: "Control asynchronous work and avoid stale interface updates.",
      lessons: [
        {
          id: "predict-job-order",
          title: "Predict job order",
          summary: "Promise reactions run after the current synchronous code. Compare their order with a timer callback.",
          topics: [
            "microtasks",
            "tasks"
          ],
          snippet: {
            lang: "javascript",
            code: "setTimeout(() => console.log('timer'), 0);\nPromise.resolve().then(() => console.log('promise'));\nconsole.log('now');"
          }
        },
        {
          id: "cancel-a-fetch",
          title: "Cancel a fetch",
          summary: "Check HTTP status before decoding a response. Abort superseded requests to avoid spending time on obsolete results.",
          topics: [
            "AbortController",
            "response.ok"
          ]
        },
        {
          id: "consume-an-async-sequence",
          title: "Consume an async sequence",
          summary: "Async iteration requests each next item through a promise. An async generator can suspend between chunks.",
          topics: [
            "async generators",
            "for await"
          ],
          snippet: {
            lang: "javascript",
            code: "async function* samples() { yield 3; yield 5; }"
          }
        },
        {
          id: "share-behavior",
          title: "Share behavior",
          summary: "Method lookup walks the prototype chain. Inspect two instances to see which function they share.",
          topics: [
            "prototype chain",
            "class methods"
          ]
        }
      ],
      checkpoint: "Complete the cancelable gallery project. Test rapid switching."
    },
    {
      level: "expert",
      title: "Shipping browser modules",
      goal: "Diagnose main-thread costs and deliver resilient modules.",
      lessons: [
        {
          id: "measure-a-long-task",
          title: "Measure a long task",
          summary: "Mark computation boundaries in a realistic interaction. Use a trace to distinguish script execution from layout and paint.",
          topics: [
            "performance marks",
            "browser tracing"
          ]
        },
        {
          id: "move-work-to-a-worker",
          title: "Move work to a worker",
          summary: "A worker runs JavaScript off the UI thread. Transfer large buffers when the sending side can relinquish ownership.",
          topics: [
            "structured clone",
            "transfer lists"
          ]
        },
        {
          id: "trace-retained-listeners",
          title: "Trace retained listeners",
          summary: "A live event target can retain a closure. Tie listener lifetime to component teardown and compare repeated mount cycles.",
          topics: [
            "heap snapshots",
            "lifecycle cleanup"
          ]
        },
        {
          id: "publish-a-module",
          title: "Publish a module",
          summary: "Declare supported entry points and runtime assumptions. Exercise the built package from a clean consumer application.",
          topics: [
            "package exports",
            "ESM"
          ]
        }
      ],
      checkpoint: "Complete the offline field journal project. Test offline upgrades and recovery."
    }
  ],
  projects: [
    {
      id: "palette-swatch-strip",
      title: "Palette swatch strip",
      level: "foundation",
      pitch: "Turn RGB records into labeled swatches.",
      skills: [
        "arrays",
        "CSS output"
      ],
      milestones: [
        "Create color records",
        "Format labels",
        "Check boundary channels"
      ]
    },
    {
      id: "lap-split-board",
      title: "Lap split board",
      level: "foundation",
      pitch: "Derive individual laps from cumulative times.",
      skills: [
        "numbers",
        "formatting"
      ],
      milestones: [
        "Read checkpoints",
        "Subtract adjacent values",
        "Verify zero-length laps"
      ]
    },
    {
      id: "keyboard-sample-pad",
      title: "Keyboard sample pad",
      level: "core",
      pitch: "Play locally generated tones through native buttons.",
      skills: [
        "DOM events",
        "audio"
      ],
      milestones: [
        "Map notes",
        "Attach controls",
        "Test keyboard activation"
      ]
    },
    {
      id: "bookmark-tag-index",
      title: "Bookmark tag index",
      level: "core",
      pitch: "Build a searchable index over a local bookmark file.",
      skills: [
        "Map",
        "modules"
      ],
      milestones: [
        "Normalize tags",
        "Group entries",
        "Check empty results"
      ]
    },
    {
      id: "streaming-caption-reader",
      title: "Streaming caption reader",
      level: "advanced",
      pitch: "Display caption cues as chunks arrive.",
      skills: [
        "async iteration",
        "parsing"
      ],
      milestones: [
        "Buffer incomplete lines",
        "Decode cue times",
        "Test split boundaries"
      ]
    },
    {
      id: "cancelable-gallery",
      title: "Cancelable gallery",
      level: "advanced",
      pitch: "Load local image manifests as the selection changes.",
      skills: [
        "fetch",
        "abort signals"
      ],
      milestones: [
        "Request a manifest",
        "Abort stale requests",
        "Test rapid switching"
      ]
    },
    {
      id: "worker-based-image-editor",
      title: "Worker-based image editor",
      level: "expert",
      pitch: "Ship a responsive pixel-processing workbench.",
      skills: [
        "workers",
        "transferable buffers"
      ],
      milestones: [
        "Define a message protocol",
        "Run filters off-thread",
        "Profile a large image interaction"
      ]
    },
    {
      id: "offline-field-journal",
      title: "Offline field journal",
      level: "expert",
      pitch: "Keep a journal usable through disconnects and reloads.",
      skills: [
        "IndexedDB",
        "service workers"
      ],
      milestones: [
        "Cache the shell",
        "Persist entries transactionally",
        "Test offline upgrades and recovery"
      ]
    }
  ],
  books: [
    {
      title: "Eloquent JavaScript",
      author: "Marijn Haverbeke",
      kind: "book"
    },
    {
      title: "JavaScript: The Definitive Guide",
      author: "David Flanagan",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "ECMAScript specification",
      url: "https://tc39.es/ecma262/",
      kind: "docs",
      free: true
    },
    {
      title: "The Modern JavaScript Tutorial",
      url: "https://javascript.info/",
      kind: "course",
      free: true
    }
  ]
};
