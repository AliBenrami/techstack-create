import "dotenv/config";
import { defineConfig } from "drizzle-kit";

const databaseUrl = process.env.DATABASE_URL;

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  casing: "snake_case",
  ...(databaseUrl
    ? {
        dbCredentials: {
          url: databaseUrl,
        },
      }
    : {
        // Drizzle Kit can introspect/generate against a Postgres URL only.
        // For PGlite local dev, generate a SQL migration with `db:generate`,
        // and apply it via the seed script's runMigrate helper.
        dbCredentials: {
          url: "postgres://localhost/_unused_",
        },
      }),
  verbose: true,
  strict: true,
});
