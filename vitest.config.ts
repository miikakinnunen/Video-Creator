/**
 * Vitest project configuration for Node service tests and local shell tests.
 * It assigns browser-facing shell workflow tests to jsdom while leaving the
 * existing service test suite in Node; it does not define application routes.
 */
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "node",
          environment: "node",
          include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
          exclude: ["tests/08_local-frontend-backend-shell/**/*.frontend.test.{ts,tsx}"],
          globals: true,
          restoreMocks: true
        }
      },
      {
        test: {
          name: "frontend",
          environment: "jsdom",
          include: ["tests/08_local-frontend-backend-shell/**/*.frontend.test.{ts,tsx}"],
          globals: true,
          restoreMocks: true
        }
      }
    ]
  }
});
