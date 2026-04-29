/**
 * Hand-curated seed data for Stack Atlas v2.
 *
 * Every pricing row links to the public source it was sourced from. Numbers
 * reflect publicly listed prices as of late April 2026 — re-check before
 * shipping cost claims to customers.
 */

import { CATEGORY_ORDER, TECHNOLOGIES, type TechnologyId } from "@/lib/stack-data";
import { PRESETS } from "@/lib/presets";
import { RATIONALES } from "@/lib/rationales";

export type UnitType =
  | "users"
  | "monthly_active_users"
  | "requests"
  | "queries"
  | "tokens_input"
  | "tokens_output"
  | "tokens_combined"
  | "gb_storage"
  | "gb_bandwidth"
  | "gb_db"
  | "messages"
  | "documents"
  | "events"
  | "minutes_compute"
  | "seats"
  | "flat";

export type License =
  | "mit"
  | "apache-2"
  | "bsd"
  | "agpl"
  | "gpl"
  | "mpl"
  | "elastic"
  | "ssl"
  | "bsl"
  | "proprietary-saas"
  | "open-source-other"
  | "mixed";

export type SeedTechnology = {
  id: TechnologyId;
  license: License;
  popularity: number;
  complexity: number;
  learningCurveDays: number;
  languages: string[];
  maintainer?: string;
  homepage?: string;
};

export type SeedPricingTier = {
  id: string;
  technologyId: TechnologyId;
  name: string;
  monthlyBaseCents: number;
  includedUnits: number;
  freeUnitCeiling?: number;
  unitType: UnitType;
  overagePerUnitCents: number;
  minScale?: number;
  maxScale?: number;
  notes?: string;
  source: string;
};

export type SeedCompatibility = {
  techAId: TechnologyId;
  techBId: TechnologyId;
  /** -1 (incompatible) … 0 (neutral) … +1 (excellent fit) */
  score: number;
  note: string;
};

export type SeedOptimization = {
  id: string;
  scenarioSlug: string;
  technologyId?: TechnologyId;
  recommendAddIds: TechnologyId[];
  recommendRemoveIds: TechnologyId[];
  note: string;
};

// =====================================================================
// CATEGORIES (mirror the existing CATEGORY_ORDER, with slot order index)
// =====================================================================
export const CATEGORY_ROWS = CATEGORY_ORDER.map((category, index) => ({
  id: category.id,
  name: category.name,
  description: category.description,
  slotOrder: index,
  modes: [...category.modes],
}));

// =====================================================================
// TECHNOLOGIES
// =====================================================================

const techMeta: Record<TechnologyId, Omit<SeedTechnology, "id">> = {
  // FRONTEND
  nextjs: { license: "mit", popularity: 92, complexity: 55, learningCurveDays: 7, languages: ["typescript", "javascript"], maintainer: "Vercel", homepage: "https://nextjs.org" },
  react: { license: "mit", popularity: 96, complexity: 45, learningCurveDays: 5, languages: ["typescript", "javascript"], maintainer: "Meta", homepage: "https://react.dev" },
  vue: { license: "mit", popularity: 80, complexity: 40, learningCurveDays: 4, languages: ["typescript", "javascript"], maintainer: "Vue Core", homepage: "https://vuejs.org" },
  svelte: { license: "mit", popularity: 70, complexity: 35, learningCurveDays: 3, languages: ["typescript", "javascript"], maintainer: "Svelte", homepage: "https://svelte.dev" },
  astro: { license: "mit", popularity: 65, complexity: 35, learningCurveDays: 3, languages: ["typescript", "javascript"], maintainer: "Astro", homepage: "https://astro.build" },
  remix: { license: "mit", popularity: 55, complexity: 50, learningCurveDays: 5, languages: ["typescript", "javascript"], maintainer: "Shopify (formerly Remix)", homepage: "https://remix.run" },
  nuxt: { license: "mit", popularity: 70, complexity: 45, learningCurveDays: 5, languages: ["typescript", "javascript"], maintainer: "Nuxt", homepage: "https://nuxt.com" },
  tailwind: { license: "mit", popularity: 90, complexity: 25, learningCurveDays: 2, languages: ["css"], maintainer: "Tailwind Labs", homepage: "https://tailwindcss.com" },
  typescript: { license: "apache-2", popularity: 95, complexity: 35, learningCurveDays: 5, languages: ["typescript"], maintainer: "Microsoft", homepage: "https://typescriptlang.org" },

  // BACKEND
  express: { license: "mit", popularity: 90, complexity: 25, learningCurveDays: 2, languages: ["typescript", "javascript"], maintainer: "OpenJS Foundation", homepage: "https://expressjs.com" },
  nest: { license: "mit", popularity: 70, complexity: 70, learningCurveDays: 10, languages: ["typescript"], maintainer: "Nest", homepage: "https://nestjs.com" },
  fastify: { license: "mit", popularity: 60, complexity: 40, learningCurveDays: 3, languages: ["typescript", "javascript"], maintainer: "Fastify Team", homepage: "https://fastify.dev" },
  hono: { license: "mit", popularity: 65, complexity: 30, learningCurveDays: 2, languages: ["typescript", "javascript"], maintainer: "Yusuke Wada / Hono", homepage: "https://hono.dev" },
  fastapi: { license: "mit", popularity: 80, complexity: 35, learningCurveDays: 3, languages: ["python"], maintainer: "Sebastián Ramírez", homepage: "https://fastapi.tiangolo.com" },
  django: { license: "bsd", popularity: 80, complexity: 60, learningCurveDays: 7, languages: ["python"], maintainer: "Django Software Foundation", homepage: "https://www.djangoproject.com" },
  laravel: { license: "mit", popularity: 75, complexity: 60, learningCurveDays: 7, languages: ["php"], maintainer: "Taylor Otwell", homepage: "https://laravel.com" },
  rails: { license: "mit", popularity: 70, complexity: 65, learningCurveDays: 7, languages: ["ruby"], maintainer: "Rails Core", homepage: "https://rubyonrails.org" },
  springboot: { license: "apache-2", popularity: 75, complexity: 75, learningCurveDays: 14, languages: ["java", "kotlin"], maintainer: "VMware/Pivotal", homepage: "https://spring.io/projects/spring-boot" },
  go: { license: "bsd", popularity: 80, complexity: 45, learningCurveDays: 7, languages: ["go"], maintainer: "Google", homepage: "https://go.dev" },

  // RUNTIME
  "node-runtime": { license: "mit", popularity: 95, complexity: 25, learningCurveDays: 1, languages: ["typescript", "javascript"], maintainer: "OpenJS Foundation", homepage: "https://nodejs.org" },
  "bun-runtime": { license: "mit", popularity: 55, complexity: 20, learningCurveDays: 1, languages: ["typescript", "javascript"], maintainer: "Oven", homepage: "https://bun.sh" },
  "deno-runtime": { license: "mit", popularity: 45, complexity: 25, learningCurveDays: 1, languages: ["typescript", "javascript"], maintainer: "Deno Land", homepage: "https://deno.com" },

  // PACKAGE MANAGER
  npm: { license: "open-source-other", popularity: 95, complexity: 10, learningCurveDays: 0, languages: ["javascript"], maintainer: "GitHub", homepage: "https://docs.npmjs.com" },
  pnpm: { license: "mit", popularity: 75, complexity: 12, learningCurveDays: 0, languages: ["javascript"], maintainer: "pnpm", homepage: "https://pnpm.io" },
  yarn: { license: "bsd", popularity: 65, complexity: 15, learningCurveDays: 1, languages: ["javascript"], maintainer: "Yarn", homepage: "https://yarnpkg.com" },
  "bun-package-manager": { license: "mit", popularity: 50, complexity: 10, learningCurveDays: 0, languages: ["javascript"], maintainer: "Oven", homepage: "https://bun.sh" },

  // API LAYER
  "graph-ql": { license: "mit", popularity: 75, complexity: 55, learningCurveDays: 5, languages: ["any"], maintainer: "GraphQL Foundation", homepage: "https://graphql.org" },
  "apollo-graphql": { license: "mit", popularity: 70, complexity: 60, learningCurveDays: 5, languages: ["typescript"], maintainer: "Apollo", homepage: "https://www.apollographql.com" },
  trpc: { license: "mit", popularity: 65, complexity: 30, learningCurveDays: 2, languages: ["typescript"], maintainer: "tRPC", homepage: "https://trpc.io" },

  // DATABASE
  postgres: { license: "open-source-other", popularity: 95, complexity: 50, learningCurveDays: 5, languages: ["sql"], maintainer: "PostgreSQL Global Dev Group", homepage: "https://www.postgresql.org" },
  mysql: { license: "gpl", popularity: 90, complexity: 45, learningCurveDays: 5, languages: ["sql"], maintainer: "Oracle", homepage: "https://www.mysql.com" },
  mongodb: { license: "ssl", popularity: 80, complexity: 45, learningCurveDays: 5, languages: ["sql"], maintainer: "MongoDB Inc.", homepage: "https://www.mongodb.com" },
  sqlite: { license: "open-source-other", popularity: 90, complexity: 25, learningCurveDays: 1, languages: ["sql"], maintainer: "SQLite Consortium", homepage: "https://www.sqlite.org" },
  redis: { license: "bsd", popularity: 90, complexity: 35, learningCurveDays: 3, languages: ["sql"], maintainer: "Redis Ltd.", homepage: "https://redis.io" },
  supabase: { license: "apache-2", popularity: 75, complexity: 40, learningCurveDays: 3, languages: ["sql", "typescript"], maintainer: "Supabase", homepage: "https://supabase.com" },
  firebase: { license: "proprietary-saas", popularity: 80, complexity: 35, learningCurveDays: 3, languages: ["javascript"], maintainer: "Google", homepage: "https://firebase.google.com" },

  // DATA ACCESS
  prisma: { license: "apache-2", popularity: 85, complexity: 35, learningCurveDays: 2, languages: ["typescript"], maintainer: "Prisma", homepage: "https://www.prisma.io" },
  drizzle: { license: "apache-2", popularity: 75, complexity: 25, learningCurveDays: 1, languages: ["typescript"], maintainer: "Drizzle Team", homepage: "https://orm.drizzle.team" },
  sequelize: { license: "mit", popularity: 60, complexity: 50, learningCurveDays: 4, languages: ["typescript"], maintainer: "Sequelize", homepage: "https://sequelize.org" },
  typeorm: { license: "mit", popularity: 60, complexity: 55, learningCurveDays: 4, languages: ["typescript"], maintainer: "TypeORM", homepage: "https://typeorm.io" },
  mongoose: { license: "mit", popularity: 75, complexity: 35, learningCurveDays: 2, languages: ["typescript"], maintainer: "Automattic", homepage: "https://mongoosejs.com" },

  // QUEUE
  rabbitmq: { license: "mpl", popularity: 70, complexity: 55, learningCurveDays: 4, languages: ["any"], maintainer: "VMware", homepage: "https://www.rabbitmq.com" },

  // AUTH
  clerk: { license: "proprietary-saas", popularity: 80, complexity: 20, learningCurveDays: 1, languages: ["typescript"], maintainer: "Clerk", homepage: "https://clerk.com" },
  "better-auth": { license: "mit", popularity: 55, complexity: 30, learningCurveDays: 2, languages: ["typescript"], maintainer: "Better Auth", homepage: "https://www.better-auth.com" },
  auth0: { license: "proprietary-saas", popularity: 80, complexity: 35, learningCurveDays: 3, languages: ["any"], maintainer: "Okta", homepage: "https://auth0.com" },
  okta: { license: "proprietary-saas", popularity: 75, complexity: 50, learningCurveDays: 5, languages: ["any"], maintainer: "Okta", homepage: "https://www.okta.com" },
  keycloak: { license: "apache-2", popularity: 60, complexity: 70, learningCurveDays: 7, languages: ["any"], maintainer: "Red Hat", homepage: "https://www.keycloak.org" },
  lucia: { license: "mit", popularity: 50, complexity: 40, learningCurveDays: 3, languages: ["typescript"], maintainer: "pilcrowOnPaper", homepage: "https://lucia-auth.com" },
  passport: { license: "mit", popularity: 65, complexity: 35, learningCurveDays: 3, languages: ["typescript"], maintainer: "Jared Hanson", homepage: "https://www.passportjs.org" },
  fusionauth: { license: "proprietary-saas", popularity: 50, complexity: 50, learningCurveDays: 4, languages: ["any"], maintainer: "FusionAuth", homepage: "https://fusionauth.io" },

  // AI
  gemini: { license: "proprietary-saas", popularity: 90, complexity: 25, learningCurveDays: 1, languages: ["any"], maintainer: "Google DeepMind", homepage: "https://ai.google.dev" },
  anthropic: { license: "proprietary-saas", popularity: 92, complexity: 25, learningCurveDays: 1, languages: ["any"], maintainer: "Anthropic", homepage: "https://docs.anthropic.com" },
  openai: { license: "proprietary-saas", popularity: 96, complexity: 25, learningCurveDays: 1, languages: ["any"], maintainer: "OpenAI", homepage: "https://platform.openai.com" },
  langchain: { license: "mit", popularity: 80, complexity: 55, learningCurveDays: 5, languages: ["typescript", "python"], maintainer: "LangChain Inc.", homepage: "https://www.langchain.com" },
  huggingface: { license: "apache-2", popularity: 85, complexity: 40, learningCurveDays: 4, languages: ["python"], maintainer: "Hugging Face", homepage: "https://huggingface.co" },

  // SEARCH
  qdrant: { license: "apache-2", popularity: 70, complexity: 35, learningCurveDays: 2, languages: ["python", "typescript"], maintainer: "Qdrant", homepage: "https://qdrant.tech" },
  algolia: { license: "proprietary-saas", popularity: 75, complexity: 25, learningCurveDays: 2, languages: ["any"], maintainer: "Algolia", homepage: "https://www.algolia.com" },
  elasticsearch: { license: "elastic", popularity: 80, complexity: 60, learningCurveDays: 7, languages: ["any"], maintainer: "Elastic NV", homepage: "https://www.elastic.co" },

  // STORAGE
  cloudinary: { license: "proprietary-saas", popularity: 75, complexity: 25, learningCurveDays: 1, languages: ["any"], maintainer: "Cloudinary", homepage: "https://cloudinary.com" },

  // FRONTEND DEPLOY
  "vercel-frontend": { license: "proprietary-saas", popularity: 92, complexity: 15, learningCurveDays: 1, languages: ["any"], maintainer: "Vercel", homepage: "https://vercel.com" },
  "netlify-frontend": { license: "proprietary-saas", popularity: 75, complexity: 15, learningCurveDays: 1, languages: ["any"], maintainer: "Netlify", homepage: "https://www.netlify.com" },
  "cloudflare-pages": { license: "proprietary-saas", popularity: 70, complexity: 20, learningCurveDays: 1, languages: ["any"], maintainer: "Cloudflare", homepage: "https://pages.cloudflare.com" },

  // BACKEND DEPLOY
  "vercel-backend": { license: "proprietary-saas", popularity: 85, complexity: 15, learningCurveDays: 1, languages: ["typescript"], maintainer: "Vercel", homepage: "https://vercel.com/functions" },
  "railway-backend": { license: "proprietary-saas", popularity: 60, complexity: 20, learningCurveDays: 1, languages: ["any"], maintainer: "Railway", homepage: "https://railway.com" },
  "render-backend": { license: "proprietary-saas", popularity: 60, complexity: 20, learningCurveDays: 1, languages: ["any"], maintainer: "Render", homepage: "https://render.com" },
  "flyio-backend": { license: "proprietary-saas", popularity: 65, complexity: 30, learningCurveDays: 2, languages: ["any"], maintainer: "Fly.io", homepage: "https://fly.io" },
  "cloudflare-workers": { license: "proprietary-saas", popularity: 75, complexity: 25, learningCurveDays: 2, languages: ["typescript", "javascript"], maintainer: "Cloudflare", homepage: "https://workers.cloudflare.com" },
  docker: { license: "apache-2", popularity: 95, complexity: 40, learningCurveDays: 3, languages: ["any"], maintainer: "Docker, Inc.", homepage: "https://www.docker.com" },
  kubernetes: { license: "apache-2", popularity: 80, complexity: 85, learningCurveDays: 21, languages: ["any"], maintainer: "CNCF", homepage: "https://kubernetes.io" },

  // AUTOMATION
  "github-actions": { license: "proprietary-saas", popularity: 95, complexity: 30, learningCurveDays: 2, languages: ["yaml"], maintainer: "GitHub", homepage: "https://github.com/features/actions" },
  gitlab: { license: "mit", popularity: 65, complexity: 35, learningCurveDays: 3, languages: ["yaml"], maintainer: "GitLab", homepage: "https://about.gitlab.com" },
  jenkins: { license: "mit", popularity: 60, complexity: 70, learningCurveDays: 7, languages: ["groovy"], maintainer: "CDF", homepage: "https://www.jenkins.io" },
  turborepo: { license: "mpl", popularity: 70, complexity: 35, learningCurveDays: 3, languages: ["typescript"], maintainer: "Vercel", homepage: "https://turbo.build" },
  "playwright-automation": { license: "apache-2", popularity: 80, complexity: 35, learningCurveDays: 3, languages: ["typescript", "python"], maintainer: "Microsoft", homepage: "https://playwright.dev" },

  // TESTING
  "playwright-testing": { license: "apache-2", popularity: 85, complexity: 35, learningCurveDays: 3, languages: ["typescript"], maintainer: "Microsoft", homepage: "https://playwright.dev" },
  cypress: { license: "mit", popularity: 75, complexity: 35, learningCurveDays: 3, languages: ["typescript"], maintainer: "Cypress.io", homepage: "https://www.cypress.io" },
  vitest: { license: "mit", popularity: 80, complexity: 25, learningCurveDays: 1, languages: ["typescript"], maintainer: "Vitest Team", homepage: "https://vitest.dev" },

  // OBSERVABILITY
  sentry: { license: "bsl", popularity: 90, complexity: 25, learningCurveDays: 1, languages: ["any"], maintainer: "Sentry", homepage: "https://sentry.io" },
  grafana: { license: "agpl", popularity: 85, complexity: 50, learningCurveDays: 4, languages: ["any"], maintainer: "Grafana Labs", homepage: "https://grafana.com" },
  datadog: { license: "proprietary-saas", popularity: 90, complexity: 35, learningCurveDays: 3, languages: ["any"], maintainer: "Datadog", homepage: "https://www.datadoghq.com" },

  // ANALYTICS
  "google-analytics": { license: "proprietary-saas", popularity: 95, complexity: 25, learningCurveDays: 1, languages: ["any"], maintainer: "Google", homepage: "https://analytics.google.com" },
  posthog: { license: "mit", popularity: 80, complexity: 30, learningCurveDays: 1, languages: ["any"], maintainer: "PostHog", homepage: "https://posthog.com" },
  mixpanel: { license: "proprietary-saas", popularity: 75, complexity: 25, learningCurveDays: 1, languages: ["any"], maintainer: "Mixpanel", homepage: "https://mixpanel.com" },

  // CMS
  contentful: { license: "proprietary-saas", popularity: 75, complexity: 30, learningCurveDays: 2, languages: ["any"], maintainer: "Contentful", homepage: "https://www.contentful.com" },
  sanity: { license: "mit", popularity: 70, complexity: 35, learningCurveDays: 3, languages: ["typescript"], maintainer: "Sanity", homepage: "https://www.sanity.io" },
  strapi: { license: "mit", popularity: 70, complexity: 40, learningCurveDays: 3, languages: ["typescript"], maintainer: "Strapi", homepage: "https://strapi.io" },

  // PAYMENTS
  stripe: { license: "proprietary-saas", popularity: 96, complexity: 25, learningCurveDays: 2, languages: ["any"], maintainer: "Stripe", homepage: "https://stripe.com" },
  paypal: { license: "proprietary-saas", popularity: 80, complexity: 30, learningCurveDays: 2, languages: ["any"], maintainer: "PayPal", homepage: "https://developer.paypal.com" },
  paddle: { license: "proprietary-saas", popularity: 60, complexity: 30, learningCurveDays: 2, languages: ["any"], maintainer: "Paddle", homepage: "https://www.paddle.com" },
};

export const TECHNOLOGY_ROWS = TECHNOLOGIES.map((tech) => {
  const meta = techMeta[tech.id];
  return {
    id: tech.id,
    name: tech.name,
    summary: tech.summary,
    categoryId: tech.category,
    iconHex: tech.icon.hex,
    iconPath: tech.icon.path,
    license: meta?.license ?? "open-source-other",
    popularity: meta?.popularity ?? 50,
    complexity: meta?.complexity ?? 40,
    learningCurveDays: meta?.learningCurveDays ?? 3,
    languages: meta?.languages ?? [],
    maintainer: meta?.maintainer,
    homepage: meta?.homepage,
    modes: tech.modes.map(String),
    rationale: RATIONALES[tech.id] ?? null,
  };
});

// =====================================================================
// PRICING TIERS — hand-curated as of late April 2026.
// All prices in cents/month. Inline comments cite the source page.
// =====================================================================

export const PRICING_TIER_ROWS: SeedPricingTier[] = [
  // ----- DATABASES -----
  {
    id: "neon-free",
    technologyId: "postgres", // Neon proxies as Postgres in our model
    name: "Neon Free",
    monthlyBaseCents: 0,
    includedUnits: 5_000, // ~0.5 GB DB ≈ 5k MAU at 100 KB/user
    freeUnitCeiling: 5_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0,
    minScale: 0,
    maxScale: 5_000,
    notes: "0.5 GB storage, 191 compute hours, 1 project.",
    source: "https://neon.tech/pricing",
  },
  {
    id: "neon-launch",
    technologyId: "postgres",
    name: "Neon Launch",
    monthlyBaseCents: 1900,
    includedUnits: 100_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0.05,
    minScale: 5_000,
    maxScale: 100_000,
    notes: "10 GB storage; autoscaling up to 2 vCPU. Per-MAU overage estimated.",
    source: "https://neon.tech/pricing",
  },
  {
    id: "supabase-free",
    technologyId: "supabase",
    name: "Supabase Free",
    monthlyBaseCents: 0,
    includedUnits: 50_000,
    freeUnitCeiling: 50_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0,
    minScale: 0,
    maxScale: 50_000,
    notes: "500 MB DB, 50K MAU for Auth, 1 GB storage, projects pause after 1 week idle.",
    source: "https://supabase.com/pricing",
  },
  {
    id: "supabase-pro",
    technologyId: "supabase",
    name: "Supabase Pro",
    monthlyBaseCents: 2500,
    includedUnits: 100_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0.325, // $0.00325 per MAU = 0.325 cents/MAU
    minScale: 50_000,
    notes: "$25/mo: 8 GB DB, 100 GB bandwidth, 100K Auth MAUs included.",
    source: "https://supabase.com/pricing",
  },
  {
    id: "mysql-self-hosted",
    technologyId: "mysql",
    name: "Self-hosted",
    monthlyBaseCents: 0,
    includedUnits: 1e9,
    unitType: "flat",
    overagePerUnitCents: 0,
    notes: "Software is free; ops cost not modeled.",
    source: "https://www.mysql.com/about/legal/licensing/oem/",
  },
  {
    id: "mongodb-m0",
    technologyId: "mongodb",
    name: "Atlas M0 Free",
    monthlyBaseCents: 0,
    includedUnits: 5_000,
    freeUnitCeiling: 5_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0,
    minScale: 0,
    maxScale: 5_000,
    notes: "Shared 512 MB cluster. Free forever.",
    source: "https://www.mongodb.com/pricing",
  },
  {
    id: "mongodb-m10",
    technologyId: "mongodb",
    name: "Atlas M10",
    monthlyBaseCents: 5700,
    includedUnits: 50_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0.2,
    minScale: 5_000,
    notes: "Dedicated cluster from ~$57/mo (AWS, single region).",
    source: "https://www.mongodb.com/pricing",
  },
  {
    id: "redis-cloud-free",
    technologyId: "redis",
    name: "Redis Cloud Free",
    monthlyBaseCents: 0,
    includedUnits: 30,
    freeUnitCeiling: 30,
    unitType: "messages",
    overagePerUnitCents: 0,
    notes: "30 MB free tier, 30 connections, single AZ.",
    source: "https://redis.io/pricing/",
  },
  {
    id: "redis-cloud-essentials",
    technologyId: "redis",
    name: "Redis Cloud Essentials 250 MB",
    monthlyBaseCents: 700,
    includedUnits: 250,
    unitType: "messages",
    overagePerUnitCents: 0.04,
    minScale: 30,
    notes: "$7/mo for 250 MB; pricing tiers up steeply by capacity.",
    source: "https://redis.io/pricing/",
  },
  {
    id: "sqlite-self",
    technologyId: "sqlite",
    name: "Embedded",
    monthlyBaseCents: 0,
    includedUnits: 1e9,
    unitType: "flat",
    overagePerUnitCents: 0,
    notes: "Free; no managed offering except Turso/libSQL.",
    source: "https://www.sqlite.org",
  },
  {
    id: "firebase-spark",
    technologyId: "firebase",
    name: "Spark Free",
    monthlyBaseCents: 0,
    includedUnits: 50_000,
    freeUnitCeiling: 50_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0,
    minScale: 0,
    maxScale: 50_000,
    notes: "Free Firestore reads/writes/auth up to limits.",
    source: "https://firebase.google.com/pricing",
  },
  {
    id: "firebase-blaze",
    technologyId: "firebase",
    name: "Blaze Pay-as-go",
    monthlyBaseCents: 0,
    includedUnits: 50_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0.02,
    minScale: 50_000,
    notes: "$0.06/100k Firestore reads + auth at 50K MAU free; estimate per-MAU bill.",
    source: "https://firebase.google.com/pricing",
  },

  // ----- AI -----
  {
    id: "openai-paygo",
    technologyId: "openai",
    name: "Pay-as-go (gpt-4o-mini)",
    monthlyBaseCents: 0,
    includedUnits: 0,
    unitType: "monthly_active_users",
    // Per-MAU cost = 5K tokens/MAU at gpt-4o-mini blended ($0.15/$0.60 per 1M I/O ≈ $0.40/1M)
    // = 5000 * 0.0000004 USD = $0.002/MAU = 0.2 cents/MAU
    overagePerUnitCents: 0.2,
    minScale: 0,
    notes: "Cost model assumes 5,000 tokens/MAU/month at gpt-4o-mini blended pricing.",
    source: "https://openai.com/api/pricing/",
  },
  {
    id: "anthropic-paygo",
    technologyId: "anthropic",
    name: "Pay-as-go (Claude Haiku 3.5)",
    monthlyBaseCents: 0,
    includedUnits: 0,
    unitType: "monthly_active_users",
    // Haiku 3.5: $0.80/$4 per 1M I/O ≈ $2.40/1M blended; 5K/MAU = $0.012 = 1.2 cents/MAU
    overagePerUnitCents: 1.2,
    minScale: 0,
    notes: "Claude Haiku 3.5 blended pricing, 5K tokens/MAU/month.",
    source: "https://www.anthropic.com/pricing#api",
  },
  {
    id: "gemini-paygo",
    technologyId: "gemini",
    name: "Pay-as-go (Gemini Flash 2.0)",
    monthlyBaseCents: 0,
    includedUnits: 0,
    unitType: "monthly_active_users",
    // Flash 2.0: $0.075/$0.30 per 1M I/O ≈ $0.19/1M blended; 5K/MAU ≈ $0.001 = 0.1 cents/MAU
    overagePerUnitCents: 0.1,
    minScale: 0,
    notes: "Gemini 2.0 Flash blended pricing, 5K tokens/MAU/month.",
    source: "https://ai.google.dev/pricing",
  },
  {
    id: "huggingface-pro",
    technologyId: "huggingface",
    name: "PRO subscription",
    monthlyBaseCents: 900,
    includedUnits: 1_000_000,
    unitType: "tokens_combined",
    overagePerUnitCents: 0.0,
    notes: "$9/mo, generous Inference quota. Self-hosted weights are free.",
    source: "https://huggingface.co/pricing",
  },

  // ----- AUTH -----
  {
    id: "clerk-free",
    technologyId: "clerk",
    name: "Clerk Free",
    monthlyBaseCents: 0,
    includedUnits: 10_000,
    freeUnitCeiling: 10_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0,
    minScale: 0,
    maxScale: 10_000,
    notes: "10,000 MAU free. Branded email.",
    source: "https://clerk.com/pricing",
  },
  {
    id: "clerk-pro",
    technologyId: "clerk",
    name: "Clerk Pro",
    monthlyBaseCents: 2500,
    includedUnits: 10_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 2.0,
    minScale: 10_000,
    notes: "$25/mo + $0.02 per MAU above 10K. Org features extra.",
    source: "https://clerk.com/pricing",
  },
  {
    id: "auth0-free",
    technologyId: "auth0",
    name: "Auth0 Free",
    monthlyBaseCents: 0,
    includedUnits: 25_000,
    freeUnitCeiling: 25_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0,
    minScale: 0,
    maxScale: 25_000,
    notes: "25,000 MAU free for Free plan.",
    source: "https://auth0.com/pricing",
  },
  {
    id: "auth0-essentials",
    technologyId: "auth0",
    name: "Auth0 Essentials",
    monthlyBaseCents: 3500,
    includedUnits: 1_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 4.0,
    minScale: 25_000,
    notes: "$35/mo for 1,000 MAU; tiers escalate. Indicative only.",
    source: "https://auth0.com/pricing",
  },
  {
    id: "fusionauth-self",
    technologyId: "fusionauth",
    name: "Self-hosted Community",
    monthlyBaseCents: 0,
    includedUnits: 1e9,
    unitType: "flat",
    overagePerUnitCents: 0,
    notes: "Self-host community edition free; cloud + advanced features paid.",
    source: "https://fusionauth.io/pricing",
  },

  // ----- VECTOR / SEARCH -----
  {
    id: "qdrant-free",
    technologyId: "qdrant",
    name: "Qdrant Cloud Free",
    monthlyBaseCents: 0,
    includedUnits: 1, // 1 GB free
    freeUnitCeiling: 1,
    unitType: "gb_storage",
    overagePerUnitCents: 0,
    notes: "1 GB free cluster.",
    source: "https://qdrant.tech/pricing/",
  },
  {
    id: "qdrant-paid",
    technologyId: "qdrant",
    name: "Qdrant Cloud (1 vCPU, 4 GB)",
    monthlyBaseCents: 2500,
    includedUnits: 4,
    unitType: "gb_storage",
    overagePerUnitCents: 1500,
    notes: "Indicative ~$25/mo for the smallest paid cluster.",
    source: "https://qdrant.tech/pricing/",
  },
  {
    id: "algolia-build",
    technologyId: "algolia",
    name: "Build Free",
    monthlyBaseCents: 0,
    includedUnits: 10_000,
    freeUnitCeiling: 10_000,
    unitType: "requests",
    overagePerUnitCents: 0,
    notes: "10K free requests/month + 1M records.",
    source: "https://www.algolia.com/pricing",
  },
  {
    id: "algolia-grow",
    technologyId: "algolia",
    name: "Grow",
    monthlyBaseCents: 0,
    includedUnits: 10_000,
    unitType: "requests",
    overagePerUnitCents: 0.05,
    minScale: 10_000,
    notes: "$0.50/1k requests after free tier (rounded for model).",
    source: "https://www.algolia.com/pricing",
  },

  // ----- STORAGE -----
  {
    id: "cloudinary-free",
    technologyId: "cloudinary",
    name: "Cloudinary Free",
    monthlyBaseCents: 0,
    includedUnits: 25,
    freeUnitCeiling: 25,
    unitType: "gb_storage",
    overagePerUnitCents: 0,
    notes: "25 credits/month free; ~25K transformations or 25 GB bandwidth.",
    source: "https://cloudinary.com/pricing",
  },
  {
    id: "cloudinary-plus",
    technologyId: "cloudinary",
    name: "Cloudinary Plus",
    monthlyBaseCents: 9900,
    includedUnits: 225,
    unitType: "gb_storage",
    overagePerUnitCents: 50,
    minScale: 25,
    notes: "$99/mo, 225 credits.",
    source: "https://cloudinary.com/pricing",
  },

  // ----- DEPLOY: FRONTEND -----
  {
    id: "vercel-hobby",
    technologyId: "vercel-frontend",
    name: "Vercel Hobby",
    monthlyBaseCents: 0,
    includedUnits: 100_000,
    freeUnitCeiling: 100_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0,
    minScale: 0,
    maxScale: 100_000,
    notes: "100 GB bandwidth ≈ 100K MAU at 1 MB/MAU; non-commercial only.",
    source: "https://vercel.com/pricing",
  },
  {
    id: "vercel-pro",
    technologyId: "vercel-frontend",
    name: "Vercel Pro",
    monthlyBaseCents: 2000,
    includedUnits: 1_000_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0.04,
    minScale: 100_000,
    notes: "$20/seat/mo; 1 TB bandwidth incl. ≈ 1M MAU.",
    source: "https://vercel.com/pricing",
  },
  {
    id: "netlify-starter",
    technologyId: "netlify-frontend",
    name: "Netlify Starter",
    monthlyBaseCents: 0,
    includedUnits: 100_000,
    freeUnitCeiling: 100_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0,
    minScale: 0,
    maxScale: 100_000,
    notes: "100 GB bandwidth; 300 build minutes.",
    source: "https://www.netlify.com/pricing/",
  },
  {
    id: "netlify-pro",
    technologyId: "netlify-frontend",
    name: "Netlify Pro",
    monthlyBaseCents: 1900,
    includedUnits: 1_000_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0.04,
    minScale: 100_000,
    notes: "$19/seat/mo, 1 TB bandwidth.",
    source: "https://www.netlify.com/pricing/",
  },
  {
    id: "cf-pages-free",
    technologyId: "cloudflare-pages",
    name: "Pages Free",
    monthlyBaseCents: 0,
    includedUnits: 1e9,
    freeUnitCeiling: 1e9,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0,
    notes: "Unlimited bandwidth/static requests; 500 builds/mo cap.",
    source: "https://pages.cloudflare.com/",
  },

  // ----- DEPLOY: BACKEND -----
  {
    id: "vercel-functions",
    technologyId: "vercel-backend",
    name: "Vercel Functions (incl. with hosting plan)",
    monthlyBaseCents: 0,
    includedUnits: 100_000,
    freeUnitCeiling: 100_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0,
    notes: "Bundled with frontend plan; assumes Hobby/Pro covers function exec.",
    source: "https://vercel.com/pricing",
  },
  {
    id: "railway-hobby",
    technologyId: "railway-backend",
    name: "Railway Hobby",
    monthlyBaseCents: 500,
    includedUnits: 50_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0.05,
    notes: "$5/mo execution credit; usage-based.",
    source: "https://railway.com/pricing",
  },
  {
    id: "render-starter",
    technologyId: "render-backend",
    name: "Render Web Service Starter",
    monthlyBaseCents: 700,
    includedUnits: 50_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0.04,
    notes: "$7/mo for 0.5 CPU / 512 MB RAM web service.",
    source: "https://render.com/pricing",
  },
  {
    id: "flyio-launch",
    technologyId: "flyio-backend",
    name: "Fly Launch (pay-as-go)",
    monthlyBaseCents: 0,
    includedUnits: 0,
    unitType: "minutes_compute",
    overagePerUnitCents: 0.05,
    notes: "No free tier as of Oct 2024. Pay-as-go from ~$1.94 / shared-1x VM-month.",
    source: "https://fly.io/docs/about/pricing/",
  },
  {
    id: "cf-workers-free",
    technologyId: "cloudflare-workers",
    name: "Workers Free",
    monthlyBaseCents: 0,
    includedUnits: 100_000, // requests/day → ~3M/mo; we coarsen by mapping to MAU
    freeUnitCeiling: 100_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0,
    minScale: 0,
    maxScale: 100_000,
    notes: "100K requests/day free. Approximates 100K MAU at 30 req/MAU/mo.",
    source: "https://workers.cloudflare.com/",
  },
  {
    id: "cf-workers-paid",
    technologyId: "cloudflare-workers",
    name: "Workers Paid",
    monthlyBaseCents: 500,
    includedUnits: 1_000_000,
    unitType: "monthly_active_users",
    overagePerUnitCents: 0.001,
    minScale: 100_000,
    notes: "$5/mo + $0.30/M requests above 10M.",
    source: "https://workers.cloudflare.com/",
  },

  // ----- OBSERVABILITY -----
  {
    id: "sentry-developer",
    technologyId: "sentry",
    name: "Sentry Developer",
    monthlyBaseCents: 0,
    includedUnits: 5_000,
    freeUnitCeiling: 5_000,
    unitType: "events",
    overagePerUnitCents: 0,
    notes: "5K errors + 10K spans/mo. 1 user.",
    source: "https://sentry.io/pricing/",
  },
  {
    id: "sentry-team",
    technologyId: "sentry",
    name: "Sentry Team",
    monthlyBaseCents: 2600,
    includedUnits: 50_000,
    unitType: "events",
    overagePerUnitCents: 0.05,
    minScale: 5_000,
    notes: "$26/mo, scales with reserved volume.",
    source: "https://sentry.io/pricing/",
  },
  {
    id: "datadog-pro",
    technologyId: "datadog",
    name: "Datadog Pro (per host)",
    monthlyBaseCents: 1500,
    includedUnits: 1,
    unitType: "seats",
    overagePerUnitCents: 0,
    notes: "$15/host/month for Infrastructure Pro (annual billing).",
    source: "https://www.datadoghq.com/pricing/",
  },
  {
    id: "grafana-cloud-free",
    technologyId: "grafana",
    name: "Grafana Cloud Free",
    monthlyBaseCents: 0,
    includedUnits: 50_000,
    freeUnitCeiling: 50_000,
    unitType: "events",
    overagePerUnitCents: 0,
    notes: "10k metrics, 50 GB logs/traces, 14-day retention; free forever.",
    source: "https://grafana.com/pricing/",
  },

  // ----- ANALYTICS -----
  {
    id: "posthog-free",
    technologyId: "posthog",
    name: "PostHog Free",
    monthlyBaseCents: 0,
    includedUnits: 1_000_000,
    freeUnitCeiling: 1_000_000,
    unitType: "events",
    overagePerUnitCents: 0,
    notes: "1M product events/month + 5K session replays + 1M flag requests free.",
    source: "https://posthog.com/pricing",
  },
  {
    id: "posthog-paid",
    technologyId: "posthog",
    name: "PostHog Paid (events)",
    monthlyBaseCents: 0,
    includedUnits: 1_000_000,
    unitType: "events",
    overagePerUnitCents: 0.0031, // $0.31 per 100k events ≈ 0.0031c/event
    minScale: 1_000_000,
    notes: "Pay-as-go after free tier. Discounts at high volume.",
    source: "https://posthog.com/pricing",
  },
  {
    id: "google-analytics",
    technologyId: "google-analytics",
    name: "GA4",
    monthlyBaseCents: 0,
    includedUnits: 1e9,
    unitType: "flat",
    overagePerUnitCents: 0,
    notes: "GA4 standard is free; GA360 enterprise tier requires sales.",
    source: "https://support.google.com/analytics/answer/11202874",
  },
  {
    id: "mixpanel-free",
    technologyId: "mixpanel",
    name: "Mixpanel Free",
    monthlyBaseCents: 0,
    includedUnits: 1_000_000,
    freeUnitCeiling: 1_000_000,
    unitType: "events",
    overagePerUnitCents: 0,
    notes: "1M events/month, basic features.",
    source: "https://mixpanel.com/pricing/",
  },

  // ----- PAYMENTS -----
  {
    id: "stripe-paygo",
    technologyId: "stripe",
    name: "Stripe Pay-as-go",
    monthlyBaseCents: 0,
    includedUnits: 0,
    unitType: "monthly_active_users",
    overagePerUnitCents: 1.5,
    notes: "Approximation: 2.9% + $0.30 per charge × ~5% paying ratio × $30 ARPU.",
    source: "https://stripe.com/pricing",
  },
  {
    id: "paddle-paygo",
    technologyId: "paddle",
    name: "Paddle Merchant of Record",
    monthlyBaseCents: 0,
    includedUnits: 0,
    unitType: "monthly_active_users",
    overagePerUnitCents: 2.0,
    notes: "5% + $0.50/transaction; covers tax.",
    source: "https://www.paddle.com/pricing",
  },

  // ----- CMS -----
  {
    id: "sanity-free",
    technologyId: "sanity",
    name: "Sanity Free",
    monthlyBaseCents: 0,
    includedUnits: 1e9,
    freeUnitCeiling: 100_000,
    unitType: "documents",
    overagePerUnitCents: 0,
    notes: "Generous free tier for solo and small teams.",
    source: "https://www.sanity.io/pricing",
  },
  {
    id: "sanity-growth",
    technologyId: "sanity",
    name: "Sanity Growth",
    monthlyBaseCents: 9900,
    includedUnits: 1_000_000,
    unitType: "documents",
    overagePerUnitCents: 0.001,
    minScale: 100_000,
    notes: "$99/mo for Growth tier.",
    source: "https://www.sanity.io/pricing",
  },
  {
    id: "contentful-free",
    technologyId: "contentful",
    name: "Contentful Free",
    monthlyBaseCents: 0,
    includedUnits: 25_000,
    freeUnitCeiling: 25_000,
    unitType: "documents",
    overagePerUnitCents: 0,
    notes: "25K records, 5 users, 2 locales.",
    source: "https://www.contentful.com/pricing/",
  },
  {
    id: "contentful-basic",
    technologyId: "contentful",
    name: "Contentful Basic",
    monthlyBaseCents: 30000,
    includedUnits: 1_000_000,
    unitType: "documents",
    overagePerUnitCents: 0.001,
    minScale: 25_000,
    notes: "$300/mo (annual) starting price.",
    source: "https://www.contentful.com/pricing/",
  },

  // ----- AUTOMATION -----
  {
    id: "github-actions-free",
    technologyId: "github-actions",
    name: "GitHub Actions (Free, Linux runners)",
    monthlyBaseCents: 0,
    includedUnits: 2_000,
    freeUnitCeiling: 2_000,
    unitType: "minutes_compute",
    overagePerUnitCents: 0,
    notes: "2,000 min/mo for private repos on free plan; public repos unlimited.",
    source: "https://github.com/pricing",
  },
];

// =====================================================================
// COMPATIBILITY (a curated subset; -1..+1)
// =====================================================================

export const COMPATIBILITY_ROWS: SeedCompatibility[] = [
  // ORM ↔ DB
  { techAId: "drizzle", techBId: "postgres", score: 0.95, note: "First-class driver, including the Neon serverless HTTP driver." },
  { techAId: "drizzle", techBId: "supabase", score: 0.9, note: "Works seamlessly via Supabase's Postgres connection." },
  { techAId: "drizzle", techBId: "mysql", score: 0.7, note: "Supported but the Postgres driver is the primary target." },
  { techAId: "drizzle", techBId: "sqlite", score: 0.85, note: "Edge-friendly with libSQL/Turso." },
  { techAId: "drizzle", techBId: "mongodb", score: -1, note: "Drizzle is SQL-only; use Mongoose." },
  { techAId: "prisma", techBId: "postgres", score: 0.9, note: "Standard combo." },
  { techAId: "prisma", techBId: "mongodb", score: 0.7, note: "Supported but missing some MongoDB-specific features." },
  { techAId: "mongoose", techBId: "mongodb", score: 0.95, note: "Default ODM." },
  { techAId: "mongoose", techBId: "postgres", score: -1, note: "Mongoose is MongoDB-specific." },

  // Frontend deploy ↔ Frontend
  { techAId: "vercel-frontend", techBId: "nextjs", score: 1, note: "Next.js was designed alongside Vercel." },
  { techAId: "vercel-frontend", techBId: "remix", score: 0.85, note: "Remix runs cleanly on Vercel." },
  { techAId: "cloudflare-pages", techBId: "astro", score: 0.95, note: "Astro + Pages is a canonical zero-JS combo." },
  { techAId: "cloudflare-pages", techBId: "nextjs", score: 0.6, note: "Possible via @cloudflare/next-on-pages but not all features supported." },

  // Edge runtime ↔ frameworks
  { techAId: "cloudflare-workers", techBId: "hono", score: 1, note: "Hono targets Workers as a primary runtime." },
  { techAId: "cloudflare-workers", techBId: "express", score: -0.5, note: "Express expects Node APIs; needs a polyfill layer." },
  { techAId: "cloudflare-workers", techBId: "drizzle", score: 0.9, note: "Drizzle's HTTP drivers (Neon, Turso) work on Workers." },

  // Auth ↔ Frontend
  { techAId: "clerk", techBId: "nextjs", score: 0.95, note: "Native Next.js middleware + components." },
  { techAId: "clerk", techBId: "remix", score: 0.7, note: "Supported via @clerk/remix." },
  { techAId: "better-auth", techBId: "nextjs", score: 0.9, note: "First-class Next.js example apps." },
  { techAId: "better-auth", techBId: "drizzle", score: 0.95, note: "Drizzle is the default DB adapter." },

  // AI ↔ Orchestration
  { techAId: "langchain", techBId: "openai", score: 0.95, note: "OpenAI is the default chat model integration." },
  { techAId: "langchain", techBId: "anthropic", score: 0.9, note: "Native ChatAnthropic." },
  { techAId: "langchain", techBId: "gemini", score: 0.85, note: "ChatGoogleGenerativeAI integration." },
  { techAId: "langchain", techBId: "qdrant", score: 0.9, note: "Native vectorstore wrapper." },
  { techAId: "qdrant", techBId: "openai", score: 0.85, note: "Pair OpenAI embeddings with Qdrant payload filtering." },

  // 3D / WebGL
  { techAId: "nextjs", techBId: "react", score: 1, note: "Same library." },
  { techAId: "react", techBId: "tailwind", score: 0.95, note: "Default styling combo." },

  // Frameworks that share runtime
  { techAId: "node-runtime", techBId: "express", score: 0.95, note: "Native combo." },
  { techAId: "node-runtime", techBId: "nest", score: 0.95, note: "Built for Node." },
  { techAId: "bun-runtime", techBId: "hono", score: 0.95, note: "Hono runs natively on Bun." },
  { techAId: "deno-runtime", techBId: "hono", score: 0.9, note: "Hono runs natively on Deno." },

  // Stripe ↔ frontend frameworks
  { techAId: "stripe", techBId: "nextjs", score: 0.9, note: "Excellent SDK + Stripe.js + webhook handlers." },

  // GraphQL combos
  { techAId: "apollo-graphql", techBId: "nest", score: 0.9, note: "First-class Nest module." },
  { techAId: "graph-ql", techBId: "react", score: 0.85, note: "Apollo or urql client lib." },

  // Search / data combos
  { techAId: "algolia", techBId: "nextjs", score: 0.85, note: "Hosted search + InstantSearch React works well." },

  // Anti-patterns
  { techAId: "kubernetes", techBId: "vercel-frontend", score: -0.6, note: "Don't run K8s if you're already on Vercel for the FE." },
  { techAId: "datadog", techBId: "posthog", score: 0.4, note: "Different concerns (infra vs product)." },
];

// =====================================================================
// OPTIMIZATIONS (scenarios)
// =====================================================================

export const OPTIMIZATION_ROWS: SeedOptimization[] = [
  // 3D rendering
  {
    id: "opt-3d-vite",
    scenarioSlug: "3d-rendering",
    technologyId: "nextjs",
    recommendAddIds: ["react"],
    recommendRemoveIds: [],
    note: "Next.js works for 3D but SSR can break WebGL contexts. Use dynamic({ ssr: false }) for the canvas, or migrate the 3D-heavy route to a Vite SPA.",
  },
  {
    id: "opt-3d-svelte",
    scenarioSlug: "3d-rendering",
    recommendAddIds: ["svelte"],
    recommendRemoveIds: [],
    note: "Svelte + threlte gives a smaller runtime than React Three Fiber.",
  },
  {
    id: "opt-3d-cdn",
    scenarioSlug: "3d-rendering",
    recommendAddIds: ["cloudflare-pages"],
    recommendRemoveIds: [],
    note: "Push the 3D bundle to a global CDN (Cloudflare Pages) — large GLB/GLTF assets benefit hugely from edge caching.",
  },

  // Cheapest free tier
  {
    id: "opt-cheap-supabase",
    scenarioSlug: "cheapest-free",
    recommendAddIds: ["supabase", "drizzle", "cloudflare-pages", "cloudflare-workers", "posthog"],
    recommendRemoveIds: ["clerk", "datadog"],
    note: "Supabase auth is included in the free tier; Cloudflare bandwidth is free; PostHog covers analytics + flags + replays in one tool.",
  },

  // Lowest cold start
  {
    id: "opt-cold-workers",
    scenarioSlug: "lowest-cold-start",
    recommendAddIds: ["cloudflare-workers", "hono", "drizzle"],
    recommendRemoveIds: ["nest", "express"],
    note: "V8 isolates start in <5 ms; Hono is web-standard and tiny; Drizzle's HTTP drivers don't open TCP sockets.",
  },

  // Strongest type safety
  {
    id: "opt-types-trpc",
    scenarioSlug: "strongest-types",
    recommendAddIds: ["typescript", "trpc", "drizzle", "vitest"],
    recommendRemoveIds: ["graph-ql", "express"],
    note: "tRPC + Drizzle gives end-to-end inferred types from DB to the React hook. GraphQL needs codegen; Express has lax typings.",
  },

  // GPU compute guide
  {
    id: "opt-gpu-modal",
    scenarioSlug: "gpu-compute",
    recommendAddIds: ["fastapi", "huggingface", "docker"],
    recommendRemoveIds: [],
    note: "Modal: per-second GPUs, free credits monthly. Lambda Cloud: cheapest H100 spot. Vast.ai: spot-priced consumer GPUs. Colab: free T4 for prototypes.",
  },
];

// =====================================================================
// PRESETS (mirror src/lib/presets.ts — DB becomes source of truth)
// =====================================================================

export const PRESET_ROWS = PRESETS.map((preset) => ({
  id: preset.id,
  parentId: preset.parentId,
  slug: preset.id,
  name: preset.name,
  blurb: preset.blurb,
  rationale: preset.rationale ?? null,
  mode: preset.mode,
  techIds: preset.techIds.map(String),
}));

// =====================================================================
// RATIONALES
// =====================================================================

export const RATIONALE_ROWS = Object.entries(RATIONALES).map(
  ([technologyId, whyMd]) => ({
    technologyId: technologyId as TechnologyId,
    slotLabel: "default",
    whyMd: whyMd as string,
  }),
);
