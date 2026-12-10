import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ProductVariation } from "@/features/inventory/types/product.types";

export const WIZARD_DRAFT_STORAGE_KEY = "ifg_inventory_product_wizard_draft_v1";

export interface WizardFormDraft {
  // Step 1: Basic Information
  title: string;
  brand: string;
  category: string;
  description: string;
  // Step 2: Pricing, Stock & Dynamic Variations
  price: number;
  stock: number;
  discountPercentage: number;
  variations: ProductVariation[];
  // Step 3: Shipping & Supplier Details
  weight: number;
  width: number;
  height: number;
  depth: number;
  requiresFragileHandling: boolean;
  hazardousDisclaimer: boolean;
  specialShippingNotes: string;
}

export interface PersistedWizardDraftPayload {
  currentStep: number;
  draft: WizardFormDraft;
  lastSavedAt: string;
}

export interface WizardDraftState {
  currentStep: number;
  draft: WizardFormDraft;
  lastSavedAt: string | null;
  hasRestorableDraft: boolean;
}

export const defaultWizardDraft: WizardFormDraft = {
  title: "",
  brand: "",
  category: "",
  description: "",
  price: 0,
  stock: 0,
  discountPercentage: 0,
  variations: [
    {
      color: "Black",
      size: "Standard",
      skuCode: "SKU-BLK-1001",
      extraPrice: 0,
    },
  ],
  weight: 0,
  width: 0,
  height: 0,
  depth: 0,
  requiresFragileHandling: false,
  hazardousDisclaimer: false,
  specialShippingNotes: "",
};

export const initialWizardDraftState: WizardDraftState = {
  currentStep: 1,
  draft: defaultWizardDraft,
  lastSavedAt: null,
  hasRestorableDraft: false,
};

export function cloneWizardDraft(draft: WizardFormDraft): WizardFormDraft {
  return {
    ...draft,
    variations: draft.variations.map((variation) => ({ ...variation })),
  };
}

export function hasMeaningfulDraftData(draft: WizardFormDraft): boolean {
  return (
    draft.title.trim().length > 0 ||
    draft.brand.trim().length > 0 ||
    draft.category.trim().length > 0 ||
    draft.description.trim().length > 0 ||
    draft.price > 0 ||
    draft.stock > 0 ||
    draft.weight > 0 ||
    draft.specialShippingNotes.trim().length > 0
  );
}

export function saveDraftToStorage(payload: PersistedWizardDraftPayload): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(WIZARD_DRAFT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Gracefully ignore QuotaExceededError / private browsing restrictions
  }
}

export function loadDraftFromStorage(): PersistedWizardDraftPayload | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(WIZARD_DRAFT_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("draft" in parsed) ||
      !("currentStep" in parsed)
    ) {
      return null;
    }
    const candidate = parsed as Partial<PersistedWizardDraftPayload>;
    if (!candidate.draft || typeof candidate.currentStep !== "number") {
      return null;
    }
    const mergedDraft: WizardFormDraft = {
      ...defaultWizardDraft,
      ...candidate.draft,
      variations: Array.isArray(candidate.draft.variations)
        ? candidate.draft.variations
        : defaultWizardDraft.variations,
    };
    if (!hasMeaningfulDraftData(mergedDraft)) {
      return null;
    }
    return {
      currentStep: Math.min(4, Math.max(1, Math.floor(candidate.currentStep))),
      draft: mergedDraft,
      lastSavedAt:
        typeof candidate.lastSavedAt === "string"
          ? candidate.lastSavedAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function clearDraftFromStorage(): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.removeItem(WIZARD_DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

const wizardDraftSlice = createSlice({
  name: "wizardDraft",
  initialState: initialWizardDraftState,
  reducers: {
    setWizardStep(state, action: PayloadAction<number>) {
      state.currentStep = Math.min(4, Math.max(1, Math.floor(action.payload)));
    },
    saveWizardDraft(
      state,
      action: PayloadAction<{
        draft: Partial<WizardFormDraft>;
        currentStep?: number;
        savedAt?: string;
      }>
    ) {
      state.draft = {
        ...state.draft,
        ...action.payload.draft,
      };
      if (typeof action.payload.currentStep === "number") {
        state.currentStep = Math.min(4, Math.max(1, Math.floor(action.payload.currentStep)));
      }
      state.lastSavedAt = action.payload.savedAt ?? new Date().toISOString();
      state.hasRestorableDraft = hasMeaningfulDraftData(state.draft);
    },
    hydrateWizardDraft(state, action: PayloadAction<PersistedWizardDraftPayload>) {
      state.currentStep = action.payload.currentStep;
      state.draft = action.payload.draft;
      state.lastSavedAt = action.payload.lastSavedAt;
      state.hasRestorableDraft = true;
    },
    dismissRestorableDraftPrompt(state) {
      state.hasRestorableDraft = false;
    },
    clearWizardDraft(state) {
      state.currentStep = 1;
      state.draft = {
        ...defaultWizardDraft,
        variations: defaultWizardDraft.variations.map((v) => ({ ...v })),
      };
      state.lastSavedAt = null;
      state.hasRestorableDraft = false;
    },
  },
});

export const {
  setWizardStep,
  saveWizardDraft,
  hydrateWizardDraft,
  dismissRestorableDraftPrompt,
  clearWizardDraft,
} = wizardDraftSlice.actions;

export const wizardDraftReducer = wizardDraftSlice.reducer;
