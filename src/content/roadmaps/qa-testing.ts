import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: 'qa-testing',
  title: 'Quality engineering & testing',
  summary:
    'Design risk-driven test strategies, deterministic automated suites, contract and performance checks, and trustworthy CI quality gates that catch real defects before release.',
  visual: 'ci-pipeline',
  outcome: 'Quality engineer, SDET (Software Development Engineer in Test), or QA architect',
  nodes: [
    {
      "id": "qa-automation-language",
      "title": "Test automation language (TypeScript or Python)",
      "level": "foundation",
      "summary": "Modern QA and SDET roles write reliable automated test suites—not just manual checklists. Master TypeScript (Playwright, Vitest, Cypress) or Python (pytest, API testing) so your test harnesses are clean, fast, and flake-free.",
      "topics": [
        "TypeScript or Python fundamentals: functions, async/await, assertions, and fixtures",
        "HTTP requests, JSON schema validation, and mocking external dependencies",
        "Clean Page Object / helper abstractions without brittle sleep() timers",
        "Running test suites in CI with artifacts, traces, and exit codes"
      ],
      "dependsOn": [],
      "languages": [
        "typescript",
        "python",
        "java"
      ],
      "resources": [
        {
          "title": "TypeScript Handbook",
          "kind": "docs",
          "url": "https://www.typescriptlang.org/docs/handbook/intro.html",
          "free": true
        },
        {
          "title": "pytest Official Documentation",
          "kind": "docs",
          "url": "https://docs.pytest.org/",
          "free": true
        }
      ]
    },
    {
      id: 'risk-based-test-strategy',
      title: 'Risk analysis, test levels & feedback loops',
      level: 'foundation',
      summary:
        'Exhaustive testing is mathematically impossible for nontrivial software, so effective quality engineering starts by ranking user journeys and failure modes by business impact and technical uncertainty. Balancing fast unit tests, real-dependency integration tests, and focused end-to-end journeys (testing pyramid / trophy) gives developers rapid signal without bloated suites. Relying on a slow, brittle UI suite to verify business edge cases—the classic "ice-cream cone" anti-pattern—drags every release to a crawl.',
      topics: [
        'Product risk matrices: likelihood × customer/financial/security impact prioritization',
        'Testing pyramid vs testing trophy: choosing the cheapest layer that catches a given bug class',
        'Shift-left quality: reviewing PRDs, RFCs, and acceptance criteria before code is written',
        'Distinguishing verification ("built the spec right") from validation ("built the right thing")',
      ],
      dependsOn: [],
      languages: ['typescript', 'python'],
      resources: [
        {
          title: 'Martin Fowler: The Practical Test Pyramid',
          kind: 'article',
          author: 'Ham Vocke',
          url: 'https://martinfowler.com/articles/practical-test-pyramid.html',
          free: true,
          note: 'Clear blueprint for layering unit, integration, contract, and UI tests effectively.',
        },
      ],
    },
    {
      id: 'test-oracles-specifications',
      title: 'Test oracles, specifications & bug triage',
      level: 'foundation',
      summary:
        'A test without a clear oracle—the rule that distinguishes correct behavior from a defect—only proves that the code ran without crashing. Turning ambiguous product stories into concrete Given-When-Then examples, invariants, and crisp bug reports containing minimal reproducers, environment metadata, expected vs actual evidence, and logs accelerates fixes dramatically. Filing vague "checkout broken" tickets without steps, network HAR traces, or commit SHAs stalls engineering triage.',
      topics: [
        'Test oracles: specification oracles, reference/differential models, invariants, and heuristic oracles',
        'Example mapping and Specification by Example (Given-When-Then) to surface hidden edge cases early',
        'Writing high-signal bug reports: minimal reproducer, exact commit/env, logs/HAR/trace, expected vs actual',
        'Severity vs priority triage, root-cause categorization, and regression test pairing on every bug fix',
      ],
      dependsOn: [],
      languages: ['typescript', 'python'],
      resources: [
        {
          title: 'ISTQB Certified Tester Foundation Level (CTFL) Syllabus',
          kind: 'docs',
          url: 'https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/',
          free: true,
          note: 'Free downloadable syllabus establishing shared testing terminology and design techniques.',
        },
      ],
    },
    {
      id: 'black-box-test-design',
      title: 'Equivalence partitioning, BVA & state tables',
      level: 'foundation',
      summary:
        'Systematic black-box test design exposes dense clusters of real bugs with a tiny fraction of brute-force inputs. Applying Equivalence Partitioning, Boundary Value Analysis (exact threshold, threshold − 1, threshold + 1), Decision Tables for interacting business rules, State Transition matrices, and Pairwise combinatorial testing catches off-by-one and interaction bugs reliably. Testing five arbitrary middle-of-the-range inputs while ignoring zero, empty strings, Unicode, leap days, and exact tier cutoffs misses the bugs users actually hit.',
      topics: [
        'Equivalence Partitioning (valid and invalid classes) and 2-value / 3-value Boundary Value Analysis',
        'Decision tables for multi-condition pricing, discount, eligibility, and permission rules',
        'State transition diagrams and testing illegal / out-of-order transitions (e.g., refund after cancel)',
        'Pairwise / all-pairs combinatorial testing for OS × browser × locale × feature-flag matrices',
        'Parameterizing table-driven tests (`pytest.mark.parametrize`, `test.each`) cleanly around one oracle',
      ],
      dependsOn: ['risk-based-test-strategy', 'test-oracles-specifications'],
      languages: ['python', 'typescript'],
      resources: [
        {
          title: 'pytest Documentation: Parametrizing Fixtures and Test Functions',
          kind: 'docs',
          url: 'https://docs.pytest.org/en/stable/how-to/parametrize.html',
          free: true,
        },
      ],
    },
    {
      id: 'exploratory-testing-charters',
      title: 'Session-based exploratory testing & heuristics',
      level: 'foundation',
      summary:
        'Automated checks only verify what you already thought to assert; skilled exploratory testing uses human curiosity, domain models, and structured charters to discover unanticipated UX, concurrency, and failure-mode defects. Running time-boxed 45-minute charters with tours (interruptions, offline/slow networks, weird locales, concurrent tabs) and recording structured debrief notes turns "manual clicking" into high-leverage engineering discovery. Treating exploratory testing as unguided ad-hoc clicking without charters or notes fails to cover risky areas systematically.',
      topics: [
        'Session-Based Test Management (SBTM): charter, timebox, test notes, bugs, and follow-up questions',
        'Testing heuristics: SFDPOT (San Francisco Depot), Goldilocks (0/1/many), CRUD, and boundary tours',
        'Probing real-world chaos: double-clicking submit, browser Back button mid-checkout, offline mid-upload',
        'Using browser DevTools (Network throttling, Console, Storage, Application) during exploratory sessions',
      ],
      dependsOn: ['test-oracles-specifications'],
      languages: ['typescript', 'python'],
      resources: [
        {
          title: 'Ministry of Testing & Exploratory Testing Guides',
          kind: 'docs',
          url: 'https://www.ministryoftesting.com/',
          free: true,
        },
      ],
    },
    {
      id: 'unit-testing-isolation',
      title: 'Deterministic unit testing & test doubles',
      level: 'foundation',
      summary:
        'Good unit tests assert observable behavior at stable module boundaries so refactoring internal helpers never triggers a wall of false red tests. Choosing the right test double—fakes with real working logic, stubs for fixed answers, spies/mocks strictly at unmanaged external boundaries—keeps tests fast, readable, and resilient. Over-mocking internal collaborator methods locks tests tightly to implementation details, forcing developers to rewrite tests on every safe refactor.',
      topics: [
        'Arrange-Act-Assert structure, descriptive behavioral naming, and testing public contracts over private methods',
        'Test double taxonomy: Dummy, Stub, Spy, Mock, and in-memory Fake—and when each is appropriate',
        'Evaluating tests across four pillars: regression protection, refactoring resistance, fast feedback, maintainability',
        'Modern test runners: Vitest/Jest (TypeScript), pytest (Python), JUnit 5 (Java), and `go test`',
      ],
      dependsOn: ['qa-automation-language', 'black-box-test-design'],
      languages: ['typescript', 'python', 'java', 'go'],
      resources: [
        {
          title: 'Martin Fowler: Mocks Aren’t Stubs',
          kind: 'article',
          author: 'Martin Fowler',
          url: 'https://martinfowler.com/articles/mocksArentStubs.html',
          free: true,
          note: 'Classic distinction between state-based (classical) and interaction-based (mockist) testing.',
        },
      ],
    },
    {
      id: 'test-data-fixtures-clocks',
      title: 'Test data builders, clocks & state isolation',
      level: 'core',
      summary:
        'Most test flakiness and maintenance pain come from tangled shared fixtures, hardcoded system wall clocks, and mystery JSON blobs copied across 40 files. Building fluent test-data factories (Object Mothers / Builders), injecting controllable fake clocks and deterministic PRNG seeds, and giving every parallel test its own isolated state eliminates order-dependent failures. Tests calling `Date.now()` or sharing a mutable global database row inevitably break at midnight, on daylight-saving transitions, or whenever parallel workers reorder execution.',
      topics: [
        'Test data builders and factories highlighting only the fields relevant to each test assertion',
        'Controlling non-determinism: injected clocks, fake timers, seeded PRNGs, and fixed timezones/locales',
        'Strict per-test state isolation for parallel execution (unique IDs, transactional rollback, temp dirs)',
        'Synthetic and anonymized realistic test datasets (GDPR/PII hygiene—never dump raw prod data into dev)',
      ],
      dependsOn: ['unit-testing-isolation'],
      languages: ['typescript', 'python'],
      resources: [
        {
          title: 'pytest Documentation: Fixtures & Dependency Injection',
          kind: 'docs',
          url: 'https://docs.pytest.org/en/stable/explanation/fixtures.html',
          free: true,
        },
      ],
    },
    {
      id: 'api-http-verification',
      title: 'HTTP/GraphQL API testing & schema checks',
      level: 'core',
      summary:
        'API-layer tests run orders of magnitude faster and more reliably than browser click-through tests while validating authentication, authorization, status codes, pagination, idempotency, and error schemas directly. Automating OpenAPI/JSON-Schema response validation, negative boundary payloads, and GraphQL query/mutation checks protects every web and mobile client simultaneously. Checking only `status === 200` without verifying payload schema, error envelopes, or persisted side effects misses silent data corruption.',
      topics: [
        'Validating HTTP semantics: status codes, headers, idempotency keys, pagination cursors, and Problem Details',
        'Automated response schema validation against OpenAPI 3.1, JSON Schema, or GraphQL SDL',
        'Testing authz boundaries (401 vs 403, IDOR/cross-tenant probes) and rate-limit headers (429/Retry-After)',
        'Tooling: Playwright APIRequestContext, Supertest, pytest + httpx, and Schemathesis OpenAPI fuzzing',
      ],
      dependsOn: ['test-data-fixtures-clocks'],
      languages: ['typescript', 'python'],
      resources: [
        {
          title: 'Playwright Documentation: API Testing',
          kind: 'docs',
          url: 'https://playwright.dev/docs/api-testing',
          free: true,
        },
      ],
    },
    {
      id: 'integration-testcontainers',
      title: 'Real-dependency integration & DB testing',
      level: 'core',
      summary:
        'In-memory SQLite substitutes or mocked repository interfaces hide real PostgreSQL query-plan errors, migration locks, Redis serialization quirks, and Kafka consumer rebalance bugs until production. Spinning up real ephemeral dependencies in CI with Testcontainers (or Docker Compose) alongside per-test schema/database isolation verifies true end-to-end persistence and queue semantics at high speed. Running integration tests against a shared staging database causes tests to collide with teammates and fail whenever staging drifts.',
      topics: [
        'Ephemeral real dependencies with Testcontainers (PostgreSQL, Redis, Kafka, LocalStack, WireMock)',
        'Fast per-test isolation: template database cloning, per-test schemas, or transaction rollbacks',
        'Testing database migrations (up, down, seed compatibility) and real concurrency/lock contention',
        'Stubbing third-party external APIs deterministically at the HTTP boundary (WireMock / MSW)',
      ],
      dependsOn: ['test-data-fixtures-clocks'],
      languages: ['typescript', 'python', 'go'],
      resources: [
        {
          title: 'Testcontainers Official Guides',
          kind: 'docs',
          url: 'https://testcontainers.com/guides/',
          free: true,
          note: 'Practical setup patterns for ephemeral containers in Node, Python, Java, and Go.',
        },
      ],
    },
    {
      id: 'browser-e2e-automation',
      title: 'Browser E2E automation & auto-waiting',
      level: 'core',
      summary:
        'A lean suite of cross-browser end-to-end tests exercises critical user journeys—sign-up, search, checkout, payment recovery—through a real browser engine (Chromium, WebKit, Firefox). Using Playwright’s user-facing semantic locators (`getByRole`, `getByLabel`), web-first auto-retrying assertions, isolated browser contexts, and API-seeded state keeps E2E tests fast and rock-solid. Coupling tests to brittle CSS classes/XPaths or sprinkling `sleep(3000)` calls guarantees chronic CI flakiness.',
      topics: [
        'User-facing resilient locators (`getByRole`, `getByLabel`, `getByTestId` fallback) over brittle CSS/XPath',
        'Web-first auto-waiting assertions vs anti-pattern fixed sleeps (`waitForTimeout`)',
        'Fast test setup: authenticating via API/storageState and seeding state outside the UI',
        'Playwright Trace Viewer (DOM snapshots, network logs, console, video) and clean Page Object / App Action design',
      ],
      dependsOn: ['api-http-verification'],
      languages: ['typescript', 'python'],
      resources: [
        {
          title: 'Playwright Official Documentation: Best Practices',
          kind: 'docs',
          url: 'https://playwright.dev/docs/best-practices',
          free: true,
          note: 'Industry-leading guide to locator resilience, isolation, web-first assertions, and trace debugging.',
        },
      ],
    },
    {
      id: 'accessibility-testing-wcag',
      title: 'Automated & manual WCAG accessibility QA',
      level: 'core',
      summary:
        'Automated scanners like axe-core catch only ~30–50% of WCAG 2.2 defects (missing alt text, invalid ARIA attributes, low color contrast); the rest require keyboard-only traversal and screen-reader checks. Embedding `@axe-core/playwright` gates in CI while verifying Tab focus rings, modal focus traps, ARIA live announcements, and 200% zoom reflow ensures every user can complete core journeys. Relying exclusively on an automated Lighthouse 100 score misses keyboard traps and nonsensical screen-reader focus order.',
      topics: [
        'WCAG 2.2 Level A & AA criteria: Perceivable, Operable, Understandable, Robust (POUR)',
        'Automated CI audits with `@axe-core/playwright` and ESLint JSX accessibility rules',
        'Manual keyboard verification: Tab order, visible focus rings, Escape dismissal, and modal focus trapping',
        'Screen-reader smoke testing (NVDA, VoiceOver, Orca), 200% zoom reflow, and `prefers-reduced-motion`',
      ],
      dependsOn: ['browser-e2e-automation'],
      languages: ['typescript'],
      resources: [
        {
          title: 'W3C WAI: WCAG 2.2 Quick Reference & ARIA Authoring Practices Guide',
          kind: 'docs',
          url: 'https://www.w3.org/WAI/ARIA/apg/',
          free: true,
          note: 'Authoritative keyboard interaction patterns and ARIA semantics for web widgets.',
        },
      ],
    },
    {
      id: 'ci-pipelines-sharding',
      title: 'CI test orchestration, sharding & artifacts',
      level: 'core',
      summary:
        'A test suite that takes 45 minutes to run on pull requests stops developers from waiting for feedback and encourages risky batch merges. Tiering suites into fast PR gates (< 5 min: lint, unit, contract, smoke E2E) and scheduled/post-merge full regressions, sharding Playwright/pytest workers horizontally across runners, and publishing rich failure artifacts (traces, JUnit XML, screenshots) keeps delivery both fast and safe. Re-running an entire 30-minute E2E suite on a typo fix in documentation wastes CI minutes and slows team velocity.',
      topics: [
        'CI tiering: pre-commit / PR fast gate vs merge-queue full integration vs nightly soak/cross-browser runs',
        'Parallel test sharding (`playwright test --shard=1/4`, `pytest-xdist`), caching, and affected-test selection',
        'Failure diagnostics in CI: uploading Playwright traces, screenshots, JUnit XML, and container logs on fail',
        'Ephemeral preview environments per pull request for realistic automated and exploratory checks',
      ],
      dependsOn: ['integration-testcontainers', 'browser-e2e-automation'],
      languages: ['bash', 'typescript', 'python'],
      resources: [
        {
          title: 'Playwright Documentation: Sharding & Continuous Integration',
          kind: 'docs',
          url: 'https://playwright.dev/docs/test-sharding',
          free: true,
        },
      ],
    },
    {
      id: 'contract-testing-pact',
      title: 'Consumer-driven contracts & schema evolution',
      level: 'advanced',
      summary:
        'In microservice and web/mobile ecosystems, spinning up 15 services together in a shared staging environment to test API compatibility is slow, brittle, and breaks constantly. Consumer-Driven Contract testing (Pact) and bi-directional OpenAPI/Protobuf schema compatibility checks (Buf breaking-change detection) prove independently in CI that a provider change will not break any active consumer. Deploying a field rename or enum removal without contract verification breaks mobile apps stuck on older releases in production.',
      topics: [
        'Consumer-Driven Contract (CDC) testing with Pact: consumer pacts, Pact Broker, and provider verification',
        'Schema compatibility checks: OpenAPI diffing (`oasdiff`), Protobuf (`buf breaking`), and Avro/JSON Schema registries',
        'Testing asynchronous event contracts (Kafka/SQS schemas) alongside synchronous HTTP APIs',
        'Can-I-Deploy matrix checks gating service releases safely without shared staging lockups',
      ],
      dependsOn: ['api-http-verification'],
      languages: ['typescript', 'python', 'go'],
      resources: [
        {
          title: 'Pact Official Documentation: Introduction & Workflow',
          kind: 'docs',
          url: 'https://docs.pact.io/',
          free: true,
          note: 'Standard reference for consumer-driven contract testing across polyglot services.',
        },
      ],
    },
    {
      id: 'property-based-fuzz-testing',
      title: 'Property-based testing & fuzzing',
      level: 'advanced',
      summary:
        'Example-based tests only check cases you remember to type; property-based testing (Hypothesis in Python, `fast-check` in TypeScript, `proptest` in Rust) generates thousands of adversarial inputs—empty strings, surrogate Unicode pairs, negative zeroes, deep trees—searching for violations of universal invariants and automatically shrinking any counterexample to its smallest form. Pairing property testing with coverage-guided fuzzers uncovers parser crashes, round-trip serialization bugs, and state-machine races human testers never imagine. Writing a weak property that just re-implements the production formula verbatim catches zero logic bugs.',
      topics: [
        'High-value properties: round-trip (`decode(encode(x)) == x`), idempotency, commutativity, and oracle equivalence',
        'Stateful model-based testing (comparing real system state transitions against a simple reference model)',
        'Automatic counterexample shrinking and saving discovered seeds as permanent regression examples',
        'Coverage-guided fuzzing (Atheris, Jazzer, `go test -fuzz`, libFuzzer) for parsers and binary decoders',
      ],
      dependsOn: ['unit-testing-isolation'],
      languages: ['python', 'typescript', 'go', 'rust'],
      resources: [
        {
          title: 'Hypothesis Official Documentation (Python Property-Based Testing)',
          kind: 'docs',
          url: 'https://hypothesis.readthedocs.io/en/latest/',
          free: true,
        },
        {
          title: 'fast-check Official Documentation (TypeScript/JavaScript)',
          kind: 'docs',
          url: 'https://fast-check.dev/',
          free: true,
        },
      ],
    },
    {
      id: 'mutation-coverage-effectiveness',
      title: 'Mutation testing & meaningful coverage review',
      level: 'advanced',
      summary:
        'A codebase can boast 95% line coverage while containing weak assertions that never fail when a `<` flips to `<=` or a security check is deleted. Mutation testing (StrykerJS, mutmut, PIT) automatically injects small code faults ("mutants") into your application and measures how many mutants your test suite kills, exposing assertion gaps directly. Chasing an arbitrary 100% line-coverage target leads engineers to write assertion-free "coverage padding" tests instead of testing critical branches and business invariants.',
      topics: [
        'Line vs branch vs MC/DC coverage and why high line coverage still misses bugs',
        'Mutation testing workflow (StrykerJS, PIT, mutmut): mutant generation, killed vs survived vs equivalent mutants',
        'Targeting mutation analysis on high-risk business logic (billing, authz, pricing, state machines) to keep CI fast',
        'Coverage diff checks on new/changed code rather than blindly gaming legacy global percentages',
      ],
      dependsOn: ['property-based-fuzz-testing'],
      languages: ['typescript', 'python', 'java'],
      resources: [
        {
          title: 'Stryker Mutator Documentation',
          kind: 'docs',
          url: 'https://stryker-mutator.io/docs/',
          free: true,
          note: 'Leading mutation-testing framework for TypeScript, JavaScript, C#, and Scala.',
        },
      ],
    },
    {
      id: 'visual-regression-testing',
      title: 'Visual regression & component snapshot QA',
      level: 'advanced',
      optional: true,
      summary:
        'Functional assertions confirm that a "Pay Now" button exists in the DOM, but they cannot tell you that a CSS z-index change hid it behind a sticky banner or broke mobile wrapping. Running deterministic component and page visual regression diffs (Playwright `toHaveScreenshot`, Storybook + Chromatic/Lost Pixel) inside pinned Docker containers with frozen animations, web fonts, and dynamic dates catches layout regressions automatically. Comparing screenshots across unpinned macOS and Linux font renderers produces constant false-positive pixel diffs that teams quickly ignore.',
      topics: [
        'Deterministic rendering: pinned Linux container browsers, frozen clocks, disabled CSS animations, masked avatars',
        'Component-level visual testing (Storybook states: empty, loading, long text, dark mode, RTL) vs full-page diffs',
        'Tuning perceptual diff thresholds and managing baseline review/approval workflows cleanly in PRs',
        'Avoiding fragile raw HTML text snapshots that break on harmless DOM attribute refactors',
      ],
      dependsOn: ['accessibility-testing-wcag'],
      languages: ['typescript'],
      resources: [
        {
          title: 'Playwright Documentation: Visual Comparisons',
          kind: 'docs',
          url: 'https://playwright.dev/docs/test-snapshots',
          free: true,
        },
      ],
    },
    {
      id: 'performance-load-testing',
      title: 'Load, stress, soak & latency testing (k6)',
      level: 'advanced',
      summary:
        'Systems that look instantaneous for one tester frequently fall over at 500 concurrent users due to lock contention, connection pool exhaustion, memory leaks, or N+1 SQL queries. Authoring realistic arrival-rate load, spike, stress, and multi-hour soak scenarios in k6 or Locust—measuring p95/p99 latency, error budgets, and resource saturation against explicit SLO thresholds—exposes capacity cliffs before launch. Running closed-loop load scripts without realistic think time or open-arrival rates hides coordinated omission and massively underestimates real tail latency.',
      topics: [
        'Workload types: smoke, load (expected peak), stress (breakpoint), spike, and multi-hour soak (leak hunting)',
        'Open-model (constant arrival rate) vs closed-model (VU loop) generators and avoiding coordinated omission',
        'Authoring scripted realistic user journeys with thresholds (`p95 < 250ms`, `http_req_failed < 0.1%`) in k6',
        'Correlating load-test cliffs with backend CPU, heap, DB pool, and Core Web Vitals (LCP, INP, CLS) metrics',
      ],
      dependsOn: ['integration-testcontainers', 'api-http-verification'],
      languages: ['typescript', 'python'],
      resources: [
        {
          title: 'Grafana k6 Documentation: Testing Guides & Thresholds',
          kind: 'docs',
          url: 'https://grafana.com/docs/k6/latest/testing-guides/',
          free: true,
          note: 'Practical documentation covering load, spike, stress, soak tests, and arrival-rate executors.',
        },
      ],
    },
    {
      id: 'security-dast-negative-testing',
      title: 'Security QA: OWASP tests, SAST & DAST',
      level: 'advanced',
      summary:
        'Quality engineering owns negative and adversarial testing just as much as happy-path verification: authorization bypasses (IDOR/BOLA), injection payloads, SSRF, mass assignment, and sensitive-data leaks in logs or error payloads. Combining automated security regression tests for access-control matrices with CI static analysis (Semgrep), dependency SCA scanning, and dynamic scanning (OWASP ZAP) catches regressions every commit. Treating security purely as a once-a-year external pentest lets basic privilege-escalation bugs ship into production weekly.',
      topics: [
        'Automated authorization matrix tests verifying every role × tenant × endpoint against IDOR/BOLA',
        'Negative input testing: SQL/NoSQL injection, XSS encoding, path traversal, oversized payloads, and SSRF probes',
        'Integrating SAST (Semgrep/CodeQL), secret scanning, dependency SCA, and DAST (OWASP ZAP) in CI',
        'Verifying security headers (CSP, HSTS, cookie flags) and ensuring secrets/PII never leak in error traces',
      ],
      dependsOn: ['api-http-verification', 'exploratory-testing-charters'],
      languages: ['python', 'typescript'],
      resources: [
        {
          title: 'OWASP Web Security Testing Guide (WSTG)',
          kind: 'docs',
          url: 'https://owasp.org/www-project-web-security-testing-guide/',
          free: true,
          note: 'Comprehensive open methodology for verifying authentication, authz, input handling, and APIs.',
        },
      ],
    },
    {
      id: 'flakiness-root-cause-engineering',
      title: 'Flaky test quarantine & determinism engineering',
      level: 'expert',
      summary:
        'A test suite with just a 2% per-test flake rate across 100 tests fails 87% of CI runs, training engineers to blindly mash "re-run" until real production bugs slip straight through. Tracking test-level pass/flake telemetry, distinguishing true product race conditions from harness timing bugs, enforcing strict quarantine SLAs, and fixing root causes (async races, leaked globals, network non-determinism) restores trust in CI. Masking flakiness permanently with `retries: 5` hides real concurrency bugs in the application while multiplying CI bill and queue times.',
      topics: [
        'Measuring flake rate, failure clustering, and retry-pass ratios across CI history',
        'Separating application race conditions (DOM hydration, stale caches, DB races) from test-harness bugs',
        'Stress-reproducing flakes locally (`--repeat-each=50`, CPU throttling, randomized test order)',
        'Quarantine policy with ownership tickets and strict time-to-fix SLAs instead of permanent `@skip` graveyards',
      ],
      dependsOn: ['ci-pipelines-sharding'],
      languages: ['typescript', 'python'],
      resources: [
        {
          title: 'Google Testing Blog: Flaky Tests & Hermetic Testing',
          kind: 'article',
          url: 'https://testing.googleblog.com/',
          free: true,
          note: 'Extensive engineering case studies on hermetic suites, flake root causes, and test sizes.',
        },
      ],
    },
    {
      id: 'mobile-cross-platform-qa',
      title: 'Mobile & device-farm testing',
      level: 'expert',
      optional: true,
      summary:
        'Mobile quality encompasses fragmented OS versions, notch/foldable layouts, interruptions (calls, backgrounding, process kill), offline transitions, and real device thermals that desktop browsers never simulate. Combining native UI frameworks (XCUITest, Compose/Espresso) or cross-platform runners (Maestro, Appium) with cloud device farms, network-link conditioners, and upgrade-path testing catches field failures prior to store submission. Automating only on a single flagship emulator misses mid-range memory kills and OEM background throttling.',
      topics: [
        'Choosing mobile automation tools: XCUITest, Jetpack Compose Testing / Espresso, Maestro, and Appium trade-offs',
        'Device-matrix selection using real production analytics (OS versions, screen sizes, RAM tiers)',
        'Testing mobile-specific risks: permission denial, rotation, OS process death, offline queues, and version upgrades',
        'Running sharded suites on cloud device farms (Firebase Test Lab, BrowserStack, AWS Device Farm)',
      ],
      dependsOn: ['browser-e2e-automation'],
      languages: ['kotlin', 'swift', 'typescript'],
      resources: [
        {
          title: 'Maestro Mobile UI Testing Documentation',
          kind: 'docs',
          url: 'https://maestro.mobile.dev/',
          free: true,
        },
      ],
    },
    {
      id: 'chaos-resilience-fault-injection',
      title: 'Fault injection, chaos & testing in production',
      level: 'expert',
      summary:
        'Staging environments never replicate real production traffic patterns, cache skew, or third-party brownouts accurately. Complementing pre-release checks with controlled fault injection (Toxiproxy latency/packet drop, dependency 503 storms, failover drills), synthetic production canaries, shadow traffic, and feature-flagged progressive rollouts validates resilience where it actually counts. Running unguarded chaos experiments without steady-state hypotheses, blast-radius limits, and instant abort switches turns resilience testing into a self-inflicted outage.',
      topics: [
        'Controlled fault injection: Toxiproxy / Envoy fault filters simulating slow DBs, dropped connections, and 503s',
        'Chaos engineering discipline: steady-state hypothesis, minimal blast radius, automated abort criteria',
        'Testing in production safely: synthetic canaries, dark launches, shadow traffic comparison, and canary analysis',
        'Validating graceful degradation, circuit breakers, retry budgets, and rollback procedures',
      ],
      dependsOn: ['performance-load-testing', 'contract-testing-pact'],
      languages: ['typescript', 'python', 'bash'],
      resources: [
        {
          title: 'Principles of Chaos Engineering',
          kind: 'docs',
          url: 'https://principlesofchaos.org/',
          free: true,
          note: 'Concise community foundation for hypothesis-driven resilience experimentation.',
        },
      ],
    },
    {
      id: 'ai-nondeterministic-evals',
      title: 'Evaluating LLM & non-deterministic systems',
      level: 'expert',
      optional: true,
      summary:
        'Traditional exact-string assertions break immediately on generative AI, search ranking, and ML pipelines whose outputs are stochastic and semantic rather than exact. Building curated golden evaluation datasets, deterministic tool-call/schema checks, calibrated LLM-as-a-judge rubrics checked against human labels, adversarial prompt-injection suites, and statistical pass@k CI regressions brings engineering rigor to AI products. Shipping prompt or model swaps after eyeballing five happy-path chat messages causes silent quality and safety regressions.',
      topics: [
        'Layered AI evals: deterministic schema/tool-call/citation checks + statistical semantic rubrics',
        'Curating stratified golden datasets, edge-case slices, and measuring inter-annotator agreement',
        'LLM-as-a-judge calibration, pairwise comparisons, bias mitigation, and pass@k / confidence intervals',
        'Adversarial red-teaming: prompt injection, data exfiltration, hallucination grounding, and latency/cost budgets',
      ],
      dependsOn: ['property-based-fuzz-testing', 'ci-pipelines-sharding'],
      languages: ['python', 'typescript'],
      resources: [
        {
          title: 'Promptfoo: Open-Source LLM Evaluation & Red-Teaming Docs',
          kind: 'docs',
          url: 'https://www.promptfoo.dev/docs/intro/',
          free: true,
        },
      ],
    },
    {
      id: 'quality-gates-release-engineering',
      title: 'Quality gates, release policy & testability',
      level: 'expert',
      summary:
        'At staff level, quality engineering shifts from writing tests after features are built to shaping architecture for testability, defining objective release criteria, and closing the feedback loop from production incidents back into automated prevention. Combining risk-based release readiness gates, DORA metrics (change failure rate, lead time, MTTR), defect escape-rate analysis, and whole-team quality coaching enables high-velocity continuous delivery without heroics. Turning QA into a late-stage manual sign-off bottleneck slows releases while leaving architectural untestability unfixed.',
      topics: [
        'Objective release criteria and automated CI/CD quality gates (functional, contract, a11y, perf, security)',
        'Design for testability: dependency seams, deterministic clocks, feature flags, and observability hooks',
        'Quality telemetry: escaped defect analysis, flake budget, CI cycle time, and DORA change-failure rate',
        'Blameless post-mortems converting every production incident into a concrete preventive test or invariant',
      ],
      dependsOn: [
        'flakiness-root-cause-engineering',
        'mutation-coverage-effectiveness',
        'chaos-resilience-fault-injection',
        'security-dast-negative-testing',
      ],
      languages: ['typescript', 'python', 'bash'],
      resources: [
        {
          title: 'DORA: DevOps Research and Assessment Capabilities (Continuous Testing)',
          kind: 'docs',
          url: 'https://dora.dev/capabilities/test-automation/',
          free: true,
          note: 'Empirical research linking test automation and trunk-based quality practices to delivery reliability.',
        },
      ],
    },
  ],
  projects: [
    {
      id: 'qa-testing-risk-acceptance-deck',
      title: 'Risk matrix, decision table & exploratory charter suite',
      level: 'foundation',
      pitch:
        'Take an open-source or sample e-commerce/booking application, produce a formal risk matrix, decision tables for multi-tier pricing/cancellation rules, and execute three time-boxed exploratory testing charters. Deliver high-signal reproducible bug reports paired with minimal automated boundary tests.',
      skills: ['Risk analysis', 'Boundary value analysis', 'Exploratory charters', 'Bug reporting'],
      milestones: [
        'Build a product risk matrix scoring 12 core flows by failure impact and technical uncertainty.',
        'Derive equivalence partitions, exact boundary values, and a decision table for refund/pricing rules.',
        'Run three 45-minute exploratory charters probing interruptions, slow networks, and weird Unicode/timezone inputs.',
        'Document discovered defects with HAR/console evidence and turn the edge cases into parameterized table-driven tests.',
      ],
      stretch: 'Run a pairwise combinatorial generator to cover browser × locale × payment-method matrices in < 15 cases.',
    },
    {
      id: 'qa-testing-deterministic-billing-unit',
      title: 'Clock-isolated billing engine & mutation audit',
      level: 'foundation',
      pitch:
        'Write a comprehensive unit and property-based test suite for a subscription proration and retry notification module using injected fake clocks, test-data builders, and in-memory fakes (zero brittle internal mocks). Run Stryker or mutmut mutation testing to reach ≥ 90% mutation score on core billing logic.',
      skills: ['Unit testing', 'Fake clocks & builders', 'Property-based testing', 'Mutation testing'],
      milestones: [
        'Design fluent test-data builders and a controllable fake clock handling leap years, DST, and month-end billing.',
        'Test retry backoff, idempotent billing, and proration boundaries with table-driven unit tests.',
        'Add Hypothesis or fast-check properties asserting conservation of cents and monotonic invoice totals.',
        'Run mutation testing, inspect every surviving mutant, and tighten assertions until ≥ 90% mutants are killed.',
      ],
      stretch: 'Add stateful model-based property testing verifying arbitrary sequences of upgrade, downgrade, pause, and cancel events.',
    },
    {
      id: 'qa-testing-testcontainers-api-suite',
      title: 'Testcontainers PostgreSQL & OpenAPI verification suite',
      level: 'core',
      pitch:
        'Build an automated integration and API test suite against real containerized PostgreSQL and Redis instances validating OpenAPI 3.1 response schemas, concurrent transaction races, and an automated multi-tenant authorization matrix checking for IDOR/BOLA flaws.',
      skills: ['API testing', 'Testcontainers', 'OpenAPI validation', 'Security negative tests'],
      milestones: [
        'Spin up ephemeral PostgreSQL and Redis via Testcontainers with fast per-test database isolation.',
        'Validate every endpoint response against its OpenAPI 3.1 schema and RFC 9457 error envelope.',
        'Write an automated role × tenant × endpoint matrix proving zero cross-tenant reads or privilege escalations.',
        'Run parallel concurrency tests asserting zero double-spends or lost updates under simultaneous API calls.',
      ],
      stretch: 'Run Schemathesis OpenAPI fuzzing against the live local server to catch unhandled 500 errors automatically.',
    },
    {
      id: 'qa-testing-playwright-a11y-journey',
      title: 'Cross-browser Playwright E2E & WCAG accessibility suite',
      level: 'core',
      pitch:
        'Automate critical checkout and recovery journeys across Chromium, Firefox, and WebKit using Playwright semantic locators, API-seeded state, web-first auto-waiting, and automated `@axe-core/playwright` WCAG 2.2 audits plus keyboard-only focus verification—with zero `sleep` calls.',
      skills: ['Playwright E2E', 'Semantic locators', 'WCAG accessibility', 'Trace debugging'],
      milestones: [
        'Authenticate and seed test fixtures via API calls instead of slow UI setup flows.',
        'Verify happy-path checkout, declined-payment recovery, and network-interruption retry using `getByRole` locators.',
        'Gate every screen on `@axe-core/playwright` zero critical/serious WCAG violations and keyboard Tab/Escape checks.',
        'Run the suite sharded across 3 workers in GitHub Actions uploading Playwright Trace artifacts on failure.',
      ],
      stretch: 'Add pinned-Docker visual regression snapshots for light/dark themes and mobile viewports.',
    },
    {
      id: 'qa-testing-consumer-contract-pipeline',
      title: 'Consumer-driven Pact & OpenAPI breaking-change gate',
      level: 'advanced',
      pitch:
        'Set up a two-service consumer/provider pipeline using Pact consumer-driven contracts and `oasdiff` schema checks in CI. Prove that introducing a subtle breaking change (renaming a field, tightening an enum, or dropping a nullable value) fails the provider PR immediately before deployment.',
      skills: ['Pact contracts', 'Schema evolution', 'CI quality gates', 'API compatibility'],
      milestones: [
        'Author consumer Pact tests generating verifiable contract JSON files for HTTP and async event payloads.',
        'Implement provider verification with clean provider-state setup hooks running inside CI.',
        'Demonstrate three breaking provider mutations caught immediately by the contract gate with actionable diffs.',
        'Add additive backward-compatible evolution tests confirming old and new consumers pass simultaneously.',
      ],
      stretch: 'Integrate a Pact Broker with `can-i-deploy` matrix checks across dev and production tags.',
    },
    {
      id: 'qa-testing-k6-load-soak-lab',
      title: 'k6 arrival-rate load, spike & memory-soak benchmark',
      level: 'advanced',
      pitch:
        'Design and execute smoke, constant-arrival-rate load, sudden-spike, and 1-hour soak tests in k6 against a containerized full-stack service. Enforce automated p95/p99 latency and error-rate SLO thresholds and diagnose the exact bottleneck (DB index, pool limit, or leak) at the breaking point.',
      skills: ['k6 load testing', 'Arrival-rate modeling', 'Latency percentiles', 'Bottleneck diagnosis'],
      milestones: [
        'Model realistic weighted user traffic (reads, searches, writes) using k6 open arrival-rate executors.',
        'Set explicit SLO thresholds (`p95 < 200ms`, `p99 < 500ms`, `errors < 0.1%`) that fail CI on regression.',
        'Run a ramp-to-failure stress test correlating k6 latency curves with backend CPU, heap, and DB pool metrics.',
        'Fix one discovered bottleneck and publish before-and-after latency and throughput evidence.',
      ],
      stretch: 'Run a 1-hour soak test verifying flat RSS memory and zero connection leaks.',
    },
    {
      id: 'qa-testing-flaky-suite-rehab',
      title: 'Flaky test root-cause triage & determinism overhaul',
      level: 'advanced',
      pitch:
        'Take an intentionally flaky 30-test E2E and integration suite (suffering from shared DB rows, real-clock drift, race conditions on async UI hydration, and arbitrary sleeps), instrument flake telemetry, reproduce every flake deterministically, and bring the suite to 100 consecutive green runs.',
      skills: ['Flake diagnostics', 'Async determinism', 'State isolation', 'CI telemetry'],
      milestones: [
        'Run the suite 30 times recording per-test flake rates, failure clusters, and Playwright trace artifacts.',
        'Classify each root cause: product async race vs shared state vs clock dependency vs bad locator/sleep.',
        'Eliminate all arbitrary sleeps, isolate state per worker, and fix underlying application race conditions.',
        'Prove 100/100 consecutive clean passes in parallel sharded execution and document the remediation playbook.',
      ],
      stretch: 'Build a lightweight CI script that automatically detects newly introduced flakes and tracks quarantine age.',
    },
    {
      id: 'qa-testing-chaos-fault-injection-drill',
      title: 'Toxiproxy fault-injection & graceful degradation suite',
      level: 'expert',
      pitch:
        'Insert Toxiproxy between a web backend and its database, cache, and third-party payment gateway to run automated chaos tests injecting 3-second latency spikes, TCP resets, and 503 storms. Verify that circuit breakers, timeouts, fallback UX, and data integrity hold cleanly.',
      skills: ['Fault injection', 'Chaos engineering', 'Resilience testing', 'Observability'],
      milestones: [
        'Write explicit steady-state hypotheses and automated abort guards before injecting faults.',
        'Inject Redis downtime, 3-second payment API latency, and mid-response TCP resets via Toxiproxy.',
        'Verify the application degrades gracefully (no hung threads, clear user messaging, zero duplicate charges).',
        'Assert that Prometheus alerts and structured error logs fire accurately during every injected outage.',
      ],
      stretch: 'Add a synthetic canary check verifying live health endpoints continuously with rollback hooks.',
    },
    {
      id: 'qa-testing-release-quality-dossier',
      title: 'End-to-end release readiness dossier & CI quality gates',
      level: 'expert',
      pitch:
        'Deliver a production-grade release engineering package for a multi-service app combining tiered GitHub Actions gates (unit, mutation, Testcontainers, Pact, Playwright + axe-core, Semgrep/ZAP, k6 smoke), a living risk matrix, flake-rate dashboard, and objective go/no-go release criteria.',
      skills: ['Quality gates', 'Release criteria', 'CI/CD automation', 'Quality engineering'],
      milestones: [
        'Wire fast PR gates (< 5 min) and thorough merge/nightly pipelines covering functional, a11y, contract, perf, and security.',
        'Generate unified release reports combining test results, coverage diffs, mutation score, and open risk items.',
        'Simulate three bad releases (a11y regression, breaking API field, latency spike) proving each is blocked automatically.',
        'Author a concise Release Readiness Dossier defining go/no-go thresholds, rollback steps, and post-release monitors.',
      ],
      stretch: 'Add a golden LLM/non-deterministic evaluation suite with statistical regression gating if the app includes AI features.',
    },
  ],
  certifications: ['istqb', 'github-actions'],
  books: [
    'testing-lisa',
    'unit-testing',
    'continuous-delivery',
    'working-legacy',
    'web-accessibility',
  ],
}
