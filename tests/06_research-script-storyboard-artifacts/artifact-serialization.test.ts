/**
 * Verifies deterministic serialization and meaningful content hashing for
 * artifact sets. These tests protect the project-local JSON contract without
 * owning filesystem persistence.
 */
import { describe, expect, it } from "vitest";

import { hashArtifactSet, serializeArtifactSet } from "../../src/artifacts/artifact-set.js";
import { createArtifactSetFixture } from "./fixtures/artifact-fixtures.js";

describe("artifact serialization", () => {
  it("hashes meaningful artifact content while ignoring transient timestamp churn", () => {
    const artifactSet = createArtifactSetFixture();
    const sameMeaningfulContent = createArtifactSetFixture({
      createdAt: "2026-06-30T10:00:00.000Z",
      updatedAt: "2026-06-30T10:05:00.000Z",
      researchBrief: {
        ...artifactSet.researchBrief,
        metadata: {
          ...artifactSet.researchBrief.metadata,
          updatedAt: "2026-06-30T10:05:00.000Z"
        }
      },
      version: {
        version: 1,
        hash: "sha256:different-persisted-hash",
        createdAt: "2026-06-30T10:00:00.000Z",
        updatedAt: "2026-06-30T10:05:00.000Z",
        artifactRef: "artifacts/research-script-storyboard/active.json",
        active: true
      },
      versionHistory: []
    });
    const changedMeaningfulContent = createArtifactSetFixture({
      researchBrief: {
        ...artifactSet.researchBrief,
        thesis: "A meaningfully different thesis."
      }
    });

    expect(serializeArtifactSet(artifactSet)).toContain('"researchBrief"');
    expect(hashArtifactSet(sameMeaningfulContent)).toBe(hashArtifactSet(artifactSet));
    expect(hashArtifactSet(changedMeaningfulContent)).not.toBe(hashArtifactSet(artifactSet));
  });
});
