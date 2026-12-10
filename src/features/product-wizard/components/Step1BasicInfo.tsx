"use client";

import { useFormContext, useWatch, type Control } from "react-hook-form";
import type { CategoryOption } from "@/features/inventory/types/product.types";
import type { WizardFormDraft } from "../store/wizardDraftSlice";

interface Step1BasicInfoProps {
  categories: CategoryOption[];
  isCategoriesLoading: boolean;
}

/**
 * Isolated character counter using `useWatch` so keystrokes in description
 * never trigger re-renders on sibling inputs.
 */
function DescriptionCharCounter({
  control,
}: {
  control: Control<WizardFormDraft>;
}) {
  const description = useWatch({ control, name: "description" }) ?? "";
  const count = description.trim().length;
  const isValid = count >= 20;

  return (
    <span
      className={`text-xs font-medium ${
        isValid ? "text-emerald-700" : "text-slate-500"
      }`}
    >
      {count} / 20 min chars
    </span>
  );
}

export function Step1BasicInfo({
  categories,
  isCategoriesLoading,
}: Step1BasicInfoProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<WizardFormDraft>();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Step 1: Basic Product Information
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Define core catalog metadata. Categories are fetched dynamically from
          the DummyJSON API.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* Product Title */}
        <div className="sm:col-span-2">
          <label
            htmlFor="wizard-title"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Product Title <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-title"
            type="text"
            placeholder="e.g. Titanium Wireless Noise-Canceling Headphones"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "wizard-title-error" : undefined}
            {...register("title")}
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.title
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
            }`}
          />
          {errors.title && (
            <p
              id="wizard-title-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {errors.title.message}
            </p>
          )}
        </div>

        {/* Brand */}
        <div>
          <label
            htmlFor="wizard-brand"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Brand <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-brand"
            type="text"
            placeholder="e.g. Apex Audio"
            aria-invalid={Boolean(errors.brand)}
            aria-describedby={errors.brand ? "wizard-brand-error" : undefined}
            {...register("brand")}
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.brand
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
            }`}
          />
          {errors.brand && (
            <p
              id="wizard-brand-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {errors.brand.message}
            </p>
          )}
        </div>

        {/* Category (Dynamic API Dropdown) */}
        <div>
          <label
            htmlFor="wizard-category"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Category <span className="text-rose-600">*</span>
          </label>
          <select
            id="wizard-category"
            disabled={isCategoriesLoading}
            aria-invalid={Boolean(errors.category)}
            aria-describedby={
              errors.category ? "wizard-category-error" : undefined
            }
            {...register("category")}
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 ${
              errors.category
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
            }`}
          >
            <option value="">
              {isCategoriesLoading
                ? "Loading categories from API..."
                : "Select a category"}
            </option>
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p
              id="wizard-category-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {errors.category.message}
            </p>
          )}
        </div>

        {/* Description */}
        <div className="sm:col-span-2">
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="wizard-description"
              className="text-sm font-semibold text-slate-700"
            >
              Product Description <span className="text-rose-600">*</span>
            </label>
            <DescriptionCharCounter control={control} />
          </div>
          <textarea
            id="wizard-description"
            rows={4}
            placeholder="Describe key product specifications, materials, and warranty details (minimum 20 characters)..."
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "wizard-description-error" : undefined
            }
            {...register("description")}
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.description
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
            }`}
          />
          {errors.description && (
            <p
              id="wizard-description-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {errors.description.message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
