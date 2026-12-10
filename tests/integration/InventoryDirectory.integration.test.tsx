import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import type { ImgHTMLAttributes } from "react";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  resetFailureRate,
  setFailureRate,
} from "@/features/inventory/api/failureSimulator";
import { InventoryDirectory } from "@/features/inventory/components/InventoryDirectory";
import { ToastContainer } from "@/shared/components/ToastContainer";
import { makeStore } from "@/shared/store/store";
import { MOCK_PRODUCTS } from "../mocks/handlers";
import { server } from "../mocks/server";

const mockReplace = vi.fn();
let mockSearchParamsString = "";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: mockReplace,
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => "/products",
  useSearchParams: () => new URLSearchParams(mockSearchParamsString),
}));

vi.mock("next/image", () => ({
  default: ({
    alt,
    src,
    className,
  }: ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean; priority?: boolean }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt ?? ""} src={typeof src === "string" ? src : ""} className={className} />
  ),
}));

afterEach(() => {
  mockReplace.mockReset();
  mockSearchParamsString = "";
  resetFailureRate();
});

describe("Feature 1: InventoryDirectory Integration (Sync, UI States, Drawer & Rollback Retry)", () => {
  it("shows skeleton while fetching, renders table, toggles cards, and opens/closes mobile filter drawer", async () => {
    const user = userEvent.setup();
    const store = makeStore();

    server.use(
      http.get("https://dummyjson.com/products", async () => {
        await delay(120);
        return HttpResponse.json({
          products: MOCK_PRODUCTS,
          total: MOCK_PRODUCTS.length,
          skip: 0,
          limit: 10,
        });
      })
    );

    render(
      <Provider store={store}>
        <InventoryDirectory />
      </Provider>
    );

    // Skeleton loading state appears while data is in flight
    expect(
      screen.getByRole("status", { name: /Loading inventory table/i })
    ).toBeInTheDocument();

    // Products load into data table
    expect(
      await screen.findByText("iPhone 15 Pro", {}, { timeout: 5000 })
    ).toBeInTheDocument();
    expect(screen.getByText("ThinkPad X1 Carbon")).toBeInTheDocument();

    // Toggle to Card Grid view
    await user.click(screen.getByRole("button", { name: "Card grid view" }));
    expect(screen.getAllByRole("article")).toHaveLength(2);

    // Open Mobile Slide-Out Filter Drawer & close with Escape
    await user.click(screen.getByRole("button", { name: /Filters & Sort/i }));
    expect(
      screen.getByRole("dialog", { name: /Filter & Display/i })
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: /Filter & Display/i })
      ).not.toBeInTheDocument();
    });
  });

  it("hydrates 3-way URL params on mount and syncs filter changes back to URL", async () => {
    const user = userEvent.setup();
    const store = makeStore();
    mockSearchParamsString = "search=iPhone&category=smartphones&sort=price_desc&page=1";

    render(
      <Provider store={store}>
        <InventoryDirectory />
      </Provider>
    );

    // Hydrated URL state populates search input, Redux, and filtered API result
    expect(await screen.findByText("iPhone 15 Pro")).toBeInTheDocument();
    expect(screen.getByLabelText(/Search products/i)).toHaveValue("iPhone");
    expect(store.getState().inventoryFilters).toMatchObject({
      search: "iPhone",
      category: "smartphones",
      sort: "price_desc",
      page: 1,
    });

    // Changing sort updates Redux & pushes canonical query string via router.replace
    await user.selectOptions(
      screen.getByLabelText(/Sort products/i),
      "rating_desc"
    );
    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(
        "/products?search=iPhone&category=smartphones&sort=rating_desc",
        { scroll: false }
      );
    });
  });

  it("displays Empty State when search returns 0 products and restores catalog on Reset Filters", async () => {
    const user = userEvent.setup();
    const store = makeStore();
    mockSearchParamsString = "search=nonexistent-sku";

    render(
      <Provider store={store}>
        <InventoryDirectory />
      </Provider>
    );

    expect(
      await screen.findByText(/No matching products found/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Reset Filters/i }));
    expect(await screen.findByText("iPhone 15 Pro")).toBeInTheDocument();
  });

  it("rolls back failed optimistic update with Retry Toast and succeeds when Retry Action is clicked", async () => {
    const user = userEvent.setup();
    const store = makeStore();
    setFailureRate(1); // Force first attempt to fail (simulating 20% failure branch)

    render(
      <Provider store={store}>
        <InventoryDirectory />
        <ToastContainer />
      </Provider>
    );

    expect(await screen.findByText("iPhone 15 Pro")).toBeInTheDocument();

    // Trigger Quick Edit -> change price to 888 -> Save
    await user.click(
      screen.getByRole("button", { name: /Quick edit iPhone 15 Pro/i })
    );
    const priceInput = screen.getByLabelText(/Base Price/i);
    await user.clear(priceInput);
    await user.type(priceInput, "888");
    await user.click(screen.getByRole("button", { name: /Save Changes/i }));

    // Must roll back price to $999.00 and show error toast with Retry Action
    expect(
      await screen.findByText(/Update Failed — Rolled Back/i)
    ).toBeInTheDocument();
    expect(screen.getByText("$999.00")).toBeInTheDocument();

    // Allow Retry to succeed -> click Retry Action -> updates UI to $888.00
    setFailureRate(0);
    await user.click(screen.getByRole("button", { name: /Retry Action/i }));

    expect(await screen.findByText(/Product Updated/i)).toBeInTheDocument();
    expect(await screen.findByText("$888.00")).toBeInTheDocument();
  });
});
