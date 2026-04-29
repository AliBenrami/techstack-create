import {
  TECHNOLOGY_MAP,
  type Technology,
  type TechnologyId,
} from "./stack-data";
import { type Slot } from "./stack-store";
import { type ResearchCatalog } from "./catalog.server";

type UnitType = ResearchCatalog["pricingTiers"][number]["unitType"];

/**
 * How many units of each `unitType` we expect to consume per monthly active
 * user. These are deliberately conservative defaults — not perfect, but they
 * give cost curves that are roughly the right shape so we can compare stacks.
 *
 * Override per-stack later via `pricing_tiers.notes`-driven heuristics if you
 * want to specialize (e.g. "high LLM intensity" presets).
 */
export const UNIT_RATIO_PER_MAU: Record<UnitType, number> = {
  monthly_active_users: 1,
  users: 1,
  requests: 30,
  queries: 30,
  tokens_input: 4_000,
  tokens_output: 1_000,
  tokens_combined: 5_000,
  gb_storage: 0.001,
  gb_bandwidth: 0.0002,
  gb_db: 0.0001,
  messages: 5,
  documents: 0.01,
  events: 50,
  minutes_compute: 0.005,
  seats: 0,
  flat: 0,
};

export type Scenario = {
  /** Monthly active users we are modeling. */
  mau: number;
};

export type TechCost = {
  technologyId: TechnologyId;
  technologyName: string;
  tierName: string | null;
  monthlyUsd: number;
  freeUntilMau: number; // smallest mau at which this tech leaves free tier
};

export type CostBreakdown = {
  total: TechCost[];
  monthlyUsd: number;
  freeUntilMau: number; // smallest of all techs (i.e., entire stack stays free up to this)
};

/** Cheapest tier given a usage in MAU. */
function pickTier(
  tech: Technology,
  tiers: ResearchCatalog["pricingTiers"],
  mau: number,
): { tier: ResearchCatalog["pricingTiers"][number] | null; costCents: number } {
  const techTiers = tiers.filter((t) => t.technologyId === tech.id);
  if (techTiers.length === 0) {
    return { tier: null, costCents: 0 };
  }

  let best: {
    tier: ResearchCatalog["pricingTiers"][number];
    costCents: number;
  } | null = null;

  for (const tier of techTiers) {
    const ratio = UNIT_RATIO_PER_MAU[tier.unitType] ?? 0;
    const usage = mau * ratio;

    if (usage < tier.minScale) continue;
    if (tier.maxScale != null && usage > tier.maxScale) continue;

    const overage = Math.max(0, usage - tier.includedUnits);
    const costCents = tier.monthlyBaseCents + overage * tier.overagePerUnitCents;

    if (best === null || costCents < best.costCents) {
      best = { tier, costCents };
    }
  }

  if (best) return best;

  // No tier matched the minScale window — extrapolate the highest tier that
  // exists (this happens at extreme N when we run past defined bounds).
  const fallback = [...techTiers].sort(
    (a, b) => (b.maxScale ?? Number.POSITIVE_INFINITY) -
      (a.maxScale ?? Number.POSITIVE_INFINITY),
  )[0];
  const ratio = UNIT_RATIO_PER_MAU[fallback.unitType] ?? 0;
  const usage = mau * ratio;
  const overage = Math.max(0, usage - fallback.includedUnits);
  const costCents = fallback.monthlyBaseCents + overage * fallback.overagePerUnitCents;
  return { tier: fallback, costCents };
}

/** First MAU value at which the tech is no longer fully free. Pay-as-you-go
 * techs (Stripe, OpenAI, etc.) never have a true free tier but they don't
 * "drag down" the stack's free ceiling either — for those we return Infinity
 * so the min over the stack reflects only techs with true free quotas. */
function freeUntilFor(
  tech: Technology,
  tiers: ResearchCatalog["pricingTiers"],
): number {
  const techTiers = tiers.filter((t) => t.technologyId === tech.id);
  if (techTiers.length === 0) {
    return Number.POSITIVE_INFINITY;
  }

  const freeTiers = techTiers.filter(
    (t) =>
      t.monthlyBaseCents === 0 &&
      t.overagePerUnitCents === 0 &&
      (t.freeUnitCeiling ?? t.includedUnits) > 0,
  );

  if (freeTiers.length === 0) {
    // No "free up to N" tier exists. If every tier has overagePerUnitCents
    // <= 0.5 cents/MAU and zero monthly base, treat as effectively-free for
    // free-tier display purposes (pure usage-based, scales with users).
    const allUsageBased = techTiers.every(
      (t) => t.monthlyBaseCents === 0 && t.overagePerUnitCents > 0,
    );
    return allUsageBased ? Number.POSITIVE_INFINITY : 0;
  }

  const best = freeTiers.reduce((acc, cur) => {
    const ceiling = cur.freeUnitCeiling ?? cur.includedUnits;
    const accCeiling = acc.freeUnitCeiling ?? acc.includedUnits;
    return ceiling > accCeiling ? cur : acc;
  });

  const ratio = UNIT_RATIO_PER_MAU[best.unitType] ?? 0;
  if (ratio === 0) return Number.POSITIVE_INFINITY;
  const ceiling = best.freeUnitCeiling ?? best.includedUnits;
  return ceiling / ratio;
}

export function costAtN(
  slots: Slot[],
  catalog: ResearchCatalog,
  scenario: Scenario,
): CostBreakdown {
  const total: TechCost[] = [];

  for (const slot of slots) {
    const tech = TECHNOLOGY_MAP[slot.technologyId];
    if (!tech) continue;
    const { tier, costCents } = pickTier(tech, catalog.pricingTiers, scenario.mau);
    total.push({
      technologyId: tech.id,
      technologyName: tech.name,
      tierName: tier?.name ?? null,
      monthlyUsd: costCents / 100,
      freeUntilMau: freeUntilFor(tech, catalog.pricingTiers),
    });
  }

  const monthlyUsd = total.reduce((sum, row) => sum + row.monthlyUsd, 0);
  const freeUntilMau = total.length
    ? Math.min(...total.map((t) => t.freeUntilMau))
    : Number.POSITIVE_INFINITY;

  return { total, monthlyUsd, freeUntilMau };
}

export type PerformanceBreakdown = {
  base: number;
  synergyBonus: number;
  scalingPenalty: number;
  score: number; // 0..100
  warnings: string[];
};

export function performanceScore(
  slots: Slot[],
  catalog: ResearchCatalog,
  scenario: Scenario,
): PerformanceBreakdown {
  const ids = new Set(slots.map((s) => s.technologyId));
  const warnings: string[] = [];

  let synergyBonus = 0;
  for (const row of catalog.compatibility) {
    if (ids.has(row.techAId as TechnologyId) && ids.has(row.techBId as TechnologyId)) {
      synergyBonus += row.score * 5;
    }
  }
  synergyBonus = Math.max(-25, Math.min(50, synergyBonus));

  let scalingPenalty = 0;
  if (ids.has("sqlite") && scenario.mau > 10_000) {
    scalingPenalty += 18;
    warnings.push("SQLite past ~10K concurrent users will bottleneck on writes.");
  }
  if (
    !ids.has("redis") &&
    !ids.has("cloudflare-workers") &&
    scenario.mau > 100_000
  ) {
    scalingPenalty += 8;
    warnings.push("No cache layer at >100K MAU — expect DB pressure.");
  }
  if (ids.has("kubernetes") && scenario.mau < 10_000) {
    scalingPenalty += 10;
    warnings.push("Kubernetes is overkill below ~10K MAU.");
  }
  if (ids.has("nest") && ids.has("cloudflare-workers")) {
    scalingPenalty += 6;
    warnings.push("NestJS doesn't run cleanly on Cloudflare Workers.");
  }
  if (
    ids.has("postgres") &&
    !ids.has("drizzle") &&
    !ids.has("prisma") &&
    !ids.has("typeorm") &&
    !ids.has("sequelize") &&
    !ids.has("supabase")
  ) {
    scalingPenalty += 4;
    warnings.push("Postgres without an ORM means hand-rolling migrations and types.");
  }

  const base = 50;
  const score = Math.max(0, Math.min(100, base + synergyBonus - scalingPenalty));

  return { base, synergyBonus, scalingPenalty, score, warnings };
}

export type EfficiencyBreakdown = {
  score: number; // 0..100
  perfPerDollar: number;
};

export function efficiencyScore(
  perf: PerformanceBreakdown,
  cost: CostBreakdown,
): EfficiencyBreakdown {
  const perfPerDollar = perf.score / Math.log10(cost.monthlyUsd + 10);
  // Normalize: at perf=100 and cost=0 → log10(10)=1 → ratio=100. Cap at 100.
  const score = Math.max(0, Math.min(100, perfPerDollar));
  return { perfPerDollar, score };
}

export type BurdenBreakdown = {
  score: number; // 0..100
  distinctLanguages: number;
  totalComplexity: number;
};

const LANGUAGE_HINTS: Partial<Record<TechnologyId, string[]>> = {
  python: ["fastapi", "django", "huggingface"] as TechnologyId[] as string[],
} as Partial<Record<TechnologyId, string[]>>;

const TECH_LANGS: Partial<Record<TechnologyId, string[]>> = {
  nextjs: ["typescript"],
  react: ["typescript"],
  vue: ["typescript"],
  svelte: ["typescript"],
  astro: ["typescript"],
  remix: ["typescript"],
  nuxt: ["typescript"],
  hono: ["typescript"],
  express: ["typescript"],
  nest: ["typescript"],
  fastify: ["typescript"],
  trpc: ["typescript"],
  drizzle: ["typescript"],
  prisma: ["typescript"],
  vitest: ["typescript"],
  fastapi: ["python"],
  django: ["python"],
  huggingface: ["python"],
  langchain: ["typescript", "python"],
  laravel: ["php"],
  rails: ["ruby"],
  springboot: ["java"],
  go: ["go"],
};

const COMPLEXITY: Partial<Record<TechnologyId, number>> = {
  nextjs: 55,
  react: 45,
  vue: 40,
  svelte: 35,
  astro: 35,
  remix: 50,
  nuxt: 45,
  hono: 30,
  express: 25,
  nest: 70,
  fastify: 40,
  fastapi: 35,
  django: 60,
  laravel: 60,
  rails: 65,
  springboot: 75,
  go: 45,
  postgres: 50,
  mysql: 45,
  mongodb: 45,
  sqlite: 25,
  redis: 35,
  drizzle: 25,
  prisma: 35,
  trpc: 30,
  langchain: 55,
  qdrant: 35,
  algolia: 25,
  elasticsearch: 60,
  docker: 40,
  kubernetes: 85,
  rabbitmq: 55,
  "cloudflare-workers": 25,
  "vercel-frontend": 15,
};

export function techBurden(slots: Slot[]): BurdenBreakdown {
  const langs = new Set<string>();
  let totalComplexity = 0;

  for (const slot of slots) {
    const langArr = TECH_LANGS[slot.technologyId];
    if (langArr) langArr.forEach((l) => langs.add(l));
    totalComplexity += COMPLEXITY[slot.technologyId] ?? 25;
  }

  const distinct = langs.size || 1;
  const raw = totalComplexity * (1 + 0.1 * (distinct - 1));
  // Normalize by an arbitrary "full stack" reference of 800
  const score = Math.max(0, Math.min(100, (raw / 800) * 100));
  return { score, distinctLanguages: distinct, totalComplexity };
}

/** Generate (mau, costUsd) sample series for the area chart. */
export function costSeries(
  slots: Slot[],
  catalog: ResearchCatalog,
  options: { points?: number; minMau?: number; maxMau?: number } = {},
): Array<{ mau: number; cost: number }> {
  const { points = 32, minMau = 10, maxMau = 10_000_000 } = options;
  if (slots.length === 0) return [];

  const out: Array<{ mau: number; cost: number }> = [];
  const logMin = Math.log10(minMau);
  const logMax = Math.log10(maxMau);
  const step = (logMax - logMin) / (points - 1);

  for (let i = 0; i < points; i += 1) {
    const mau = Math.round(Math.pow(10, logMin + step * i));
    const cost = costAtN(slots, catalog, { mau }).monthlyUsd;
    out.push({ mau, cost });
  }
  return out;
}

// Suppress unused-export warnings on the language hints map; placeholder for
// future per-tech-language matrices.
void LANGUAGE_HINTS;
