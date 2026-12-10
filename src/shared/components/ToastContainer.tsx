"use client";

import { useEffect } from "react";
import {
  AlertIcon,
  CheckIcon,
  CloseIcon,
  RefreshIcon,
} from "@/shared/components/Icons";
import { useAppDispatch, useAppSelector } from "@/shared/store/hooks";
import { executeRetryAction } from "@/shared/store/retryRegistry";
import {
  dismissToast,
  type ToastItem,
  type ToastVariant,
} from "@/shared/store/toastSlice";

const VARIANT_STYLES: Record<
  ToastVariant,
  { container: string; iconBg: string; title: string }
> = {
  success: {
    container: "border-emerald-200 bg-white",
    iconBg: "bg-emerald-50 text-emerald-600",
    title: "text-emerald-900",
  },
  error: {
    container: "border-rose-200 bg-white",
    iconBg: "bg-rose-50 text-rose-600",
    title: "text-rose-900",
  },
  warning: {
    container: "border-amber-200 bg-white",
    iconBg: "bg-amber-50 text-amber-600",
    title: "text-amber-900",
  },
  info: {
    container: "border-blue-200 bg-white",
    iconBg: "bg-blue-50 text-blue-600",
    title: "text-blue-900",
  },
};

function ToastRow({ toast }: { toast: ToastItem }) {
  const dispatch = useAppDispatch();
  const styles = VARIANT_STYLES[toast.variant];

  useEffect(() => {
    const duration = toast.variant === "error" && toast.retryId ? 9000 : 4500;
    const timer = window.setTimeout(() => {
      dispatch(dismissToast(toast.id));
    }, duration);

    return () => {
      window.clearTimeout(timer);
    };
  }, [dispatch, toast.id, toast.retryId, toast.variant]);

  const handleRetry = () => {
    const retryId = toast.retryId;
    if (!retryId) {
      return;
    }
    executeRetryAction(retryId);
    dispatch(dismissToast(toast.id));
  };

  return (
    <div
      role={toast.variant === "error" ? "alert" : "status"}
      className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-lg animate-fadeInUp ${styles.container}`}
    >
      <div
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${styles.iconBg}`}
      >
        {toast.variant === "success" ? (
          <CheckIcon className="h-4 w-4" />
        ) : (
          <AlertIcon className="h-4 w-4" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className={`text-sm font-semibold ${styles.title}`}>{toast.title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
          {toast.message}
        </p>

        {toast.retryId && (
          <button
            type="button"
            onClick={handleRetry}
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-1"
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            Retry Action
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => dispatch(dismissToast(toast.id))}
        aria-label="Dismiss notification"
        className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
      >
        <CloseIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const items = useAppSelector((state) => state.toast.items);

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Notifications"
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5 sm:bottom-6 sm:right-6"
    >
      {items.map((toast) => (
        <ToastRow key={toast.id} toast={toast} />
      ))}
    </section>
  );
}
