import { describe, expect, it } from "vitest";
import {
  applyLocalMutationsToProducts,
  buildProductsQueryString,
  calculateAdjustedTotal,
  calculateDiscountedPrice,
  calculateTotalPages,
  formatCategoryLabel,
  formatCurrency,
  getStockStatus,
  isValidSortOption,
  parseUrlFilters,
} from "@/features/inventory/utils/productHelpers";
import { initialLocalMutationsState } from "@/features/inventory/store/localMutationsSlice";
import type { Product } from "@/features/inventory/types/product.types";

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 1,
    title: "iPhone 15",
    description: "Flagship smartphone",
    category: "smartphones",
    price: 999,
    discountPercentage: 10,
    rating: 4.9,
    stock: 25,
    brand: "Apple",
    thumbnail: "",
    images: [],
  },
  {
    id: 2,
    title: "Galaxy Watch",
    description: "Smart wearable",
    category: "wearables",
    price: 299,
    discountPercentage: 0,
    rating: 4.5,
    stock: 5,
    brand: "Samsung",
    thumbnail: "",
    images: [],
  },
];

describe("Inventory Product Helpers", () => {
  it("formats USD currency and handles non-finite numbers safely", () => {
    expect(formatCurrency(1299.5)).toBe("$1,299.50");
    expect(formatCurrency(Number.NaN)).toBe("$0.00");
  });

  it("calculates discounted prices with 0-99 clamping", () => {
    expect(calculateDiscountedPrice(100, 15)).toBe(85);
    expect(calculateDiscountedPrice(100, -10)).toBe(100);
    expect(calculateDiscountedPrice(100, 120)).toBe(1);
    expect(calculateDiscountedPrice(-50, 10)).toBe(0);
  });

  it("classifies stock status thresholds accurately", () => {
    expect(getStockStatus(0)).toEqual({ label: "Out of Stock", tone: "out" });
    expect(getStockStatus(10)).toEqual({ label: "Low Stock", tone: "low" });
    expect(getStockStatus(40)).toEqual({ label: "In Stock", tone: "healthy" });
  });

  it("validates sort options and parses/serializes URL filters deterministically", () => {
    expect(isValidSortOption("price_desc")).toBe(true);
    expect(isValidSortOption("invalid_sort")).toBe(false);
    expect(isValidSortOption(null)).toBe(false);

    const parsed = parseUrlFilters(
      new URLSearchParams(
        "search=phone&category=smartphones&sort=price_desc&page=2"
      )
    );
    expect(parsed).toEqual({
      search: "phone",
      category: "smartphones",
      sort: "price_desc",
      page: 2,
    });

    expect(buildProductsQueryString(parsed)).toBe(
      "search=phone&category=smartphones&sort=price_desc&page=2"
    );

    const defaults = parseUrlFilters(new URLSearchParams("page=-3&sort=unknown"));
    expect(defaults).toEqual({
      search: "",
      category: "",
      sort: "default",
      page: 1,
    });
    expect(buildProductsQueryString(defaults)).toBe("");
  });

  it("formats hyphenated category slugs and calculates total pages", () => {
    expect(formatCategoryLabel("home-decoration")).toBe("Home Decoration");
    expect(calculateTotalPages(194, 10)).toBe(20);
    expect(calculateTotalPages(0, 10)).toBe(1);
  });

  it("merges optimistic deletes, updates, and page-1 created products", () => {
    const createdProduct: Product = {
      id: 195,
      title: "Pixel 9 Pro",
      description: "Google AI phone",
      category: "smartphones",
      price: 899,
      discountPercentage: 0,
      rating: 5,
      stock: 15,
      brand: "Google",
      thumbnail: "",
      images: [],
    };

    const result = applyLocalMutationsToProducts(
      SAMPLE_PRODUCTS,
      {
        ...initialLocalMutationsState,
        deletedIds: [2],
        updatedById: { 1: { price: 899, title: "iPhone 15 Updated" } },
        createdProducts: [createdProduct],
      },
      { search: "", category: "smartphones", sort: "default", page: 1 }
    );

    expect(result).toHaveLength(2);
    expect(result[0]?.id).toBe(195);
    expect(result[1]?.title).toBe("iPhone 15 Updated");
    expect(result[1]?.price).toBe(899);

    // Page > 1 does not duplicate created products
    const page2 = applyLocalMutationsToProducts(
      SAMPLE_PRODUCTS,
      {
        ...initialLocalMutationsState,
        createdProducts: [createdProduct],
      },
      { search: "", category: "", sort: "default", page: 2 }
    );
    expect(page2.map((p) => p.id)).toEqual([1, 2]);
  });

  it("computes adjusted total accurately across filtered and unfiltered views", () => {
    const createdPhone: Product = {
      id: 195,
      title: "Pixel 9 Pro",
      description: "Flagship AI phone",
      category: "smartphones",
      price: 899,
      discountPercentage: 0,
      rating: 5,
      stock: 15,
      brand: "Google",
      thumbnail: "",
      images: [],
    };

    const mutations = {
      ...initialLocalMutationsState,
      deletedIds: [999], // Unrelated deleted product ID
      createdProducts: [createdPhone],
    };

    // Unfiltered: subtracts global deleted count and adds matching created product
    expect(
      calculateAdjustedTotal(194, SAMPLE_PRODUCTS, mutations, {
        search: "",
        category: "",
        sort: "default",
        page: 1,
      })
    ).toBe(194);

    // Filtered to unrelated search with 0 API matches: ignores unrelated deletedIds and non-matching created products
    expect(
      calculateAdjustedTotal(0, [], mutations, {
        search: "nonexistent-term",
        category: "",
        sort: "default",
        page: 1,
      })
    ).toBe(0);

    // Filtered to smartphones category: adds matching created phone without subtracting unrelated deletedId 999
    expect(
      calculateAdjustedTotal(16, [SAMPLE_PRODUCTS[0]!], mutations, {
        search: "",
        category: "smartphones",
        sort: "default",
        page: 1,
      })
    ).toBe(17);
  });
});
