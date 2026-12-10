import Link from "next/link";
import { AlertIcon, PackageIcon, PlusIcon, RefreshIcon } from "@/shared/components/Icons";

interface EmptyStateProps {
  variant?: "empty" | "error";
  search?: string;
  category?: string;
  onResetFilters?: () => void;
  onRetry?: () => void;
}

export function EmptyState({
  variant = "empty",
  search = "",
  category = "",
  onResetFilters,
  onRetry,
}: EmptyStateProps) {
  if (variant === "error") {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-xl border border-rose-200 bg-white px-6 py-16 text-center shadow-sm"
      >
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertIcon className="h-7 w-7" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900">
          Unable to load inventory data
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-slate-600">
          We ran into an unexpected error connecting to the DummyJSON catalog
          service. Check your connection and try again.
        </p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
          >
            <RefreshIcon className="h-4 w-4" />
            Retry Request
          </button>
        )}
      </div>
    );
  }

  const hasFilters = Boolean(search || category);

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <PackageIcon className="h-7 w-7" />
      </div>
      <h2 className="text-lg font-semibold text-slate-900">
        No matching products found
      </h2>
      <p className="mt-1.5 max-w-md text-sm text-slate-600">
        {hasFilters
          ? `We couldn't find any products matching your active filter criteria${
              search ? ` for "${search}"` : ""
            }. Try adjusting your search keywords or clearing filters.`
          : "Your inventory directory is currently empty. Create your first product to get started."}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {hasFilters && onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Reset Filters
          </button>
        )}
        <Link
          href="/products/new"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
        >
          <PlusIcon className="h-4 w-4" />
          Add New Product
        </Link>
      </div>
    </div>
  );
}
