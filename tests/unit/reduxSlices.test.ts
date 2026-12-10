import { describe, expect, it, vi } from "vitest";
import {
  getFailureRate,
  resetFailureRate,
  setFailureRate,
  shouldSimulateFailure,
} from "@/features/inventory/api/failureSimulator";
import {
  filtersReducer,
  initialFiltersState,
  resetFilters,
  setCategory,
  setMobileDrawerOpen,
  setPage,
  setSearch,
  setSort,
  setViewMode,
  syncFiltersFromUrl,
} from "@/features/inventory/store/filtersSlice";
import {
  addCreatedProduct,
  applyOptimisticDelete,
  applyOptimisticUpdate,
  confirmOptimisticDelete,
  confirmOptimisticUpdate,
  initialLocalMutationsState,
  localMutationsReducer,
  resetLocalMutations,
  rollbackOptimisticDelete,
  rollbackOptimisticUpdate,
} from "@/features/inventory/store/localMutationsSlice";
import {
  clearDraftFromStorage,
  clearWizardDraft,
  defaultWizardDraft,
  dismissRestorableDraftPrompt,
  hydrateWizardDraft,
  initialWizardDraftState,
  loadDraftFromStorage,
  saveDraftToStorage,
  saveWizardDraft,
  setWizardStep,
  WIZARD_DRAFT_STORAGE_KEY,
  wizardDraftReducer,
} from "@/features/product-wizard/store/wizardDraftSlice";
import {
  clearRetryActions,
  executeRetryAction,
  registerRetryAction,
  unregisterRetryAction,
} from "@/shared/store/retryRegistry";
import {
  addToast,
  clearToasts,
  dismissToast,
  toastReducer,
} from "@/shared/store/toastSlice";

describe("Redux Slices & State Utilities", () => {
  describe("filtersSlice", () => {
    it("updates search, category, sort and resets page to 1 automatically", () => {
      let state = filtersReducer(initialFiltersState, setPage(4));
      expect(state.page).toBe(4);

      state = filtersReducer(state, setSearch("laptop"));
      expect(state.search).toBe("laptop");
      expect(state.page).toBe(1);

      state = filtersReducer(state, setPage(3));
      state = filtersReducer(state, setCategory("laptops"));
      expect(state.category).toBe("laptops");
      expect(state.page).toBe(1);

      state = filtersReducer(state, setPage(2));
      state = filtersReducer(state, setSort("price_desc"));
      expect(state.sort).toBe("price_desc");
      expect(state.page).toBe(1);
    });

    it("handles viewMode, mobile drawer, URL hydration, invalid pages, and reset", () => {
      let state = filtersReducer(initialFiltersState, setViewMode("card"));
      state = filtersReducer(state, setMobileDrawerOpen(true));
      state = filtersReducer(state, setPage(-5));
      expect(state.viewMode).toBe("card");
      expect(state.isMobileDrawerOpen).toBe(true);
      expect(state.page).toBe(1);

      state = filtersReducer(
        state,
        syncFiltersFromUrl({
          search: "phone",
          category: "smartphones",
          sort: "rating_desc",
          page: 3,
        })
      );
      expect(state.search).toBe("phone");
      expect(state.page).toBe(3);

      state = filtersReducer(state, resetFilters());
      expect(state.search).toBe("");
      expect(state.category).toBe("");
      expect(state.sort).toBe("default");
      expect(state.page).toBe(1);
    });
  });

  describe("localMutationsSlice (Optimistic UI & Rollback)", () => {
    it("applies, confirms, and rolls back optimistic deletes", () => {
      let state = localMutationsReducer(
        initialLocalMutationsState,
        applyOptimisticDelete(42)
      );
      expect(state.deletedIds).toContain(42);
      expect(state.pendingMutationIds).toContain(42);

      const rolledBack = localMutationsReducer(state, rollbackOptimisticDelete(42));
      expect(rolledBack.deletedIds).not.toContain(42);
      expect(rolledBack.pendingMutationIds).not.toContain(42);

      state = localMutationsReducer(state, confirmOptimisticDelete(42));
      expect(state.deletedIds).toContain(42);
      expect(state.pendingMutationIds).not.toContain(42);
    });

    it("applies optimistic updates and restores previous patch on rollback", () => {
      let state = localMutationsReducer(
        initialLocalMutationsState,
        applyOptimisticUpdate({ id: 7, patch: { price: 120, title: "First Edit" } })
      );
      state = localMutationsReducer(state, confirmOptimisticUpdate(7));
      expect(state.updatedById[7]).toEqual({ price: 120, title: "First Edit" });

      const previousPatch = { ...state.updatedById[7] };
      state = localMutationsReducer(
        state,
        applyOptimisticUpdate({ id: 7, patch: { price: 999 } })
      );
      expect(state.updatedById[7]?.price).toBe(999);

      // Roll back to previous patch
      state = localMutationsReducer(
        state,
        rollbackOptimisticUpdate({ id: 7, previousPatch })
      );
      expect(state.updatedById[7]).toEqual({ price: 120, title: "First Edit" });

      // Roll back when there was no previous patch
      state = localMutationsReducer(
        state,
        rollbackOptimisticUpdate({ id: 7, previousPatch: undefined })
      );
      expect(state.updatedById[7]).toBeUndefined();
    });

    it("prepends created products and resets cleanly", () => {
      let state = localMutationsReducer(
        initialLocalMutationsState,
        addCreatedProduct({
          id: 195,
          title: "New Product",
          description: "Freshly created item",
          category: "smartphones",
          price: 499,
          discountPercentage: 0,
          rating: 5,
          stock: 20,
          thumbnail: "",
          images: [],
        })
      );
      expect(state.createdProducts).toHaveLength(1);

      state = localMutationsReducer(state, resetLocalMutations());
      expect(state).toEqual(initialLocalMutationsState);
    });
  });

  describe("wizardDraftSlice & localStorage Persistence", () => {
    it("saves, hydrates, clamps step bounds, and clears draft state", () => {
      let state = wizardDraftReducer(
        initialWizardDraftState,
        saveWizardDraft({
          draft: { title: "Draft Headphones", price: 199 },
          currentStep: 2,
          savedAt: "2026-12-10T10:00:00.000Z",
        })
      );
      expect(state.draft.title).toBe("Draft Headphones");
      expect(state.currentStep).toBe(2);
      expect(state.hasRestorableDraft).toBe(true);

      state = wizardDraftReducer(state, setWizardStep(99));
      expect(state.currentStep).toBe(4);

      state = wizardDraftReducer(state, dismissRestorableDraftPrompt());
      expect(state.hasRestorableDraft).toBe(false);

      state = wizardDraftReducer(
        state,
        hydrateWizardDraft({
          currentStep: 3,
          draft: { ...defaultWizardDraft, title: "Hydrated Item" },
          lastSavedAt: "2026-12-10T11:00:00.000Z",
        })
      );
      expect(state.currentStep).toBe(3);
      expect(state.draft.title).toBe("Hydrated Item");

      state = wizardDraftReducer(state, clearWizardDraft());
      expect(state.currentStep).toBe(1);
      expect(state.draft.title).toBe("");
      expect(state.lastSavedAt).toBeNull();
    });

    it("persists, restores, clears, and guards malformed localStorage drafts", () => {
      saveDraftToStorage({
        currentStep: 2,
        draft: { ...defaultWizardDraft, title: "Stored Draft" },
        lastSavedAt: "2026-12-10T12:00:00.000Z",
      });

      const loaded = loadDraftFromStorage();
      expect(loaded?.draft.title).toBe("Stored Draft");
      expect(loaded?.currentStep).toBe(2);

      clearDraftFromStorage();
      expect(loadDraftFromStorage()).toBeNull();

      window.localStorage.setItem(WIZARD_DRAFT_STORAGE_KEY, "{bad-json");
      expect(loadDraftFromStorage()).toBeNull();

      // Structurally invalid JSON payload -> returns null safely
      window.localStorage.setItem(
        WIZARD_DRAFT_STORAGE_KEY,
        JSON.stringify({ invalid: true })
      );
      expect(loadDraftFromStorage()).toBeNull();

      // Empty/meaningless draft -> ignored so prompt does not show spuriously
      window.localStorage.setItem(
        WIZARD_DRAFT_STORAGE_KEY,
        JSON.stringify({
          currentStep: 1,
          draft: defaultWizardDraft,
          lastSavedAt: "2026-12-10T12:00:00.000Z",
        })
      );
      expect(loadDraftFromStorage()).toBeNull();

      // Valid draft with non-array variations falls back to default variation cleanly
      window.localStorage.setItem(
        WIZARD_DRAFT_STORAGE_KEY,
        JSON.stringify({
          currentStep: 9,
          draft: { title: "Fallback Variations Item", variations: null },
        })
      );
      const recovered = loadDraftFromStorage();
      expect(recovered?.currentStep).toBe(4);
      expect(recovered?.draft.variations).toHaveLength(1);
    });
  });

  describe("toastSlice & retryRegistry", () => {
    it("enqueues toasts, caps queue at 5, executes retry callbacks, and clears", () => {
      clearRetryActions();
      const retrySpy = vi.fn();
      registerRetryAction("retry-1", retrySpy);

      let state = toastReducer(
        { items: [] },
        addToast({
          id: "t-1",
          title: "Error",
          message: "Rolled back",
          variant: "error",
          retryId: "retry-1",
        })
      );
      expect(state.items).toHaveLength(1);
      expect(executeRetryAction("retry-1")).toBe(true);
      expect(retrySpy).toHaveBeenCalledTimes(1);
      expect(executeRetryAction("retry-1")).toBe(false);

      // Push 6 toasts to test queue cap of 5 and eviction retry cleanup
      const evictedRetrySpy = vi.fn();
      registerRetryAction("retry-evict", evictedRetrySpy);
      state = toastReducer(
        { items: [] },
        addToast({
          id: "t-evict",
          title: "First Error",
          message: "Will be evicted",
          variant: "error",
          retryId: "retry-evict",
        })
      );
      for (let i = 2; i <= 6; i += 1) {
        state = toastReducer(
          state,
          addToast({
            id: `t-${i}`,
            title: `Toast ${i}`,
            message: "Message",
            variant: "info",
            ...(i === 2 ? { retryId: "retry-dismiss" } : {}),
          })
        );
      }
      expect(state.items).toHaveLength(5);
      expect(state.items[0]?.id).toBe("t-2");
      expect(executeRetryAction("retry-evict")).toBe(false);

      registerRetryAction("retry-dismiss", vi.fn());
      state = toastReducer(state, dismissToast("t-2"));
      expect(state.items).toHaveLength(4);
      expect(executeRetryAction("retry-dismiss")).toBe(false);

      registerRetryAction("retry-manual-unreg", vi.fn());
      unregisterRetryAction("retry-manual-unreg");
      expect(executeRetryAction("retry-manual-unreg")).toBe(false);

      registerRetryAction("retry-clear", vi.fn());
      state = toastReducer(
        state,
        addToast({
          title: "Auto-id toast",
          message: "With retry",
          variant: "warning",
          retryId: "retry-clear",
        })
      );
      state = toastReducer(state, clearToasts());
      expect(state.items).toHaveLength(0);
      expect(executeRetryAction("retry-clear")).toBe(false);
    });
  });

  describe("failureSimulator", () => {
    it("supports deterministic rate overrides and boundary validation", () => {
      expect(getFailureRate()).toBe(0.2);
      setFailureRate(0);
      expect(shouldSimulateFailure()).toBe(false);
      setFailureRate(1);
      expect(shouldSimulateFailure()).toBe(true);
      setFailureRate(0.2);
      expect(shouldSimulateFailure(() => 0.1)).toBe(true);
      expect(shouldSimulateFailure(() => 0.5)).toBe(false);
      expect(() => setFailureRate(1.5)).toThrow(RangeError);
      resetFailureRate();
      expect(getFailureRate()).toBe(0.2);
    });
  });
});
