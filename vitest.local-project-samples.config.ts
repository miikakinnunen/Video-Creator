import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    name: "local-project-samples",
    environment: "node",
    include: ["tests/local-project-samples/**/*.test.ts"],
    testTimeout: 30_000,
    globals: true,
    restoreMocks: true,
  },
});
