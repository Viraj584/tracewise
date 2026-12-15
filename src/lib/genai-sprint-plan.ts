export const GENAI_PHASE_META = [
  { code: 'P01', label: 'Python, model APIs and search', weeks: 3, weekRange: 'W1–W3', startWeek: 1 },
  { code: 'P02', label: 'Retrieval and stateful workflows', weeks: 3, weekRange: 'W4–W6', startWeek: 4 },
  { code: 'P03', label: 'Supervision, tracing and evaluation', weeks: 3, weekRange: 'W7–W9', startWeek: 7 },
  { code: 'P04', label: 'Multimodal systems and deployment', weeks: 3, weekRange: 'W10–W12', startWeek: 10 },
] as const

export const GENAI_DAILY_BLOCKS = [
  {
    id: 'dsa', label: 'Data structures and algorithms', hours: 1.5,
    detail: 'Solve a Python problem, test its edge cases and explain its time and space costs.',
  },
  {
    id: 'lang', label: 'Language practice', hours: 1.5,
    detail: 'Practice a Python or library feature that the weekly project uses in a small example.',
  },
  {
    id: 'project', label: 'Project work', hours: 4,
    detail: 'Build one part of the weekly deliverable and test it with a representative input.',
  },
  {
    id: 'review', label: 'Review', hours: 0.5,
    detail: 'Explain one result from memory, record an open question and choose the next test.',
  },
] as const

export const GENAI_WEEK_SPRINT_PLAN = [
  {
    week: 1, phaseIndex: 0, phaseCode: 'P01', dailyHours: 7.5,
    title: 'Prepare a searchable notes collection',
    focus: 'Read study notes from disk and use dictionaries and sets to index terms by document.',
    targetProject: 'A Python CLI that lists the notes containing a search term and handles an empty query.',
    nodeIds: ['python-genai-foundations', 'python-dsa-daily-practice'],
  },
  {
    week: 2, phaseIndex: 0, phaseCode: 'P01', dailyHours: 7.5,
    title: 'Call a model from Python',
    focus: 'Send a question and a note to a model through Ollama. Vary the context and compare the answers.',
    targetProject: 'A question-answering CLI with saved request and response examples for three study questions.',
    nodeIds: ['llm-mechanics-prompting', 'raw-llm-apis-ollama'],
  },
  {
    week: 3, phaseIndex: 0, phaseCode: 'P01', dailyHours: 7.5,
    title: 'Give the model a search tool',
    focus: 'Rank note embeddings by cosine similarity and validate the arguments of a model-issued search call.',
    targetProject: 'A search tool that accepts a typed query and returns ranked passages with document IDs.',
    nodeIds: ['structured-outputs-tool-calling', 'embeddings-vector-search-scratch'],
  },
  {
    week: 4, phaseIndex: 1, phaseCode: 'P02', dailyHours: 7.5,
    title: 'Stream answers with citations',
    focus: 'Combine keyword and vector matches, rerank passages and retain their source IDs while streaming an answer.',
    targetProject: 'A FastAPI endpoint that streams an answer and links its citations to the retrieved notes.',
    nodeIds: ['hybrid-rag-reranking-citations', 'fastapi-streaming-genai-apis'],
  },
  {
    week: 5, phaseIndex: 1, phaseCode: 'P02', dailyHours: 7.5,
    title: 'Compose a retrieval chain',
    focus: 'Load a second notes format and connect the retriever, prompt and model with LangChain runnables.',
    targetProject: 'A retrieval chain that answers a question using notes from both formats and preserves source IDs.',
    nodeIds: ['langchain-core-runnables', 'langchain-retrievers-loaders'],
  },
  {
    week: 6, phaseIndex: 1, phaseCode: 'P02', dailyHours: 7.5,
    title: 'Handle follow-up questions',
    focus: 'Track the conversation in LangGraph state and decide when a follow-up needs a fresh retrieval call.',
    targetProject: 'A conversational assistant that resolves a reference to a prior answer and retrieves supporting notes.',
    nodeIds: ['langchain-tools-memory', 'langgraph-stateful-workflows'],
  },
  {
    week: 7, phaseIndex: 2, phaseCode: 'P03', dailyHours: 7.5,
    title: 'Review and resume a research task',
    focus: 'Route work between a researcher and a citation reviewer. Save their state at a human approval step.',
    targetProject: 'A supervised research workflow that resumes a reviewed draft after a process restart.',
    nodeIds: ['langgraph-hitl-persistence', 'multi-agent-supervisor-patterns'],
  },
  {
    week: 8, phaseIndex: 2, phaseCode: 'P03', dailyHours: 7.5,
    title: 'Trace a tool call across services',
    focus: 'Expose note lookup through MCP and trace a request from the supervisor through the tool and back.',
    targetProject: 'An MCP notes server with traces showing a successful lookup and the handling of a missing note.',
    nodeIds: ['mcp-tool-servers-integration', 'observability-langsmith-langfuse'],
  },
  {
    week: 9, phaseIndex: 2, phaseCode: 'P03', dailyHours: 7.5,
    title: 'Evaluate answers and tool permissions',
    focus: 'Label expected citations and allowed tool calls for a fixed set of questions, including cases with untrusted notes.',
    targetProject: 'A repeatable evaluation report that flags unsupported answers and unauthorized tool calls.',
    nodeIds: ['genai-evals-golden-datasets', 'security-guardrails-injection'],
  },
  {
    week: 10, phaseIndex: 3, phaseCode: 'P04', dailyHours: 7.5,
    title: 'Route voice and image questions',
    focus: 'Select a model for each input type and measure how reusing a common prompt prefix affects latency.',
    targetProject: 'An assistant that answers a recorded question and a diagram question, with timing results for repeated prompts.',
    nodeIds: ['multimodal-voice-vision-agents', 'model-routing-prompt-caching'],
  },
  {
    week: 11, phaseIndex: 3, phaseCode: 'P04', dailyHours: 7.5,
    title: 'Deploy the notes assistant',
    focus: 'Package the API in Docker and configure the model endpoint for local inference and a cloud deployment.',
    targetProject: 'A containerized API with a smoke test that sends the same study question to each deployment.',
    nodeIds: ['docker-cloud-genai-deployment', 'local-inference-ollama-vllm'],
  },
  {
    week: 12, phaseIndex: 3, phaseCode: 'P04', dailyHours: 7.5,
    title: 'Choose the production architecture',
    focus: 'Use the evaluation set to identify errors and decide which would benefit from retrieval changes, LoRA tuning or distillation.',
    targetProject: 'A capstone release with an architecture diagram, evaluation results and a rollback procedure.',
    nodeIds: ['finetuning-lora-distillation-rag', 'production-genai-system-architecture'],
  },
] as const
