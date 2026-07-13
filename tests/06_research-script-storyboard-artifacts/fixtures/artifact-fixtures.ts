/**
 * Owns reusable artifact-set fixture builders for tests. It does not validate
 * artifact sets or encode service persistence behavior; production validators
 * remain the source of truth.
 */
import type {
  ArtifactSetVersion,
  ResearchBriefArtifact,
  ResearchScriptStoryboardArtifactSet,
  ReviewFlag,
  ScriptArtifact,
  SourceClaimsMapArtifact,
  StoryboardArtifact
} from "../../../src/artifacts/index.js";

/** Stable timestamp used by artifact fixtures for deterministic assertions. */
export const artifactFixtureNow = "2026-06-30T09:00:00.000Z";

/** Stable project ID used by artifact fixtures. */
export const artifactFixtureProjectId = "project-test";

/** Stable source collection hash used by source-grounded artifact fixtures. */
export const artifactFixtureSourceCollectionHash = "sha256:source-collection";

/** Stable first version metadata used by complete artifact-set fixtures. */
export const artifactFixtureVersion: ArtifactSetVersion = {
  version: 1,
  hash: "sha256:artifact-set-v1",
  createdAt: artifactFixtureNow,
  updatedAt: artifactFixtureNow,
  artifactRef: "artifacts/research-script-storyboard/active.json",
  active: true
};

/** Creates a valid research brief artifact fixture. */
export function createResearchBriefArtifactFixture(
  overrides: Partial<ResearchBriefArtifact> = {}
): ResearchBriefArtifact {
  return {
    metadata: {
      artifactId: "research-brief",
      kind: "research_brief",
      schemaVersion: 3,
      title: "Research Brief",
      createdAt: artifactFixtureNow,
      updatedAt: artifactFixtureNow
    },
    topic: "City transit budget vote",
    thesis: "The vote changes how the city funds bus frequency and maintenance.",
    summaries: [
      {
        summaryId: "summary-1",
        text: "The council approved a transit budget that increases bus frequency on core routes.",
        sourceRefs: [
          {
            sourceId: "source-1",
            evidenceRef: "sources/source-1/content.json#paragraph-4",
            excerpt: "Council members approved funding for more frequent buses."
          }
        ]
      }
    ],
    openQuestions: ["Whether late-night routes receive the same frequency increase."],
    ...overrides
  };
}

/** Creates a valid factual explainer script artifact fixture. */
export function createScriptArtifactFixture(overrides: Partial<ScriptArtifact> = {}): ScriptArtifact {
  return {
    metadata: {
      artifactId: "script",
      kind: "script",
      schemaVersion: 3,
      title: "Explainer Script",
      createdAt: artifactFixtureNow,
      updatedAt: artifactFixtureNow
    },
    sections: [
      {
        kind: "hook",
        text: "A city budget vote could change how often buses arrive.",
        claimIds: ["claim-1"]
      },
      {
        kind: "context",
        text: "The proposal shifts funding toward frequent service and maintenance.",
        claimIds: ["claim-1"]
      },
      {
        kind: "timeline",
        text: "The change begins with the next fiscal year after council approval.",
        claimIds: ["claim-2"]
      },
      {
        kind: "why_it_matters",
        text: "More frequent buses can reduce wait times for riders on core routes.",
        claimIds: ["claim-3"]
      },
      {
        kind: "competing_interpretations",
        text: "",
        claimIds: [],
        absenceReason: "Available sources did not identify a material competing interpretation."
      },
      {
        kind: "grounded_conclusion",
        text: "The concrete impact depends on route-level implementation after funding is allocated.",
        claimIds: ["claim-2", "claim-3"]
      }
    ],
    notes: ["Keep tone neutral and avoid implying guaranteed outcomes beyond the sources."],
    ...overrides
  };
}

/** Creates a valid storyboard artifact fixture. */
export function createStoryboardArtifactFixture(overrides: Partial<StoryboardArtifact> = {}): StoryboardArtifact {
  return {
    metadata: {
      artifactId: "storyboard",
      kind: "storyboard",
      schemaVersion: 3,
      title: "Storyboard",
      createdAt: artifactFixtureNow,
      updatedAt: artifactFixtureNow
    },
    scenes: [
      {
        sceneId: "scene-1",
        order: 1,
        scriptSectionIds: ["hook", "context", "timeline", "why_it_matters", "grounded_conclusion"],
        startSeconds: 0,
        endSeconds: 8,
        visualDescription: "Wide shot of buses arriving at a downtown stop.",
        visualRequirement: {
          requirementId: "visual-scene-1",
          kind: "source-capture",
          brief: "Wide shot of buses arriving at a downtown stop.",
          sourceRefs: [
            {
              sourceId: "source-1",
              evidenceRef: "sources/source-1/content.json#paragraph-4"
            }
          ]
        },
        narration:
          "A city budget vote could change how often buses arrive. The proposal shifts funding toward frequent service and maintenance. The change begins with the next fiscal year after council approval. More frequent buses can reduce wait times for riders on core routes. The concrete impact depends on route-level implementation after funding is allocated.",
        onScreenText: "Transit budget vote",
        sourceRefs: [
          {
            sourceId: "source-1",
            evidenceRef: "sources/source-1/content.json#paragraph-4"
          }
        ],
        notes: "Use neutral civic visuals."
      }
    ],
    ...overrides
  };
}

/** Creates a source-grounded source-claims-map artifact fixture. */
export function createSourceClaimsMapArtifactFixture(
  overrides: Partial<SourceClaimsMapArtifact> = {}
): SourceClaimsMapArtifact {
  return {
    metadata: {
      artifactId: "source-claims-map",
      kind: "source_claims_map",
      schemaVersion: 3,
      title: "Source Claims Map",
      createdAt: artifactFixtureNow,
      updatedAt: artifactFixtureNow
    },
    claims: [
      {
        claimId: "claim-1",
        text: "The council approved a transit budget that increases bus frequency on core routes.",
        important: true,
        sourceRefs: [
          {
            sourceId: "source-1",
            evidenceRef: "sources/source-1/content.json#paragraph-4",
            excerpt: "Council members approved funding for more frequent buses."
          }
        ],
        notes: "Matches the research brief summary."
      },
      {
        claimId: "claim-2",
        text: "The funding change begins in the next fiscal year.",
        important: true,
        sourceRefs: [
          {
            sourceId: "source-2",
            evidenceRef: "sources/source-2/content.json#paragraph-2",
            excerpt: "The new budget applies to the next fiscal year."
          }
        ]
      },
      {
        claimId: "claim-3",
        text: "More frequent buses can reduce wait times for riders.",
        important: true,
        sourceRefs: [
          {
            sourceId: "source-3",
            evidenceRef: "sources/source-3/content.json#paragraph-6",
            excerpt: "Frequency improvements are associated with shorter waits."
          }
        ]
      }
    ],
    ...overrides
  };
}

/** Creates an unresolved blocking review flag fixture. */
export function createReviewFlagFixture(overrides: Partial<ReviewFlag> = {}): ReviewFlag {
  return {
    flagId: "flag-1",
    kind: "unsupported_claim",
    blocking: true,
    artifactKind: "script",
    path: "sections.hook.text",
    claimId: "claim-1",
    message: "Claim needs source support before approval.",
    resolution: {
      status: "unresolved"
    },
    ...overrides
  };
}

/** Creates a complete valid artifact set fixture. */
export function createArtifactSetFixture(
  overrides: Partial<ResearchScriptStoryboardArtifactSet> = {}
): ResearchScriptStoryboardArtifactSet {
  return {
    schemaVersion: 3,
    projectId: artifactFixtureProjectId,
    researchBrief: createResearchBriefArtifactFixture(),
    script: createScriptArtifactFixture(),
    storyboard: createStoryboardArtifactFixture(),
    sourceClaimsMap: createSourceClaimsMapArtifactFixture(),
    reviewFlags: [],
    version: artifactFixtureVersion,
    versionHistory: [artifactFixtureVersion],
    sourceCollectionHash: artifactFixtureSourceCollectionHash,
    createdAt: artifactFixtureNow,
    updatedAt: artifactFixtureNow,
    ...overrides
  };
}

/** Creates malformed artifact-set-shaped values for runtime validator tests. */
export function createMalformedArtifactSetFixture(): unknown {
  return {
    schemaVersion: 1,
    projectId: artifactFixtureProjectId,
    researchBrief: createResearchBriefArtifactFixture(),
    script: createScriptArtifactFixture({
      sections: []
    }),
    storyboard: createStoryboardArtifactFixture(),
    reviewFlags: [createReviewFlagFixture()],
    versionHistory: [],
    createdAt: artifactFixtureNow,
    updatedAt: "not-a-date"
  };
}
