import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      include: [
        "src/features/product-wizard/schemas/**/*.ts",
        "src/features/inventory/utils/**/*.ts",
        "src/features/inventory/store/**/*.ts",
        "src/features/product-wizard/store/**/*.ts",
        "src/shared/store/**/*.ts",
      ],
      exclude: ["**/*.d.ts", "**/store.ts", "**/hooks.ts"],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 75,
        statements: 80,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
