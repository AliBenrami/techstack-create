import "server-only";

import { eq } from "drizzle-orm";

import { getDb, schema } from "@/db/client";
import {
  COMPATIBILITY_ROWS,
  OPTIMIZATION_ROWS,
  PRICING_TIER_ROWS,
  RATIONALE_ROWS,
} from "@/db/seed/data";

export type PricingTier = typeof schema.pricingTiers.$inferSelect;
export type CompatibilityRow = typeof schema.compatibility.$inferSelect;
export type OptimizationRow = typeof schema.optimizations.$inferSelect;
export type RationaleRow = typeof schema.rationales.$inferSelect;
export type PresetRow = typeof schema.presets.$inferSelect;
export type TechnologyRow = typeof schema.technologies.$inferSelect;

export type ResearchCatalog = {
  pricingTiers: PricingTier[];
  compatibility: CompatibilityRow[];
  optimizations: OptimizationRow[];
  rationales: RationaleRow[];
};

/** Adapt the in-memory seed shape to the row shape consumers expect. */
function fromSeed(): ResearchCatalog {
  const now = new Date();
  return {
    pricingTiers: PRICING_TIER_ROWS.map((t) => ({
      id: t.id,
      technologyId: t.technologyId,
      name: t.name,
      monthlyBaseCents: t.monthlyBaseCents,
      includedUnits: t.includedUnits,
      freeUnitCeiling: t.freeUnitCeiling ?? null,
      unitType: t.unitType,
      overagePerUnitCents: t.overagePerUnitCents,
      minScale: t.minScale ?? 0,
      maxScale: t.maxScale ?? null,
      notes: t.notes ?? null,
      source: t.source ?? null,
      sourceCheckedAt: null,
      createdAt: now,
    })),
    compatibility: COMPATIBILITY_ROWS.map((c) => ({
      techAId: c.techAId,
      techBId: c.techBId,
      score: c.score,
      note: c.note ?? null,
    })),
    optimizations: OPTIMIZATION_ROWS.map((o) => ({
      id: o.id,
      scenarioSlug: o.scenarioSlug,
      technologyId: o.technologyId ?? null,
      recommendAddIds: o.recommendAddIds.map(String),
      recommendRemoveIds: o.recommendRemoveIds.map(String),
      note: o.note,
    })),
    rationales: RATIONALE_ROWS.map((r) => ({
      technologyId: r.technologyId,
      slotLabel: r.slotLabel,
      whyMd: r.whyMd,
    })),
  };
}

export async function loadResearchCatalog(): Promise<ResearchCatalog> {
  // Production / Neon: load live from the DB. Locally (no DATABASE_URL) we
  // skip the PGlite roundtrip and use the in-memory seed data directly.
  // This keeps dev UX zero-setup while still proving the DB path with
  // `npm run db:seed`.
  if (!process.env.DATABASE_URL?.trim()) {
    return fromSeed();
  }

  try {
    const db = await getDb();
    const [pricingTiers, compatibility, optimizations, rationales] =
      await Promise.all([
        db.select().from(schema.pricingTiers),
        db.select().from(schema.compatibility),
        db.select().from(schema.optimizations),
        db.select().from(schema.rationales),
      ]);
    return { pricingTiers, compatibility, optimizations, rationales };
  } catch (error) {
    console.error("DB catalog load failed; falling back to seed.", error);
    return fromSeed();
  }
}

export async function loadOptimizationsForScenario(scenario: string) {
  if (!process.env.DATABASE_URL?.trim()) {
    return OPTIMIZATION_ROWS.filter((row) => row.scenarioSlug === scenario).map(
      (row) => ({
        id: row.id,
        scenarioSlug: row.scenarioSlug,
        technologyId: row.technologyId ?? null,
        recommendAddIds: row.recommendAddIds.map(String),
        recommendRemoveIds: row.recommendRemoveIds.map(String),
        note: row.note,
      }),
    );
  }

  try {
    const db = await getDb();
    return await db
      .select()
      .from(schema.optimizations)
      .where(eq(schema.optimizations.scenarioSlug, scenario));
  } catch (error) {
    console.error("DB optimization load failed; falling back to seed.", error);
    return OPTIMIZATION_ROWS.filter((row) => row.scenarioSlug === scenario);
  }
}
