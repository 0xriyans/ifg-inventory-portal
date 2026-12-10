import * as yup from "yup";
import type {
  CreateProductPayload,
  ProductVariation,
} from "@/features/inventory/types/product.types";
import type { WizardFormDraft } from "../store/wizardDraftSlice";

/**
 * Enforced SKU format per IFG technical specification:
 * SKU-[A-Z]{3}-[0-9]{4} (e.g., SKU-RED-1001)
 */
export const SKU_CODE_REGEX = /^SKU-[A-Z]{3}-[0-9]{4}$/;

const toStrictNumber = (value: unknown, originalValue: unknown): number => {
  if (
    originalValue === "" ||
    originalValue === null ||
    originalValue === undefined
  ) {
    return Number.NaN;
  }
  return typeof value === "number" ? value : Number(originalValue);
};

const toOptionalZeroNumber = (value: unknown, originalValue: unknown): number => {
  if (
    originalValue === "" ||
    originalValue === null ||
    originalValue === undefined
  ) {
    return 0;
  }
  return typeof value === "number" ? value : Number(originalValue);
};

export const variationSchema: yup.ObjectSchema<ProductVariation> = yup.object({
  color: yup
    .string()
    .trim()
    .required("Color is required")
    .max(30, "Color must be at most 30 characters"),
  size: yup
    .string()
    .trim()
    .required("Size is required")
    .max(30, "Size must be at most 30 characters"),
  skuCode: yup
    .string()
    .trim()
    .required("SKU Code is required")
    .matches(
      SKU_CODE_REGEX,
      "SKU Code must follow format SKU-AAA-0000 (e.g. SKU-RED-1001)"
    ),
  extraPrice: yup
    .number()
    .transform(toOptionalZeroNumber)
    .typeError("Extra price must be a valid number")
    .min(0, "Extra price cannot be negative")
    .required("Extra price is required"),
});

export const step1Schema = yup.object({
  title: yup
    .string()
    .trim()
    .required("Product title is required")
    .min(3, "Product title must be at least 3 characters")
    .max(100, "Product title must be at most 100 characters"),
  brand: yup
    .string()
    .trim()
    .required("Brand is required")
    .max(60, "Brand must be at most 60 characters"),
  category: yup.string().trim().required("Please select a product category"),
  description: yup
    .string()
    .trim()
    .required("Product description is required")
    .min(20, "Description must be at least 20 characters"),
});

export const step2Schema = yup.object({
  price: yup
    .number()
    .transform(toStrictNumber)
    .typeError("Base price must be a valid number")
    .moreThan(0, "Base price must be greater than 0")
    .required("Base price is required"),
  stock: yup
    .number()
    .transform(toStrictNumber)
    .typeError("Stock quantity must be a valid integer")
    .integer("Stock quantity must be a whole integer")
    .min(0, "Stock quantity must be 0 or greater")
    .required("Stock quantity is required"),
  discountPercentage: yup
    .number()
    .transform(toOptionalZeroNumber)
    .typeError("Discount percentage must be a valid number")
    .min(0, "Discount percentage must be at least 0%")
    .max(99, "Discount percentage cannot exceed 99%")
    .defined(),
  variations: yup
    .array()
    .of(variationSchema)
    .min(1, "Add at least one SKU variation")
    .required("At least one SKU variation is required")
    .test(
      "unique-sku-codes",
      "Duplicate SKU Codes are not allowed within the same product",
      function validateUniqueSkus(variations) {
        if (!Array.isArray(variations)) {
          return true;
        }
        const seen = new Map<string, number>();
        for (let index = 0; index < variations.length; index += 1) {
          const item = variations[index];
          const normalizedSku = item?.skuCode?.trim().toUpperCase() ?? "";
          if (!normalizedSku) {
            continue;
          }
          if (seen.has(normalizedSku)) {
            return this.createError({
              path: `${this.path}[${index}].skuCode`,
              message: `Duplicate SKU Code "${normalizedSku}" is already used in another variation`,
            });
          }
          seen.set(normalizedSku, index);
        }
        return true;
      }
    ),
});

export const step3Schema = yup.object({
  weight: yup
    .number()
    .transform(toStrictNumber)
    .typeError("Weight must be a valid number")
    .moreThan(0, "Weight (kg) must be greater than 0")
    .required("Weight is required"),
  width: yup
    .number()
    .transform(toStrictNumber)
    .typeError("Width must be a valid number")
    .moreThan(0, "Width must be greater than 0")
    .required("Width is required"),
  height: yup
    .number()
    .transform(toStrictNumber)
    .typeError("Height must be a valid number")
    .moreThan(0, "Height must be greater than 0")
    .required("Height is required"),
  depth: yup
    .number()
    .transform(toStrictNumber)
    .typeError("Depth must be a valid number")
    .moreThan(0, "Depth must be greater than 0")
    .required("Depth is required"),
  requiresFragileHandling: yup.boolean().defined(),
  hazardousDisclaimer: yup
    .boolean()
    .defined()
    .when("requiresFragileHandling", {
      is: true,
      then: (schema) =>
        schema.oneOf(
          [true],
          "Hazardous Material Disclaimer must be accepted when fragile handling is required"
        ),
      otherwise: (schema) => schema,
    }),
  specialShippingNotes: yup
    .string()
    .trim()
    .defined()
    .when("requiresFragileHandling", {
      is: true,
      then: (schema) =>
        schema
          .required("Special shipping notes are required for fragile items")
          .min(10, "Special shipping notes must be at least 10 characters"),
      otherwise: (schema) => schema,
    }),
});

export const fullProductWizardSchema: yup.ObjectSchema<WizardFormDraft> =
  step1Schema.concat(step2Schema).concat(step3Schema);

export const WIZARD_STEP_FIELDS: Record<1 | 2 | 3, readonly (keyof WizardFormDraft)[]> = {
  1: ["title", "brand", "category", "description"],
  2: ["price", "stock", "discountPercentage", "variations"],
  3: [
    "weight",
    "width",
    "height",
    "depth",
    "requiresFragileHandling",
    "hazardousDisclaimer",
    "specialShippingNotes",
  ],
};

export function toCreateProductPayload(
  values: WizardFormDraft
): CreateProductPayload {
  return {
    title: values.title.trim(),
    brand: values.brand.trim(),
    category: values.category.trim(),
    description: values.description.trim(),
    price: Number(values.price),
    stock: Math.floor(Number(values.stock)),
    discountPercentage: Number(values.discountPercentage || 0),
    variations: values.variations.map((variation) => ({
      color: variation.color.trim(),
      size: variation.size.trim(),
      skuCode: variation.skuCode.trim().toUpperCase(),
      extraPrice: Number(variation.extraPrice || 0),
    })),
    weight: Number(values.weight),
    dimensions: {
      width: Number(values.width),
      height: Number(values.height),
      depth: Number(values.depth),
    },
    requiresFragileHandling: Boolean(values.requiresFragileHandling),
    hazardousDisclaimer: Boolean(values.hazardousDisclaimer),
    ...(values.requiresFragileHandling && values.specialShippingNotes.trim()
      ? { specialShippingNotes: values.specialShippingNotes.trim() }
      : {}),
  };
}
