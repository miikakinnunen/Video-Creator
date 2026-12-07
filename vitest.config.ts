/**
 * Vitest project configuration for Node service tests and local shell tests.
 * It assigns browser-facing shell workflow tests to jsdom while leaving the
 * existing service test suite in Node; it does not define application routes.
 */
import { defineConfig } from "vitest/config";

const defaultTestTimeout = 30_000;

export default defineConfig({
  test: {
    testTimeout: defaultTestTimeout,
    projects: [
      {
        test: {
          name: "node",
          testTimeout: defaultTestTimeout,
          environment: "node",
          include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
          exclude: ["tests/08_local-frontend-backend-shell/**/*.frontend.test.{ts,tsx}", "tests/local-project-samples/**"],
          globals: true,
          restoreMocks: true
        }
      },
      {
        test: {
          name: "frontend",
          testTimeout: defaultTestTimeout,
          environment: "jsdom",
          include: ["tests/08_local-frontend-backend-shell/**/*.frontend.test.{ts,tsx}"],
          globals: true,
          restoreMocks: true
        }
      }
    ]
  }
});
