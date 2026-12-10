import { act, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FilterBar } from "@/features/inventory/components/FilterBar";
import { syncFiltersFromUrl } from "@/features/inventory/store/filtersSlice";
import { makeStore } from "@/shared/store/store";
import { MOCK_CATEGORIES } from "../mocks/handlers";

afterEach(() => {
  vi.useRealTimers();
});

describe("FilterBar Component Integration (300ms Debounce, Deep-Link & Filters)", () => {
  it("debounces search input by 300ms before dispatching to Redux", () => {
    vi.useFakeTimers();
    const store = makeStore();
    store.dispatch(
      syncFiltersFromUrl({ search: "", category: "", sort: "default", page: 3 })
    );

    render(
      <Provider store={store}>
        <FilterBar
          categories={MOCK_CATEGORIES}
          isCategoriesLoading={false}
          totalResults={194}
          isFetching={false}
        />
      </Provider>
    );

    const searchInput = screen.getByLabelText(/Search products/i);
    fireEvent.change(searchInput, { target: { value: "laptop" } });

    // Before 300ms debounce window settles, Redux must remain unchanged
    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(store.getState().inventoryFilters.search).toBe("");
    expect(store.getState().inventoryFilters.page).toBe(3);

    // After 300ms, Redux updates search and resets page to 1
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(store.getState().inventoryFilters.search).toBe("laptop");
    expect(store.getState().inventoryFilters.page).toBe(1);
  });

  it("preserves URL deep-linked search value without overwriting it during initial debounce", () => {
    vi.useFakeTimers();
    const store = makeStore();

    render(
      <Provider store={store}>
        <FilterBar
          categories={MOCK_CATEGORIES}
          isCategoriesLoading={false}
          totalResults={12}
          isFetching={false}
        />
      </Provider>
    );

    // Simulate useInventoryUrlSync hydrating Redux from /products?search=iphone
    act(() => {
      store.dispatch(
        syncFiltersFromUrl({
          search: "iphone",
          category: "smartphones",
          sort: "price_desc",
          page: 2,
        })
      );
    });

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(screen.getByLabelText(/Search products/i)).toHaveValue("iphone");
    expect(store.getState().inventoryFilters.search).toBe("iphone");
    expect(store.getState().inventoryFilters.page).toBe(2);
  });

  it("clears search immediately on Clear button click without bouncing back after 300ms", () => {
    vi.useFakeTimers();
    const store = makeStore();
    store.dispatch(
      syncFiltersFromUrl({
        search: "phone",
        category: "",
        sort: "default",
        page: 1,
      })
    );

    render(
      <Provider store={store}>
        <FilterBar
          categories={MOCK_CATEGORIES}
          isCategoriesLoading={false}
          totalResults={16}
          isFetching={false}
        />
      </Provider>
    );

    const clearButton = screen.getByRole("button", {
      name: /Clear search query/i,
    });
    fireEvent.click(clearButton);

    expect(store.getState().inventoryFilters.search).toBe("");
    expect(screen.getByLabelText(/Search products/i)).toHaveValue("");

    // Confirm stale debounce timer never re-applies "phone"
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(store.getState().inventoryFilters.search).toBe("");
  });

  it("updates category, sort, view mode, mobile drawer state, and resets all filters", () => {
    const store = makeStore();

    render(
      <Provider store={store}>
        <FilterBar
          categories={MOCK_CATEGORIES}
          isCategoriesLoading={false}
          totalResults={20}
          isFetching={false}
        />
      </Provider>
    );

    fireEvent.change(screen.getByLabelText(/Filter by category/i), {
      target: { value: "smartphones" },
    });
    expect(store.getState().inventoryFilters.category).toBe("smartphones");

    fireEvent.change(screen.getByLabelText(/Sort products/i), {
      target: { value: "price_desc" },
    });
    expect(store.getState().inventoryFilters.sort).toBe("price_desc");

    fireEvent.click(screen.getByRole("button", { name: "Card grid view" }));
    expect(store.getState().inventoryFilters.viewMode).toBe("card");

    fireEvent.click(screen.getByRole("button", { name: /Filters & Sort/i }));
    expect(store.getState().inventoryFilters.isMobileDrawerOpen).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: /Reset all/i }));
    expect(store.getState().inventoryFilters.category).toBe("");
    expect(store.getState().inventoryFilters.sort).toBe("default");
  });
});
