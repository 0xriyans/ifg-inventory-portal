import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "../types/product.types";

export interface LocalMutationsState {
  deletedIds: number[];
  updatedById: Record<number, Partial<Product>>;
  createdProducts: Product[];
  pendingMutationIds: number[];
}

export interface OptimisticUpdatePayload {
  id: number;
  patch: Partial<Product>;
}

export interface RollbackUpdatePayload {
  id: number;
  previousPatch: Partial<Product> | undefined;
}

export const initialLocalMutationsState: LocalMutationsState = {
  deletedIds: [],
  updatedById: {},
  createdProducts: [],
  pendingMutationIds: [],
};

function addUniqueNumber(list: number[], value: number): void {
  if (!list.includes(value)) {
    list.push(value);
  }
}

function removeNumber(list: number[], value: number): number[] {
  return list.filter((item) => item !== value);
}

const localMutationsSlice = createSlice({
  name: "localMutations",
  initialState: initialLocalMutationsState,
  reducers: {
    applyOptimisticDelete(state, action: PayloadAction<number>) {
      addUniqueNumber(state.deletedIds, action.payload);
      addUniqueNumber(state.pendingMutationIds, action.payload);
    },
    confirmOptimisticDelete(state, action: PayloadAction<number>) {
      state.pendingMutationIds = removeNumber(state.pendingMutationIds, action.payload);
    },
    rollbackOptimisticDelete(state, action: PayloadAction<number>) {
      state.deletedIds = removeNumber(state.deletedIds, action.payload);
      state.pendingMutationIds = removeNumber(state.pendingMutationIds, action.payload);
    },
    applyOptimisticUpdate(state, action: PayloadAction<OptimisticUpdatePayload>) {
      const { id, patch } = action.payload;
      const existing = state.updatedById[id] ?? {};
      state.updatedById[id] = { ...existing, ...patch };
      addUniqueNumber(state.pendingMutationIds, id);
    },
    confirmOptimisticUpdate(state, action: PayloadAction<number>) {
      state.pendingMutationIds = removeNumber(state.pendingMutationIds, action.payload);
    },
    rollbackOptimisticUpdate(state, action: PayloadAction<RollbackUpdatePayload>) {
      const { id, previousPatch } = action.payload;
      if (previousPatch) {
        state.updatedById[id] = previousPatch;
      } else {
        delete state.updatedById[id];
      }
      state.pendingMutationIds = removeNumber(state.pendingMutationIds, id);
    },
    addCreatedProduct(state, action: PayloadAction<Product>) {
      state.createdProducts.unshift(action.payload);
    },
    resetLocalMutations() {
      return initialLocalMutationsState;
    },
  },
});

export const {
  applyOptimisticDelete,
  confirmOptimisticDelete,
  rollbackOptimisticDelete,
  applyOptimisticUpdate,
  confirmOptimisticUpdate,
  rollbackOptimisticUpdate,
  addCreatedProduct,
  resetLocalMutations,
} = localMutationsSlice.actions;

export const localMutationsReducer = localMutationsSlice.reducer;
