import { configureStore } from "@reduxjs/toolkit";
import { inventoryApi } from "@/features/inventory/api/inventoryApi";
import { filtersReducer } from "@/features/inventory/store/filtersSlice";
import { localMutationsReducer } from "@/features/inventory/store/localMutationsSlice";
import { wizardDraftReducer } from "@/features/product-wizard/store/wizardDraftSlice";
import { toastReducer } from "./toastSlice";

export function makeStore() {
  return configureStore({
    reducer: {
      // Client UI & Draft State (separated cleanly from Server Cache)
      inventoryFilters: filtersReducer,
      localMutations: localMutationsReducer,
      wizardDraft: wizardDraftReducer,
      toast: toastReducer,
      // Server Cache (RTK Query)
      [inventoryApi.reducerPath]: inventoryApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(inventoryApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
