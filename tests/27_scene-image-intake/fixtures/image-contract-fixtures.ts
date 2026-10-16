import { fileURLToPath } from "node:url";
import type { VisualMaterializationFile } from "../../../src/visual-materialization/index.js";

export const imageFixturePath = (name: string) => fileURLToPath(new URL(name, import.meta.url));
export const imageFixtureNow = "2026-10-16T10:00:00.000Z";
export const imageAssetHash = `sha256:${"a".repeat(64)}`;

/** A legacy ledger without presentation, pinned before extending image contracts. */
export function createImageLedgerFixture(): VisualMaterializationFile {
  return {
    schemaVersion: 1,
    projectId: "image-project",
    generator: { service: "visual-materialization", version: "1" },
    storyboard: {
      artifactId: "storyboard",
      artifactVersion: 1,
      artifactHash: `sha256:${"b".repeat(64)}`,
      approvalId: "storyboard-approval-1",
      approvedAt: imageFixtureNow
    },
    entries: [{
      sceneId: "scene-1",
      requirementId: "visual-scene-1",
      status: "fulfilled",
      fulfillment: { kind: "registered-asset", assetId: "image-1", contentHash: imageAssetHash }
    }],
    versionHistory: [],
    createdAt: imageFixtureNow,
    updatedAt: imageFixtureNow
  };
}
