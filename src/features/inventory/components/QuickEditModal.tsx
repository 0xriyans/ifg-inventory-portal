"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CloseIcon } from "@/shared/components/Icons";
import type { Product, UpdateProductPayload } from "../types/product.types";

interface QuickEditModalProps {
  product: Product | null;
  onClose: () => void;
  onSave: (payload: UpdateProductPayload) => void;
}

export function QuickEditModal({
  product,
  onClose,
  onSave,
}: QuickEditModalProps) {
  const [title, setTitle] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [stock, setStock] = useState<string>("");
  const [discountPercentage, setDiscountPercentage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!product) {
      return;
    }
    setTitle(product.title);
    setPrice(String(product.price));
    setStock(String(product.stock));
    setDiscountPercentage(String(product.discountPercentage ?? 0));
    setErrorMessage(null);
  }, [product]);

  useEffect(() => {
    if (!product) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, product]);

  if (!product) {
    return null;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);
    const parsedDiscount = Number(discountPercentage);

    if (trimmedTitle.length < 3 || trimmedTitle.length > 100) {
      setErrorMessage("Product title must be between 3 and 100 characters.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMessage("Price must be a valid number greater than 0.");
      return;
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setErrorMessage("Stock quantity must be a whole number (0 or more).");
      return;
    }
    if (
      !Number.isFinite(parsedDiscount) ||
      parsedDiscount < 0 ||
      parsedDiscount > 99
    ) {
      setErrorMessage("Discount percentage must be between 0 and 99.");
      return;
    }

    onSave({
      id: product.id,
      title: trimmedTitle,
      price: parsedPrice,
      stock: parsedStock,
      discountPercentage: parsedDiscount,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-edit-modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Surface */}
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl animate-fadeInUp">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="quick-edit-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              Quick Edit Product
            </h2>
            <p className="text-xs text-slate-500">
              Update product title, pricing, stock count, or active discount.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {errorMessage}
            </div>
          )}

          <div>
            <label
              htmlFor="quick-edit-title"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Product Title
            </label>
            <input
              id="quick-edit-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="quick-edit-price"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Base Price ($)
              </label>
              <input
                id="quick-edit-price"
                type="number"
                step="0.01"
                min="0.01"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="quick-edit-stock"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Stock Units
              </label>
              <input
                id="quick-edit-stock"
                type="number"
                step="1"
                min="0"
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="quick-edit-discount"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Discount (%)
              </label>
              <input
                id="quick-edit-discount"
                type="number"
                step="0.01"
                min="0"
                max="99"
                value={discountPercentage}
                onChange={(event) => setDiscountPercentage(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
