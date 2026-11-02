import { asProjectDiscovery } from "../../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";
import type { ShellApiClient } from "../../../src/frontend/api-client.js";
export const projectId = "project-production-frontend";
export const preparedRequest = {
 taskKind: "render-package" as const, targetSkill: "codex" as const,
 expectedInputs: [{ inputId: "production-timeline", artifactId: "production-timeline", path: "artifacts/production-timeline/active.json", type: "production-timeline" }],
 expectedOutputs: [{ outputId: "manifest", type: "structured-json" as const, path: "render-package/manifest.json", schemaId: "video-render-package.v1" }],
 projectArtifacts: ["production-timeline"]
};
export function client(overrides: Partial<ShellApiClient>): ShellApiClient {
  return {
    async discoverProjects() {
      return asProjectDiscovery({
        projects: [{
          projectId,
          folderName: "production-project",
          title: "Production Project",
          source: { kind: "topic", value: "Path of Exile" },
          updatedAt: "2026-07-18T08:00:00.000Z",
          lastValidStage: "render",
          stages: [{ stageId: "render", status: "ready" }, { stageId: "outputs", status: "ready" }]
        }],
        invalidProjects: []
      });
    },
    async openProject() {
      return {
        project: {
          projectId,
          folderName: "production-project",
          title: "Production Project",
          source: { kind: "topic", value: "Path of Exile" },
          updatedAt: "2026-07-18T08:00:00.000Z",
          lastValidStage: "render",
          stages: [{ stageId: "render", status: "ready" }, { stageId: "outputs", status: "ready" }]
        },
        selectedStage: "render" as const,
        providers: { selections: {}, providers: [] },
        readiness: []
      };
    },
    async readRenderStage() {
      return {
        preflight: { state: "available", data: { status: "ready", blockingIssues: [], warnings: [], tools: [] } },
        attempt: { state: "empty", data: { status: "none", blockingIssues: [], warnings: [], outputs: [] } },
        logs: { state: "empty", data: { status: "no-render-attempt", entries: [] } },
        outputs: { state: "empty", data: { status: "no-outputs-yet", outputs: [] } }
      };
    },
    ...overrides
  } as unknown as ShellApiClient;
}

export function workflow(overrides: Record<string, unknown> = {}) {
  return {
    projectId,
    packageRequest: { state: "available", value: preparedRequest },
    packageHandoff: { state: "empty", message: "No render-package handoff task has been selected." },
    packagePreview: { state: "empty", message: "No render package has been imported." },
    packageReadiness: { state: "blocked", issues: [{ code: "package-not-ready", message: "Import a render package." }] },
    packageApproval: { state: "empty", message: "The current render package is not approved." },
    technicalRender: { state: "empty", message: "No successful technical render exists." },
    qualityReport: { state: "empty", message: "No quality report exists." },
    frames: { state: "empty", message: "No representative frames exist." },
    review: { state: "empty", message: "No publish review exists." },
    ...overrides
  } as never;
}
