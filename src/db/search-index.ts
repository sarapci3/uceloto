import { sql } from "drizzle-orm";
import { db } from "./index";

/**
 * 13.000+ ürünlük katalogda hızlı arama için pg_trgm GIN indeksini ve
 * birleşik `search_text` kolonunu hazırlar. Idempotenttir.
 */
export async function ensureSearchInfrastructure(): Promise<void> {
  try {
    await db.execute(sql`CREATE EXTENSION IF NOT EXISTS pg_trgm`);
  } catch (error) {
    console.warn("[search-index] pg_trgm extension uyarısı:", error);
  }

  await db.execute(
    sql`ALTER TABLE parts ADD COLUMN IF NOT EXISTS search_text text NOT NULL DEFAULT ''`
  );

  try {
    await db.execute(
      sql`CREATE INDEX IF NOT EXISTS idx_parts_search_text_trgm ON parts USING gin ((translate(lower(replace(search_text, 'İ', 'i')), 'ışğüöçâîû', 'isguocaiu')) gin_trgm_ops)`
    );
  } catch (error) {
    console.warn("[search-index] GIN indeks uyarısı:", error);
  }
}
