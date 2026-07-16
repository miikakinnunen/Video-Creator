/**
 * Public aggregate render-stage route specifications. The route must preserve
 * independently readable renderer state when one sibling read is unavailable.
 */
import { describe, expect, it } from "vitest";

import { createLocalShellServer, type LocalShellServerDependencies } from "../../src/backend/server.js";
import type { StoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import type { ShellRenderStageDataDto } from "../../src/shared/index.js";

function createDependencies(renderer?: Partial<StoryboardRendererService>): LocalShellServerDependencies {
  return {
    workspace: {
      capability: "project-workspace-manifest",
      async discoverProjects() {
        return { projects: [], invalidProjects: [] };
      }
    },
    providerConfiguration: {
      async loadSelections() {
        return {} as never;
      },
      async selectProvider() {
        return {} as never;
      },
      async validateConfiguration() {
        return {} as never;
      }
    },
    renderer
  };
}

describe("aggregate render-stage route", () => {
  it("represents blocked and empty renderer resources independently", async () => {
    const renderer: Partial<StoryboardRendererService> = {
      async readPreflight() {
        return {
          status: "blocked",
          requiredAssetIds: [],
          subtitleArtifactRefs: [],
          blockingIssues: [{ code: "tool-unavailable", severity: "blocking", message: "Install HyperFrames." }],
          warnings: [],
          tools: []
        };
      },
      async readStatus() {
        return { status: "none", blockingIssues: [], warnings: [], outputs: [] };
      },
      async readLogs() {
        return { status: "no-render-attempt", entries: [] };
      },
      async discoverOutputs() {
        return { status: "no-outputs-yet", outputs: [] };
      }
    };
    const server = createLocalShellServer(createDependencies(renderer));

    const response = await server.inject({ method: "GET", url: "/api/projects/project-1/render" });
    const body = response.json() as ShellRenderStageDataDto;

    expect(response.statusCode).toBe(200);
    expect(body.preflight.state).toBe("blocked");
    expect(body.attempt.state).toBe("empty");
    expect(body.logs.state).toBe("empty");
    expect(body.outputs.state).toBe("empty");
  });

  it("preserves available siblings when one renderer subread fails", async () => {
    const renderer: Partial<StoryboardRendererService> = {
      async readPreflight() {
        throw new Error("private preflight failure");
      },
      async readStatus() {
        return {
          status: "failed",
          attempt: {
            attemptId: "attempt-2",
            status: "failed",
            stage: "rendering",
            recovery: { action: "retry-exact-package", message: "Retry the exact approved package." }
          },
          blockingIssues: [],
          warnings: [],
          outputs: []
        };
      },
      async readLogs() {
        return {
          status: "available",
          attemptId: "attempt-2",
          entries: [{ timestamp: "2026-07-16T12:00:00.000Z", stage: "rendering", level: "error", message: "Render failed." }]
        };
      },
      async discoverOutputs() {
        return {
          status: "available",
          outputs: [
            {
              artifactId: "render-video-current",
              artifactRef: "artifacts/render/outputs/attempt-1.mp4",
              renderedAt: "2026-07-16T11:00:00.000Z",
              sourceStoryboardVersion: 3,
              sourceStoryboardHash: "storyboard-hash-3",
              subtitleArtifactRefs: []
            }
          ]
        };
      }
    };
    const server = createLocalShellServer(createDependencies(renderer));

    const response = await server.inject({ method: "GET", url: "/api/projects/project-1/render" });
    const body = response.json() as ShellRenderStageDataDto;

    expect(response.statusCode).toBe(200);
    expect(body.preflight).toEqual({
      state: "unavailable",
      code: "render-subread-failed",
      message: "Render preflight is temporarily unavailable."
    });
    expect(body.attempt.state).toBe("available");
    expect(body.logs.state).toBe("available");
    expect(body.outputs.state).toBe("available");
    expect(JSON.stringify(body)).not.toContain("private preflight failure");
  });

  it("returns typed partial-state unavailability when renderer methods are absent", async () => {
    const server = createLocalShellServer(createDependencies(undefined));

    const response = await server.inject({ method: "GET", url: "/api/projects/project-1/render" });
    const body = response.json() as ShellRenderStageDataDto;

    expect(response.statusCode).toBe(200);
    expect([body.preflight.state, body.attempt.state, body.logs.state, body.outputs.state]).toEqual([
      "unavailable",
      "unavailable",
      "unavailable",
      "unavailable"
    ]);
  });
});
