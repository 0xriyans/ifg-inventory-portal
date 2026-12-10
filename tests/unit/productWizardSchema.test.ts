import { describe, expect, it } from "vitest";
import {
  fullProductWizardSchema,
  SKU_CODE_REGEX,
  step1Schema,
  step2Schema,
  step3Schema,
  toCreateProductPayload,
} from "@/features/product-wizard/schemas/productWizardSchema";
import type { WizardFormDraft } from "@/features/product-wizard/store/wizardDraftSlice";

const VALID_STEP_1 = {
  title: "Enterprise Mechanical Keyboard",
  brand: "KeyPro",
  category: "laptops",
  description:
    "Hot-swappable aluminum mechanical keyboard designed for all-day engineering work.",
};

const VALID_STEP_2 = {
  price: 189.99,
  stock: 25,
  discountPercentage: 10,
  variations: [
    { color: "Black", size: "TKL", skuCode: "SKU-BLK-1001", extraPrice: 0 },
    { color: "Silver", size: "Full", skuCode: "SKU-SLV-1002", extraPrice: 20 },
  ],
};

const VALID_STEP_3_STANDARD = {
  weight: 1.25,
  width: 36,
  height: 4,
  depth: 14,
  requiresFragileHandling: false,
  hazardousDisclaimer: false,
  specialShippingNotes: "",
};

const VALID_FULL_DRAFT: WizardFormDraft = {
  ...VALID_STEP_1,
  ...VALID_STEP_2,
  ...VALID_STEP_3_STANDARD,
};

describe("Product Wizard Yup Schemas", () => {
  describe("Step 1: Basic Product Information", () => {
    it("accepts valid basic product information", async () => {
      await expect(step1Schema.validate(VALID_STEP_1)).resolves.toEqual(
        VALID_STEP_1
      );
    });

    it("rejects title shorter than 3 characters or longer than 100 characters", async () => {
      await expect(
        step1Schema.validate({ ...VALID_STEP_1, title: "AB" })
      ).rejects.toThrow(/at least 3 characters/i);

      await expect(
        step1Schema.validate({ ...VALID_STEP_1, title: "A".repeat(101) })
      ).rejects.toThrow(/at most 100 characters/i);
    });

    it("rejects description shorter than 20 characters and missing category", async () => {
      await expect(
        step1Schema.validate({ ...VALID_STEP_1, description: "Too short" })
      ).rejects.toThrow(/at least 20 characters/i);

      await expect(
        step1Schema.validate({ ...VALID_STEP_1, category: "" })
      ).rejects.toThrow(/select a product category/i);
    });
  });

  describe("Step 2: Pricing, Stock & Dynamic SKU Variations", () => {
    it("validates SKU format regex SKU-[A-Z]{3}-[0-9]{4}", () => {
      expect(SKU_CODE_REGEX.test("SKU-RED-1001")).toBe(true);
      expect(SKU_CODE_REGEX.test("SKU-BLU-9999")).toBe(true);
      expect(SKU_CODE_REGEX.test("SKU-red-1001")).toBe(false);
      expect(SKU_CODE_REGEX.test("SKU-RE-1001")).toBe(false);
      expect(SKU_CODE_REGEX.test("PRD-RED-1001")).toBe(false);
      expect(SKU_CODE_REGEX.test("SKU-RED-100")).toBe(false);
    });

    it("accepts valid pricing, integer stock, optional discount, and unique SKUs", async () => {
      const result = await step2Schema.validate({
        ...VALID_STEP_2,
        discountPercentage: "",
      });
      expect(result.discountPercentage).toBe(0);
      expect(result.variations).toHaveLength(2);
    });

    it("enforces price > 0, non-negative integer stock, and 0-99 discount bounds", async () => {
      await expect(
        step2Schema.validate({ ...VALID_STEP_2, price: 0 })
      ).rejects.toThrow(/greater than 0/i);

      await expect(
        step2Schema.validate({ ...VALID_STEP_2, price: "" })
      ).rejects.toThrow(/valid number/i);

      await expect(
        step2Schema.validate({ ...VALID_STEP_2, stock: -1 })
      ).rejects.toThrow(/0 or greater/i);

      await expect(
        step2Schema.validate({ ...VALID_STEP_2, stock: 12.5 })
      ).rejects.toThrow(/whole integer/i);

      await expect(
        step2Schema.validate({ ...VALID_STEP_2, discountPercentage: 100 })
      ).rejects.toThrow(/cannot exceed 99/i);
    });

    it("rejects malformed SKU codes", async () => {
      await expect(
        step2Schema.validate({
          ...VALID_STEP_2,
          variations: [
            { color: "Red", size: "M", skuCode: "INVALID-123", extraPrice: 0 },
          ],
        })
      ).rejects.toThrow(/SKU-AAA-0000/i);
    });

    it("rejects duplicate SKU codes within the same form", async () => {
      await expect(
        step2Schema.validate({
          ...VALID_STEP_2,
          variations: [
            { color: "Red", size: "M", skuCode: "SKU-RED-1001", extraPrice: 0 },
            { color: "Red", size: "L", skuCode: "SKU-RED-1001", extraPrice: 5 },
          ],
        })
      ).rejects.toThrow(/Duplicate SKU Code "SKU-RED-1001"/i);
    });

    it("rejects empty variations array", async () => {
      await expect(
        step2Schema.validate({ ...VALID_STEP_2, variations: [] })
      ).rejects.toThrow(/at least one SKU variation/i);
    });
  });

  describe("Step 3: Shipping & Conditional Fragile Logic (yup.when)", () => {
    it("allows empty disclaimer and shipping notes when fragile handling is unchecked", async () => {
      await expect(
        step3Schema.validate(VALID_STEP_3_STANDARD)
      ).resolves.toMatchObject({
        requiresFragileHandling: false,
        hazardousDisclaimer: false,
      });
    });

    it("strictly enforces disclaimer and min-10-char notes when fragile handling is checked", async () => {
      await expect(
        step3Schema.validate({
          ...VALID_STEP_3_STANDARD,
          requiresFragileHandling: true,
          hazardousDisclaimer: false,
          specialShippingNotes: "Handle carefully with foam padding",
        })
      ).rejects.toThrow(/Hazardous Material Disclaimer/i);

      await expect(
        step3Schema.validate({
          ...VALID_STEP_3_STANDARD,
          requiresFragileHandling: true,
          hazardousDisclaimer: true,
          specialShippingNotes: "Too short",
        })
      ).rejects.toThrow(/at least 10 characters/i);

      await expect(
        step3Schema.validate({
          ...VALID_STEP_3_STANDARD,
          requiresFragileHandling: true,
          hazardousDisclaimer: true,
          specialShippingNotes: "Double-box with 5cm shock-absorbing foam.",
        })
      ).resolves.toMatchObject({
        requiresFragileHandling: true,
        hazardousDisclaimer: true,
      });
    });

    it("rejects non-positive weight and dimensions", async () => {
      await expect(
        step3Schema.validate({ ...VALID_STEP_3_STANDARD, weight: 0 })
      ).rejects.toThrow(/greater than 0/i);

      await expect(
        step3Schema.validate({ ...VALID_STEP_3_STANDARD, depth: -2 })
      ).rejects.toThrow(/greater than 0/i);
    });
  });

  describe("Combined Schema & Payload Mapper", () => {
    it("validates complete wizard draft and maps to CreateProductPayload", async () => {
      const validated = await fullProductWizardSchema.validate(VALID_FULL_DRAFT);
      const payload = toCreateProductPayload({
        ...validated,
        requiresFragileHandling: true,
        hazardousDisclaimer: true,
        specialShippingNotes: "Keep upright and padded during transit",
      });

      expect(payload.title).toBe("Enterprise Mechanical Keyboard");
      expect(payload.dimensions).toEqual({ width: 36, height: 4, depth: 14 });
      expect(payload.variations[0]?.skuCode).toBe("SKU-BLK-1001");
      expect(payload.specialShippingNotes).toBe(
        "Keep upright and padded during transit"
      );
    });
  });
});
