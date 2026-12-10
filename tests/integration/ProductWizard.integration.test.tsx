import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  resetFailureRate,
  setFailureRate,
} from "@/features/inventory/api/failureSimulator";
import { inventoryApi } from "@/features/inventory/api/inventoryApi";
import type { CreateProductPayload } from "@/features/inventory/types/product.types";
import { ProductWizard } from "@/features/product-wizard/components/ProductWizard";
import {
  defaultWizardDraft,
  loadDraftFromStorage,
  saveDraftToStorage,
} from "@/features/product-wizard/store/wizardDraftSlice";
import { makeStore } from "@/shared/store/store";
import { server } from "../mocks/server";

const mockPush = vi.fn();
const mockReplace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => "/products/new",
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(() => {
  mockPush.mockReset();
  mockReplace.mockReset();
  resetFailureRate();
});

describe("ProductWizard & Optimistic Mutation Integration (RTL + MSW)", () => {
  it("completes the 4-step wizard, enforces duplicate SKU & fragile rules, and POSTs to DummyJSON via MSW", async () => {
    const user = userEvent.setup();
    const store = makeStore();

    const capturedPayloads: CreateProductPayload[] = [];
    server.use(
      http.post("https://dummyjson.com/products/add", async ({ request }) => {
        const body = (await request.json()) as CreateProductPayload;
        capturedPayloads.push(body);
        return HttpResponse.json(
          {
            id: 195,
            title: body.title,
            brand: body.brand,
            category: body.category,
            description: body.description,
            price: body.price,
            stock: body.stock,
            discountPercentage: body.discountPercentage,
            rating: 5,
            thumbnail:
              "https://cdn.dummyjson.com/products/images/smartphones/iPhone%205s/thumbnail.png",
            images: [],
          },
          { status: 201 }
        );
      })
    );

    render(
      <Provider store={store}>
        <ProductWizard />
      </Provider>
    );

    // Wait for dynamic categories from MSW GET /products/categories
    await screen.findByRole("option", { name: "Smartphones" });

    // --- STEP 1: Basic Product Information ---
    await user.type(
      screen.getByLabelText(/Product Title/i),
      "Quantum Smart Phone Pro"
    );
    await user.type(screen.getByLabelText(/^Brand/i), "NovaTech");
    await user.selectOptions(screen.getByLabelText(/Category/i), "smartphones");
    await user.type(
      screen.getByLabelText(/Product Description/i),
      "High-durability enterprise smartphone with encrypted hardware security module."
    );
    await user.click(screen.getByRole("button", { name: /Next Step/i }));

    // --- STEP 2: Pricing, Stock & Dynamic Variations (useFieldArray) ---
    await screen.findByText(/Step 2: Pricing, Stock & Dynamic SKU Variations/i);

    const priceInput = screen.getByLabelText(/Base Price/i);
    await user.clear(priceInput);
    await user.type(priceInput, "799.5");

    const stockInput = screen.getByLabelText(/Stock Quantity/i);
    await user.clear(stockInput);
    await user.type(stockInput, "35");

    const discountInput = screen.getByLabelText(/Discount/i);
    await user.clear(discountInput);
    await user.type(discountInput, "15");

    // Add a 2nd dynamic SKU variation and intentionally trigger Duplicate SKU validation
    await user.click(screen.getByRole("button", { name: /Add SKU Variation/i }));
    const colorInputs = screen.getAllByLabelText(/^Color/i);
    const sizeInputs = screen.getAllByLabelText(/^Size/i);
    const skuInputs = screen.getAllByLabelText(/^SKU Code/i);

    await user.type(colorInputs[1]!, "Red");
    await user.type(sizeInputs[1]!, "256GB");
    await user.clear(skuInputs[1]!);
    await user.type(skuInputs[1]!, "SKU-BLK-1001"); // Duplicate of variation #1

    await user.click(screen.getByRole("button", { name: /Next Step/i }));
    expect(
      await screen.findByText(/Duplicate SKU Code "SKU-BLK-1001"/i)
    ).toBeInTheDocument();

    // Fix duplicate SKU to valid unique format SKU-[A-Z]{3}-[0-9]{4}
    await user.clear(skuInputs[1]!);
    await user.type(skuInputs[1]!, "SKU-RED-2002");
    await user.click(screen.getByRole("button", { name: /Next Step/i }));

    // --- STEP 3: Shipping & Conditional Fragile Handling (yup.when) ---
    await screen.findByText(/Step 3: Shipping & Supplier Details/i);

    const weightInput = screen.getByLabelText(/Weight \(kg\)/i);
    const widthInput = screen.getByLabelText(/Width \(cm\)/i);
    const heightInput = screen.getByLabelText(/Height \(cm\)/i);
    const depthInput = screen.getByLabelText(/Depth \(cm\)/i);

    await user.clear(weightInput);
    await user.type(weightInput, "0.65");
    await user.clear(widthInput);
    await user.type(widthInput, "12");
    await user.clear(heightInput);
    await user.type(heightInput, "18");
    await user.clear(depthInput);
    await user.type(depthInput, "6");

    // Enable fragile handling -> conditional fields must become strictly mandatory
    await user.click(
      screen.getByLabelText(/Requires Special Fragile Handling/i)
    );
    await user.click(screen.getByRole("button", { name: /Review Product/i }));

    expect(
      await screen.findByText(/Hazardous Material Disclaimer must be accepted/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Special shipping notes are required/i)
    ).toBeInTheDocument();

    // Satisfy conditional fragile requirements
    await user.click(screen.getByLabelText(/Hazardous Material Disclaimer/i));
    await user.type(
      screen.getByLabelText(/Special Shipping Notes/i),
      "Double-box with 5cm anti-static foam and fragile sticker."
    );
    await user.click(screen.getByRole("button", { name: /Review Product/i }));

    // --- STEP 4: Interactive Review Summary & Edit Navigation ---
    await screen.findByText(/Step 4: Review & Confirm Submission/i);
    expect(screen.getByText("Quantum Smart Phone Pro")).toBeInTheDocument();
    expect(screen.getByText("SKU-RED-2002")).toBeInTheDocument();
    expect(
      screen.getByText(/Hazardous Material Disclaimer Acknowledged/i)
    ).toBeInTheDocument();

    // Jump back to Step 1 via Edit button without data loss, then return to Step 4
    await user.click(
      screen.getByRole("button", {
        name: /Edit Step 1 Basic Product Information/i,
      })
    );
    expect(screen.getByLabelText(/Product Title/i)).toHaveValue(
      "Quantum Smart Phone Pro"
    );
    await user.click(screen.getByRole("button", { name: /Next Step/i }));
    await user.click(screen.getByRole("button", { name: /Next Step/i }));
    await user.click(screen.getByRole("button", { name: /Review Product/i }));

    // Final Submit -> intercepted by MSW POST /products/add
    await user.click(screen.getByRole("button", { name: /Publish Product/i }));

    await waitFor(() => {
      expect(capturedPayloads).toHaveLength(1);
    });

    const submitted = capturedPayloads[0];
    expect(submitted).toMatchObject({
      title: "Quantum Smart Phone Pro",
      brand: "NovaTech",
      category: "smartphones",
      price: 799.5,
      stock: 35,
      discountPercentage: 15,
      weight: 0.65,
      dimensions: { width: 12, height: 18, depth: 6 },
      requiresFragileHandling: true,
      hazardousDisclaimer: true,
      specialShippingNotes:
        "Double-box with 5cm anti-static foam and fragile sticker.",
    });
    expect(submitted?.variations).toHaveLength(2);
    expect(mockPush).toHaveBeenCalledWith("/products");
    expect(loadDraftFromStorage()).toBeNull();
    expect(store.getState().localMutations.createdProducts).toHaveLength(1);
  }, 15000);

  it("prompts 'Resume saved product draft?' and restores form state from localStorage", async () => {
    const user = userEvent.setup();
    const store = makeStore();

    saveDraftToStorage({
      currentStep: 2,
      draft: {
        ...defaultWizardDraft,
        title: "Restored Mirror Camera",
        brand: "Lumix",
        category: "smartphones",
        description:
          "Full-frame compact camera restored seamlessly from local storage draft.",
        price: 1299,
        stock: 14,
      },
      lastSavedAt: "2026-12-10T12:30:00.000Z",
    });

    render(
      <Provider store={store}>
        <ProductWizard />
      </Provider>
    );

    expect(
      await screen.findByText(/Resume saved product draft\?/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Resume Draft/i }));

    // Restores to saved Step 2 with persisted pricing values
    expect(
      await screen.findByText(/Step 2: Pricing, Stock & Dynamic SKU Variations/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Base Price/i)).toHaveValue(1299);

    // Navigate back to Step 1 and confirm title was preserved
    await user.click(screen.getByRole("button", { name: /Previous Step/i }));
    expect(screen.getByLabelText(/Product Title/i)).toHaveValue(
      "Restored Mirror Camera"
    );
  });

  it("supports removing a dynamic SKU variation row and discarding saved drafts", async () => {
    const user = userEvent.setup();
    const store = makeStore();

    saveDraftToStorage({
      currentStep: 2,
      draft: {
        ...defaultWizardDraft,
        title: "Temporary Draft",
        brand: "Temp",
        category: "smartphones",
        description: "Temporary description long enough to satisfy minimum length.",
        price: 100,
        stock: 5,
      },
      lastSavedAt: "2026-12-10T12:40:00.000Z",
    });

    render(
      <Provider store={store}>
        <ProductWizard />
      </Provider>
    );

    // Discard saved draft -> clears localStorage and resets to Step 1
    expect(
      await screen.findByText(/Resume saved product draft\?/i)
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Discard Draft/i }));
    expect(loadDraftFromStorage()).toBeNull();
    expect(screen.getByLabelText(/Product Title/i)).toHaveValue("");

    // Fill Step 1 and test adding + removing a dynamic SKU variation row on Step 2
    await screen.findByRole("option", { name: "Smartphones" });
    await user.type(screen.getByLabelText(/Product Title/i), "Modular Audio Dock");
    await user.type(screen.getByLabelText(/^Brand/i), "SoundLab");
    await user.selectOptions(screen.getByLabelText(/Category/i), "smartphones");
    await user.type(
      screen.getByLabelText(/Product Description/i),
      "Compact aluminum audio dock with dual USB-C DAC output and braided cable."
    );
    await user.click(screen.getByRole("button", { name: /Next Step/i }));

    await screen.findByText(/SKU Variations \(1\)/i);
    await user.click(screen.getByRole("button", { name: /Add SKU Variation/i }));
    expect(screen.getByText(/SKU Variations \(2\)/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Remove variation 2/i }));
    expect(screen.getByText(/SKU Variations \(1\)/i)).toBeInTheDocument();
  });

  it("automatically rolls back optimistic delete & update when simulated network failure triggers", async () => {
    const store = makeStore();
    setFailureRate(1); // Force 100% failure to deterministically test rollback

    const deletePromise = store.dispatch(
      inventoryApi.endpoints.deleteProduct.initiate({ id: 1, title: "iPhone 15 Pro" })
    );
    // Immediately removed optimistically before request settles
    expect(store.getState().localMutations.deletedIds).toContain(1);

    const deleteResult = await deletePromise;
    expect("error" in deleteResult).toBe(true);
    // Automatically rolled back after failure
    expect(store.getState().localMutations.deletedIds).not.toContain(1);

    const updatePromise = store.dispatch(
      inventoryApi.endpoints.updateProduct.initiate({
        id: 1,
        title: "Broken Update",
        price: 10,
        stock: 1,
      })
    );
    expect(store.getState().localMutations.updatedById[1]?.title).toBe(
      "Broken Update"
    );

    const updateResult = await updatePromise;
    expect("error" in updateResult).toBe(true);
    expect(store.getState().localMutations.updatedById[1]).toBeUndefined();
  });
});
