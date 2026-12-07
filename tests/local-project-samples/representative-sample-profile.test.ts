import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { validateProjectManifest, validateRepresentativeSampleInputs } from "../../src/index.js";
import { createRepresentativeSampleInputs, reviewPoint, type MutableRecord } from "../18_surface-production-workflow-and-quality/fixtures/representative-sample-fixtures.js";

describe("pinned representative sample profile", () => {
  it("pins a dedicated project and exact approved frozen-media bytes without replacing the full project", async () => {
    const sampleRoot = join(process.cwd(), "Projects/path-of-exile-2-representative-sample");
    const [profile, assetRegistry, project, frozenBytes] = await Promise.all([
      readJson(join(sampleRoot, "artifacts/representative-sample/profile.json")),
      readJson(join(sampleRoot, "assets/asset-registry.json")),
      readJson(join(sampleRoot, "project.json")),
      readFile(join(sampleRoot, "assets/representative-sample-map.svg"))
    ]);
    const inputs = createRepresentativeSampleInputs();
    inputs.profile = profile;
    inputs.assetRegistry = assetRegistry;
    inputs.manifest.projectId = profile.projectId;
    inputs.manifest.upstream = structuredClone(profile.expectedUpstream);
    inputs.manifest.renderSettings.durationMs = profile.durationMs;
    inputs.manifest.qualityReview.sceneRoles = profile.scenes.map((scene: MutableRecord) => ({
      sceneId: scene.sceneId,
      role: scene.role
    }));
    inputs.manifest.qualityReview.visualRequirementRoles = profile.scenes.map((scene: MutableRecord) => ({
      sceneId: scene.sceneId,
      visualRequirementId: scene.visualRequirementId,
      role: scene.role
    }));
    inputs.manifest.qualityReview.reviewPoints = profile.scenes.map((scene: MutableRecord) =>
      reviewPoint(scene.sceneId, scene.reviewTimestampMs, scene.sceneId, scene.visualRequirementId)
    );
    const member = inputs.manifest.members.find((candidate: MutableRecord) => candidate.role === "frozen-media");
    member.contentHash = profile.frozenAssets[0].contentHash;
    member.byteSize = frozenBytes.byteLength;

    expect(validateProjectManifest(project)).toMatchObject({ valid: true });
    expect(`sha256:${createHash("sha256").update(frozenBytes).digest("hex")}`).toBe(profile.frozenAssets[0].contentHash);
    expect(validateRepresentativeSampleInputs(inputs)).toMatchObject({ status: "ready" });
    expect(project.projectId).not.toBe("6c366483-1251-446e-be40-80c7788c9978");
  });
});

async function readJson(path: string): Promise<MutableRecord> {
  return JSON.parse(await readFile(path, "utf8"));
}
