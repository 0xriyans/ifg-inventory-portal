"use client";

import { useEffect } from "react";
import { CloseIcon, FilterIcon } from "@/shared/components/Icons";
import { useAppDispatch, useAppSelector } from "@/shared/store/hooks";
import {
  resetFilters,
  setCategory,
  setMobileDrawerOpen,
  setSort,
  setViewMode,
} from "../store/filtersSlice";
import type { CategoryOption, SortOption } from "../types/product.types";
import { SORT_OPTIONS } from "./FilterBar";

interface MobileFilterDrawerProps {
  categories: CategoryOption[];
  isCategoriesLoading: boolean;
}

export function MobileFilterDrawer({
  categories,
  isCategoriesLoading,
}: MobileFilterDrawerProps) {
  const dispatch = useAppDispatch();
  const { isMobileDrawerOpen, category, sort, viewMode } = useAppSelector(
    (state) => state.inventoryFilters
  );

  // Close drawer on Escape key and lock background scroll while open
  useEffect(() => {
    if (!isMobileDrawerOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dispatch(setMobileDrawerOpen(false));
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dispatch, isMobileDrawerOpen]);

  if (!isMobileDrawerOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end md:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-filter-drawer-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] transition-opacity"
        onClick={() => dispatch(setMobileDrawerOpen(false))}
        aria-hidden="true"
      />

      {/* Slide-out Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-xs flex-col bg-white shadow-2xl animate-slideInRight">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <FilterIcon className="h-4 w-4 text-blue-700" />
            <h2
              id="mobile-filter-drawer-title"
              className="text-base font-semibold text-slate-900"
            >
              Filter &amp; Display
            </h2>
          </div>
          <button
            type="button"
            onClick={() => dispatch(setMobileDrawerOpen(false))}
            aria-label="Close filter drawer"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Category */}
          <div>
            <label
              htmlFor="mobile-category-select"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Category
            </label>
            <select
              id="mobile-category-select"
              value={category}
              disabled={isCategoriesLoading}
              onChange={(event) => dispatch(setCategory(event.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="">
                {isCategoriesLoading ? "Loading categories..." : "All Categories"}
              </option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Order */}
          <div>
            <label
              htmlFor="mobile-sort-select"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Sort By
            </label>
            <select
              id="mobile-sort-select"
              value={sort}
              onChange={(event) =>
                dispatch(setSort(event.target.value as SortOption))
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* View Mode */}
          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Layout View
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => dispatch(setViewMode("table"))}
                aria-pressed={viewMode === "table"}
                className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                  viewMode === "table"
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                Data Table
              </button>
              <button
                type="button"
                onClick={() => dispatch(setViewMode("card"))}
                aria-pressed={viewMode === "card"}
                className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                  viewMode === "card"
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                Card Grid
              </button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center gap-2.5 border-t border-slate-200 px-5 py-4">
          <button
            type="button"
            onClick={() => dispatch(resetFilters())}
            className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => dispatch(setMobileDrawerOpen(false))}
            className="flex-1 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
          >
            Apply Filters
          </button>
        </div>
      </aside>
    </div>
  );
}
