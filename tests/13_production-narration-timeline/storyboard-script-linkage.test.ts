/**
 * Verifies the public artifact validator contract for structured storyboard
 * linkage. Persistence and approval invalidation are covered through the
 * artifact service in a separate behavior cycle.
 */
import { describe, expect, it } from "vitest";

import { serializeArtifactSet, validateArtifactSet } from "../../src/artifacts/artifact-set.js";
import type { ResearchScriptStoryboardArtifactSet } from "../../src/artifacts/index.js";
import { createArtifactSetFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";

describe("storyboard script linkage", () => {
  it("accepts structured links and presentation-only narration differences", () => {
    const artifactSet = createLinkedArtifactSet({
      narration:
        "A CITY budget vote—could change how often buses arrive! The proposal shifts funding toward frequent service and maintenance; the change begins with the next fiscal year after council approval. More frequent buses can reduce wait times for riders on core routes. The concrete impact depends on route-level implementation after funding is allocated."
    });

    expect(validateArtifactSet(artifactSet)).toEqual({ valid: true, artifactSet, issues: [] });
    expect(JSON.parse(serializeArtifactSet(artifactSet)).storyboard.scenes[0].scriptSectionIds).toEqual([
      "hook",
      "context",
      "timeline",
      "why_it_matters",
      "grounded_conclusion"
    ]);
  });

  it("rejects narration that materially diverges from its structured script links", () => {
    const artifactSet = createLinkedArtifactSet({ narration: "This scene says something unrelated." });

    expect(validateArtifactSet(artifactSet)).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "divergent-storyboard-narration",
            sceneId: "scene-1",
            scriptSectionId: "hook"
          })
        ])
      })
    );
  });

  it.each([
    {
      name: "prose-only linkage",
      links: undefined,
      code: "missing-storyboard-script-link",
      field: "storyboard.scenes.0.scriptSectionIds"
    },
    {
      name: "an unknown section",
      links: ["unknown-section"],
      code: "unknown-script-section-link",
      field: "storyboard.scenes.0.scriptSectionIds.0"
    },
    {
      name: "a duplicated section in one scene",
      links: ["hook", "hook"],
      code: "duplicate-script-section-link",
      field: "storyboard.scenes.0.scriptSectionIds.1"
    },
    {
      name: "incomplete spoken-section coverage",
      links: ["hook", "context", "timeline", "why_it_matters"],
      code: "missing-storyboard-script-link",
      field: "script.sections.grounded_conclusion"
    },
    {
      name: "out-of-order section coverage",
      links: ["context", "hook", "timeline", "why_it_matters", "grounded_conclusion"],
      code: "out-of-order-script-section-link",
      field: "storyboard.scenes.0.scriptSectionIds"
    }
  ])("rejects $name", ({ links, code, field }) => {
    const artifactSet = createCompleteLinkedArtifactSet();
    const scene = artifactSet.storyboard.scenes[0];
    const candidate = {
      ...artifactSet,
      storyboard: {
        ...artifactSet.storyboard,
        scenes: [{ ...scene, scriptSectionIds: links }]
      }
    };

    expect(validateArtifactSet(candidate)).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([expect.objectContaining({ code, field })])
      })
    );
  });

  it("rejects a section repeated after later coverage has started", () => {
    const artifactSet = createCompleteLinkedArtifactSet();
    const [scene] = artifactSet.storyboard.scenes;
    const candidate = {
      ...artifactSet,
      storyboard: {
        ...artifactSet.storyboard,
        scenes: [
          { ...scene, sceneId: "scene-hook-1", order: 1, scriptSectionIds: ["hook"], narration: hookText(artifactSet) },
          { ...scene, sceneId: "scene-context", order: 2, scriptSectionIds: ["context"], narration: sectionText(artifactSet, "context") },
          { ...scene, sceneId: "scene-hook-2", order: 3, scriptSectionIds: ["hook"], narration: hookText(artifactSet) }
        ]
      }
    };

    expect(validateArtifactSet(candidate)).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({ code: "duplicate-script-section-link", sceneId: "scene-hook-2", scriptSectionId: "hook" })
        ])
      })
    );
  });

  it("guides schema-1 storyboards through explicit linkage edits and fresh approval", () => {
    const current = createCompleteLinkedArtifactSet();
    const legacy = {
      ...current,
      schemaVersion: 1,
      researchBrief: { ...current.researchBrief, metadata: { ...current.researchBrief.metadata, schemaVersion: 1 } },
      script: { ...current.script, metadata: { ...current.script.metadata, schemaVersion: 1 } },
      storyboard: {
        ...current.storyboard,
        metadata: { ...current.storyboard.metadata, schemaVersion: 1 },
        scenes: current.storyboard.scenes.map(({ scriptSectionIds: _links, ...scene }) => scene)
      },
      sourceClaimsMap: { ...current.sourceClaimsMap, metadata: { ...current.sourceClaimsMap.metadata, schemaVersion: 1 } }
    };

    expect(validateArtifactSet(legacy)).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "legacy-storyboard-linkage-required",
            artifactKind: "storyboard",
            recovery: "add-script-section-links-and-reapprove-storyboard"
          })
        ])
      })
    );
  });
});

function createLinkedArtifactSet(input: { readonly narration: string }): ResearchScriptStoryboardArtifactSet {
  const artifactSet = createCompleteLinkedArtifactSet();
  return {
    ...artifactSet,
    storyboard: {
      ...artifactSet.storyboard,
      scenes: [
        {
          ...artifactSet.storyboard.scenes[0],
          narration: input.narration,
          scriptSectionIds: artifactSet.storyboard.scenes[0].scriptSectionIds
        }
      ]
    }
  };
}

function createCompleteLinkedArtifactSet(): ResearchScriptStoryboardArtifactSet {
  const artifactSet = createArtifactSetFixture();
  const spokenSections = artifactSet.script.sections.filter((section) => section.text.trim().length > 0);
  return {
    ...artifactSet,
    storyboard: {
      ...artifactSet.storyboard,
      scenes: [
        {
          ...artifactSet.storyboard.scenes[0],
          scriptSectionIds: spokenSections.map((section) => section.kind),
          narration: spokenSections.map((section) => section.text).join(" ")
        }
      ]
    }
  };
}

function sectionText(artifactSet: ResearchScriptStoryboardArtifactSet, kind: "hook" | "context"): string {
  return artifactSet.script.sections.find((section) => section.kind === kind)!.text;
}

function hookText(artifactSet: ResearchScriptStoryboardArtifactSet): string {
  return sectionText(artifactSet, "hook");
}
