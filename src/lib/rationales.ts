import { type TechnologyId } from "./stack-data";

/**
 * Phase 2 rationales — short per-tech blurbs shown in the "?" dialog on each
 * canvas node. Phase 3 replaces this map with a Drizzle-backed `rationales`
 * table loaded server-side. Until then, missing techs fall back to their
 * `summary` field on Technology.
 *
 * Keep entries to 1–3 sentences each, conversational, with one trade-off.
 */
export const RATIONALES: Partial<Record<TechnologyId, string>> = {
  nextjs:
    "Picked for its full-stack story: React Server Components, route handlers, edge-friendly streaming, and a build-time output that hosts cleanly anywhere. Trade-off: opinionated routing can feel heavy for purely static or purely SPA work — Astro or Vite + React are leaner there.",
  react:
    "The default UI library when you want a huge ecosystem and lots of hires. Trade-off: you'll add 4–5 ecosystem libraries before you have routing, data fetching, and forms; SvelteKit or Solid ship more in the box.",
  vue: "Friendly templating and a strong reactive core with less boilerplate than React. Picked when the team prefers SFC ergonomics or ships Nuxt for a full-stack story.",
  svelte:
    "Compiles to surgical DOM updates with no virtual DOM and tiny bundle sizes. Trade-off: smaller ecosystem than React; some SaaS components (auth, charts) lag.",
  astro:
    "Best when content is the product. Ships zero JS by default, lets you island-hydrate React/Vue/Svelte components only where needed. Trade-off: not ideal for highly stateful apps.",
  remix:
    "Server-first React with web-standard mutations and great progressive enhancement. Trade-off: SSR cost on every nav unless you opt into prefetching.",
  nuxt: "Vue's full-stack framework — auto-imports, file routing, and Nitro server engine deploy anywhere. Picked when you've already chosen Vue.",
  tailwind:
    "Utility-first CSS keeps styles co-located with components and produces tiny output via JIT. Trade-off: dense class strings can hurt readability without a `cn()` helper or `cva` variants.",
  typescript:
    "Static types catch a class of bugs at edit time and make refactors safe. Required overhead is the build step and the occasional `any` escape hatch.",

  express:
    "The most well-trodden Node API path. Picked for ubiquity and middleware breadth. Trade-off: outdated typings, slow JSON parsing vs Fastify or Hono.",
  nest: "DI + decorators give you backend structure out of the box, plus first-class GraphQL/microservices modules. Trade-off: heavier boilerplate than Hono or Fastify; a real cold-start story.",
  fastify:
    "Performance-first Node framework with strict schema validation and great plugin model. Trade-off: smaller ecosystem than Express.",
  hono: "Tiny, fast, web-standard APIs that run identically on Node, Bun, Deno, Cloudflare Workers, and Vercel Edge. Pick this when you might move runtimes.",
  fastapi:
    "Typed Python APIs with auto OpenAPI docs and pydantic validation. The default if you want Python near ML code.",
  django:
    "Batteries-included: ORM, admin, auth, and templates in one repo. Trade-off: harder to use as a pure JSON API without DRF; ASGI is bolted on.",
  laravel:
    "PHP at its most modern: strong DX, queues, broadcasting, and Eloquent. Picked when the team already knows PHP or hosting is shared.",
  rails:
    "Convention over configuration; ships a working app in a day. Trade-off: monolithic; scales horizontally with effort.",
  springboot:
    "Industry standard for Java services. Picked when JVM ops are already in place.",
  go: "Compiled, statically typed, low-allocation. Picked for tight services and CLIs.",

  "node-runtime":
    "The default JS runtime; widest ecosystem, longest LTS history. Trade-off: startup is heavier than Bun or Workers.",
  "bun-runtime":
    "Single-binary toolchain (runtime + bundler + test runner + package manager) with Node-compatible APIs. Trade-off: fewer years of production miles than Node.",
  "deno-runtime":
    "Secure-by-default, TS-native, web-standard APIs. Picked for scripts and edge handlers; Deno Deploy is great when you're all-in.",

  npm: "The default; the registry everyone publishes to. Trade-off: slower installs than pnpm and bloated `node_modules`.",
  pnpm: "Hard-linked global store gives the fastest installs and a strict, workspace-friendly resolution model.",
  yarn: "Berry's Plug'n'Play eliminates `node_modules`. Picked in monorepos that adopted Yarn 2+.",

  "graph-ql":
    "Schema-first contract; clients ask for exactly what they need. Trade-off: caching, persisted queries, and N+1 must be designed in.",
  "apollo-graphql":
    "Mature server + client with subscriptions, persisted queries, and Federation. Trade-off: heavy compared to Yoga or GraphQL Helix.",
  trpc: "Type-safe RPC that piggybacks your TS types — no codegen, no schema. Trade-off: TS-only; you give up GraphQL's wire-level introspection.",

  postgres:
    "The default relational database. JSONB, generated columns, partial indexes, and an enormous extension ecosystem (pgvector, PostGIS, Timescale).",
  mysql:
    "Wide hosting support and battle-tested replication. Picked over Postgres only when you need MySQL-specific extensions or hosting.",
  mongodb:
    "Best when documents map directly to your domain and you don't need joins. Trade-off: schema drift without strict validation.",
  sqlite:
    "Zero-ops embedded SQL. Pair with Litestream/LiteFS for replicated writes. Trade-off: single-writer; not for high-concurrency workloads.",
  redis:
    "In-memory cache, pub/sub, and queue. Picked for sessions, rate limiting, and stream processing.",
  supabase:
    "Postgres + auth + storage + edge functions in one console. Includes pgvector for RAG. Trade-off: locked into their auth/storage shapes.",
  firebase:
    "Realtime DB, auth, and hosting from Google. Picked for mobile-first apps that need live data; document model can box you in later.",

  prisma:
    "Schema-first ORM with great migrations and a polished client. Trade-off: at scale, the query engine adds latency and the bundle size matters.",
  drizzle:
    "SQL-first, zero-runtime ORM. Schema is regular TS; types flow into queries with no codegen. Best fit when you want explicit SQL and edge-runtime compatibility.",
  sequelize:
    "Classic Node ORM. Picked mostly for legacy reasons; types are a step behind Drizzle/Prisma.",
  typeorm:
    "Decorator-driven; familiar if you came from .NET/Spring. Trade-off: type safety is partial without strict mode.",
  mongoose:
    "The default Mongo ODM; schema validation and middleware. Picked when MongoDB is the database.",

  rabbitmq:
    "Mature broker with rich routing primitives. Picked when you need fanout, dead-letter queues, or per-message TTL.",

  clerk:
    "Hosted auth with prebuilt React components, sessions, organizations, and MFA. Trade-off: pricing scales per MAU.",
  "better-auth":
    "Code-first auth library; you own the DB tables. Picked when you want Clerk's DX without the per-MAU fee.",
  auth0:
    "Enterprise-grade IdP with broad SSO support. Picked when buyers ask for SAML.",
  okta: "Enterprise IdP for orgs that already standardize on it.",
  keycloak:
    "Self-hosted IdP with SAML/OIDC. Picked when data residency rules out hosted services.",
  lucia:
    "Lightweight auth helper that hands you full control of sessions. Picked in small projects that want zero vendor lock-in.",
  passport:
    "Strategy-based middleware for Node. Mostly historical now; pick Better Auth or Lucia for new builds.",
  fusionauth:
    "Self-hosted or hosted CIAM with a generous free tier and detailed logs. Picked when Auth0 pricing bites.",

  gemini:
    "Google's flagship family — strong on reasoning, generous context window (1M+), and the cheapest per-token at the Flash tier. Trade-off: voice/realtime ergonomics still trail OpenAI.",
  anthropic:
    "Claude family. Best at long-form reasoning, tool use, and following complex instructions. Trade-off: pricier per-token than Gemini Flash.",
  openai:
    "Widest model lineup including realtime voice (GPT-4o), strong tool calls, and the deepest fine-tuning ecosystem. Trade-off: most expensive at the high end.",
  langchain:
    "Composable runnables for chains, retrievers, and agents. Picked when you want pre-built building blocks. Trade-off: abstraction tax — many teams outgrow it.",
  huggingface:
    "Model hub + datasets + inference endpoints. Picked when you need open weights or fine-tunes.",

  qdrant:
    "Rust-native vector DB with payload filtering and managed cloud tier. Picked over pgvector when query latency matters and the index is large.",
  algolia:
    "Hosted search with autocomplete, typo-tolerance, and sub-50ms latency. Trade-off: priced per record + ops.",
  elasticsearch:
    "Self-hostable Lucene-backed search. Picked when you need full text + analytics in one place.",

  cloudinary:
    "Image/video pipeline with on-the-fly transforms and delivery CDN. Trade-off: pricing on bandwidth at scale.",

  "vercel-frontend":
    "Optimized for Next.js. Free preview URLs per PR, edge runtime, image optimization. Trade-off: bandwidth + function pricing climbs.",
  "netlify-frontend":
    "Comparable to Vercel; ships background functions and edge functions. Picked when you prefer their DX.",
  "cloudflare-pages":
    "Free, unlimited bandwidth, runs Workers natively. Picked for static + edge-only stacks.",
  "vercel-backend":
    "Route handlers in the same Next.js project; great DX. Trade-off: serverless timeouts limit long-running tasks.",
  "railway-backend":
    "Long-running services with a clean DX. Picked for Python or Node workers that need to stay warm.",
  "render-backend":
    "Heroku-flavored hosting with managed Postgres and Redis. Picked when you want Render to manage everything.",
  "flyio-backend":
    "Run Docker images close to users in many regions. Picked for stateful or low-latency global services.",
  "cloudflare-workers":
    "Tiny, V8-isolate-based functions; effectively free at moderate scale. Trade-off: no Node APIs (but Workers Compat layer covers most).",
  docker:
    "Containers; the unit of deployment for most non-serverless backends.",
  kubernetes:
    "Real cluster orchestration. Picked when team size, multi-region, or strict SLOs justify the ops cost — otherwise overkill.",

  "github-actions":
    "CI/CD where your code already lives; huge marketplace. Trade-off: Linux runners only on the free plan.",
  gitlab:
    "Pipelines integrated with the SCM; picked when GitLab is already in use.",
  jenkins:
    "Self-hosted CI; picked when you need full control or run on-prem.",
  turborepo:
    "Remote-cached task runner for monorepos. Picked once your repo has 3+ packages.",
  "playwright-automation":
    "Browser scripting that doubles as smoke tests. Picked for cron-style flows like login + checkout.",

  "playwright-testing":
    "Cross-browser e2e with great traces and codegen. Picked over Cypress for parallelism and trace viewer.",
  cypress:
    "Interactive e2e with time-travel debugger. Picked when developer demos matter or your team already knows it.",
  vitest:
    "Vite-native test runner; fast watch mode, ESM-first, Jest-compatible API.",

  sentry:
    "Error monitoring with source maps, releases, and performance traces. The default for catching regressions in production.",
  grafana:
    "Open-source dashboards over Prometheus, Loki, or Tempo. Picked for self-hosted observability.",
  datadog:
    "Unified APM + logs + metrics + RUM. Trade-off: famously expensive.",

  "google-analytics":
    "Free traffic + conversion analytics. Picked when marketing already lives there.",
  posthog:
    "Product analytics + feature flags + session replays — and self-hostable. Picked when a single tool can replace 3 SaaS bills.",
  mixpanel:
    "Product event analytics with strong cohort and funnel tooling.",

  contentful:
    "Hosted headless CMS with a mature editorial UI. Trade-off: priced per record.",
  sanity:
    "Real-time structured content with portable text and customizable studio. Picked when editors need a polished UI.",
  strapi:
    "Self-hostable headless CMS. Picked when you want to own your content data.",

  stripe:
    "The default for online payments — subscriptions, invoices, billing portal, tax. Trade-off: 2.9% + 30¢ adds up.",
  paypal:
    "Adds a wallet checkout option. Picked alongside Stripe, rarely as the only PSP.",
  paddle:
    "Merchant-of-record handles tax and fraud globally. Trade-off: higher fees.",
};

export const rationaleFor = (id: TechnologyId, fallback: string): string =>
  RATIONALES[id] ?? fallback;
