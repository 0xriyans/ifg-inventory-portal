import {
  createApi,
  fetchBaseQuery,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import type {
  CategoryOption,
  CreateProductPayload,
  DeleteProductResponse,
  InventoryQueryParams,
  Product,
  ProductsApiResponse,
  SortOption,
  UpdateProductPayload,
} from "../types/product.types";
import { shouldSimulateFailure } from "./failureSimulator";
import {
  addCreatedProduct,
  applyOptimisticDelete,
  applyOptimisticUpdate,
  confirmOptimisticDelete,
  confirmOptimisticUpdate,
  rollbackOptimisticDelete,
  rollbackOptimisticUpdate,
  type LocalMutationsState,
} from "../store/localMutationsSlice";

const DUMMY_JSON_BASE_URL = "https://dummyjson.com";
export const DEFAULT_PAGE_LIMIT = 10;

interface StateWithLocalMutations {
  localMutations: LocalMutationsState;
}

function hasLocalMutationsState(value: unknown): value is StateWithLocalMutations {
  return typeof value === "object" && value !== null && "localMutations" in value;
}

function mapSortToDummyJsonParams(
  sort: SortOption
): { sortBy: string; order: "asc" | "desc" } | null {
  switch (sort) {
    case "price_asc":
      return { sortBy: "price", order: "asc" };
    case "price_desc":
      return { sortBy: "price", order: "desc" };
    case "rating_desc":
      return { sortBy: "rating", order: "desc" };
    case "title_asc":
      return { sortBy: "title", order: "asc" };
    case "stock_asc":
      return { sortBy: "stock", order: "asc" };
    default:
      return null;
  }
}

function sortProductsLocally(products: Product[], sort: SortOption): Product[] {
  const cloned = [...products];
  switch (sort) {
    case "price_asc":
      return cloned.sort((a, b) => a.price - b.price);
    case "price_desc":
      return cloned.sort((a, b) => b.price - a.price);
    case "rating_desc":
      return cloned.sort((a, b) => b.rating - a.rating);
    case "title_asc":
      return cloned.sort((a, b) => a.title.localeCompare(b.title));
    case "stock_asc":
      return cloned.sort((a, b) => a.stock - b.stock);
    default:
      return cloned;
  }
}

export const inventoryApi = createApi({
  reducerPath: "inventoryApi",
  baseQuery: fetchBaseQuery({
    baseUrl: DUMMY_JSON_BASE_URL,
  }),
  tagTypes: ["Products", "Product", "Categories"],
  keepUnusedDataFor: 120,
  endpoints: (builder) => ({
    getCategories: builder.query<CategoryOption[], void>({
      query: () => "/products/categories",
      providesTags: ["Categories"],
      keepUnusedDataFor: 300,
    }),

    getProducts: builder.query<ProductsApiResponse, InventoryQueryParams>({
      async queryFn(args, _api, _extraOptions, baseQuery) {
        const limit = args.limit ?? DEFAULT_PAGE_LIMIT;
        const page = Math.max(1, args.page);
        const skip = (page - 1) * limit;
        const trimmedSearch = args.search.trim();
        const trimmedCategory = args.category.trim();
        const sortParams = mapSortToDummyJsonParams(args.sort);

        // DummyJSON does not offer a combined category + search endpoint.
        // When both filters are active, fetch full category list and filter/paginate client-side.
        if (trimmedCategory && trimmedSearch) {
          const response = await baseQuery(
            `/products/category/${encodeURIComponent(trimmedCategory)}?limit=0`
          );
          if (response.error) {
            return { error: response.error };
          }
          const raw = response.data as ProductsApiResponse;
          const lowerSearch = trimmedSearch.toLowerCase();
          const filtered = raw.products.filter((product) => {
            const haystack = [
              product.title,
              product.brand ?? "",
              product.description,
              product.sku ?? "",
            ]
              .join(" ")
              .toLowerCase();
            return haystack.includes(lowerSearch);
          });
          const sorted = sortProductsLocally(filtered, args.sort);
          const paged = sorted.slice(skip, skip + limit);
          return {
            data: {
              products: paged,
              total: sorted.length,
              skip,
              limit,
            },
          };
        }

        const params = new URLSearchParams();
        params.set("limit", String(limit));
        params.set("skip", String(skip));
        if (sortParams) {
          params.set("sortBy", sortParams.sortBy);
          params.set("order", sortParams.order);
        }

        let endpoint = `/products?${params.toString()}`;
        if (trimmedSearch) {
          params.set("q", trimmedSearch);
          endpoint = `/products/search?${params.toString()}`;
        } else if (trimmedCategory) {
          endpoint = `/products/category/${encodeURIComponent(trimmedCategory)}?${params.toString()}`;
        }

        const response = await baseQuery(endpoint);
        if (response.error) {
          return { error: response.error };
        }
        return { data: response.data as ProductsApiResponse };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.products.map(({ id }) => ({ type: "Product" as const, id })),
              { type: "Products" as const, id: "LIST" },
            ]
          : [{ type: "Products" as const, id: "LIST" }],
    }),

    getProductById: builder.query<Product, number>({
      query: (id) => `/products/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Product", id }],
    }),

    addProduct: builder.mutation<Product, CreateProductPayload>({
      query: (payload) => ({
        url: "/products/add",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
      }),
      async onQueryStarted(payload, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          // DummyJSON mock creation returns a synthetic ID (usually 195); store locally so it appears immediately in the directory
          const createdProduct: Product = {
            id: typeof data.id === "number" ? data.id : Date.now(),
            title: data.title ?? payload.title,
            description: data.description ?? payload.description,
            category: data.category ?? payload.category,
            price: typeof data.price === "number" ? data.price : payload.price,
            discountPercentage:
              typeof data.discountPercentage === "number"
                ? data.discountPercentage
                : payload.discountPercentage,
            rating: typeof data.rating === "number" ? data.rating : 5,
            stock: typeof data.stock === "number" ? data.stock : payload.stock,
            brand: data.brand ?? payload.brand,
            sku: payload.variations[0]?.skuCode ?? `SKU-NEW-${Date.now().toString().slice(-4)}`,
            weight: payload.weight,
            dimensions: payload.dimensions,
            thumbnail:
              data.thumbnail ??
              "https://cdn.dummyjson.com/products/images/beauty/Essence%20Mascara%20Lash%20Princess/thumbnail.png",
            images: Array.isArray(data.images) ? data.images : [],
            variations: payload.variations,
            requiresFragileHandling: payload.requiresFragileHandling,
            specialShippingNotes: payload.specialShippingNotes,
          };
          dispatch(addCreatedProduct(createdProduct));
        } catch {
          // Handled by caller
        }
      },
    }),

    updateProduct: builder.mutation<Product, UpdateProductPayload>({
      async queryFn(payload, _api, _extraOptions, baseQuery) {
        const { id, ...body } = payload;

        // Execute the real HTTP PUT to DummyJSON first so network inspection stays accurate
        const response = await baseQuery({
          url: `/products/${id}`,
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body,
        });

        if (response.error) {
          return { error: response.error };
        }

        // 20% simulated failure chance for optimistic rollback resilience verification
        if (shouldSimulateFailure()) {
          const simulatedError: FetchBaseQueryError = {
            status: "CUSTOM_ERROR",
            error:
              "Simulated network timeout (20% resilience check). Product update was rolled back.",
          };
          return { error: simulatedError };
        }

        return { data: response.data as Product };
      },
      async onQueryStarted(payload, { dispatch, getState, queryFulfilled }) {
        const rawState: unknown = getState();
        const existingPatch = hasLocalMutationsState(rawState)
          ? rawState.localMutations.updatedById[payload.id]
          : undefined;
        const previousPatch = existingPatch ? { ...existingPatch } : undefined;

        const patch: Partial<Product> = {
          title: payload.title,
          price: payload.price,
          stock: payload.stock,
          ...(payload.discountPercentage !== undefined
            ? { discountPercentage: payload.discountPercentage }
            : {}),
          ...(payload.brand !== undefined ? { brand: payload.brand } : {}),
          ...(payload.description !== undefined ? { description: payload.description } : {}),
        };

        // 1. Apply instant optimistic update to local session overlay + single-product RTK cache
        dispatch(applyOptimisticUpdate({ id: payload.id, patch }));
        const detailPatch = dispatch(
          inventoryApi.util.updateQueryData("getProductById", payload.id, (draft) => {
            Object.assign(draft, patch);
          })
        );

        try {
          await queryFulfilled;
          dispatch(confirmOptimisticUpdate(payload.id));
        } catch {
          // 2. Automatic atomic rollback on network or simulated failure
          detailPatch.undo();
          dispatch(rollbackOptimisticUpdate({ id: payload.id, previousPatch }));
        }
      },
    }),

    deleteProduct: builder.mutation<DeleteProductResponse, { id: number; title?: string }>({
      async queryFn(payload, _api, _extraOptions, baseQuery) {
        const response = await baseQuery({
          url: `/products/${payload.id}`,
          method: "DELETE",
        });

        if (response.error) {
          return { error: response.error };
        }

        // 20% simulated failure chance for optimistic rollback resilience verification
        if (shouldSimulateFailure()) {
          const simulatedError: FetchBaseQueryError = {
            status: "CUSTOM_ERROR",
            error:
              "Simulated network failure (20% resilience check). Product deletion was rolled back.",
          };
          return { error: simulatedError };
        }

        return { data: response.data as DeleteProductResponse };
      },
      async onQueryStarted(payload, { dispatch, queryFulfilled }) {
        // 1. Instant optimistic removal from UI
        dispatch(applyOptimisticDelete(payload.id));

        try {
          await queryFulfilled;
          dispatch(confirmOptimisticDelete(payload.id));
        } catch {
          // 2. Roll back deletion immediately on failure
          dispatch(rollbackOptimisticDelete(payload.id));
        }
      },
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetProductsQuery,
  useGetProductByIdQuery,
  useAddProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = inventoryApi;
