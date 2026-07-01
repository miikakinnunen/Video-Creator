/**
 * Browser entry point for the Vite local operator shell.
 * It owns DOM mounting and production API-client wiring, but it does not define
 * backend route behavior or project persistence.
 */
import { createRoot } from "react-dom/client";

import { App } from "./App.js";
import { createShellApiClient } from "./api-client.js";
import "./styles.css";

/** DOM id expected by the Vite HTML shell. */
const rootElementId = "root";

const rootElement = document.getElementById(rootElementId);
if (rootElement === null) {
  throw new Error(`Missing #${rootElementId} element for local shell app.`);
}

createRoot(rootElement).render(<App apiClient={createShellApiClient()} />);
