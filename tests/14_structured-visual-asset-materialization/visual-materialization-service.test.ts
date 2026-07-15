/** Verifies service orchestration without exposing project storage layout. */
import { describe, expect, it } from "vitest";

import {
  createVisualMaterializationService,
  hashVisualCompositionDeclaration,
  type VisualMaterializationFile
} from "../../src/index.js";

const now = "2026-07-14T16:00:00.000Z";
const storyboard = {
  identity: {
    artifactId: "storyboard",
    artifactVersion: 4,
    artifactHash: `sha256:${"a".repeat(64)}`,
    approvalId: "approval-storyboard-4",
    approvedAt: now
  },
  requirements: [
    { sceneId: "scene-1", requirementId: "visual-scene-1", kind: "approved-asset" },
    { sceneId: "scene-2", requirementId: "visual-scene-2", kind: "typography-only" }
  ]
} as const;

function createHarness() {
  let active: VisualMaterializationFile | undefined;
  const service = createVisualMaterializationService({
    now: () => now,
    inputReader: {
      read: async () => ({
        status: "ready",
        value: {
          storyboard,
          registry: { schemaVersion: 2, projectId: "project-test", assets: {}, createdAt: now, updatedAt: now },
          assetFiles: []
        }
      })
    },
    persistence: {
      read: async () => (active === undefined ? { status: "missing" } : { status: "current", materialization: active }),
      save: async ({ materialization }) => {
        active = materialization;
        return { status: "saved", materialization };
      }
    }
  });
  return { service, active: () => active };
}

describe("visual materialization service", () => {
  it("records a hashed composition declaration and leaves other current requirements explicitly unresolved", async () => {
    const { service, active } = createHarness();
    const declaration = {
      declarationId: "composition-scene-2",
      kind: "typography",
      sourceRefs: [],
      dataIdentities: [],
      parameters: { text: "Approved title" }
    } as const;
    const context = {
      attributionRefs: ["source:source-1"],
      rightsWarningRefs: ["review:source-derived-composition"],
      assumptions: ["No source media bytes are embedded"]
    } as const;

    expect(
      await service.recordCompositionDeclaration({
        projectId: "project-test",
        sceneId: "scene-2",
        requirementId: "visual-scene-2",
        declaration,
        context
      })
    ).toEqual(expect.objectContaining({ status: "saved" }));
    expect(active()?.entries).toEqual([
      expect.objectContaining({ sceneId: "scene-1", requirementId: "visual-scene-1", status: "unresolved" }),
      expect.objectContaining({
        sceneId: "scene-2",
        requirementId: "visual-scene-2",
        status: "fulfilled",
        fulfillment: expect.objectContaining({
          kind: "composition-generated",
          declaration,
          declarationHash: hashVisualCompositionDeclaration(declaration)
        }),
        context
      })
    ]);
  });

  it("records unresolved and failed state through the same current requirement boundary", async () => {
    const { service, active } = createHarness();
    await service.recordUnresolved({
      projectId: "project-test",
      sceneId: "scene-1",
      requirementId: "visual-scene-1",
      message: "Select a frozen asset"
    });
    await service.recordFailure({
      projectId: "project-test",
      sceneId: "scene-1",
      requirementId: "visual-scene-1",
      code: "candidate-inspection-failed",
      message: "Candidate could not be inspected",
      recovery: "supply-readable-media"
    });

    expect(active()?.entries[0]).toEqual(
      expect.objectContaining({
        status: "failed",
        issue: expect.objectContaining({ code: "candidate-inspection-failed", recovery: "supply-readable-media" })
      })
    );
    expect(await service.readState({ projectId: "project-test" })).toEqual(
      expect.objectContaining({
        status: "blocked",
        issues: expect.arrayContaining([expect.objectContaining({ code: "candidate-inspection-failed", sceneId: "scene-1" })])
      })
    );
  });

  it("rejects unknown requirement identity and invalid composition use before persistence", async () => {
    const { service, active } = createHarness();
    const declaration = {
      declarationId: "composition-scene-1",
      kind: "typography",
      sourceRefs: [],
      dataIdentities: [],
      parameters: { text: "Not valid for approved-asset" }
    } as const;

    expect(
      await service.recordUnresolved({
        projectId: "project-test",
        sceneId: "scene-unknown",
        requirementId: "visual-unknown",
        message: "Unknown"
      })
    ).toEqual(expect.objectContaining({ status: "invalid", issues: expect.arrayContaining([expect.objectContaining({ code: "unknown-requirement" })]) }));
    expect(
      await service.recordCompositionDeclaration({
        projectId: "project-test",
        sceneId: "scene-1",
        requirementId: "visual-scene-1",
        declaration
      })
    ).toEqual(
      expect.objectContaining({ status: "invalid", issues: expect.arrayContaining([expect.objectContaining({ code: "invalid-composition-declaration" })]) })
    );
    expect(active()).toBeUndefined();
  });

  it("validates proposed state against current complete requirement coverage", async () => {
    const { service } = createHarness();
    const proposed = {
      schemaVersion: 1,
      projectId: "project-test",
      generator: { service: "visual-materialization", version: "1" },
      storyboard: storyboard.identity,
      entries: [],
      versionHistory: [],
      createdAt: now,
      updatedAt: now
    } as const;

    expect(await service.validate({ projectId: "project-test", materialization: proposed })).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({ code: "incomplete-scene-coverage", sceneId: "scene-1" }),
          expect.objectContaining({ code: "incomplete-scene-coverage", sceneId: "scene-2" })
        ])
      })
    );
  });
});
