"use client";

import { useEffect } from "react";
import { AlertIcon, RefreshIcon } from "@/shared/components/Icons";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    // Surface unexpected boundary errors in browser devtools during diagnostics
    console.error("Inventory portal boundary caught error:", error);
  }, [error]);

  return (
    <div
      role="alert"
      className="mx-auto flex max-w-lg flex-col items-center justify-center rounded-2xl border border-rose-200 bg-white px-6 py-16 text-center shadow-sm"
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
        <AlertIcon className="h-7 w-7" />
      </div>
      <h1 className="text-xl font-bold text-slate-900">
        Something went wrong
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        An unexpected runtime error occurred while rendering this view. You can
        safely retry without losing your saved product draft.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
      >
        <RefreshIcon className="h-4 w-4" />
        Try Again
      </button>
    </div>
  );
}
