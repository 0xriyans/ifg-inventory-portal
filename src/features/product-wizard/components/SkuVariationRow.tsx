"use client";

import { memo, type ChangeEvent } from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { ProductVariation } from "@/features/inventory/types/product.types";
import { TrashIcon } from "@/shared/components/Icons";
import type { WizardFormDraft } from "../store/wizardDraftSlice";

interface SkuVariationRowProps {
  index: number;
  register: UseFormRegister<WizardFormDraft>;
  rowErrors?: FieldErrors<ProductVariation>;
  canRemove: boolean;
  onRemove: (index: number) => void;
}

/**
 * Memoized SKU variation row to eliminate O(N) re-render cascades inside
 * `useFieldArray`. Receives only its own row error slice and a stable
 * `onRemove` callback while using uncontrolled `register()` bindings.
 */
function SkuVariationRowBase({
  index,
  register,
  rowErrors,
  canRemove,
  onRemove,
}: SkuVariationRowProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Variation #{index + 1}
        </span>
        {canRemove && (
          <button
            type="button"
            onClick={() => onRemove(index)}
            aria-label={`Remove variation ${index + 1}`}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
          >
            <TrashIcon className="h-3.5 w-3.5" />
            Remove
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Color */}
        <div>
          <label
            htmlFor={`variation-color-${index}`}
            className="mb-1 block text-xs font-semibold text-slate-700"
          >
            Color <span className="text-rose-600">*</span>
          </label>
          <input
            id={`variation-color-${index}`}
            type="text"
            placeholder="e.g. Red"
            aria-invalid={Boolean(rowErrors?.color)}
            {...register(`variations.${index}.color`)}
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              rowErrors?.color
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
            }`}
          />
          {rowErrors?.color && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {rowErrors.color.message}
            </p>
          )}
        </div>

        {/* Size */}
        <div>
          <label
            htmlFor={`variation-size-${index}`}
            className="mb-1 block text-xs font-semibold text-slate-700"
          >
            Size <span className="text-rose-600">*</span>
          </label>
          <input
            id={`variation-size-${index}`}
            type="text"
            placeholder="e.g. Large / 256GB"
            aria-invalid={Boolean(rowErrors?.size)}
            {...register(`variations.${index}.size`)}
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              rowErrors?.size
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
            }`}
          />
          {rowErrors?.size && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {rowErrors.size.message}
            </p>
          )}
        </div>

        {/* SKU Code */}
        <div>
          <label
            htmlFor={`variation-sku-${index}`}
            className="mb-1 block text-xs font-semibold text-slate-700"
          >
            SKU Code <span className="text-rose-600">*</span>
          </label>
          <input
            id={`variation-sku-${index}`}
            type="text"
            placeholder="SKU-RED-1001"
            aria-invalid={Boolean(rowErrors?.skuCode)}
            {...register(`variations.${index}.skuCode`, {
              setValueAs: (value: unknown) =>
                typeof value === "string" ? value.toUpperCase() : value,
              onChange: (event: ChangeEvent<HTMLInputElement>) => {
                event.target.value = event.target.value.toUpperCase();
              },
            })}
            className={`w-full rounded-lg border bg-white px-3 py-2 font-mono text-sm text-slate-900 uppercase placeholder:normal-case focus:outline-none focus:ring-2 ${
              rowErrors?.skuCode
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
            }`}
          />
          {rowErrors?.skuCode && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {rowErrors.skuCode.message}
            </p>
          )}
        </div>

        {/* Extra Price */}
        <div>
          <label
            htmlFor={`variation-extra-price-${index}`}
            className="mb-1 block text-xs font-semibold text-slate-700"
          >
            Extra Price ($)
          </label>
          <input
            id={`variation-extra-price-${index}`}
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            aria-invalid={Boolean(rowErrors?.extraPrice)}
            {...register(`variations.${index}.extraPrice`, {
              valueAsNumber: true,
            })}
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              rowErrors?.extraPrice
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
            }`}
          />
          {rowErrors?.extraPrice && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {rowErrors.extraPrice.message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export const SkuVariationRow = memo(SkuVariationRowBase);
