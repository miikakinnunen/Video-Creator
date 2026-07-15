/**
 * Verifies render preflight aggregation through the renderer service public
 * interface. These tests keep storyboard, approval, asset, narration, and
 * local tool details behind injected boundaries.
 */
import { describe, expect, it } from "vitest";

import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import type { VisualMaterializationReadinessResult } from "../../src/visual-materialization/index.js";
import {
  createFakeRenderProductionTimelineReader,
  createFakeRenderAssetWarningReader,
  createFakeRenderAssetUsageReader,
  createFakeRenderStoryboardReader,
  createFakeRenderToolChecker,
  createRenderAssetWarningFixture,
  createRenderAssetUsageResultFixture,
  createRenderAssetWarningsResultFixture,
  createRenderToolCheckResultFixture,
  createUnavailableRenderToolCheckResultFixture,
  createStoryboardRendererDependenciesFixture,
  createRenderProductionTimelineFixture,
  createReadRenderStoryboardResultFixture,
  createRenderStoryboardScenesFixture,
  renderStoryboardApprovalFixture,
  renderStoryboardMetadataFixture,
  renderFixtureProjectId
} from "./fixtures/render-fixtures.js";

function createFakeMaterializationReader(readiness: VisualMaterializationReadinessResult) {
  return {
    async readReadiness() {
      return readiness;
    }
  };
}

function createReadyCompositionMaterialization(): Extract<VisualMaterializationReadinessResult, { readonly status: "ready" }> {
  return {
    status: "ready",
    artifactRef: "artifacts/visual-materialization/active.json",
    issues: [],
    warnings: [],
    materialization: {
      schemaVersion: 1,
      projectId: renderFixtureProjectId,
      generator: { service: "visual-materialization", version: "1" },
      storyboard: {
        artifactId: renderStoryboardMetadataFixture.artifactId,
        artifactVersion: renderStoryboardMetadataFixture.artifactVersion,
        artifactHash: renderStoryboardMetadataFixture.artifactHash,
        approvalId: renderStoryboardApprovalFixture.approvalId,
        approvedAt: renderStoryboardApprovalFixture.approvedAt
      },
      entries: ["scene-1", "scene-2"].map((sceneId, index) => ({
        sceneId,
        requirementId: `visual-${sceneId}`,
        status: "fulfilled" as const,
        fulfillment: {
          kind: "composition-generated" as const,
          declaration: {
            declarationId: `composition-${sceneId}`,
            kind: index === 0 ? ("typography" as const) : ("timeline" as const),
            sourceRefs: [],
            dataIdentities: [],
            parameters: { text: `Scene ${index + 1}` }
          },
          declarationHash: `sha256:composition-${sceneId}`
        }
      })),
      version: {
        version: 1,
        hash: "sha256:materialization-v1",
        artifactRef: "artifacts/visual-materialization/versions/v1.json",
        active: true,
        createdAt: renderStoryboardApprovalFixture.approvedAt,
        updatedAt: renderStoryboardApprovalFixture.approvedAt
      },
      versionHistory: [],
      createdAt: renderStoryboardApprovalFixture.approvedAt,
      updatedAt: renderStoryboardApprovalFixture.approvedAt
    }
  };
}

describe("renderer preflight", () => {
  it.each([
    {
      label: "missing materialization",
      readiness: {
        status: "blocked" as const,
        issues: [{ code: "missing-materialization" as const, message: "No active visual materialization exists." }],
        warnings: []
      },
      expectedCode: "missing-visual-materialization"
    },
    {
      label: "stale materialization",
      readiness: {
        status: "stale" as const,
        materialization: createReadyCompositionMaterialization().materialization,
        issues: [{ code: "stale-storyboard" as const, message: "Storyboard identity changed." }],
        warnings: []
      },
      expectedCode: "stale-visual-materialization"
    },
    {
      label: "incomplete fulfillment",
      readiness: {
        status: "blocked" as const,
        issues: [
          {
            code: "fulfillment-required" as const,
            sceneId: "scene-2",
            requirementId: "visual-scene-2",
            message: "Scene 2 still needs a visual."
          }
        ],
        warnings: []
      },
      expectedCode: "invalid-visual-materialization"
    },
    {
      label: "changed asset bytes",
      readiness: {
        status: "blocked" as const,
        issues: [
          {
            code: "asset-file-hash-mismatch" as const,
            sceneId: "scene-1",
            requirementId: "visual-scene-1",
            assetId: "asset-bus-1",
            expectedHash: "sha256:expected",
            actualHash: "sha256:changed",
            message: "Frozen file bytes changed."
          }
        ],
        warnings: []
      },
      expectedCode: "invalid-asset-reference"
    }
  ])("blocks preflight for $label", async ({ readiness, expectedCode }) => {
    const dependencies = {
      ...createStoryboardRendererDependenciesFixture(),
      materializationReader: createFakeMaterializationReader(readiness)
    };
    const service = createStoryboardRendererService(dependencies);

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("blocked");
    expect(preflight.blockingIssues).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: expectedCode, severity: "blocking" })])
    );
    const issue = readiness.issues[0];
    if (issue !== undefined && "sceneId" in issue && "requirementId" in issue) {
      expect(preflight.blockingIssues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            sceneId: issue.sceneId,
            requirementId: issue.requirementId
          })
        ])
      );
    }
  });

  it("accepts current composition-generated declarations without external assets", async () => {
    let assetUsageChecks = 0;
    const dependencies = {
      ...createStoryboardRendererDependenciesFixture({
        assetUsageReader: {
          async checkUsage() {
            assetUsageChecks += 1;
            return createRenderAssetUsageResultFixture({
              blockingIssues: [{ code: "missing-asset", assetId: "asset-bus-1", message: "No external asset exists." }]
            });
          }
        }
      }),
      materializationReader: createFakeMaterializationReader(createReadyCompositionMaterialization())
    };
    const service = createStoryboardRendererService(dependencies);

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("ready");
    expect(preflight.blockingIssues).toEqual([]);
    expect(preflight.requiredAssetIds).toEqual([]);
    expect(assetUsageChecks).toBe(0);
  });

  it.each([
    {
      label: "missing",
      readiness: {
        status: "blocked" as const,
        issues: [{ code: "missing-timeline" as const, message: "Production timeline has not been generated." }]
      },
      expectedCode: "missing-production-timeline"
    },
    {
      label: "malformed",
      readiness: {
        status: "blocked" as const,
        issues: [{ code: "malformed-field" as const, field: "spans[0]", spanId: "span-bad", message: "Timeline span is malformed." }]
      },
      expectedCode: "malformed-production-timeline"
    },
    {
      label: "stale",
      readiness: {
        status: "stale" as const,
        timeline: createRenderProductionTimelineFixture(),
        issues: [{ code: "input-hash-mismatch" as const, field: "inputs.captions.cueSetHash", cueId: "cue-2", message: "Caption input changed." }]
      },
      expectedCode: "stale-production-timeline"
    }
  ])("blocks preflight for $label canonical timeline readiness", async ({ readiness, expectedCode }) => {
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        timelineReader: createFakeRenderProductionTimelineReader(readiness)
      })
    );

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("blocked");
    expect(preflight.timeline).toBeUndefined();
    expect(preflight.requiredAssetIds).toEqual([]);
    expect(preflight.subtitleArtifactRefs).toEqual([]);
    expect(preflight.blockingIssues).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: expectedCode, severity: "blocking" })])
    );
    expect(preflight.tools).toHaveLength(5);
  });

  it("reports ready state with timeline summary, required assets, subtitle refs, and tool availability", async () => {
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        hyperframes: createFakeRenderToolChecker(createRenderToolCheckResultFixture("hyperframes", { version: "0.7.26" })),
        browser: createFakeRenderToolChecker(createRenderToolCheckResultFixture("hyperframes-browser", { version: "chrome-test" })),
        ffmpeg: createFakeRenderToolChecker(createRenderToolCheckResultFixture("ffmpeg", { version: "6.1" })),
        ffprobe: createFakeRenderToolChecker(createRenderToolCheckResultFixture("ffprobe", { version: "6.1" })),
        disk: createFakeRenderToolChecker(createRenderToolCheckResultFixture("disk", { message: "10 GB available." }))
      })
    );

    await expect(service.readPreflight({ projectId: renderFixtureProjectId })).resolves.toEqual({
      status: "ready",
      timeline: {
        artifactRef: "artifacts/production-timeline/active.json",
        version: 1,
        hash: "sha256:timeline-v1",
        sceneCount: 2,
        scriptSectionCount: 1,
        narrationSegmentCount: 1,
        audioArtifactCount: 1,
        captionCueCount: 2,
        spokenDurationSeconds: 6.4,
        nonSpeechDurationSeconds: 0,
        durationSeconds: 6.4,
        toleranceSeconds: 0.001,
        requiredAssetIds: []
      },
      requiredAssetIds: ["asset-bus-1"],
      materialization: {
        artifactRef: "artifacts/visual-materialization/active.json",
        version: 1,
        hash: "sha256:materialization-v1",
        entries: [
          {
            kind: "registered-asset",
            sceneId: "scene-1",
            requirementId: "visual-scene-1",
            assetId: "asset-bus-1",
            contentHash: "sha256:asset-bus-v1"
          },
          {
            kind: "composition-generated",
            sceneId: "scene-2",
            requirementId: "visual-scene-2",
            declarationId: "timeline-1",
            declarationHash: "sha256:timeline-1"
          }
        ]
      },
      subtitleArtifactRefs: ["artifacts/narration/subtitles.srt", "artifacts/narration/subtitles.vtt"],
      blockingIssues: [],
      warnings: [],
      tools: [
        expect.objectContaining({ tool: "hyperframes", status: "available", version: "0.7.26" }),
        expect.objectContaining({ tool: "hyperframes-browser", status: "available", version: "chrome-test" }),
        expect.objectContaining({ tool: "ffmpeg", status: "available", version: "6.1" }),
        expect.objectContaining({ tool: "ffprobe", status: "available", version: "6.1" }),
        expect.objectContaining({ tool: "disk", status: "available", message: "10 GB available." })
      ]
    });
  });

  it("reports missing and invalid required assets as scene-linked blocking issues", async () => {
    const scenesWithoutAssetEvidence = createRenderStoryboardScenesFixture().map((scene) => ({
      ...scene,
      sourceRefs: scene.sourceRefs.map(({ evidenceRef: _evidenceRef, ...sourceRef }) => sourceRef)
    }));
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        storyboardReader: createFakeRenderStoryboardReader(
          createReadRenderStoryboardResultFixture(scenesWithoutAssetEvidence)
        ),
        assetUsageReader: createFakeRenderAssetUsageReader(
          createRenderAssetUsageResultFixture({
            blockingIssues: [
              {
                code: "missing-asset",
                assetId: "asset-bus-1",
                message: "Required asset asset-bus-1 is missing."
              }
            ]
          })
        )
      })
    );

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("blocked");
    expect(preflight.blockingIssues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "missing-asset",
          severity: "blocking",
          sceneId: "scene-1",
          assetId: "asset-bus-1"
        })
      ])
    );
  });

  it("reports rights-unclear, rights-sensitive, and unapproved assets as non-blocking warnings", async () => {
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        assetWarningReader: createFakeRenderAssetWarningReader(
          createRenderAssetWarningsResultFixture([
            createRenderAssetWarningFixture({
              code: "rights-unclear",
              assetId: "asset-bus-1",
              message: "Asset rights are unclear; review before publishing."
            }),
            createRenderAssetWarningFixture({
              code: "rights-sensitive",
              assetId: "asset-sensitive",
              message: "Asset may need careful review before publishing."
            }),
            createRenderAssetWarningFixture({
              code: "unapproved",
              assetId: "asset-unapproved",
              message: "Asset has not been approved by an operator."
            })
          ])
        )
      })
    );

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("ready");
    expect(preflight.blockingIssues).toEqual([]);
    expect(preflight.warnings).toEqual([
      expect.objectContaining({ code: "rights-warning", severity: "warning", assetId: "asset-bus-1" }),
      expect.objectContaining({ code: "rights-warning", severity: "warning", assetId: "asset-sensitive" }),
      expect.objectContaining({ code: "rights-warning", severity: "warning", assetId: "asset-unapproved" })
    ]);
    expect(JSON.stringify(preflight.warnings).toLowerCase()).not.toContain("illegal");
    expect(JSON.stringify(preflight.warnings).toLowerCase()).not.toContain("copyright infringement");
  });

  it("maps materialization rights warnings with exact scene and requirement identity", async () => {
    const readiness = createReadyCompositionMaterialization();
    const service = createStoryboardRendererService({
      ...createStoryboardRendererDependenciesFixture(),
      materializationReader: createFakeMaterializationReader({
        ...readiness,
        warnings: [
          {
            code: "rights-warning",
            sceneId: "scene-1",
            requirementId: "visual-scene-1",
            assetId: "asset-bus-1",
            message: "Asset rights need operator review; no legal judgment is implied."
          }
        ]
      })
    });

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("ready");
    expect(preflight.warnings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "rights-warning",
          severity: "warning",
          sceneId: "scene-1",
          requirementId: "visual-scene-1",
          assetId: "asset-bus-1"
        })
      ])
    );
  });

  it("uses canonical timeline bindings instead of coarse narration readiness", async () => {
    const service = createStoryboardRendererService(createStoryboardRendererDependenciesFixture());

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("ready");
    expect(preflight.subtitleArtifactRefs).toEqual([
      "artifacts/narration/subtitles.srt",
      "artifacts/narration/subtitles.vtt"
    ]);
    expect(preflight.blockingIssues).toEqual([]);
  });

  it.each([
    ["hyperframes", "hyperframes", "tool-unavailable"],
    ["hyperframes doctor", "hyperframes", "tool-unavailable"],
    ["browser", "browser", "browser-unavailable"],
    ["ffmpeg", "ffmpeg", "ffmpeg-unavailable"],
    ["ffprobe", "ffprobe", "ffprobe-unavailable"],
    ["disk", "disk", "insufficient-disk-space"]
  ] as const)("blocks when %s environment check fails", async (_label, dependencyName, expectedCode) => {
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        [dependencyName]: createFakeRenderToolChecker(
          createUnavailableRenderToolCheckResultFixture(
            dependencyName === "browser" ? "hyperframes-browser" : dependencyName,
            {
              code: expectedCode,
              message: `${dependencyName} failed preflight.`
            }
          )
        )
      })
    );

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("blocked");
    expect(preflight.blockingIssues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: expectedCode,
          severity: "blocking"
        })
      ])
    );
    expect(preflight.tools).toEqual(expect.arrayContaining([expect.objectContaining({ status: "unavailable" })]));
  });
});
