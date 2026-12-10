import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it } from "vitest";
import {
  resetFailureRate,
  setFailureRate,
} from "@/features/inventory/api/failureSimulator";
import { inventoryApi } from "@/features/inventory/api/inventoryApi";
import { makeStore } from "@/shared/store/store";
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from "../mocks/handlers";
import { server } from "../mocks/server";

afterEach(() => {
  resetFailureRate();
});

describe("DummyJSON Public API Integration (All 7 Endpoints via RTK Query + MSW)", () => {
  it("GET /products?limit=10&skip=0 fetches paginated inventory", async () => {
    const store = makeStore();
    let capturedUrl = "";

    server.use(
      http.get("https://dummyjson.com/products", ({ request }) => {
        capturedUrl = request.url;
        return HttpResponse.json({
          products: MOCK_PRODUCTS,
          total: MOCK_PRODUCTS.length,
          skip: 0,
          limit: 10,
        });
      })
    );

    const result = await store.dispatch(
      inventoryApi.endpoints.getProducts.initiate({
        search: "",
        category: "",
        sort: "default",
        page: 1,
        limit: 10,
      })
    );

    expect(capturedUrl).toContain("/products?limit=10&skip=0");
    expect(result.data?.products).toHaveLength(2);
  });

  it("GET /products/search?q={query} searches products with sort params", async () => {
    const store = makeStore();
    let capturedUrl = "";

    server.use(
      http.get("https://dummyjson.com/products/search", ({ request }) => {
        capturedUrl = request.url;
        return HttpResponse.json({
          products: [MOCK_PRODUCTS[0]!],
          total: 1,
          skip: 0,
          limit: 10,
        });
      })
    );

    const result = await store.dispatch(
      inventoryApi.endpoints.getProducts.initiate({
        search: "iPhone",
        category: "",
        sort: "price_desc",
        page: 1,
      })
    );

    expect(capturedUrl).toContain("/products/search?");
    expect(capturedUrl).toContain("q=iPhone");
    expect(capturedUrl).toContain("sortBy=price");
    expect(capturedUrl).toContain("order=desc");
    expect(result.data?.products[0]?.title).toBe("iPhone 15 Pro");
  });

  it("combines category + search filters cleanly client-side when both are active", async () => {
    const store = makeStore();

    const result = await store.dispatch(
      inventoryApi.endpoints.getProducts.initiate({
        search: "titanium",
        category: "smartphones",
        sort: "price_asc",
        page: 1,
      })
    );

    expect(result.data?.products).toHaveLength(1);
    expect(result.data?.products[0]?.id).toBe(1);
  });

  it("GET /products/categories fetches dynamic categories list", async () => {
    const store = makeStore();
    const result = await store.dispatch(
      inventoryApi.endpoints.getCategories.initiate()
    );

    expect(result.data).toEqual(MOCK_CATEGORIES);
  });

  it("GET /products/{id} fetches single product and handles 404 errors", async () => {
    const store = makeStore();

    const found = await store.dispatch(
      inventoryApi.endpoints.getProductById.initiate(1)
    );
    expect(found.data?.title).toBe("iPhone 15 Pro");

    const missing = await store.dispatch(
      inventoryApi.endpoints.getProductById.initiate(9999)
    );
    expect(missing.isError).toBe(true);
  });

  it("PUT /products/{id} and DELETE /products/{id} confirm optimistic updates on success", async () => {
    const store = makeStore();
    setFailureRate(0);

    // Pre-warm single product cache to verify updateQueryData optimistic patch
    await store.dispatch(inventoryApi.endpoints.getProductById.initiate(1));

    const updateResult = await store.dispatch(
      inventoryApi.endpoints.updateProduct.initiate({
        id: 1,
        title: "iPhone 15 Pro Max",
        price: 1199,
        stock: 50,
      })
    );
    expect("data" in updateResult).toBe(true);
    expect(store.getState().localMutations.updatedById[1]).toMatchObject({
      title: "iPhone 15 Pro Max",
      price: 1199,
      stock: 50,
    });
    expect(store.getState().localMutations.pendingMutationIds).toEqual([]);

    const deleteResult = await store.dispatch(
      inventoryApi.endpoints.deleteProduct.initiate({
        id: 2,
        title: "ThinkPad X1 Carbon",
      })
    );
    expect("data" in deleteResult).toBe(true);
    expect(store.getState().localMutations.deletedIds).toContain(2);
    expect(store.getState().localMutations.pendingMutationIds).toEqual([]);
  });
});
