"use client";

import { useCallback } from "react";
import { useAppDispatch } from "@/shared/store/hooks";
import { registerRetryAction } from "@/shared/store/retryRegistry";
import { addToast } from "@/shared/store/toastSlice";
import {
  useDeleteProductMutation,
  useUpdateProductMutation,
} from "../api/inventoryApi";
import type { Product, UpdateProductPayload } from "../types/product.types";

/**
 * Wraps optimistic PUT / DELETE mutations with automatic rollback feedback
 * and registers a Retry callback inside the non-Redux retryRegistry when
 * a request fails (including the 20% simulated failure check).
 */
export function useOptimisticProductMutations() {
  const dispatch = useAppDispatch();
  const [triggerUpdate] = useUpdateProductMutation();
  const [triggerDelete] = useDeleteProductMutation();

  const handleOptimisticUpdate = useCallback(
    async (payload: UpdateProductPayload): Promise<boolean> => {
      try {
        await triggerUpdate(payload).unwrap();
        dispatch(
          addToast({
            variant: "success",
            title: "Product Updated",
            message: `"${payload.title}" was updated successfully.`,
          })
        );
        return true;
      } catch {
        const retryId = `retry-update-${payload.id}-${Date.now()}`;
        registerRetryAction(retryId, () => {
          void handleOptimisticUpdate(payload);
        });
        dispatch(
          addToast({
            variant: "error",
            title: "Update Failed — Rolled Back",
            message: `Failed to save changes for "${payload.title}". Previous state has been restored automatically.`,
            retryId,
          })
        );
        return false;
      }
    },
    [dispatch, triggerUpdate]
  );

  const handleOptimisticDelete = useCallback(
    async (product: Pick<Product, "id" | "title">): Promise<boolean> => {
      try {
        await triggerDelete({ id: product.id, title: product.title }).unwrap();
        dispatch(
          addToast({
            variant: "success",
            title: "Product Deleted",
            message: `"${product.title}" was removed from inventory.`,
          })
        );
        return true;
      } catch {
        const retryId = `retry-delete-${product.id}-${Date.now()}`;
        registerRetryAction(retryId, () => {
          void handleOptimisticDelete(product);
        });
        dispatch(
          addToast({
            variant: "error",
            title: "Delete Failed — Rolled Back",
            message: `Could not delete "${product.title}". The item has been restored to your catalog.`,
            retryId,
          })
        );
        return false;
      }
    },
    [dispatch, triggerDelete]
  );

  return {
    handleOptimisticUpdate,
    handleOptimisticDelete,
  };
}
