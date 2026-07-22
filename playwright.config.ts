import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/20_improve-render-outputs-workflow",
  testMatch: "**/*.playwright.ts",
  fullyParallel: false,
  workers: 1,
  reporter: "line",
  outputDir: "/tmp/video-creator-playwright-results",
  use: {
    baseURL: "http://127.0.0.1:4173",
    channel: "chrome",
    headless: true
  },
  webServer: {
    command: "npm run dev:frontend -- --port 4173 --strictPort",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: false,
    timeout: 30_000
  }
});
