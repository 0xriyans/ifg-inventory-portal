import type { Metadata } from "next";
import { Suspense } from "react";
import { InventoryDirectory } from "@/features/inventory/components/InventoryDirectory";
import { InventorySkeleton } from "@/features/inventory/components/InventorySkeleton";

export const metadata: Metadata = {
  title: "Inventory Directory",
  description:
    "Browse, search, filter, sort, and manage products with 3-way URL-Redux-API synchronization.",
};

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-5">
          <div className="h-14 w-72 rounded-xl skeleton-shimmer" />
          <div className="h-24 w-full rounded-xl skeleton-shimmer" />
          <InventorySkeleton viewMode="table" count={8} />
        </div>
      }
    >
      <InventoryDirectory />
    </Suspense>
  );
}
