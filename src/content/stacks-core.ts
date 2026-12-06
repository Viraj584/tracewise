import type { StackBlueprint } from './stacks.types'

/**
 * Core stack blueprints across Websites (W01–W05), Full-Stack Web Apps (A01–A06),
 * Mobile / Android (M01–M05), and Backend APIs (B01–B06).
 */
export const CORE_STACK_BLUEPRINTS: StackBlueprint[] = [
  // =========================================================================
  // CATEGORY: WEBSITE (W01–W05)
  // =========================================================================
  {
    id: 'static-html-cdn',
    refCode: 'W01',
    name: 'Static HTML, CSS & JS + Global CDN',
    tagline: 'Zero-build web fundamentals served straight from edge POPs.',
    category: 'website',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'beginner',
    offline: 'partial',
    cost: 'free-tier',
    primaryLanguages: ['HTML', 'CSS', 'JavaScript'],
    pipeline: 'Static HTML/CSS/JS -> Immutable Asset Fingerprints -> Global Edge CDN -> Browser Cache',
    summary:
      'Pure semantic HTML, modern CSS (Grid, Container Queries, custom properties), and progressive ES modules hosted directly on a global CDN without a framework runtime or server process. Eliminates build fragility, dependency churn, and cold starts while delivering sub-50ms Time to First Byte worldwide.',
    bestFor: [
      'Marketing landing pages, personal portfolios, and link hubs',
      'Public documentation, status pages, and evergreen microsites',
      'Ultra-low-maintenance brochure sites that must keep working for 10+ years',
      'Learning core browser APIs, accessibility, and HTTP caching mechanics',
    ],
    chooseBecause:
      'Nothing beats the reliability, security surface, and raw speed of pre-built static files cached at 300+ edge locations with zero runtime servers to patch or scale.',
    switchWhen:
      'You need shared layouts across dozens of pages, Markdown authoring pipelines, authenticated user sessions, or dynamic server-rendered database views.',
    avoidIf:
      'Multiple non-technical editors update structured content daily or your UI has complex client-side state transitions that quickly become spaghetti DOM manipulation.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'Semantic HTML5, Modern CSS, Vanilla ES Modules',
        why: 'Zero framework hydration cost; ships only the exact bytes the browser parses natively.',
      },
      {
        role: 'Routing / Edge',
        tech: 'Cloudflare Pages / Netlify Edge / Fastly CDN',
        why: 'Terminates TLS 1.3 and serves compressed Brotli responses from the nearest edge node.',
      },
      {
        role: 'Database / Storage',
        tech: 'Git Repository + Object Storage (R2 / S3) for heavy media',
        why: 'Version-controlled content in Git with immutable media assets cached via long-lived headers.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Cloudflare Pages / GitHub Pages / S3 + CloudFront',
        why: 'Zero idle compute cost, instant atomic deploys, and automatic rollback per commit.',
      },
      {
        role: 'Observability',
        tech: 'Cloudflare Web Analytics + Lighthouse CI',
        why: 'Tracks Core Web Vitals (LCP, INP, CLS) without heavy third-party tracking scripts.',
      },
    ],
    requestTrace: [
      'Browser resolves the domain via Anycast DNS to the closest CDN edge Point of Presence.',
      'Edge checks cache key for `/index.html`, hits RAM/NVMe edge cache, and streams Brotli-compressed HTML with `ETag` and `Cache-Control` headers.',
      'Browser parses HTML, discovers preloaded CSS and `<script type="module">` assets, and fetches fingerprinted files from edge cache over HTTP/3.',
      'Optional Service Worker caches core shell assets in Cache Storage for offline repeat visits.',
    ],
    starterCommands: [
      'mkdir my-static-site && cd my-static-site && touch index.html styles.css main.js',
      'npx serve .',
      'npx wrangler pages deploy . --project-name=my-static-site',
    ],
    folderTree: `my-static-site/
├── index.html
├── styles/
│   ├── tokens.css
│   └── main.css
├── scripts/
│   └── main.js
├── assets/
│   └── hero.avif
├── _headers
└── _redirects`,
    localLabPath: 'stack-atlas/site',
    docs: [
      { label: 'MDN Web Docs', url: 'https://developer.mozilla.org/en-US/docs/Web' },
      { label: 'Cloudflare Pages Docs', url: 'https://developers.cloudflare.com/pages/' },
      { label: 'web.dev Performance Guide', url: 'https://web.dev/learn/performance' },
    ],
    tags: ['html', 'css', 'javascript', 'static', 'cdn', 'zero-build', 'jamstack', 'seo', 'performance', 'beginner'],
    scores: {
      dx: 4,
      performance: 5,
      scalability: 5,
      opsSimplicity: 5,
      ecosystem: 5,
    },
  },
  {
    id: 'astro-mdx-pages',
    refCode: 'W02',
    name: 'Astro + MDX + Tailwind + Cloudflare Pages',
    tagline: 'Content-first islands architecture that ships zero JS by default.',
    category: 'website',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'beginner',
    offline: 'partial',
    cost: 'free-tier',
    primaryLanguages: ['TypeScript', 'Astro', 'MDX', 'CSS'],
    pipeline: 'MDX Content Collections -> Astro Static Build + Islands -> Cloudflare Pages Edge -> Optional Workers Endpoints',
    summary:
      'Astro compiles templates and type-checked MDX content collections into static HTML at build time, hydrating only the specific interactive UI islands (`client:visible`, `client:idle`) you opt into using React, Svelte, or Vue. Paired with Tailwind CSS and Cloudflare Pages, it is the gold standard for content-heavy marketing, docs, and editorial sites.',
    bestFor: [
      'Developer documentation portals (Starlight), technical blogs, and changelogs',
      'High-conversion SaaS marketing sites with selective interactive widgets (pricing calculators, search)',
      'Editorial publications mixing prose with custom interactive MDX components',
      'SEO-critical storefronts where Core Web Vitals directly impact revenue',
    ],
    chooseBecause:
      'You get modern component ergonomics, Zod-validated content schemas, and Tailwind styling without forcing a 100KB+ SPA runtime onto readers just to display text.',
    switchWhen:
      'Almost every route requires authenticated, stateful client transitions and real-time mutations where a full-stack app framework fits better than isolated islands.',
    avoidIf:
      'You are building a deeply interactive dashboard or collaborative canvas where persistent client state spans across route navigations.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'Astro Components + MDX + Tailwind CSS + Selective React/Svelte Islands',
        why: 'Renders static HTML by default and selectively hydrates interactive widgets only when visible or idle.',
      },
      {
        role: 'Routing / Edge',
        tech: 'Astro File-Based Routing + Cloudflare Pages Functions',
        why: 'Pre-renders static routes to edge cache while allowing dynamic server endpoints (e.g., newsletter signup) on Cloudflare Workers.',
      },
      {
        role: 'Database / Storage',
        tech: 'Git-backed Content Collections (Markdown/MDX + Zod) or Headless CMS',
        why: 'Enforces frontmatter schemas at build time so broken dates, slugs, or missing metadata fail CI immediately.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Cloudflare Pages (Static CDN + Workers runtime)',
        why: 'Unlimited static bandwidth on free tier with global edge execution for opt-in SSR routes.',
      },
      {
        role: 'Observability',
        tech: 'Pagefind Static Search + Cloudflare Analytics + Checkly/Lighthouse',
        why: 'Adds instant client-side search over static HTML indexes without paying for a hosted search cluster.',
      },
    ],
    requestTrace: [
      'CI runs `astro build`, validating every MDX file against Zod schemas in `src/content/config.ts` and emitting static HTML plus hashed CSS/JS island chunks.',
      'Reader requests `/blog/islands-architecture` and receives pre-rendered HTML directly from the nearest Cloudflare edge node.',
      'Browser paints the entire article immediately with zero blocking JavaScript execution.',
      'When the reader scrolls to an interactive `<PricingEstimator client:visible />` island, Astro fetches only that island bundle and hydrates it in place.',
    ],
    starterCommands: [
      'npm create astro@latest my-astro-site -- --template blog --typescript strict',
      'cd my-astro-site && npx astro add mdx tailwind cloudflare',
      'npm run dev',
    ],
    folderTree: `my-astro-site/
├── astro.config.mjs
├── src/
│   ├── content/
│   │   ├── config.ts
│   │   └── posts/hello-world.mdx
│   ├── layouts/BaseLayout.astro
│   ├── components/PricingIsland.tsx
│   └── pages/
│       ├── index.astro
│       └── posts/[slug].astro
└── public/favicon.svg`,
    docs: [
      { label: 'Astro Documentation', url: 'https://docs.astro.build/' },
      { label: 'Tailwind CSS Docs', url: 'https://tailwindcss.com/docs' },
      { label: 'Cloudflare Pages Docs', url: 'https://developers.cloudflare.com/pages/' },
    ],
    tags: ['astro', 'mdx', 'tailwind', 'cloudflare-pages', 'islands', 'ssg', 'blog', 'docs', 'seo', 'typescript'],
    scores: {
      dx: 5,
      performance: 5,
      scalability: 5,
      opsSimplicity: 5,
      ecosystem: 4,
    },
  },
  {
    id: 'nextjs-ssg-vercel',
    refCode: 'W03',
    name: 'Next.js SSG/ISR + TypeScript + Vercel',
    tagline: 'React-powered static generation with on-demand incremental revalidation at scale.',
    category: 'website',
    scale: ['startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'online-only',
    cost: 'managed-usage',
    primaryLanguages: ['TypeScript', 'TSX'],
    pipeline: 'Headless CMS -> Next.js Static/ISR Build -> Vercel Edge Network -> On-Demand Revalidate Webhook',
    summary:
      'Next.js Static Site Generation (SSG) combined with Incremental Static Regeneration (ISR) lets large React teams publish tens of thousands of SEO-friendly pages backed by a headless CMS without rebuilding the entire site on every edit. Webhooks trigger `revalidateTag` so updated pages regenerate in seconds while serving stale-while-revalidate traffic from the edge.',
    bestFor: [
      'Large marketing sites and e-commerce storefronts with 1,000–100,000+ CMS pages',
      'Companies already standardized on React and a shared design system',
      'Content teams needing live draft previews from Sanity, Contentful, or Payload CMS',
      'Sites that evolve seamlessly into authenticated web apps under the same domain',
    ],
    chooseBecause:
      'ISR solves the classic SSG build-time bottleneck while keeping your marketing site on the same React component library as your core web application.',
    switchWhen:
      'Your site is mostly static prose with minimal React interactivity and Vercel bandwidth/function overages start outweighing the value of managed ISR.',
    avoidIf:
      'You are building a small 5-page blog or portfolio where Next.js hydration overhead, caching semantics, and vendor lock-in add unnecessary complexity.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'React Server Components + Next.js Image/Font Optimization + Tailwind CSS',
        why: 'Pre-renders HTML on the server, optimizes images on the fly, and prevents layout shift on custom fonts.',
      },
      {
        role: 'Routing / Edge',
        tech: 'Next.js App Router + Edge Middleware + Vercel Edge Network',
        why: 'Handles i18n redirects, geo-routing, A/B experiments, and cached static responses at the edge.',
      },
      {
        role: 'Server / API',
        tech: 'Route Handlers (`/api/revalidate`) for CMS Webhooks',
        why: 'Receives signed CMS publish events and purges targeted cache tags without full rebuilds.',
      },
      {
        role: 'Database / Storage',
        tech: 'Headless CMS (Sanity / Contentful / Storyblok) + CDN Asset Pipeline',
        why: 'Gives non-engineering marketers structured editing workflows, scheduling, and preview links.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Vercel Managed Platform (or OpenNext on AWS/Cloudflare)',
        why: 'Zero-config ISR cache invalidation, preview deployments per PR, and automatic image CDN.',
      },
    ],
    requestTrace: [
      'Editor publishes a product page update in the headless CMS, firing a signed POST webhook to `/api/revalidate`.',
      'The Route Handler verifies the HMAC signature and invokes `revalidateTag("product-42")`.',
      'Next visitor hits the Vercel Edge Cache; Vercel serves the cached response or triggers background regeneration of that single route.',
      'The freshly rendered HTML and RSC payload replace the edge cache entry globally within seconds.',
    ],
    starterCommands: [
      'npx create-next-app@latest my-marketing-site --ts --tailwind --app --src-dir',
      'cd my-marketing-site && npm run build && npm run start',
      'npx vercel --prod',
    ],
    folderTree: `my-marketing-site/
├── next.config.ts
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── products/[slug]/page.tsx
│   │   └── api/revalidate/route.ts
│   ├── components/
│   └── lib/cms.ts
└── public/`,
    docs: [
      { label: 'Next.js Documentation', url: 'https://nextjs.org/docs' },
      { label: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/' },
      { label: 'Vercel Docs', url: 'https://vercel.com/docs' },
    ],
    tags: ['nextjs', 'react', 'ssg', 'isr', 'vercel', 'typescript', 'cms', 'seo', 'marketing', 'ecommerce'],
    scores: {
      dx: 4,
      performance: 4,
      scalability: 5,
      opsSimplicity: 4,
      ecosystem: 5,
    },
  },
  {
    id: 'hugo-eleventy-ghpages',
    refCode: 'W04',
    name: 'Hugo / Eleventy + Markdown + GitHub Pages',
    tagline: 'Millisecond static builds from plain Markdown with zero hosting cost.',
    category: 'website',
    scale: ['solo', 'startup'],
    difficulty: 'beginner',
    offline: 'partial',
    cost: 'free-tier',
    primaryLanguages: ['Markdown', 'HTML', 'Go Templates', 'JavaScript'],
    pipeline: 'Git Markdown Repo -> GitHub Actions CI -> Hugo / Eleventy Build -> GitHub Pages CDN',
    summary:
      'Hugo (a single compiled Go binary) and Eleventy (a minimalist Node.js generator) turn thousands of Markdown files into clean, dependency-free HTML in milliseconds to seconds. Deployed via GitHub Actions straight to GitHub Pages, this stack favors extreme longevity, zero vendor lock-in, and sub-second local previews.',
    bestFor: [
      'Open-source project docs, RFC archives, and engineering handbooks',
      'High-volume personal blogs, digital gardens, and academic websites',
      'Teams that want plain-text Markdown files readable decades from now',
      'Zero-budget community sites hosted directly beside their source code on GitHub',
    ],
    chooseBecause:
      'Hugo builds 5,000 pages in under a second with a single binary and zero `node_modules`, while Eleventy gives JS developers total control over templates with zero client JS injected.',
    switchWhen:
      'You want to embed rich interactive React/Svelte widgets inside Markdown prose (prefer Astro + MDX) or need server-side dynamic endpoints.',
    avoidIf:
      'Your editors refuse to use Git/Markdown workflows or you need private authenticated pages (GitHub Pages on free repos is public).',
    layers: [
      {
        role: 'Client / UI',
        tech: 'HTML Templates (Go `html/template` for Hugo, Nunjucks/Liquid for 11ty) + Vanilla CSS',
        why: 'Produces pure static markup with predictable output and zero forced client runtime.',
      },
      {
        role: 'Database / Storage',
        tech: 'Markdown + YAML/TOML Frontmatter in Git',
        why: 'Every edit has full Git history, pull-request review, and offline authoring capability.',
      },
      {
        role: 'Routing / Edge',
        tech: 'Pre-generated Directory Indexes (`slug/index.html`) + Fastly CDN (GitHub Pages)',
        why: 'Clean URLs resolve directly to static files on GitHub Pages edge servers.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'GitHub Actions Build Workflow -> GitHub Pages',
        why: 'Automated CI build and free HTTPS custom domain hosting directly from your repository.',
      },
    ],
    requestTrace: [
      'Author merges a pull request adding `content/posts/release-notes.md` to the `main` branch.',
      'GitHub Actions checks out the repo and runs `hugo --minify` (or `npx @11ty/eleventy`), emitting static HTML, RSS, and sitemap XML to `public/`.',
      'The deploy action uploads the artifact bundle to GitHub Pages edge storage.',
      'Visitors receive cached HTML over TLS from Fastly edge nodes with sub-100ms latency.',
    ],
    starterCommands: [
      'hugo new site my-docs-site && cd my-docs-site && hugo server -D',
      'npm init -y && npm install --save-dev @11ty/eleventy && npx @11ty/eleventy --serve',
    ],
    folderTree: `my-docs-site/
├── hugo.toml
├── content/
│   ├── _index.md
│   └── posts/welcome.md
├── layouts/
│   ├── _default/baseof.html
│   └── partials/header.html
├── static/images/
└── .github/workflows/deploy.yml`,
    docs: [
      { label: 'Hugo Documentation', url: 'https://gohugo.io/documentation/' },
      { label: 'Eleventy (11ty) Docs', url: 'https://www.11ty.dev/docs/' },
      { label: 'GitHub Pages Docs', url: 'https://docs.github.com/en/pages' },
    ],
    tags: ['hugo', 'eleventy', '11ty', 'markdown', 'github-pages', 'ssg', 'blog', 'docs', 'go', 'static'],
    scores: {
      dx: 4,
      performance: 5,
      scalability: 5,
      opsSimplicity: 5,
      ecosystem: 4,
    },
  },
  {
    id: 'vite-r3f-gsap-3d',
    refCode: 'W05',
    name: 'Interactive 3D Web: Vite + React Three Fiber + GSAP',
    tagline: 'Hardware-accelerated WebGL/WebGPU storytelling and 3D product configurators.',
    category: 'website',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'advanced',
    offline: 'partial',
    cost: 'free-tier',
    primaryLanguages: ['TypeScript', 'GLSL', 'TSX'],
    pipeline: 'Compressed glTF/KTX2 Assets -> Vite Bundle -> React Three Fiber Canvas + GSAP ScrollTrigger -> Static CDN',
    summary:
      'Combines Vite’s fast ES module bundling with React Three Fiber (declarative Three.js), Drei helpers, and GSAP timelines/ScrollTrigger to build 60fps interactive 3D experiences directly in the browser. Models are pre-compressed with Draco/Meshopt and KTX2 textures so even cinematic product showcases load quickly over mobile networks.',
    bestFor: [
      'Interactive 3D product configurators (cars, hardware, wearables, architecture)',
      'Scroll-driven brand launch showcases and creative agency portfolios',
      'Spatial data visualizations, interactive maps, and WebGL engineering simulators',
      'Educational 3D explainers where users inspect cutaway models in real time',
    ],
    chooseBecause:
      'React Three Fiber gives you declarative scene composition, pointer raycasting, and React state integration while keeping the `useFrame` render loop completely outside React reconciliation for silky 60–120fps motion.',
    switchWhen:
      'Your experience needs physics-heavy AAA gameplay, console targets, or complex skeletal animation editors where a dedicated engine (Godot/Unity) exports better.',
    avoidIf:
      'You are building a text-heavy marketing site or SaaS landing page where a 2MB WebGL canvas hurts SEO, drains mobile batteries, and adds zero user value.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'React 19 + React Three Fiber (`@react-three/fiber`) + Drei + GSAP ScrollTrigger',
        why: 'Declarative 3D scene graph paired with precision timeline choreography and accessible HTML HUD overlays.',
      },
      {
        role: 'Database / Storage',
        tech: 'Draco/Meshopt `.glb` Models + KTX2/WebP Textures + HDRI Environment Maps on CDN',
        why: 'Shrinks raw 50MB 3D exports down to 1–3MB GPU-ready assets for fast streaming.',
      },
      {
        role: 'Routing / Edge',
        tech: 'Vite Code Splitting + CDN Range Requests + Immutable Cache Headers',
        why: 'Loads lightweight hero UI first and lazy-streams heavy 3D chunks and shaders asynchronously.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Cloudflare Pages / Vercel / Netlify Static Hosting',
        why: 'All rendering runs on the client GPU, so hosting requires only fast static CDN delivery.',
      },
      {
        role: 'Observability',
        tech: 'r3f-perf / WebGL Context Loss Recovery + Adaptive DPR (`PerformanceMonitor`)',
        why: 'Monitors draw calls, triangle counts, and frame times, automatically scaling resolution down on low-end GPUs.',
      },
    ],
    requestTrace: [
      'Browser downloads the Vite entry HTML and lightweight HTML fallback shell while preloading the compressed `.glb` model and HDRI lighting map.',
      'React mounts `<Canvas>`, initializes the WebGL2/WebGPU renderer, and decodes Draco geometry on a Web Worker thread without freezing the main UI.',
      'User scrolls or drags to orbit; GSAP ScrollTrigger interpolates camera targets and shader uniforms written directly to Three.js refs (zero React re-renders).',
      'The `useFrame` loop updates transforms and submits batched instanced draw calls to the GPU at 60fps.',
    ],
    starterCommands: [
      'npm create vite@latest my-3d-showcase -- --template react-ts',
      'cd my-3d-showcase && npm install three @types/three @react-three/fiber @react-three/drei gsap',
      'npx gltf-transform optimize model.glb public/models/model.glb --compress meshopt --texture-compress webp',
    ],
    folderTree: `my-3d-showcase/
├── vite.config.ts
├── public/
│   ├── models/product.glb
│   └── hdri/studio.hdr
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── scene/
    │   ├── Experience.tsx
    │   ├── ProductModel.tsx
    │   └── shaders/rimGlow.glsl
    └── ui/HudOverlay.tsx`,
    docs: [
      { label: 'Vite Guide', url: 'https://vite.dev/guide/' },
      { label: 'React Three Fiber Docs', url: 'https://r3f.docs.pmnd.rs/' },
      { label: 'GSAP Documentation', url: 'https://gsap.com/docs/v3/' },
    ],
    tags: ['3d', 'webgl', 'threejs', 'r3f', 'react', 'vite', 'gsap', 'animation', 'shaders', 'interactive'],
    scores: {
      dx: 4,
      performance: 4,
      scalability: 5,
      opsSimplicity: 4,
      ecosystem: 5,
    },
  },

  // =========================================================================
  // CATEGORY: WEBAPP (A01–A06)
  // =========================================================================
  {
    id: 'nextjs-drizzle-postgres',
    refCode: 'A01',
    name: 'Next.js App Router + TypeScript + Drizzle + PostgreSQL + Better Auth',
    tagline: 'End-to-end type-safe TypeScript monolith from SQL schema to React Server Components.',
    category: 'webapp',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'online-only',
    cost: 'managed-usage',
    primaryLanguages: ['TypeScript', 'SQL', 'TSX'],
    pipeline: 'Next.js App Router (RSC + Server Actions) -> Better Auth -> Drizzle ORM -> PostgreSQL -> Vercel / Docker',
    summary:
      'The modern TypeScript full-stack default: React Server Components fetch directly via Drizzle ORM without an extra REST boilerplate layer, mutations flow through Zod-validated Server Actions or Route Handlers, and Better Auth handles sessions, OAuth, and organizations directly inside your own PostgreSQL database.',
    bestFor: [
      'B2B and B2C SaaS applications needing rapid iteration with one unified TypeScript codebase',
      'Dashboards, marketplaces, and workflow tools requiring SEO + authenticated app views',
      'Teams wanting full control over auth tables without per-MAU vendor lock-in',
      'Projects that benefit from strict compile-time types from DB columns to UI props',
    ],
    chooseBecause:
      'Shared TypeScript types across database schema, validation, API, and UI eliminate entire classes of serialization bugs and let small teams ship full-stack features fast.',
    switchWhen:
      'You need heavy CPU-bound background compute, multiple non-JS clients (mobile/CLI) demanding a standalone versioned API, or strict separation of frontend and backend release cadences.',
    avoidIf:
      'You want simple request/response semantics without wrestling with Next.js caching layers, RSC serialization boundaries, and server/client bundle splits.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'Next.js App Router (RSC + Client Components) + Tailwind CSS + shadcn/ui',
        why: 'Streams server-rendered HTML with minimal client JS while supporting rich interactive islands for forms and tables.',
      },
      {
        role: 'Server / API',
        tech: 'Next.js Server Actions + Route Handlers + Zod Validation',
        why: 'Co-locates mutations and webhooks with routes while validating untrusted payloads at the boundary.',
      },
      {
        role: 'Auth / Security',
        tech: 'Better Auth (Sessions, OAuth, MFA, Organizations) + CSRF/Origin Checks',
        why: 'Stores users, sessions, and roles directly in your Postgres DB with zero per-seat auth tax.',
      },
      {
        role: 'ORM / Driver',
        tech: 'Drizzle ORM + `postgres` / `pg` Connection Pool + Drizzle Kit Migrations',
        why: 'SQL-like TypeScript query builder with zero runtime bloat, explicit joins, and clean SQL migration files.',
      },
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL 16+ (Neon, Supabase, RDS, or self-hosted) + S3/R2 Object Storage',
        why: 'ACID relational integrity, JSONB flexibility, full-text search, and pgvector when needed.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Vercel or Containerized Node.js (`output: "standalone"`) on Fly.io / Railway',
        why: 'Deploys seamlessly to managed serverless or predictable long-running Docker containers.',
      },
    ],
    requestTrace: [
      'User submits a "Create Invoice" form, invoking a Next.js Server Action over an authenticated HTTPS POST request.',
      'Server Action calls `auth.api.getSession()` to verify the signed HTTP-only session cookie against Better Auth session records.',
      'Zod validates the form payload; Drizzle executes a parameterized `INSERT INTO invoices ... RETURNING *` inside a Postgres transaction.',
      'Server Action calls `revalidatePath("/invoices")`, streaming fresh Server Component data back to update the UI atomically.',
    ],
    starterCommands: [
      'npx create-next-app@latest my-saas --ts --tailwind --app --src-dir',
      'cd my-saas && npm install drizzle-orm postgres better-auth zod && npm install -D drizzle-kit',
      'npx drizzle-kit generate && npx drizzle-kit migrate && npm run dev',
    ],
    folderTree: `my-saas/
├── drizzle.config.ts
├── src/
│   ├── app/
│   │   ├── (marketing)/page.tsx
│   │   ├── (app)/dashboard/page.tsx
│   │   └── api/auth/[...all]/route.ts
│   ├── db/
│   │   ├── index.ts
│   │   └── schema.ts
│   ├── lib/auth.ts
│   └── actions/invoices.ts
└── drizzle/0000_init.sql`,
    docs: [
      { label: 'Next.js App Router Docs', url: 'https://nextjs.org/docs/app' },
      { label: 'Drizzle ORM Docs', url: 'https://orm.drizzle.team/docs/overview' },
      { label: 'Better Auth Docs', url: 'https://www.better-auth.com/docs' },
    ],
    tags: ['nextjs', 'typescript', 'drizzle', 'postgresql', 'better-auth', 'fullstack', 'saas', 'rsc', 'react'],
    scores: {
      dx: 5,
      performance: 4,
      scalability: 4,
      opsSimplicity: 4,
      ecosystem: 5,
    },
  },
  {
    id: 'react-vite-hono-postgres',
    refCode: 'A02',
    name: 'React + Vite SPA + Hono/Fastify REST + PostgreSQL',
    tagline: 'Clean decoupled SPA frontend paired with a fast, explicit TypeScript REST API.',
    category: 'webapp',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'partial',
    cost: 'low-vps',
    primaryLanguages: ['TypeScript', 'SQL', 'TSX'],
    pipeline: 'React + Vite SPA (TanStack Query/Router) -> JSON/REST API (Hono/Fastify) -> PostgreSQL -> Static CDN + API Container',
    summary:
      'Separates the client UI (a static Vite + React SPA cached globally on a CDN) from an explicit, independently deployable Hono or Fastify backend talking to PostgreSQL. With OpenAPI or Hono RPC type sharing, you keep end-to-end type safety while avoiding SSR hydration quirks and serving web, mobile, and CLI clients from one API.',
    bestFor: [
      'Authenticated SaaS workspaces, internal admin consoles, and data-dense tools',
      'Products that also ship a mobile app or public REST API sharing the same backend',
      'Teams that prefer explicit client/server boundaries over full-stack framework magic',
      'Apps with complex client state, optimistic UI, and keyboard-driven workflows',
    ],
    chooseBecause:
      'A decoupled SPA + REST API is dead simple to reason about, trivial to host cheaply (static frontend + one backend container), and never mixes server secrets with client bundles.',
    switchWhen:
      'Organic search SEO on dynamic database pages is your primary acquisition channel and static marketing routes cannot cover it.',
    avoidIf:
      'You are building a public content marketplace or storefront where first-load SSR HTML for crawlers and social unfurls is mandatory on every URL.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'React 19 + Vite + TanStack Router + TanStack Query',
        why: 'Sub-second HMR in dev, aggressive client caching, optimistic mutations, and zero SSR hydration mismatches.',
      },
      {
        role: 'Server / API',
        tech: 'Hono (or Fastify) + Zod OpenAPI Validation',
        why: 'Ultra-fast Web Standards routing, middleware composability, and auto-generated OpenAPI/RPC client types.',
      },
      {
        role: 'Auth / Security',
        tech: 'HTTP-only Session Cookies (Lucia pattern / Better Auth) or JWT + CORS Allowlist',
        why: 'Protects API routes consistently across browser SPAs and native mobile clients.',
      },
      {
        role: 'ORM / Driver',
        tech: 'Drizzle ORM or Kysely + `pg` Pool',
        why: 'Type-safe SQL queries with predictable execution plans and clean migration history.',
      },
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL 16+ with Indexed Relational Schema',
        why: 'Rock-solid transactional consistency for multi-user writes and reporting queries.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Cloudflare Pages (SPA) + Fly.io / Railway / Hetzner VPS (Docker API)',
        why: 'Frontend scales infinitely on CDN while API containers scale horizontally on demand.',
      },
    ],
    requestTrace: [
      'User edits a task status in the React SPA; TanStack Query optimistically updates the local cache and sends `PATCH /api/v1/tasks/42` with credentials.',
      'Hono auth middleware validates the session cookie and attaches `userId` to request context; Zod validates the JSON body.',
      'Handler executes a scoped SQL `UPDATE tasks SET status = $1 WHERE id = $2 AND org_id = $3 RETURNING *` via Postgres pool.',
      'API responds with `200 OK` JSON; TanStack Query reconciles the canonical row and invalidates dependent summary queries.',
    ],
    starterCommands: [
      'npm create vite@latest web -- --template react-ts',
      'npm create hono@latest api -- --template nodejs',
      'docker compose up -d postgres && npm run dev',
    ],
    folderTree: `my-workspace/
├── apps/
│   ├── web/
│   │   ├── vite.config.ts
│   │   └── src/{routes,components,lib/api.ts}
│   └── api/
│       └── src/{index.ts,routes/,middleware/,db/}
├── packages/
│   └── shared/src/schemas.ts
└── docker-compose.yml`,
    localLabPath: 'stack-atlas/web-app',
    docs: [
      { label: 'React Documentation', url: 'https://react.dev/learn' },
      { label: 'Vite Guide', url: 'https://vite.dev/guide/' },
      { label: 'Hono Documentation', url: 'https://hono.dev/docs/' },
    ],
    tags: ['react', 'vite', 'spa', 'hono', 'fastify', 'rest', 'postgresql', 'typescript', 'tanstack-query', 'decoupled'],
    scores: {
      dx: 5,
      performance: 4,
      scalability: 5,
      opsSimplicity: 4,
      ecosystem: 5,
    },
  },
  {
    id: 'django-htmx-postgres',
    refCode: 'A03',
    name: 'Django + HTMX + PostgreSQL + Celery/Redis',
    tagline: 'Batteries-included Python monolith with HTML-over-the-wire interactivity.',
    category: 'webapp',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'beginner',
    offline: 'online-only',
    cost: 'low-vps',
    primaryLanguages: ['Python', 'HTML', 'SQL'],
    pipeline: 'Django Templates + HTMX -> Django Views/ORM -> PostgreSQL + Redis/Celery Workers -> Gunicorn/Nginx',
    summary:
      'Pairs Django’s battle-tested ORM, migrations, authentication, and built-in admin panel with HTMX for SPA-like partial page swaps—without maintaining a separate JavaScript build pipeline or JSON API serializer layer. Celery and Redis cleanly offload emails, PDFs, AI jobs, and scheduled tasks to background workers.',
    bestFor: [
      'Operations-heavy SaaS, fintech back-offices, healthcare portals, and internal tooling',
      'Python teams integrating ML/data science pipelines directly inside their web app',
      'Small teams that want an instant production admin UI on day one',
      'CRUD-rich business applications where form validation and permissions dominate',
    ],
    chooseBecause:
      'Django’s admin, auth, CSRF protection, and migration engine save months of boilerplate, and HTMX delivers crisp interactive UX in 14KB of JS with zero frontend state duplication.',
    switchWhen:
      'Your UI needs offline editing, drag-and-drop visual canvases, or intricate optimistic client state that fights server-driven HTML partials.',
    avoidIf:
      'You are building a real-time multiplayer editor or an API-first backend primarily consumed by native mobile apps (consider FastAPI or DRF/Django Ninja instead).',
    layers: [
      {
        role: 'Client / UI',
        tech: 'Django Templates + HTMX + Alpine.js + Tailwind CSS',
        why: 'Server renders HTML fragments on user interaction (`hx-post`, `hx-swap`), keeping business logic in one place.',
      },
      {
        role: 'Server / API',
        tech: 'Django 5 Views, Forms & Built-in Admin',
        why: 'Unified routing, declarative form validation, and an automatic CRUD admin interface for operators.',
      },
      {
        role: 'Auth / Security',
        tech: 'Django Auth + `django-allauth` + Built-in CSRF/Session Middleware',
        why: 'Mature password hashing (Argon2), RBAC permissions, and security headers enabled out of the box.',
      },
      {
        role: 'ORM / Driver',
        tech: 'Django ORM + `psycopg` v3 + Built-in Schema Migrations',
        why: 'Expressive queryset API with `select_related`/`prefetch_related` and rock-solid migration graphs.',
      },
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL 16+ (Primary DB)',
        why: 'First-class support in Django including `ArrayField`, `JSONField`, full-text search, and advisory locks.',
      },
      {
        role: 'Cache / Queue',
        tech: 'Redis + Celery (or Django-Q2 / Dramatiq)',
        why: 'Handles page/session caching and reliable async retries for webhooks, emails, and heavy Python jobs.',
      },
    ],
    requestTrace: [
      'User clicks "Approve Expense" button carrying `hx-post="/expenses/91/approve/"` and Django’s CSRF token header.',
      'Gunicorn routes the request to the Django view, which enforces `@login_required` and object-level permission checks.',
      'View updates the `Expense` row inside `transaction.atomic()`, queues a `send_receipt_email.delay(91)` task on Redis via `transaction.on_commit`, and renders `_expense_row.html`.',
      'HTMX swaps the returned `<tr>` HTML directly into the table row with zero full-page reload while Celery sends the email asynchronously.',
    ],
    starterCommands: [
      'uv init my-django-app && cd my-django-app && uv add django psycopg[binary] celery redis django-htmx',
      'uv run django-admin startproject config . && uv run python manage.py migrate',
      'uv run python manage.py runserver',
    ],
    folderTree: `my-django-app/
├── manage.py
├── pyproject.toml
├── config/
│   ├── settings.py
│   ├── urls.py
│   └── celery.py
├── apps/
│   └── expenses/
│       ├── models.py
│       ├── views.py
│       ├── tasks.py
│       └── templates/expenses/
└── static/`,
    docs: [
      { label: 'Django Documentation', url: 'https://docs.djangoproject.com/en/stable/' },
      { label: 'HTMX Documentation', url: 'https://htmx.org/docs/' },
      { label: 'Celery Documentation', url: 'https://docs.celeryq.dev/en/stable/' },
    ],
    tags: ['django', 'python', 'htmx', 'postgresql', 'celery', 'redis', 'monolith', 'admin', 'server-rendered'],
    scores: {
      dx: 5,
      performance: 3,
      scalability: 4,
      opsSimplicity: 4,
      ecosystem: 5,
    },
  },
  {
    id: 'laravel-livewire-postgres',
    refCode: 'A04',
    name: 'Laravel + Livewire/Inertia + PostgreSQL/MySQL',
    tagline: 'Cohesive PHP monolith with first-party queues, billing, auth, and reactive UI.',
    category: 'webapp',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'beginner',
    offline: 'online-only',
    cost: 'low-vps',
    primaryLanguages: ['PHP', 'Blade', 'TypeScript', 'SQL'],
    pipeline: 'Blade + Livewire (or Inertia + React/Vue) -> Laravel Router & Eloquent -> PostgreSQL/MySQL + Redis Horizon -> PHP-FPM/Octane',
    summary:
      'Laravel delivers the most cohesive first-party ecosystem in web development: Eloquent ORM, queues (Horizon), WebSockets (Reverb), full-text search (Scout), billing (Cashier), and reactive UI via either Livewire (PHP-driven) or Inertia.js (React/Vue without building an API). A single developer can ship enterprise-grade SaaS remarkably fast.',
    bestFor: [
      'Bootstrapped and venture-backed SaaS products prioritizing feature velocity',
      'Agencies building custom client portals, booking platforms, and e-commerce systems',
      'Teams wanting unified official conventions for queues, mail, scheduling, and notifications',
      'Admin dashboards built rapidly with FilamentPHP on top of Livewire',
    ],
    chooseBecause:
      'Every common web requirement—queues, scheduled cron jobs, signed URLs, rate limiting, Stripe billing, and testing—has a polished, documented, first-party solution that fits together seamlessly.',
    switchWhen:
      'You are building high-throughput streaming microservices, ML inference backends, or teams heavily invested in TypeScript/Go ecosystems.',
    avoidIf:
      'Your organization cannot hire or retain modern PHP 8.3+ developers or needs ultra-low-latency persistent binary protocols.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'Livewire 3 + Alpine.js (or Inertia.js + React/Vue) + Vite + Tailwind',
        why: 'Provides reactive component state without writing REST endpoints or GraphQL schemas.',
      },
      {
        role: 'Server / API',
        tech: 'Laravel 11/12 (PHP 8.3+) + Form Requests + Policies',
        why: 'Expressive routing, dependency injection container, and declarative validation/authorization classes.',
      },
      {
        role: 'ORM / Driver',
        tech: 'Eloquent ORM + Schema Migrations + Factories',
        why: 'Intuitive ActiveRecord relationships, eager loading, and effortless test data generation.',
      },
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL or MySQL 8 + Flysystem (S3/R2)',
        why: 'Battle-tested relational storage with a uniform abstraction for local and cloud file uploads.',
      },
      {
        role: 'Cache / Queue',
        tech: 'Redis + Laravel Horizon + Laravel Reverb (WebSockets)',
        why: 'Provides real-time queue dashboards, job retries, rate-limited workers, and pub/sub broadcasts.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Laravel Forge / Cloud / FrankenPHP (Octane) on VPS',
        why: 'Zero-downtime deployments on inexpensive VPS servers with optional Swoole/FrankenPHP worker mode.',
      },
    ],
    requestTrace: [
      'User updates a filter or submits a Livewire component action; Livewire sends a compact JSON snapshot diff to `/livewire/update`.',
      'Laravel middleware verifies session, CSRF token, and route policy permissions.',
      'Component method validates inputs, persists changes via Eloquent inside `DB::transaction()`, and dispatches a queued notification job to Redis.',
      'Livewire re-renders only the mutated DOM diff and returns it to the browser, while Horizon workers process the queued job.',
    ],
    starterCommands: [
      'composer create-project laravel/laravel my-laravel-app',
      'cd my-laravel-app && composer require livewire/livewire && php artisan migrate',
      'composer run dev',
    ],
    folderTree: `my-laravel-app/
├── app/
│   ├── Models/Project.php
│   ├── Livewire/ProjectBoard.php
│   ├── Jobs/SyncBilling.php
│   └── Policies/ProjectPolicy.php
├── database/migrations/
├── resources/views/livewire/
├── routes/web.php
└── tests/Feature/`,
    docs: [
      { label: 'Laravel Documentation', url: 'https://laravel.com/docs' },
      { label: 'Livewire Documentation', url: 'https://livewire.laravel.com/docs' },
      { label: 'Inertia.js Documentation', url: 'https://inertiajs.com/' },
    ],
    tags: ['laravel', 'php', 'livewire', 'inertia', 'eloquent', 'postgresql', 'mysql', 'saas', 'monolith', 'filament'],
    scores: {
      dx: 5,
      performance: 4,
      scalability: 4,
      opsSimplicity: 5,
      ecosystem: 5,
    },
  },
  {
    id: 'phoenix-liveview-postgres',
    refCode: 'A05',
    name: 'Phoenix LiveView + Elixir/OTP + PostgreSQL',
    tagline: 'Fault-tolerant, real-time server-rendered web apps powered by the BEAM VM.',
    category: 'webapp',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'advanced',
    offline: 'online-only',
    cost: 'low-vps',
    primaryLanguages: ['Elixir', 'HEEx', 'SQL'],
    pipeline: 'Persistent WebSocket (LiveView) -> BEAM Process per Tab + PubSub -> Ecto + Oban -> PostgreSQL',
    summary:
      'Phoenix LiveView runs a lightweight, isolated Elixir process per connected browser tab on the BEAM virtual machine, streaming tiny binary DOM diffs over a persistent WebSocket. Combined with OTP supervision trees, built-in distributed PubSub, Ecto changesets, and Oban (Postgres-backed queues), a single Elixir cluster replaces Node + Redis + Socket.io + Kafka for many real-time apps.',
    bestFor: [
      'Real-time collaborative dashboards, live auctions, telemetry consoles, and chat apps',
      'High-concurrency systems requiring soft real-time latency and 99.99% uptime',
      'Small senior teams wanting real-time UI without maintaining a separate SPA + WebSocket sync layer',
      'Background job pipelines using Oban directly inside PostgreSQL (no separate Redis required)',
    ],
    chooseBecause:
      'The BEAM VM handles hundreds of thousands of concurrent stateful connections per server with predictable tail latency, isolated crash recovery, and zero extra infrastructure for pub/sub.',
    switchWhen:
      'Your app requires full offline-first editing (high-latency flaky mobile networks hurt persistent sockets) or your team needs to hire rapidly from a broad generalist talent pool.',
    avoidIf:
      'You are doing heavy numerical CPU crunching in-process without NIFs/Rustler, or your team is unfamiliar with functional programming and OTP idioms.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'Phoenix LiveView + HEEx Templates + Tailwind + JS Hooks (escape hatch)',
        why: 'Renders initial SEO-ready HTML over HTTP, then upgrades to a WebSocket streaming minimal DOM patches.',
      },
      {
        role: 'Server / API',
        tech: 'Phoenix Framework on Elixir/OTP (BEAM VM)',
        why: 'Preemptive scheduler prevents slow requests from starving concurrent users; supervisors isolate failures.',
      },
      {
        role: 'ORM / Driver',
        tech: 'Ecto (Changesets, Repo, Composable Queries)',
        why: 'Explicit data mapping and validation pipelines without hidden lazy-loading N+1 traps.',
      },
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL 16+ (Data + Oban Job Queue)',
        why: 'Transactional consistency for domain tables and atomic job enqueueing inside the same DB transaction.',
      },
      {
        role: 'Cache / Queue',
        tech: 'Built-in ETS / Phoenix.PubSub + Oban',
        why: 'In-memory ETS tables and distributed Erlang clustering often remove the need for external Redis entirely.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Elixir Releases (Docker) on Fly.io / Gigalixir / Bare VPS',
        why: 'Multi-region BEAM clustering over private WireGuard networks with tiny memory footprints.',
      },
    ],
    requestTrace: [
      'User submits a live bid form; LiveView sends a compact `phx-submit` event frame over the already-open WebSocket.',
      'The tab’s dedicated LiveView BEAM process validates input through an Ecto Changeset and persists the bid via `Repo.insert/1` in PostgreSQL.',
      'On success, the process calls `Phoenix.PubSub.broadcast(MyApp.PubSub, "auction:7", {:new_bid, bid})`.',
      'Every subscribed viewer’s LiveView process receives the message in microseconds and pushes only the changed price span over their WebSocket.',
    ],
    starterCommands: [
      'mix archive.install hex phx_new && mix phx.new my_live_app',
      'cd my_live_app && mix ecto.setup',
      'mix phx.server',
    ],
    folderTree: `my_live_app/
├── mix.exs
├── config/
├── lib/
│   ├── my_live_app/
│   │   ├── repo.ex
│   │   └── auctions/{auction.ex,bid.ex}
│   └── my_live_app_web/
│       ├── router.ex
│       ├── components/core_components.ex
│       └── live/auction_live.ex
└── priv/repo/migrations/`,
    docs: [
      { label: 'Phoenix Framework Docs', url: 'https://hexdocs.pm/phoenix/' },
      { label: 'Phoenix LiveView Docs', url: 'https://hexdocs.pm/phoenix_live_view/' },
      { label: 'Ecto Documentation', url: 'https://hexdocs.pm/ecto/' },
    ],
    tags: ['elixir', 'phoenix', 'liveview', 'beam', 'otp', 'realtime', 'websockets', 'ecto', 'postgresql', 'oban'],
    scores: {
      dx: 4,
      performance: 5,
      scalability: 5,
      opsSimplicity: 4,
      ecosystem: 3,
    },
  },
  {
    id: 'sveltekit-drizzle-postgres',
    refCode: 'A06',
    name: 'SvelteKit + TypeScript + Drizzle + PostgreSQL',
    tagline: 'Compiler-driven web apps with tiny bundles, progressive enhancement, and clean server boundaries.',
    category: 'webapp',
    scale: ['solo', 'startup'],
    difficulty: 'intermediate',
    offline: 'partial',
    cost: 'low-vps',
    primaryLanguages: ['TypeScript', 'Svelte', 'SQL'],
    pipeline: 'Svelte 5 Components -> `+page.server.ts` Load & Form Actions -> Drizzle ORM -> PostgreSQL -> Node / Cloudflare Adapter',
    summary:
      'SvelteKit pairs Svelte 5’s compiled fine-grained reactivity (Runes) with a clear, explicit file-based split between client code and `+page.server.ts` load functions and Form Actions. Forms work with native HTML progressive enhancement by default, bundles stay dramatically smaller than React equivalents, and adapters let you deploy to Node, Docker, Cloudflare, or Vercel without lock-in.',
    bestFor: [
      'Performance-sensitive SaaS apps, developer tools, and consumer web products',
      'Teams that want React-like ergonomics with less boilerplate and smaller JS payloads',
      'Full-stack apps requiring portable deployment (VPS Docker, Fly.io, Cloudflare, Vercel)',
      'Interactive editors, calculators, and forms needing fine-grained 60fps reactivity',
    ],
    chooseBecause:
      'SvelteKit’s mental model (`+page.server.ts` load + Form Actions + `$props/$state`) is remarkably clean, avoids complex RSC caching gotchas, and compiles to lean, fast JavaScript.',
    switchWhen:
      'You heavily depend on React-only third-party enterprise UI libraries or need a massive pool of pre-trained React contractors immediately.',
    avoidIf:
      'Your company already maintains a large shared React design system across web and React Native mobile apps.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'Svelte 5 (Runes) + Tailwind CSS + Bits UI / Melt UI',
        why: 'Compiles reactive updates into direct surgical DOM instructions with minimal runtime overhead.',
      },
      {
        role: 'Server / API',
        tech: 'SvelteKit `+page.server.ts` Load/Form Actions + `+server.ts` Endpoints',
        why: 'Enforces explicit server-only boundaries by filename convention and supports progressive enhancement via `use:enhance`.',
      },
      {
        role: 'Auth / Security',
        tech: 'SvelteKit `hooks.server.ts` + Better Auth / Session Cookies + Built-in CSRF',
        why: 'Centralizes authentication into `event.locals.user` before any route loader or action executes.',
      },
      {
        role: 'ORM / Driver',
        tech: 'Drizzle ORM + `postgres` Pool + Superforms/Zod',
        why: 'Strict SQL-first TypeScript types flowing directly from `load()` into `$props()` via auto-generated `./$types`.',
      },
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL 16+ (Managed or Self-Hosted)',
        why: 'Reliable relational persistence with full transactional guarantees and JSONB support.',
      },
      {
        role: 'Runtime / Hosting',
        tech: '`@sveltejs/adapter-node` (Docker/Fly.io) or `@sveltejs/adapter-cloudflare`',
        why: 'Swapping deployment targets is a one-line adapter change in `svelte.config.js`.',
      },
    ],
    requestTrace: [
      'User submits a form enhanced with `use:enhance`; browser sends an async POST to the route’s named SvelteKit Form Action.',
      '`hooks.server.ts` validates the session cookie and populates `event.locals.user`.',
      'The `+page.server.ts` action validates fields with Zod and runs a Drizzle `INSERT`/`UPDATE` against PostgreSQL.',
      'SvelteKit invalidates the route’s `load` function and updates reactive `$state` cleanly without a full page flash.',
    ],
    starterCommands: [
      'npx sv create my-svelte-app',
      'cd my-svelte-app && npm install drizzle-orm postgres zod && npm install -D drizzle-kit',
      'npm run dev -- --open',
    ],
    folderTree: `my-svelte-app/
├── svelte.config.js
├── drizzle.config.ts
└── src/
    ├── hooks.server.ts
    ├── lib/server/db/{index.ts,schema.ts}
    └── routes/
        ├── +layout.svelte
        ├── +page.svelte
        └── projects/
            ├── +page.server.ts
            └── +page.svelte`,
    docs: [
      { label: 'SvelteKit Documentation', url: 'https://svelte.dev/docs/kit' },
      { label: 'Drizzle ORM Docs', url: 'https://orm.drizzle.team/docs/overview' },
      { label: 'PostgreSQL Documentation', url: 'https://www.postgresql.org/docs/' },
    ],
    tags: ['svelte', 'sveltekit', 'typescript', 'drizzle', 'postgresql', 'fullstack', 'ssr', 'progressive-enhancement'],
    scores: {
      dx: 5,
      performance: 5,
      scalability: 4,
      opsSimplicity: 4,
      ecosystem: 4,
    },
  },

  // =========================================================================
  // CATEGORY: MOBILE (M01–M05)
  // =========================================================================
  {
    id: 'android-kotlin-compose-room',
    refCode: 'M01',
    name: 'Native Android: Kotlin + Jetpack Compose + Room + Hilt + Ktor',
    tagline: 'Google’s official modern Android architecture with declarative UI and type-safe persistence.',
    category: 'mobile',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'full',
    cost: 'free-tier',
    primaryLanguages: ['Kotlin', 'SQL'],
    pipeline: 'Jetpack Compose UI -> ViewModel (StateFlow) -> Repository -> Room SQLite + Ktor Client -> Hilt DI',
    summary:
      'The canonical modern Android stack aligned with Google’s Official App Architecture guide. Jetpack Compose drives reactive Material 3 UI from unidirectional `StateFlow` state, Room provides compile-time verified SQLite persistence, Ktor Client (with `kotlinx.serialization`) handles async HTTP calls on Coroutines, and Hilt wires dependency injection cleanly for testing.',
    bestFor: [
      'Production Android apps requiring native performance, animations, and Material You polish',
      'Apps leveraging deep Android hardware APIs (CameraX, Bluetooth/BLE, NFC, widgets, Wear OS)',
      'Consumer and enterprise Android apps needing rock-solid local caching and fast startup',
      'Teams following strict UDF (Unidirectional Data Flow) and modular Gradle builds',
    ],
    chooseBecause:
      'First-party Android tooling, zero cross-platform bridge friction, immediate access to new Android OS capabilities, and compile-time checked SQL queries via Room.',
    switchWhen:
      'You must ship an identical iOS app simultaneously with a small team and lack dedicated Swift/iOS engineers (evaluate KMP, React Native, or Flutter).',
    avoidIf:
      'You only need a simple mobile wrapper around an existing responsive web tool with no offline or native hardware requirements.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'Jetpack Compose + Material 3 + Navigation Compose',
        why: 'Declarative Kotlin UI eliminating XML view hierarchies, `findViewById`, and fragment lifecycle bugs.',
      },
      {
        role: 'Server / API',
        tech: 'Ktor Client (OkHttp Engine) + `kotlinx.serialization`',
        why: 'Coroutine-native HTTP networking with zero reflection overhead and strict Kotlin null safety.',
      },
      {
        role: 'ORM / Driver',
        tech: 'Room Persistence Library (KSP) + Kotlin Coroutines Flow',
        why: 'Validates SQL queries at compile time and streams live `Flow<List<T>>` emissions whenever rows change.',
      },
      {
        role: 'Database / Storage',
        tech: 'On-Device SQLite (via Room) + Jetpack DataStore (Preferences/Proto)',
        why: 'Encrypted/local relational storage for instant startup plus typed key-value preferences.',
      },
      {
        role: 'Auth / Security',
        tech: 'Credential Manager (Passkeys) + Android Keystore + Hilt DI',
        why: 'Hardware-backed token storage and clean dependency scoping across app and ViewModel lifecycles.',
      },
      {
        role: 'Observability',
        tech: 'Baseline Profiles + Macrobenchmark + Firebase Crashlytics / Sentry',
        why: 'AOT-compiles hot startup paths for jank-free scrolling and captures native ANR/crash traces.',
      },
    ],
    requestTrace: [
      'User taps "Save Note" in a Composable; the UI emits an intent to `NotesViewModel` without holding mutable business logic.',
      'ViewModel launches a coroutine in `viewModelScope` calling `notesRepository.createNote(draft)`.',
      'Repository sends a `POST /v1/notes` via Ktor Client (or writes locally first), then inserts the entity into Room’s `NoteDao`.',
      'Room’s observable `Flow<List<NoteEntity>>` automatically emits the updated list; ViewModel maps it to `UiState` and Compose recomposes only the changed list item.',
    ],
    starterCommands: [
      './gradlew assembleDebug',
      './gradlew testDebugUnitTest',
      './gradlew installDebug',
    ],
    folderTree: `app/src/main/java/com/example/app/
├── App.kt
├── di/AppModule.kt
├── data/
│   ├── local/{AppDatabase.kt,NoteDao.kt,NoteEntity.kt}
│   ├── remote/NotesApi.kt
│   └── repository/NotesRepository.kt
└── ui/
    ├── theme/
    └── notes/{NotesScreen.kt,NotesViewModel.kt}`,
    localLabPath: 'stack-atlas/android',
    docs: [
      { label: 'Jetpack Compose Docs', url: 'https://developer.android.com/compose' },
      { label: 'Room Persistence Docs', url: 'https://developer.android.com/training/data-storage/room' },
      { label: 'Ktor Client Docs', url: 'https://ktor.io/docs/' },
    ],
    tags: ['android', 'kotlin', 'jetpack-compose', 'room', 'hilt', 'ktor', 'sqlite', 'coroutines', 'mobile', 'native'],
    scores: {
      dx: 4,
      performance: 5,
      scalability: 5,
      opsSimplicity: 4,
      ecosystem: 5,
    },
  },
  {
    id: 'android-offline-sync',
    refCode: 'M02',
    name: 'Android Offline-First Sync: Compose + Room + WorkManager + REST/gRPC',
    tagline: 'Resilient local-first Android architecture that never loses a write on flaky networks.',
    category: 'mobile',
    scale: ['startup', 'enterprise'],
    difficulty: 'advanced',
    offline: 'full',
    cost: 'low-vps',
    primaryLanguages: ['Kotlin', 'SQL', 'Protobuf'],
    pipeline: 'Compose UI -> Room (Single Source of Truth + Outbox) -> WorkManager Sync Worker -> Idempotent REST/gRPC API',
    summary:
      'Treats the local Room SQLite database as the sole source of truth for the UI. Every user mutation writes immediately to Room alongside a durable sync-outbox record with an idempotency key; Jetpack WorkManager reliably drains the outbox and pulls delta checkpoints over REST or gRPC whenever network and battery constraints allow—surviving app kills and device reboots.',
    bestFor: [
      'Field service, logistics, warehouse scanning, and rural healthcare Android apps',
      'Note-taking, habit tracking, and personal finance apps used on flights or subways',
      'Point-of-sale (POS) terminals that must stay operational during ISP outages',
      'Battery-conscious apps that batch telemetry instead of polling aggressively',
    ],
    chooseBecause:
      'UI interactions feel instantaneous (0ms network wait) and WorkManager guarantees eventual delivery with exponential backoff, network constraints, and reboot persistence.',
    switchWhen:
      'Your domain requires strict real-time server arbitration on every click (e.g., high-frequency trading or seat reservation locking) where optimistic offline writes cause constant conflicts.',
    avoidIf:
      'Your app is thin online-only content browsing; implementing delta cursors, conflict resolution, and outbox queues adds real engineering overhead you do not need.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'Jetpack Compose + Material 3 + Sync Status Badges',
        why: 'Reads strictly from local Room `Flow` streams and surfaces pending/conflict states transparently.',
      },
      {
        role: 'Database / Storage',
        tech: 'Room SQLite (Domain Tables + `SyncOutbox` + `SyncCursor` Tables)',
        why: 'Atomic local transactions ensure domain mutations and queued sync ops never diverge.',
      },
      {
        role: 'Cache / Queue',
        tech: 'Jetpack WorkManager (`UniqueWork` + `NetworkType.CONNECTED` + Backoff)',
        why: 'OS-managed durable job scheduler that persists across process death and respects Doze mode.',
      },
      {
        role: 'Server / API',
        tech: 'gRPC-Kotlin (Protobuf) or Idempotent REST Delta Endpoints (`ETag` / Cursor)',
        why: 'Compact binary payloads over HTTP/2 with `Idempotency-Key` headers prevent duplicate server writes on retries.',
      },
      {
        role: 'Auth / Security',
        tech: 'OAuth2 Refresh Token Interceptor + SQLCipher (Optional DB Encryption)',
        why: 'Refreshes expired tokens seamlessly in background workers and protects sensitive offline records at rest.',
      },
    ],
    requestTrace: [
      'Field technician submits an inspection form while offline; Repository writes the `InspectionEntity` and a `PendingMutation(uuid, payload)` to Room in a single `@Transaction`.',
      'Room’s `Flow` updates Compose immediately, showing the saved inspection with a "Pending Sync" badge.',
      'Repository enqueues `OneTimeWorkRequest` (`ExistingWorkPolicy.APPEND_OR_REPLACE`) on WorkManager requiring `NetworkType.CONNECTED`.',
      'Hours later when LTE reconnects, `SyncWorker` reads the outbox in FIFO order, sends idempotent gRPC/REST calls, applies server delta changes (`sinceCursor`), and marks rows synced.',
    ],
    starterCommands: [
      './gradlew :sync:testDebugUnitTest',
      'adb shell dumpsys jobscheduler | grep com.example.offlineapp',
      './gradlew assembleRelease',
    ],
    folderTree: `app/src/main/java/com/example/offlineapp/
├── data/
│   ├── local/
│   │   ├── AppDatabase.kt
│   │   ├── outbox/{OutboxEntity.kt,OutboxDao.kt}
│   │   └── inspection/InspectionDao.kt
│   ├── remote/SyncGrpcClient.kt
│   └── sync/{SyncWorker.kt,ConflictResolver.kt,SyncManager.kt}
└── ui/inspection/InspectionScreen.kt`,
    docs: [
      { label: 'Android Offline-First Guide', url: 'https://developer.android.com/topic/architecture/data-layer/offline-first' },
      { label: 'WorkManager Documentation', url: 'https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started' },
      { label: 'gRPC Kotlin Docs', url: 'https://grpc.io/docs/languages/kotlin/' },
    ],
    tags: ['android', 'offline-first', 'workmanager', 'room', 'sync', 'outbox', 'grpc', 'kotlin', 'compose', 'local-first'],
    scores: {
      dx: 3,
      performance: 5,
      scalability: 5,
      opsSimplicity: 3,
      ecosystem: 5,
    },
  },
  {
    id: 'react-native-expo-ts',
    refCode: 'M03',
    name: 'React Native + Expo + TypeScript + TanStack Query + NativeWind',
    tagline: 'Cross-platform iOS & Android delivery for React/TypeScript teams with native ergonomics.',
    category: 'mobile',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'partial',
    cost: 'managed-usage',
    primaryLanguages: ['TypeScript', 'TSX'],
    pipeline: 'Expo Router + React Native (New Architecture) -> TanStack Query -> REST/tRPC API -> EAS Build & OTA Updates',
    summary:
      'Expo (with Prebuild / Continuous Native Generation and React Native’s Fabric/TurboModules New Architecture) removes the historic pain of managing Xcode and Gradle boilerplate by hand. React developers share TypeScript schemas, TanStack Query hooks, and Tailwind utility styling (NativeWind) across iOS, Android, and Web while shipping instant JS bugfixes via EAS Update.',
    bestFor: [
      'Consumer and B2B startups targeting iOS and Android simultaneously with one TypeScript team',
      'Companies sharing API clients, Zod schemas, and business logic with a React web app',
      'Apps needing rapid over-the-air (OTA) JS hotfixes between App Store review cycles',
      'Social, marketplace, fintech, and productivity apps built around standard native controls',
    ],
    chooseBecause:
      'You ship genuine native UI views on both iOS and Android using the world’s largest frontend ecosystem, with Expo EAS automating signing, builds, and store submissions.',
    switchWhen:
      'Your app requires heavy custom 60–120fps Skia/Canvas rendering, low-latency audio DSP, or continuous cutting-edge platform SDKs that need extensive Swift/Kotlin native modules.',
    avoidIf:
      'You have zero web/React background and want pixel-identical custom-drawn UI across platforms (Flutter is often simpler in that case).',
    layers: [
      {
        role: 'Client / UI',
        tech: 'React Native (New Architecture / Hermes) + Expo Router + NativeWind',
        why: 'Compiles TypeScript to Hermes bytecode driving native iOS/Android views with file-based deep-link routing.',
      },
      {
        role: 'Cache / Queue',
        tech: 'TanStack Query + AsyncStorage / MMKV Persister',
        why: 'Manages server cache invalidation, retries, optimistic updates, and offline read persistence.',
      },
      {
        role: 'Database / Storage',
        tech: 'Expo SQLite / MMKV + Expo SecureStore',
        why: 'Fast synchronous key-value storage (`MMKV`) and Keychain/Keystore-backed token storage.',
      },
      {
        role: 'Server / API',
        tech: 'External REST / GraphQL / tRPC Backend via `fetch`',
        why: 'Decoupled backend API shared cleanly with web clients using shared TypeScript contracts.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Expo Application Services (EAS Build, Submit & OTA Update)',
        why: 'Cloud iOS/Android binary builds without maintaining local macOS CI runners plus fast OTA patches.',
      },
    ],
    requestTrace: [
      'User taps "Book Slot" in an Expo Router screen; `useMutation` optimistically marks the slot reserved in TanStack Query cache.',
      'Client attaches the Bearer token read from `expo-secure-store` and sends `POST /api/bookings` over HTTPS.',
      'Backend validates availability in PostgreSQL and returns the confirmed booking JSON.',
      'On settlement, TanStack Query invalidates `["bookings"]` and persists the refreshed snapshot to MMKV for instant cold launches.',
    ],
    starterCommands: [
      'npx create-expo-app@latest my-mobile-app --template default@sdk-52',
      'cd my-mobile-app && npx expo install @tanstack/react-query expo-secure-store',
      'npx expo start',
    ],
    folderTree: `my-mobile-app/
├── app.json
├── package.json
├── app/
│   ├── _layout.tsx
│   ├── (tabs)/{index.tsx,profile.tsx}
│   └── item/[id].tsx
├── components/
└── lib/{api.ts,queryClient.ts,auth.ts}`,
    docs: [
      { label: 'Expo Documentation', url: 'https://docs.expo.dev/' },
      { label: 'React Native Docs', url: 'https://reactnative.dev/docs/getting-started' },
      { label: 'TanStack Query Docs', url: 'https://tanstack.com/query/latest/docs/framework/react/overview' },
    ],
    tags: ['react-native', 'expo', 'typescript', 'ios', 'android', 'cross-platform', 'tanstack-query', 'nativewind', 'mobile'],
    scores: {
      dx: 5,
      performance: 4,
      scalability: 4,
      opsSimplicity: 4,
      ecosystem: 5,
    },
  },
  {
    id: 'flutter-riverpod-drift',
    refCode: 'M04',
    name: 'Flutter + Dart + Riverpod + Drift (SQLite)',
    tagline: 'Single-codebase Impeller-rendered UI with compile-safe reactive state and SQLite.',
    category: 'mobile',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'full',
    cost: 'free-tier',
    primaryLanguages: ['Dart', 'SQL'],
    pipeline: 'Flutter Widgets (Impeller GPU) -> Riverpod Providers -> Drift Reactive SQLite + Dio HTTP -> iOS/Android/Desktop',
    summary:
      'Flutter compiles Dart ahead-of-time (AOT) to native ARM machine code and renders every pixel through its Impeller graphics engine, delivering consistent 60–120fps animations across iOS and Android without OEM widget discrepancies. Riverpod provides compile-safe dependency injection and async state, while Drift turns SQLite into type-safe reactive Dart streams.',
    bestFor: [
      'Brand-heavy consumer apps requiring custom animations and identical visuals on iOS & Android',
      'Offline-capable mobile + tablet + desktop apps built from a single codebase',
      'Teams without existing React baggage who want a cohesive, strongly typed SDK',
      'Fintech, banking, and travel apps needing predictable frame pacing on older Android devices',
    ],
    chooseBecause:
      'Sub-second stateful Hot Reload, zero OEM styling divergence, rock-solid AOT performance, and Drift’s SQL-to-Dart codegen make building offline-capable multi-platform apps remarkably consistent.',
    switchWhen:
      'Your app must strictly match every subtle native iOS/Android OS control update automatically or needs deep code sharing with a TypeScript web frontend.',
    avoidIf:
      'You are building a public SEO-driven website (Flutter Web is suited for app-like canvases, not content websites) or your team strongly refuses to learn Dart.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'Flutter (Impeller Engine) + GoRouter + Material 3 / Cupertino Widgets',
        why: 'Direct GPU rendering eliminates JS-to-native bridge bottlenecks and shader compilation jank.',
      },
      {
        role: 'Server / API',
        tech: 'Dio HTTP Client + Freezed / `json_serializable`',
        why: 'Interceptors for auth token refresh, request cancellation, and immutable typed API models.',
      },
      {
        role: 'ORM / Driver',
        tech: 'Drift (Reactive SQLite Persistence for Dart)',
        why: 'Compile-time checked SQL queries, schema migrations, and auto-updating `Stream<List<Row>>` queries.',
      },
      {
        role: 'Database / Storage',
        tech: 'On-Device SQLite (via `sqlite3_flutter_libs`) + `flutter_secure_storage`',
        why: 'Full relational querying offline with Keychain/Keystore protection for credentials.',
      },
      {
        role: 'Observability',
        tech: 'Flutter DevTools + Sentry Flutter SDK',
        why: 'Frame raster/UI profiler, widget rebuild inspector, and symbolicated native/Dart crash reporting.',
      },
    ],
    requestTrace: [
      'User adds an expense in a Flutter widget; widget calls `ref.read(expenseControllerProvider.notifier).add(draft)`.',
      'Riverpod `AsyncNotifier` writes the row into Drift’s local SQLite database and triggers a background `Dio` POST to the backend.',
      'Drift immediately emits the new row on its `watchExpenses()` stream, updating `StreamProvider` dependents.',
      'Flutter rebuilds only the listening `ConsumerWidget` subtree and Impeller rasterizes the next frame at 120fps.',
    ],
    starterCommands: [
      'flutter create my_flutter_app && cd my_flutter_app',
      'flutter pub add flutter_riverpod riverpod_annotation drift drift_flutter dio go_router && flutter pub add -d build_runner drift_dev riverpod_generator',
      'dart run build_runner build --delete-conflicting-outputs && flutter run',
    ],
    folderTree: `my_flutter_app/
├── pubspec.yaml
└── lib/
    ├── main.dart
    ├── router.dart
    ├── data/
    │   ├── local/app_database.dart
    │   └── remote/api_client.dart
    └── features/
        └── expenses/{expense_controller.dart,expenses_screen.dart}`,
    docs: [
      { label: 'Flutter Documentation', url: 'https://docs.flutter.dev/' },
      { label: 'Riverpod Documentation', url: 'https://riverpod.dev/docs/introduction/getting_started' },
      { label: 'Drift Documentation', url: 'https://drift.simonbinder.eu/docs/' },
    ],
    tags: ['flutter', 'dart', 'riverpod', 'drift', 'sqlite', 'cross-platform', 'ios', 'android', 'offline', 'mobile'],
    scores: {
      dx: 5,
      performance: 5,
      scalability: 4,
      opsSimplicity: 4,
      ecosystem: 4,
    },
  },
  {
    id: 'kmp-compose-sqldelight',
    refCode: 'M05',
    name: 'Kotlin Multiplatform (KMP) + Compose Multiplatform + SQLDelight',
    tagline: 'Share 100% Kotlin business logic, networking, SQLite, and optionally UI across Android, iOS & Desktop.',
    category: 'mobile',
    scale: ['startup', 'enterprise'],
    difficulty: 'advanced',
    offline: 'full',
    cost: 'free-tier',
    primaryLanguages: ['Kotlin', 'SQL', 'Swift'],
    pipeline: 'Compose Multiplatform (or SwiftUI/Compose) -> Shared Kotlin Domain/Ktor -> SQLDelight SQLite -> Android ART + iOS Native',
    summary:
      'Kotlin Multiplatform compiles shared Kotlin code to JVM bytecode on Android and native LLVM binaries (XCFramework) on iOS, letting teams share repositories, Ktor networking, and SQLDelight databases—and optionally share UI via Compose Multiplatform—without sacrificing native interop or locking out SwiftUI where platform-native feel matters most.',
    bestFor: [
      'Android-strong engineering orgs expanding to iOS without doubling business-logic maintenance',
      'Apps with complex offline sync, cryptography, or domain rules that must behave identically on iOS & Android',
      'Enterprises incrementally adopting shared logic inside existing native SwiftUI and Jetpack Compose apps',
      'Multi-device products targeting Android, iOS, and JVM Desktop from one Gradle project',
    ],
    chooseBecause:
      'Unlike all-or-nothing cross-platform frameworks, KMP lets you share exactly what you want—pure data/domain logic with native SwiftUI, or full UI with Compose Multiplatform—with zero VM bridge overhead.',
    switchWhen:
      'Your team consists purely of TypeScript web engineers (Expo is faster to ramp) or you need massive third-party UI plugin availability on day one.',
    avoidIf:
      'You have no Gradle/Kotlin expertise and no macOS build environment for compiling and debugging iOS XCFrameworks.',
    layers: [
      {
        role: 'Client / UI',
        tech: 'Compose Multiplatform (`commonMain`) or Native Jetpack Compose + SwiftUI',
        why: 'Flexible UI strategy: share Compose screens across platforms or drop down to native SwiftUI per screen.',
      },
      {
        role: 'Server / API',
        tech: 'Ktor Client (`OkHttp` on Android, `Darwin` on iOS) + `kotlinx.serialization`',
        why: 'Single multiplatform networking layer delegating to each OS’s native TLS and HTTP stack.',
      },
      {
        role: 'ORM / Driver',
        tech: 'SQLDelight (or Room KMP) + Coroutines Flow',
        why: 'Generates type-safe Kotlin APIs directly from `.sq` SQL files verified at compile time.',
      },
      {
        role: 'Database / Storage',
        tech: 'Native SQLite Drivers (`AndroidSqliteDriver` / `NativeSqliteDriver`)',
        why: 'Zero-overhead local relational storage with identical queries on Android and iOS.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Gradle KMP + SKIE (Swift Interop) + Native App Store / Play Store Builds',
        why: 'SKIE upgrades Kotlin `Flow` and `sealed class` exports into idiomatic Swift `AsyncSequence` and enums.',
      },
    ],
    requestTrace: [
      'User triggers a sync action in Compose Multiplatform (or SwiftUI calling the shared KMP `ViewModel`).',
      'Shared Kotlin repository invokes Ktor Client, which executes via OkHttp on Android or NSURLSession (`Darwin`) on iOS.',
      'Response JSON deserializes via `kotlinx.serialization` and writes into the SQLDelight `.sq` query inside a transaction.',
      'SQLDelight emits the updated `Flow` (bridged as `AsyncSequence` on iOS if using SwiftUI), updating the rendered list cleanly.',
    ],
    starterCommands: [
      './gradlew :composeApp:assembleDebug',
      './gradlew :shared:allTests',
      './gradlew :composeApp:run',
    ],
    folderTree: `my-kmp-app/
├── settings.gradle.kts
├── composeApp/
│   └── src/
│       ├── commonMain/kotlin/{App.kt,data/,ui/}
│       ├── commonMain/sqldelight/AppDb.sq
│       ├── androidMain/kotlin/
│       └── iosMain/kotlin/
└── iosApp/iosApp.xcodeproj`,
    docs: [
      { label: 'Kotlin Multiplatform Docs', url: 'https://kotlinlang.org/docs/multiplatform.html' },
      { label: 'Compose Multiplatform Guide', url: 'https://www.jetbrains.com/help/kotlin-multiplatform-dev/compose-multiplatform-getting-started.html' },
      { label: 'SQLDelight Documentation', url: 'https://sqldelight.github.io/sqldelight/latest/' },
    ],
    tags: ['kmp', 'kotlin', 'compose-multiplatform', 'sqldelight', 'ktor', 'android', 'ios', 'mobile', 'native'],
    scores: {
      dx: 4,
      performance: 5,
      scalability: 5,
      opsSimplicity: 3,
      ecosystem: 4,
    },
  },

  // =========================================================================
  // CATEGORY: BACKEND (B01–B06)
  // =========================================================================
  {
    id: 'go-chi-sqlc-postgres',
    refCode: 'B01',
    name: 'Go net/http + Chi + sqlc + PostgreSQL',
    tagline: 'Boringly fast, single-binary Go services with compile-time verified raw SQL.',
    category: 'backend',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'online-only',
    cost: 'low-vps',
    primaryLanguages: ['Go', 'SQL'],
    pipeline: 'Go `net/http` + Chi Middleware -> `sqlc` Generated Queries + `pgx/v5` -> PostgreSQL -> Static Scratch Docker Binary',
    summary:
      'Idiomatic Go backend architecture built directly on the standard library `net/http` with Chi for composable middleware and routing, `pgx/v5` for high-throughput PostgreSQL pooling, and `sqlc` to compile hand-written SQL queries into type-safe Go methods. Deploys as a 15MB static binary with tiny RAM usage and rock-solid goroutine concurrency.',
    bestFor: [
      'High-throughput REST/gRPC APIs, webhooks, payment gateways, and developer infrastructure',
      'Microservices and platform backends where low memory footprint and fast cold starts matter',
      'Teams that prefer explicit SQL over ORM magic and long-term codebase readability',
      'Concurrent I/O workloads (fan-out aggregators, stream processors, proxies)',
    ],
    chooseBecause:
      'Go compiles in seconds to a single static binary, handles tens of thousands of concurrent requests on a $5 VPS, and `sqlc` guarantees your real PostgreSQL SQL matches your Go types.',
    switchWhen:
      'You are building an AI/ML inference server tightly coupled to Python libraries or want rapid HTML-first CRUD scaffolding with an auto-generated admin panel.',
    avoidIf:
      'Your domain heavily relies on dynamic runtime query construction across dozens of optional filters (where an expression builder or ORM may be cleaner than static `sqlc` files).',
    layers: [
      {
        role: 'Server / API',
        tech: 'Go 1.23+ `net/http` + `go-chi/chi` + Standard `log/slog`',
        why: 'Zero-reflection stdlib HTTP router with clean context cancellation and idiomatic middleware chains.',
      },
      {
        role: 'Auth / Security',
        tech: 'JWT / PASETO or Session Middleware + `golang.org/x/crypto`',
        why: 'Explicit per-route middleware verifying auth claims and propagating `context.Context` timeouts.',
      },
      {
        role: 'ORM / Driver',
        tech: '`sqlc` Codegen + `jackc/pgx/v5` Pool + Goose/Atlas Migrations',
        why: 'Writes real PostgreSQL syntax (CTEs, window functions, `ON CONFLICT`) with zero ORM runtime overhead.',
      },
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL 16+ (Primary Relational Store)',
        why: 'Native binary protocol support via `pgx` delivers maximum throughput and clean prepared statements.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Distroless / Scratch Docker Image on Fly.io, Cloud Run, or Kubernetes',
        why: 'Minimal attack surface (~15MB image) with sub-50ms container startup and predictable garbage collection.',
      },
      {
        role: 'Observability',
        tech: 'OpenTelemetry Go SDK + Prometheus `/metrics` + `pprof`',
        why: 'Built-in CPU/heap profiling (`pprof`) makes tracking down tail latency or goroutine leaks trivial.',
      },
    ],
    requestTrace: [
      'Incoming `POST /v1/orders` hits Go `net/http`, passing through Chi’s RequestID, Timeout, Structured Logger, and Auth middlewares.',
      'Handler decodes JSON into a strict request struct, validates invariants, and begins a `pgx` transaction bound to `r.Context()`.',
      'Generated `sqlc` methods execute parameterized `INSERT INTO orders` and `UPDATE inventory` statements over the binary Postgres wire protocol.',
      'Transaction commits and the handler writes a `201 Created` JSON payload; if the client disconnects mid-flight, `ctx.Done()` cancels the DB query automatically.',
    ],
    starterCommands: [
      'mkdir my-go-api && cd my-go-api && go mod init github.com/acme/my-go-api',
      'go get github.com/go-chi/chi/v5 github.com/jackc/pgx/v5',
      'sqlc generate && go run ./cmd/api',
    ],
    folderTree: `my-go-api/
├── go.mod
├── sqlc.yaml
├── cmd/api/main.go
├── internal/
│   ├── http/{router.go,middleware.go,orders_handler.go}
│   ├── service/orders.go
│   └── db/{queries.sql.go,models.go}
└── db/
    ├── migrations/001_init.sql
    └── queries/orders.sql`,
    docs: [
      { label: 'Go Documentation', url: 'https://go.dev/doc/' },
      { label: 'Chi Router Docs', url: 'https://go-chi.io/' },
      { label: 'sqlc Documentation', url: 'https://docs.sqlc.dev/en/latest/' },
    ],
    tags: ['go', 'golang', 'chi', 'sqlc', 'pgx', 'postgresql', 'api', 'backend', 'microservices', 'high-performance'],
    scores: {
      dx: 4,
      performance: 5,
      scalability: 5,
      opsSimplicity: 5,
      ecosystem: 5,
    },
  },
  {
    id: 'rust-axum-sqlx-postgres',
    refCode: 'B02',
    name: 'Rust Axum + SQLx + Tokio + PostgreSQL',
    tagline: 'Zero-GC, memory-safe backend with compile-time live SQL verification and razor-sharp p99 latency.',
    category: 'backend',
    scale: ['startup', 'enterprise'],
    difficulty: 'advanced',
    offline: 'online-only',
    cost: 'low-vps',
    primaryLanguages: ['Rust', 'SQL'],
    pipeline: 'Tokio Async Runtime -> Axum/Tower Extractors -> SQLx Compile-Checked Queries -> PostgreSQL -> Single Native Binary',
    summary:
      'Axum builds on Tokio and Tower to deliver ergonomic, strongly typed HTTP routing where extractors validate paths, headers, auth claims, and JSON payloads before your handler even runs. SQLx checks your raw SQL queries directly against a live PostgreSQL schema (or offline `.sqlx` metadata) at compile time, yielding C-level performance with zero GC pauses.',
    bestFor: [
      'Latency-critical APIs, financial ledgers, proxies, game backends, and ingestion pipelines',
      'Compute-intensive services where Rust’s zero-cost abstractions cut cloud bills dramatically',
      'Security-sensitive systems demanding memory safety and exhaustive error handling',
      'High-concurrency WebSocket/gRPC gateways needing tiny, predictable RAM usage',
    ],
    chooseBecause:
      'If it compiles, your JSON schemas, error paths, thread safety, and SQL column nullability are all verified before deployment—and p99 latency stays flat under extreme load.',
    switchWhen:
      'You are prototyping a fast-changing early-stage CRUD product where Rust compile times and borrow-checker ergonomics slow down daily iteration compared to Go or TypeScript.',
    avoidIf:
      'Your team has tight delivery deadlines and no prior Rust experience; ramp-up time for async lifetimes and Tower traits is non-trivial.',
    layers: [
      {
        role: 'Server / API',
        tech: 'Axum + Tower HTTP Middleware + Tokio Async Runtime',
        why: 'Composable middleware (CORS, compression, rate limits, tracing) with type-safe request extractors.',
      },
      {
        role: 'Auth / Security',
        tech: 'Custom Axum `FromRequestParts` Auth Extractors + Argon2 + `secrecy`',
        why: 'Impossible to forget authentication on protected handlers when the handler signature requires `CurrentUser`.',
      },
      {
        role: 'ORM / Driver',
        tech: 'SQLx (`query_as!` compile-time checked macros) + SQLx Migrations',
        why: 'Async pure-Rust Postgres driver that catches SQL syntax and column type mismatches during `cargo check`.',
      },
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL 16+ with `PgPool` Connection Pooling',
        why: 'Full transactional guarantees paired with Rust’s strict `Option<T>` mapping for nullable columns.',
      },
      {
        role: 'Observability',
        tech: '`tracing` + `tracing-subscriber` + OpenTelemetry Export',
        why: 'Structured, span-aware async diagnostics that correlate logs across Tokio tasks automatically.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Musl/Distroless Docker Binary on Fly.io, Bare Metal, or Kubernetes',
        why: 'Sub-20MB image consuming ~10–30MB RAM at idle with zero garbage-collection pauses.',
      },
    ],
    requestTrace: [
      'Tokio accepts the TCP/TLS connection and Tower middleware opens a structured `tracing` span with request ID and timeout.',
      'Axum runs extractors: `AuthUser` validates the bearer token, `State(pool)` injects the `PgPool`, and `Json<CreateTransfer>` deserializes via `serde`.',
      'Handler executes `sqlx::query_as!` inside a `pool.begin().await?` transaction, returning strongly typed `Result<impl IntoResponse, AppError>`.',
      'Transaction commits and Axum serializes the response; any `?` error converts cleanly into a structured HTTP problem payload.',
    ],
    starterCommands: [
      'cargo new my-rust-api && cd my-rust-api && cargo add axum tokio --features tokio/full && cargo add sqlx --features sqlx/runtime-tokio,sqlx/postgres,sqlx/macros,sqlx/uuid && cargo add serde --features serde/derive',
      'cargo install sqlx-cli --no-default-features --features postgres && sqlx migrate run',
      'cargo run',
    ],
    folderTree: `my-rust-api/
├── Cargo.toml
├── migrations/20260101_init.sql
└── src/
    ├── main.rs
    ├── config.rs
    ├── error.rs
    ├── routes/{mod.rs,transfers.rs}
    └── db/mod.rs`,
    docs: [
      { label: 'Axum Documentation', url: 'https://docs.rs/axum/latest/axum/' },
      { label: 'SQLx Documentation', url: 'https://docs.rs/sqlx/latest/sqlx/' },
      { label: 'Tokio Tutorial', url: 'https://tokio.rs/tokio/tutorial' },
    ],
    tags: ['rust', 'axum', 'sqlx', 'tokio', 'postgresql', 'backend', 'api', 'low-latency', 'systems', 'type-safe'],
    scores: {
      dx: 3,
      performance: 5,
      scalability: 5,
      opsSimplicity: 4,
      ecosystem: 4,
    },
  },
  {
    id: 'python-fastapi-postgres',
    refCode: 'B03',
    name: 'Python FastAPI + Pydantic v2 + SQLAlchemy + PostgreSQL',
    tagline: 'Auto-documented async Python APIs tailor-made for data, AI/LLM, and rapid service delivery.',
    category: 'backend',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'beginner',
    offline: 'online-only',
    cost: 'low-vps',
    primaryLanguages: ['Python', 'SQL'],
    pipeline: 'Uvicorn/Gunicorn ASGI -> FastAPI + Pydantic v2 -> Async SQLAlchemy 2.0 + Alembic -> PostgreSQL',
    summary:
      'FastAPI turns standard Python type hints into Rust-accelerated Pydantic v2 request/response validation, dependency injection, and interactive OpenAPI/Swagger documentation automatically. Combined with SQLAlchemy 2.0 async sessions and Alembic migrations, it is the premier backend choice for AI-enabled products, data platforms, and Python-first engineering teams.',
    bestFor: [
      'AI/LLM orchestration backends, RAG APIs, and ML model-serving microservices',
      'Clean JSON REST APIs powering React/Vue SPAs or mobile apps',
      'Data engineering APIs bridging PostgreSQL, Pandas/Polars, and external webhooks',
      'Startups wanting instant interactive API docs (`/docs`) and fast developer onboarding',
    ],
    chooseBecause:
      'Pydantic v2 validation, dependency injection, automatic OpenAPI schemas, and direct access to Python’s unrivaled AI/data ecosystem make it effortless to ship reliable APIs fast.',
    switchWhen:
      'Raw single-core CPU throughput, ultra-tight memory budgets, or hundreds of thousands of persistent WebSockets dominate your bottlenecks (prefer Go, Rust, or Elixir).',
    avoidIf:
      'You accidentally block the `asyncio` event loop with synchronous DB drivers or heavy CPU loops without offloading them to threadpools or Celery/ARQ workers.',
    layers: [
      {
        role: 'Server / API',
        tech: 'FastAPI (Starlette ASGI) + Pydantic v2 + Uvicorn',
        why: 'Rust-backed schema parsing (`pydantic-core`), automatic OpenAPI 3.1 generation, and clean `Depends()` DI.',
      },
      {
        role: 'Auth / Security',
        tech: 'OAuth2/JWT or Session Dependencies + `pwdlib` (Argon2)',
        why: 'Composable `Depends(get_current_user)` enforces auth and scopes explicitly per route.',
      },
      {
        role: 'ORM / Driver',
        tech: 'SQLAlchemy 2.0 (Async) + `asyncpg` / `psycopg` + Alembic Migrations',
        why: 'Typed `Mapped[T]` declarative models with full SQL power and versioned schema migrations.',
      },
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL 16+ (with `pgvector` for AI embeddings when needed)',
        why: 'Combines relational integrity with vector similarity search in a single operational database.',
      },
      {
        role: 'Cache / Queue',
        tech: 'Redis + ARQ / Celery (for async LLM & heavy background tasks)',
        why: 'Keeps HTTP response times snappy by offloading slow inference, scraping, or email work.',
      },
      {
        role: 'Runtime / Hosting',
        tech: '`uv` + Multi-Worker Uvicorn Docker Image on Fly.io / Render / Cloud Run',
        why: 'Fast reproducible Python builds via `uv` and straightforward horizontal scaling.',
      },
    ],
    requestTrace: [
      'Client sends `POST /v1/items` with JSON body and Bearer token to Uvicorn ASGI worker.',
      'FastAPI resolves `Depends(get_current_user)` and `Depends(get_db)` while Pydantic v2 validates and coerces the payload in Rust.',
      'Async route handler executes a SQLAlchemy 2.0 `session.add()` + `await session.commit()` over `asyncpg` to PostgreSQL.',
      'FastAPI serializes the ORM object through the `response_model` Pydantic schema, guaranteeing no internal columns leak, and returns `201 Created`.',
    ],
    starterCommands: [
      'uv init my-fastapi && cd my-fastapi && uv add fastapi[standard] sqlalchemy[asyncio] asyncpg alembic pydantic-settings',
      'uv run alembic init migrations',
      'uv run fastapi dev app/main.py',
    ],
    folderTree: `my-fastapi/
├── pyproject.toml
├── alembic.ini
├── migrations/versions/
└── app/
    ├── main.py
    ├── config.py
    ├── db/{session.py,models.py}
    ├── schemas/items.py
    └── routers/items.py`,
    localLabPath: 'stack-atlas/api',
    docs: [
      { label: 'FastAPI Documentation', url: 'https://fastapi.tiangolo.com/' },
      { label: 'Pydantic v2 Docs', url: 'https://docs.pydantic.dev/latest/' },
      { label: 'SQLAlchemy 2.0 Docs', url: 'https://docs.sqlalchemy.org/en/20/' },
    ],
    tags: ['python', 'fastapi', 'pydantic', 'sqlalchemy', 'alembic', 'postgresql', 'rest', 'openapi', 'ai', 'backend'],
    scores: {
      dx: 5,
      performance: 3,
      scalability: 4,
      opsSimplicity: 4,
      ecosystem: 5,
    },
  },
  {
    id: 'node-hono-drizzle-postgres',
    refCode: 'B04',
    name: 'Node.js / Bun + Hono + TypeScript + Zod + Drizzle',
    tagline: 'Ultra-lightweight Web Standards TypeScript API portable across Node, Bun, and Edge.',
    category: 'backend',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'beginner',
    offline: 'online-only',
    cost: 'low-vps',
    primaryLanguages: ['TypeScript', 'SQL'],
    pipeline: 'Node.js 22 / Bun -> Hono Router + Zod Validator -> Drizzle ORM -> PostgreSQL -> Docker / Edge',
    summary:
      'Replaces aging Express boilerplate with Hono—a tiny, Web Standards (`Request`/`Response`) framework that runs identically on Node.js, Bun, Deno, and Cloudflare Workers. Combined with Zod runtime validation, Drizzle ORM, and Hono’s typed RPC client (`hc`), frontend and backend stay 100% type-synchronized with minimal abstraction overhead.',
    bestFor: [
      'Full-stack TypeScript monorepos sharing types between web/mobile clients and backend APIs',
      'Lean BFFs (Backends for Frontends), webhook receivers, and SaaS REST APIs',
      'Teams migrating away from Express.js to modern async TypeScript with OpenAPI support',
      'Portable APIs that may start on a VPS and later move selected routes to Edge workers',
    ],
    chooseBecause:
      'Hono is fast, tiny, standards-based, has first-class TypeScript inference, and pairs naturally with Zod and Drizzle for a clean, zero-magic TypeScript backend.',
    switchWhen:
      'You need heavy multi-threaded CPU computation (image/video encoding, ML) or strict enterprise DI/Spring-style conventions across hundreds of engineers.',
    avoidIf:
      'Your backend needs deep Python ML libraries or deterministic microsecond p99 tail latency under heavy allocation.',
    layers: [
      {
        role: 'Server / API',
        tech: 'Hono (`@hono/zod-openapi` / `@hono/zod-validator`) on Node.js 22 or Bun',
        why: 'Fast RegExpRouter, built-in CORS/JWT/Logger middleware, and typed RPC/OpenAPI export.',
      },
      {
        role: 'Auth / Security',
        tech: 'Better Auth / Signed Session Cookies or JWT Middleware + Helmet-style Secure Headers',
        why: 'Runs cleanly as Hono middleware with typed `c.get("user")` context variables.',
      },
      {
        role: 'ORM / Driver',
        tech: 'Drizzle ORM + `postgres` / `pg` Pool + Drizzle Kit',
        why: 'Lightweight SQL query builder with zero codegen lag and straightforward Postgres migrations.',
      },
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL 16+ (Primary DB) + S3/R2 Presigned Uploads',
        why: 'ACID relational store while large binary files upload straight from clients to object storage.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Docker (Node.js 22 / Bun) on Fly.io, Railway, VPS, or Cloudflare Workers',
        why: 'Web Standards `fetch` handler avoids runtime lock-in across containers and serverless edge.',
      },
      {
        role: 'Observability',
        tech: 'Pino Structured JSON Logs + OpenTelemetry Node SDK',
        why: 'Low-overhead JSON request logging with trace correlation across DB and downstream calls.',
      },
    ],
    requestTrace: [
      'Client sends `POST /api/projects` with JSON payload; Hono matches the route in O(1) via its compiled trie/RegExp router.',
      'Auth middleware verifies the session/JWT and sets `c.set("user", user)`; `@hono/zod-validator` parses and validates the body.',
      'Route handler executes `db.insert(projects).values(...).returning()` through Drizzle and the Postgres connection pool.',
      'Handler returns `c.json({ data: project }, 201)`, matching the exported `AppType` consumed by the frontend RPC client.',
    ],
    starterCommands: [
      'npm create hono@latest my-hono-api -- --template nodejs',
      'cd my-hono-api && npm install zod @hono/zod-validator drizzle-orm postgres && npm install -D drizzle-kit',
      'npm run dev',
    ],
    folderTree: `my-hono-api/
├── package.json
├── drizzle.config.ts
└── src/
    ├── index.ts
    ├── app.ts
    ├── middleware/auth.ts
    ├── routes/projects.ts
    └── db/{index.ts,schema.ts}`,
    localLabPath: 'stack-atlas/node-api',
    docs: [
      { label: 'Hono Documentation', url: 'https://hono.dev/docs/' },
      { label: 'Zod Documentation', url: 'https://zod.dev/' },
      { label: 'Drizzle ORM Docs', url: 'https://orm.drizzle.team/docs/overview' },
    ],
    tags: ['nodejs', 'bun', 'hono', 'typescript', 'zod', 'drizzle', 'postgresql', 'rest', 'api', 'backend'],
    scores: {
      dx: 5,
      performance: 4,
      scalability: 4,
      opsSimplicity: 5,
      ecosystem: 5,
    },
  },
  {
    id: 'spring-boot-jooq-postgres',
    refCode: 'B05',
    name: 'Java / Kotlin Spring Boot 3 + JPA/jOOQ + PostgreSQL',
    tagline: 'Enterprise-proven JVM backend with Virtual Threads, mature security, and type-safe SQL.',
    category: 'backend',
    scale: ['startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'online-only',
    cost: 'enterprise-cloud',
    primaryLanguages: ['Java', 'Kotlin', 'SQL'],
    pipeline: 'Spring Boot 3 (Java 21 Virtual Threads) -> Spring Security -> Spring Data JPA / jOOQ -> PostgreSQL + Flyway',
    summary:
      'Modern Spring Boot 3 on Java 21+ (or Kotlin) combines Loom Virtual Threads for simple, high-concurrency blocking I/O with rock-solid Spring Security, Actuator observability, and Flyway migrations. Using Spring Data JPA for simple aggregates and jOOQ for complex analytical or reporting SQL gives enterprise teams unmatched long-term maintainability.',
    bestFor: [
      'Large multi-team enterprise platforms, banking cores, insurance, and B2B SaaS backends',
      'Systems requiring complex RBAC/OAuth2/OIDC security, audit logging, and strict SLAs',
      'High-throughput transactional APIs benefiting from JIT optimization and Virtual Threads',
      'Organizations with long 10+ year service lifecycles and strict compliance standards',
    ],
    chooseBecause:
      'Java 21 Virtual Threads deliver high concurrency without async-coloring complexity, the JVM ecosystem has battle-tested libraries for every enterprise protocol, and hiring experienced engineers is straightforward.',
    switchWhen:
      'You are running tiny scale-to-zero serverless functions where JVM memory overhead and cold-start times hurt economics (unless adopting GraalVM Native Image).',
    avoidIf:
      'You are a solo founder building a lightweight MVP where Spring’s annotations, Gradle/Maven setup, and memory baseline (~256–512MB) feel heavier than needed.',
    layers: [
      {
        role: 'Server / API',
        tech: 'Spring Boot 3 (Spring Web MVC + Java 21 Virtual Threads)',
        why: 'Simple synchronous controller code that scales to tens of thousands of concurrent I/O requests via Project Loom.',
      },
      {
        role: 'Auth / Security',
        tech: 'Spring Security 6 (OAuth2 Resource Server, OIDC, Method Security)',
        why: 'Industry-standard security filter chain with fine-grained `@PreAuthorize` authorization rules.',
      },
      {
        role: 'ORM / Driver',
        tech: 'Spring Data JPA (Hibernate 6) + jOOQ + Flyway Migrations',
        why: 'JPA accelerates standard CRUD aggregates while jOOQ provides type-safe DSL for complex PostgreSQL queries.',
      },
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL 16+ via HikariCP Connection Pool',
        why: 'HikariCP is the gold standard in low-latency JDBC connection pooling.',
      },
      {
        role: 'Observability',
        tech: 'Spring Boot Actuator + Micrometer + OpenTelemetry + Testcontainers',
        why: 'Out-of-the-box health probes, JVM metrics, distributed tracing, and real Postgres integration tests.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'JVM Container (Temurin 21) on Kubernetes, AWS ECS, or Cloud Run',
        why: 'Predictable sustained throughput under heavy load with mature APM tooling.',
      },
    ],
    requestTrace: [
      'HTTP request arrives at embedded Tomcat running on a Java 21 Virtual Thread and passes through Spring Security’s JWT/OIDC filter chain.',
      'Spring Web binds and validates the request DTO via Bean Validation (`@Valid`) and invokes the `@Service` bean.',
      'Inside `@Transactional`, the service executes a type-safe jOOQ query (or JPA repository save) over a HikariCP connection to PostgreSQL.',
      'Transaction commits, Micrometer records latency histograms and trace spans, and Jackson serializes the JSON response.',
    ],
    starterCommands: [
      'curl https://start.spring.io/starter.zip -d dependencies=web,security,data-jpa,jooq,postgresql,flyway,actuator -d javaVersion=21 -d name=billing-api -o billing-api.zip && unzip billing-api.zip -d billing-api',
      'cd billing-api && ./mvnw test',
      './mvnw spring-boot:run',
    ],
    folderTree: `billing-api/
├── pom.xml
└── src/
    ├── main/
    │   ├── java/com/acme/billing/
    │   │   ├── BillingApplication.java
    │   │   ├── config/SecurityConfig.java
    │   │   └── invoice/{InvoiceController.java,InvoiceService.java,InvoiceRepository.java}
    │   └── resources/
    │       ├── application.yml
    │       └── db/migration/V1__init.sql
    └── test/java/com/acme/billing/`,
    docs: [
      { label: 'Spring Boot Docs', url: 'https://docs.spring.io/spring-boot/' },
      { label: 'jOOQ Manual', url: 'https://www.jooq.org/doc/latest/manual/' },
      { label: 'PostgreSQL Documentation', url: 'https://www.postgresql.org/docs/' },
    ],
    tags: ['java', 'kotlin', 'spring-boot', 'jooq', 'jpa', 'postgresql', 'enterprise', 'jvm', 'virtual-threads', 'backend'],
    scores: {
      dx: 4,
      performance: 4,
      scalability: 5,
      opsSimplicity: 3,
      ecosystem: 5,
    },
  },
  {
    id: 'aspnet-efcore-postgres',
    refCode: 'B06',
    name: 'C# ASP.NET Core + EF Core + PostgreSQL',
    tagline: 'Blazing-fast cross-platform .NET APIs with LINQ, Minimal APIs, and first-class tooling.',
    category: 'backend',
    scale: ['solo', 'startup', 'enterprise'],
    difficulty: 'intermediate',
    offline: 'online-only',
    cost: 'low-vps',
    primaryLanguages: ['C#', 'SQL'],
    pipeline: 'Kestrel Web Server -> ASP.NET Core Minimal APIs -> EF Core + Npgsql -> PostgreSQL -> Linux Docker Container',
    summary:
      'Modern .NET 8/9 on Linux is a completely different beast from legacy Windows .NET: Kestrel is one of the fastest HTTP servers in industry benchmarks, Minimal APIs eliminate boilerplate, built-in dependency injection and OpenTelemetry work out of the box, and EF Core with Npgsql provides expressive LINQ queries plus raw SQL escape hatches against PostgreSQL.',
    bestFor: [
      'High-performance enterprise and SaaS APIs, game backends, and fintech services',
      'Teams wanting Go-like performance with richer language features (LINQ, records, pattern matching)',
      'Cloud-native Linux microservice fleets orchestrated with .NET Aspire and OpenTelemetry',
      'Organizations building across Web APIs, Unity games, or Azure/AWS cloud infrastructure',
    ],
    chooseBecause:
      'ASP.NET Core delivers top-tier throughput and low allocations out of the box, paired with an ultra-cohesive standard library (DI, config, auth, gRPC, SignalR, background services) maintained by one team.',
    switchWhen:
      'Your product revolves around Python AI/ML notebooks or your startup wants to share one TypeScript language between frontend and backend.',
    avoidIf:
      'Your team heavily prefers minimalist non-OOP ecosystems or relies primarily on JS/Python open-source packages without .NET equivalents.',
    layers: [
      {
        role: 'Server / API',
        tech: 'ASP.NET Core 8/9 (Kestrel + Minimal APIs or Controllers) + Native OpenAPI',
        why: 'High-throughput async HTTP/2 & HTTP/3 server with built-in DI, rate limiting, and output caching.',
      },
      {
        role: 'Auth / Security',
        tech: 'ASP.NET Core Identity + JWT Bearer / OIDC Policy Authorization',
        why: 'First-party authentication and claim-based policy checks integrated directly into endpoint routing.',
      },
      {
        role: 'ORM / Driver',
        tech: 'Entity Framework Core (EF Core) + Npgsql + Dapper (hot paths)',
        why: 'Type-safe LINQ queries and migrations via EF Core, with seamless Dapper/raw SQL fallback for ultra-hot queries.',
      },
      {
        role: 'Database / Storage',
        tech: 'PostgreSQL 16+ via Npgsql DataSource Pooling',
        why: 'Npgsql offers top-notch Postgres feature support including JSONB, arrays, enums, and `pgvector`.',
      },
      {
        role: 'Observability',
        tech: 'OpenTelemetry .NET + Serilog + .NET Aspire Dashboard',
        why: 'Zero-config distributed traces, structured logs, and real-time local telemetry dashboard.',
      },
      {
        role: 'Runtime / Hosting',
        tech: 'Linux Chiseled .NET Docker Container on AWS, Azure, Fly.io, or VPS',
        why: 'Runs natively on Linux ARM64/x64 with small chiseled images and optional Native AOT compilation.',
      },
    ],
    requestTrace: [
      'Kestrel accepts an HTTPS/HTTP2 request and routes it through authentication, rate-limiting, and authorization middleware.',
      'Minimal API endpoint binds the request `record` DTO, resolves `AppDbContext` from scoped DI, and validates business rules.',
      'EF Core translates the LINQ expression (or compiled query) into parameterized SQL executed via `Npgsql` against PostgreSQL.',
      '`await db.SaveChangesAsync(ct)` commits atomically and returns `TypedResults.Created(...)` serialized by source-generated `System.Text.Json`.',
    ],
    starterCommands: [
      'dotnet new webapi -n MyDotnetApi --use-minimal-apis && cd MyDotnetApi',
      'dotnet add package Npgsql.EntityFrameworkCore.PostgreSQL && dotnet add package Microsoft.EntityFrameworkCore.Design',
      'dotnet ef migrations add InitialCreate && dotnet run',
    ],
    folderTree: `MyDotnetApi/
├── MyDotnetApi.csproj
├── Program.cs
├── appsettings.json
├── Data/
│   ├── AppDbContext.cs
│   └── Migrations/
└── Features/
    └── Orders/{Order.cs,OrderEndpoints.cs}`,
    docs: [
      { label: 'ASP.NET Core Docs', url: 'https://learn.microsoft.com/en-us/aspnet/core/' },
      { label: 'EF Core Documentation', url: 'https://learn.microsoft.com/en-us/ef/core/' },
      { label: 'Npgsql EF Core Provider', url: 'https://www.npgsql.org/efcore/' },
    ],
    tags: ['csharp', 'dotnet', 'aspnet-core', 'ef-core', 'npgsql', 'postgresql', 'backend', 'api', 'high-performance', 'enterprise'],
    scores: {
      dx: 5,
      performance: 5,
      scalability: 5,
      opsSimplicity: 4,
      ecosystem: 5,
    },
  },
]
