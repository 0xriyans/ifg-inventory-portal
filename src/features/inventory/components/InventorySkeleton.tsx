import type { ViewMode } from "../types/product.types";

interface InventorySkeletonProps {
  viewMode?: ViewMode;
  count?: number;
}

export function InventorySkeleton({
  viewMode = "table",
  count = 8,
}: InventorySkeletonProps) {
  const rows = Array.from({ length: count }, (_, idx) => idx);

  if (viewMode === "card") {
    return (
      <div
        aria-label="Loading inventory cards"
        role="status"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {rows.map((idx) => (
          <div
            key={idx}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="h-44 w-full skeleton-shimmer" />
            <div className="space-y-3 p-4">
              <div className="flex items-center justify-between">
                <div className="h-4 w-20 rounded-full skeleton-shimmer" />
                <div className="h-4 w-12 rounded-full skeleton-shimmer" />
              </div>
              <div className="h-5 w-4/5 rounded skeleton-shimmer" />
              <div className="h-3.5 w-1/2 rounded skeleton-shimmer" />
              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <div className="h-6 w-20 rounded skeleton-shimmer" />
                <div className="flex gap-2">
                  <div className="h-8 w-8 rounded-lg skeleton-shimmer" />
                  <div className="h-8 w-8 rounded-lg skeleton-shimmer" />
                </div>
              </div>
            </div>
          </div>
        ))}
        <span className="sr-only">Loading product inventory...</span>
      </div>
    );
  }

  return (
    <div
      aria-label="Loading inventory table"
      role="status"
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5">
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-5 h-3.5 rounded skeleton-shimmer" />
          <div className="col-span-2 h-3.5 rounded skeleton-shimmer" />
          <div className="col-span-2 h-3.5 rounded skeleton-shimmer" />
          <div className="col-span-2 h-3.5 rounded skeleton-shimmer" />
          <div className="col-span-1 h-3.5 rounded skeleton-shimmer" />
        </div>
      </div>
      <div className="divide-y divide-slate-100">
        {rows.map((idx) => (
          <div
            key={idx}
            className="grid grid-cols-12 items-center gap-4 px-5 py-4"
          >
            <div className="col-span-5 flex items-center gap-3">
              <div className="h-12 w-12 shrink-0 rounded-lg skeleton-shimmer" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 rounded skeleton-shimmer" />
                <div className="h-3 w-1/2 rounded skeleton-shimmer" />
              </div>
            </div>
            <div className="col-span-2">
              <div className="h-5 w-24 rounded-full skeleton-shimmer" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <div className="h-4 w-16 rounded skeleton-shimmer" />
              <div className="h-3 w-12 rounded skeleton-shimmer" />
            </div>
            <div className="col-span-2">
              <div className="h-6 w-24 rounded-full skeleton-shimmer" />
            </div>
            <div className="col-span-1 flex justify-end gap-2">
              <div className="h-8 w-8 rounded-lg skeleton-shimmer" />
              <div className="h-8 w-8 rounded-lg skeleton-shimmer" />
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Loading product inventory...</span>
    </div>
  );
}
