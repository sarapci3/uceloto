import { sql } from "drizzle-orm";
import { db } from "./index";

/**
 * Tüm tabloları yoksa oluşturur (idempotent).
 *
 * Yeni bir Neon veritabanında terminalden `drizzle-kit push` çalıştırmadan
 * ilk açılışta şemanın hazır olmasını sağlar. Tablolar ve kayıtlar varsa
 * hiçbir şeye dokunmaz. Sütun/kısıt adları `src/db/schema.ts` ile birebir
 * aynıdır, ileride push çalıştırılırsa fark çıkarmaz.
 */
export async function ensureSchema(): Promise<void> {
  // Bağımsız tablolar önce, bağımlılar sonra.
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS vehicle_brands (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      country TEXT NOT NULL,
      origin_region TEXT NOT NULL,
      monogram TEXT NOT NULL,
      accent_color TEXT NOT NULL DEFAULT '#111827',
      is_popular BOOLEAN NOT NULL DEFAULT false,
      display_order INTEGER NOT NULL DEFAULT 100
    )`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS categories (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      icon_name TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 10
    )`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS vehicle_models (
      id SERIAL PRIMARY KEY,
      brand_id INTEGER NOT NULL CONSTRAINT vehicle_models_brand_id_vehicle_brands_id_fk REFERENCES vehicle_brands(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      slug TEXT NOT NULL,
      chassis_code TEXT,
      year_start INTEGER NOT NULL,
      year_end INTEGER NOT NULL,
      engines JSONB NOT NULL DEFAULT '[]'::jsonb
    )`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS parts (
      id SERIAL PRIMARY KEY,
      sku TEXT NOT NULL UNIQUE,
      oem_number TEXT NOT NULL,
      oem_normalized TEXT NOT NULL,
      cross_ref_oems TEXT NOT NULL DEFAULT '',
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      short_desc TEXT NOT NULL,
      description TEXT NOT NULL,
      search_text TEXT NOT NULL DEFAULT '',
      specs_json JSONB NOT NULL DEFAULT '{}'::jsonb,
      category_id INTEGER NOT NULL CONSTRAINT parts_category_id_categories_id_fk REFERENCES categories(id) ON DELETE RESTRICT,
      manufacturer TEXT NOT NULL,
      quality_type TEXT NOT NULL DEFAULT 'Orijinal OEM',
      price_try INTEGER NOT NULL,
      compare_at_price_try INTEGER,
      stock_qty INTEGER NOT NULL DEFAULT 0,
      warranty_months INTEGER NOT NULL DEFAULT 24,
      image_url TEXT NOT NULL,
      is_featured BOOLEAN NOT NULL DEFAULT false,
      is_best_seller BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS part_fitments (
      id SERIAL PRIMARY KEY,
      part_id INTEGER NOT NULL CONSTRAINT part_fitments_part_id_parts_id_fk REFERENCES parts(id) ON DELETE CASCADE,
      brand_id INTEGER NOT NULL CONSTRAINT part_fitments_brand_id_vehicle_brands_id_fk REFERENCES vehicle_brands(id) ON DELETE CASCADE,
      model_id INTEGER NOT NULL CONSTRAINT part_fitments_model_id_vehicle_models_id_fk REFERENCES vehicle_models(id) ON DELETE CASCADE,
      year_start INTEGER NOT NULL,
      year_end INTEGER NOT NULL,
      engine_spec TEXT NOT NULL DEFAULT 'Tüm Motorlar'
    )`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS inquiries (
      id SERIAL PRIMARY KEY,
      tracking_code TEXT NOT NULL UNIQUE,
      inquiry_type TEXT NOT NULL DEFAULT 'part_quote',
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      brand_name TEXT,
      model_name TEXT,
      model_year TEXT,
      engine_or_plate TEXT,
      vin_number TEXT,
      oem_number TEXT,
      part_description TEXT NOT NULL,
      preferred_contact TEXT NOT NULL DEFAULT 'whatsapp',
      status TEXT NOT NULL DEFAULT 'pending',
      quoted_price_try INTEGER,
      admin_note TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS cart_items (
      id SERIAL PRIMARY KEY,
      session_id TEXT NOT NULL,
      part_id INTEGER NOT NULL CONSTRAINT cart_items_part_id_parts_id_fk REFERENCES parts(id) ON DELETE CASCADE,
      quantity INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      order_number TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      city TEXT NOT NULL DEFAULT 'İstanbul',
      district TEXT NOT NULL DEFAULT 'Sarıyer / Maslak',
      address TEXT NOT NULL,
      delivery_method TEXT NOT NULL DEFAULT 'cargo',
      payment_method TEXT NOT NULL DEFAULT 'bank_transfer',
      vehicle_note TEXT,
      subtotal_try INTEGER NOT NULL,
      shipping_try INTEGER NOT NULL DEFAULT 0,
      total_try INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS order_items (
      id SERIAL PRIMARY KEY,
      order_id INTEGER NOT NULL CONSTRAINT order_items_order_id_orders_id_fk REFERENCES orders(id) ON DELETE CASCADE,
      part_id INTEGER CONSTRAINT order_items_part_id_parts_id_fk REFERENCES parts(id) ON DELETE SET NULL,
      part_name TEXT NOT NULL,
      oem_number TEXT NOT NULL,
      manufacturer TEXT NOT NULL,
      unit_price_try INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      line_total_try INTEGER NOT NULL
    )`);

  // İndeksler (schema.ts ile aynı adlar).
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_vehicle_brands_region ON vehicle_brands(origin_region)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_vehicle_brands_order ON vehicle_brands(display_order)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_vehicle_models_brand ON vehicle_models(brand_id)`);
  await db.execute(sql`CREATE UNIQUE INDEX IF NOT EXISTS uidx_vehicle_models_brand_slug ON vehicle_models(brand_id, slug)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_parts_oem_norm ON parts(oem_normalized)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_parts_category ON parts(category_id)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_parts_manufacturer ON parts(manufacturer)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_parts_featured ON parts(is_featured)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_fitments_part ON part_fitments(part_id)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_fitments_brand_model ON part_fitments(brand_id, model_id)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_inquiries_created ON inquiries(created_at)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_cart_session ON cart_items(session_id)`);
  await db.execute(sql`CREATE UNIQUE INDEX IF NOT EXISTS uidx_cart_session_part ON cart_items(session_id, part_id)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id)`);
}
