"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PackageIcon, PlusIcon } from "./Icons";

export function Navbar() {
  const pathname = usePathname();
  const isProductsActive = pathname === "/products" || (pathname.startsWith("/products/") && pathname !== "/products/new");
  const isWizardActive = pathname === "/products/new";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/products"
          className="flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-700 text-white shadow-sm">
            <PackageIcon className="h-5 w-5" />
          </span>
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
              IFG Inventory Portal
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Product &amp; Stock Operations
            </span>
          </div>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/products"
            className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isProductsActive
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            Inventory
          </Link>
          <Link
            href="/products/new"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
              isWizardActive
                ? "bg-blue-800 text-white"
                : "bg-blue-700 text-white hover:bg-blue-800"
            }`}
          >
            <PlusIcon className="h-4 w-4" />
            <span>New Product</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
