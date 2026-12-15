import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: 'genai-langchain-mastery',
  title: 'GenAI, LangChain & LangGraph mastery',
  summary:
    'Build production-grade generative AI applications from first principles: raw model APIs, structured outputs, embeddings, hybrid RAG, LangChain v1 LCEL/Runnables, LangGraph stateful agents, MCP tool servers, observability, evals, guardrails, and cloud deployment. This roadmap takes you from Python foundations and daily data-structures practice through expert-level system architecture, preparing you to ship reliable, observable, and secure LLM-powered products.',
  visual: 'attention',
  outcome:
    'GenAI application engineer, LangChain/LangGraph agent developer, or applied LLM engineer',
  nodes: [
    // ─────────────────────────────────────────────────────────────────
    // FOUNDATION (6)
    // ─────────────────────────────────────────────────────────────────
    {
      id: 'python-genai-foundations',
      title: 'Python foundations for GenAI',
      level: 'foundation',
      summary:
        'Python is the default language of the GenAI stack because every major model SDK, eval harness, and agent framework ships Python-first. You will need fluency with virtual environments, dependency management, Pydantic models for structured LLM outputs, and async I/O for streaming model responses before touching LangChain or LangGraph. This node reviews Python 3 data structures, functions, decorators, type hints, pip/uv workflows, and asyncio so later nodes can focus on agent orchestration rather than syntax debugging.',
      topics: [
        'Python 3 fundamentals: functions, dataclasses, Pydantic models, type hints, decorators',
        'Virtual environments and dependency management with pip/uv and requirements files',
        'asyncio event loops, async/await patterns, and concurrent HTTP calls to model APIs',
        'Reading and writing JSON, environment variables, and secret handling for API keys',
      ],
      dependsOn: [],
      languages: ['python', 'bash'],
      resources: [
        {
          title: 'The Official Python Tutorial',
          kind: 'docs',
          url: 'https://docs.python.org/3/tutorial/',
          free: true,
          note: 'Authoritative introduction to Python 3 syntax, data structures, and modules.',
        },
        {
          title: 'uv: fast Python package installer and resolver',
          kind: 'docs',
          url: 'https://docs.astral.sh/uv/',
          free: true,
          note: 'Modern replacement for pip/virtualenv used to manage GenAI project dependencies.',
        },
      ],
    },
    {
      id: 'python-dsa-daily-practice',
      title: 'Python DSA daily practice',
      level: 'foundation',
      summary:
        'Daily practice with fundamental data structures and algorithms keeps your Python sharp and prepares you for engineering interviews while you build GenAI systems. You will implement and rehearse Hash Table lookups, Binary Search over sorted arrays, Breadth-First Search (BFS), and Depth-First Search (DFS) graph traversals in Python every day, measuring time and space complexity. Consistency matters more than intensity: fifteen focused minutes of LeetCode-style problems compounds into reliable problem-solving under pressure.',
      topics: [
        'Hash Table: Python dict/set internals, hashing, collision handling, and O(1) average lookups',
        'Binary Search: locating targets in sorted arrays, finding first/last occurrence, and search variants',
        'Breadth-First Search (BFS): level-order graph traversal with deque and visited sets',
        'Depth-First Search (DFS): recursive and iterative graph/tree traversal using call stacks',
        'Big O analysis: time and space complexity for each data structure and algorithm',
      ],
      dependsOn: ['python-genai-foundations'],
      languages: ['python'],
      resources: [
        {
          title: 'Python Tutorial: Data Structures',
          kind: 'docs',
          url: 'https://docs.python.org/3/tutorial/datastructures.html',
          free: true,
          note: 'Official Python documentation for lists, dicts, sets, and tuples.',
        },
        {
          title: 'Big O notation',
          kind: 'article',
          url: 'https://en.wikipedia.org/wiki/Big_O_notation',
          free: true,
          note: 'Reference for time and space complexity classes used in algorithm analysis.',
        },
      ],
    },
    {
      id: 'llm-mechanics-prompting',
      title: 'LLM mechanics & prompting',
      level: 'foundation',
      summary:
        'Large language models predict the next token from a probability distribution over a fixed vocabulary, operating on subword tokens rather than whole words within a bounded context window. Understanding BPE tokenization, temperature and top-p sampling, prefill versus decode latency, KV-cache growth, and why autoregressive models hallucinate gives you an accurate mental model of model strengths and limits. This node also covers prompt engineering fundamentals: system instructions, few-shot examples, delimiters, and writing prompts as version-controlled artifacts rather than casual chat messages.',
      topics: [
        'Subword tokenization (BPE, SentencePiece), token-to-cost math, and context window limits',
        'Decoding parameters: temperature, top-p, top-k, stop sequences, seeds, and logprobs',
        'Prefill vs decode bottlenecks, attention quadratic growth, and KV-cache behavior',
        'Why autoregressive models hallucinate and separating probabilistic vs deterministic work',
        'Prompt engineering: system roles, few-shot examples, XML/Markdown delimiters, version-controlled prompts',
      ],
      dependsOn: ['python-genai-foundations'],
      languages: ['python', 'typescript'],
      resources: [
        {
          title: 'OpenAI API documentation',
          kind: 'docs',
          url: 'https://platform.openai.com/docs/overview',
          free: true,
          note: 'Official reference for chat completions, tokens, and model parameters.',
        },
        {
          title: 'Anthropic Docs: Prompt Engineering Overview',
          kind: 'docs',
          url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview',
          free: true,
          note: 'Concrete, non-hype engineering techniques for clear system instructions and few-shot prompts.',
        },
      ],
    },
    {
      id: 'raw-llm-apis-ollama',
      title: 'Raw LLM APIs & Ollama',
      level: 'foundation',
      summary:
        'Before adopting heavy frameworks, you should call model APIs directly over HTTP to understand request shaping, streaming responses, error handling, and token accounting. Ollama lets you run open-weight models locally with a simple REST API, making it ideal for learning raw provider interactions without cloud costs or network latency. This node covers message roles, Server-Sent Events (SSE) streaming, timeouts, retries with backoff, and tracking input/output tokens per request.',
      topics: [
        'Calling model APIs directly over HTTP: request bodies, headers, authentication, and response parsing',
        'Ollama local inference: pulling models, REST API endpoints, and running models offline',
        'Server-Sent Events (SSE) token streaming, partial rendering, and AbortController cancellation',
        'Resilient client wrappers: timeouts, token-bucket rate limits, 429 exponential backoff, and fallbacks',
        'Tracking token usage (input, cached input, output, reasoning) per request from day one',
      ],
      dependsOn: ['llm-mechanics-prompting'],
      languages: ['python', 'typescript', 'bash'],
      resources: [
        {
          title: 'Ollama',
          kind: 'tool',
          url: 'https://ollama.com/',
          free: true,
          note: 'Run open-weight LLMs locally with a simple REST API for offline experimentation.',
        },
        {
          title: 'OpenAI API documentation',
          kind: 'docs',
          url: 'https://platform.openai.com/docs/overview',
          free: true,
          note: 'Official reference for chat completions, streaming, and token usage.',
        },
      ],
    },
    {
      id: 'structured-outputs-tool-calling',
      title: 'Structured outputs & tool calling',
      level: 'foundation',
      summary:
        'Integrating an LLM into real software requires machine-parseable fields—typed JSON records, enums, confidence flags, and explicit null/unknown states—rather than brittle regexes over freeform prose. Tool calling turns the model into a system coordinator that queries live databases, runs calculators, and triggers workflows through well-defined schemas. Combining grammar-constrained decoding with Pydantic or Zod runtime validation and bounded repair loops turns probabilistic generation into clean typed boundaries between models and your code.',
      topics: [
        'JSON Schema constrained decoding (FSM/CFG token masking) vs prompt-only JSON formatting',
        'Validating outputs with Pydantic/Zod and enforcing domain invariants beyond syntax',
        'Tool calling: function schemas, parameter types, and executing model-selected tools',
        'Designing schemas for honesty: nullable fields, explicit unknown enums, and rationale-before-label',
        'Bounded validation-repair retry loops and graceful fallback on persistent parse failures',
      ],
      dependsOn: ['raw-llm-apis-ollama'],
      languages: ['python', 'typescript'],
      resources: [
        {
          title: 'Pydantic documentation',
          kind: 'docs',
          url: 'https://docs.pydantic.dev/latest/',
          free: true,
          note: 'Standard Python validation library for typed LLM inputs, outputs, and tool schemas.',
        },
        {
          title: 'Anthropic: Building Effective Agents',
          kind: 'article',
          url: 'https://www.anthropic.com/engineering/building-effective-agents',
          free: true,
          note: 'Clear architectural patterns for tool definitions, workflows, and agent boundaries.',
        },
      ],
    },
    {
      id: 'embeddings-vector-search-scratch',
      title: 'Embeddings & vector search from scratch',
      level: 'foundation',
      summary:
        'Embedding models project passages and queries into dense numerical vectors where semantically related concepts cluster together under cosine similarity or inner product. Building vector search from scratch—computing embeddings, storing vectors, and running nearest-neighbor searches—reveals where dense retrieval fails, such as exact error codes, dates, and rare proper nouns. Understanding bi-encoder asymmetry, dimensionality reduction, and quantization prepares you to choose the right index and avoid naive mistakes that break production RAG.',
      topics: [
        'Bi-encoder dense embeddings, cosine similarity vs L2 vs dot product, and vector normalization',
        'Query vs document instruction prefixes, Matryoshka truncation, and binary/int8 quantization',
        'Building a vector index from scratch: brute-force search, approximate nearest neighbor trade-offs',
        'Where dense embeddings fail: exact identifiers, negation, numbers, and out-of-domain jargon',
        'Indexing lifecycle: tracking embedding model versions and planning zero-downtime re-embedding',
      ],
      dependsOn: ['raw-llm-apis-ollama'],
      languages: ['python', 'sql'],
      resources: [
        {
          title: 'Sentence Transformers documentation',
          kind: 'docs',
          url: 'https://www.sbert.net/',
          free: true,
          note: 'Practical library and reference for bi-encoder embeddings, cross-encoders, and retrieval evaluation.',
        },
        {
          title: 'pgvector',
          kind: 'tool',
          url: 'https://github.com/pgvector/pgvector',
          free: true,
          note: 'PostgreSQL vector search extension showing HNSW/IVFFlat indexing with SQL filtering.',
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────────
    // CORE (6)
    // ─────────────────────────────────────────────────────────────────
    {
      id: 'hybrid-rag-reranking-citations',
      title: 'Hybrid RAG, reranking & citations',
      level: 'core',
      summary:
        'Pure vector search misses exact product SKUs, function names, and legal citations, while pure keyword search (BM25) misses paraphrased questions; hybrid retrieval fuses both candidate sets with Reciprocal Rank Fusion (RRF) for consistently higher recall. Fetching 50 candidates cheaply and re-scoring them with a cross-encoder reranker surfaces the exact top passages before spending expensive LLM context tokens. Binding every claim to explicit chunk IDs and verifying cited spans exist separates trustworthy assistants from confident hallucination machines.',
      topics: [
        'Lexical BM25 inverted indexes vs dense ANN vector indexes (HNSW, IVF-PQ, pgvector)',
        'Hybrid score fusion: Reciprocal Rank Fusion (RRF) and weighted score normalization',
        'Two-stage retrieval: fast bi-encoder/BM25 recall followed by cross-encoder reranking',
        'Grounding prompts to retrieved evidence only and calibrating explicit abstention thresholds',
        'Verifiable inline citations mapping claims to exact document IDs, quotes, and character offsets',
      ],
      dependsOn: ['embeddings-vector-search-scratch', 'structured-outputs-tool-calling'],
      languages: ['python', 'sql', 'typescript'],
      resources: [
        {
          title: 'Hugging Face RAG & reranking cookbook',
          kind: 'docs',
          url: 'https://huggingface.co/learn/cookbook/index',
          free: true,
          note: 'Practical recipes for hybrid retrieval, cross-encoder reranking, and RAG evaluation.',
        },
        {
          title: 'Anthropic Engineering: Contextual Retrieval',
          kind: 'article',
          url: 'https://www.anthropic.com/news/contextual-retrieval',
          free: true,
          note: 'Demonstrates measurable retrieval recall gains from prepending chunk context and hybrid search.',
        },
      ],
    },
    {
      id: 'fastapi-streaming-genai-apis',
      title: 'FastAPI streaming GenAI APIs',
      level: 'core',
      summary:
        'FastAPI is an ideal host for GenAI applications because its async-first design handles long-running LLM streaming responses without blocking the event loop. You will build REST endpoints that stream tokens via Server-Sent Events, accept structured request bodies with Pydantic, and expose health checks, rate limits, and authentication for production use. Running these APIs behind a resilient gateway with timeouts, retries, and graceful fallback keeps user interfaces responsive even when model providers slow down or fail.',
      topics: [
        'FastAPI async route handlers, dependency injection, and Pydantic request/response models',
        'Server-Sent Events (SSE) token streaming from long-running LLM completions',
        'API authentication, rate limiting, health checks, and OpenAPI documentation',
        'Resilient client wrappers: timeouts, token-bucket rate limits, 429 exponential backoff, fallbacks',
        'Deploying FastAPI with Uvicorn, gunicorn workers, and reverse-proxy buffering considerations',
      ],
      dependsOn: ['hybrid-rag-reranking-citations'],
      languages: ['python', 'bash', 'sql'],
      resources: [
        {
          title: 'FastAPI documentation',
          kind: 'docs',
          url: 'https://fastapi.tiangolo.com/',
          free: true,
          note: 'Modern Python web framework for building async APIs with automatic OpenAPI docs.',
        },
        {
          title: 'Anthropic Docs: Messages API & Streaming',
          kind: 'docs',
          url: 'https://docs.anthropic.com/en/docs/welcome',
          free: true,
          note: 'Official reference covering message roles, streaming, and tool use.',
        },
      ],
    },
    {
      id: 'langchain-core-runnables',
      title: 'LangChain core: LCEL & Runnables',
      level: 'core',
      summary:
        'LangChain v1 centers on LCEL (LangChain Expression Language) and the Runnable protocol, which let you compose chains, models, retrievers, and output parsers into declarative, typed pipelines. Mastering RunnableParallel, RunnablePassthrough, RunnableLambda, and streaming callbacks lets you build deterministic RAG and agent workflows without spaghetti imperative code. This node also covers prompt templates, output parsers, and tracing chain execution with LangSmith for observability.',
      topics: [
        'LangChain v1 LCEL (LangChain Expression Language) and the Runnable protocol',
        'RunnableParallel, RunnablePassthrough, RunnableLambda, and custom Runnable subclasses',
        'Prompt templates, few-shot prompts, and output parsers (Pydantic, JSON, comma-separated)',
        'Streaming callbacks, async execution, and tracing chain runs with LangSmith',
        'Composing models, retrievers, tools, and parsers into typed, testable pipelines',
      ],
      dependsOn: ['structured-outputs-tool-calling', 'hybrid-rag-reranking-citations'],
      languages: ['python', 'typescript'],
      resources: [
        {
          title: 'LangChain Python documentation',
          kind: 'docs',
          url: 'https://python.langchain.com/docs/',
          free: true,
          note: 'Official docs for LangChain v1, LCEL, Runnables, and expression language composition.',
        },
        {
          title: 'LangSmith documentation',
          kind: 'docs',
          url: 'https://docs.smith.langchain.com/',
          free: true,
          note: 'Tracing, evaluation, and dataset platform for LangChain applications.',
        },
      ],
    },
    {
      id: 'langchain-retrievers-loaders',
      title: 'LangChain retrievers & loaders',
      level: 'core',
      summary:
        'Retrievers and loaders are the data ingestion layer of LangChain: loaders turn PDFs, web pages, GitHub repositories, and databases into Documents, while retrievers turn queries into ranked candidate chunks. You will build structure-aware chunking that preserves headings, code blocks, and page provenance, then index chunks into vector stores with metadata pre-filtering for multi-tenant access control. Incremental sync pipelines using content hashing and tombstoning keep the knowledge base faithful to source documents.',
      topics: [
        'LangChain document loaders: PDFs, HTML, Markdown, GitHub, databases, and unstructured file parsing',
        'Structure-aware chunking: heading-based, parent-child small-to-big, and contextual chunk headers',
        'Preserving provenance metadata: document ID, URL, page number, section path, and ACL tags',
        'Vector store integration: Chroma, Qdrant, pgvector with metadata pre-filtering at query time',
        'Incremental sync: content hashing, tombstoning deleted docs, and avoiding stale duplicates',
      ],
      dependsOn: ['langchain-core-runnables'],
      languages: ['python', 'sql'],
      resources: [
        {
          title: 'LangChain Python documentation',
          kind: 'docs',
          url: 'https://python.langchain.com/docs/',
          free: true,
          note: 'Official docs for document loaders, retrievers, and vector store integrations.',
        },
        {
          title: 'Chroma documentation',
          kind: 'docs',
          url: 'https://docs.trychroma.com/',
          free: true,
          note: 'Open-source embedding database with metadata filtering for LangChain retrievers.',
        },
      ],
    },
    {
      id: 'langchain-tools-memory',
      title: 'LangChain tools & memory',
      level: 'core',
      summary:
        'Tools give LangChain agents the ability to execute code, query databases, search the web, and call external APIs through structured schemas. Memory lets agents persist conversation history and user preferences across turns using buffer, summary, and entity memory strategies. Combining small, orthogonal tool sets with appropriate memory prevents tool-selection confusion, token bloat, and repeated context loss in long-running agent sessions.',
      topics: [
        'LangChain tool definitions: structured schemas, typed parameters, and self-correcting error messages',
        'Separating read-only queries from state-mutating tools with idempotency and least-privilege scopes',
        'LangChain memory types: buffer, buffer window, summary memory, and entity memory',
        'Persisting conversation history and user preferences across agent turns and sessions',
        'Keeping tool sets small and orthogonal to prevent tool-selection confusion and token bloat',
      ],
      dependsOn: ['langchain-core-runnables'],
      languages: ['python', 'typescript'],
      resources: [
        {
          title: 'LangChain Python documentation',
          kind: 'docs',
          url: 'https://python.langchain.com/docs/',
          free: true,
          note: 'Official docs for tools, toolkits, and memory implementations.',
        },
        {
          title: 'Anthropic: Building Effective Agents',
          kind: 'article',
          url: 'https://www.anthropic.com/engineering/building-effective-agents',
          free: true,
          note: 'Clear architectural patterns for tool definitions and agent boundaries.',
        },
      ],
    },
    {
      id: 'langgraph-stateful-workflows',
      title: 'LangGraph stateful workflows',
      level: 'core',
      summary:
        'LangGraph extends LangChain with cyclic, stateful graphs built on StateGraph nodes and edges, enabling loops, conditionals, and persistent checkpointers across interruptions. Checkpointers save workflow state after every step so execution can resume after crashes, timeouts, or human approval gates without re-running completed work. Interrupts pause the graph at specific nodes for human-in-the-loop review before high-impact actions like sending emails or writing databases.',
      topics: [
        'LangGraph StateGraph: nodes, edges, conditional edges, and cyclic workflow loops',
        'Checkpointers: saving and restoring workflow state across interruptions, crashes, and retries',
        'Interrupts and human-in-the-loop pauses before state-mutating side effects',
        'Time-travel debugging: replaying graph execution from saved checkpoints',
        'Compiling graphs, streaming updates, and handling graph errors and recursion limits',
      ],
      dependsOn: ['langchain-tools-memory', 'langchain-retrievers-loaders'],
      languages: ['python', 'typescript'],
      resources: [
        {
          title: 'LangGraph documentation',
          kind: 'docs',
          url: 'https://langchain-ai.github.io/langgraph/',
          free: true,
          note: 'Official docs for StateGraph, checkpointers, interrupts, and stateful agent workflows.',
        },
        {
          title: 'LangSmith documentation',
          kind: 'docs',
          url: 'https://docs.smith.langchain.com/',
          free: true,
          note: 'Tracing and evaluation for LangGraph agent runs and multi-agent graphs.',
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────────
    // ADVANCED (7)
    // ─────────────────────────────────────────────────────────────────
    {
      id: 'langgraph-hitl-persistence',
      title: 'LangGraph HITL & persistence',
      level: 'advanced',
      summary:
        'Human-in-the-loop (HITL) workflows pause LangGraph execution at critical decision points so a person can review, edit, or approve proposed actions before they run. Persistence via checkpointers means an approval can arrive hours or days later and the graph resumes exactly where it left off, with all prior state intact. This node covers designing approval gates, drafting versus executing mutations, audit trails, and recovering cleanly after simulated tool failures.',
      topics: [
        'LangGraph interrupts: pausing graph execution at specific nodes for human review',
        'Checkpointer persistence: resuming approved workflows hours or days later with intact state',
        'Draft-then-execute patterns: previewing proposed mutations before human sign-off',
        'Audit trails and replaying graph execution from saved checkpoints for compliance',
        'Recovering from tool failures and timeouts without re-running completed reads or side effects',
      ],
      dependsOn: ['langgraph-stateful-workflows'],
      languages: ['python', 'typescript'],
      resources: [
        {
          title: 'LangGraph documentation',
          kind: 'docs',
          url: 'https://langchain-ai.github.io/langgraph/',
          free: true,
          note: 'Official docs for interrupts, checkpointers, and human-in-the-loop workflows.',
        },
        {
          title: 'LangSmith documentation',
          kind: 'docs',
          url: 'https://docs.smith.langchain.com/',
          free: true,
          note: 'Tracing and dataset management for HITL approval workflows.',
        },
      ],
    },
    {
      id: 'multi-agent-supervisor-patterns',
      title: 'Multi-agent supervisor patterns',
      level: 'advanced',
      summary:
        'Multi-agent systems decompose complex work into specialized agents coordinated by a supervisor router that assigns tasks based on intent and context. The supervisor-worker pattern keeps agents focused and orthogonal, reducing compounding errors compared to sprawling open-ended crews. Enforcing strict step, token, and dollar caps, plus idempotent tool retries, keeps autonomous multi-agent loops safe and cost-predictable in production.',
      topics: [
        'Supervisor-worker multi-agent pattern: routing tasks to specialist agents by intent and context',
        'LangGraph multi-agent graphs: supervisor nodes, worker subgraphs, and handoff messages',
        'Bounding autonomous loops: max steps, token caps, dollar caps, and idempotent tool retries',
        'Orthogonal agent design: small, focused agents vs compounding error propagation in big crews',
        'Coordinating shared state and memory across multiple collaborating agents',
      ],
      dependsOn: ['langgraph-hitl-persistence'],
      languages: ['python', 'typescript'],
      resources: [
        {
          title: 'LangGraph documentation',
          kind: 'docs',
          url: 'https://langchain-ai.github.io/langgraph/',
          free: true,
          note: 'Official docs for multi-agent supervisor and worker subgraph patterns.',
        },
        {
          title: 'Anthropic: Building Effective Agents',
          kind: 'article',
          url: 'https://www.anthropic.com/engineering/building-effective-agents',
          free: true,
          note: 'Taxonomy contrasting composable workflows against autonomous multi-agent crews.',
        },
      ],
    },
    {
      id: 'mcp-tool-servers-integration',
      title: 'MCP tool servers integration',
      level: 'advanced',
      summary:
        'The Model Context Protocol (MCP) standardizes how AI applications connect to external tools, data sources, and prompts through a universal client-server interface. Instead of writing a custom integration for every SaaS tool, you can run MCP servers that expose filesystem, database, GitHub, or Slack capabilities and let any MCP-compatible client discover and call them. This node covers building MCP servers, scoped OAuth authorization, transport security, and connecting LangChain/LangGraph agents to MCP tool servers.',
      topics: [
        'Model Context Protocol (MCP): standardized tool, resource, and prompt servers for AI apps',
        'Building MCP servers: exposing filesystem, database, GitHub, and Slack capabilities',
        'MCP client integration with LangChain and LangGraph agents via stdio and HTTP transports',
        'Scoped delegated authorization (OAuth per user) so agents never exceed caller permissions',
        'Transport security, schema discovery, and dry-run previews for agent actions',
      ],
      dependsOn: ['langchain-tools-memory', 'langgraph-stateful-workflows'],
      languages: ['python', 'typescript', 'bash'],
      resources: [
        {
          title: 'Model Context Protocol specification',
          kind: 'docs',
          url: 'https://modelcontextprotocol.io/',
          free: true,
          note: 'Open protocol standardizing how AI applications connect safely to external tools and data sources.',
        },
        {
          title: 'LangChain Python documentation',
          kind: 'docs',
          url: 'https://python.langchain.com/docs/',
          free: true,
          note: 'Docs for connecting LangChain agents to MCP tool servers.',
        },
      ],
    },
    {
      id: 'observability-langsmith-langfuse',
      title: 'Observability: LangSmith & Langfuse',
      level: 'advanced',
      summary:
        'Observability turns probabilistic GenAI systems into debuggable, improvable products by tracing every retrieval step, prompt render, tool call, latency span, and cost attribute. LangSmith and Langfuse provide experiment tracking, trace visualization, dataset management, and regression alerts so you can compare prompt or model changes objectively. Pairing traces with implicit user signals—accept/edit rates, re-queries, and abandonment—closes the loop from production failures back into new golden eval cases.',
      topics: [
        'Distributed tracing of LLM chains and agents: spans, latency, token usage, and cost attributes',
        'LangSmith: experiment tracking, trace visualization, datasets, and regression alerts',
        'Langfuse: tracing, evaluations, prompt management, and user-feedback capture',
        'OpenTelemetry GenAI semantic conventions and PII/secret redaction in trace pipelines',
        'Capturing implicit and explicit user quality signals to feed new golden eval cases',
      ],
      dependsOn: ['langgraph-stateful-workflows', 'fastapi-streaming-genai-apis'],
      languages: ['python', 'typescript'],
      resources: [
        {
          title: 'LangSmith documentation',
          kind: 'docs',
          url: 'https://docs.smith.langchain.com/',
          free: true,
          note: 'Tracing, evaluation, and dataset platform for LLM applications.',
        },
        {
          title: 'Langfuse documentation',
          kind: 'docs',
          url: 'https://langfuse.com/docs',
          free: true,
          note: 'Open-source LLM engineering platform for tracing, evaluations, and prompt management.',
        },
      ],
    },
    {
      id: 'genai-evals-golden-datasets',
      title: 'GenAI evals & golden datasets',
      level: 'advanced',
      summary:
        'Because LLM behavior is probabilistic, eyeballing a handful of prompts cannot tell you whether a rewrite improved accuracy or silently broke edge cases. A versioned golden evaluation dataset built from real user tasks and failure traces—scoring retrieval (Recall@k, MRR, NDCG) separately from generation correctness—gives you an objective engineering compass. Deterministic graders, exact-match checks, JSON schema validation, and LLM-as-a-judge rubrics let you automate regression detection in CI on every change.',
      topics: [
        'Curating golden datasets from real production traffic, edge cases, and adversarial inputs',
        'Separating retrieval evals (Recall@k, MRR, NDCG) from end-to-end generation and tool-call evals',
        'Deterministic graders: exact match, JSON schema validity, SQL execution checks, unit tests',
        'LLM-as-a-judge rubrics: narrow binary Pass/Fail criteria vs vague Likert scales',
        'Error analysis taxonomy: categorizing failure modes before changing prompts or architecture',
      ],
      dependsOn: ['observability-langsmith-langfuse'],
      languages: ['python', 'typescript'],
      resources: [
        {
          title: 'Hamel Husain: Your AI Product Needs Evals',
          kind: 'article',
          author: 'Hamel Husain',
          url: 'https://hamel.dev/blog/posts/evals/',
          free: true,
          note: 'Practical, battle-tested field guide to error analysis and domain-specific LLM evaluation.',
        },
        {
          title: 'Promptfoo documentation',
          kind: 'docs',
          url: 'https://www.promptfoo.dev/docs/intro/',
          free: true,
          note: 'Open-source CLI for running automated prompt, RAG, and red-team eval matrices in CI.',
        },
      ],
    },
    {
      id: 'security-guardrails-injection',
      title: 'Security, guardrails & injection',
      level: 'advanced',
      summary:
        'LLMs process instructions and untrusted external data in the same token stream, making indirect prompt injection—malicious instructions hidden inside a retrieved page, email, or PDF—a serious vulnerability when the model holds privileged tools. Real AI security relies on system-level defenses: least-privilege tool scoping, separating untrusted read contexts from privileged writes, PII/secret redaction, and automated adversarial red teaming. Relying solely on a system-prompt sentence to ignore override attempts provides almost zero real security.',
      topics: [
        'OWASP Top 10 for LLM Applications: direct and indirect prompt injection, insecure output handling',
        'Architectural defense: least-privilege tool scoping, dual-LLM, capability scoping, blast-radius limits',
        'Input/output guardrails: PII scrubbing, secret leak detection, toxicity and topic boundaries',
        'Separating untrusted data parsing from privileged write confirmation and egress allowlists',
        'Automated adversarial red-teaming: jailbreaks, data exfiltration, and tool misuse tests',
      ],
      dependsOn: ['multi-agent-supervisor-patterns', 'mcp-tool-servers-integration'],
      languages: ['python', 'typescript'],
      resources: [
        {
          title: 'OWASP Top 10 for Large Language Model Applications',
          kind: 'docs',
          url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/',
          free: true,
          note: 'Standard catalog of LLM threat classes, indirect injection vectors, and architectural mitigations.',
        },
        {
          title: 'NIST AI Risk Management Framework (AI RMF 1.0)',
          kind: 'docs',
          url: 'https://www.nist.gov/itl/ai-risk-management-framework',
          free: true,
          note: 'Practical governance framework for measuring, managing, and auditing AI system risks.',
        },
      ],
    },
    {
      id: 'multimodal-voice-vision-agents',
      title: 'Multimodal voice & vision agents',
      level: 'advanced',
      optional: true,
      summary:
        'Modern foundation models natively process images, PDF page renders, diagrams, and real-time audio, unlocking visual document extraction, UI inspection, and conversational voice assistants. Engineering multimodal systems requires managing image resolution tiling costs, combining OCR with vision-language models for dense tables, and minimizing voice latency through Voice Activity Detection, streaming ASR/TTS, and barge-in handling. Sending raw 4K screenshots on every turn silently inflates token bills and time-to-first-token by an order of magnitude.',
      topics: [
        'Vision-language models (VLMs): image resolution tiling, token costs, structured visual extraction',
        'Visual PDF/slide RAG: page-image rendering plus multimodal embeddings vs OCR pipelines',
        'Real-time voice agents: WebRTC transport, VAD, streaming ASR to LLM to TTS vs native speech models',
        'Turn-taking, barge-in interruptions, and sub-500ms conversational latency budgets',
        'Structured outputs for multimodal extraction: JSON schemas for invoices, forms, and diagrams',
      ],
      dependsOn: ['structured-outputs-tool-calling', 'langchain-core-runnables'],
      languages: ['python', 'typescript'],
      resources: [
        {
          title: 'WebRTC documentation',
          kind: 'docs',
          url: 'https://webrtc.org/getting-started/overview',
          free: true,
          note: 'Low-latency media transport foundation used by real-time voice and video AI agents.',
        },
        {
          title: 'OpenAI Realtime API guide',
          kind: 'docs',
          url: 'https://platform.openai.com/docs/guides/realtime',
          free: true,
          note: 'Native speech-to-speech model API for low-latency conversational voice agents.',
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────────
    // EXPERT (5)
    // ─────────────────────────────────────────────────────────────────
    {
      id: 'model-routing-prompt-caching',
      title: 'Model routing & prompt caching',
      level: 'expert',
      summary:
        'Model routing cascades easy queries to small, fast, cheap models while escalating hard prompts to frontier reasoning models, cutting cost and latency without sacrificing quality. Prompt prefix caching stores static system instructions and retrieved context so repeated requests reuse KV-cache hits and slash time-to-first-token. Pairing a lightweight complexity router with exact and semantic response caching can reduce inference spend by more than half with under one percent quality drop.',
      topics: [
        'Model routing and cascading: fast classifier/small model first, escalating hard queries to frontier models',
        'Provider KV prefix/prompt caching: static instructions, retrieved context, cache breakpoints and TTLs',
        'Exact and semantic response caching with safe invalidation and confidence thresholds',
        'Latency profiling: Time to First Token (TTFT), Inter-Token Latency (ITL), end-to-end p95',
        'Routing decisions based on query complexity, cost budgets, and quality parity thresholds',
      ],
      dependsOn: ['genai-evals-golden-datasets', 'observability-langsmith-langfuse'],
      languages: ['python', 'typescript'],
      resources: [
        {
          title: 'OpenAI prompt caching guide',
          kind: 'docs',
          url: 'https://platform.openai.com/docs/guides/prompt-caching',
          free: true,
          note: 'Mechanics of prefix cache breakpoints, TTLs, and TTFT/cost savings.',
        },
        {
          title: 'Anthropic Docs: Prompt Caching',
          kind: 'docs',
          url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching',
          free: true,
          note: 'Detailed mechanics of prefix cache breakpoints, TTLs, and TTFT/cost savings.',
        },
      ],
    },
    {
      id: 'docker-cloud-genai-deployment',
      title: 'Docker & cloud GenAI deployment',
      level: 'expert',
      summary:
        'Deploying GenAI applications to the cloud requires containerizing model APIs, worker queues, and vector stores with Docker, then orchestrating them on managed Kubernetes or serverless platforms. You will write multi-stage Dockerfiles, configure environment-based secrets, set up health checks and autoscaling on KV-cache pressure, and manage blue-green deployments with zero-downtime rollbacks. Securing outbound network egress, least-privilege IAM roles, and zero-data-retention agreements keeps multi-tenant AI workloads safe and compliant.',
      topics: [
        'Multi-stage Dockerfiles for Python/FastAPI GenAI services and model inference workers',
        'Container orchestration: managed Kubernetes, ECS, or serverless platforms with autoscaling',
        'Secrets management, environment-based configuration, and health checks for LLM endpoints',
        'Blue-green deployments, zero-downtime rollbacks, and canary releases for model updates',
        'Cloud security: egress allowlists, least-privilege IAM, zero-data-retention, tenant isolation',
      ],
      dependsOn: ['fastapi-streaming-genai-apis', 'security-guardrails-injection'],
      languages: ['python', 'bash', 'sql'],
      resources: [
        {
          title: 'Docker documentation',
          kind: 'docs',
          url: 'https://docs.docker.com/',
          free: true,
          note: 'Official reference for container images, multi-stage builds, and container orchestration.',
        },
        {
          title: 'Amazon Web Services',
          kind: 'tool',
          url: 'https://aws.amazon.com/',
          free: true,
          note: 'Cloud platform for managed Kubernetes, serverless deployment, and IAM security.',
        },
      ],
    },
    {
      id: 'local-inference-ollama-vllm',
      title: 'Local inference: Ollama & vLLM',
      level: 'expert',
      summary:
        'When data residency, predictable latency, or high-volume unit economics demand self-hosting, naive Hugging Face generate() loops waste most GPU memory and bandwidth. Production inference engines like Ollama and vLLM use continuous batching, PagedAttention for fragmentation-free KV caches, prefix caching, and quantization (FP8, AWQ, GGUF) to multiply tokens per second per GPU dollar. Sizing GPU fleets without calculating KV-cache VRAM growth under long concurrent contexts causes sudden OOM crashes and queueing spikes.',
      topics: [
        'Ollama local inference: model library, Modelfile, REST API, and running models on consumer hardware',
        'vLLM serving engine: continuous batching, PagedAttention, prefix caching, and speculative decoding',
        'Quantization trade-offs: BF16 vs FP8 vs INT4 (AWQ/GPTQ/GGUF) perplexity and throughput impact',
        'KV-cache VRAM sizing, tensor vs pipeline parallelism, and autoscaling on KV-cache pressure',
        'Benchmarking TTFT, ITL, throughput, and max concurrent requests per GPU',
      ],
      dependsOn: ['model-routing-prompt-caching'],
      languages: ['python', 'bash'],
      resources: [
        {
          title: 'Ollama',
          kind: 'tool',
          url: 'https://ollama.com/',
          free: true,
          note: 'Run open-weight LLMs locally with a simple REST API for self-hosted inference.',
        },
        {
          title: 'vLLM documentation',
          kind: 'docs',
          url: 'https://docs.vllm.ai/en/latest/',
          free: true,
          note: 'Production open-source LLM serving engine documenting PagedAttention, quantization, and tuning.',
        },
      ],
    },
    {
      id: 'finetuning-lora-distillation-rag',
      title: 'Fine-tuning, LoRA & distillation with RAG',
      level: 'expert',
      optional: true,
      summary:
        'Fine-tuning shines when you need strict domain style, specialized extraction accuracy, or to distill a frontier model\'s behavior into a fast, cheap open-weights student. Parameter-efficient methods like LoRA/QLoRA and preference optimization (DPO/GRPO) let small teams adapt models on modest GPUs, provided training data is rigorously deduplicated, balanced, and verified against held-out evals. Combining fine-tuned models with RAG gives you both domain style and fresh, verifiable knowledge without memorizing rapidly changing facts.',
      topics: [
        'Decision matrix: when prompting/RAG wins vs SFT fine-tuning or distillation',
        'Parameter-efficient fine-tuning: LoRA, QLoRA, and post-training alignment (DPO, GRPO)',
        'Training dataset curation: synthetic teacher generation, filtering, deduplication, formatting',
        'Detecting catastrophic forgetting, overfitting, and validating tuned checkpoints against base baselines',
        'Combining fine-tuned models with RAG for domain style plus fresh, verifiable knowledge',
      ],
      dependsOn: ['genai-evals-golden-datasets', 'local-inference-ollama-vllm'],
      languages: ['python'],
      resources: [
        {
          title: 'Hugging Face PEFT documentation',
          kind: 'docs',
          url: 'https://huggingface.co/docs/peft/index',
          free: true,
          note: 'Official reference for LoRA, QLoRA, SFT, and DPO fine-tuning workflows.',
        },
        {
          title: 'OpenAI fine-tuning guide',
          kind: 'docs',
          url: 'https://platform.openai.com/docs/guides/fine-tuning',
          free: true,
          note: 'Fine-tune OpenAI models with your own dataset for specialized behavior.',
        },
      ],
    },
    {
      id: 'production-genai-system-architecture',
      title: 'Production GenAI system architecture',
      level: 'expert',
      summary:
        'Shipping AI sustainably at company scale requires balancing gross margins, multi-provider outage resilience, privacy obligations, and honest UX around probabilistic failure. Designing graceful degradation when an LLM provider slows down, enforcing zero-data-retention agreements, tracking cost per resolved task, and defining explicit quality SLOs separate durable AI products from fragile demos. This capstone integrates routing, caching, observability, guardrails, and self-hosted inference into a single reference architecture you can operate and defend in production.',
      topics: [
        'Unit economics: cost per resolved task, gross-margin modeling, and build-vs-buy (API vs self-hosted)',
        'Multi-provider gateway routing, circuit breakers, quota management, graceful non-AI degradation',
        'Privacy and governance: Zero Data Retention (ZDR), tenant isolation, auditability, AI risk compliance',
        'Trust-centered AI UX: progressive streaming, inline verification, abstention states, undo paths',
        'Integrating routing, caching, observability, guardrails, and self-hosted inference into one system',
      ],
      dependsOn: [
        'model-routing-prompt-caching',
        'docker-cloud-genai-deployment',
        'security-guardrails-injection',
      ],
      languages: ['python', 'typescript'],
      resources: [
        {
          title: 'NIST AI Risk Management Framework (AI RMF 1.0)',
          kind: 'docs',
          url: 'https://www.nist.gov/itl/ai-risk-management-framework',
          free: true,
          note: 'Practical governance framework for measuring, managing, and auditing AI system risks.',
        },
        {
          title: 'Amazon Web Services',
          kind: 'tool',
          url: 'https://aws.amazon.com/',
          free: true,
          note: 'Cloud platform for deploying and operating production GenAI systems at scale.',
        },
      ],
    },
  ],
  projects: [
    // FOUNDATION (2)
    {
      id: 'genai-local-cli-assistant',
      title: 'Local CLI assistant with raw APIs & Ollama',
      level: 'foundation',
      pitch:
        'Build a command-line assistant that calls Ollama-hosted models directly over HTTP, streams responses token by token, and persists chat history to a local SQLite file. You will practice raw provider calls, SSE streaming, retries, and token accounting without any framework abstraction getting in the way.',
      skills: ['Python', 'HTTP APIs', 'SSE streaming', 'Ollama', 'SQLite'],
      milestones: [
        'Wrap the Ollama REST API in a Python client with timeouts, retries, and token usage logging.',
        'Stream model responses to the terminal using Server-Sent Events with AbortController-style cancellation.',
        'Persist conversation history to SQLite and reload it across sessions with message roles intact.',
      ],
    },
    {
      id: 'dsa-visualizer-cli',
      title: 'DSA visualizer CLI for Hash Table, BFS, DFS, Binary Search',
      level: 'foundation',
      pitch:
        'Build a terminal-based visualizer that steps through Hash Table insert/lookup, Binary Search on sorted arrays, Breadth-First Search, and Depth-First Search on small graphs, printing the data structure state after every operation. This reinforces the algorithm terms you will reference throughout the GenAI roadmap.',
      skills: ['Python', 'Hash Table', 'Binary Search', 'BFS', 'DFS', 'Big O analysis'],
      milestones: [
        'Implement Hash Table (dict-based) and Binary Search with step-by-step state printing.',
        'Implement BFS and DFS graph traversals with visited-set tracking and queue/stack visualization.',
        'Add a CLI menu that runs each algorithm on a sample input and reports time/space complexity.',
      ],
    },
    // CORE (3)
    {
      id: 'hybrid-rag-docs-assistant',
      title: 'Hybrid RAG technical docs assistant',
      level: 'core',
      pitch:
        'Build a Retrieval-Augmented Generation assistant over real technical documentation using LangChain loaders, structure-aware chunking, pgvector hybrid search (BM25 + dense embeddings fused with RRF), and cross-encoder reranking. Require clickable chunk-level citations and explicit abstention whenever the corpus lacks an answer.',
      skills: ['LangChain loaders', 'Chunking', 'Hybrid search (RRF)', 'Reranking', 'Grounded citations', 'pgvector'],
      milestones: [
        'Parse Markdown/PDF docs preserving headings, code blocks, and page/URL provenance metadata.',
        'Index chunks with both full-text BM25 and dense vectors, implementing Reciprocal Rank Fusion.',
        'Add a cross-encoder reranker and measure Recall@5 and MRR before and after hybrid fusion plus reranking.',
        'Enforce verifiable inline citations and test unanswerable questions to verify abstention accuracy.',
      ],
    },
    {
      id: 'fastapi-streaming-chat-api',
      title: 'FastAPI streaming GenAI chat API',
      level: 'core',
      pitch:
        'Build a FastAPI backend that streams LLM completions to the frontend via Server-Sent Events, validates request bodies with Pydantic, and enforces timeouts, rate limits, and authentication. Run it behind a resilient gateway so slow or failing model providers never block the UI.',
      skills: ['FastAPI', 'SSE streaming', 'Pydantic', 'Rate limiting', 'Async Python', 'API auth'],
      milestones: [
        'Implement async FastAPI route handlers with Pydantic request/response models and OpenAPI docs.',
        'Stream tokens from a model provider to the browser via Server-Sent Events without blocking the event loop.',
        'Add timeouts, token-bucket rate limiting, 429 exponential backoff, and graceful fallback on provider failure.',
        'Deploy with Uvicorn/gunicorn and verify health checks and authentication under load.',
      ],
    },
    {
      id: 'langgraph-support-workflow',
      title: 'LangGraph support ticket workflow agent',
      level: 'core',
      pitch:
        'Build a multi-step customer support workflow with LangGraph StateGraph: read-only investigation tools plus approval-gated write tools for refunds and ticket updates. Persist state with a checkpointer so an agent can pause for human approval and resume without re-running completed steps.',
      skills: ['LangGraph StateGraph', 'Checkpointers', 'Interrupts', 'Tool calling', 'Human-in-the-loop'],
      milestones: [
        'Design orthogonal read tools and dry-run write-preview tools with clear, self-correcting error feedback.',
        'Implement a StateGraph with conditional edges for investigation, drafting, and approval states.',
        'Add a checkpointer so execution resumes after human sign-off without re-running completed reads.',
        'Enforce step, token, and idempotency-key guards and verify recovery after simulated tool failures.',
      ],
    },
    // ADVANCED (3)
    {
      id: 'langgraph-hitl-approval-agent',
      title: 'HITL approval-gated agent for sensitive actions',
      level: 'advanced',
      pitch:
        'Build an agent that performs email drafting and calendar changes only after a human approves each proposed mutation through a LangGraph interrupt. Use checkpointer persistence so approvals arriving hours later resume the graph with full state, and maintain an audit trail of every reviewed action.',
      skills: ['LangGraph interrupts', 'Checkpointers', 'HITL', 'Draft-then-execute', 'Audit trails'],
      milestones: [
        'Implement LangGraph interrupts that pause before state-mutating side effects like sending emails.',
        'Design draft-then-execute patterns that preview proposed mutations for human review and edit.',
        'Persist workflow state with a checkpointer and resume approved flows after long delays.',
        'Build an audit trail of approved, rejected, and edited actions for compliance review.',
      ],
    },
    {
      id: 'mcp-tool-server-catalog',
      title: 'MCP tool server catalog for GenAI agents',
      level: 'advanced',
      pitch:
        'Build and publish Model Context Protocol servers exposing filesystem, PostgreSQL, and GitHub capabilities, then connect a LangGraph agent to them so it can read files, query databases, and create issues through a standardized interface. Add scoped OAuth and transport security so agents never exceed the caller\'s permissions.',
      skills: ['Model Context Protocol (MCP)', 'MCP servers', 'OAuth authorization', 'LangGraph integration', 'Transport security'],
      milestones: [
        'Implement MCP servers exposing filesystem, database, and GitHub tools over stdio and HTTP transports.',
        'Connect a LangChain/LangGraph agent to MCP servers and verify tool discovery and invocation.',
        'Add scoped OAuth per user so agents operate within caller permissions and never over-reach.',
        'Implement dry-run previews and egress allowlists for destructive or network actions.',
      ],
    },
    {
      id: 'langsmith-eval-regression-suite',
      title: 'LangSmith eval suite with golden datasets & CI gates',
      level: 'advanced',
      pitch:
        'Create a versioned golden evaluation dataset of 100 real-world queries and adversarial cases, scored with Retrieval@k, MRR, and LLM-as-a-judge rubrics. Wire it into CI with Promptfoo so every prompt or retrieval change produces a regression report before it can merge.',
      skills: ['Golden datasets', 'Recall@k', 'MRR', 'LLM-as-a-judge', 'CI regression gates', 'Promptfoo'],
      milestones: [
        'Curate 100 labeled examples spanning normal queries, edge cases, and adversarial abstention tests.',
        'Score retrieval (Recall@k, MRR, NDCG) separately from generation correctness using deterministic graders.',
        'Calibrate a binary-rubric LLM judge against hand-labeled ground truth and iterate until alignment is high.',
        'Run the suite in CI on every change and fail builds when accuracy or cost/latency regresses past budget.',
      ],
    },
    // EXPERT (2)
    {
      id: 'model-router-cache-gateway',
      title: 'LLM model router & prompt-cache gateway',
      level: 'expert',
      pitch:
        'Engineer an inference gateway that cascades easy traffic to small models and escalates hard queries to frontier models, combined with static-prefix prompt caching and exact/semantic response caching. Prove with your eval harness a greater than 50 percent cost reduction with under one percent quality drop.',
      skills: ['Model routing', 'Prompt caching', 'KV cache', 'TTFT/ITL profiling', 'Cost optimization'],
      milestones: [
        'Restructure prompt prefixes to maximize KV cache hits and measure time-to-first-token reductions.',
        'Configure a complexity router that cascades easy queries to small models and hard ones to frontier models.',
        'Add exact and semantic response caching with safe invalidation and confidence thresholds.',
        'Export OpenTelemetry traces tracking cost per resolved task, cache hit ratio, and quality parity.',
      ],
    },
    {
      id: 'production-genai-reference-architecture',
      title: 'Production GenAI reference architecture',
      level: 'expert',
      pitch:
        'Deliver an end-to-end production reference system combining hybrid RAG, scoped MCP tools, PII-redacted OpenTelemetry tracing, user feedback capture, cost caps, and graceful fallback when upstream models fail. Demonstrate a full data-flywheel cycle where logged production failures become new CI regression tests that fix a real accuracy gap.',
      skills: ['AI system architecture', 'MCP & sandboxing', 'OpenTelemetry GenAI tracing', 'Data flywheels', 'Multi-provider routing', 'Guardrails'],
      milestones: [
        'Integrate hybrid RAG, reranking, verified citations, abstention, and scoped read/write tools behind a resilient gateway.',
        'Instrument every retrieval, prompt, tool, and latency/cost metric with PII-redacted OpenTelemetry traces.',
        'Simulate a primary provider outage and verify graceful fallback plus strict per-tenant token budget caps.',
        'Export low-rated production traces into new golden CI evals, ship an iterated fix, and verify measurable lift.',
      ],
    },
  ],
  certifications: ['aws-ai'],
  books: [
    'python-crash',
    'fluent-python',
    'nlp-transformers',
    'ml-design',
    'api-design',
    'hands-on-ml',
  ],
}
