import type { Metadata } from "next";
import { ProductWizard } from "@/features/product-wizard/components/ProductWizard";

export const metadata: Metadata = {
  title: "New Product Wizard",
  description:
    "Multi-step product onboarding wizard with React Hook Form, Yup conditional validation, dynamic SKU variations, and automatic draft persistence.",
};

export default function NewProductPage() {
  return <ProductWizard />;
}
