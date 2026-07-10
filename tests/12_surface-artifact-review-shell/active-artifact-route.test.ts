/**
 * Verifies the public active-artifact HTTP route returns the shell review
 * contract. It does not test artifact persistence or frontend rendering.
 */
import { describe, expect, it } from "vitest";

import { createLocalShellServer, type LocalShellServerDependencies } from "../../src/backend/server.js";
import type { ArtifactReadinessResult } from "../../src/artifacts/index.js";
import { createArtifactSetFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";

/** Minimal injected services needed to exercise the active-artifact route. */
function createDependencies(
  artifactReadiness: ArtifactReadinessResult = { status: "ready", issues: [], unresolvedBlockingFlags: [] }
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
    artifacts: {
      async loadActiveArtifactSet() {
        return { status: "loaded", artifactSet: createArtifactSetFixture({ projectId: "project-1" }) };
      },
      async readReadiness() {
        return artifactReadiness;
      },
      async readApprovalMetadata(input) {
        return {
          status: "available",
          metadata: {
            stage: input.stage,
            artifactId: input.stage === "research_brief" ? "research-brief" : input.stage,
            artifactVersion: 1,
            artifactHash: `sha256:${input.stage}`
          }
        };
      }
    },
    approvals: {
      async readApproval(input) {
        return { status: "missing", stage: input.stage as "research_brief" | "script" | "storyboard" };
      }
    }
  };
}

describe("active artifact shell route", () => {
  it("returns artifact, approval, and handoff collections for a valid active artifact set", async () => {
    const server = createLocalShellServer(createDependencies());

    const response = await server.inject({ method: "GET", url: "/api/projects/project-1/artifacts/active" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(
      expect.objectContaining({
        artifacts: expect.any(Array),
        approvals: expect.any(Array),
        handoffs: []
      })
    );
  });

  it("adapts the active set into one summary for each reviewable artifact stage", async () => {
    const server = createLocalShellServer(createDependencies());

    const response = await server.inject({ method: "GET", url: "/api/projects/project-1/artifacts/active" });

    expect(response.json().artifacts).toEqual([
      expect.objectContaining({ stageId: "research_brief", artifactKind: "research_brief", artifactId: "research-brief" }),
      expect.objectContaining({ stageId: "script", artifactKind: "script", artifactId: "script" }),
      expect.objectContaining({ stageId: "storyboard", artifactKind: "storyboard", artifactId: "storyboard" })
    ]);
  });

  it("maps research summaries to stable editable fields accepted by the artifact service", async () => {
    const server = createLocalShellServer(createDependencies());

    const response = await server.inject({ method: "GET", url: "/api/projects/project-1/artifacts/active" });
    const researchBrief = response.json().artifacts.find(
      (artifact: { stageId: string }) => artifact.stageId === "research_brief"
    );

    expect(researchBrief.editableFields).toEqual([
      {
        path: "summary-1",
        kind: "research_summary",
        value: "The council approved a transit budget that increases bus frequency on core routes.",
        label: "Research summary 1"
      }
    ]);
  });

  it("maps every required script section to an editable artifact-service field", async () => {
    const server = createLocalShellServer(createDependencies());

    const response = await server.inject({ method: "GET", url: "/api/projects/project-1/artifacts/active" });
    const script = response.json().artifacts.find((artifact: { stageId: string }) => artifact.stageId === "script");

    expect(script.editableFields.map((field: { path: string; kind: string }) => ({ path: field.path, kind: field.kind }))).toEqual([
      { path: "hook", kind: "script_section_text" },
      { path: "context", kind: "script_section_text" },
      { path: "timeline", kind: "script_section_text" },
      { path: "why_it_matters", kind: "script_section_text" },
      { path: "competing_interpretations", kind: "script_section_text" },
      { path: "grounded_conclusion", kind: "script_section_text" }
    ]);
  });

  it("maps supported storyboard scene text fields to artifact-service edit paths", async () => {
    const server = createLocalShellServer(createDependencies());

    const response = await server.inject({ method: "GET", url: "/api/projects/project-1/artifacts/active" });
    const storyboard = response.json().artifacts.find((artifact: { stageId: string }) => artifact.stageId === "storyboard");

    expect(storyboard.editableFields.map((field: { path: string; kind: string }) => ({ path: field.path, kind: field.kind }))).toEqual([
      { path: "scene-1.visualDescription", kind: "storyboard_scene_field" },
      { path: "scene-1.narration", kind: "storyboard_scene_field" },
      { path: "scene-1.onScreenText", kind: "storyboard_scene_field" },
      { path: "scene-1.notes", kind: "storyboard_scene_field" }
    ]);
  });

  it("includes approval metadata and only stage-relevant review issues in each summary", async () => {
    const server = createLocalShellServer(
      createDependencies({
        status: "blocked",
        version: createArtifactSetFixture().version,
        issues: [
          {
            code: "invalid-review-flag",
            artifactKind: "script",
            field: "sections.hook.text",
            message: "The hook needs source support."
          }
        ],
        unresolvedBlockingFlags: []
      })
    );

    const response = await server.inject({ method: "GET", url: "/api/projects/project-1/artifacts/active" });
    const researchBrief = response.json().artifacts.find(
      (artifact: { stageId: string }) => artifact.stageId === "research_brief"
    );
    const script = response.json().artifacts.find((artifact: { stageId: string }) => artifact.stageId === "script");

    expect(researchBrief).toEqual(
      expect.objectContaining({ artifactVersion: 1, artifactHash: "sha256:research_brief", readiness: "ready", validationIssues: [] })
    );
    expect(script).toEqual(
      expect.objectContaining({
        artifactVersion: 1,
        artifactHash: "sha256:script",
        readiness: "blocked",
        validationIssues: [
          { code: "invalid-review-flag", field: "sections.hook.text", message: "The hook needs source support." }
        ]
      })
    );
  });

  it("enables approval summaries for every ready imported review artifact", async () => {
    const server = createLocalShellServer(createDependencies());

    const response = await server.inject({ method: "GET", url: "/api/projects/project-1/artifacts/active" });

    expect(response.json().approvals).toEqual([
      expect.objectContaining({ stage: "research_brief", status: "missing", canApprove: true }),
      expect.objectContaining({ stage: "script", status: "missing", canApprove: true }),
      expect.objectContaining({ stage: "storyboard", status: "missing", canApprove: true })
    ]);
  });
});
