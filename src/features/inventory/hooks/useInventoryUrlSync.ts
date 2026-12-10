"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/shared/store/hooks";
import { syncFiltersFromUrl } from "../store/filtersSlice";
import {
  buildProductsQueryString,
  parseUrlFilters,
} from "../utils/productHelpers";

/**
 * Maintains deterministic 3-way synchronization between:
 *   Next.js URL Query Params  <-->  Redux filtersSlice  <-->  RTK Query cache key
 *
 * Uses a ref watermark (`lastHandledUrlQueryRef`) so external navigations
 * (page reload, shared URL, browser Back/Forward) hydrate Redux without
 * triggering redundant `router.replace` loops, while first render reads
 * parsed URL params immediately to avoid wasted initial API fetches.
 */
export function useInventoryUrlSync() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();

  const { search, category, sort, page } = useAppSelector(
    (state) => state.inventoryFilters
  );

  const rawUrlSearch = searchParams.toString();
  const parsedUrlFilters = useMemo(
    () => parseUrlFilters(searchParams),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rawUrlSearch]
  );
  const canonicalUrlQuery = useMemo(
    () => buildProductsQueryString(parsedUrlFilters),
    [parsedUrlFilters]
  );

  const reduxQuery = useMemo(
    () => buildProductsQueryString({ search, category, sort, page }),
    [search, category, sort, page]
  );

  const [isHydrated, setIsHydrated] = useState(false);
  const lastHandledUrlQueryRef = useRef<string | null>(null);

  // Direction A: URL -> Redux (initial mount, shared link, browser Back/Forward)
  useEffect(() => {
    if (lastHandledUrlQueryRef.current !== canonicalUrlQuery) {
      lastHandledUrlQueryRef.current = canonicalUrlQuery;
      dispatch(syncFiltersFromUrl(parsedUrlFilters));
      setIsHydrated(true);
    }
  }, [canonicalUrlQuery, dispatch, parsedUrlFilters]);

  // Direction B: Redux -> URL (user changes filter, sort, search, or pagination)
  useEffect(() => {
    if (!isHydrated) {
      return;
    }
    if (reduxQuery === lastHandledUrlQueryRef.current) {
      return;
    }

    lastHandledUrlQueryRef.current = reduxQuery;
    const nextUrl = reduxQuery ? `${pathname}?${reduxQuery}` : pathname;
    router.replace(nextUrl, { scroll: false });
  }, [isHydrated, pathname, reduxQuery, router]);

  const activeFilters = isHydrated
    ? { search, category, sort, page }
    : parsedUrlFilters;

  return {
    ...activeFilters,
    isHydrated,
  };
}
