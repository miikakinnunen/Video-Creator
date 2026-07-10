/**
 * HTTP contract coverage for readable narration preview blocked states.
 * This suite owns route status/payload behavior and does not test narration
 * persistence, provider execution, or frontend rendering.
 */
import { describe, expect, it } from "vitest";

import { createLocalShellServer, type LocalShellServerDependencies } from "../../src/backend/server.js";

describe("narration preview shell route", () => {
  it("returns missing audio as a readable blocked preview payload", async () => {
    const server = createLocalShellServer(
      createDependencies({
        async readPreview() {
          return {
            status: "blocked",
            issues: [{ code: "missing-audio", message: "Narration has not been generated for this project." }]
          };
        }
      })
    );

    const response = await server.inject({ method: "GET", url: "/api/projects/project-1/narration/preview" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      status: "blocked",
      issues: [{ code: "missing-audio", message: "Narration has not been generated for this project." }]
    });
  });
});

function createDependencies(
  narration: LocalShellServerDependencies["narration"]
): LocalShellServerDependencies {
  return {
    workspace: {
      capability: "project-workspace-manifest",
      async discoverProjects() {
        return { projects: [], invalidProjects: [] };
      }
    },
    providerConfiguration: {
      async loadSelections() {
        return { discovery: "brave-search", tts: "local-tts" };
      },
      async selectProvider() {
        return { status: "selected", selections: { discovery: "brave-search", tts: "local-tts" } };
      },
      async validateConfiguration() {
        return { providers: [] };
      }
    },
    narration
  };
}
