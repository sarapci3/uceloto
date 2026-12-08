import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const vehicleBrands = pgTable(
  "vehicle_brands",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    country: text("country").notNull(),
    originRegion: text("origin_region").notNull(), // Alman, Japon, Fransız, İtalyan, Kore, Amerikan, Avrupa
    monogram: text("monogram").notNull(),
    accentColor: text("accent_color").notNull().default("#111827"),
    isPopular: boolean("is_popular").notNull().default(false),
    displayOrder: integer("display_order").notNull().default(100),
  },
  (table) => [
    index("idx_vehicle_brands_region").on(table.originRegion),
    index("idx_vehicle_brands_order").on(table.displayOrder),
  ]
);

export const vehicleModels = pgTable(
  "vehicle_models",
  {
    id: serial("id").primaryKey(),
    brandId: integer("brand_id")
      .notNull()
      .references(() => vehicleBrands.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    chassisCode: text("chassis_code"),
    yearStart: integer("year_start").notNull(),
    yearEnd: integer("year_end").notNull(),
    engines: jsonb("engines").$type<string[]>().notNull().default([]),
  },
  (table) => [
    index("idx_vehicle_models_brand").on(table.brandId),
    uniqueIndex("uidx_vehicle_models_brand_slug").on(table.brandId, table.slug),
  ]
);

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  shortName: text("short_name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  iconName: text("icon_name").notNull(),
  displayOrder: integer("display_order").notNull().default(10),
});

export const parts = pgTable(
  "parts",
  {
    id: serial("id").primaryKey(),
    sku: text("sku").notNull().unique(),
    oemNumber: text("oem_number").notNull(),
    oemNormalized: text("oem_normalized").notNull(),
    crossRefOems: text("cross_ref_oems").notNull().default(""),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    shortDesc: text("short_desc").notNull(),
    description: text("description").notNull(),
    // Parça + tüm uyumlu marka/model adlarını içeren birleşik arama metni.
    // pg_trgm GIN indeksi ile milisaniyelik çok dilli arama sağlar.
    searchText: text("search_text").notNull().default(""),
    specsJson: jsonb("specs_json")
      .$type<Record<string, string>>()
      .notNull()
      .default({}),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    manufacturer: text("manufacturer").notNull(),
    qualityType: text("quality_type").notNull().default("Orijinal OEM"), // Orijinal OEM | A+ Eşdeğer | Performans
    priceTry: integer("price_try").notNull(),
    compareAtPriceTry: integer("compare_at_price_try"),
    stockQty: integer("stock_qty").notNull().default(0),
    warrantyMonths: integer("warranty_months").notNull().default(24),
    imageUrl: text("image_url").notNull(),
    isFeatured: boolean("is_featured").notNull().default(false),
    isBestSeller: boolean("is_best_seller").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_parts_oem_norm").on(table.oemNormalized),
    index("idx_parts_category").on(table.categoryId),
    index("idx_parts_manufacturer").on(table.manufacturer),
    index("idx_parts_featured").on(table.isFeatured),
  ]
);

export const partFitments = pgTable(
  "part_fitments",
  {
    id: serial("id").primaryKey(),
    partId: integer("part_id")
      .notNull()
      .references(() => parts.id, { onDelete: "cascade" }),
    brandId: integer("brand_id")
      .notNull()
      .references(() => vehicleBrands.id, { onDelete: "cascade" }),
    modelId: integer("model_id")
      .notNull()
      .references(() => vehicleModels.id, { onDelete: "cascade" }),
    yearStart: integer("year_start").notNull(),
    yearEnd: integer("year_end").notNull(),
    engineSpec: text("engine_spec").notNull().default("Tüm Motorlar"),
  },
  (table) => [
    index("idx_fitments_part").on(table.partId),
    index("idx_fitments_brand_model").on(table.brandId, table.modelId),
  ]
);

export const inquiries = pgTable(
  "inquiries",
  {
    id: serial("id").primaryKey(),
    trackingCode: text("tracking_code").notNull().unique(),
    inquiryType: text("inquiry_type").notNull().default("part_quote"), // part_quote | vin_lookup | contact | callback
    customerName: text("customer_name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    brandName: text("brand_name"),
    modelName: text("model_name"),
    modelYear: text("model_year"),
    engineOrPlate: text("engine_or_plate"),
    vinNumber: text("vin_number"),
    oemNumber: text("oem_number"),
    partDescription: text("part_description").notNull(),
    preferredContact: text("preferred_contact").notNull().default("whatsapp"), // whatsapp | phone | sms
    status: text("status").notNull().default("pending"), // pending | quoted | contacted | completed
    quotedPriceTry: integer("quoted_price_try"),
    adminNote: text("admin_note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_inquiries_status").on(table.status),
    index("idx_inquiries_created").on(table.createdAt),
  ]
);

export const cartItems = pgTable(
  "cart_items",
  {
    id: serial("id").primaryKey(),
    sessionId: text("session_id").notNull(),
    partId: integer("part_id")
      .notNull()
      .references(() => parts.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_cart_session").on(table.sessionId),
    uniqueIndex("uidx_cart_session_part").on(table.sessionId, table.partId),
  ]
);

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    orderNumber: text("order_number").notNull().unique(),
    customerName: text("customer_name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    city: text("city").notNull().default("İstanbul"),
    district: text("district").notNull().default("Sarıyer / Maslak"),
    address: text("address").notNull(),
    deliveryMethod: text("delivery_method").notNull().default("cargo"), // cargo | store_pickup | moto_courier
    paymentMethod: text("payment_method").notNull().default("bank_transfer"), // bank_transfer | store_payment (pickup only)
    vehicleNote: text("vehicle_note"),
    subtotalTry: integer("subtotal_try").notNull(),
    shippingTry: integer("shipping_try").notNull().default(0),
    totalTry: integer("total_try").notNull(),
    status: text("status").notNull().default("new"), // new | confirmed | ready_pickup | shipped | completed | cancelled
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_orders_status").on(table.status),
    index("idx_orders_created").on(table.createdAt),
  ]
);

export const orderItems = pgTable(
  "order_items",
  {
    id: serial("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    partId: integer("part_id").references(() => parts.id, {
      onDelete: "set null",
    }),
    partName: text("part_name").notNull(),
    oemNumber: text("oem_number").notNull(),
    manufacturer: text("manufacturer").notNull(),
    unitPriceTry: integer("unit_price_try").notNull(),
    quantity: integer("quantity").notNull(),
    lineTotalTry: integer("line_total_try").notNull(),
  },
  (table) => [index("idx_order_items_order").on(table.orderId)]
);
