/**
 * Verifies the public artifact data contract and deterministic fixture
 * builders. These tests protect the model later services, commands,
 * frontend callers, and renderer stages consume without owning persistence.
 */
import { describe, expect, it } from "vitest";

import {
  artifactKinds,
  artifactReadinessStatuses,
  artifactSetSchemaVersion,
  artifactValidationIssueCodes,
  editableFieldKinds,
  editableStoryboardSceneFields,
  reviewFlagKinds,
  reviewFlagResolutionStatuses,
  scriptSectionKinds,
  visualRequirementKinds
} from "../../src/artifacts/index.js";
import type {
  ArtifactEditOperation,
  ArtifactReadinessResult,
  ArtifactValidationIssue,
  ClaimSourceLookupResult,
  ResearchScriptStoryboardArtifactSet,
  ReviewFlag
} from "../../src/artifacts/index.js";
import {
  artifactFixtureProjectId,
  createArtifactSetFixture,
  createMalformedArtifactSetFixture,
  createReviewFlagFixture,
  createSourceClaimsMapArtifactFixture
} from "./fixtures/artifact-fixtures.js";

describe("artifact model foundation", () => {
  it("exports the required artifact constants and status value sets", () => {
    expect(artifactSetSchemaVersion).toBe(3);
    expect(artifactKinds).toEqual(["research_brief", "script", "storyboard", "source_claims_map"]);
    expect(scriptSectionKinds).toEqual([
      "hook",
      "context",
      "timeline",
      "why_it_matters",
      "competing_interpretations",
      "grounded_conclusion"
    ]);
    expect(reviewFlagKinds).toEqual([
      "unsupported_claim",
      "hype",
      "sensational_phrasing",
      "political_dunking",
      "fake_certainty",
      "ungrounded_claim",
      "tone_concern"
    ]);
    expect(reviewFlagResolutionStatuses).toEqual(["unresolved", "resolved", "accepted_risk"]);
    expect(editableFieldKinds).toEqual([
      "research_summary",
      "script_section_text",
      "storyboard_scene_field",
      "storyboard_scene_script_sections",
      "storyboard_scene_visual_requirement",
      "claim_text",
      "claim_notes",
      "review_flag_resolution_notes"
    ]);
    expect(editableStoryboardSceneFields).toEqual(["visualDescription", "narration", "onScreenText", "notes"]);
    expect(visualRequirementKinds).toEqual([
      "generated-graphic",
      "source-capture",
      "approved-asset",
      "supplied-image",
      "footage-placeholder",
      "typography-only"
    ]);
    expect(artifactReadinessStatuses).toEqual(["ready", "blocked", "stale"]);
    expect(artifactValidationIssueCodes).toEqual([
      "missing-artifact",
      "unsupported-artifact-kind",
      "unsupported-schema-version",
      "malformed-field",
      "missing-script-section",
      "unknown-source",
      "missing-evidence",
      "ungrounded-claim",
      "invalid-review-flag",
      "missing-storyboard-script-link",
      "unknown-script-section-link",
      "duplicate-script-section-link",
      "out-of-order-script-section-link",
      "divergent-storyboard-narration",
      "legacy-storyboard-linkage-required",
      "missing-visual-requirement",
      "malformed-visual-requirement",
      "duplicate-visual-requirement-id",
      "unknown-visual-source",
      "legacy-visual-requirement-required",
      "unsupported-edit-path",
      "artifact-edit-conflict",
      "stale-source-readiness"
    ]);
  });

  it("represents complete artifact sets, edits, readiness, lookup results, and review flags", () => {
    const artifactSet: ResearchScriptStoryboardArtifactSet = createArtifactSetFixture();
    const reviewFlag: ReviewFlag = createReviewFlagFixture();
    const edit: ArtifactEditOperation = {
      field: "script_section_text",
      artifactKind: "script",
      path: "sections.hook.text",
      value: "A revised neutral hook."
    };
    const issue: ArtifactValidationIssue = {
      code: "ungrounded-claim",
      artifactKind: "source_claims_map",
      claimId: "claim-1",
      message: "Important claim must include source evidence."
    };
    const lookup: ClaimSourceLookupResult = {
      claimId: "claim-1",
      claimText: artifactSet.sourceClaimsMap.claims[0].text,
      sourceRefs: artifactSet.sourceClaimsMap.claims[0].sourceRefs,
      sourceRecords: [],
      issues: []
    };
    const readiness: ArtifactReadinessResult = {
      status: "blocked",
      version: artifactSet.version,
      issues: [issue],
      unresolvedBlockingFlags: [reviewFlag]
    };

    expect(artifactSet.projectId).toBe(artifactFixtureProjectId);
    expect(artifactSet.researchBrief.metadata.kind).toBe("research_brief");
    expect(artifactSet.script.sections.map((section) => section.kind)).toEqual(scriptSectionKinds);
    expect(artifactSet.storyboard.scenes[0].sourceRefs[0].sourceId).toBe("source-1");
    expect(createSourceClaimsMapArtifactFixture().claims.every((claim) => claim.sourceRefs.length > 0)).toBe(true);
    expect(edit.field).toBe("script_section_text");
    expect(lookup.sourceRefs[0].evidenceRef).toContain("sources/source-1");
    expect(readiness.unresolvedBlockingFlags[0].resolution.status).toBe("unresolved");
    const malformed = createMalformedArtifactSetFixture();
    expect(malformed).toEqual(
      expect.objectContaining({
        updatedAt: "not-a-date"
      })
    );
    expect(malformed).not.toHaveProperty("sourceClaimsMap");
  });
});
