import {
  siAlgolia,
  siAnthropic,
  siApollographql,
  siAstro,
  siAuth0,
  siBetterauth,
  siBun,
  siClerk,
  siCloudflarepages,
  siCloudflareworkers,
  siCloudinary,
  siContentful,
  siCypress,
  siDatadog,
  siDeno,
  siDjango,
  siDocker,
  siDrizzle,
  siElasticsearch,
  siExpress,
  siFastapi,
  siFastify,
  siFirebase,
  siFlydotio,
  siGithubactions,
  siGitlab,
  siGo,
  siGoogleanalytics,
  siGooglegemini,
  siGrafana,
  siGraphql,
  siHono,
  siHuggingface,
  siJenkins,
  siKeycloak,
  siKubernetes,
  siLangchain,
  siLaravel,
  siLucia,
  siMixpanel,
  siMongodb,
  siMongoose,
  siMysql,
  siNestjs,
  siNetlify,
  siNextdotjs,
  siNodedotjs,
  siNpm,
  siNuxt,
  siOkta,
  siPaddle,
  siPaypal,
  siPassport,
  siPnpm,
  siPostgresql,
  siPosthog,
  siPrisma,
  siQdrant,
  siRabbitmq,
  siRailway,
  siReact,
  siRedis,
  siRemix,
  siRender,
  siRubyonrails,
  siSanity,
  siSentry,
  siSequelize,
  siSpringboot,
  siSqlite,
  siStrapi,
  siStripe,
  siSupabase,
  siSvelte,
  siTailwindcss,
  siTrpc,
  siTurborepo,
  siTypeorm,
  siTypescript,
  siVercel,
  siVitest,
  siVuedotjs,
  siYarn,
  siFusionauth,
} from "simple-icons";

export const MODES = [
  {
    id: "blank-slate",
    name: "Blank slate",
    description: "Start empty and choose every layer yourself.",
    defaults: [],
  },
  {
    id: "web-basic",
    name: "Web tech stack",
    description: "A straightforward production web stack.",
    defaults: [
      "nextjs",
      "tailwind",
      "typescript",
      "express",
      "node-runtime",
      "npm",
      "postgres",
      "prisma",
      "clerk",
      "vercel-frontend",
      "vercel-backend",
      "github-actions",
      "vitest",
      "posthog",
    ],
  },
  {
    id: "ai-stack",
    name: "AI tech stack",
    description: "A product stack for AI apps and retrieval-heavy builds.",
    defaults: [
      "nextjs",
      "typescript",
      "hono",
      "node-runtime",
      "pnpm",
      "postgres",
      "supabase",
      "drizzle",
      "clerk",
      "gemini",
      "langchain",
      "qdrant",
      "vercel-frontend",
      "railway-backend",
      "github-actions",
      "playwright-automation",
      "posthog",
      "cloudinary",
    ],
  },
  {
    id: "web-advanced",
    name: "Advanced web stack",
    description: "A fuller stack with analytics, storage, and operations tooling.",
    defaults: [
      "nextjs",
      "tailwind",
      "typescript",
      "nest",
      "node-runtime",
      "pnpm",
      "postgres",
      "redis",
      "rabbitmq",
      "prisma",
      "clerk",
      "graph-ql",
      "vercel-frontend",
      "render-backend",
      "docker",
      "github-actions",
      "playwright-testing",
      "sentry",
      "datadog",
      "posthog",
      "cloudinary",
      "stripe",
    ],
  },
] as const;

export type ProjectModeId = (typeof MODES)[number]["id"];

export const MODE_MAP = Object.fromEntries(
  MODES.map((mode) => [mode.id, mode]),
) as Record<ProjectModeId, (typeof MODES)[number]>;

export const CATEGORY_ORDER = [
  { id: "frontend", name: "Front end", description: "Frameworks and UI layers.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "backend", name: "Back end", description: "Servers and application frameworks.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "runtime", name: "Runtime", description: "Execution environments.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "package-manager", name: "Package manager", description: "Dependency and workspace tooling.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "api-layer", name: "API layer", description: "Transport and typed API patterns.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "database", name: "Database", description: "Primary persistence layers.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "data-access", name: "Data access", description: "ORMs and schema tools.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "queue", name: "Queues & jobs", description: "Async processing and background work.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "auth", name: "Authentication", description: "Identity and session layers.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "ai", name: "AI generation", description: "Models and orchestration tools.", modes: ["blank-slate", "ai-stack", "web-advanced"] },
  { id: "search", name: "Search & vector", description: "Search, indexing, and retrieval systems.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "storage", name: "Storage", description: "Object and media storage services.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "frontend-deploy", name: "Frontend deploy", description: "Client-side hosting.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "backend-deploy", name: "Backend deploy", description: "APIs, workers, and services.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "automation", name: "Automation", description: "Pipelines and build orchestration.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "testing", name: "Testing", description: "Regression and verification layers.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "observability", name: "Observability", description: "Monitoring and incident visibility.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "analytics", name: "Analytics", description: "Product and web analytics.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "cms", name: "CMS", description: "Structured content systems.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
  { id: "payments", name: "Payments", description: "Billing and checkout providers.", modes: ["blank-slate", "web-basic", "ai-stack", "web-advanced"] },
] as const;

export type CategoryId = (typeof CATEGORY_ORDER)[number]["id"];

export type TechnologyId =
  | "nextjs"
  | "react"
  | "vue"
  | "svelte"
  | "astro"
  | "remix"
  | "nuxt"
  | "tailwind"
  | "typescript"
  | "express"
  | "nest"
  | "fastify"
  | "hono"
  | "fastapi"
  | "django"
  | "laravel"
  | "rails"
  | "springboot"
  | "go"
  | "node-runtime"
  | "bun-runtime"
  | "deno-runtime"
  | "npm"
  | "pnpm"
  | "yarn"
  | "bun-package-manager"
  | "graph-ql"
  | "apollo-graphql"
  | "trpc"
  | "postgres"
  | "mysql"
  | "mongodb"
  | "sqlite"
  | "redis"
  | "supabase"
  | "firebase"
  | "prisma"
  | "drizzle"
  | "sequelize"
  | "typeorm"
  | "mongoose"
  | "rabbitmq"
  | "clerk"
  | "better-auth"
  | "auth0"
  | "okta"
  | "keycloak"
  | "lucia"
  | "passport"
  | "fusionauth"
  | "gemini"
  | "anthropic"
  | "openai"
  | "langchain"
  | "huggingface"
  | "qdrant"
  | "algolia"
  | "elasticsearch"
  | "cloudinary"
  | "vercel-frontend"
  | "netlify-frontend"
  | "cloudflare-pages"
  | "vercel-backend"
  | "railway-backend"
  | "render-backend"
  | "flyio-backend"
  | "cloudflare-workers"
  | "docker"
  | "kubernetes"
  | "github-actions"
  | "gitlab"
  | "jenkins"
  | "turborepo"
  | "playwright-automation"
  | "playwright-testing"
  | "cypress"
  | "vitest"
  | "sentry"
  | "grafana"
  | "datadog"
  | "google-analytics"
  | "posthog"
  | "mixpanel"
  | "contentful"
  | "sanity"
  | "strapi"
  | "stripe"
  | "paypal"
  | "paddle";

export type Technology = {
  id: TechnologyId;
  name: string;
  summary: string;
  category: CategoryId;
  modes: ProjectModeId[];
  icon: {
    hex: string;
    path: string;
  };
};

const allModes: ProjectModeId[] = [
  "blank-slate",
  "web-basic",
  "ai-stack",
  "web-advanced",
];

const customPlaywrightIcon = {
  hex: "111111",
  path: "M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zm6.2 2.1v8.8L16.8 12Z",
};

const customOpenAiIcon = {
  hex: "111111",
  path: "M12 1.75a3.9 3.9 0 0 1 3.64 2.5 3.95 3.95 0 0 1 4.75 4.55 3.95 3.95 0 0 1 0 6.4 3.95 3.95 0 0 1-4.75 4.55A3.95 3.95 0 0 1 8.36 22a3.9 3.9 0 0 1-3.64-2.5 3.95 3.95 0 0 1-1.11-7.95 3.95 3.95 0 0 1 5-4.8A3.9 3.9 0 0 1 12 1.75Zm0 2.1a1.9 1.9 0 0 0-1.67 1l3.35 1.93a1.9 1.9 0 0 0-1.68-2.93Zm-4.3 4.07a1.95 1.95 0 0 0-2.63.72 1.94 1.94 0 0 0 .71 2.64l3.35-1.94Zm8.6 0-1.43 1.42 3.35 1.94a1.95 1.95 0 0 0-1.92-3.36ZM12 10.12l-3.35 1.94v3.88L12 17.88l3.35-1.94v-3.88Zm-7.64 4.36a1.95 1.95 0 0 0 .71 2.64 1.95 1.95 0 0 0 2.63-.72v-3.87Zm15.28 0-3.34-1.95v3.87a1.95 1.95 0 0 0 3.34-1.92Zm-7.64 5.67a1.9 1.9 0 0 0 1.68-.99l-3.35-1.94a1.9 1.9 0 0 0 1.67 2.93Z",
};

export const TECHNOLOGIES: Technology[] = [
  { id: "nextjs", name: "Next.js", summary: "React full-stack framework.", category: "frontend", modes: allModes, icon: siNextdotjs },
  { id: "react", name: "React", summary: "UI library for component-based apps.", category: "frontend", modes: allModes, icon: siReact },
  { id: "vue", name: "Vue", summary: "Reactive front-end framework.", category: "frontend", modes: allModes, icon: siVuedotjs },
  { id: "svelte", name: "Svelte", summary: "Compiler-led UI framework.", category: "frontend", modes: allModes, icon: siSvelte },
  { id: "astro", name: "Astro", summary: "Content-forward front-end framework.", category: "frontend", modes: allModes, icon: siAstro },
  { id: "remix", name: "Remix", summary: "Server-centric React framework.", category: "frontend", modes: allModes, icon: siRemix },
  { id: "nuxt", name: "Nuxt", summary: "Full-stack Vue framework.", category: "frontend", modes: allModes, icon: siNuxt },
  { id: "tailwind", name: "Tailwind CSS", summary: "Utility-first styling workflow.", category: "frontend", modes: allModes, icon: siTailwindcss },
  { id: "typescript", name: "TypeScript", summary: "Static typing across the app.", category: "frontend", modes: allModes, icon: siTypescript },

  { id: "express", name: "Express", summary: "Minimal Node API server.", category: "backend", modes: allModes, icon: siExpress },
  { id: "nest", name: "NestJS", summary: "Structured server framework.", category: "backend", modes: allModes, icon: siNestjs },
  { id: "fastify", name: "Fastify", summary: "Performance-oriented Node API framework.", category: "backend", modes: allModes, icon: siFastify },
  { id: "hono", name: "Hono", summary: "Small framework for APIs and edge apps.", category: "backend", modes: allModes, icon: siHono },
  { id: "fastapi", name: "FastAPI", summary: "Typed Python API framework.", category: "backend", modes: allModes, icon: siFastapi },
  { id: "django", name: "Django", summary: "Batteries-included Python framework.", category: "backend", modes: allModes, icon: siDjango },
  { id: "laravel", name: "Laravel", summary: "Popular PHP web framework.", category: "backend", modes: allModes, icon: siLaravel },
  { id: "rails", name: "Ruby on Rails", summary: "Convention-driven full-stack framework.", category: "backend", modes: allModes, icon: siRubyonrails },
  { id: "springboot", name: "Spring Boot", summary: "Mainstream Java service framework.", category: "backend", modes: allModes, icon: siSpringboot },
  { id: "go", name: "Go", summary: "Compiled language for services.", category: "backend", modes: allModes, icon: siGo },

  { id: "node-runtime", name: "Node.js", summary: "Default JavaScript runtime.", category: "runtime", modes: allModes, icon: siNodedotjs },
  { id: "bun-runtime", name: "Bun", summary: "Integrated JavaScript runtime.", category: "runtime", modes: allModes, icon: siBun },
  { id: "deno-runtime", name: "Deno", summary: "Secure TypeScript-friendly runtime.", category: "runtime", modes: allModes, icon: siDeno },

  { id: "npm", name: "npm", summary: "Default package manager for Node apps.", category: "package-manager", modes: allModes, icon: siNpm },
  { id: "pnpm", name: "pnpm", summary: "Fast workspace-friendly installs.", category: "package-manager", modes: allModes, icon: siPnpm },
  { id: "yarn", name: "Yarn", summary: "Alternative package manager with workspaces.", category: "package-manager", modes: allModes, icon: siYarn },
  { id: "bun-package-manager", name: "Bun PM", summary: "Use Bun for installs and scripts.", category: "package-manager", modes: allModes, icon: siBun },

  { id: "graph-ql", name: "GraphQL", summary: "Schema-driven API query layer.", category: "api-layer", modes: allModes, icon: siGraphql },
  { id: "apollo-graphql", name: "Apollo GraphQL", summary: "GraphQL server and client ecosystem.", category: "api-layer", modes: allModes, icon: siApollographql },
  { id: "trpc", name: "tRPC", summary: "Type-safe API layer for TS apps.", category: "api-layer", modes: allModes, icon: siTrpc },

  { id: "postgres", name: "PostgreSQL", summary: "General-purpose relational database.", category: "database", modes: allModes, icon: siPostgresql },
  { id: "mysql", name: "MySQL", summary: "Widely used relational database.", category: "database", modes: allModes, icon: siMysql },
  { id: "mongodb", name: "MongoDB", summary: "Document-oriented database.", category: "database", modes: allModes, icon: siMongodb },
  { id: "sqlite", name: "SQLite", summary: "Embedded SQL database.", category: "database", modes: allModes, icon: siSqlite },
  { id: "redis", name: "Redis", summary: "Cache, pub-sub, and ephemeral data.", category: "database", modes: allModes, icon: siRedis },
  { id: "supabase", name: "Supabase", summary: "Managed Postgres platform.", category: "database", modes: allModes, icon: siSupabase },
  { id: "firebase", name: "Firebase", summary: "Managed backend and realtime services.", category: "database", modes: allModes, icon: siFirebase },

  { id: "prisma", name: "Prisma", summary: "Schema-first ORM.", category: "data-access", modes: allModes, icon: siPrisma },
  { id: "drizzle", name: "Drizzle", summary: "SQL-first typed ORM.", category: "data-access", modes: allModes, icon: siDrizzle },
  { id: "sequelize", name: "Sequelize", summary: "Classic Node ORM.", category: "data-access", modes: allModes, icon: siSequelize },
  { id: "typeorm", name: "TypeORM", summary: "Decorator-heavy ORM for TS.", category: "data-access", modes: allModes, icon: siTypeorm },
  { id: "mongoose", name: "Mongoose", summary: "MongoDB ODM for Node.", category: "data-access", modes: allModes, icon: siMongoose },

  { id: "rabbitmq", name: "RabbitMQ", summary: "Queue broker for async workloads.", category: "queue", modes: allModes, icon: siRabbitmq },

  { id: "clerk", name: "Clerk", summary: "Managed user auth and profiles.", category: "auth", modes: allModes, icon: siClerk },
  { id: "better-auth", name: "Better Auth", summary: "Code-first auth for modern TypeScript apps.", category: "auth", modes: allModes, icon: siBetterauth },
  { id: "auth0", name: "Auth0", summary: "Enterprise identity provider.", category: "auth", modes: allModes, icon: siAuth0 },
  { id: "okta", name: "Okta", summary: "Identity platform for orgs.", category: "auth", modes: allModes, icon: siOkta },
  { id: "keycloak", name: "Keycloak", summary: "Open-source identity and SSO.", category: "auth", modes: allModes, icon: siKeycloak },
  { id: "lucia", name: "Lucia", summary: "Lightweight auth library for app-owned sessions.", category: "auth", modes: allModes, icon: siLucia },
  { id: "passport", name: "Passport", summary: "Strategy-based auth middleware for Node apps.", category: "auth", modes: allModes, icon: siPassport },
  { id: "fusionauth", name: "FusionAuth", summary: "Self-hosted or managed customer identity platform.", category: "auth", modes: allModes, icon: siFusionauth },

  { id: "gemini", name: "Gemini", summary: "Google model family.", category: "ai", modes: allModes, icon: siGooglegemini },
  { id: "anthropic", name: "Anthropic", summary: "Claude model platform.", category: "ai", modes: allModes, icon: siAnthropic },
  { id: "openai", name: "OpenAI", summary: "General-purpose LLM API.", category: "ai", modes: allModes, icon: customOpenAiIcon },
  { id: "langchain", name: "LangChain", summary: "AI workflow orchestration.", category: "ai", modes: allModes, icon: siLangchain },
  { id: "huggingface", name: "Hugging Face", summary: "Model hub and inference ecosystem.", category: "ai", modes: allModes, icon: siHuggingface },

  { id: "qdrant", name: "Qdrant", summary: "Vector database for retrieval.", category: "search", modes: allModes, icon: siQdrant },
  { id: "algolia", name: "Algolia", summary: "Hosted search and discovery.", category: "search", modes: allModes, icon: siAlgolia },
  { id: "elasticsearch", name: "Elasticsearch", summary: "Search and indexing engine.", category: "search", modes: allModes, icon: siElasticsearch },

  { id: "cloudinary", name: "Cloudinary", summary: "Media and asset storage pipeline.", category: "storage", modes: allModes, icon: siCloudinary },

  { id: "vercel-frontend", name: "Vercel (Front end)", summary: "Hosted front-end deployment.", category: "frontend-deploy", modes: allModes, icon: siVercel },
  { id: "netlify-frontend", name: "Netlify", summary: "Frontend hosting with previews.", category: "frontend-deploy", modes: allModes, icon: siNetlify },
  { id: "cloudflare-pages", name: "Cloudflare Pages", summary: "Edge-leaning frontend hosting.", category: "frontend-deploy", modes: allModes, icon: siCloudflarepages },

  { id: "vercel-backend", name: "Vercel (Back end)", summary: "Route handlers and serverless APIs.", category: "backend-deploy", modes: allModes, icon: siVercel },
  { id: "railway-backend", name: "Railway", summary: "Managed app and database deploys.", category: "backend-deploy", modes: allModes, icon: siRailway },
  { id: "render-backend", name: "Render", summary: "Hosted services and APIs.", category: "backend-deploy", modes: allModes, icon: siRender },
  { id: "flyio-backend", name: "Fly.io", summary: "Globally distributed app deployment.", category: "backend-deploy", modes: allModes, icon: siFlydotio },
  { id: "cloudflare-workers", name: "Cloudflare Workers", summary: "Edge functions and APIs.", category: "backend-deploy", modes: allModes, icon: siCloudflareworkers },
  { id: "docker", name: "Docker", summary: "Container packaging for apps.", category: "backend-deploy", modes: allModes, icon: siDocker },
  { id: "kubernetes", name: "Kubernetes", summary: "Cluster-level orchestration.", category: "backend-deploy", modes: allModes, icon: siKubernetes },

  { id: "github-actions", name: "GitHub Actions", summary: "CI/CD and repo automation.", category: "automation", modes: allModes, icon: siGithubactions },
  { id: "gitlab", name: "GitLab CI", summary: "Integrated pipelines and deploy jobs.", category: "automation", modes: allModes, icon: siGitlab },
  { id: "jenkins", name: "Jenkins", summary: "Custom pipeline automation.", category: "automation", modes: allModes, icon: siJenkins },
  { id: "turborepo", name: "Turborepo", summary: "Monorepo task pipelines and caching.", category: "automation", modes: allModes, icon: siTurborepo },
  { id: "playwright-automation", name: "Playwright (Automation)", summary: "Browser scripting and smoke flows.", category: "automation", modes: allModes, icon: customPlaywrightIcon },

  { id: "playwright-testing", name: "Playwright (Testing)", summary: "End-to-end browser regression tests.", category: "testing", modes: allModes, icon: customPlaywrightIcon },
  { id: "cypress", name: "Cypress", summary: "Interactive browser testing.", category: "testing", modes: allModes, icon: siCypress },
  { id: "vitest", name: "Vitest", summary: "Fast tests for TS and Vite projects.", category: "testing", modes: allModes, icon: siVitest },

  { id: "sentry", name: "Sentry", summary: "Application error tracking.", category: "observability", modes: allModes, icon: siSentry },
  { id: "grafana", name: "Grafana", summary: "Metrics dashboards and graphs.", category: "observability", modes: allModes, icon: siGrafana },
  { id: "datadog", name: "Datadog", summary: "Infrastructure and app monitoring.", category: "observability", modes: allModes, icon: siDatadog },

  { id: "google-analytics", name: "Google Analytics", summary: "Web traffic and event analytics.", category: "analytics", modes: allModes, icon: siGoogleanalytics },
  { id: "posthog", name: "PostHog", summary: "Product analytics and feature flags.", category: "analytics", modes: allModes, icon: siPosthog },
  { id: "mixpanel", name: "Mixpanel", summary: "Product event analytics.", category: "analytics", modes: allModes, icon: siMixpanel },

  { id: "contentful", name: "Contentful", summary: "Headless content platform.", category: "cms", modes: allModes, icon: siContentful },
  { id: "sanity", name: "Sanity", summary: "Structured content operating system.", category: "cms", modes: allModes, icon: siSanity },
  { id: "strapi", name: "Strapi", summary: "Open-source headless CMS.", category: "cms", modes: allModes, icon: siStrapi },

  { id: "stripe", name: "Stripe", summary: "Payments and subscriptions.", category: "payments", modes: allModes, icon: siStripe },
  { id: "paypal", name: "PayPal", summary: "Digital payments platform.", category: "payments", modes: allModes, icon: siPaypal },
  { id: "paddle", name: "Paddle", summary: "Billing platform for SaaS.", category: "payments", modes: allModes, icon: siPaddle },
];

export const TECHNOLOGY_MAP = Object.fromEntries(
  TECHNOLOGIES.map((technology) => [technology.id, technology]),
) as Record<TechnologyId, Technology>;
