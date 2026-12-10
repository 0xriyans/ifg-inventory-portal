import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { unregisterRetryAction } from "./retryRegistry";

export type ToastVariant = "success" | "error" | "info" | "warning";

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  variant: ToastVariant;
  retryId?: string;
  createdAt: number;
}

export interface AddToastPayload {
  id?: string;
  title: string;
  message: string;
  variant: ToastVariant;
  retryId?: string;
}

export interface ToastState {
  items: ToastItem[];
}

const initialState: ToastState = {
  items: [],
};

const toastSlice = createSlice({
  name: "toast",
  initialState,
  reducers: {
    addToast(state, action: PayloadAction<AddToastPayload>) {
      const id =
        action.payload.id ??
        `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      state.items.push({
        id,
        title: action.payload.title,
        message: action.payload.message,
        variant: action.payload.variant,
        retryId: action.payload.retryId,
        createdAt: Date.now(),
      });

      // Keep toast queue bounded so rapid errors never flood the viewport
      if (state.items.length > 5) {
        const evicted = state.items.shift();
        if (evicted?.retryId) {
          unregisterRetryAction(evicted.retryId);
        }
      }
    },
    dismissToast(state, action: PayloadAction<string>) {
      const target = state.items.find((item) => item.id === action.payload);
      if (target?.retryId) {
        unregisterRetryAction(target.retryId);
      }
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    clearToasts(state) {
      for (const item of state.items) {
        if (item.retryId) {
          unregisterRetryAction(item.retryId);
        }
      }
      state.items = [];
    },
  },
});

export const { addToast, dismissToast, clearToasts } = toastSlice.actions;
export const toastReducer = toastSlice.reducer;
