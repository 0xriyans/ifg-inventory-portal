import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Inventory Directory",
};

export default function ProductsPage() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
        Product &amp; Inventory Directory
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Initializing inventory module...
      </p>
    </section>
  );
}
