/**
 * Vite configuration for the local React operator shell.
 * It owns frontend build/dev wiring only and does not configure backend route
 * behavior, project persistence, or domain service dependencies.
 */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  root: "src/frontend",
  build: {
    outDir: "../../dist/frontend",
    emptyOutDir: true
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    proxy: {
      "^/api(?:/|$)": {
        target: "http://127.0.0.1:5174",
        changeOrigin: true
      }
    }
  }
});
