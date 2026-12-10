"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PlusIcon } from "@/shared/components/Icons";
import { useAppDispatch, useAppSelector } from "@/shared/store/hooks";
import {
  DEFAULT_PAGE_LIMIT,
  useGetCategoriesQuery,
  useGetProductsQuery,
} from "../api/inventoryApi";
import { useInventoryUrlSync } from "../hooks/useInventoryUrlSync";
import { useOptimisticProductMutations } from "../hooks/useOptimisticProductMutations";
import { resetFilters, setPage } from "../store/filtersSlice";
import type { Product } from "../types/product.types";
import {
  applyLocalMutationsToProducts,
  calculateAdjustedTotal,
} from "../utils/productHelpers";
import { EmptyState } from "./EmptyState";
import { FilterBar } from "./FilterBar";
import { InventorySkeleton } from "./InventorySkeleton";
import { MobileFilterDrawer } from "./MobileFilterDrawer";
import { PaginationBar } from "./PaginationBar";
import { ProductCardGrid } from "./ProductCardGrid";
import { ProductTable } from "./ProductTable";
import { QuickEditModal } from "./QuickEditModal";

export function InventoryDirectory() {
  const dispatch = useAppDispatch();
  const { search, category, sort, page } = useInventoryUrlSync();
  const viewMode = useAppSelector((state) => state.inventoryFilters.viewMode);
  const localMutations = useAppSelector((state) => state.localMutations);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const { handleOptimisticUpdate, handleOptimisticDelete } =
    useOptimisticProductMutations();

  const { data: categories = [], isLoading: isCategoriesLoading } =
    useGetCategoriesQuery();

  const {
    data: productsResponse,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetProductsQuery({
    search,
    category,
    sort,
    page,
    limit: DEFAULT_PAGE_LIMIT,
  });

  const visibleProducts = useMemo(
    () =>
      applyLocalMutationsToProducts(
        productsResponse?.products ?? [],
        localMutations,
        { search, category, sort, page }
      ),
    [productsResponse?.products, localMutations, search, category, sort, page]
  );

  const totalItems = useMemo(
    () =>
      calculateAdjustedTotal(
        productsResponse?.total ?? 0,
        productsResponse?.products ?? [],
        localMutations,
        { search, category, sort, page }
      ),
    [
      productsResponse?.total,
      productsResponse?.products,
      localMutations,
      search,
      category,
      sort,
      page,
    ]
  );

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Product &amp; Inventory Directory
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search, filter, and manage product stock levels, pricing, and
            catalog updates in one place.
          </p>
        </div>

        <Link
          href="/products/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
        >
          <PlusIcon className="h-4 w-4" />
          New Product Wizard
        </Link>
      </header>

      {/* Search, Category, Sort & View Controls */}
      <FilterBar
        categories={categories}
        isCategoriesLoading={isCategoriesLoading}
        totalResults={totalItems}
        isFetching={isFetching}
      />

      {/* Mobile Slide-Out Filter Drawer */}
      <MobileFilterDrawer
        categories={categories}
        isCategoriesLoading={isCategoriesLoading}
      />

      {/* Content Area */}
      {isLoading ? (
        <InventorySkeleton viewMode={viewMode} count={8} />
      ) : isError ? (
        <EmptyState variant="error" onRetry={() => void refetch()} />
      ) : visibleProducts.length === 0 ? (
        <EmptyState
          variant="empty"
          search={search}
          category={category}
          onResetFilters={() => dispatch(resetFilters())}
        />
      ) : (
        <div
          className={`space-y-4 transition-opacity ${
            isFetching ? "opacity-75" : "opacity-100"
          }`}
        >
          {viewMode === "table" ? (
            <ProductTable
              products={visibleProducts}
              pendingMutationIds={localMutations.pendingMutationIds}
              onEdit={(product) => setEditingProduct(product)}
              onDelete={(product) => void handleOptimisticDelete(product)}
            />
          ) : (
            <ProductCardGrid
              products={visibleProducts}
              pendingMutationIds={localMutations.pendingMutationIds}
              onEdit={(product) => setEditingProduct(product)}
              onDelete={(product) => void handleOptimisticDelete(product)}
            />
          )}

          <PaginationBar
            currentPage={page}
            totalItems={totalItems}
            pageSize={DEFAULT_PAGE_LIMIT}
            isFetching={isFetching}
            onPageChange={(nextPage) => dispatch(setPage(nextPage))}
          />
        </div>
      )}

      {/* Optimistic Quick Edit Modal */}
      <QuickEditModal
        product={editingProduct}
        onClose={() => setEditingProduct(null)}
        onSave={(payload) => void handleOptimisticUpdate(payload)}
      />
    </div>
  );
}
