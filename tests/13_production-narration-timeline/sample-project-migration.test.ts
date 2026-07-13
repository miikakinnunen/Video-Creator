import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { validateArtifactSet } from "../../src/artifacts/artifact-set.js";

const sampleRoot = join(process.cwd(), "Projects/path-of-exile-2-return-of-the-ancients-content");

describe("Path of Exile sample editorial migration", () => {
  it("has schema-2 structured storyboard links and a fresh storyboard approval", async () => {
    const artifactSet = JSON.parse(await readFile(join(sampleRoot, "artifacts/research-script-storyboard/active.json"), "utf8"));
    const approvalState = JSON.parse(await readFile(join(sampleRoot, "approvals/approval-workflow/state.json"), "utf8"));
    const validation = validateArtifactSet(artifactSet);

    expect(validation).toEqual(expect.objectContaining({ valid: true, issues: [] }));
    expect(artifactSet.schemaVersion).toBe(2);
    expect(artifactSet.storyboard.scenes.every((scene: { scriptSectionIds?: unknown }) => Array.isArray(scene.scriptSectionIds))).toBe(true);
    expect(approvalState.activeApprovals.storyboard).toEqual(expect.objectContaining({
      stage: "storyboard",
      artifactVersion: artifactSet.version.version,
      approver: "production-narration-timeline-migration"
    }));
    expect(Date.parse(approvalState.activeApprovals.storyboard.approvedAt)).toBeGreaterThanOrEqual(Date.parse(artifactSet.version.updatedAt));
  });
});
