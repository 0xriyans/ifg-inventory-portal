"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { AlertIcon } from "@/shared/components/Icons";
import type { WizardFormDraft } from "../store/wizardDraftSlice";

export function Step3ShippingSupplier() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<WizardFormDraft>();

  const requiresFragileHandling = useWatch({
    control,
    name: "requiresFragileHandling",
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Step 3: Shipping &amp; Supplier Details
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Specify package dimensions and handling compliance rules. Enabling
          fragile handling activates mandatory safety validations.
        </p>
      </div>

      {/* Weight & Dimensions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="wizard-weight"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Weight (kg) <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-weight"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="1.5"
            aria-invalid={Boolean(errors.weight)}
            {...register("weight", { valueAsNumber: true })}
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              errors.weight
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
            }`}
          />
          {errors.weight && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {errors.weight.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="wizard-width"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Width (cm) <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-width"
            type="number"
            step="0.1"
            min="0.1"
            placeholder="20"
            aria-invalid={Boolean(errors.width)}
            {...register("width", { valueAsNumber: true })}
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              errors.width
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
            }`}
          />
          {errors.width && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {errors.width.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="wizard-height"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Height (cm) <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-height"
            type="number"
            step="0.1"
            min="0.1"
            placeholder="15"
            aria-invalid={Boolean(errors.height)}
            {...register("height", { valueAsNumber: true })}
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              errors.height
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
            }`}
          />
          {errors.height && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {errors.height.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="wizard-depth"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Depth (cm) <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-depth"
            type="number"
            step="0.1"
            min="0.1"
            placeholder="10"
            aria-invalid={Boolean(errors.depth)}
            {...register("depth", { valueAsNumber: true })}
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              errors.depth
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
            }`}
          />
          {errors.depth && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {errors.depth.message}
            </p>
          )}
        </div>
      </div>

      {/* Fragile Handling Toggle */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            id="wizard-fragile"
            type="checkbox"
            {...register("requiresFragileHandling")}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
          />
          <div>
            <span className="text-sm font-semibold text-slate-900">
              Requires Special Fragile Handling
            </span>
            <p className="mt-0.5 text-xs text-slate-500">
              Check this for glass, lithium electronics, pressurized containers,
              or delicate precision inventory.
            </p>
          </div>
        </label>

        {/* Conditional Fragile Compliance Block (enforced by yup.when) */}
        {requiresFragileHandling && (
          <div className="mt-4 space-y-4 rounded-xl border border-amber-200 bg-amber-50/70 p-4 animate-fadeInUp">
            <div className="flex items-start gap-2.5 text-amber-900">
              <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p className="text-xs font-medium leading-relaxed">
                Fragile compliance active: Both the Hazardous Material Disclaimer
                and Special Shipping Notes (minimum 10 characters) are strictly
                mandatory.
              </p>
            </div>

            {/* Hazardous Material Disclaimer */}
            <div>
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  id="wizard-hazardous-disclaimer"
                  type="checkbox"
                  aria-invalid={Boolean(errors.hazardousDisclaimer)}
                  {...register("hazardousDisclaimer")}
                  className="mt-0.5 h-4 w-4 rounded border-amber-400 text-amber-700 focus:ring-amber-600"
                />
                <span className="text-sm font-medium text-slate-800">
                  Hazardous Material Disclaimer{" "}
                  <span className="text-rose-600">*</span> — I confirm packaging
                  complies with carrier fragile &amp; hazardous transport
                  regulations.
                </span>
              </label>
              {errors.hazardousDisclaimer && (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-rose-600"
                >
                  {errors.hazardousDisclaimer.message}
                </p>
              )}
            </div>

            {/* Special Shipping Notes */}
            <div>
              <label
                htmlFor="wizard-shipping-notes"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                Special Shipping Notes <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="wizard-shipping-notes"
                rows={3}
                placeholder="e.g. Double-box with 5cm shock-absorbing foam and keep upright during transit..."
                aria-invalid={Boolean(errors.specialShippingNotes)}
                {...register("specialShippingNotes")}
                className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  errors.specialShippingNotes
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                    : "border-amber-300 focus:border-amber-600 focus:ring-amber-500/20"
                }`}
              />
              {errors.specialShippingNotes && (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-rose-600"
                >
                  {errors.specialShippingNotes.message}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
