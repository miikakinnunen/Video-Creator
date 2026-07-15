/** Verifies real materialization readiness is the renderer's visual authority. */
import { describe, expect, it } from "vitest";

import {
  createStoryboardRendererService,
  deriveVisualMaterializationReadiness,
  hashVisualCompositionDeclaration,
  hashVisualMaterialization
} from "../../src/index.js";
import type {
  DeriveVisualMaterializationReadinessInput,
  VisualMaterializationEntry,
  VisualMaterializationReadinessResult,
  VisualMaterializationStoryboardRequirementInput
} from "../../src/index.js";
import {
  createFakeRenderMaterializationReader,
  createFakeRenderStoryboardReader,
  createReadRenderStoryboardResultFixture,
  createRenderStoryboardScenesFixture,
  createStoryboardRendererDependenciesFixture,
  renderFixtureNow,
  renderFixtureProjectId,
  renderStoryboardApprovalFixture,
  renderStoryboardMetadataFixture
} from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

const assetHash = `sha256:${"a".repeat(64)}`;

function compositionDeclaration() {
  return {
    declarationId: "composition-scene-2",
    kind: "typography" as const,
    sourceRefs: [{ sourceId: "source-2" }],
    dataIdentities: ["source-2"],
    parameters: { text: "Two budget cycles" }
  };
}

function currentRequirements(
  secondKind: VisualMaterializationStoryboardRequirementInput["kind"] = "typography-only"
): readonly VisualMaterializationStoryboardRequirementInput[] {
  return [
    { sceneId: "scene-1", requirementId: "visual-scene-1", kind: "approved-asset" },
    { sceneId: "scene-2", requirementId: "visual-scene-2", kind: secondKind }
  ];
}

function fulfilledEntries(): readonly VisualMaterializationEntry[] {
  const declaration = compositionDeclaration();
  return [
    {
      sceneId: "scene-1",
      requirementId: "visual-scene-1",
      status: "fulfilled",
      fulfillment: { kind: "registered-asset", assetId: "asset-bus-1", contentHash: assetHash }
    },
    {
      sceneId: "scene-2",
      requirementId: "visual-scene-2",
      status: "fulfilled",
      fulfillment: {
        kind: "composition-generated",
        declaration,
        declarationHash: hashVisualCompositionDeclaration(declaration)
      }
    }
  ];
}

function deriveReadiness(input: {
  readonly entries?: readonly VisualMaterializationEntry[];
  readonly requirements?: readonly VisualMaterializationStoryboardRequirementInput[];
  readonly missingMaterialization?: boolean;
} = {}): VisualMaterializationReadinessResult {
  const identity = {
    artifactId: renderStoryboardMetadataFixture.artifactId,
    artifactVersion: renderStoryboardMetadataFixture.artifactVersion,
    artifactHash: renderStoryboardMetadataFixture.artifactHash,
    approvalId: renderStoryboardApprovalFixture.approvalId,
    approvedAt: renderStoryboardApprovalFixture.approvedAt
  };
  const base = {
    schemaVersion: 1 as const,
    projectId: renderFixtureProjectId,
    generator: { service: "visual-materialization", version: "1" },
    storyboard: identity,
    entries: input.entries ?? fulfilledEntries(),
    versionHistory: [],
    createdAt: renderFixtureNow,
    updatedAt: renderFixtureNow
  };
  const materialization = input.missingMaterialization
    ? undefined
    : {
        ...base,
        version: {
          version: 1,
          hash: hashVisualMaterialization(base),
          artifactRef: "artifacts/visual-materialization/versions/v1.json",
          active: true,
          createdAt: renderFixtureNow,
          updatedAt: renderFixtureNow
        }
      };
  const readinessInput: DeriveVisualMaterializationReadinessInput = {
    ...(materialization === undefined ? {} : { materialization }),
    storyboard: { identity, requirements: input.requirements ?? currentRequirements() },
    registry: {
      schemaVersion: 2,
      projectId: renderFixtureProjectId,
      assets: {
        "asset-bus-1": {
          assetId: "asset-bus-1",
          type: "screenshot",
          reference: { kind: "project-file", path: "assets/media/asset-bus.png" },
          contentHash: assetHash,
          byteSize: 4096,
          mediaType: "image/png",
          intendedUsages: [{ sceneId: "scene-1", requirementId: "visual-scene-1" }],
          rightsStatus: "licensed",
          approvalStatus: "approved",
          warnings: [],
          createdAt: renderFixtureNow,
          updatedAt: renderFixtureNow
        }
      },
      createdAt: renderFixtureNow,
      updatedAt: renderFixtureNow
    },
    assetFiles: [
      { assetId: "asset-bus-1", status: "verified", contentHash: assetHash, byteSize: 4096, mediaType: "image/png" }
    ]
  };
  return deriveVisualMaterializationReadiness(readinessInput);
}

describe("renderer materialization integration", () => {
  it.each([
    {
      label: "legacy prose without a materialization ledger",
      readiness: deriveReadiness({ missingMaterialization: true }),
      expectedCode: "missing-visual-materialization"
    },
    {
      label: "a remote URL without frozen media",
      readiness: deriveReadiness({
        entries: [
          {
            sceneId: "scene-1",
            requirementId: "visual-scene-1",
            status: "unresolved",
            issue: {
              code: "candidate-inspection-failed",
              message: "Remote URLs cannot fulfill visual readiness.",
              recovery: "supply-readable-media"
            }
          },
          fulfilledEntries()[1]
        ]
      }),
      expectedCode: "invalid-visual-materialization"
    },
    {
      label: "an unresolved footage placeholder",
      readiness: deriveReadiness({
        requirements: currentRequirements("footage-placeholder"),
        entries: [
          fulfilledEntries()[0],
          {
            sceneId: "scene-2",
            requirementId: "visual-scene-2",
            status: "unresolved",
            issue: {
              code: "fulfillment-required",
              message: "Footage placeholder needs frozen replacement media.",
              recovery: "resolve-visual-requirement"
            }
          }
        ]
      }),
      expectedCode: "invalid-visual-materialization"
    }
  ])("blocks $label", async ({ readiness, expectedCode }) => {
    const remoteOnlyScenes = createRenderStoryboardScenesFixture().map((scene) => ({
      ...scene,
      sourceRefs: [{ sourceId: "remote-source", evidenceRef: "https://example.invalid/visual.png" }]
    }));
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        storyboardReader: createFakeRenderStoryboardReader(createReadRenderStoryboardResultFixture(remoteOnlyScenes)),
        materializationReader: createFakeRenderMaterializationReader(readiness)
      })
    );

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("blocked");
    expect(preflight.blockingIssues).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: expectedCode, severity: "blocking" })])
    );
  });

  it("returns no missing-media blockers for complete current fulfillment", async () => {
    const readiness = deriveReadiness();
    expect(readiness.status).toBe("ready");
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        materializationReader: createFakeRenderMaterializationReader(readiness)
      })
    );

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("ready");
    expect(preflight.requiredAssetIds).toEqual(["asset-bus-1"]);
    expect(preflight.blockingIssues.map((issue) => issue.code)).not.toEqual(
      expect.arrayContaining(["missing-media-reference", "missing-asset", "invalid-asset-reference"])
    );
    expect(preflight.materialization?.entries).toHaveLength(2);
  });
});
