import { describe, expect, it } from "vitest";

import { hashArtifactSet, validateArtifactSet } from "../../src/index.js";
import { createArtifactSetFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";

type JsonRecord = Record<string, unknown>;

const requirementCases = [
  {
    kind: "generated-graphic",
    requirementId: "visual-scene-1",
    brief: "Animate a sourced comparison chart.",
    sourceRefs: [{ sourceId: "source-1", evidenceRef: "sources/source-1/content.json#paragraph-4" }]
  },
  {
    kind: "source-capture",
    requirementId: "visual-scene-1",
    brief: "Show the source passage in context.",
    sourceRefs: [{ sourceId: "source-1", evidenceRef: "sources/source-1/content.json#paragraph-4" }]
  },
  {
    kind: "approved-asset",
    requirementId: "visual-scene-1",
    brief: "Use the approved transit photograph.",
    assetId: "asset-transit-photo"
  },
  {
    kind: "footage-placeholder",
    requirementId: "visual-scene-1",
    brief: "Obtain neutral downtown transit footage."
  },
  {
    kind: "typography-only",
    requirementId: "visual-scene-1",
    brief: "Present the decision as a restrained title card.",
    text: "Transit budget vote"
  }
] as const;

describe("structured storyboard visual requirements", () => {
  it.each(requirementCases)("accepts a valid $kind requirement without prose inference", (requirement) => {
    const candidate = createSchema3Candidate(requirement);

    const result = validateArtifactSet(candidate, { knownSourceIds: ["source-1", "source-2", "source-3"] });

    expect(result).toMatchObject({ valid: true, issues: [] });
    if (!result.valid) throw new Error("expected structured visual requirement to validate");
    expect(result.artifactSet.storyboard.scenes[0].visualRequirement).toEqual(requirement);
  });

  it("requires a structured requirement even when prose contains readiness keywords", () => {
    const candidate = createSchema3Candidate(undefined);
    const scene = firstScene(candidate);
    scene.visualDescription = "Approved generated chart screenshot with footage and a map.";

    const result = validateArtifactSet(candidate, { knownSourceIds: ["source-1", "source-2", "source-3"] });

    expect(result).toMatchObject({
      valid: false,
      issues: [
        expect.objectContaining({
          code: "missing-visual-requirement",
          sceneId: "scene-1",
          field: "storyboard.scenes.0.visualRequirement"
        })
      ]
    });
  });

  it.each([
    {
      label: "empty requirement identity",
      requirement: { ...requirementCases[0], requirementId: "" },
      code: "malformed-visual-requirement"
    },
    {
      label: "source capture without a source",
      requirement: { ...requirementCases[1], sourceRefs: [] },
      code: "malformed-visual-requirement"
    },
    {
      label: "source capture with an unknown source",
      requirement: {
        ...requirementCases[1],
        sourceRefs: [{ sourceId: "source-missing", evidenceRef: "sources/source-missing/content.json" }]
      },
      code: "unknown-visual-source"
    },
    {
      label: "approved asset without an identity",
      requirement: { ...requirementCases[2], assetId: "" },
      code: "malformed-visual-requirement"
    },
    {
      label: "typography without text",
      requirement: { ...requirementCases[4], text: "" },
      code: "malformed-visual-requirement"
    }
  ])("rejects $label with a scene-specific issue", ({ requirement, code }) => {
    const result = validateArtifactSet(createSchema3Candidate(requirement), {
      knownSourceIds: ["source-1", "source-2", "source-3"]
    });

    expect(result).toMatchObject({
      valid: false,
      issues: [expect.objectContaining({ code, sceneId: "scene-1" })]
    });
  });

  it("rejects duplicate requirement identities across otherwise valid scenes", () => {
    const candidate = createSchema3Candidate(requirementCases[0]);
    const storyboard = (candidate.storyboard as JsonRecord).scenes as JsonRecord[];
    const original = storyboard[0];
    storyboard.splice(
      0,
      1,
      {
        ...original,
        sceneId: "scene-1",
        order: 1,
        scriptSectionIds: ["hook", "context", "timeline"],
        narration:
          "A city budget vote could change how often buses arrive. The proposal shifts funding toward frequent service and maintenance. The change begins with the next fiscal year after council approval."
      },
      {
        ...structuredClone(original),
        sceneId: "scene-2",
        order: 2,
        scriptSectionIds: ["why_it_matters", "grounded_conclusion"],
        narration:
          "More frequent buses can reduce wait times for riders on core routes. The concrete impact depends on route-level implementation after funding is allocated."
      }
    );

    const result = validateArtifactSet(candidate, { knownSourceIds: ["source-1", "source-2", "source-3"] });

    expect(result).toMatchObject({
      valid: false,
      issues: [
        expect.objectContaining({
          code: "duplicate-visual-requirement-id",
          sceneId: "scene-2",
          requirementId: "visual-scene-1"
        })
      ]
    });
  });

  it("includes structured visual requirements in meaningful artifact hashing", () => {
    const original = createSchema3Candidate(requirementCases[0]);
    const changed = structuredClone(original);
    (firstScene(changed).visualRequirement as JsonRecord).brief = "Animate a different sourced comparison.";

    expect(hashArtifactSet(original as never)).not.toBe(hashArtifactSet(changed as never));
  });
});

function createSchema3Candidate(requirement: unknown): JsonRecord {
  const candidate = structuredClone(createArtifactSetFixture()) as unknown as JsonRecord;
  candidate.schemaVersion = 3;
  for (const artifactKey of ["researchBrief", "script", "storyboard", "sourceClaimsMap"]) {
    const artifact = candidate[artifactKey] as JsonRecord;
    (artifact.metadata as JsonRecord).schemaVersion = 3;
  }
  const scene = firstScene(candidate);
  if (requirement === undefined) delete scene.visualRequirement;
  else scene.visualRequirement = structuredClone(requirement);
  return candidate;
}

function firstScene(candidate: JsonRecord): JsonRecord {
  return (((candidate.storyboard as JsonRecord).scenes as JsonRecord[])[0]);
}
