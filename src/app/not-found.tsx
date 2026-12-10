import Link from "next/link";
import { PackageIcon } from "@/shared/components/Icons";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-700">
        <PackageIcon className="h-7 w-7" />
      </div>
      <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
        404 — Not Found
      </p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">
        Inventory resource not found
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        The product or page you requested does not exist or may have been
        removed.
      </p>
      <Link
        href="/products"
        className="mt-6 inline-flex items-center rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
      >
        Return to Inventory Directory
      </Link>
    </div>
  );
}
