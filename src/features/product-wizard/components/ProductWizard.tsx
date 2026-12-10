"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormProvider, useForm } from "react-hook-form";
import {
  useAddProductMutation,
  useGetCategoriesQuery,
} from "@/features/inventory/api/inventoryApi";
import type { Product } from "@/features/inventory/types/product.types";
import { ArrowLeftIcon, CheckIcon } from "@/shared/components/Icons";
import { useAppDispatch } from "@/shared/store/hooks";
import { addToast } from "@/shared/store/toastSlice";
import {
  fullProductWizardSchema,
  toCreateProductPayload,
  WIZARD_STEP_FIELDS,
} from "../schemas/productWizardSchema";
import {
  clearDraftFromStorage,
  clearWizardDraft,
  cloneWizardDraft,
  defaultWizardDraft,
  hasMeaningfulDraftData,
  hydrateWizardDraft,
  loadDraftFromStorage,
  saveDraftToStorage,
  saveWizardDraft,
  setWizardStep,
  type PersistedWizardDraftPayload,
  type WizardFormDraft,
} from "../store/wizardDraftSlice";
import { Step1BasicInfo } from "./Step1BasicInfo";
import { Step2PricingVariations } from "./Step2PricingVariations";
import { Step3ShippingSupplier } from "./Step3ShippingSupplier";
import { Step4ReviewSummary } from "./Step4ReviewSummary";

const WIZARD_STEPS: readonly { number: 1 | 2 | 3 | 4; label: string }[] = [
  { number: 1, label: "Basic Info" },
  { number: 2, label: "Pricing & SKUs" },
  { number: 3, label: "Shipping" },
  { number: 4, label: "Review & Submit" },
];

interface ProductWizardProps {
  onSubmitSuccess?: (product: Product) => void;
}

export function ProductWizard({ onSubmitSuccess }: ProductWizardProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { data: categories = [], isLoading: isCategoriesLoading } =
    useGetCategoriesQuery();
  const [addProduct, { isLoading: isSubmitting }] = useAddProductMutation();

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);
  const [restorableDraft, setRestorableDraft] =
    useState<PersistedWizardDraftPayload | null>(null);
  const [lastSavedLabel, setLastSavedLabel] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isPromptPendingRef = useRef<boolean>(false);
  const currentStepRef = useRef<1 | 2 | 3 | 4>(1);
  currentStepRef.current = currentStep;

  const methods = useForm<WizardFormDraft>({
    resolver: yupResolver(fullProductWizardSchema),
    defaultValues: {
      ...defaultWizardDraft,
      variations: defaultWizardDraft.variations.map((item) => ({ ...item })),
    },
    mode: "onTouched",
  });

  // Check localStorage on initial mount for an unfinished product draft
  useEffect(() => {
    const saved = loadDraftFromStorage();
    if (saved) {
      isPromptPendingRef.current = true;
      setRestorableDraft(saved);
    }
  }, []);

  // Persist draft automatically (debounced) via RHF watch subscription without causing React re-renders
  useEffect(() => {
    let debounceTimer: number | undefined;

    const subscription = methods.watch(() => {
      if (isPromptPendingRef.current) {
        return;
      }

      if (debounceTimer !== undefined) {
        window.clearTimeout(debounceTimer);
      }

      debounceTimer = window.setTimeout(() => {
        const snapshot = cloneWizardDraft(methods.getValues());
        if (!hasMeaningfulDraftData(snapshot)) {
          return;
        }
        const savedAt = new Date().toISOString();
        saveDraftToStorage({
          currentStep: currentStepRef.current,
          draft: snapshot,
          lastSavedAt: savedAt,
        });
        dispatch(
          saveWizardDraft({
            draft: cloneWizardDraft(snapshot),
            currentStep: currentStepRef.current,
            savedAt,
          })
        );
        setLastSavedLabel(
          new Date(savedAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        );
      }, 350);
    });

    return () => {
      subscription.unsubscribe();
      if (debounceTimer !== undefined) {
        window.clearTimeout(debounceTimer);
      }
    };
  }, [dispatch, methods]);

  const persistSnapshotNow = useCallback(
    (step: 1 | 2 | 3 | 4) => {
      const snapshot = cloneWizardDraft(methods.getValues());
      if (!hasMeaningfulDraftData(snapshot)) {
        return;
      }
      const savedAt = new Date().toISOString();
      saveDraftToStorage({
        currentStep: step,
        draft: snapshot,
        lastSavedAt: savedAt,
      });
      dispatch(
        saveWizardDraft({
          draft: cloneWizardDraft(snapshot),
          currentStep: step,
          savedAt,
        })
      );
      setLastSavedLabel(
        new Date(savedAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    },
    [dispatch, methods]
  );

  const handleResumeDraft = () => {
    if (!restorableDraft) {
      return;
    }
    const targetStep = Math.min(
      4,
      Math.max(1, restorableDraft.currentStep)
    ) as 1 | 2 | 3 | 4;

    const restoredCopy = cloneWizardDraft(restorableDraft.draft);
    methods.reset(restoredCopy);
    dispatch(
      hydrateWizardDraft({
        ...restorableDraft,
        draft: cloneWizardDraft(restoredCopy),
      })
    );
    setCurrentStep(targetStep);
    isPromptPendingRef.current = false;
    setRestorableDraft(null);
    dispatch(
      addToast({
        variant: "info",
        title: "Draft Restored",
        message: "Your saved product draft has been restored cleanly.",
      })
    );
  };

  const handleDiscardDraft = () => {
    clearDraftFromStorage();
    dispatch(clearWizardDraft());
    methods.reset({
      ...defaultWizardDraft,
      variations: defaultWizardDraft.variations.map((item) => ({ ...item })),
    });
    setCurrentStep(1);
    isPromptPendingRef.current = false;
    setRestorableDraft(null);
    setLastSavedLabel(null);
  };

  const goToStep = useCallback(
    (nextStep: 1 | 2 | 3 | 4) => {
      setCurrentStep(nextStep);
      dispatch(setWizardStep(nextStep));
      persistSnapshotNow(nextStep);
    },
    [dispatch, persistSnapshotNow]
  );

  const handleNextStep = async () => {
    if (currentStep === 4) {
      return;
    }
    const fieldsToValidate = WIZARD_STEP_FIELDS[currentStep];
    const isStepValid = await methods.trigger(
      fieldsToValidate as (keyof WizardFormDraft)[]
    );
    if (!isStepValid) {
      // Mark invalid scalar fields as touched so `mode: "onTouched"` clears errors live
      // as the user types instead of waiting for blur (prevents layout-shift click swallow).
      // Skip `variations` so `useFieldArray` preserves stable `field.id` keys without remounting rows.
      for (const fieldName of fieldsToValidate) {
        if (fieldName !== "variations" && methods.getFieldState(fieldName).invalid) {
          methods.setValue(fieldName, methods.getValues(fieldName), {
            shouldTouch: true,
            shouldValidate: false,
          });
        }
      }
      return;
    }
    const nextStep = (currentStep + 1) as 2 | 3 | 4;
    goToStep(nextStep);
  };

  const handlePreviousStep = () => {
    if (currentStep <= 1) {
      return;
    }
    goToStep((currentStep - 1) as 1 | 2 | 3);
  };

  const onValidSubmit = async (values: WizardFormDraft) => {
    setSubmitError(null);
    try {
      const payload = toCreateProductPayload(values);
      const created = await addProduct(payload).unwrap();

      clearDraftFromStorage();
      dispatch(clearWizardDraft());
      dispatch(
        addToast({
          variant: "success",
          title: "Product Published",
          message: `"${payload.title}" has been submitted to the inventory catalog.`,
        })
      );

      if (onSubmitSuccess) {
        onSubmitSuccess(created);
      } else {
        router.push("/products");
      }
    } catch {
      setSubmitError(
        "Unable to publish product right now. Your form draft is safely preserved — please try again."
      );
      dispatch(
        addToast({
          variant: "error",
          title: "Submission Failed",
          message: "Could not publish product. Please retry.",
        })
      );
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/products"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-blue-700"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Back to Inventory Directory
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            New Product Onboarding Wizard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Add a new product to the catalog with pricing, SKU variations, and
            shipping requirements.
          </p>
        </div>

        {lastSavedLabel && (
          <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 sm:self-auto">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Draft auto-saved at {lastSavedLabel}
          </span>
        )}
      </header>

      {/* Saved Draft Recovery Prompt */}
      {restorableDraft && (
        <div
          role="region"
          aria-label="Saved product draft recovery"
          className="flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50/90 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between animate-fadeInUp"
        >
          <div>
            <p className="text-sm font-semibold text-blue-950">
              Resume saved product draft?
            </p>
            <p className="mt-0.5 text-xs text-blue-800">
              Found an unfinished draft
              {restorableDraft.draft.title
                ? ` for "${restorableDraft.draft.title}"`
                : ""}{" "}
              at Step {restorableDraft.currentStep}.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDiscardDraft}
              className="rounded-lg border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Discard Draft
            </button>
            <button
              type="button"
              onClick={handleResumeDraft}
              className="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
            >
              Resume Draft
            </button>
          </div>
        </div>
      )}

      {/* 4-Step Progress Indicator */}
      <nav
        aria-label="Wizard progress"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {WIZARD_STEPS.map((stepItem) => {
            const isActive = stepItem.number === currentStep;
            const isCompleted = stepItem.number < currentStep;

            return (
              <li key={stepItem.number} className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={stepItem.number > currentStep}
                  onClick={() => {
                    if (stepItem.number < currentStep) {
                      goToStep(stepItem.number);
                    }
                  }}
                  aria-current={isActive ? "step" : undefined}
                  className={`flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left transition-colors ${
                    stepItem.number < currentStep
                      ? "cursor-pointer hover:bg-slate-50"
                      : "cursor-default"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      isCompleted
                        ? "bg-emerald-600 text-white"
                        : isActive
                          ? "bg-blue-700 text-white ring-4 ring-blue-100"
                          : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckIcon className="h-4 w-4" />
                    ) : (
                      stepItem.number
                    )}
                  </span>
                  <span
                    className={`truncate text-xs font-semibold sm:text-sm ${
                      isActive
                        ? "text-blue-800"
                        : isCompleted
                          ? "text-slate-800"
                          : "text-slate-400"
                    }`}
                  >
                    {stepItem.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Wizard Form Surface */}
      <FormProvider {...methods}>
        <form
          onSubmit={(event) => {
            if (currentStep < 4) {
              event.preventDefault();
              void handleNextStep();
              return;
            }
            void methods.handleSubmit(onValidSubmit)(event);
          }}
          noValidate
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          {submitError && (
            <div
              role="alert"
              className="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
            >
              {submitError}
            </div>
          )}

          {currentStep === 1 && (
            <Step1BasicInfo
              categories={categories}
              isCategoriesLoading={isCategoriesLoading}
            />
          )}
          {currentStep === 2 && <Step2PricingVariations />}
          {currentStep === 3 && <Step3ShippingSupplier />}
          {currentStep === 4 && (
            <Step4ReviewSummary
              values={methods.getValues()}
              onEditStep={(targetStep) => goToStep(targetStep)}
            />
          )}

          {/* Footer Navigation Controls */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6">
            <div>
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={handlePreviousStep}
                  disabled={isSubmitting}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
                >
                  Previous Step
                </button>
              ) : (
                <Link
                  href="/products"
                  className="inline-flex rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Cancel
                </Link>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              {currentStep < 4 ? (
                <button
                  key="wizard-next-button"
                  type="button"
                  onClick={() => void handleNextStep()}
                  className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
                >
                  {currentStep === 3 ? "Review Product" : "Next Step"}
                </button>
              ) : (
                <button
                  key="wizard-submit-button"
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Submitting Product..." : "Publish Product"}
                </button>
              )}
            </div>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
