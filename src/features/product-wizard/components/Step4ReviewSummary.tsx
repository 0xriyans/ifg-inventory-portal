"use client";

import {
  calculateDiscountedPrice,
  formatCategoryLabel,
  formatCurrency,
} from "@/features/inventory/utils/productHelpers";
import { CheckIcon, EditIcon } from "@/shared/components/Icons";
import type { WizardFormDraft } from "../store/wizardDraftSlice";

interface Step4ReviewSummaryProps {
  values: WizardFormDraft;
  onEditStep: (step: 1 | 2 | 3) => void;
}

export function Step4ReviewSummary({
  values,
  onEditStep,
}: Step4ReviewSummaryProps) {
  const discountedPrice = calculateDiscountedPrice(
    Number(values.price || 0),
    Number(values.discountPercentage || 0)
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Step 4: Review &amp; Confirm Submission
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Verify every detail below before publishing to the inventory catalog.
          You can jump back to edit any section without losing your entered
          data.
        </p>
      </div>

      {/* Section 1: Basic Information */}
      <section className="rounded-xl border border-slate-200 bg-slate-50/60 p-5">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="text-sm font-semibold text-slate-900">
            1. Basic Product Information
          </h3>
          <button
            type="button"
            onClick={() => onEditStep(1)}
            aria-label="Edit Step 1 Basic Product Information"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            <EditIcon className="h-3.5 w-3.5" />
            Edit
          </button>
        </div>

        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-slate-500">Product Title</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {values.title}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Brand</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {values.brand}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Category</dt>
            <dd className="mt-0.5">
              <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                {formatCategoryLabel(values.category)}
              </span>
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium text-slate-500">Description</dt>
            <dd className="mt-1 whitespace-pre-line text-slate-700">
              {values.description}
            </dd>
          </div>
        </dl>
      </section>

      {/* Section 2: Pricing, Stock & Variations */}
      <section className="rounded-xl border border-slate-200 bg-slate-50/60 p-5">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="text-sm font-semibold text-slate-900">
            2. Pricing, Stock &amp; SKU Variations
          </h3>
          <button
            type="button"
            onClick={() => onEditStep(2)}
            aria-label="Edit Step 2 Pricing and Variations"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            <EditIcon className="h-3.5 w-3.5" />
            Edit
          </button>
        </div>

        <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-xs font-medium text-slate-500">Base Price</dt>
            <dd className="mt-0.5 font-bold text-slate-900">
              {formatCurrency(Number(values.price || 0))}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Discount</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {Number(values.discountPercentage || 0)}%
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Net Price</dt>
            <dd className="mt-0.5 font-bold text-emerald-700">
              {formatCurrency(discountedPrice)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Stock Quantity</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {values.stock} units
            </dd>
          </div>
        </dl>

        <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-3.5 py-2.5">
                  SKU Code
                </th>
                <th scope="col" className="px-3.5 py-2.5">
                  Color
                </th>
                <th scope="col" className="px-3.5 py-2.5">
                  Size
                </th>
                <th scope="col" className="px-3.5 py-2.5 text-right">
                  Extra Price
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {values.variations.map((variation, idx) => (
                <tr key={`${variation.skuCode}-${idx}`}>
                  <td className="px-3.5 py-2.5 font-mono font-semibold text-slate-900">
                    {variation.skuCode.toUpperCase()}
                  </td>
                  <td className="px-3.5 py-2.5 text-slate-700">
                    {variation.color}
                  </td>
                  <td className="px-3.5 py-2.5 text-slate-700">
                    {variation.size}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-medium text-slate-900">
                    +{formatCurrency(Number(variation.extraPrice || 0))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 3: Shipping & Supplier */}
      <section className="rounded-xl border border-slate-200 bg-slate-50/60 p-5">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="text-sm font-semibold text-slate-900">
            3. Shipping &amp; Supplier Details
          </h3>
          <button
            type="button"
            onClick={() => onEditStep(3)}
            aria-label="Edit Step 3 Shipping Details"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            <EditIcon className="h-3.5 w-3.5" />
            Edit
          </button>
        </div>

        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs font-medium text-slate-500">Weight</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {values.weight} kg
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">
              Dimensions (W &times; H &times; D)
            </dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {values.width} &times; {values.height} &times; {values.depth} cm
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">
              Fragile Handling
            </dt>
            <dd className="mt-0.5">
              {values.requiresFragileHandling ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  Special Fragile Required
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/70 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  Standard Handling
                </span>
              )}
            </dd>
          </div>
        </dl>

        {values.requiresFragileHandling && (
          <div className="mt-4 space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <div className="flex items-center gap-1.5 font-semibold">
              <CheckIcon className="h-4 w-4 text-emerald-600" />
              Hazardous Material Disclaimer Acknowledged
            </div>
            <p className="text-slate-700">
              <strong className="text-slate-900">Shipping Notes:</strong>{" "}
              {values.specialShippingNotes}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
