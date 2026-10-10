/**
 * Public backend module boundary for the local operator shell.
 * It will export the Fastify server factory and backend workflow adapters,
 * but it does not own durable project persistence or domain service behavior.
 */
export * from "./workflow-summaries.js";
export * from "./workflow-projection.js";
export * from "./server.js";
