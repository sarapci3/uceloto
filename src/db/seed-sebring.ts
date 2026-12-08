import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { vehicleModels, vehicleBrands, categories, parts, partFitments } from "./schema";
import { SEBRING_MODEL, SEBRING_PARTS } from "./sebring-catalog";
import { slugifyTr } from "../lib/utils";
import { ourPriceOf } from "./catalog-products";

/** Incremental catalogue addition for both populated previews and fresh installs.
 * No reseed of unrelated cars, no invented OE numbers or on-hand inventory.
 */
export async function installSebringCatalog() {
  await db.transaction(async tx => {
    await tx.execute(sql`select pg_advisory_xact_lock(72026, 1995)`);
    const [brand] = await tx.select({ id: vehicleBrands.id }).from(vehicleBrands)
      .where(eq(vehicleBrands.slug, SEBRING_MODEL.brand)).limit(1);
    if (!brand) throw new Error("Chrysler markası yüklenmeden Sebring eklenemez.");
    const modelKey = and(eq(vehicleModels.brandId, brand.id), eq(vehicleModels.slug, SEBRING_MODEL.slug));
    let [model] = await tx.select({id: vehicleModels.id}).from(vehicleModels).where(modelKey).limit(1);
    if (!model) {
      [model] = await tx.insert(vehicleModels).values({ brandId: brand.id, name: SEBRING_MODEL.name,
        slug: SEBRING_MODEL.slug, chassisCode: SEBRING_MODEL.chassisCode, yearStart: SEBRING_MODEL.yearStart,
        yearEnd: SEBRING_MODEL.yearEnd, engines: SEBRING_MODEL.engines }).returning({id: vehicleModels.id});
    }
    const linked = await tx.select({ sku: parts.sku }).from(partFitments)
      .innerJoin(parts, eq(parts.id, partFitments.partId)).where(eq(partFitments.modelId, model.id));
    const installed = new Set(linked.map(row => row.sku));
    const missing = SEBRING_PARTS.filter(p => !installed.has(p.sku));
    if (!missing.length) return;
    const allCategories = await tx.select({id: categories.id, name: categories.name, slug: categories.slug}).from(categories);
    const categoryBySlug = new Map(allCategories.map(c => [c.slug, c]));
    await tx.insert(parts).values(missing.map(p => {
      const cat = categoryBySlug.get(p.category);
      if (!cat) throw new Error(`Eksik Sebring kategorisi: ${p.category}`);
      const span = `${p.from}–${p.to}`;
      const variant = `${p.chassis} ${p.body} · ${span}`;
      return {
        sku: p.sku, name: p.name, slug: `${slugifyTr(p.name)}-${p.sku.toLowerCase()}`,
        oemNumber: "VIN ile teyit", oemNormalized: "", manufacturer: "Özel tedarik", qualityType: "A+ Eşdeğer",
        shortDesc: `${variant}. ${p.detail}`, description: `${p.detail} ${variant} için tedarik seçeneğidir. Kesin OEM eşleşmesi, üretici ve teslim süresi sipariş onayından önce şasi numarasıyla teyit edilir. Görsel parça grubunu temsil eder.`,
        searchText: `${p.sku} ${p.name} ${p.engine} ${variant} ${cat.name} ${p.detail}`,
        specsJson: { "Kasa": p.chassis, "Gövde": p.body, "Model yılı": span, "Motor / donanım": p.engine,
          "Satış şekli": "Sipariş üzerine", "Parça seçimi": "VIN ile eşleştirme" },
        categoryId: cat.id, imageUrl: `/images/products/${p.image}.jpg`, stockQty: 0,
        compareAtPriceTry: p.listPrice, priceTry: ourPriceOf(p.listPrice), isFeatured: p.featured,
      };
    })).onConflictDoNothing({ target: parts.sku });
    const ids = await tx.select({sku: parts.sku, id: parts.id}).from(parts).where(inArray(parts.sku, missing.map(p => p.sku)));
    const bySku = new Map(ids.map(row => [row.sku, row.id]));
    await tx.insert(partFitments).values(missing.map(p => ({
      partId: bySku.get(p.sku)!, brandId: brand.id, modelId: model.id, yearStart: p.from, yearEnd: p.to,
      engineSpec: `${p.chassis} ${p.body} · ${p.engine}`,
    })));
    console.log(`[katalog] Chrysler Sebring: ${missing.length} yeni model-parça eşleşmesi.`);
  });
}
