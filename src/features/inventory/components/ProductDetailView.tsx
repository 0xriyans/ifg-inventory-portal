"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  EditIcon,
  PackageIcon,
  StarIcon,
  TrashIcon,
} from "@/shared/components/Icons";
import { useAppSelector } from "@/shared/store/hooks";
import { useGetProductByIdQuery } from "../api/inventoryApi";
import { useOptimisticProductMutations } from "../hooks/useOptimisticProductMutations";
import {
  calculateDiscountedPrice,
  formatCategoryLabel,
  formatCurrency,
  getStockStatus,
} from "../utils/productHelpers";
import { EmptyState } from "./EmptyState";
import { QuickEditModal } from "./QuickEditModal";

interface ProductDetailViewProps {
  productId: number;
}

function isSafeDummyJsonImage(url?: string): url is string {
  if (!url) {
    return false;
  }
  return (
    url.startsWith("https://cdn.dummyjson.com/") ||
    url.startsWith("https://i.dummyjson.com/")
  );
}

export function ProductDetailView({ productId }: ProductDetailViewProps) {
  const router = useRouter();
  const localMutations = useAppSelector((state) => state.localMutations);
  const { handleOptimisticUpdate, handleOptimisticDelete } =
    useOptimisticProductMutations();

  const localCreatedProduct = useMemo(
    () => localMutations.createdProducts.find((item) => item.id === productId),
    [localMutations.createdProducts, productId]
  );

  const {
    data: remoteProduct,
    isLoading,
    isError,
    refetch,
  } = useGetProductByIdQuery(productId, {
    skip: Boolean(localCreatedProduct) || !Number.isInteger(productId) || productId <= 0,
  });

  const baseProduct = localCreatedProduct ?? remoteProduct;
  const product = useMemo(() => {
    if (!baseProduct) {
      return undefined;
    }
    const patch = localMutations.updatedById[baseProduct.id];
    return patch ? { ...baseProduct, ...patch } : baseProduct;
  }, [baseProduct, localMutations.updatedById]);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading product detail">
        <div className="h-5 w-40 rounded skeleton-shimmer" />
        <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 lg:grid-cols-2">
          <div className="h-80 w-full rounded-xl skeleton-shimmer" />
          <div className="space-y-4">
            <div className="h-6 w-28 rounded-full skeleton-shimmer" />
            <div className="h-8 w-4/5 rounded skeleton-shimmer" />
            <div className="h-20 w-full rounded skeleton-shimmer" />
            <div className="h-10 w-44 rounded skeleton-shimmer" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="space-y-4">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-700"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to Inventory Directory
        </Link>
        <EmptyState variant="error" onRetry={() => void refetch()} />
      </div>
    );
  }

  const galleryImages = Array.from(
    new Set(
      [product.thumbnail, ...(product.images ?? [])].filter(isSafeDummyJsonImage)
    )
  );
  const activeImage =
    selectedImage && galleryImages.includes(selectedImage)
      ? selectedImage
      : galleryImages[0];

  const stockInfo = getStockStatus(product.stock);
  const netPrice = calculateDiscountedPrice(
    product.price,
    product.discountPercentage
  );

  const onDeleteClick = async () => {
    const succeeded = await handleOptimisticDelete(product);
    if (succeeded) {
      router.push("/products");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition-colors hover:text-blue-700"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to Inventory Directory
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEditOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            <EditIcon className="h-4 w-4" />
            Quick Edit
          </button>
          <button
            type="button"
            onClick={() => void onDeleteClick()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100"
          >
            <TrashIcon className="h-4 w-4" />
            Delete Product
          </button>
        </div>
      </div>

      <article className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-12 lg:p-8">
        {/* Left: Product Image Gallery */}
        <div className="space-y-3 lg:col-span-5">
          <div className="relative flex h-80 w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            {activeImage ? (
              <Image
                src={activeImage}
                alt={product.title}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-contain p-6"
                priority
              />
            ) : (
              <PackageIcon className="h-16 w-16 text-slate-300" />
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {galleryImages.map((imgUrl, index) => (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  aria-label={`View image ${index + 1}`}
                  className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-slate-50 transition-all ${
                    activeImage === imgUrl
                      ? "border-blue-600 ring-2 ring-blue-600/20"
                      : "border-slate-200 hover:border-slate-400"
                  }`}
                >
                  <Image
                    src={imgUrl}
                    alt={`${product.title} preview ${index + 1}`}
                    fill
                    sizes="64px"
                    className="object-contain p-1"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Metadata & Specs */}
        <div className="space-y-5 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {formatCategoryLabel(product.category)}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
              <StarIcon className="h-3.5 w-3.5 text-amber-500" />
              {product.rating.toFixed(1)} rating
            </span>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                stockInfo.tone === "healthy"
                  ? "bg-emerald-50 text-emerald-700"
                  : stockInfo.tone === "low"
                    ? "bg-amber-50 text-amber-700"
                    : "bg-rose-50 text-rose-700"
              }`}
            >
              {stockInfo.label} ({product.stock} units)
            </span>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {product.title}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Brand:{" "}
              <strong className="font-semibold text-slate-800">
                {product.brand || "Generic"}
              </strong>
              {product.sku && (
                <>
                  {" "}
                  &middot; SKU:{" "}
                  <span className="font-mono text-slate-700">{product.sku}</span>
                </>
              )}
            </p>
          </div>

          <p className="text-sm leading-relaxed text-slate-600">
            {product.description}
          </p>

          {/* Price Card */}
          <div className="flex flex-wrap items-baseline gap-3 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4">
            <span className="text-3xl font-bold text-slate-900">
              {formatCurrency(product.price)}
            </span>
            {product.discountPercentage > 0 && (
              <>
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                  -{Math.round(product.discountPercentage)}% OFF
                </span>
                <span className="text-sm font-semibold text-emerald-700">
                  Net: {formatCurrency(netPrice)}
                </span>
              </>
            )}
          </div>

          {/* Logistics Specs */}
          {(product.weight !== undefined || product.dimensions) && (
            <dl className="grid grid-cols-2 gap-4 rounded-xl border border-slate-200 p-4 text-sm sm:grid-cols-4">
              {product.weight !== undefined && (
                <div>
                  <dt className="text-xs text-slate-500">Weight</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {product.weight} kg
                  </dd>
                </div>
              )}
              {product.dimensions && (
                <>
                  <div>
                    <dt className="text-xs text-slate-500">Width</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">
                      {product.dimensions.width} cm
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Height</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">
                      {product.dimensions.height} cm
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Depth</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">
                      {product.dimensions.depth} cm
                    </dd>
                  </div>
                </>
              )}
            </dl>
          )}
        </div>
      </article>

      <QuickEditModal
        product={isEditOpen ? product : null}
        onClose={() => setIsEditOpen(false)}
        onSave={(payload) => void handleOptimisticUpdate(payload)}
      />
    </div>
  );
}
