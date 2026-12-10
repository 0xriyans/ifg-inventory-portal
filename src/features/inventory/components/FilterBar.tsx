"use client";

import { useEffect, useRef, useState } from "react";
import {
  CloseIcon,
  FilterIcon,
  GridIcon,
  SearchIcon,
  TableIcon,
} from "@/shared/components/Icons";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { useAppDispatch, useAppSelector } from "@/shared/store/hooks";
import {
  resetFilters,
  setCategory,
  setMobileDrawerOpen,
  setSearch,
  setSort,
  setViewMode,
} from "../store/filtersSlice";
import type { CategoryOption, SortOption } from "../types/product.types";
import { formatCategoryLabel } from "../utils/productHelpers";

export const SORT_OPTIONS: readonly { value: SortOption; label: string }[] = [
  { value: "default", label: "Default Relevance" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating_desc", label: "Highest Rating" },
  { value: "title_asc", label: "Title: A to Z" },
  { value: "stock_asc", label: "Lowest Stock First" },
];

interface FilterBarProps {
  categories: CategoryOption[];
  isCategoriesLoading: boolean;
  totalResults: number;
  isFetching: boolean;
}

export function FilterBar({
  categories,
  isCategoriesLoading,
  totalResults,
  isFetching,
}: FilterBarProps) {
  const dispatch = useAppDispatch();
  const { search, category, sort, viewMode } = useAppSelector(
    (state) => state.inventoryFilters
  );

  const [searchInput, setSearchInput] = useState<string>(search);
  const debouncedSearch = useDebounce(searchInput, 300);
  const isUserTypingRef = useRef<boolean>(false);

  // Keep input aligned when Redux search changes via URL hydration, browser navigation, or Reset
  useEffect(() => {
    isUserTypingRef.current = false;
    setSearchInput(search);
  }, [search]);

  // Only dispatch debounced search when initiated by actual user typing (`isUserTypingRef`).
  // Prevents stale render closures from overwriting URL deep-link hydration or Clear/Reset clicks.
  useEffect(() => {
    if (!isUserTypingRef.current) {
      return;
    }
    const normalized = debouncedSearch.trim();
    if (normalized === searchInput.trim()) {
      isUserTypingRef.current = false;
      if (normalized !== search) {
        dispatch(setSearch(normalized));
      }
    }
  }, [debouncedSearch, dispatch, search, searchInput]);

  const activeFilterCount =
    (category ? 1 : 0) + (sort !== "default" ? 1 : 0) + (search ? 1 : 0);
  const isDebouncing =
    searchInput.trim() !== search &&
    searchInput.trim() !== debouncedSearch.trim();

  return (
    <section
      aria-label="Inventory filters and search"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Search Input (300ms debounced) */}
        <div className="relative flex-1 md:max-w-md">
          <label htmlFor="inventory-search" className="sr-only">
            Search products
          </label>
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="inventory-search"
            type="search"
            value={searchInput}
            onChange={(event) => {
              isUserTypingRef.current = true;
              setSearchInput(event.target.value);
            }}
            placeholder="Search products by title, brand, or SKU..."
            className="w-full rounded-lg border border-slate-300 bg-slate-50/70 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          {searchInput.length > 0 && (
            <button
              type="button"
              onClick={() => {
                isUserTypingRef.current = false;
                setSearchInput("");
                dispatch(setSearch(""));
              }}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Desktop Controls + Mobile Drawer Trigger */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Desktop Category Filter */}
          <div className="hidden md:block">
            <label htmlFor="desktop-category-filter" className="sr-only">
              Filter by category
            </label>
            <select
              id="desktop-category-filter"
              value={category}
              disabled={isCategoriesLoading}
              onChange={(event) => dispatch(setCategory(event.target.value))}
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 pr-8 text-sm text-slate-700 transition-colors hover:border-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:cursor-not-allowed disabled:bg-slate-100"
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

          {/* Desktop Sort Selector */}
          <div className="hidden md:block">
            <label htmlFor="desktop-sort-filter" className="sr-only">
              Sort products
            </label>
            <select
              id="desktop-sort-filter"
              value={sort}
              onChange={(event) =>
                dispatch(setSort(event.target.value as SortOption))
              }
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 pr-8 text-sm text-slate-700 transition-colors hover:border-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Mobile Slide-Out Filter Drawer Button */}
          <button
            type="button"
            onClick={() => dispatch(setMobileDrawerOpen(true))}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 md:hidden"
          >
            <FilterIcon className="h-4 w-4 text-slate-500" />
            <span>Filters &amp; Sort</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-blue-600 px-1.5 text-xs font-semibold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Table vs Card View Toggle */}
          <div
            role="group"
            aria-label="Toggle inventory layout view"
            className="inline-flex h-10 items-center rounded-lg border border-slate-300 bg-slate-100/80 p-1"
          >
            <button
              type="button"
              onClick={() => dispatch(setViewMode("table"))}
              aria-pressed={viewMode === "table"}
              aria-label="Table view"
              className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-all ${
                viewMode === "table"
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <TableIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
            <button
              type="button"
              onClick={() => dispatch(setViewMode("card"))}
              aria-pressed={viewMode === "card"}
              aria-label="Card grid view"
              className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-all ${
                viewMode === "card"
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <GridIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cards</span>
            </button>
          </div>
        </div>
      </div>

      {/* Status Row + Active Filter Chips */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-slate-700">
            {totalResults.toLocaleString("en-US")} products found
          </span>
          {(isFetching || isDebouncing) && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 font-medium text-blue-700">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-600" />
              {isDebouncing ? "Searching..." : "Updating..."}
            </span>
          )}
        </div>

        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {search && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 font-medium text-blue-800">
                Search: &ldquo;{search}&rdquo;
                <button
                  type="button"
                  onClick={() => {
                    isUserTypingRef.current = false;
                    setSearchInput("");
                    dispatch(setSearch(""));
                  }}
                  aria-label="Remove search filter"
                  className="rounded-full p-0.5 hover:bg-blue-100"
                >
                  <CloseIcon className="h-3 w-3" />
                </button>
              </span>
            )}
            {category && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 font-medium text-indigo-800">
                Category: {formatCategoryLabel(category)}
                <button
                  type="button"
                  onClick={() => dispatch(setCategory(""))}
                  aria-label="Remove category filter"
                  className="rounded-full p-0.5 hover:bg-indigo-100"
                >
                  <CloseIcon className="h-3 w-3" />
                </button>
              </span>
            )}
            {sort !== "default" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                Sort:{" "}
                {SORT_OPTIONS.find((opt) => opt.value === sort)?.label ?? sort}
                <button
                  type="button"
                  onClick={() => dispatch(setSort("default"))}
                  aria-label="Reset sort order"
                  className="rounded-full p-0.5 hover:bg-slate-200"
                >
                  <CloseIcon className="h-3 w-3" />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                isUserTypingRef.current = false;
                setSearchInput("");
                dispatch(resetFilters());
              }}
              className="ml-1 font-semibold text-blue-700 underline-offset-2 hover:underline"
            >
              Reset all
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
