# IFG Inventory Portal — Product & Inventory Management System

A high-performance, responsive **Product & Inventory Management Portal** built with **Next.js (App Router)**, **React 19**, **TypeScript (Strict Mode — zero `any`)**, **Redux Toolkit + RTK Query**, **React Hook Form + Yup**, and **100% Pure Tailwind CSS** (zero third-party UI component libraries).

> **Project Links**
> - **Live Production URL (Vercel):** [https://ifg-inventory-portal.vercel.app](https://ifg-inventory-portal.vercel.app)
> - **Public GitHub Repository:** [https://github.com/0xriyans/ifg-inventory-portal](https://github.com/0xriyans/ifg-inventory-portal)
> - **Technical Specification:** [docs/REQUIREMENTS.md](./docs/REQUIREMENTS.md)

---

## Key Features

### 1. Inventory Directory & 3-Way Real-Time Sync (`/products`)
- **3-Way State Synchronization (`URL ↔ Redux Toolkit ↔ RTK Query`):** `search`, `category`, `sort`, and `page` stay synchronized across Next.js query parameters (`/products?search=phone&category=smartphones&sort=price_desc&page=2`), `filtersSlice`, and RTK Query cache keys. Refreshing the page, sharing a link, or pressing browser Back/Forward restores the exact view state.
- **300ms Debounced Search & Dynamic Category Filtering:** Debounces search input before calling `GET https://dummyjson.com/products/search?q=...` and populates categories dynamically from `GET https://dummyjson.com/products/categories`. Automatically bridges DummyJSON's limitation when both `category` and `search` filters are combined.
- **Optimistic Mutations & 20% Failure Rollback Recovery:** Quick Edit (`PUT /products/{id}`) and Delete (`DELETE /products/{id}`) update the UI immediately before network completion. A configurable **20% simulated failure rate** (`src/features/inventory/api/failureSimulator.ts`) triggers automatic rollback to the previous snapshot and displays an accessible toast notification with a **Retry Action** button.
- **100% Pure Tailwind UI:** Custom Data Table and Card Grid layout toggle, shimmer skeleton loaders matching both views (preventing CLS), empty & API error states, accessible pagination, and a mobile slide-out filter drawer with Escape-key dismissal and focus/scroll locking.

### 2. Multi-Step Product Onboarding Wizard (`/products/new`)
- **Step 1 — Basic Product Information:** Title (`3–100` chars), Brand, dynamic API Category select, and Description (`min 20` chars) with an isolated `useWatch` live character counter.
- **Step 2 — Pricing, Stock & Dynamic SKU Variations (`useFieldArray`):** Base Price (`> 0`), integer Stock (`>= 0`), optional Discount (`0–99%`) with live net-price preview, and memoized dynamic SKU variations enforcing `^SKU-[A-Z]{3}-[0-9]{4}$` plus custom Yup duplicate SKU detection across rows.
- **Step 3 — Shipping & Conditional Fragile Logic (`yup.when`):** Weight (kg) and Width/Height/Depth (cm) (`> 0`). Checking **Requires Special Fragile Handling** dynamically reveals and strictly requires **Hazardous Material Disclaimer** (checked) and **Special Shipping Notes** (`min 10` chars).
- **Step 4 — Interactive Review & Draft Persistence:** Full review summary with per-section **Edit** buttons returning to Steps 1–3 without data loss. Automatically auto-saves form state to Redux + `localStorage` and prompts **`"Resume saved product draft?"`** on page refresh or return. Submits via `POST https://dummyjson.com/products/add`.

### 3. Product Detail View (`/products/[id]`)
- Fetches single product details (`GET /products/{id}`) or resolves newly created session items seamlessly, with an interactive image thumbnail switcher and optimistic Quick Edit/Delete controls.

---

## Architecture Overview

![IFG Inventory Portal Architecture Overview](./docs/architecture-overview.png)

---

## Technology Stack Compliance

| Layer | Implementation | Verification |
| :--- | :--- | :--- |
| **Framework** | Next.js `15.5` (App Router) + React `19` | Server/Client boundaries, `<Suspense>`, `next/image`, `next/font`, `generateMetadata` |
| **Type System** | TypeScript `5.8` (`strict: true`, `noImplicitAny: true`, `noUncheckedIndexedAccess: true`) | `0` explicit `any` types (`@typescript-eslint/no-explicit-any: "error"`) |
| **Global State** | Redux Toolkit (`createSlice`) | Strict separation of client UI state vs. RTK Query server cache |
| **API Layer** | RTK Query (`createApi` + `fetchBaseQuery`) | Caching, optimistic `onQueryStarted` updates, automatic rollback |
| **Forms & Validation** | React Hook Form + Yup (`@hookform/resolvers/yup`) | `useFieldArray`, custom duplicate SKU `.test()`, conditional `yup.when()` |
| **Styling** | 100% Pure Tailwind CSS + Inline SVG Icons | Zero UI libraries (no shadcn/ui, MUI, Chakra, Ant Design, Radix, Headless UI) |
| **Testing** | Vitest + React Testing Library + MSW v2 (`msw/node`) | 47/47 tests passing · **97.91%** statement coverage · **90.28%** branch coverage · **100%** function coverage |

---

## Preview & Screenshots

### Inventory Directory — Table View & 3-Way URL Sync
![Inventory Table with Active Filters](./docs/screenshots/inventory-table.png)

### Inventory Directory — Card Grid View
![Inventory Card Grid](./docs/screenshots/inventory-cards.png)

### Optimistic Rollback & Retry Action Toast (20% Failure Recovery)
![Optimistic Rollback Toast](./docs/screenshots/optimistic-rollback-toast.png)

### Multi-Step Product Wizard — Step 2 Dynamic SKU Variations (`useFieldArray`)
![Product Wizard Step 2 SKUs](./docs/screenshots/product-wizard-step2.png)

### Multi-Step Product Wizard — Step 3 Conditional Fragile Handling (`yup.when`)
![Product Wizard Step 3 Fragile Handling](./docs/screenshots/product-wizard-step3.png)

### Mobile Slide-Out Filter Drawer (Pure Tailwind CSS)
<img src="./docs/screenshots/mobile-filter-drawer.png" alt="Mobile Filter Drawer" width="320" />

---

## Local Setup & Commands

**Prerequisites:** Node.js `v20+` or `v22 LTS` and `npm v10+`.

```bash
# 1. Install dependencies
npm install

# 2. Run local development server (http://localhost:3000)
npm run dev

# 3. Run unit & MSW integration tests
npm run test

# 4. Run tests with V8 coverage report
npm run test:coverage

# 5. Run strict TypeScript check & ESLint
npm run typecheck
npm run lint

# 6. Build production bundle
npm run build
```

### Verified Test Coverage (`npm run test:coverage`)

**7/7 test suites · 47/47 tests passing** (`97.91%` Statements · `90.28%` Branches · `100%` Functions · `97.91%` Lines):

![Vitest V8 Code Coverage Report](./docs/screenshots/test-coverage-report.png)

| File | Statements | Branches | Functions | Lines |
| :--- | :---: | :---: | :---: | :---: |
| **All files** | **97.91%** | **90.28%** | **100%** | **97.91%** |
| `filtersSlice.ts` | 100% | 90.90% | 100% | 100% |
| `localMutationsSlice.ts` | 100% | 100% | 100% | 100% |
| `retryRegistry.ts` | 100% | 100% | 100% | 100% |
| `toastSlice.ts` | 100% | 100% | 100% | 100% |
| `productHelpers.ts` | 98.61% | 95.08% | 100% | 98.61% |
| `productWizardSchema.ts` | 98.60% | 80.00% | 100% | 98.60% |
| `wizardDraftSlice.ts` | 93.75% | 84.09% | 100% | 93.75% |

**Passing Test Suites (`7/7` files · `47/47` tests):**
- `tests/unit/productWizardSchema.test.ts` (13 tests)
- `tests/unit/reduxSlices.test.ts` (9 tests)
- `tests/unit/productHelpers.test.ts` (7 tests)
- `tests/integration/inventoryApi.integration.test.ts` (6 tests)
- `tests/integration/FilterBar.integration.test.tsx` (4 tests)
- `tests/integration/InventoryDirectory.integration.test.tsx` (4 tests)
- `tests/integration/ProductWizard.integration.test.tsx` (4 tests)

---

## Technical Rationale & Architecture Answers

### 1. Race Condition Handling
**Question:** *How did you handle potential race conditions when a user types rapidly into the search input while asynchronous API requests are in flight?*

Two coordinated layers eliminate both excessive API traffic and stale-response overwrites:
1. **300ms Input Debouncing (`FilterBar.tsx` + `useDebounce.ts`):** Typing updates local controlled input state (`searchInput`) immediately for zero-lag UX, while `useDebounce(searchInput, 300)` only dispatches `setSearch(normalized)` into Redux once typing pauses for 300ms. Intermediate keystrokes never hit the URL router or the network.
2. **RTK Query Deterministic Cache-Key Subscription (`inventoryApi.ts`):** Every unique `(search, category, sort, page)` tuple produces a distinct serialized cache key in `useGetProductsQuery(args)`. Even if Request A (`q=ph`) resolves **after** Request B (`q=phone`) due to network jitter, `useGetProductsQuery` is strictly subscribed to the latest active cache key (`q=phone`), so Request A's late response writes only to its own cache entry and can never overwrite the rendered UI for `q=phone`. Additionally, `useInventoryUrlSync` guards URL ↔ Redux sync via a `lastHandledUrlQueryRef` watermark so deep-link reloads hydrate directly from `parsedUrlFilters` on first render without firing a redundant unfiltered request.

### 2. State Distribution Boundaries
**Question:** *What was your architectural reasoning for separating state between Redux Toolkit, API Cache, and React Hook Form?*

Each state layer owns a single responsibility based on **lifespan, mutability, and sharing scope**:
- **URL Search Parameters (`useSearchParams`):** Source of truth for shareable, bookmarkable navigation coordinates (`search`, `category`, `sort`, `page`).
- **RTK Query (`inventoryApi`):** Owns **remote server state**—fetching, request deduplication, cache lifetime (`keepUnusedDataFor`), and loading/error flags for DummyJSON endpoints.
- **Redux Toolkit Slices (`filtersSlice`, `localMutationsSlice`, `wizardDraftSlice`, `toastSlice`):** Own **cross-component client state**—view mode (`table`/`card`), mobile drawer visibility, session-level optimistic overlays/created products (bridging DummyJSON's non-persistent mock mutations), persisted wizard draft metadata, and global toast queues.
- **React Hook Form (`useForm` + `yupResolver`):** Owns **high-frequency ephemeral form state** via uncontrolled DOM refs (`register`) and step-scoped Yup validation (`trigger(WIZARD_STEP_FIELDS[step])`). When snapshotting drafts to Redux, `cloneWizardDraft()` performs an explicit deep clone so Redux Toolkit's Immer deep-freeze never freezes React Hook Form's live mutable `variations` array.
- **External `retryRegistry` Map (`src/shared/store/retryRegistry.ts`):** Stores non-serializable `() => void` Retry callbacks outside Redux state, keeping RTK serializability checks 100% clean while toasts store only a serializable `retryId: string`.

### 3. Re-render Optimization
**Question:** *What specific techniques or React patterns did you apply to prevent unnecessary re-renders in the dynamic SKU variations field array (`useFieldArray`)?*

1. **Uncontrolled Inputs (`register`) instead of Controlled `useState`:** Typing inside Color, Size, SKU Code, or Extra Price mutates DOM inputs directly without triggering parent component re-renders on every keystroke.
2. **Memoized Row Isolation (`React.memo(SkuVariationRowBase)`):** Each row in `Step2PricingVariations.tsx` is wrapped in `React.memo` and receives **only its own error slice** (`errors.variations?.[index]`) rather than the entire `formState.errors` object, preventing sibling rows from re-rendering when one row enters an error state.
3. **Stable Identity Keys (`key={field.id}`):** Rows use `useFieldArray`'s auto-generated stable `field.id` (never array index), preserving DOM focus and preventing full sibling unmount/remount cycles on add/remove.
4. **Stable Callbacks (`useCallback`):** `handleRemoveVariation` and `handleAddVariation` are memoized so `React.memo` shallow prop comparisons stay true across renders.
5. **Leaf-Scoped `useWatch` & Callback `watch` Subscriptions:** Reactive UI previews (`<LiveNetPricePreview />` in Step 2 and `<DescriptionCharCounter />` in Step 1) isolate `useWatch` inside tiny leaf components so changing Base Price never re-renders the SKU list. Likewise, draft auto-save uses `methods.watch(() => ...)` callback subscription (debounced 350ms), which listens to changes without triggering any React re-render on `ProductWizard`.

### 4. Resilience Strategy
**Question:** *How did you implement state rollback for optimistic updates when API calls fail?*

Optimistic mutations follow a deterministic **Snapshot → Optimistic Patch → Network Call + 20% Failure Check → Confirm or Atomic Rollback + Retry** lifecycle inside `inventoryApi.ts` (`onQueryStarted`) and `useOptimisticProductMutations.ts`:
1. **Capture Pre-Mutation Snapshot:** Before mutating state, `onQueryStarted` reads any existing patch for `payload.id` from `localMutations.updatedById[id]` and stores an immutable clone (`previousPatch`).
2. **Apply Optimistic UI Immediately:** Dispatches `applyOptimisticUpdate` / `applyOptimisticDelete` to `localMutationsSlice` (updating table/card views instantaneously) and patches the single-product cache via `inventoryApi.util.updateQueryData("getProductById", id, ...)`, capturing its `detailPatch` undo handle.
3. **Execute API Call & 20% Failure Simulator:** `queryFn` performs the real `PUT`/`DELETE` request to DummyJSON, then checks `shouldSimulateFailure()` (`DEFAULT_FAILURE_RATE = 0.2`, overridable to `0` or `1` in Vitest).
4. **Atomic Rollback & Retry Recovery:** If the network fails or the 20% check triggers, `await queryFulfilled` rejects: `detailPatch.undo()` reverts the RTK Query cache and `rollbackOptimisticUpdate` / `rollbackOptimisticDelete` restores the exact prior state. The caller registers a replay closure in `retryRegistry` and dispatches an error toast with a **Retry Action** button so the user can re-attempt the exact payload in one click.

---

## Project Structure

```text
src/
├── app/
│   ├── layout.tsx                 # Root layout (Inter font, ReduxProvider, Navbar, ToastContainer)
│   ├── page.tsx                   # Redirects cleanly to /products
│   ├── error.tsx / not-found.tsx  # App Router resilience boundaries
│   └── products/
│       ├── page.tsx               # /products (Server Component + Suspense boundary)
│       ├── new/page.tsx           # /products/new (Multi-Step Product Wizard)
│       └── [id]/page.tsx          # /products/[id] (Product Detail Page)
├── features/
│   ├── inventory/
│   │   ├── api/                   # RTK Query inventoryApi + 20% failureSimulator
│   │   ├── components/            # FilterBar, MobileFilterDrawer, Table, CardGrid, Skeleton, Pagination, QuickEditModal, DetailView
│   │   ├── hooks/                 # useInventoryUrlSync (3-way sync), useOptimisticProductMutations
│   │   ├── store/                 # filtersSlice, localMutationsSlice
│   │   ├── types/                 # Strict TypeScript domain contracts (0 any)
│   │   └── utils/                 # Pure formatting, URL parsing, and mutation merge helpers
│   └── product-wizard/
│       ├── components/            # ProductWizard, Step1, Step2, memoized SkuVariationRow, Step3, Step4
│       ├── schemas/               # Yup schemas (SKU regex, duplicate SKU test, yup.when fragile logic)
│       └── store/                 # wizardDraftSlice + localStorage persistence & cloneWizardDraft
└── shared/
    ├── components/                # Navbar, ReduxProvider, ToastContainer, Inline SVG Icons
    ├── hooks/                     # Generic useDebounce hook
    └── store/                     # configureStore, typed hooks, toastSlice, retryRegistry
tests/
├── setup.ts                       # Vitest + jest-dom + MSW server lifecycle
├── mocks/                         # MSW v2 handlers & server for DummyJSON endpoints
├── unit/                          # Yup schemas, helpers, Redux slices & failureSimulator tests
└── integration/                   # End-to-end RTL + MSW wizard, draft restore & rollback tests
```
