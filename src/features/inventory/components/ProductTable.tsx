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

interface ProductTableProps {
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

export function ProductTable({
  products,
  pendingMutationIds,
  onEdit,
  onDelete,
}: ProductTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-5 py-3.5">
                Product
              </th>
              <th scope="col" className="px-4 py-3.5">
                Category
              </th>
              <th scope="col" className="px-4 py-3.5">
                Pricing
              </th>
              <th scope="col" className="px-4 py-3.5">
                Inventory
              </th>
              <th scope="col" className="px-4 py-3.5">
                Rating
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {products.map((product) => {
              const stockInfo = getStockStatus(product.stock);
              const discountedPrice = calculateDiscountedPrice(
                product.price,
                product.discountPercentage
              );
              const isPending = pendingMutationIds.includes(product.id);

              return (
                <tr
                  key={product.id}
                  className={`transition-colors hover:bg-slate-50/80 ${
                    isPending ? "opacity-70" : ""
                  }`}
                >
                  {/* Product Thumbnail + Title */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3.5">
                      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                        {isSafeDummyJsonImage(product.thumbnail) ? (
                          <Image
                            src={product.thumbnail}
                            alt={product.title}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <PackageIcon className="h-5 w-5 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0 max-w-xs">
                        <Link
                          href={`/products/${product.id}`}
                          className="block truncate font-semibold text-slate-900 transition-colors hover:text-blue-700"
                        >
                          {product.title}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                          <span className="truncate">
                            {product.brand || "Generic Brand"}
                          </span>
                          {product.sku && (
                            <>
                              <span aria-hidden="true">&middot;</span>
                              <span className="font-mono text-[11px] text-slate-400">
                                {product.sku}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {formatCategoryLabel(product.category)}
                    </span>
                  </td>

                  {/* Price */}
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div className="font-semibold text-slate-900">
                      {formatCurrency(product.price)}
                    </div>
                    {product.discountPercentage > 0 && (
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs">
                        <span className="font-medium text-emerald-700">
                          {formatCurrency(discountedPrice)} net
                        </span>
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                          -{Math.round(product.discountPercentage)}%
                        </span>
                      </div>
                    )}
                  </td>

                  {/* Stock Status */}
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div className="flex flex-col items-start gap-1">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                          STOCK_BADGE_STYLES[stockInfo.tone]
                        }`}
                      >
                        {stockInfo.label}
                      </span>
                      <span className="text-xs text-slate-500">
                        {product.stock} units
                      </span>
                    </div>
                  </td>

                  {/* Rating */}
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div className="inline-flex items-center gap-1 rounded-md bg-amber-50/80 px-2 py-1 text-xs font-semibold text-amber-800">
                      <StarIcon className="h-3.5 w-3.5 text-amber-500" />
                      <span>{product.rating.toFixed(1)}</span>
                    </div>
                  </td>

                  {/* Row Actions */}
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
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
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
