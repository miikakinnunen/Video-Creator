/**
 * Public frontend module boundary for the local operator shell.
 * It will own browser application composition and API client wiring, but it
 * does not mutate project files or reimplement backend workflow decisions.
 */
export * from "./api-client.js";
export * from "./app-state.js";
export * from "./scene-image-state.js";
export * from "./App.js";
export * from "./workflow-presentation.js";
export * from "./presentation-components.js";
