import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import type { ShellArtifactSummaryDto } from "../../src/shared/index.js";
import { defaultProject } from "../23_repair-render-package-input-preparation/helpers/default-project.js";
import { imageFixturePath } from "./fixtures/image-contract-fixtures.js";
it("retains exact superseded approval history through normal HTTP reapproval for reviewed carry-forward", async () => {
  const p = await defaultProject({
    visualRequirements: [
      {
        kind: "supplied-image",
        requirementId: "image-1",
        brief: "Existing image",
      },
    ],
  });
  try {
    const baseUrl = await p.server().listen({ host: "127.0.0.1", port: 0 });
    const client = createShellApiClient({ baseUrl });
    const scene = (await client.readSceneVisuals!(p.projectId)).scenes[0];
    await client.attachSceneImage!(
      p.projectId,
      {
        sceneId: scene.sceneId,
        requirementId: scene.requirementId,
        expected: scene.expected!,
        presentation: { fit: "contain" },
        asset: { type: "uploaded-asset" },
      },
      new Blob([
        new Uint8Array(await readFile(imageFixturePath("three-panels.png"))),
      ]),
    );
    const active = (await client.readActiveArtifacts(p.projectId)) as {
      artifactSetVersion: { version: number; hash: string };
    };
    expect(
      await client.editArtifact(p.projectId, {
        stageId: "storyboard",
        kind: "storyboard_scene_visual_requirement",
        path: "scene-2",
        expectedVersion: active.artifactSetVersion,
        value: {
          kind: "supplied-image",
          requirementId: "graphic-2",
          brief: "Second image",
        },
      }),
    ).toMatchObject({ status: "edited" });
    for (const stage of ["research_brief", "script", "storyboard"] as const) {
      const active = (await client.readActiveArtifacts(p.projectId)) as {
        artifacts: ShellArtifactSummaryDto[];
      };
      const metadata = active.artifacts.find((a) => a.stageId === stage)!;
      expect(
        await client.approveStage(p.projectId, {
          stage,
          artifactVersion: metadata.artifactVersion!,
          artifactHash: metadata.artifactHash!,
          approver: "operator",
        }),
      ).toMatchObject({ status: "approved" });
    }
    expect(await client.reviewSceneImages!(p.projectId)).toMatchObject({
      status: "review",
      historyAvailable: true,
      entries: expect.arrayContaining([
        {
          sceneId: "scene-1",
          requirementId: "image-1",
          canCarryForward: true,
          reason: "unchanged-verified",
          issues: [],
        },
        {
          sceneId: "scene-2",
          requirementId: "graphic-2",
          canCarryForward: false,
          reason: "requirement-changed",
          issues: [],
        },
      ]),
    });
  } finally {
    await p.cleanup();
  }
});
