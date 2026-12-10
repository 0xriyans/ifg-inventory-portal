import { http, HttpResponse } from "msw";
import type {
  CategoryOption,
  CreateProductPayload,
  Product,
} from "@/features/inventory/types/product.types";

export const MOCK_CATEGORIES: CategoryOption[] = [
  {
    slug: "smartphones",
    name: "Smartphones",
    url: "https://dummyjson.com/products/category/smartphones",
  },
  {
    slug: "laptops",
    name: "Laptops",
    url: "https://dummyjson.com/products/category/laptops",
  },
  {
    slug: "audio",
    name: "Audio",
    url: "https://dummyjson.com/products/category/audio",
  },
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    title: "iPhone 15 Pro",
    description: "Titanium smartphone with A17 Pro chip and advanced camera system.",
    category: "smartphones",
    price: 999,
    discountPercentage: 10,
    rating: 4.8,
    stock: 42,
    brand: "Apple",
    sku: "SKU-APP-1001",
    weight: 0.22,
    dimensions: { width: 7.1, height: 14.6, depth: 0.83 },
    thumbnail: "https://cdn.dummyjson.com/products/images/smartphones/iPhone%205s/thumbnail.png",
    images: [],
  },
  {
    id: 2,
    title: "ThinkPad X1 Carbon",
    description: "Ultralight enterprise carbon-fiber notebook engineered for durability.",
    category: "laptops",
    price: 1649,
    discountPercentage: 5,
    rating: 4.7,
    stock: 9,
    brand: "Lenovo",
    sku: "SKU-LEN-2002",
    weight: 1.12,
    dimensions: { width: 31.5, height: 22.2, depth: 1.5 },
    thumbnail: "https://cdn.dummyjson.com/products/images/laptops/Apple%20MacBook%20Pro%2014%20Inch%20Space%20Grey/thumbnail.png",
    images: [],
  },
];

export const handlers = [
  http.get("https://dummyjson.com/products/categories", () => {
    return HttpResponse.json(MOCK_CATEGORIES);
  }),

  http.get("https://dummyjson.com/products/search", ({ request }) => {
    const url = new URL(request.url);
    const query = (url.searchParams.get("q") ?? "").toLowerCase();
    const filtered = MOCK_PRODUCTS.filter((p) =>
      `${p.title} ${p.brand ?? ""} ${p.description}`.toLowerCase().includes(query)
    );
    return HttpResponse.json({
      products: filtered,
      total: filtered.length,
      skip: 0,
      limit: 10,
    });
  }),

  http.get("https://dummyjson.com/products/category/:slug", ({ params }) => {
    const slug = String(params.slug);
    const filtered = MOCK_PRODUCTS.filter((p) => p.category === slug);
    return HttpResponse.json({
      products: filtered,
      total: filtered.length,
      skip: 0,
      limit: 10,
    });
  }),

  http.get("https://dummyjson.com/products", () => {
    return HttpResponse.json({
      products: MOCK_PRODUCTS,
      total: MOCK_PRODUCTS.length,
      skip: 0,
      limit: 10,
    });
  }),

  http.get("https://dummyjson.com/products/:id", ({ params }) => {
    const id = Number(params.id);
    const found = MOCK_PRODUCTS.find((p) => p.id === id);
    if (!found) {
      return HttpResponse.json({ message: "Product not found" }, { status: 404 });
    }
    return HttpResponse.json(found);
  }),

  http.post("https://dummyjson.com/products/add", async ({ request }) => {
    const body = (await request.json()) as CreateProductPayload;
    return HttpResponse.json(
      {
        id: 195,
        title: body.title,
        brand: body.brand,
        category: body.category,
        description: body.description,
        price: body.price,
        stock: body.stock,
        discountPercentage: body.discountPercentage,
        rating: 5,
        thumbnail:
          "https://cdn.dummyjson.com/products/images/smartphones/iPhone%205s/thumbnail.png",
        images: [],
      },
      { status: 201 }
    );
  }),

  http.put("https://dummyjson.com/products/:id", async ({ params, request }) => {
    const id = Number(params.id);
    const patch = (await request.json()) as Partial<Product>;
    const existing = MOCK_PRODUCTS.find((p) => p.id === id) ?? MOCK_PRODUCTS[0];
    return HttpResponse.json({ ...existing, ...patch, id });
  }),

  http.delete("https://dummyjson.com/products/:id", ({ params }) => {
    return HttpResponse.json({
      id: Number(params.id),
      isDeleted: true,
      deletedOn: new Date().toISOString(),
    });
  }),
];
