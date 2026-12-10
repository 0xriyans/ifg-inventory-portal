"use client";

import { useCallback } from "react";
import {
  useFieldArray,
  useFormContext,
  useWatch,
  type Control,
  type FieldErrors,
} from "react-hook-form";
import type { ProductVariation } from "@/features/inventory/types/product.types";
import {
  calculateDiscountedPrice,
  formatCurrency,
} from "@/features/inventory/utils/productHelpers";
import { PlusIcon } from "@/shared/components/Icons";
import type { WizardFormDraft } from "../store/wizardDraftSlice";
import { SkuVariationRow } from "./SkuVariationRow";

/**
 * Isolated net-price preview using `useWatch` so editing Base Price or Discount
 * never triggers re-renders on the dynamic SKU variation list below.
 */
function LiveNetPricePreview({
  control,
}: {
  control: Control<WizardFormDraft>;
}) {
  const [price, discountPercentage] = useWatch({
    control,
    name: ["price", "discountPercentage"],
  });

  const numericPrice = Number(price);
  const numericDiscount = Number(discountPercentage || 0);

  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    return null;
  }

  const netPrice = calculateDiscountedPrice(numericPrice, numericDiscount);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-100 bg-blue-50/70 px-4 py-2.5 text-xs text-blue-900">
      <span>
        Effective Selling Price after{" "}
        <strong>{Math.max(0, Math.min(99, numericDiscount))}%</strong> discount:
      </span>
      <span className="text-sm font-bold text-blue-800">
        {formatCurrency(netPrice)}
      </span>
    </div>
  );
}

export function Step2PricingVariations() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<WizardFormDraft>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variations",
  });

  const handleAddVariation = useCallback(() => {
    const nextSuffix = String(1001 + fields.length).padStart(4, "0");
    append({
      color: "",
      size: "",
      skuCode: `SKU-VAR-${nextSuffix}`,
      extraPrice: 0,
    });
  }, [append, fields.length]);

  const handleRemoveVariation = useCallback(
    (index: number) => {
      remove(index);
    },
    [remove]
  );

  const variationArrayErrorMessage =
    typeof errors.variations?.message === "string"
      ? errors.variations.message
      : typeof errors.variations?.root?.message === "string"
        ? errors.variations.root.message
        : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Step 2: Pricing, Stock &amp; Dynamic SKU Variations
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Configure base pricing, stock count, and unique SKU variations (format{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">
            SKU-AAA-0000
          </code>
          ).
        </p>
      </div>

      {/* Pricing & Stock Fields */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div>
          <label
            htmlFor="wizard-price"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Base Price ($) <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-price"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="149.99"
            aria-invalid={Boolean(errors.price)}
            {...register("price", { valueAsNumber: true })}
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              errors.price
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
            }`}
          />
          {errors.price && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="wizard-stock"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Stock Quantity <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-stock"
            type="number"
            step="1"
            min="0"
            placeholder="50"
            aria-invalid={Boolean(errors.stock)}
            {...register("stock", { valueAsNumber: true })}
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              errors.stock
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
            }`}
          />
          {errors.stock && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.stock.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="wizard-discount"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Discount (%) <span className="text-xs font-normal text-slate-400">(Optional)</span>
          </label>
          <input
            id="wizard-discount"
            type="number"
            step="0.01"
            min="0"
            max="99"
            placeholder="0"
            aria-invalid={Boolean(errors.discountPercentage)}
            {...register("discountPercentage", { valueAsNumber: true })}
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              errors.discountPercentage
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
            }`}
          />
          {errors.discountPercentage && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.discountPercentage.message}
            </p>
          )}
        </div>
      </div>

      <LiveNetPricePreview control={control} />

      {/* Dynamic SKU Variations Array */}
      <div className="space-y-3 border-t border-slate-200 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              SKU Variations ({fields.length})
            </h3>
            <p className="text-xs text-slate-500">
              Duplicate SKU codes within the same form are rejected automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddVariation}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            Add SKU Variation
          </button>
        </div>

        {variationArrayErrorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {variationArrayErrorMessage}
          </div>
        )}

        <div className="space-y-3">
          {fields.map((field, index) => {
            const rowErrors = Array.isArray(errors.variations)
              ? (errors.variations[index] as
                  | FieldErrors<ProductVariation>
                  | undefined)
              : undefined;

            return (
              <SkuVariationRow
                key={field.id}
                index={index}
                register={register}
                rowErrors={rowErrors}
                canRemove={fields.length > 1}
                onRemove={handleRemoveVariation}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
