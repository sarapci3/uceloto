import { installSebringCatalog } from "./seed-sebring";
import { sql } from "drizzle-orm";
import { db, pool } from "./index";
import { parts } from "./schema";
import { SEED_PART_COUNT, seedDatabase } from "./seed";
import { ensureSchema } from "./ensure-schema";
import { ensureSearchInfrastructure } from "./search-index";

/**
 * Üçel Oto katalog otomatik yükleyicisi.
 *
 * Veritabanı boş (ya da katalog eksik) ise sunucu ilk açıldığında / ilk
 * istekte marka, model, kategori ve tüm yedek parça kataloğunu yükler.
 * İşlem idempotenttir: katalog tamamsa hiçbir şey yapmaz, yönetim panelinde
 * yapılan stok/fiyat değişikliklerinin üzerine yazmaz.
 */

const LOCK_ID = 727301;

const globalForBootstrap = globalThis as typeof globalThis & {
  __ucelBootstrap?: Promise<void>;
};

async function run(): Promise<void> {
  const client = await pool.connect();
  try {
    // Aynı anda birden fazla süreç tohumlama yapmasın.
    await client.query("select pg_advisory_lock($1)", [LOCK_ID]);

    // Önce tablolar (yeni veritabanında terminal komutu gerekmez),
    // sonra arama altyapısı ve katalog verisi.
    await ensureSchema();
    await ensureSearchInfrastructure();

    const res = await db
      .select({
        total: sql<number>`count(*) filter (where ${parts.sku} not like 'UCL-SBR-%')::int`,
        missingText: sql<number>`count(*) filter (where ${parts.searchText} = '')::int`,
      })
      .from(parts);

    const present = res[0]?.total ?? 0;
    const missingText = res[0]?.missingText ?? 0;
    if (present < SEED_PART_COUNT || missingText > 0) {
      console.log(
        `[bootstrap] Katalog eksik/eski (ürün ${present}/${SEED_PART_COUNT}, arama metni eksik ${missingText}). Yükleniyor...`
      );
      await seedDatabase();
      console.log("[bootstrap] Katalog ve arama indeksi hazır.");
    } else {
      // Upgrade an existing installation without overwriting its prices or inventory.
      await installSebringCatalog();
    }
  } finally {
    await client
      .query("select pg_advisory_unlock($1)", [LOCK_ID])
      .catch(() => undefined);
    client.release();
  }
}

export function ensureDatabaseReady(): Promise<void> {
  if (!globalForBootstrap.__ucelBootstrap) {
    globalForBootstrap.__ucelBootstrap = run().catch((err) => {
      console.error("[bootstrap] Katalog yüklenemedi:", err);
      // Bir sonraki istekte yeniden denensin.
      globalForBootstrap.__ucelBootstrap = undefined;
    });
  }
  return globalForBootstrap.__ucelBootstrap;
}
