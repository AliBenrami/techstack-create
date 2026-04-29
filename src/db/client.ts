import "server-only";

import * as schema from "./schema";

type DrizzleClient = Awaited<ReturnType<typeof createClient>>;

let _client: DrizzleClient | null = null;

async function createClient() {
  const url = process.env.DATABASE_URL?.trim();

  if (url) {
    const { drizzle } = await import("drizzle-orm/neon-http");
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    return drizzle(sql, { schema, casing: "snake_case" });
  }

  // Local fallback: PGlite, persisted to .data/pglite so seeds survive across
  // dev-server restarts.
  const { drizzle } = await import("drizzle-orm/pglite");
  const { PGlite } = await import("@electric-sql/pglite");
  const dataDir = process.env.PGLITE_DIR ?? ".data/pglite";
  const client = new PGlite(dataDir);
  return drizzle(client, { schema, casing: "snake_case" });
}

/** Lazy singleton so we don't open multiple PGlite handles. */
export async function getDb(): Promise<DrizzleClient> {
  if (!_client) {
    _client = await createClient();
  }
  return _client;
}

export { schema };
