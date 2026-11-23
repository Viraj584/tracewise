import type { Language } from '../schema';

export const language: Language = {
  id: "groovy",
  name: "Groovy",
  family: "jvm",
  year: 2003,
  creators: "James Strachan and the Groovy community",
  paradigms: ["object-oriented", "dynamic", "functional"],
  typing: "dynamic with optional static checking",
  usedFor: ["build tooling", "JVM automation"],
  tagline: "Use closures and builders to turn JVM APIs into concise automation scripts.",
  hello: {
    lang: "groovy",
    code: "println \"Hello!\""
  },
  visual: "vm-bytecode",
  stages: [
    {
      level: "foundation",
      title: "Scripts on the JVM",
      goal: "Run a Groovy script that formats ordinary JVM values.",
      lessons: [
        {
          id: "interpolate-a-value",
          title: "Interpolate a value",
          summary: "Double-quoted strings support interpolation. Convert a GString to String deliberately when a Java API expects a stable key.",
          topics: ["GString", "interpolation"],
          snippet: {
            lang: "groovy",
            code: "def count = 3\nprintln \"Files: $count\""
          }
        },
        {
          id: "use-a-range",
          title: "Use a range",
          summary: "An inclusive range contains both endpoints. Iterate over it with a closure passed to each.",
          topics: ["ranges", "each"],
          snippet: {
            lang: "groovy",
            code: "(1..3).each { println it }"
          }
        },
        {
          id: "read-a-map-key",
          title: "Read a map key",
          summary: "Literal map keys can be written as identifiers. Property syntax retrieves a string key on an ordinary map.",
          topics: ["map literals", "property access"],
          snippet: {
            lang: "groovy",
            code: "def station = [name: 'West', zone: 2]\nprintln station.zone"
          }
        },
        {
          id: "handle-missing-references",
          title: "Handle missing references",
          summary: "Safe navigation returns null when its receiver is null. The Elvis operator supplies a fallback for any false-like value.",
          topics: ["safe navigation", "Groovy truth"],
          snippet: {
            lang: "groovy",
            code: "def label = [name: null].name?.trim() ?: 'Unnamed'"
          }
        }
      ],
      checkpoint: "Print an indexed manifest from a list of filenames."
    },
    {
      level: "core",
      title: "Transform data with closures",
      goal: "Compose a script that groups and validates JVM collection data.",
      lessons: [
        {
          id: "transform-with-collect",
          title: "Transform with collect",
          summary: "A closure receives each input and returns a replacement. Its last expression becomes its result.",
          topics: ["collect", "closures"],
          snippet: {
            lang: "groovy",
            code: "assert [2, 3].collect { it * it } == [4, 9]"
          }
        },
        {
          id: "group-by-a-derived-key",
          title: "Group by a derived key",
          summary: "groupBy builds lists under keys computed by a closure. A later collectEntries operation can change the result shape.",
          topics: ["groupBy", "collectEntries"],
          snippet: {
            lang: "groovy",
            code: "assert [1, 2, 3].groupBy { it % 2 }[1] == [1, 3]"
          }
        },
        {
          id: "parse-json-text",
          title: "Parse JSON text",
          summary: "JsonSlurper maps JSON objects and arrays to navigable values. Check required field types before handing data to other APIs.",
          topics: ["JsonSlurper", "validation"],
          snippet: {
            lang: "groovy",
            code: "def obj = new groovy.json.JsonSlurper().parseText('{\"n\":3}')\nassert obj.n == 3"
          }
        },
        {
          id: "bridge-to-java",
          title: "Bridge to Java",
          summary: "Groovy can call ordinary Java methods and constructors. Choose overloads carefully when passing null or a dynamically typed argument.",
          topics: ["overloads", "coercion", "Java interop"]
        }
      ],
      checkpoint: "Group measured file sizes by suffix and report empty groups explicitly."
    },
    {
      level: "advanced",
      title: "Build a small DSL",
      goal: "Design a closure-based configuration format with predictable resolution.",
      lessons: [
        {
          id: "delegate-a-closure",
          title: "Delegate a closure",
          summary: "A closure has an owner and a configurable delegate. Its resolution strategy determines which object handles an unqualified call.",
          topics: ["delegate", "owner", "resolveStrategy"]
        },
        {
          id: "construct-markup",
          title: "Construct markup",
          summary: "Builders interpret nested calls as structured output. Use a writer so a test can inspect the generated document.",
          topics: ["MarkupBuilder", "StringWriter"],
          snippet: {
            lang: "groovy",
            code: "def out = new StringWriter()\nnew groovy.xml.MarkupBuilder(out).station(name: 'West')\nprintln out"
          }
        },
        {
          id: "use-static-checking",
          title: "Use static checking",
          summary: "TypeChecked validates call sites while CompileStatic also changes dispatch at compiled sites. Apply the choice at a well-defined module boundary.",
          topics: ["TypeChecked", "CompileStatic"]
        },
        {
          id: "specify-behavior-with-spock",
          title: "Specify behavior with Spock",
          summary: "A data table runs the same specification against multiple inputs. Include null, empty and false-like values when checking a DSL default.",
          topics: ["Spock", "where blocks"]
        }
      ],
      checkpoint: "Implement a build manifest DSL and reject an unknown property in a test."
    },
    {
      level: "expert",
      title: "Production Groovy tooling",
      goal: "Package and profile a typed core behind a dynamic build interface.",
      lessons: [
        {
          id: "inspect-call-sites",
          title: "Inspect call sites",
          summary: "Dynamic calls can select methods at runtime. Compare generated bytecode for a small operation with and without CompileStatic.",
          topics: ["invokedynamic", "javap"]
        },
        {
          id: "design-gradle-inputs",
          title: "Design Gradle inputs",
          summary: "Declare task inputs and outputs so Gradle can reason about reuse. Keep configuration lazy to avoid instantiating unrelated tasks.",
          topics: ["providers", "task registration", "build cache"]
        },
        {
          id: "limit-metaprogramming-scope",
          title: "Limit metaprogramming scope",
          summary: "Global metaclass changes can leak across tests and clients. Prefer a scoped extension when behavior belongs to one DSL invocation.",
          topics: ["metaClass", "categories", "extension modules"]
        },
        {
          id: "test-plugin-packaging",
          title: "Test plugin packaging",
          summary: "Use Gradle TestKit to run an isolated consumer build. Test incremental behavior by changing one declared input between runs.",
          topics: ["TestKit", "plugin descriptors", "functional tests"]
        }
      ],
      checkpoint: "Distribute a tested Gradle plugin and measure its configuration and execution separately."
    }
  ],
  projects: [
    {
      id: "artifact-labeler",
      title: "Artifact labeler",
      level: "foundation",
      pitch: "Format build labels from map data.",
      skills: ["GString", "maps"],
      milestones: ["Interpolate a version", "Handle an absent suffix"]
    },
    {
      id: "range-sampler",
      title: "Range sampler",
      level: "foundation",
      pitch: "Summarize numbered sample runs.",
      skills: ["ranges", "closures"],
      milestones: ["Generate a range", "Collect selected runs"]
    },
    {
      id: "json-manifest-checker",
      title: "JSON manifest checker",
      level: "core",
      pitch: "Report missing fields in artifact manifests.",
      skills: ["JsonSlurper", "collections"],
      milestones: ["Parse a fixture", "Classify incorrect types"]
    },
    {
      id: "xml-score-exporter",
      title: "XML score exporter",
      level: "core",
      pitch: "Emit a nested score document.",
      skills: ["MarkupBuilder", "XML"],
      milestones: ["Build measure elements", "Parse output in a test"]
    },
    {
      id: "fixture-generator-dsl",
      title: "Fixture generator DSL",
      level: "advanced",
      pitch: "Describe nested test data through delegated closures.",
      skills: ["closures", "DSLs"],
      milestones: ["Define delegates", "Reject unknown attributes"]
    },
    {
      id: "spock-compatibility-suite",
      title: "Spock compatibility suite",
      level: "advanced",
      pitch: "Check a Java library across a table of inputs.",
      skills: ["Spock", "Java interop"],
      milestones: ["Write a parameterized specification", "Document overload edge cases"]
    },
    {
      id: "incremental-schema-plugin",
      title: "Incremental schema plugin",
      level: "expert",
      pitch: "Generate JVM sources from declarative schema files.",
      skills: ["Gradle", "TestKit", "providers"],
      milestones: ["Declare task inputs", "Verify cache reuse with TestKit", "Publish a sample consumer build"]
    },
    {
      id: "build-trace-analyzer",
      title: "Build trace analyzer",
      level: "expert",
      pitch: "Find slow phases in archived build events.",
      skills: ["CompileStatic", "graphs", "profiling"],
      milestones: ["Normalize event JSON", "Aggregate critical paths", "Profile a statically compiled core and ship a CLI"]
    }
  ],
  books: [
    {
      title: "Groovy in Action",
      author: "Dierk König, Paul King, Guillaume Laforge, Hamlet D'Arcy, Cédric Champeau, Erik Pragt and Jon Skeet",
      kind: "book"
    },
    {
      title: "Programming Groovy 2",
      author: "Venkat Subramaniam",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Groovy documentation",
      kind: "docs",
      url: "https://groovy-lang.org/documentation.html",
      free: true
    },
    {
      title: "Exercism Groovy track",
      kind: "practice",
      url: "https://exercism.org/tracks/groovy",
      free: true
    }
  ]
};
