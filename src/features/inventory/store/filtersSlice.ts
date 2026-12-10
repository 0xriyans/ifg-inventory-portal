import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { SortOption, ViewMode } from "../types/product.types";

export interface InventoryFiltersState {
  search: string;
  category: string;
  sort: SortOption;
  page: number;
  viewMode: ViewMode;
  isMobileDrawerOpen: boolean;
}

export interface UrlFilterSyncPayload {
  search: string;
  category: string;
  sort: SortOption;
  page: number;
}

export const initialFiltersState: InventoryFiltersState = {
  search: "",
  category: "",
  sort: "default",
  page: 1,
  viewMode: "table",
  isMobileDrawerOpen: false,
};

const filtersSlice = createSlice({
  name: "inventoryFilters",
  initialState: initialFiltersState,
  reducers: {
    setSearch(state, action: PayloadAction<string>) {
      if (state.search !== action.payload) {
        state.search = action.payload;
        state.page = 1;
      }
    },
    setCategory(state, action: PayloadAction<string>) {
      if (state.category !== action.payload) {
        state.category = action.payload;
        state.page = 1;
      }
    },
    setSort(state, action: PayloadAction<SortOption>) {
      if (state.sort !== action.payload) {
        state.sort = action.payload;
        state.page = 1;
      }
    },
    setPage(state, action: PayloadAction<number>) {
      const safePage = Number.isFinite(action.payload) && action.payload >= 1
        ? Math.floor(action.payload)
        : 1;
      state.page = safePage;
    },
    setViewMode(state, action: PayloadAction<ViewMode>) {
      state.viewMode = action.payload;
    },
    setMobileDrawerOpen(state, action: PayloadAction<boolean>) {
      state.isMobileDrawerOpen = action.payload;
    },
    syncFiltersFromUrl(state, action: PayloadAction<UrlFilterSyncPayload>) {
      state.search = action.payload.search;
      state.category = action.payload.category;
      state.sort = action.payload.sort;
      state.page = action.payload.page >= 1 ? Math.floor(action.payload.page) : 1;
    },
    resetFilters(state) {
      state.search = "";
      state.category = "";
      state.sort = "default";
      state.page = 1;
    },
  },
});

export const {
  setSearch,
  setCategory,
  setSort,
  setPage,
  setViewMode,
  setMobileDrawerOpen,
  syncFiltersFromUrl,
  resetFilters,
} = filtersSlice.actions;

export const filtersReducer = filtersSlice.reducer;
