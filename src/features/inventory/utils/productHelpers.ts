import type { LocalMutationsState } from "../store/localMutationsSlice";
import type { UrlFilterSyncPayload } from "../store/filtersSlice";
import type { Product, SortOption } from "../types/product.types";

const VALID_SORT_OPTIONS: readonly SortOption[] = [
  "default",
  "price_asc",
  "price_desc",
  "rating_desc",
  "title_asc",
  "stock_asc",
];

export interface StockStatusInfo {
  label: string;
  tone: "healthy" | "low" | "out";
}

export function formatCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeAmount);
}

export function calculateDiscountedPrice(
  price: number,
  discountPercentage: number
): number {
  const safePrice = Number.isFinite(price) && price > 0 ? price : 0;
  const clampedDiscount = Math.min(99, Math.max(0, discountPercentage || 0));
  const discounted = safePrice * (1 - clampedDiscount / 100);
  return Math.round(discounted * 100) / 100;
}

export function getStockStatus(stock: number): StockStatusInfo {
  if (stock <= 0) {
    return { label: "Out of Stock", tone: "out" };
  }
  if (stock <= 15) {
    return { label: "Low Stock", tone: "low" };
  }
  return { label: "In Stock", tone: "healthy" };
}

export function isValidSortOption(value: string | null): value is SortOption {
  if (!value) {
    return false;
  }
  return (VALID_SORT_OPTIONS as readonly string[]).includes(value);
}

export function parseUrlFilters(
  searchParams: Pick<URLSearchParams, "get">
): UrlFilterSyncPayload {
  const search = (searchParams.get("search") ?? "").trim();
  const category = (searchParams.get("category") ?? "").trim();
  const rawSort = searchParams.get("sort");
  const sort: SortOption = isValidSortOption(rawSort) ? rawSort : "default";
  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  return { search, category, sort, page };
}

export function buildProductsQueryString(filters: UrlFilterSyncPayload): string {
  const params = new URLSearchParams();
  const trimmedSearch = filters.search.trim();
  const trimmedCategory = filters.category.trim();

  if (trimmedSearch) {
    params.set("search", trimmedSearch);
  }
  if (trimmedCategory) {
    params.set("category", trimmedCategory);
  }
  if (filters.sort !== "default") {
    params.set("sort", filters.sort);
  }
  if (filters.page > 1) {
    params.set("page", String(filters.page));
  }

  return params.toString();
}

export function formatCategoryLabel(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

export function calculateTotalPages(total: number, limit: number): number {
  if (total <= 0 || limit <= 0) {
    return 1;
  }
  return Math.max(1, Math.ceil(total / limit));
}

function getMatchingCreatedProducts(
  mutations: LocalMutationsState,
  filters: UrlFilterSyncPayload
): Product[] {
  if (mutations.createdProducts.length === 0) {
    return [];
  }
  const deletedSet = new Set(mutations.deletedIds);
  const lowerSearch = filters.search.trim().toLowerCase();
  const activeCategory = filters.category.trim().toLowerCase();

  return mutations.createdProducts
    .filter((product) => !deletedSet.has(product.id))
    .map((product) => {
      const localPatch = mutations.updatedById[product.id];
      return localPatch ? { ...product, ...localPatch } : product;
    })
    .filter((product) => {
      if (activeCategory && product.category.toLowerCase() !== activeCategory) {
        return false;
      }
      if (lowerSearch) {
        const text = `${product.title} ${product.brand ?? ""} ${product.description}`.toLowerCase();
        return text.includes(lowerSearch);
      }
      return true;
    });
}

export function calculateAdjustedTotal(
  apiTotal: number,
  apiProducts: Product[],
  mutations: LocalMutationsState,
  filters: UrlFilterSyncPayload
): number {
  const matchingCreated = getMatchingCreatedProducts(mutations, filters);
  const isFiltered = Boolean(filters.search.trim() || filters.category.trim());

  const deletedCountInScope = isFiltered
    ? apiProducts.filter((product) => mutations.deletedIds.includes(product.id))
        .length
    : mutations.deletedIds.length;

  return Math.max(0, apiTotal - deletedCountInScope + matchingCreated.length);
}

export function applyLocalMutationsToProducts(
  apiProducts: Product[],
  mutations: LocalMutationsState,
  filters: UrlFilterSyncPayload
): Product[] {
  const deletedSet = new Set(mutations.deletedIds);
  const patchedApiProducts = apiProducts
    .filter((product) => !deletedSet.has(product.id))
    .map((product) => {
      const localPatch = mutations.updatedById[product.id];
      return localPatch ? { ...product, ...localPatch } : product;
    });

  // Include locally created products on page 1 when they match active filters
  if (filters.page !== 1 || mutations.createdProducts.length === 0) {
    return patchedApiProducts;
  }

  const matchingCreated = getMatchingCreatedProducts(mutations, filters);
  const existingIds = new Set(patchedApiProducts.map((p) => p.id));
  const uniqueCreated = matchingCreated.filter((p) => !existingIds.has(p.id));

  return [...uniqueCreated, ...patchedApiProducts];
}
