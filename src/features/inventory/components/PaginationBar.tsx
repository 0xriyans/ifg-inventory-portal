import { calculateTotalPages } from "../utils/productHelpers";

interface PaginationBarProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  isFetching: boolean;
  onPageChange: (page: number) => void;
}

function buildPageRange(currentPage: number, totalPages: number): (number | "ellipsis")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: (number | "ellipsis")[] = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) {
    pages.push("ellipsis");
  }
  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }
  if (end < totalPages - 1) {
    pages.push("ellipsis");
  }
  pages.push(totalPages);

  return pages;
}

export function PaginationBar({
  currentPage,
  totalItems,
  pageSize,
  isFetching,
  onPageChange,
}: PaginationBarProps) {
  const totalPages = calculateTotalPages(totalItems, pageSize);
  const safeCurrent = Math.min(totalPages, Math.max(1, currentPage));
  const startIndex = totalItems === 0 ? 0 : (safeCurrent - 1) * pageSize + 1;
  const endIndex = Math.min(totalItems, safeCurrent * pageSize);
  const pageNumbers = buildPageRange(safeCurrent, totalPages);

  return (
    <nav
      aria-label="Inventory pagination"
      className="flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm sm:flex-row sm:px-5"
    >
      <p className="text-xs text-slate-600 sm:text-sm">
        Showing{" "}
        <span className="font-semibold text-slate-900">
          {startIndex}–{endIndex}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-900">
          {totalItems.toLocaleString("en-US")}
        </span>{" "}
        items
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={safeCurrent <= 1 || isFetching}
          onClick={() => onPageChange(safeCurrent - 1)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
        >
          Previous
        </button>

        <div className="hidden items-center gap-1 sm:flex">
          {pageNumbers.map((entry, idx) =>
            entry === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-2 text-sm text-slate-400"
                aria-hidden="true"
              >
                &hellip;
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                disabled={isFetching}
                onClick={() => onPageChange(entry)}
                aria-current={entry === safeCurrent ? "page" : undefined}
                className={`h-8 min-w-[32px] rounded-lg px-2.5 text-sm font-semibold transition-colors ${
                  entry === safeCurrent
                    ? "bg-blue-700 text-white shadow-sm"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {entry}
              </button>
            )
          )}
        </div>

        <span className="px-2 text-xs font-medium text-slate-600 sm:hidden">
          Page {safeCurrent} / {totalPages}
        </span>

        <button
          type="button"
          disabled={safeCurrent >= totalPages || isFetching}
          onClick={() => onPageChange(safeCurrent + 1)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
        >
          Next
        </button>
      </div>
    </nav>
  );
}
