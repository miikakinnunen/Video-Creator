/** Verifies pure readiness against current editorial, registry, and file identity. */
import { describe, expect, it } from "vitest";

import {
  createVisualMaterializationInputReader,
  deriveVisualMaterializationReadiness,
  hashVisualCompositionDeclaration,
  hashVisualMaterialization
} from "../../src/index.js";

const now = "2026-07-14T14:00:00.000Z";
const assetHash = `sha256:${"a".repeat(64)}`;
const storyboardHash = `sha256:${"b".repeat(64)}`;

function declaration() {
  return {
    declarationId: "composition-scene-2",
    kind: "typography",
    sourceRefs: [{ sourceId: "source-1" }],
    dataIdentities: ["artifact:research-brief:sha256:data"],
    parameters: { text: "Exact approved wording" }
  } as const;
}

function storyboard() {
  return {
    identity: {
      artifactId: "storyboard",
      artifactVersion: 4,
      artifactHash: storyboardHash,
      approvalId: "approval-storyboard-4",
      approvedAt: now
    },
    requirements: [
      { sceneId: "scene-1", requirementId: "visual-scene-1", kind: "approved-asset" },
      { sceneId: "scene-2", requirementId: "visual-scene-2", kind: "typography-only" }
    ]
  } as const;
}

function registry(overrides: Record<string, unknown> = {}) {
  return {
    schemaVersion: 2,
    projectId: "project-test",
    assets: {
      "asset-1": {
        assetId: "asset-1",
        type: "screenshot",
        reference: { kind: "project-file", path: "assets/media/asset-1.png" },
        contentHash: assetHash,
        byteSize: 4096,
        mediaType: "image/png",
        intendedUsages: [{ sceneId: "scene-1", requirementId: "visual-scene-1" }],
        rightsStatus: "licensed",
        approvalStatus: "approved",
        warnings: [],
        createdAt: now,
        updatedAt: now,
        ...overrides
      }
    },
    createdAt: now,
    updatedAt: now
  } as const;
}

function materialization() {
  const visualDeclaration = declaration();
  const base = {
    schemaVersion: 1,
    projectId: "project-test",
    generator: { service: "visual-materialization", version: "1" },
    storyboard: storyboard().identity,
    entries: [
      {
        sceneId: "scene-1",
        requirementId: "visual-scene-1",
        status: "fulfilled",
        fulfillment: { kind: "registered-asset", assetId: "asset-1", contentHash: assetHash }
      },
      {
        sceneId: "scene-2",
        requirementId: "visual-scene-2",
        status: "fulfilled",
        fulfillment: {
          kind: "composition-generated",
          declaration: visualDeclaration,
          declarationHash: hashVisualCompositionDeclaration(visualDeclaration as never)
        }
      }
    ],
    versionHistory: [],
    createdAt: now,
    updatedAt: now
  } as const;
  const hash = hashVisualMaterialization(base as never);
  return {
    ...base,
    version: {
      version: 1,
      hash,
      artifactRef: "artifacts/visual-materialization/versions/v1.json",
      active: true,
      createdAt: now,
      updatedAt: now
    }
  } as const;
}

function input(overrides: Record<string, unknown> = {}) {
  return {
    materialization: materialization(),
    storyboard: storyboard(),
    registry: registry(),
    assetFiles: [{ assetId: "asset-1", status: "verified", contentHash: assetHash, byteSize: 4096, mediaType: "image/png" }],
    ...overrides
  } as never;
}

describe("visual materialization readiness", () => {
  it("composes layout-free current inputs without a production-timeline dependency", async () => {
    const currentStoryboard = storyboard();
    const currentRegistry = registry();
    const assetFiles = [{ assetId: "asset-1", status: "verified", contentHash: assetHash, byteSize: 4096, mediaType: "image/png" }] as const;
    const reader = createVisualMaterializationInputReader({
      storyboard: { readCurrent: async () => ({ status: "current", value: currentStoryboard }) },
      registry: { readCurrent: async () => ({ status: "current", value: currentRegistry }) },
      assetFiles: { readCurrent: async () => ({ status: "current", value: assetFiles }) }
    });

    expect(await reader.read({ projectId: "project-test" })).toEqual({
      status: "ready",
      value: { storyboard: currentStoryboard, registry: currentRegistry, assetFiles }
    });
  });

  it("aggregates injected current-input blockers deterministically", async () => {
    const issue = { code: "missing-asset-file", message: "asset is missing", assetId: "asset-1" } as const;
    const reader = createVisualMaterializationInputReader({
      storyboard: { readCurrent: async () => ({ status: "current", value: storyboard() }) },
      registry: { readCurrent: async () => ({ status: "blocked", issues: [issue] }) },
      assetFiles: { readCurrent: async () => ({ status: "blocked", issues: [issue] }) }
    });

    expect(await reader.read({ projectId: "project-test" })).toEqual({ status: "blocked", issues: [issue, issue] });
  });

  it("is ready only when storyboard approval, requirements, assets, files, and declarations have exact current identity", () => {
    expect(deriveVisualMaterializationReadiness(input())).toEqual(
      expect.objectContaining({
        status: "ready",
        issues: [],
        warnings: [],
        artifactRef: "artifacts/visual-materialization/active.json"
      })
    );
  });

  it.each([
    ["storyboard version", { artifactVersion: 5 }, "stale-storyboard"],
    ["storyboard hash", { artifactHash: `sha256:${"c".repeat(64)}` }, "stale-storyboard"],
    ["approval identity", { approvalId: "approval-storyboard-5" }, "stale-storyboard-approval"]
  ])("reports stale when current %s differs", (_label, identityChange, code) => {
    const current = storyboard();
    expect(
      deriveVisualMaterializationReadiness(
        input({ storyboard: { ...current, identity: { ...current.identity, ...identityChange } } })
      )
    ).toEqual(expect.objectContaining({ status: "stale", issues: expect.arrayContaining([expect.objectContaining({ code })]) }));
  });

  it("reports changed requirement identity and stale previous ledgers without mutating them", () => {
    const ledger = materialization();
    const current = storyboard();
    const result = deriveVisualMaterializationReadiness(
      input({
        materialization: ledger,
        storyboard: {
          ...current,
          requirements: [current.requirements[0], { ...current.requirements[1], requirementId: "visual-scene-2-v2" }]
        }
      })
    );

    expect(result).toEqual(
      expect.objectContaining({ status: "stale", issues: expect.arrayContaining([expect.objectContaining({ code: "unknown-requirement", sceneId: "scene-2" })]) })
    );
    expect(ledger.entries[1].requirementId).toBe("visual-scene-2");
  });

  it("blocks incomplete fulfillment with exact scene recovery", () => {
    const ledger = materialization();
    expect(
      deriveVisualMaterializationReadiness(
        input({
          materialization: {
            ...ledger,
            entries: ledger.entries.map((entry) =>
              entry.sceneId === "scene-2"
                ? {
                    sceneId: entry.sceneId,
                    requirementId: entry.requirementId,
                    status: "unresolved",
                    issue: { code: "fulfillment-required", message: "Needs a visual", recovery: "resolve-visual-requirement" }
                  }
                : entry
            )
          }
        })
      )
    ).toEqual(
      expect.objectContaining({
        status: "blocked",
        issues: expect.arrayContaining([
          expect.objectContaining({ code: "fulfillment-required", sceneId: "scene-2", requirementId: "visual-scene-2" })
        ])
      })
    );
  });

  it.each([
    ["missing", [{ assetId: "asset-1", status: "missing" }], "missing-asset-file"],
    [
      "tampered",
      [{ assetId: "asset-1", status: "verified", contentHash: `sha256:${"d".repeat(64)}`, byteSize: 4096, mediaType: "image/png" }],
      "asset-file-hash-mismatch"
    ]
  ])("blocks a %s frozen file", (_label, assetFiles, code) => {
    expect(deriveVisualMaterializationReadiness(input({ assetFiles }))).toEqual(
      expect.objectContaining({
        status: "blocked",
        issues: expect.arrayContaining([expect.objectContaining({ code, sceneId: "scene-1", assetId: "asset-1" })])
      })
    );
  });

  it("blocks mismatched registry and composition declaration hashes", () => {
    const ledger = materialization();
    const changedDeclaration = { ...declaration(), parameters: { text: "Changed without rehashing" } };
    const changedEntries = ledger.entries.map((entry) =>
      entry.sceneId === "scene-2"
        ? { ...entry, fulfillment: { ...entry.fulfillment, declaration: changedDeclaration } }
        : entry
    );
    const result = deriveVisualMaterializationReadiness(
      input({ materialization: { ...ledger, entries: changedEntries }, registry: registry({ contentHash: `sha256:${"e".repeat(64)}` }) })
    );

    expect(result).toEqual(
      expect.objectContaining({
        status: "blocked",
        issues: expect.arrayContaining([
          expect.objectContaining({ code: "asset-hash-mismatch", assetId: "asset-1" }),
          expect.objectContaining({ code: "declaration-hash-mismatch", sceneId: "scene-2" })
        ])
      })
    );
  });

  it("keeps rights uncertainty visible and non-blocking", () => {
    const warningRegistry = registry({
      rightsStatus: "unclear",
      approvalStatus: "needs-review",
      warnings: [{ code: "rights-unclear", assetId: "asset-1", message: "Rights need review", severity: "warning" }]
    });

    expect(deriveVisualMaterializationReadiness(input({ registry: warningRegistry }))).toEqual(
      expect.objectContaining({
        status: "ready",
        issues: [],
        warnings: expect.arrayContaining([
          expect.objectContaining({ code: "rights-warning", sceneId: "scene-1", requirementId: "visual-scene-1", assetId: "asset-1" })
        ])
      })
    );
  });

  it("retains composition review-context rights warnings without making a legal judgment", () => {
    const ledger = materialization();
    const entries = ledger.entries.map((entry) =>
      entry.sceneId === "scene-2"
        ? {
            ...entry,
            context: {
              attributionRefs: ["source:source-1"],
              rightsWarningRefs: ["review:source-derived-composition"],
              assumptions: ["No source media bytes are embedded"]
            }
          }
        : entry
    );
    const changed = { ...ledger, entries };
    const contextual = {
      ...changed,
      version: { ...changed.version, hash: hashVisualMaterialization(changed as never) }
    };

    expect(deriveVisualMaterializationReadiness(input({ materialization: contextual }))).toEqual(
      expect.objectContaining({
        status: "ready",
        issues: [],
        warnings: [
          expect.objectContaining({
            code: "rights-warning",
            sceneId: "scene-2",
            requirementId: "visual-scene-2",
            message: expect.stringContaining("no legal judgment is implied")
          })
        ]
      })
    );
  });
});
