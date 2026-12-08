export interface VehicleBrandDTO {
  id: number;
  name: string;
  slug: string;
  country: string;
  originRegion: string;
  monogram: string;
  accentColor: string;
  isPopular: boolean;
  displayOrder: number;
  modelCount?: number;
  partCount?: number;
}

export interface VehicleModelDTO {
  id: number;
  brandId: number;
  name: string;
  slug: string;
  chassisCode: string | null;
  yearStart: number;
  yearEnd: number;
  engines: string[];
}

export interface CategoryDTO {
  id: number;
  name: string;
  shortName: string;
  slug: string;
  description: string;
  imageUrl: string;
  iconName: string;
  displayOrder: number;
  partCount?: number;
}

export interface FitmentDTO {
  id: number;
  brandId: number;
  brandName: string;
  brandSlug: string;
  modelId: number;
  modelName: string;
  modelSlug: string;
  chassisCode: string | null;
  yearStart: number;
  yearEnd: number;
  engineSpec: string;
}

export interface PartDTO {
  id: number;
  sku: string;
  oemNumber: string;
  crossRefOems: string;
  name: string;
  slug: string;
  shortDesc: string;
  description: string;
  specsJson: Record<string, string>;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  manufacturer: string;
  qualityType: string;
  priceTry: number;
  compareAtPriceTry: number | null;
  stockQty: number;
  warrantyMonths: number;
  imageUrl: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  fitments: FitmentDTO[];
  createdAt: string;
}

export interface CartItemDTO {
  id: number;
  partId: number;
  quantity: number;
  part: {
    id: number;
    sku: string;
    oemNumber: string;
    name: string;
    slug: string;
    manufacturer: string;
    priceTry: number;
    stockQty: number;
    imageUrl: string;
    qualityType: string;
  };
  lineTotalTry: number;
}

export interface SavedVehicle {
  brandSlug: string;
  brandName: string;
  modelSlug?: string;
  modelName?: string;
  year?: number;
}

export interface PartSearchFilters {
  q?: string;
  brand?: string;
  model?: string;
  year?: number;
  category?: string;
  manufacturer?: string;
  quality?: string;
  inStock?: boolean;
  featured?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: "featured" | "price_asc" | "price_desc" | "stock" | "newest";
  page?: number;
  limit?: number;
}
