/**
 * Seed runner.
 *
 *   pnpm db:push   – generate + apply migrations
 *   pnpm db:seed   – run this script (assumes migrations applied)
 *
 * For local PGlite use:
 *   pnpm db:reset  – wipe .data/pglite and re-seed
 */
import "dotenv/config";

import { sql } from "drizzle-orm";
import {
  drizzle as drizzleNeon,
} from "drizzle-orm/neon-http";
import {
  drizzle as drizzlePglite,
  type PgliteDatabase,
} from "drizzle-orm/pglite";
import { neon } from "@neondatabase/serverless";
import { PGlite } from "@electric-sql/pglite";
import { mkdir, readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";

import * as schema from "../schema";
import {
  CATEGORY_ROWS,
  COMPATIBILITY_ROWS,
  OPTIMIZATION_ROWS,
  PRESET_ROWS,
  PRICING_TIER_ROWS,
  RATIONALE_ROWS,
  TECHNOLOGY_ROWS,
} from "./data";

type AnyDb =
  | ReturnType<typeof drizzleNeon<typeof schema>>
  | PgliteDatabase<typeof schema>;

async function getRunner() {
  const url = process.env.DATABASE_URL?.trim();
  if (url) {
    const sqlClient = neon(url);
    const db = drizzleNeon(sqlClient, { schema, casing: "snake_case" });
    return { db, kind: "neon" as const, raw: sqlClient };
  }

  const dataDir = process.env.PGLITE_DIR ?? ".data/pglite";
  await mkdir(dataDir, { recursive: true });
  const client = new PGlite(dataDir);
  const db = drizzlePglite(client, { schema, casing: "snake_case" });
  return { db, kind: "pglite" as const, raw: client };
}

/** Apply the SQL migrations under ./drizzle in order. drizzle-kit doesn't
 * support PGlite directly, so we do this ourselves. Idempotent. */
async function applyMigrations(runner: Awaited<ReturnType<typeof getRunner>>) {
  const dir = resolve(process.cwd(), "drizzle");
  const files = (await readdir(dir))
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const fullPath = resolve(dir, file);
    const body = await readFile(fullPath, "utf-8");
    const statements = body
      .split("--> statement-breakpoint")
      .map((s) => s.trim())
      .filter(Boolean);

    for (const statement of statements) {
      try {
        if (runner.kind === "pglite") {
          await runner.raw.exec(statement);
        } else {
          await runner.raw.query(statement);
        }
      } catch (error: unknown) {
        const message =
          (error as { message?: string } | null)?.message ?? String(error);
        if (
          message.includes("already exists") ||
          message.includes("duplicate")
        ) {
          continue;
        }
        throw error;
      }
    }
  }
}

async function clearAll(db: AnyDb) {
  await db.execute(sql`DELETE FROM ${schema.compatibility}`);
  await db.execute(sql`DELETE FROM ${schema.optimizations}`);
  await db.execute(sql`DELETE FROM ${schema.rationales}`);
  await db.execute(sql`DELETE FROM ${schema.pricingTiers}`);
  await db.execute(sql`DELETE FROM ${schema.techProperties}`);
  await db.execute(sql`DELETE FROM ${schema.presets}`);
  await db.execute(sql`DELETE FROM ${schema.technologies}`);
  await db.execute(sql`DELETE FROM ${schema.categories}`);
}

async function seed() {
  const runner = await getRunner();
  const { db } = runner;

  console.log(`Seeding via ${runner.kind} client...`);

  await applyMigrations(runner);
  await clearAll(db);

  await db
    .insert(schema.categories)
    .values(CATEGORY_ROWS)
    .onConflictDoNothing();

  await db
    .insert(schema.technologies)
    .values(
      TECHNOLOGY_ROWS.map((row) => ({
        ...row,
        rationale: row.rationale ?? undefined,
      })),
    )
    .onConflictDoNothing();

  if (PRICING_TIER_ROWS.length) {
    await db
      .insert(schema.pricingTiers)
      .values(
        PRICING_TIER_ROWS.map((row) => ({
          ...row,
          freeUnitCeiling: row.freeUnitCeiling ?? null,
          minScale: row.minScale ?? 0,
          maxScale: row.maxScale ?? null,
          notes: row.notes ?? null,
        })),
      )
      .onConflictDoNothing();
  }

  if (COMPATIBILITY_ROWS.length) {
    await db
      .insert(schema.compatibility)
      .values(COMPATIBILITY_ROWS)
      .onConflictDoNothing();
  }

  if (OPTIMIZATION_ROWS.length) {
    await db
      .insert(schema.optimizations)
      .values(
        OPTIMIZATION_ROWS.map((row) => ({
          ...row,
          technologyId: row.technologyId ?? null,
        })),
      )
      .onConflictDoNothing();
  }

  if (RATIONALE_ROWS.length) {
    await db
      .insert(schema.rationales)
      .values(RATIONALE_ROWS)
      .onConflictDoNothing();
  }

  if (PRESET_ROWS.length) {
    await db
      .insert(schema.presets)
      .values(
        PRESET_ROWS.map((row) => ({
          ...row,
          rationale: row.rationale ?? null,
        })),
      )
      .onConflictDoNothing();
  }

  console.log(
    [
      `  ✓ ${CATEGORY_ROWS.length} categories`,
      `  ✓ ${TECHNOLOGY_ROWS.length} technologies`,
      `  ✓ ${PRICING_TIER_ROWS.length} pricing tiers`,
      `  ✓ ${COMPATIBILITY_ROWS.length} compatibility rows`,
      `  ✓ ${OPTIMIZATION_ROWS.length} optimizations`,
      `  ✓ ${RATIONALE_ROWS.length} rationales`,
      `  ✓ ${PRESET_ROWS.length} presets`,
    ].join("\n"),
  );

  if (runner.kind === "pglite") {
    await runner.raw.close();
  }

  console.log("Seed complete.");
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
