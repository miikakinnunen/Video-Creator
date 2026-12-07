import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { validateArtifactSet } from "../../src/artifacts/artifact-set.js";
import { hashApprovalStageArtifact } from "../../src/artifacts/research-script-storyboard-artifact-service.js";

const sampleRoot = join(process.cwd(), "Projects/path-of-exile-2-return-of-the-ancients-content");

describe("Path of Exile sample editorial migration", () => {
  it("persists reviewed schema-3 visual requirements with current storyboard approval", async () => {
    const artifactSet = JSON.parse(await readFile(join(sampleRoot, "artifacts/research-script-storyboard/active.json"), "utf8"));
    const approvalState = JSON.parse(await readFile(join(sampleRoot, "approvals/approval-workflow/state.json"), "utf8"));
    const validation = validateArtifactSet(artifactSet);

    expect(validation).toEqual({ valid: true, artifactSet, issues: [] });
    expect(artifactSet.schemaVersion).toBe(3);
    expect(artifactSet.storyboard.scenes.every((scene: { scriptSectionIds?: unknown }) => Array.isArray(scene.scriptSectionIds))).toBe(true);
    expect(new Set(artifactSet.storyboard.scenes.map((scene: { visualRequirement: { requirementId: string } }) =>
      scene.visualRequirement.requirementId
    )).size).toBe(artifactSet.storyboard.scenes.length);
    expect(approvalState.activeApprovals.storyboard).toEqual(expect.objectContaining({
      stage: "storyboard",
      artifactVersion: artifactSet.version.version,
      artifactHash: hashApprovalStageArtifact(artifactSet, "storyboard"),
      approver: "structured-visual-asset-materialization"
    }));
    expect(Date.parse(approvalState.activeApprovals.storyboard.approvedAt)).toBeGreaterThanOrEqual(Date.parse(artifactSet.version.updatedAt));
  });
});
