import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "compilers",
  title: "Compiler engineering",
  summary: "Translate a small language into executable behavior with useful diagnostics.",
  visual: "compile-pipeline",
  outcome: "Portfolio evidence: Compile, execute and diagnose a multi-function program.",
  nodes: [
    {
      id: "token-classes",
      title: "Token classes",
      level: "foundation",
      summary: "Distinguish lexical categories from token values.",
      topics: ["Token classes"],
      dependsOn: [],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "source-spans",
      title: "Source spans",
      level: "foundation",
      summary: "Track byte ranges and line positions.",
      topics: ["Source spans"],
      dependsOn: [],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "scanning",
      title: "Scanning",
      level: "foundation",
      summary: "Recognize tokens while retaining diagnostic locations.",
      topics: ["Scanning", "Token classes", "Source spans"],
      dependsOn: ["token-classes", "source-spans"],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "grammar-rules",
      title: "Grammar rules",
      level: "core",
      summary: "Express precedence and associativity.",
      topics: ["Grammar rules"],
      dependsOn: ["scanning"],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "syntax-trees",
      title: "Syntax trees",
      level: "core",
      summary: "Represent operators and operands explicitly.",
      topics: ["Syntax trees"],
      dependsOn: ["token-classes"],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "parsing",
      title: "Parsing",
      level: "core",
      summary: "Build a tree from nested expressions.",
      topics: ["Parsing", "Grammar rules", "Syntax trees"],
      dependsOn: ["grammar-rules", "syntax-trees"],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "scope-chains",
      title: "Scope chains",
      level: "core",
      summary: "Resolve a use to its declaration.",
      topics: ["Scope chains"],
      dependsOn: ["parsing"],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "type-rules",
      title: "Type rules",
      level: "core",
      summary: "Assign result types to operations.",
      topics: ["Type rules"],
      dependsOn: ["grammar-rules"],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "semantic-checks",
      title: "Semantic checks",
      level: "core",
      summary: "Report an invalid use at its original span.",
      topics: ["Semantic checks", "Scope chains", "Type rules"],
      dependsOn: ["scope-chains", "type-rules"],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "instruction-sets",
      title: "Instruction sets",
      level: "advanced",
      summary: "Specify stack effects for bytecode.",
      topics: ["Instruction sets"],
      dependsOn: ["semantic-checks"],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "lowering",
      title: "Lowering",
      level: "advanced",
      summary: "Translate control flow into jumps.",
      topics: ["Lowering"],
      dependsOn: ["scope-chains"],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "virtual-machines",
      title: "Virtual machines",
      level: "advanced",
      summary: "Execute bytecode against a checked operand stack.",
      topics: ["Virtual machines", "Instruction sets", "Lowering"],
      dependsOn: ["instruction-sets", "lowering"],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "basic-blocks",
      title: "Basic blocks",
      level: "advanced",
      summary: "Split instructions at control transfers.",
      topics: ["Basic blocks"],
      dependsOn: ["virtual-machines"],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "data-flow",
      title: "Data flow",
      level: "advanced",
      summary: "Propagate facts across predecessor edges.",
      topics: ["Data flow"],
      dependsOn: ["instruction-sets"],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "optimization",
      title: "Optimization",
      level: "advanced",
      summary: "Remove redundant work while preserving behavior.",
      topics: ["Optimization", "Basic blocks", "Data flow"],
      dependsOn: ["basic-blocks", "data-flow"],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "calling-conventions",
      title: "Calling conventions",
      level: "expert",
      summary: "Lay out arguments and return values.",
      topics: ["Calling conventions"],
      dependsOn: ["optimization"],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "register-pressure",
      title: "Register pressure",
      level: "expert",
      summary: "Track simultaneously live values.",
      topics: ["Register pressure"],
      dependsOn: ["basic-blocks"],
      languages: ["c", "cpp", "rust"]
    },
    {
      id: "code-generation",
      title: "Code generation",
      level: "expert",
      summary: "Lower a function to a target calling convention.",
      topics: ["Code generation", "Calling conventions", "Register pressure"],
      dependsOn: ["calling-conventions", "register-pressure"],
      languages: ["c", "cpp", "rust"]
    }
  ],
  projects: [
    {
      id: "compilers-token-lens",
      title: "Token lens",
      level: "foundation",
      pitch: "Display tokens and highlight their source ranges.",
      skills: ["Token classes", "Source spans", "Scanning"]
    },
    {
      id: "compilers-expression-parser",
      title: "Expression parser",
      level: "core",
      pitch: "Explain the tree for mixed associativity and parentheses.",
      skills: ["Grammar rules", "Syntax trees", "Parsing"]
    },
    {
      id: "compilers-diagnostic-notebook",
      title: "Diagnostic notebook",
      level: "core",
      pitch: "Collect examples of shadowing and type errors.",
      skills: ["Scope chains", "Type rules", "Semantic checks"]
    },
    {
      id: "compilers-bytecode-runner",
      title: "Bytecode runner",
      level: "advanced",
      pitch: "Trace a loop and compare its result with an interpreter.",
      skills: ["Instruction sets", "Lowering", "Virtual machines"]
    },
    {
      id: "compilers-optimizer-bench",
      title: "Optimizer bench",
      level: "advanced",
      pitch: "Differentially test optimized and unoptimized expressions.",
      skills: ["Basic blocks", "Data flow", "Optimization"]
    },
    {
      id: "compilers-small-language-toolchain",
      title: "Small language toolchain",
      level: "expert",
      pitch: "Compile, execute and diagnose a multi-function program.",
      skills: ["Calling conventions", "Register pressure", "Code generation"]
    }
  ],
  certifications: ["github-actions"],
  books: ["crafting-interpreters", "dragon-book"]
}

