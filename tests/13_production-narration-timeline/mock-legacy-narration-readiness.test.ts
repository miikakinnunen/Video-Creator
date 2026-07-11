/**
 * Verifies mock and legacy narration recovery through public narration APIs.
 * It does not exercise production synthesis or media inspection.
 */
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { createMockTtsProvider } from "../../src/index.js";
import { createNarrationSubtitleService, narrationActivePath } from "../../src/narration/narration-subtitle-service.js";
import { serializeNarrationState } from "../../src/narration/narration-state.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createScriptArtifactFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createActiveApprovalFixture } from "../07_approval-workflow/fixtures/approval-fixtures.js";
import {
  createNarrationSegmentFixture,
  createNarrationStateFixture,
  createSubtitleExportFixture,
  narrationFixtureNow
} from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";

describe("mock and legacy narration readiness", () => {
  it("generates deterministic development metadata under the explicit mock-tts identity", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-mock-tts-"));

    try {
      const result = await createMockTtsProvider().generateSegment({
        projectPath,
        segmentId: "script-hook",
        order: 1,
        text: "Measured audio must be verified independently."
      });

      expect(result).toMatchObject({
        status: "generated",
        providerId: "mock-tts",
        providerMetadata: { schemaVersion: 1, id: "mock-tts", version: "deterministic-v1" },
        audioArtifactRef: "artifacts/narration/audio/script-hook.mock-tts.json",
        timingQuality: "estimated",
        media: {
          kind: "mock-metadata",
          artifactRef: "artifacts/narration/audio/script-hook.mock-tts.json"
        }
      });
      await expect(readFile(join(projectPath, "artifacts/narration/audio/script-hook.mock-tts.json"), "utf8"))
        .resolves.toContain('"providerId": "mock-tts"');
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it.each([
    ["mock-tts", "artifacts/narration/audio/script-hook.mock-tts.json", "mock-audio-not-renderable"],
    ["local-tts", "artifacts/narration/audio/script-hook.local-tts.json", "legacy-metadata-audio"]
  ] as const)("keeps %s metadata inspectable but blocks production readiness", async (providerId, audioArtifactRef, issueCode) => {
    const workspaceRoot = await mkdtemp(join(tmpdir(), "video-creator-metadata-readiness-"));
    const workspace = createWorkspaceService({
      workspaceRoot,
      idGenerator: () => "project-metadata-readiness",
      now: () => narrationFixtureNow
    });
    const project = await workspace.createProject({ source: { kind: "topic", value: "Metadata readiness" } });
    const state = createNarrationStateFixture({
      projectId: project.projectId,
      segments: [createNarrationSegmentFixture({ providerId, audioArtifactRef })],
      exports: [
        createSubtitleExportFixture(),
        createSubtitleExportFixture({
          format: "vtt",
          artifactId: "narration-subtitles-vtt",
          artifactRef: "artifacts/narration/subtitles.vtt"
        })
      ]
    });
    await mkdir(join(project.projectPath, "artifacts/narration"), { recursive: true });
    await writeFile(join(project.projectPath, narrationActivePath), serializeNarrationState(state), "utf8");

    try {
      const service = createNarrationSubtitleService({
        createId: () => "unused",
        now: () => narrationFixtureNow,
        workspace,
        scriptReader: {
          readApprovedScript: async () => ({
            status: "read",
            script: createScriptArtifactFixture(),
            metadata: { stage: "script", artifactId: "script", artifactVersion: 1, artifactHash: "sha256:script-v1" }
          })
        },
        approvalReader: { readScriptApproval: async () => ({ status: "current", approval: createActiveApprovalFixture("script") }) },
        providerSelection: { loadTtsProviderId: async () => providerId },
        providerFactory: { create: async () => createMockTtsProvider() }
      });

      await expect(service.readReadiness({ projectId: project.projectId })).resolves.toMatchObject({
        status: "blocked",
        issues: [
          expect.objectContaining({
            code: issueCode,
            segmentIds: ["script-hook"],
            message: expect.stringContaining("production")
          })
        ],
        audioArtifactRefs: []
      });
    } finally {
      await rm(workspaceRoot, { recursive: true, force: true });
    }
  });
});
