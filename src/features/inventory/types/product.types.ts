export interface ProductDimensions {
  width: number;
  height: number;
  depth: number;
}

export interface ProductVariation {
  color: string;
  size: string;
  skuCode: string;
  extraPrice: number;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand?: string;
  sku?: string;
  weight?: number;
  dimensions?: ProductDimensions;
  thumbnail: string;
  images: string[];
  variations?: ProductVariation[];
  requiresFragileHandling?: boolean;
  specialShippingNotes?: string;
}

export interface CategoryOption {
  slug: string;
  name: string;
  url: string;
}

export interface ProductsApiResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export type SortOption =
  | "default"
  | "price_asc"
  | "price_desc"
  | "rating_desc"
  | "title_asc"
  | "stock_asc";

export type ViewMode = "table" | "card";

export interface InventoryQueryParams {
  search: string;
  category: string;
  sort: SortOption;
  page: number;
  limit?: number;
}

export interface CreateProductPayload {
  title: string;
  brand: string;
  category: string;
  description: string;
  price: number;
  stock: number;
  discountPercentage: number;
  variations: ProductVariation[];
  weight: number;
  dimensions: ProductDimensions;
  requiresFragileHandling: boolean;
  hazardousDisclaimer: boolean;
  specialShippingNotes?: string;
}

export interface UpdateProductPayload {
  id: number;
  title: string;
  price: number;
  stock: number;
  discountPercentage?: number;
  brand?: string;
  description?: string;
}

export interface DeleteProductResponse {
  id: number;
  isDeleted?: boolean;
  deletedOn?: string;
}
