import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  "id": "genai-langchain-mastery",
  "title": "GenAI, LangChain & LangGraph mastery",
  "summary": "Build production-grade generative AI applications from first principles: raw model APIs, structured outputs, embeddings, hybrid RAG, LangChain v1 LCEL/Runnables, LangGraph stateful agents, MCP tool servers, observability, evals, guardrails, and cloud deployment. This roadmap takes you from Python foundations and daily data-structures practice through expert-level system architecture, preparing you to ship reliable, observable, and secure LLM-powered products.",
  "visual": "attention",
  "outcome": "GenAI application engineer, LangChain/LangGraph agent developer, or applied LLM engineer",
  "nodes": [
    {
      "id": "python-genai-foundations",
      "title": "Python foundations for GenAI",
      "level": "foundation",
      "summary": "Python is the default language of the GenAI stack because every major model SDK, eval harness, and agent framework ships Python-first. You will need fluency with virtual environments, dependency management, Pydantic models for structured LLM outputs, and async I/O for streaming model responses before touching LangChain or LangGraph. This node reviews Python 3 data structures, functions, decorators, type hints, pip/uv workflows, and asyncio so later nodes can focus on agent orchestration rather than syntax debugging.",
      "topics": [
        "Python 3 fundamentals: functions, dataclasses, Pydantic models, type hints, decorators",
        "Virtual environments and dependency management with pip/uv and requirements files",
        "asyncio event loops, async/await patterns, and concurrent HTTP calls to model APIs",
        "Reading and writing JSON, environment variables, and secret handling for API keys"
      ],
      "dependsOn": [],
      "languages": [
        "python",
        "bash"
      ],
      "resources": [
        {
          "title": "FutureCoder — Interactive Python From Scratch",
          "kind": "practice",
          "url": "https://futurecoder.io/",
          "free": true,
          "note": "1st (Start here — interactive): browser exercises with step-by-step debugger for loops, lists, dicts & functions."
        },
        {
          "title": "University of Helsinki — Python Programming MOOC",
          "kind": "course",
          "author": "University of Helsinki",
          "url": "https://programming-26.mooc.fi/",
          "free": true,
          "note": "2nd (Interactive university MOOC): Parts 1–5 give hundreds of auto-graded Python coding reps."
        },
        {
          "title": "Harvard CS50P — Introduction to Programming with Python (OSSU)",
          "kind": "course",
          "author": "David J. Malan (Harvard)",
          "url": "https://cs50.harvard.edu/python",
          "free": true,
          "note": "3rd (Video course + problem sets): Weeks 0–7 cover exceptions, libraries, pytest unit tests, file I/O & OOP."
        }
      ]
    },
    {
      "id": "python-dsa-daily-practice",
      "title": "Python DSA daily practice",
      "level": "foundation",
      "summary": "Daily practice with fundamental data structures and algorithms keeps your Python sharp and prepares you for engineering interviews while you build GenAI systems. You will implement and rehearse Hash Table lookups, Binary Search over sorted arrays, Breadth-First Search (BFS), and Depth-First Search (DFS) graph traversals in Python every day, measuring time and space complexity. Consistency matters more than intensity: fifteen focused minutes of LeetCode-style problems compounds into reliable problem-solving under pressure.",
      "topics": [
        "Hash Table: Python dict/set internals, hashing, collision handling, and O(1) average lookups",
        "Binary Search: locating targets in sorted arrays, finding first/last occurrence, and search variants",
        "Breadth-First Search (BFS): level-order graph traversal with deque and visited sets",
        "Depth-First Search (DFS): recursive and iterative graph/tree traversal using call stacks",
        "Big O analysis: time and space complexity for each data structure and algorithm"
      ],
      "dependsOn": [
        "python-genai-foundations"
      ],
      "languages": [
        "python"
      ],
      "resources": [
        {
          "title": "NeetCode 150 — Python DSA Roadmap & Free Videos",
          "kind": "practice",
          "author": "NeetCode",
          "url": "https://neetcode.io/practice",
          "free": true,
          "note": "1st (Daily practice): follow Blind 75 → NeetCode 150 in Python; every problem includes a free whiteboard video walkthrough."
        },
        {
          "title": "Python Tutor — Visual Step-by-Step Code Execution",
          "kind": "tool",
          "url": "https://pythontutor.com/",
          "free": true,
          "note": "2nd (Interactive visualizer): paste any loop, recursion, or hash-map solution to watch memory & variables step live."
        },
        {
          "title": "MIT 6.006 — Introduction to Algorithms (OSSU)",
          "kind": "course",
          "author": "MIT OpenCourseWare",
          "url": "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
          "free": true,
          "note": "3rd (University video lectures): watch Lectures 1–12 for hashing, binary search, trees, BFS/DFS, and Big-O proofs."
        }
      ]
    },
    {
      "id": "llm-mechanics-prompting",
      "title": "LLM mechanics & prompting",
      "level": "foundation",
      "summary": "Large language models predict the next token from a probability distribution over a fixed vocabulary, operating on subword tokens rather than whole words within a bounded context window. Understanding BPE tokenization, temperature and top-p sampling, prefill versus decode latency, KV-cache growth, and why autoregressive models hallucinate gives you an accurate mental model of model strengths and limits. This node also covers prompt engineering fundamentals: system instructions, few-shot examples, delimiters, and writing prompts as version-controlled artifacts rather than casual chat messages.",
      "topics": [
        "Subword tokenization (BPE, SentencePiece), token-to-cost math, and context window limits",
        "Decoding parameters: temperature, top-p, top-k, stop sequences, seeds, and logprobs",
        "Prefill vs decode bottlenecks, attention quadratic growth, and KV-cache behavior",
        "Why autoregressive models hallucinate and separating probabilistic vs deterministic work",
        "Prompt engineering: system roles, few-shot examples, XML/Markdown delimiters, version-controlled prompts"
      ],
      "dependsOn": [
        "python-genai-foundations"
      ],
      "languages": [
        "python",
        "typescript"
      ],
      "resources": [
        {
          "title": "Andrej Karpathy — Intro to Large Language Models & Zero to Hero",
          "kind": "video",
          "author": "Andrej Karpathy",
          "url": "https://github.com/karpathy/nn-zero-to-hero",
          "free": true,
          "note": "1st (Video series): best visual explanation of tokenization, next-token prediction, transformers & LLM behavior."
        },
        {
          "title": "DeepLearning.AI — Free Short Courses Catalog (Prompting & LLM Systems)",
          "kind": "course",
          "author": "DeepLearning.AI",
          "url": "https://www.deeplearning.ai/short-courses/",
          "free": true,
          "note": "2nd (Interactive notebook course): hands-on prompting, delimiters, few-shot contracts & iterative evaluation."
        },
        {
          "title": "Hugging Face LLM Course — Chapter 1 (Transformer Models)",
          "kind": "course",
          "author": "Hugging Face",
          "url": "https://huggingface.co/learn/llm-course/chapter1/1",
          "free": true,
          "note": "3rd (Interactive course + quizzes): visual walkthrough of tokenizers, attention, context windows & decoding."
        }
      ]
    },
    {
      "id": "raw-llm-apis-ollama",
      "title": "Raw LLM APIs & Ollama",
      "level": "foundation",
      "summary": "Before adopting heavy frameworks, you should call model APIs directly over HTTP to understand request shaping, streaming responses, error handling, and token accounting. Ollama lets you run open-weight models locally with a simple REST API, making it ideal for learning raw provider interactions without cloud costs or network latency. This node covers message roles, Server-Sent Events (SSE) streaming, timeouts, retries with backoff, and tracking input/output tokens per request.",
      "topics": [
        "Calling model APIs directly over HTTP: request bodies, headers, authentication, and response parsing",
        "Ollama local inference: pulling models, REST API endpoints, and running models offline",
        "Server-Sent Events (SSE) token streaming, partial rendering, and AbortController cancellation",
        "Resilient client wrappers: timeouts, token-bucket rate limits, 429 exponential backoff, and fallbacks",
        "Tracking token usage (input, cached input, output, reasoning) per request from day one"
      ],
      "dependsOn": [
        "llm-mechanics-prompting"
      ],
      "languages": [
        "python",
        "typescript",
        "bash"
      ],
      "resources": [
        {
          "title": "MIT 6.0001 — Intro to CS & Programming in Python (OSSU)",
          "kind": "course",
          "author": "MIT OpenCourseWare",
          "url": "https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/",
          "free": true,
          "note": "1st (Core CS foundation): solidify modular Python decomposition & debugging before writing async API clients."
        },
        {
          "title": "Ollama — Local Open-Weights Models & Python SDK",
          "kind": "tool",
          "url": "https://ollama.com/",
          "free": true,
          "note": "2nd (Hands-on local lab): run Llama/Qwen models locally on Linux for $0 while practicing streaming & retries."
        },
        {
          "title": "Exercism — Python Track (Async, HTTP & Testing)",
          "kind": "practice",
          "url": "https://exercism.org/tracks/python",
          "free": true,
          "note": "3rd (Interactive exercises): practice clean Python error handling, retries, and test-driven CLI design."
        }
      ]
    },
    {
      "id": "structured-outputs-tool-calling",
      "title": "Structured outputs & tool calling",
      "level": "foundation",
      "summary": "Integrating an LLM into real software requires machine-parseable fields—typed JSON records, enums, confidence flags, and explicit null/unknown states—rather than brittle regexes over freeform prose. Tool calling turns the model into a system coordinator that queries live databases, runs calculators, and triggers workflows through well-defined schemas. Combining grammar-constrained decoding with Pydantic or Zod runtime validation and bounded repair loops turns probabilistic generation into clean typed boundaries between models and your code.",
      "topics": [
        "JSON Schema constrained decoding (FSM/CFG token masking) vs prompt-only JSON formatting",
        "Validating outputs with Pydantic/Zod and enforcing domain invariants beyond syntax",
        "Tool calling: function schemas, parameter types, and executing model-selected tools",
        "Designing schemas for honesty: nullable fields, explicit unknown enums, and rationale-before-label",
        "Bounded validation-repair retry loops and graceful fallback on persistent parse failures"
      ],
      "dependsOn": [
        "raw-llm-apis-ollama"
      ],
      "languages": [
        "python",
        "typescript"
      ],
      "resources": [
        {
          "title": "LangChain Academy — Introduction to LangChain (Python)",
          "kind": "course",
          "author": "LangChain",
          "url": "https://academy.langchain.com/",
          "free": true,
          "note": "1st (Interactive video + notebooks): learn modern typed structured outputs & tool schemas directly from the creators."
        },
        {
          "title": "Hugging Face AI Agents Course — Unit 1 (Tools & Function Calling)",
          "kind": "course",
          "author": "Hugging Face",
          "url": "https://huggingface.co/learn/agents-course/en/unit0/introduction",
          "free": true,
          "note": "2nd (Interactive notebooks + quiz): understand the exact ReAct thought → tool-call → observation cycle."
        },
        {
          "title": "Pydantic Official Docs — Validation & JSON Schema",
          "kind": "docs",
          "url": "https://docs.pydantic.dev/latest/",
          "free": true,
          "note": "3rd (Reference): use alongside your notebooks for strict field validators and discriminated unions."
        }
      ]
    },
    {
      "id": "embeddings-vector-search-scratch",
      "title": "Embeddings & vector search from scratch",
      "level": "foundation",
      "summary": "Embedding models project passages and queries into dense numerical vectors where semantically related concepts cluster together under cosine similarity or inner product. Building vector search from scratch—computing embeddings, storing vectors, and running nearest-neighbor searches—reveals where dense retrieval fails, such as exact error codes, dates, and rare proper nouns. Understanding bi-encoder asymmetry, dimensionality reduction, and quantization prepares you to choose the right index and avoid naive mistakes that break production RAG.",
      "topics": [
        "Bi-encoder dense embeddings, cosine similarity vs L2 vs dot product, and vector normalization",
        "Query vs document instruction prefixes, Matryoshka truncation, and binary/int8 quantization",
        "Building a vector index from scratch: brute-force search, approximate nearest neighbor trade-offs",
        "Where dense embeddings fail: exact identifiers, negation, numbers, and out-of-domain jargon",
        "Indexing lifecycle: tracking embedding model versions and planning zero-downtime re-embedding"
      ],
      "dependsOn": [
        "raw-llm-apis-ollama"
      ],
      "languages": [
        "python",
        "sql"
      ],
      "resources": [
        {
          "title": "DeepLearning.AI — Retrieval Augmented Generation (RAG)",
          "kind": "course",
          "author": "DeepLearning.AI",
          "url": "https://www.deeplearning.ai/short-courses/retrieval-augmented-generation-rag/",
          "free": true,
          "note": "1st (Hands-on video + Jupyter course): learn embeddings, cosine similarity, and chunking from scratch."
        },
        {
          "title": "Hugging Face LLM Course — Semantic Search & FAISS",
          "kind": "course",
          "author": "Hugging Face",
          "url": "https://huggingface.co/learn/llm-course/chapter1/1",
          "free": true,
          "note": "2nd (Interactive notebooks): build embedding-based semantic search over real text collections in Colab/local Python."
        },
        {
          "title": "MIT 6.006 — Hashing & Nearest-Neighbor Foundations (OSSU)",
          "kind": "course",
          "author": "MIT OpenCourseWare",
          "url": "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
          "free": true,
          "note": "3rd (CS theory): connect vector search & inverted indices back to real algorithmic complexity."
        }
      ]
    },
    {
      "id": "hybrid-rag-reranking-citations",
      "title": "Hybrid RAG, reranking & citations",
      "level": "core",
      "summary": "Pure vector search misses exact product SKUs, function names, and legal citations, while pure keyword search (BM25) misses paraphrased questions; hybrid retrieval fuses both candidate sets with Reciprocal Rank Fusion (RRF) for consistently higher recall. Fetching 50 candidates cheaply and re-scoring them with a cross-encoder reranker surfaces the exact top passages before spending expensive LLM context tokens. Binding every claim to explicit chunk IDs and verifying cited spans exist separates trustworthy assistants from confident hallucination machines.",
      "topics": [
        "Lexical BM25 inverted indexes vs dense ANN vector indexes (HNSW, IVF-PQ, pgvector)",
        "Hybrid score fusion: Reciprocal Rank Fusion (RRF) and weighted score normalization",
        "Two-stage retrieval: fast bi-encoder/BM25 recall followed by cross-encoder reranking",
        "Grounding prompts to retrieved evidence only and calibrating explicit abstention thresholds",
        "Verifiable inline citations mapping claims to exact document IDs, quotes, and character offsets"
      ],
      "dependsOn": [
        "embeddings-vector-search-scratch",
        "structured-outputs-tool-calling"
      ],
      "languages": [
        "python",
        "sql",
        "typescript"
      ],
      "resources": [
        {
          "title": "DeepLearning.AI — Retrieval Augmented Generation (RAG)",
          "kind": "course",
          "author": "DeepLearning.AI",
          "url": "https://www.deeplearning.ai/short-courses/retrieval-augmented-generation-rag/",
          "free": true,
          "note": "1st (Video + notebook course): covers BM25 + dense hybrid search, reciprocal rank fusion, reranking & citations."
        },
        {
          "title": "Anthropic Engineering — Contextual Retrieval",
          "kind": "article",
          "author": "Anthropic",
          "url": "https://www.anthropic.com/news/contextual-retrieval",
          "free": true,
          "note": "2nd (Case study): concrete retrieval-accuracy measurements comparing BM25, contextual embeddings, and rerankers."
        },
        {
          "title": "Hugging Face AI Agents Course — Agentic RAG",
          "kind": "course",
          "author": "Hugging Face",
          "url": "https://huggingface.co/learn/agents-course/en/unit0/introduction",
          "free": true,
          "note": "3rd (Interactive lab): apply hybrid retrieval inside an interactive question-answering agent."
        }
      ]
    },
    {
      "id": "fastapi-streaming-genai-apis",
      "title": "FastAPI streaming GenAI APIs",
      "level": "core",
      "summary": "FastAPI is an ideal host for GenAI applications because its async-first design handles long-running LLM streaming responses without blocking the event loop. You will build REST endpoints that stream tokens via Server-Sent Events, accept structured request bodies with Pydantic, and expose health checks, rate limits, and authentication for production use. Running these APIs behind a resilient gateway with timeouts, retries, and graceful fallback keeps user interfaces responsive even when model providers slow down or fail.",
      "topics": [
        "FastAPI async route handlers, dependency injection, and Pydantic request/response models",
        "Server-Sent Events (SSE) token streaming from long-running LLM completions",
        "API authentication, rate limiting, health checks, and OpenAPI documentation",
        "Resilient client wrappers: timeouts, token-bucket rate limits, 429 exponential backoff, fallbacks",
        "Deploying FastAPI with Uvicorn, gunicorn workers, and reverse-proxy buffering considerations"
      ],
      "dependsOn": [
        "hybrid-rag-reranking-citations"
      ],
      "languages": [
        "python",
        "bash",
        "sql"
      ],
      "resources": [
        {
          "title": "FastAPI Interactive User Guide & Tutorial",
          "kind": "course",
          "author": "Sebastián Ramírez",
          "url": "https://fastapi.tiangolo.com/tutorial/",
          "free": true,
          "note": "1st (Step-by-step interactive tutorial): build typed async endpoints with automatic Swagger UI testing."
        },
        {
          "title": "Harvard CS50W — Web Programming with Python & JS (OSSU)",
          "kind": "course",
          "author": "Harvard University",
          "url": "https://cs50.harvard.edu/web/",
          "free": true,
          "note": "2nd (University lectures): solidifies HTTP, APIs, auth, and frontend-to-Python backend wiring."
        },
        {
          "title": "LangChain Academy — Building & Deploying Managed Agents",
          "kind": "course",
          "author": "LangChain",
          "url": "https://academy.langchain.com/",
          "free": true,
          "note": "3rd (Video course): see how production SSE token streaming and async agent endpoints are structured."
        }
      ]
    },
    {
      "id": "langchain-core-runnables",
      "title": "LangChain core: LCEL & Runnables",
      "level": "core",
      "summary": "LangChain v1 centers on LCEL (LangChain Expression Language) and the Runnable protocol, which let you compose chains, models, retrievers, and output parsers into declarative, typed pipelines. Mastering RunnableParallel, RunnablePassthrough, RunnableLambda, and streaming callbacks lets you build deterministic RAG and agent workflows without spaghetti imperative code. This node also covers prompt templates, output parsers, and tracing chain execution with LangSmith for observability.",
      "topics": [
        "LangChain v1 LCEL (LangChain Expression Language) and the Runnable protocol",
        "RunnableParallel, RunnablePassthrough, RunnableLambda, and custom Runnable subclasses",
        "Prompt templates, few-shot prompts, and output parsers (Pydantic, JSON, comma-separated)",
        "Streaming callbacks, async execution, and tracing chain runs with LangSmith",
        "Composing models, retrievers, tools, and parsers into typed, testable pipelines"
      ],
      "dependsOn": [
        "structured-outputs-tool-calling",
        "hybrid-rag-reranking-citations"
      ],
      "languages": [
        "python",
        "typescript"
      ],
      "resources": [
        {
          "title": "LangChain Academy — Introduction to LangChain (Python)",
          "kind": "course",
          "author": "LangChain",
          "url": "https://academy.langchain.com/",
          "free": true,
          "note": "1st (Start here — official free course): modern LangChain v1 models, prompts, LCEL runnables & structured outputs."
        },
        {
          "title": "DeepLearning.AI — LangChain for LLM Application Development",
          "kind": "course",
          "author": "Andrew Ng & Harrison Chase",
          "url": "https://www.deeplearning.ai/short-courses/langchain-for-llm-application-development/",
          "free": true,
          "note": "2nd (1-hour hands-on notebook course): co-taught with LangChain’s creator; focus on architecture & modern equivalents."
        },
        {
          "title": "LangChain Python Official Docs",
          "kind": "docs",
          "url": "https://python.langchain.com/docs/introduction/",
          "free": true,
          "note": "3rd (Reference): look up current v1 API signatures while refactoring your pure-Python RAG app."
        }
      ]
    },
    {
      "id": "langchain-retrievers-loaders",
      "title": "LangChain retrievers & loaders",
      "level": "core",
      "summary": "Retrievers and loaders are the data ingestion layer of LangChain: loaders turn PDFs, web pages, GitHub repositories, and databases into Documents, while retrievers turn queries into ranked candidate chunks. You will build structure-aware chunking that preserves headings, code blocks, and page provenance, then index chunks into vector stores with metadata pre-filtering for multi-tenant access control. Incremental sync pipelines using content hashing and tombstoning keep the knowledge base faithful to source documents.",
      "topics": [
        "LangChain document loaders: PDFs, HTML, Markdown, GitHub, databases, and unstructured file parsing",
        "Structure-aware chunking: heading-based, parent-child small-to-big, and contextual chunk headers",
        "Preserving provenance metadata: document ID, URL, page number, section path, and ACL tags",
        "Vector store integration: Chroma, Qdrant, pgvector with metadata pre-filtering at query time",
        "Incremental sync: content hashing, tombstoning deleted docs, and avoiding stale duplicates"
      ],
      "dependsOn": [
        "langchain-core-runnables"
      ],
      "languages": [
        "python",
        "sql"
      ],
      "resources": [
        {
          "title": "LangChain Academy — Introduction to LangChain (Python)",
          "kind": "course",
          "author": "LangChain",
          "url": "https://academy.langchain.com/",
          "free": true,
          "note": "1st (Video + notebooks): walk through document loaders, text splitters, vector stores & retriever composition."
        },
        {
          "title": "DeepLearning.AI — Retrieval Augmented Generation (RAG)",
          "kind": "course",
          "author": "DeepLearning.AI",
          "url": "https://www.deeplearning.ai/short-courses/retrieval-augmented-generation-rag/",
          "free": true,
          "note": "2nd (Short course): test chunk sizes, metadata filters, and multi-query retrieval on real documents."
        },
        {
          "title": "Chroma Vector Database — Getting Started",
          "kind": "docs",
          "url": "https://docs.trychroma.com/",
          "free": true,
          "note": "3rd (Local vector store): zero-setup local persistent collections for your Markdown/PDF RAG projects."
        }
      ]
    },
    {
      "id": "langchain-tools-memory",
      "title": "LangChain tools & memory",
      "level": "core",
      "summary": "Tools give LangChain agents the ability to execute code, query databases, search the web, and call external APIs through structured schemas. Memory lets agents persist conversation history and user preferences across turns using buffer, summary, and entity memory strategies. Combining small, orthogonal tool sets with appropriate memory prevents tool-selection confusion, token bloat, and repeated context loss in long-running agent sessions.",
      "topics": [
        "LangChain tool definitions: structured schemas, typed parameters, and self-correcting error messages",
        "Separating read-only queries from state-mutating tools with idempotency and least-privilege scopes",
        "LangChain memory types: buffer, buffer window, summary memory, and entity memory",
        "Persisting conversation history and user preferences across agent turns and sessions",
        "Keeping tool sets small and orthogonal to prevent tool-selection confusion and token bloat"
      ],
      "dependsOn": [
        "langchain-core-runnables"
      ],
      "languages": [
        "python",
        "typescript"
      ],
      "resources": [
        {
          "title": "LangChain Academy — Introduction to LangChain (Python)",
          "kind": "course",
          "author": "LangChain",
          "url": "https://academy.langchain.com/",
          "free": true,
          "note": "1st (Video + notebooks): build custom `@tool` functions with Pydantic schemas and scoped thread memory."
        },
        {
          "title": "Hugging Face AI Agents Course — Tools & Memory",
          "kind": "course",
          "author": "Hugging Face",
          "url": "https://huggingface.co/learn/agents-course/en/unit0/introduction",
          "free": true,
          "note": "2nd (Interactive course): practice tool error handling, retries, and short- vs long-term memory design."
        },
        {
          "title": "Anthropic Engineering — Building Effective Agents",
          "kind": "article",
          "author": "Anthropic",
          "url": "https://www.anthropic.com/research/building-effective-agents",
          "free": true,
          "note": "3rd (Architecture guide): learn how to write crystal-clear tool docstrings and avoid brittle over-engineered chains."
        }
      ]
    },
    {
      "id": "langgraph-stateful-workflows",
      "title": "LangGraph stateful workflows",
      "level": "core",
      "summary": "LangGraph extends LangChain with cyclic, stateful graphs built on StateGraph nodes and edges, enabling loops, conditionals, and persistent checkpointers across interruptions. Checkpointers save workflow state after every step so execution can resume after crashes, timeouts, or human approval gates without re-running completed work. Interrupts pause the graph at specific nodes for human-in-the-loop review before high-impact actions like sending emails or writing databases.",
      "topics": [
        "LangGraph StateGraph: nodes, edges, conditional edges, and cyclic workflow loops",
        "Checkpointers: saving and restoring workflow state across interruptions, crashes, and retries",
        "Interrupts and human-in-the-loop pauses before state-mutating side effects",
        "Time-travel debugging: replaying graph execution from saved checkpoints",
        "Compiling graphs, streaming updates, and handling graph errors and recursion limits"
      ],
      "dependsOn": [
        "langchain-tools-memory",
        "langchain-retrievers-loaders"
      ],
      "languages": [
        "python",
        "typescript"
      ],
      "resources": [
        {
          "title": "LangChain Academy — Introduction to LangGraph (Python)",
          "kind": "course",
          "author": "LangChain",
          "url": "https://academy.langchain.com/",
          "free": true,
          "note": "1st (Start here — official free course): Modules 1–4 teach StateGraph, reducers, conditional edges & cycles."
        },
        {
          "title": "DeepLearning.AI — AI Agents in LangGraph",
          "kind": "course",
          "author": "Harrison Chase & Rotem Weiss",
          "url": "https://www.deeplearning.ai/short-courses/ai-agents-in-langgraph/",
          "free": true,
          "note": "2nd (Interactive notebook course): build an agent from scratch first, then rebuild it cleanly in LangGraph."
        },
        {
          "title": "Hugging Face AI Agents Course — LangGraph Unit",
          "kind": "course",
          "author": "Hugging Face",
          "url": "https://huggingface.co/learn/agents-course/en/unit2/langgraph/introduction",
          "free": true,
          "note": "3rd (Interactive module + quiz): reinforce graph routing, state transitions, and practical agent loops."
        }
      ]
    },
    {
      "id": "langgraph-hitl-persistence",
      "title": "LangGraph HITL & persistence",
      "level": "advanced",
      "summary": "Human-in-the-loop (HITL) workflows pause LangGraph execution at critical decision points so a person can review, edit, or approve proposed actions before they run. Persistence via checkpointers means an approval can arrive hours or days later and the graph resumes exactly where it left off, with all prior state intact. This node covers designing approval gates, drafting versus executing mutations, audit trails, and recovering cleanly after simulated tool failures.",
      "topics": [
        "LangGraph interrupts: pausing graph execution at specific nodes for human review",
        "Checkpointer persistence: resuming approved workflows hours or days later with intact state",
        "Draft-then-execute patterns: previewing proposed mutations before human sign-off",
        "Audit trails and replaying graph execution from saved checkpoints for compliance",
        "Recovering from tool failures and timeouts without re-running completed reads or side effects"
      ],
      "dependsOn": [
        "langgraph-stateful-workflows"
      ],
      "languages": [
        "python",
        "typescript"
      ],
      "resources": [
        {
          "title": "LangChain Academy — Introduction to LangGraph (Modules 3–5)",
          "kind": "course",
          "author": "LangChain",
          "url": "https://academy.langchain.com/",
          "free": true,
          "note": "1st (Video + notebooks): covers SQLite/Postgres checkpointers, time-travel replay, and human-in-the-loop interrupts."
        },
        {
          "title": "DeepLearning.AI — AI Agents in LangGraph (Persistence & HITL)",
          "kind": "course",
          "author": "DeepLearning.AI & LangChain",
          "url": "https://www.deeplearning.ai/short-courses/ai-agents-in-langgraph/",
          "free": true,
          "note": "2nd (Hands-on lessons): pause a running graph before a tool call, edit state, and resume cleanly."
        },
        {
          "title": "LangGraph Persistence & Interrupts Guide",
          "kind": "docs",
          "url": "https://langchain-ai.github.io/langgraph/concepts/persistence/",
          "free": true,
          "note": "3rd (Reference): exact checkpointer APIs for thread IDs and resumable approvals."
        }
      ]
    },
    {
      "id": "multi-agent-supervisor-patterns",
      "title": "Multi-agent supervisor patterns",
      "level": "advanced",
      "summary": "Multi-agent systems decompose complex work into specialized agents coordinated by a supervisor router that assigns tasks based on intent and context. The supervisor-worker pattern keeps agents focused and orthogonal, reducing compounding errors compared to sprawling open-ended crews. Enforcing strict step, token, and dollar caps, plus idempotent tool retries, keeps autonomous multi-agent loops safe and cost-predictable in production.",
      "topics": [
        "Supervisor-worker multi-agent pattern: routing tasks to specialist agents by intent and context",
        "LangGraph multi-agent graphs: supervisor nodes, worker subgraphs, and handoff messages",
        "Bounding autonomous loops: max steps, token caps, dollar caps, and idempotent tool retries",
        "Orthogonal agent design: small, focused agents vs compounding error propagation in big crews",
        "Coordinating shared state and memory across multiple collaborating agents"
      ],
      "dependsOn": [
        "langgraph-hitl-persistence"
      ],
      "languages": [
        "python",
        "typescript"
      ],
      "resources": [
        {
          "title": "Hugging Face AI Agents Course — Multi-Agent Systems",
          "kind": "course",
          "author": "Hugging Face",
          "url": "https://huggingface.co/learn/agents-course/en/unit2/langgraph/introduction",
          "free": true,
          "note": "1st (Interactive course): design supervisor, router, and specialist sub-agent topologies cleanly in LangGraph."
        },
        {
          "title": "LangChain Academy — Introduction to Deep Agents",
          "kind": "course",
          "author": "LangChain",
          "url": "https://academy.langchain.com/",
          "free": true,
          "note": "2nd (Official free course): long-running planning, sub-agent delegation, and structured handoff harnesses."
        },
        {
          "title": "Princeton Algorithms Part II — Directed Graphs (OSSU)",
          "kind": "course",
          "author": "Robert Sedgewick (Princeton)",
          "url": "https://www.coursera.org/learn/algorithms-part2",
          "free": true,
          "note": "3rd (CS graph theory): DAG topological sorting and cycle detection behind reliable multi-agent graphs."
        }
      ]
    },
    {
      "id": "mcp-tool-servers-integration",
      "title": "MCP tool servers integration",
      "level": "advanced",
      "summary": "The Model Context Protocol (MCP) standardizes how AI applications connect to external tools, data sources, and prompts through a universal client-server interface. Instead of writing a custom integration for every SaaS tool, you can run MCP servers that expose filesystem, database, GitHub, or Slack capabilities and let any MCP-compatible client discover and call them. This node covers building MCP servers, scoped OAuth authorization, transport security, and connecting LangChain/LangGraph agents to MCP tool servers.",
      "topics": [
        "Model Context Protocol (MCP): standardized tool, resource, and prompt servers for AI apps",
        "Building MCP servers: exposing filesystem, database, GitHub, and Slack capabilities",
        "MCP client integration with LangChain and LangGraph agents via stdio and HTTP transports",
        "Scoped delegated authorization (OAuth per user) so agents never exceed caller permissions",
        "Transport security, schema discovery, and dry-run previews for agent actions"
      ],
      "dependsOn": [
        "langchain-tools-memory",
        "langgraph-stateful-workflows"
      ],
      "languages": [
        "python",
        "typescript",
        "bash"
      ],
      "resources": [
        {
          "title": "Model Context Protocol — Official Quickstart & Tutorials",
          "kind": "course",
          "author": "Anthropic / MCP",
          "url": "https://modelcontextprotocol.io/quickstart/server",
          "free": true,
          "note": "1st (Hands-on walkthrough): build your first Python MCP tool server and connect a client in 30 minutes."
        },
        {
          "title": "Hugging Face AI Agents Course — MCP & Tool Protocols",
          "kind": "course",
          "author": "Hugging Face",
          "url": "https://huggingface.co/learn/agents-course/en/unit0/introduction",
          "free": true,
          "note": "2nd (Interactive course): connect external MCP tools cleanly into LangGraph agent workflows."
        },
        {
          "title": "LangChain Academy — Tooling & Deep Agents",
          "kind": "course",
          "author": "LangChain",
          "url": "https://academy.langchain.com/",
          "free": true,
          "note": "3rd (Video course): production patterns for scoping tool permissions and error recovery."
        }
      ]
    },
    {
      "id": "observability-langsmith-langfuse",
      "title": "Observability: LangSmith & Langfuse",
      "level": "advanced",
      "summary": "Observability turns probabilistic GenAI systems into debuggable, improvable products by tracing every retrieval step, prompt render, tool call, latency span, and cost attribute. LangSmith and Langfuse provide experiment tracking, trace visualization, dataset management, and regression alerts so you can compare prompt or model changes objectively. Pairing traces with implicit user signals—accept/edit rates, re-queries, and abandonment—closes the loop from production failures back into new golden eval cases.",
      "topics": [
        "Distributed tracing of LLM chains and agents: spans, latency, token usage, and cost attributes",
        "LangSmith: experiment tracking, trace visualization, datasets, and regression alerts",
        "Langfuse: tracing, evaluations, prompt management, and user-feedback capture",
        "OpenTelemetry GenAI semantic conventions and PII/secret redaction in trace pipelines",
        "Capturing implicit and explicit user quality signals to feed new golden eval cases"
      ],
      "dependsOn": [
        "langgraph-stateful-workflows",
        "fastapi-streaming-genai-apis"
      ],
      "languages": [
        "python",
        "typescript"
      ],
      "resources": [
        {
          "title": "LangChain Academy — Debugging & Tracing with LangSmith",
          "kind": "course",
          "author": "LangChain",
          "url": "https://academy.langchain.com/",
          "free": true,
          "note": "1st (Official video + labs): inspect nested LangGraph trace spans, latency waterfalls, and token counts."
        },
        {
          "title": "Langfuse — Open-Source LLM Observability Quickstart",
          "kind": "docs",
          "url": "https://langfuse.com/docs",
          "free": true,
          "note": "2nd (Self-hosted alternative): wire open-source tracing into LangChain & LangGraph via callback handlers."
        },
        {
          "title": "DeepLearning.AI — Evaluating GenAI Applications",
          "kind": "course",
          "author": "DeepLearning.AI",
          "url": "https://www.deeplearning.ai/short-courses/evaluating-genai-applications/",
          "free": true,
          "note": "3rd (Short course): turn production trace failures into structured debugging and evaluation datasets."
        }
      ]
    },
    {
      "id": "genai-evals-golden-datasets",
      "title": "GenAI evals & golden datasets",
      "level": "advanced",
      "summary": "Because LLM behavior is probabilistic, eyeballing a handful of prompts cannot tell you whether a rewrite improved accuracy or silently broke edge cases. A versioned golden evaluation dataset built from real user tasks and failure traces—scoring retrieval (Recall@k, MRR, NDCG) separately from generation correctness—gives you an objective engineering compass. Deterministic graders, exact-match checks, JSON schema validation, and LLM-as-a-judge rubrics let you automate regression detection in CI on every change.",
      "topics": [
        "Curating golden datasets from real production traffic, edge cases, and adversarial inputs",
        "Separating retrieval evals (Recall@k, MRR, NDCG) from end-to-end generation and tool-call evals",
        "Deterministic graders: exact match, JSON schema validity, SQL execution checks, unit tests",
        "LLM-as-a-judge rubrics: narrow binary Pass/Fail criteria vs vague Likert scales",
        "Error analysis taxonomy: categorizing failure modes before changing prompts or architecture"
      ],
      "dependsOn": [
        "observability-langsmith-langfuse"
      ],
      "languages": [
        "python",
        "typescript"
      ],
      "resources": [
        {
          "title": "DeepLearning.AI — Evaluating GenAI Applications",
          "kind": "course",
          "author": "DeepLearning.AI",
          "url": "https://www.deeplearning.ai/short-courses/evaluating-genai-applications/",
          "free": true,
          "note": "1st (Free short course): learn faithfulness, retrieval recall, hallucination detection, and LLM-as-judge rubrics."
        },
        {
          "title": "Hamel Husain — Your AI Product Needs Evals",
          "kind": "article",
          "author": "Hamel Husain",
          "url": "https://hamel.dev/blog/posts/evals/",
          "free": true,
          "note": "2nd (Practical field guide): how real teams build 30–50 case golden datasets and CI regression gates."
        },
        {
          "title": "LangChain Academy — Evaluation Workflows",
          "kind": "course",
          "author": "LangChain",
          "url": "https://academy.langchain.com/",
          "free": true,
          "note": "3rd (Hands-on labs): run automated dataset experiments comparing prompts, chunkers, and models side-by-side."
        }
      ]
    },
    {
      "id": "security-guardrails-injection",
      "title": "Security, guardrails & injection",
      "level": "advanced",
      "summary": "LLMs process instructions and untrusted external data in the same token stream, making indirect prompt injection—malicious instructions hidden inside a retrieved page, email, or PDF—a serious vulnerability when the model holds privileged tools. Real AI security relies on system-level defenses: least-privilege tool scoping, separating untrusted read contexts from privileged writes, PII/secret redaction, and automated adversarial red teaming. Relying solely on a system-prompt sentence to ignore override attempts provides almost zero real security.",
      "topics": [
        "OWASP Top 10 for LLM Applications: direct and indirect prompt injection, insecure output handling",
        "Architectural defense: least-privilege tool scoping, dual-LLM, capability scoping, blast-radius limits",
        "Input/output guardrails: PII scrubbing, secret leak detection, toxicity and topic boundaries",
        "Separating untrusted data parsing from privileged write confirmation and egress allowlists",
        "Automated adversarial red-teaming: jailbreaks, data exfiltration, and tool misuse tests"
      ],
      "dependsOn": [
        "multi-agent-supervisor-patterns",
        "mcp-tool-servers-integration"
      ],
      "languages": [
        "python",
        "typescript"
      ],
      "resources": [
        {
          "title": "OWASP Top 10 for LLM & GenAI Applications",
          "kind": "docs",
          "author": "OWASP Foundation",
          "url": "https://genai.owasp.org/llm-top-10/",
          "free": true,
          "note": "1st (Threat catalog): study prompt injection, insecure output handling, and excessive agent agency."
        },
        {
          "title": "DeepLearning.AI — Evaluating & Red-Teaming GenAI Apps",
          "kind": "course",
          "author": "DeepLearning.AI",
          "url": "https://www.deeplearning.ai/short-courses/evaluating-genai-applications/",
          "free": true,
          "note": "2nd (Short course): build automated adversarial tests for untrusted RAG documents and tool calls."
        },
        {
          "title": "MIT Missing Semester — Security & Sandboxing Basics (OSSU)",
          "kind": "course",
          "author": "MIT CSAIL",
          "url": "https://missing.csail.mit.edu/",
          "free": true,
          "note": "3rd (Systems hygiene): least-privilege secrets, env isolation, and safe subprocess boundaries."
        }
      ]
    },
    {
      "id": "multimodal-voice-vision-agents",
      "title": "Multimodal voice & vision agents",
      "level": "advanced",
      "optional": true,
      "summary": "Modern foundation models natively process images, PDF page renders, diagrams, and real-time audio, unlocking visual document extraction, UI inspection, and conversational voice assistants. Engineering multimodal systems requires managing image resolution tiling costs, combining OCR with vision-language models for dense tables, and minimizing voice latency through Voice Activity Detection, streaming ASR/TTS, and barge-in handling. Sending raw 4K screenshots on every turn silently inflates token bills and time-to-first-token by an order of magnitude.",
      "topics": [
        "Vision-language models (VLMs): image resolution tiling, token costs, structured visual extraction",
        "Visual PDF/slide RAG: page-image rendering plus multimodal embeddings vs OCR pipelines",
        "Real-time voice agents: WebRTC transport, VAD, streaming ASR to LLM to TTS vs native speech models",
        "Turn-taking, barge-in interruptions, and sub-500ms conversational latency budgets",
        "Structured outputs for multimodal extraction: JSON schemas for invoices, forms, and diagrams"
      ],
      "dependsOn": [
        "structured-outputs-tool-calling",
        "langchain-core-runnables"
      ],
      "languages": [
        "python",
        "typescript"
      ],
      "resources": [
        {
          "title": "DeepLearning.AI — Free Short Courses (Multimodal & Vision Agents)",
          "kind": "course",
          "author": "DeepLearning.AI",
          "url": "https://www.deeplearning.ai/short-courses/",
          "free": true,
          "note": "1st (Short courses): hands-on notebooks for vision-language document parsing, OCR, and voice agents."
        },
        {
          "title": "Hugging Face Audio & Vision LLM Course Units",
          "kind": "course",
          "author": "Hugging Face",
          "url": "https://huggingface.co/learn/llm-course/chapter1/1",
          "free": true,
          "note": "2nd (Interactive Colab labs): work with multimodal pipelines, image captions, and speech transcription."
        },
        {
          "title": "LangChain Multimodal Messages Guide",
          "kind": "docs",
          "url": "https://python.langchain.com/docs/how_to/multimodal_inputs/",
          "free": true,
          "note": "3rd (Reference): pass images, PDFs, and audio blocks cleanly into LangChain chat models."
        }
      ]
    },
    {
      "id": "model-routing-prompt-caching",
      "title": "Model routing & prompt caching",
      "level": "expert",
      "summary": "Model routing cascades easy queries to small, fast, cheap models while escalating hard prompts to frontier reasoning models, cutting cost and latency without sacrificing quality. Prompt prefix caching stores static system instructions and retrieved context so repeated requests reuse KV-cache hits and slash time-to-first-token. Pairing a lightweight complexity router with exact and semantic response caching can reduce inference spend by more than half with under one percent quality drop.",
      "topics": [
        "Model routing and cascading: fast classifier/small model first, escalating hard queries to frontier models",
        "Provider KV prefix/prompt caching: static instructions, retrieved context, cache breakpoints and TTLs",
        "Exact and semantic response caching with safe invalidation and confidence thresholds",
        "Latency profiling: Time to First Token (TTFT), Inter-Token Latency (ITL), end-to-end p95",
        "Routing decisions based on query complexity, cost budgets, and quality parity thresholds"
      ],
      "dependsOn": [
        "genai-evals-golden-datasets",
        "observability-langsmith-langfuse"
      ],
      "languages": [
        "python",
        "typescript"
      ],
      "resources": [
        {
          "title": "Stanford CS336 — Language Modeling from Scratch (Systems & Inference)",
          "kind": "course",
          "author": "Stanford University",
          "url": "https://cs336.stanford.edu/",
          "free": true,
          "note": "1st (Graduate lectures): understand KV-cache reuse, prefill vs decode cost, and why prompt caching cuts bills."
        },
        {
          "title": "LangChain Academy — Production Agent Optimization",
          "kind": "course",
          "author": "LangChain",
          "url": "https://academy.langchain.com/",
          "free": true,
          "note": "2nd (Video course): implement fast-classifier routing and token-budget guardrails in LangGraph."
        },
        {
          "title": "Anthropic Docs — Prompt Caching Patterns",
          "kind": "docs",
          "url": "https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching",
          "free": true,
          "note": "3rd (Reference): structure stable system prompts and tool definitions for maximum cache hit rates."
        }
      ]
    },
    {
      "id": "docker-cloud-genai-deployment",
      "title": "Docker & cloud GenAI deployment",
      "level": "expert",
      "summary": "Deploying GenAI applications to the cloud requires containerizing model APIs, worker queues, and vector stores with Docker, then orchestrating them on managed Kubernetes or serverless platforms. You will write multi-stage Dockerfiles, configure environment-based secrets, set up health checks and autoscaling on KV-cache pressure, and manage blue-green deployments with zero-downtime rollbacks. Securing outbound network egress, least-privilege IAM roles, and zero-data-retention agreements keeps multi-tenant AI workloads safe and compliant.",
      "topics": [
        "Multi-stage Dockerfiles for Python/FastAPI GenAI services and model inference workers",
        "Container orchestration: managed Kubernetes, ECS, or serverless platforms with autoscaling",
        "Secrets management, environment-based configuration, and health checks for LLM endpoints",
        "Blue-green deployments, zero-downtime rollbacks, and canary releases for model updates",
        "Cloud security: egress allowlists, least-privilege IAM, zero-data-retention, tenant isolation"
      ],
      "dependsOn": [
        "fastapi-streaming-genai-apis",
        "security-guardrails-injection"
      ],
      "languages": [
        "python",
        "bash",
        "sql"
      ],
      "resources": [
        {
          "title": "MIT Missing Semester of Your CS Education (OSSU)",
          "kind": "course",
          "author": "MIT CSAIL",
          "url": "https://missing.csail.mit.edu/",
          "free": true,
          "note": "1st (Free lectures): shell, SSH, environment reproducibility, and Linux process management."
        },
        {
          "title": "Docker Official Hands-On Getting Started Workshop",
          "kind": "course",
          "author": "Docker",
          "url": "https://docs.docker.com/get-started/workshop/",
          "free": true,
          "note": "2nd (Interactive lab): containerize FastAPI + LangGraph + Qdrant/Chroma cleanly with Docker Compose."
        },
        {
          "title": "LangChain Academy — Building & Deploying Managed Agents",
          "kind": "course",
          "author": "LangChain",
          "url": "https://academy.langchain.com/",
          "free": true,
          "note": "3rd (Deployment course): health checks, streaming timeouts, env secrets, and rollback procedures."
        }
      ]
    },
    {
      "id": "local-inference-ollama-vllm",
      "title": "Local inference: Ollama & vLLM",
      "level": "expert",
      "summary": "When data residency, predictable latency, or high-volume unit economics demand self-hosting, naive Hugging Face generate() loops waste most GPU memory and bandwidth. Production inference engines like Ollama and vLLM use continuous batching, PagedAttention for fragmentation-free KV caches, prefix caching, and quantization (FP8, AWQ, GGUF) to multiply tokens per second per GPU dollar. Sizing GPU fleets without calculating KV-cache VRAM growth under long concurrent contexts causes sudden OOM crashes and queueing spikes.",
      "topics": [
        "Ollama local inference: model library, Modelfile, REST API, and running models on consumer hardware",
        "vLLM serving engine: continuous batching, PagedAttention, prefix caching, and speculative decoding",
        "Quantization trade-offs: BF16 vs FP8 vs INT4 (AWQ/GPTQ/GGUF) perplexity and throughput impact",
        "KV-cache VRAM sizing, tensor vs pipeline parallelism, and autoscaling on KV-cache pressure",
        "Benchmarking TTFT, ITL, throughput, and max concurrent requests per GPU"
      ],
      "dependsOn": [
        "model-routing-prompt-caching"
      ],
      "languages": [
        "python",
        "bash"
      ],
      "resources": [
        {
          "title": "Stanford CS336 — Inference, Batching & Quantization",
          "kind": "course",
          "author": "Stanford University",
          "url": "https://cs336.stanford.edu/",
          "free": true,
          "note": "1st (University lectures): continuous batching, PagedAttention, FP8/INT4 quantization, and memory bandwidth."
        },
        {
          "title": "Ollama — Local Serving & OpenAI-Compatible Endpoints",
          "kind": "tool",
          "url": "https://ollama.com/",
          "free": true,
          "note": "2nd (Local lab): benchmark Qwen/Llama open-weights models locally against hosted cloud models."
        },
        {
          "title": "vLLM — High-Throughput Serving Docs",
          "kind": "docs",
          "url": "https://docs.vllm.ai/en/latest/",
          "free": true,
          "note": "3rd (Production engine): deploy OpenAI-compatible GPU inference servers when self-hosting at scale."
        }
      ]
    },
    {
      "id": "finetuning-lora-distillation-rag",
      "title": "Fine-tuning, LoRA & distillation with RAG",
      "level": "expert",
      "optional": true,
      "summary": "Fine-tuning shines when you need strict domain style, specialized extraction accuracy, or to distill a frontier model's behavior into a fast, cheap open-weights student. Parameter-efficient methods like LoRA/QLoRA and preference optimization (DPO/GRPO) let small teams adapt models on modest GPUs, provided training data is rigorously deduplicated, balanced, and verified against held-out evals. Combining fine-tuned models with RAG gives you both domain style and fresh, verifiable knowledge without memorizing rapidly changing facts.",
      "topics": [
        "Decision matrix: when prompting/RAG wins vs SFT fine-tuning or distillation",
        "Parameter-efficient fine-tuning: LoRA, QLoRA, and post-training alignment (DPO, GRPO)",
        "Training dataset curation: synthetic teacher generation, filtering, deduplication, formatting",
        "Detecting catastrophic forgetting, overfitting, and validating tuned checkpoints against base baselines",
        "Combining fine-tuned models with RAG for domain style plus fresh, verifiable knowledge"
      ],
      "dependsOn": [
        "genai-evals-golden-datasets",
        "local-inference-ollama-vllm"
      ],
      "languages": [
        "python"
      ],
      "resources": [
        {
          "title": "Hugging Face LLM Course — Fine-Tuning & PEFT / LoRA",
          "kind": "course",
          "author": "Hugging Face",
          "url": "https://huggingface.co/learn/llm-course/chapter1/1",
          "free": true,
          "note": "1st (Interactive Colab course): train a real LoRA adapter and evaluate whether fine-tuning beats RAG."
        },
        {
          "title": "Stanford CS336 — Alignment, SFT & Post-Training",
          "kind": "course",
          "author": "Stanford University",
          "url": "https://cs336.stanford.edu/",
          "free": true,
          "note": "2nd (University lectures): understand synthetic teacher data, SFT, DPO, and evaluation hygiene."
        },
        {
          "title": "Andrej Karpathy — Neural Networks: Zero to Hero (GPT From Scratch)",
          "kind": "video",
          "author": "Andrej Karpathy",
          "url": "https://github.com/karpathy/nn-zero-to-hero",
          "free": true,
          "note": "3rd (Video walkthrough): code a working Transformer training loop from scratch in PyTorch."
        }
      ]
    },
    {
      "id": "production-genai-system-architecture",
      "title": "Production GenAI system architecture",
      "level": "expert",
      "summary": "Shipping AI sustainably at company scale requires balancing gross margins, multi-provider outage resilience, privacy obligations, and honest UX around probabilistic failure. Designing graceful degradation when an LLM provider slows down, enforcing zero-data-retention agreements, tracking cost per resolved task, and defining explicit quality SLOs separate durable AI products from fragile demos. This capstone integrates routing, caching, observability, guardrails, and self-hosted inference into a single reference architecture you can operate and defend in production.",
      "topics": [
        "Unit economics: cost per resolved task, gross-margin modeling, and build-vs-buy (API vs self-hosted)",
        "Multi-provider gateway routing, circuit breakers, quota management, graceful non-AI degradation",
        "Privacy and governance: Zero Data Retention (ZDR), tenant isolation, auditability, AI risk compliance",
        "Trust-centered AI UX: progressive streaming, inline verification, abstention states, undo paths",
        "Integrating routing, caching, observability, guardrails, and self-hosted inference into one system"
      ],
      "dependsOn": [
        "model-routing-prompt-caching",
        "docker-cloud-genai-deployment",
        "security-guardrails-injection"
      ],
      "languages": [
        "python",
        "typescript"
      ],
      "resources": [
        {
          "title": "OSSU — Open Source Society University Computer Science",
          "kind": "course",
          "author": "OSSU Community",
          "url": "https://github.com/ossu/computer-science",
          "free": true,
          "note": "1st (Long-term CS master curriculum): free Harvard/MIT/Stanford/Princeton roadmap to keep deepening CS fundamentals."
        },
        {
          "title": "LangChain Academy — Deep Agents & Production Systems",
          "kind": "course",
          "author": "LangChain",
          "url": "https://academy.langchain.com/",
          "free": true,
          "note": "2nd (Official production course): combine RAG, LangGraph, MCP, tracing, fallbacks, and eval flywheels."
        },
        {
          "title": "Stanford CS336 — End-to-End Language Modeling Systems",
          "kind": "course",
          "author": "Stanford University",
          "url": "https://cs336.stanford.edu/",
          "free": true,
          "note": "3rd (Graduate capstone lens): connect application architecture with real token economics and latency budgets."
        }
      ]
    }
  ],
  "projects": [
    {
      "id": "genai-local-cli-assistant",
      "title": "Local CLI assistant with raw APIs & Ollama",
      "level": "foundation",
      "pitch": "Build a command-line assistant that calls Ollama-hosted models directly over HTTP, streams responses token by token, and persists chat history to a local SQLite file. You will practice raw provider calls, SSE streaming, retries, and token accounting without any framework abstraction getting in the way.",
      "skills": [
        "Python",
        "HTTP APIs",
        "SSE streaming",
        "Ollama",
        "SQLite"
      ],
      "milestones": [
        "Wrap the Ollama REST API in a Python client with timeouts, retries, and token usage logging.",
        "Stream model responses to the terminal using Server-Sent Events with AbortController-style cancellation.",
        "Persist conversation history to SQLite and reload it across sessions with message roles intact."
      ]
    },
    {
      "id": "dsa-visualizer-cli",
      "title": "DSA visualizer CLI for Hash Table, BFS, DFS, Binary Search",
      "level": "foundation",
      "pitch": "Build a terminal-based visualizer that steps through Hash Table insert/lookup, Binary Search on sorted arrays, Breadth-First Search, and Depth-First Search on small graphs, printing the data structure state after every operation. This reinforces the algorithm terms you will reference throughout the GenAI roadmap.",
      "skills": [
        "Python",
        "Hash Table",
        "Binary Search",
        "BFS",
        "DFS",
        "Big O analysis"
      ],
      "milestones": [
        "Implement Hash Table (dict-based) and Binary Search with step-by-step state printing.",
        "Implement BFS and DFS graph traversals with visited-set tracking and queue/stack visualization.",
        "Add a CLI menu that runs each algorithm on a sample input and reports time/space complexity."
      ]
    },
    {
      "id": "hybrid-rag-docs-assistant",
      "title": "Hybrid RAG technical docs assistant",
      "level": "core",
      "pitch": "Build a Retrieval-Augmented Generation assistant over real technical documentation using LangChain loaders, structure-aware chunking, pgvector hybrid search (BM25 + dense embeddings fused with RRF), and cross-encoder reranking. Require clickable chunk-level citations and explicit abstention whenever the corpus lacks an answer.",
      "skills": [
        "LangChain loaders",
        "Chunking",
        "Hybrid search (RRF)",
        "Reranking",
        "Grounded citations",
        "pgvector"
      ],
      "milestones": [
        "Parse Markdown/PDF docs preserving headings, code blocks, and page/URL provenance metadata.",
        "Index chunks with both full-text BM25 and dense vectors, implementing Reciprocal Rank Fusion.",
        "Add a cross-encoder reranker and measure Recall@5 and MRR before and after hybrid fusion plus reranking.",
        "Enforce verifiable inline citations and test unanswerable questions to verify abstention accuracy."
      ]
    },
    {
      "id": "fastapi-streaming-chat-api",
      "title": "FastAPI streaming GenAI chat API",
      "level": "core",
      "pitch": "Build a FastAPI backend that streams LLM completions to the frontend via Server-Sent Events, validates request bodies with Pydantic, and enforces timeouts, rate limits, and authentication. Run it behind a resilient gateway so slow or failing model providers never block the UI.",
      "skills": [
        "FastAPI",
        "SSE streaming",
        "Pydantic",
        "Rate limiting",
        "Async Python",
        "API auth"
      ],
      "milestones": [
        "Implement async FastAPI route handlers with Pydantic request/response models and OpenAPI docs.",
        "Stream tokens from a model provider to the browser via Server-Sent Events without blocking the event loop.",
        "Add timeouts, token-bucket rate limiting, 429 exponential backoff, and graceful fallback on provider failure.",
        "Deploy with Uvicorn/gunicorn and verify health checks and authentication under load."
      ]
    },
    {
      "id": "langgraph-support-workflow",
      "title": "LangGraph support ticket workflow agent",
      "level": "core",
      "pitch": "Build a multi-step customer support workflow with LangGraph StateGraph: read-only investigation tools plus approval-gated write tools for refunds and ticket updates. Persist state with a checkpointer so an agent can pause for human approval and resume without re-running completed steps.",
      "skills": [
        "LangGraph StateGraph",
        "Checkpointers",
        "Interrupts",
        "Tool calling",
        "Human-in-the-loop"
      ],
      "milestones": [
        "Design orthogonal read tools and dry-run write-preview tools with clear, self-correcting error feedback.",
        "Implement a StateGraph with conditional edges for investigation, drafting, and approval states.",
        "Add a checkpointer so execution resumes after human sign-off without re-running completed reads.",
        "Enforce step, token, and idempotency-key guards and verify recovery after simulated tool failures."
      ]
    },
    {
      "id": "langgraph-hitl-approval-agent",
      "title": "HITL approval-gated agent for sensitive actions",
      "level": "advanced",
      "pitch": "Build an agent that performs email drafting and calendar changes only after a human approves each proposed mutation through a LangGraph interrupt. Use checkpointer persistence so approvals arriving hours later resume the graph with full state, and maintain an audit trail of every reviewed action.",
      "skills": [
        "LangGraph interrupts",
        "Checkpointers",
        "HITL",
        "Draft-then-execute",
        "Audit trails"
      ],
      "milestones": [
        "Implement LangGraph interrupts that pause before state-mutating side effects like sending emails.",
        "Design draft-then-execute patterns that preview proposed mutations for human review and edit.",
        "Persist workflow state with a checkpointer and resume approved flows after long delays.",
        "Build an audit trail of approved, rejected, and edited actions for compliance review."
      ]
    },
    {
      "id": "mcp-tool-server-catalog",
      "title": "MCP tool server catalog for GenAI agents",
      "level": "advanced",
      "pitch": "Build and publish Model Context Protocol servers exposing filesystem, PostgreSQL, and GitHub capabilities, then connect a LangGraph agent to them so it can read files, query databases, and create issues through a standardized interface. Add scoped OAuth and transport security so agents never exceed the caller's permissions.",
      "skills": [
        "Model Context Protocol (MCP)",
        "MCP servers",
        "OAuth authorization",
        "LangGraph integration",
        "Transport security"
      ],
      "milestones": [
        "Implement MCP servers exposing filesystem, database, and GitHub tools over stdio and HTTP transports.",
        "Connect a LangChain/LangGraph agent to MCP servers and verify tool discovery and invocation.",
        "Add scoped OAuth per user so agents operate within caller permissions and never over-reach.",
        "Implement dry-run previews and egress allowlists for destructive or network actions."
      ]
    },
    {
      "id": "langsmith-eval-regression-suite",
      "title": "LangSmith eval suite with golden datasets & CI gates",
      "level": "advanced",
      "pitch": "Create a versioned golden evaluation dataset of 100 real-world queries and adversarial cases, scored with Retrieval@k, MRR, and LLM-as-a-judge rubrics. Wire it into CI with Promptfoo so every prompt or retrieval change produces a regression report before it can merge.",
      "skills": [
        "Golden datasets",
        "Recall@k",
        "MRR",
        "LLM-as-a-judge",
        "CI regression gates",
        "Promptfoo"
      ],
      "milestones": [
        "Curate 100 labeled examples spanning normal queries, edge cases, and adversarial abstention tests.",
        "Score retrieval (Recall@k, MRR, NDCG) separately from generation correctness using deterministic graders.",
        "Calibrate a binary-rubric LLM judge against hand-labeled ground truth and iterate until alignment is high.",
        "Run the suite in CI on every change and fail builds when accuracy or cost/latency regresses past budget."
      ]
    },
    {
      "id": "model-router-cache-gateway",
      "title": "LLM model router & prompt-cache gateway",
      "level": "expert",
      "pitch": "Engineer an inference gateway that cascades easy traffic to small models and escalates hard queries to frontier models, combined with static-prefix prompt caching and exact/semantic response caching. Prove with your eval harness a greater than 50 percent cost reduction with under one percent quality drop.",
      "skills": [
        "Model routing",
        "Prompt caching",
        "KV cache",
        "TTFT/ITL profiling",
        "Cost optimization"
      ],
      "milestones": [
        "Restructure prompt prefixes to maximize KV cache hits and measure time-to-first-token reductions.",
        "Configure a complexity router that cascades easy queries to small models and hard ones to frontier models.",
        "Add exact and semantic response caching with safe invalidation and confidence thresholds.",
        "Export OpenTelemetry traces tracking cost per resolved task, cache hit ratio, and quality parity."
      ]
    },
    {
      "id": "production-genai-reference-architecture",
      "title": "Production GenAI reference architecture",
      "level": "expert",
      "pitch": "Deliver an end-to-end production reference system combining hybrid RAG, scoped MCP tools, PII-redacted OpenTelemetry tracing, user feedback capture, cost caps, and graceful fallback when upstream models fail. Demonstrate a full data-flywheel cycle where logged production failures become new CI regression tests that fix a real accuracy gap.",
      "skills": [
        "AI system architecture",
        "MCP & sandboxing",
        "OpenTelemetry GenAI tracing",
        "Data flywheels",
        "Multi-provider routing",
        "Guardrails"
      ],
      "milestones": [
        "Integrate hybrid RAG, reranking, verified citations, abstention, and scoped read/write tools behind a resilient gateway.",
        "Instrument every retrieval, prompt, tool, and latency/cost metric with PII-redacted OpenTelemetry traces.",
        "Simulate a primary provider outage and verify graceful fallback plus strict per-tenant token budget caps.",
        "Export low-rated production traces into new golden CI evals, ship an iterated fix, and verify measurable lift."
      ]
    }
  ],
  "certifications": [
    "aws-ai"
  ],
  "books": [
    "python-crash",
    "fluent-python",
    "nlp-transformers",
    "ml-design",
    "api-design",
    "hands-on-ml"
  ]
}
