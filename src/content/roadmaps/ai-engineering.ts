import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "ai-engineering",
  title: "AI engineering",
  summary: "Build evaluated applications around probabilistic model outputs.",
  visual: "attention",
  outcome: "Portfolio evidence: Deliver a measured retrieval assistant with abstention and cost limits.",
  nodes: [
    {
      id: "tokenization",
      title: "Tokenization",
      level: "foundation",
      summary: "Inspect how text becomes a sequence.",
      topics: ["Tokenization"],
      dependsOn: [],
      languages: ["python", "typescript"]
    },
    {
      id: "context-windows",
      title: "Context windows",
      level: "foundation",
      summary: "Budget tokens across evidence and response.",
      topics: ["Context windows"],
      dependsOn: [],
      languages: ["python", "typescript"]
    },
    {
      id: "prompt-contracts",
      title: "Prompt contracts",
      level: "foundation",
      summary: "Specify verifiable output constraints.",
      topics: ["Prompt contracts", "Tokenization", "Context windows"],
      dependsOn: ["tokenization", "context-windows"],
      languages: ["python", "typescript"]
    },
    {
      id: "embeddings",
      title: "Embeddings",
      level: "core",
      summary: "Represent semantic neighborhoods numerically.",
      topics: ["Embeddings"],
      dependsOn: ["prompt-contracts"],
      languages: ["python", "typescript"]
    },
    {
      id: "chunking",
      title: "Chunking",
      level: "core",
      summary: "Retain document boundaries and source offsets.",
      topics: ["Chunking"],
      dependsOn: ["tokenization"],
      languages: ["python", "typescript"]
    },
    {
      id: "retrieval",
      title: "Retrieval",
      level: "core",
      summary: "Measure whether relevant passages reach the candidate set.",
      topics: ["Retrieval", "Embeddings", "Chunking"],
      dependsOn: ["embeddings", "chunking"],
      languages: ["python", "typescript"]
    },
    {
      id: "ranking",
      title: "Ranking",
      level: "core",
      summary: "Score candidate passages for a question.",
      topics: ["Ranking"],
      dependsOn: ["retrieval"],
      languages: ["python", "typescript"]
    },
    {
      id: "grounding",
      title: "Grounding",
      level: "core",
      summary: "Connect claims to retrieved evidence.",
      topics: ["Grounding"],
      dependsOn: ["embeddings"],
      languages: ["python", "typescript"]
    },
    {
      id: "cited-answers",
      title: "Cited answers",
      level: "core",
      summary: "Abstain when the corpus lacks evidence.",
      topics: ["Cited answers", "Ranking", "Grounding"],
      dependsOn: ["ranking", "grounding"],
      languages: ["python", "typescript"]
    },
    {
      id: "structured-output",
      title: "Structured output",
      level: "advanced",
      summary: "Validate generated fields against a schema.",
      topics: ["Structured output"],
      dependsOn: ["cited-answers"],
      languages: ["python", "typescript"]
    },
    {
      id: "tool-permissions",
      title: "Tool permissions",
      level: "advanced",
      summary: "Limit actions to explicit capabilities.",
      topics: ["Tool permissions"],
      dependsOn: ["ranking"],
      languages: ["python", "typescript"]
    },
    {
      id: "human-approval",
      title: "Human approval",
      level: "advanced",
      summary: "Preview consequential changes before execution.",
      topics: ["Human approval", "Structured output", "Tool permissions"],
      dependsOn: ["structured-output", "tool-permissions"],
      languages: ["python", "typescript"]
    },
    {
      id: "evaluation-sets",
      title: "Evaluation sets",
      level: "advanced",
      summary: "Separate development prompts from held-out tasks.",
      topics: ["Evaluation sets"],
      dependsOn: ["human-approval"],
      languages: ["python", "typescript"]
    },
    {
      id: "rubrics",
      title: "Rubrics",
      level: "advanced",
      summary: "Define observable quality criteria.",
      topics: ["Rubrics"],
      dependsOn: ["structured-output"],
      languages: ["python", "typescript"]
    },
    {
      id: "regression-tests",
      title: "Regression tests",
      level: "advanced",
      summary: "Compare model versions on the same examples.",
      topics: ["Regression tests", "Evaluation sets", "Rubrics"],
      dependsOn: ["evaluation-sets", "rubrics"],
      languages: ["python", "typescript"]
    },
    {
      id: "latency-budgets",
      title: "Latency budgets",
      level: "expert",
      summary: "Measure time to first useful output.",
      topics: ["Latency budgets"],
      dependsOn: ["regression-tests"],
      languages: ["python", "typescript"]
    },
    {
      id: "usage-accounting",
      title: "Usage accounting",
      level: "expert",
      summary: "Attribute token cost to completed tasks.",
      topics: ["Usage accounting"],
      dependsOn: ["evaluation-sets"],
      languages: ["python", "typescript"]
    },
    {
      id: "production-monitoring",
      title: "Production monitoring",
      level: "expert",
      summary: "Inspect failures with redacted traces.",
      topics: ["Production monitoring", "Latency budgets", "Usage accounting"],
      dependsOn: ["latency-budgets", "usage-accounting"],
      languages: ["python", "typescript"]
    }
  ],
  projects: [
    {
      id: "ai-engineering-extraction-bench",
      title: "Extraction bench",
      level: "foundation",
      pitch: "Score structured extractions against labeled examples.",
      skills: ["Tokenization", "Context windows", "Prompt contracts"]
    },
    {
      id: "ai-engineering-passage-finder",
      title: "Passage finder",
      level: "core",
      pitch: "Compare recall for two chunk sizes.",
      skills: ["Embeddings", "Chunking", "Retrieval"]
    },
    {
      id: "ai-engineering-manual-assistant",
      title: "Manual assistant",
      level: "core",
      pitch: "Answer device questions with verifiable page references.",
      skills: ["Ranking", "Grounding", "Cited answers"]
    },
    {
      id: "ai-engineering-draft-scheduler",
      title: "Draft scheduler",
      level: "advanced",
      pitch: "Generate and validate a proposed schedule for human review.",
      skills: ["Structured output", "Tool permissions", "Human approval"]
    },
    {
      id: "ai-engineering-evaluation-desk",
      title: "Evaluation desk",
      level: "advanced",
      pitch: "Publish error categories and paired evaluation results.",
      skills: ["Evaluation sets", "Rubrics", "Regression tests"]
    },
    {
      id: "ai-engineering-support-assistant",
      title: "Support assistant",
      level: "expert",
      pitch: "Deliver a measured retrieval assistant with abstention and cost limits.",
      skills: ["Latency budgets", "Usage accounting", "Production monitoring"]
    }
  ],
  certifications: ["gcp-ml", "db-gen"],
  books: ["ml-design", "nlp-transformers"]
}

