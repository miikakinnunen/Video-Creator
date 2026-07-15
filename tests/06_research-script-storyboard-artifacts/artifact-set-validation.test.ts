/**
 * Verifies runtime validation for complete artifact sets. These tests protect
 * the public validator contract without owning persistence, edit handling, or
 * source collection loading.
 */
import { describe, expect, it } from "vitest";

import { validateArtifactSet } from "../../src/artifacts/artifact-set.js";
import { artifactFixtureVersion, createArtifactSetFixture } from "./fixtures/artifact-fixtures.js";

describe("artifact set validation", () => {
  it("accepts the application-owned schema-3 video-script bundle contract", () => {
    const artifactSet = createArtifactSetFixture({ version: undefined, versionHistory: [] });

    expect(artifactSet.schemaVersion).toBe(3);
    expect(artifactSet.storyboard.scenes[0].visualRequirement).toMatchObject({
      requirementId: "visual-scene-1",
      kind: "source-capture"
    });
    expect(validateArtifactSet(artifactSet)).toEqual({ valid: true, artifactSet, issues: [] });
  });

  it("accepts complete artifact sets and rejects missing, unsupported, or malformed bundle fields", () => {
    const artifactSet = createArtifactSetFixture();

    expect(validateArtifactSet(artifactSet)).toEqual({
      valid: true,
      artifactSet,
      issues: []
    });
    expect(
      validateArtifactSet(
        {
          ...artifactSet,
          sourceClaimsMap: undefined
        },
        { previousValidVersion: artifactFixtureVersion }
      )
    ).toEqual(
      expect.objectContaining({
        valid: false,
        previousValidVersion: artifactFixtureVersion,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "missing-artifact",
            artifactKind: "source_claims_map"
          })
        ])
      })
    );
    expect(
      validateArtifactSet({
        ...artifactSet,
        schemaVersion: 999
      })
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "unsupported-schema-version",
            field: "schemaVersion"
          })
        ])
      })
    );
    expect(
      validateArtifactSet({
        ...artifactSet,
        storyboard: {
          ...artifactSet.storyboard,
          metadata: {
            ...artifactSet.storyboard.metadata,
            kind: "unknown"
          }
        }
      })
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "unsupported-artifact-kind",
            field: "storyboard.metadata.kind"
          })
        ])
      })
    );
    expect(
      validateArtifactSet({
        ...artifactSet,
        projectId: "",
        createdAt: "not-a-date"
      })
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "malformed-field",
            field: "projectId"
          }),
          expect.objectContaining({
            code: "malformed-field",
            field: "createdAt"
          })
        ])
      })
    );
  });

  it("validates factual explainer script sections and competing-interpretations absence reasons", () => {
    const artifactSet = createArtifactSetFixture();

    expect(
      validateArtifactSet({
        ...artifactSet,
        script: {
          ...artifactSet.script,
          sections: artifactSet.script.sections.filter((section) => section.kind !== "hook")
        }
      })
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "missing-script-section",
            field: "script.sections.hook"
          })
        ])
      })
    );
    expect(
      validateArtifactSet({
        ...artifactSet,
        script: {
          ...artifactSet.script,
          sections: artifactSet.script.sections.map((section) =>
            section.kind === "why_it_matters" ? { ...section, text: "" } : section
          )
        }
      })
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "malformed-field",
            field: "script.sections.why_it_matters.text"
          })
        ])
      })
    );
    expect(
      validateArtifactSet({
        ...artifactSet,
        script: {
          ...artifactSet.script,
          sections: artifactSet.script.sections.map((section) =>
            section.kind === "competing_interpretations" ? { ...section, absenceReason: "" } : section
          )
        }
      })
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "malformed-field",
            field: "script.sections.competing_interpretations.absenceReason"
          })
        ])
      })
    );
  });

  it("validates source-claims-map coverage, source references, and evidence for important claims", () => {
    const artifactSet = createArtifactSetFixture();

    expect(validateArtifactSet(artifactSet, { knownSourceIds: ["source-1", "source-2", "source-3"] })).toEqual({
      valid: true,
      artifactSet,
      issues: []
    });
    expect(
      validateArtifactSet({
        ...artifactSet,
        sourceClaimsMap: {
          ...artifactSet.sourceClaimsMap,
          claims: artifactSet.sourceClaimsMap.claims.filter((claim) => claim.claimId !== "claim-1")
        }
      })
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "ungrounded-claim",
            claimId: "claim-1"
          })
        ])
      })
    );
    expect(
      validateArtifactSet(
        {
          ...artifactSet,
          sourceClaimsMap: {
            ...artifactSet.sourceClaimsMap,
            claims: artifactSet.sourceClaimsMap.claims.map((claim) =>
              claim.claimId === "claim-1"
                ? {
                    ...claim,
                    sourceRefs: [{ sourceId: "unknown-source", evidenceRef: "sources/unknown/content.json#p1" }]
                  }
                : claim
            )
          }
        },
        { knownSourceIds: ["source-1", "source-2", "source-3"] }
      )
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "unknown-source",
            claimId: "claim-1",
            sourceId: "unknown-source"
          })
        ])
      })
    );
    expect(
      validateArtifactSet({
        ...artifactSet,
        sourceClaimsMap: {
          ...artifactSet.sourceClaimsMap,
          claims: artifactSet.sourceClaimsMap.claims.map((claim) =>
            claim.claimId === "claim-1" ? { ...claim, sourceRefs: [{ sourceId: "source-1" }] } : claim
          )
        }
      })
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "missing-evidence",
            claimId: "claim-1",
            sourceId: "source-1"
          })
        ])
      })
    );
  });

  it("validates review flag kinds, resolution state, and affected artifact paths", () => {
    const artifactSet = createArtifactSetFixture({
      reviewFlags: [
        {
          flagId: "flag-1",
          kind: "fake_certainty",
          blocking: true,
          artifactKind: "script",
          path: "sections.grounded_conclusion.text",
          claimId: "claim-3",
          message: "Conclusion states uncertainty as settled fact.",
          resolution: {
            status: "unresolved"
          }
        }
      ]
    });

    expect(validateArtifactSet(artifactSet)).toEqual({
      valid: true,
      artifactSet,
      issues: []
    });
    expect(
      validateArtifactSet({
        ...artifactSet,
        reviewFlags: [
          {
            ...artifactSet.reviewFlags[0],
            kind: "unsupported-tone"
          }
        ]
      })
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "invalid-review-flag",
            field: "reviewFlags.0.kind"
          })
        ])
      })
    );
    expect(
      validateArtifactSet({
        ...artifactSet,
        reviewFlags: [
          {
            ...artifactSet.reviewFlags[0],
            path: ""
          }
        ]
      })
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "invalid-review-flag",
            field: "reviewFlags.0.path"
          })
        ])
      })
    );
    expect(
      validateArtifactSet({
        ...artifactSet,
        reviewFlags: [
          {
            ...artifactSet.reviewFlags[0],
            resolution: {
              status: "dismissed"
            }
          }
        ]
      })
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "invalid-review-flag",
            field: "reviewFlags.0.resolution.status"
          })
        ])
      })
    );
  });
});
