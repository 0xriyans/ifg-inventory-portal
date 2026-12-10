"use client";

import Image from "next/image";
import Link from "next/link";
import { EditIcon, PackageIcon, StarIcon, TrashIcon } from "@/shared/components/Icons";
import type { Product } from "../types/product.types";
import {
  calculateDiscountedPrice,
  formatCategoryLabel,
  formatCurrency,
  getStockStatus,
} from "../utils/productHelpers";

interface ProductCardGridProps {
  products: Product[];
  pendingMutationIds: number[];
  onEdit?: (product: Product) => void;
  onDelete?: (product: Product) => void;
}

const STOCK_BADGE_STYLES: Record<"healthy" | "low" | "out", string> = {
  healthy: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  low: "bg-amber-50 text-amber-700 ring-amber-600/20",
  out: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

function isSafeDummyJsonImage(url?: string): url is string {
  if (!url) {
    return false;
  }
  return (
    url.startsWith("https://cdn.dummyjson.com/") ||
    url.startsWith("https://i.dummyjson.com/")
  );
}

export function ProductCardGrid({
  products,
  pendingMutationIds,
  onEdit,
  onDelete,
}: ProductCardGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => {
        const stockInfo = getStockStatus(product.stock);
        const discountedPrice = calculateDiscountedPrice(
          product.price,
          product.discountPercentage
        );
        const isPending = pendingMutationIds.includes(product.id);

        return (
          <article
            key={product.id}
            className={`group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md ${
              isPending ? "opacity-70" : ""
            }`}
          >
            {/* Image Header */}
            <Link
              href={`/products/${product.id}`}
              className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-slate-100"
            >
              {isSafeDummyJsonImage(product.thumbnail) ? (
                <Image
                  src={product.thumbnail}
                  alt={product.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <PackageIcon className="h-12 w-12 text-slate-300" />
              )}

              {product.discountPercentage > 0 && (
                <span className="absolute left-3 top-3 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
                  -{Math.round(product.discountPercentage)}%
                </span>
              )}

              <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold text-amber-700 shadow-sm backdrop-blur-xs">
                <StarIcon className="h-3 w-3 text-amber-500" />
                {product.rating.toFixed(1)}
              </span>
            </Link>

            {/* Body */}
            <div className="flex flex-1 flex-col p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="truncate rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                  {formatCategoryLabel(product.category)}
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                    STOCK_BADGE_STYLES[stockInfo.tone]
                  }`}
                >
                  {product.stock} left
                </span>
              </div>

              <Link
                href={`/products/${product.id}`}
                className="line-clamp-2 text-sm font-semibold text-slate-900 transition-colors hover:text-blue-700"
              >
                {product.title}
              </Link>
              <p className="mt-1 truncate text-xs text-slate-500">
                {product.brand || "Generic Brand"}
                {product.sku ? ` · ${product.sku}` : ""}
              </p>

              {/* Footer */}
              <div className="mt-auto flex items-end justify-between border-t border-slate-100 pt-3.5">
                <div>
                  <div className="text-base font-bold text-slate-900">
                    {formatCurrency(product.price)}
                  </div>
                  {product.discountPercentage > 0 && (
                    <div className="text-[11px] font-medium text-emerald-700">
                      Net {formatCurrency(discountedPrice)}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {onEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(product)}
                      disabled={isPending}
                      aria-label={`Quick edit ${product.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <EditIcon className="h-4 w-4" />
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(product)}
                      disabled={isPending}
                      aria-label={`Delete ${product.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
