# Technical Specification — Product & Inventory Management Portal

> For setup commands, visual previews, and answers to the **Technical Rationale & Architecture Questions**, see [README.md](../README.md).

---

## Test Overview

Build a high-performance, responsive **Product & Inventory Management Portal** using **Next.js (App Router)** and **React**. The application connects to a real public REST API (**DummyJSON API**) to fetch, filter, search, paginate, and update inventory items.

Implement a dynamic multi-step product creation wizard with complex **Yup** validation, **3-way state synchronization** (`URL search parameters ↔ Redux Toolkit state ↔ API cache`), optimistic UI updates with automatic failure recovery, and pure **Tailwind CSS** components.

---

## Required Technology Stack

| Layer | Technology | Specifications |
| :--- | :--- | :--- |
| **Framework** | React 18/19 + Next.js (App Router) | Use App Router layout structure, server/client component boundaries, and Next.js performance APIs. |
| **Type System** | TypeScript (Strict Mode) | `tsconfig.json` with `"strict": true`, `"noImplicitAny": true`. Zero `any` types allowed. |
| **Global State** | Redux Toolkit (RTK) | Separate client UI state from server data. RTK slices must use `createSlice` or `createAsyncThunk`. |
| **API Layer** | RTK Query OR Axios | Integrated with Redux Toolkit. Implement caching, optimistic updates with rollback, and error handling. |
| **Form Management** | React Hook Form + Yup | Must use `@hookform/resolvers/yup` with Yup validation schemas, including dynamic arrays and conditional validation. |
| **Styling** | Pure Tailwind CSS | No third-party UI component libraries permitted (e.g., shadcn/ui, MUI, Chakra, Ant Design are excluded). |
| **Testing** | Vitest / Jest + RTL + MSW | Unit tests for utility functions & Redux logic; integration tests using React Testing Library and MSW (Mock Service Worker). |
| **Deployment** | Vercel | Production deployment on Vercel with a live public URL and public GitHub repository link. |

---

## Public API Integration (DummyJSON)

| Action | HTTP Method | Public Endpoint URL |
| :--- | :---: | :--- |
| Fetch Products (Paginated) | `GET` | `https://dummyjson.com/products?limit=10&skip=0` |
| Search Products | `GET` | `https://dummyjson.com/products/search?q={query}` |
| Fetch Categories | `GET` | `https://dummyjson.com/products/categories` |
| Fetch Single Product | `GET` | `https://dummyjson.com/products/{id}` |
| Create Product (Mock) | `POST` | `https://dummyjson.com/products/add` |
| Update Product (Mock) | `PUT` | `https://dummyjson.com/products/{id}` |
| Delete Product (Mock) | `DELETE` | `https://dummyjson.com/products/{id}` |

---

## Detailed Requirements

### Feature 1: Inventory Directory & Real-Time Sync (`/products`)
- **API Integration:** Fetch product records using RTK Query or Axios from `https://dummyjson.com/products`.
- **3-Way State Synchronization:**
  - Search query, selected Category, Sort parameter, and Page number must sync seamlessly between Redux State, API Cache, and Next.js URL Query Parameters (e.g. `/products?search=phone&category=smartphones&sort=price_desc&page=2`).
  - Refreshing the browser or sharing the URL must restore the exact view state.
- **Debounced Search & Filters:**
  - Debounce search input by `300ms` before querying `https://dummyjson.com/products/search?q=...`.
  - Category filter dropdown populated dynamically from `https://dummyjson.com/products/categories`.
- **Optimistic Updates & Resilience:**
  - Deleting or updating a product updates the UI instantly before the API request completes.
  - **Simulated Failure Recovery (20% chance):** If the network request fails, automatically roll back the UI to the previous state and display an error toast notification with a Retry option.
- **Tailwind UI Polish:**
  - Custom data table and card layout view toggle.
  - Skeleton loading states while fetching data.
  - Empty state view when search returns no results.
  - Mobile-responsive slide-out filter drawer built with pure Tailwind CSS.

### Feature 2: Multi-Step Product Wizard (`/products/new`)
Implement a dynamic multi-step product onboarding wizard using **React Hook Form + Yup + Redux Toolkit**:

- **Step 1: Basic Product Information**
  - Product Title (Required, string, min 3, max 100 chars)
  - Brand (Required, string)
  - Category (Required, select dropdown from API)
  - Description (Required, textarea, min 20 chars)
- **Step 2: Pricing, Stock & Dynamic Product Variations (`useFieldArray`)**
  - Base Price (Required, number > 0)
  - Stock Quantity (Required, integer >= 0)
  - Discount Percentage (Optional, number between 0 and 99)
  - Dynamic Variations Array (`useFieldArray`):
    - Add / Remove SKU Variations (Color, Size, SKU Code, Extra Price).
    - **Yup Validation Rule:** SKU Code must follow format `SKU-[A-Z]{3}-[0-9]{4}` (e.g., `SKU-RED-1001`). Duplicate SKU Codes within the same form must be rejected via custom Yup test.
- **Step 3: Shipping & Supplier Details (Conditional Logic)**
  - Weight in kg (Required, number > 0)
  - Dimensions: Width, Height, Depth (Required, numbers > 0)
  - Requires Special Fragile Handling (Checkbox)
  - **Conditional Validation (`yup.when`):** If *"Requires Special Fragile Handling"* is checked, *"Hazardous Material Disclaimer"* (checkbox) and *"Special Shipping Notes"* (textarea, min 10 chars) become strictly mandatory.
- **Step 4: Review & Draft Persistence**
  - Interactive summary of all steps with *"Edit"* buttons to navigate back to previous steps without data loss.
  - **Draft Preservation:** If the user closes or refreshes the page mid-wizard, form state is automatically restored from RTK / LocalStorage with a prompt: *"Resume saved product draft?"*.

### Feature 3: Automated Unit & Integration Testing
- **Yup Schema Tests:** Test validation rules for SKU format, price bounds, and fragile handling conditional logic.
- **Redux Slice Tests:** Test reducers for draft saving, filter updates, and optimistic rollback states.
- **Integration Test with MSW:** Test the multi-step wizard submission flow using React Testing Library and Mock Service Worker to intercept `POST` requests to `https://dummyjson.com/products/add`.
- **Target Coverage:** `> 80%` coverage on validation schemas, helper functions, and Redux slices.

---

## Technical Rationale & Architecture Questions

Include answers to the following questions in `README.md`:
1. **Race Condition Handling:** How did you handle potential race conditions when a user types rapidly into the search input while asynchronous API requests are in flight?
2. **State Distribution Boundaries:** What was your architectural reasoning for separating state between Redux Toolkit, API Cache, and React Hook Form?
3. **Re-render Optimization:** What specific techniques or React patterns did you apply to prevent unnecessary re-renders in the dynamic SKU variations field array (`useFieldArray`)?
4. **Resilience Strategy:** How did you implement state rollback for optimistic updates when API calls fail?

---

## Required Submission & Deliverables
- **Public Vercel Production URL:** Live deployed application.
- **Public GitHub Repository Link:** Clean TypeScript source code with an incremental git commit history (minimum 8–10 logical commits).
- **Comprehensive `README.md`** containing:
  - Live Vercel Link & GitHub Repository Link
  - High-resolution Screenshots or a GIF preview demonstrating key features
  - Local setup & run instructions (`npm install`, `npm run dev`, `npm run test`, `npm run build`)
  - Answers to the Technical Rationale & Architecture Questions
