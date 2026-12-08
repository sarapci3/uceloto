import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

function getSslConfig():
  | { rejectUnauthorized: boolean }
  | undefined {
  // Yerel kurulumlarda davranış değişmez. SSL yalnızca açıkça istenirse açılır:
  // PGSSLMODE=require ortam değişkeni ya da bağlantı adresinde sslmode=require / ssl=true.
  const mode = process.env.PGSSLMODE?.toLowerCase();
  const wantsSsl =
    mode === "require" ||
    /[?&]sslmode=require/i.test(databaseUrl ?? "") ||
    /[?&]ssl=true/i.test(databaseUrl ?? "");
  if (!wantsSsl) return undefined;
  return { rejectUnauthorized: false };
}

const ssl = getSslConfig();

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString: databaseUrl,
    ...(ssl ? { ssl } : {}),
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool, { schema });
