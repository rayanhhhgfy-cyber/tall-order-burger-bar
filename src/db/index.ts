import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

/* The burger builder itself needs no database, so the pool is only built
   when DATABASE_URL is set. Without it the app still builds and runs, and
   /api/health reports the database as unavailable instead of crashing. */
const databaseUrl = process.env.DATABASE_URL;

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const hasDb = Boolean(databaseUrl);

export const pool: Pool | undefined = databaseUrl
  ? (globalForDb.__arenaNextJsPostgresqlPool ??
    new Pool({
      connectionString: databaseUrl,
    }))
  : undefined;

if (pool && process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = pool ? drizzle(pool) : undefined;
