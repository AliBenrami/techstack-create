import { sql } from "drizzle-orm";
import {
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const unitTypeEnum = pgEnum("unit_type", [
  "users",
  "monthly_active_users",
  "requests",
  "queries",
  "tokens_input",
  "tokens_output",
  "tokens_combined",
  "gb_storage",
  "gb_bandwidth",
  "gb_db",
  "messages",
  "documents",
  "events",
  "minutes_compute",
  "seats",
  "flat",
]);

export const licenseEnum = pgEnum("license_kind", [
  "mit",
  "apache-2",
  "bsd",
  "agpl",
  "gpl",
  "mpl",
  "elastic",
  "ssl",
  "bsl",
  "proprietary-saas",
  "open-source-other",
  "mixed",
]);

export const presetGroupEnum = pgEnum("preset_group", [
  "web",
  "ai",
  "ml",
  "apis",
  "your-own",
]);

export const categories = pgTable("categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  slotOrder: integer("slot_order").notNull().default(0),
  modes: text("modes").array().notNull().default(sql`ARRAY[]::text[]`),
});

export const technologies = pgTable(
  "technologies",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    summary: text("summary").notNull(),
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    iconHex: text("icon_hex").notNull(),
    iconPath: text("icon_path").notNull(),
    license: licenseEnum("license"),
    popularity: integer("popularity_0_100"),
    complexity: integer("complexity_0_100"),
    learningCurveDays: integer("learning_curve_days"),
    languages: text("languages").array().notNull().default(sql`ARRAY[]::text[]`),
    maintainer: text("maintainer"),
    homepage: text("homepage"),
    /** Modes the technology shows up in. Mirrors `Technology.modes` in legacy data. */
    modes: text("modes").array().notNull().default(sql`ARRAY[]::text[]`),
    /** Markdown blurb shown in the "?" dialog. */
    rationale: text("rationale"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("technologies_category_idx").on(table.categoryId)],
);

/**
 * Pricing tiers per technology. We model usage-driven pricing as:
 *  - flat monthly base (`monthlyBaseCents`)
 *  - included free units of a single `unitType`
 *  - per-unit overage in cents
 *
 * Multiple tiers per technology represent the same product at different
 * subscription levels (free, pro, enterprise). The active tier is derived at
 * cost-calc time by picking the cheapest tier whose included units cover the
 * scenario load, falling back to the next tier with overage.
 */
export const pricingTiers = pgTable(
  "pricing_tiers",
  {
    id: text("id").primaryKey(),
    technologyId: text("technology_id")
      .notNull()
      .references(() => technologies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    monthlyBaseCents: integer("monthly_base_cents").notNull().default(0),
    /** Units included in the base monthly fee at no extra charge. */
    includedUnits: real("included_units").notNull().default(0),
    /** Same number, but as the "free tier ceiling" — when null, equals includedUnits. */
    freeUnitCeiling: real("free_unit_ceiling"),
    unitType: unitTypeEnum("unit_type").notNull(),
    overagePerUnitCents: real("overage_per_unit_cents").notNull().default(0),
    /** Lower bound (in unitType units) at which this tier becomes a candidate. */
    minScale: real("min_scale").notNull().default(0),
    /** Upper bound (in unitType units) above which this tier no longer applies. */
    maxScale: real("max_scale"),
    notes: text("notes"),
    /** Doc link or pricing page used to source this row. */
    source: text("source"),
    sourceCheckedAt: timestamp("source_checked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("pricing_tiers_tech_idx").on(table.technologyId)],
);

export const compatibility = pgTable(
  "compatibility",
  {
    techAId: text("tech_a_id")
      .notNull()
      .references(() => technologies.id, { onDelete: "cascade" }),
    techBId: text("tech_b_id")
      .notNull()
      .references(() => technologies.id, { onDelete: "cascade" }),
    /** -1 (incompatible) … 0 (neutral) … +1 (excellent fit). */
    score: real("score").notNull(),
    note: text("note"),
  },
  (table) => [
    primaryKey({ columns: [table.techAId, table.techBId] }),
    index("compatibility_a_idx").on(table.techAId),
    index("compatibility_b_idx").on(table.techBId),
  ],
);

export const optimizations = pgTable(
  "optimizations",
  {
    id: text("id").primaryKey(),
    scenarioSlug: text("scenario_slug").notNull(),
    /** Tech this is optimizing _for_ (e.g. nextjs in "3d-rendering"). */
    technologyId: text("technology_id")
      .references(() => technologies.id, { onDelete: "cascade" }),
    /** Recommended replacements / additions. */
    recommendAddIds: text("recommend_add_ids")
      .array()
      .notNull()
      .default(sql`ARRAY[]::text[]`),
    recommendRemoveIds: text("recommend_remove_ids")
      .array()
      .notNull()
      .default(sql`ARRAY[]::text[]`),
    note: text("note").notNull(),
  },
  (table) => [
    index("optimizations_scenario_idx").on(table.scenarioSlug),
    index("optimizations_tech_idx").on(table.technologyId),
  ],
);

export const rationales = pgTable(
  "rationales",
  {
    technologyId: text("technology_id")
      .notNull()
      .references(() => technologies.id, { onDelete: "cascade" }),
    slotLabel: text("slot_label").notNull().default("default"),
    whyMd: text("why_md").notNull(),
  },
  (table) => [primaryKey({ columns: [table.technologyId, table.slotLabel] })],
);

export const presets = pgTable("presets", {
  id: text("id").primaryKey(),
  parentId: presetGroupEnum("parent_id").notNull(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  blurb: text("blurb").notNull(),
  rationale: text("rationale"),
  mode: text("mode").notNull(),
  techIds: text("tech_ids")
    .array()
    .notNull()
    .default(sql`ARRAY[]::text[]`),
});

/** Free-text feature flags or properties, keyed by tech, useful for ad-hoc queries. */
export const techProperties = pgTable(
  "tech_properties",
  {
    technologyId: text("technology_id")
      .notNull()
      .references(() => technologies.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    value: jsonb("value").notNull(),
  },
  (table) => [primaryKey({ columns: [table.technologyId, table.key] })],
);

export type CategoryRow = typeof categories.$inferSelect;
export type TechnologyRow = typeof technologies.$inferSelect;
export type PricingTierRow = typeof pricingTiers.$inferSelect;
export type CompatibilityRow = typeof compatibility.$inferSelect;
export type OptimizationRow = typeof optimizations.$inferSelect;
export type RationaleRow = typeof rationales.$inferSelect;
export type PresetRow = typeof presets.$inferSelect;
