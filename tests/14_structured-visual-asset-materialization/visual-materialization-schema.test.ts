/**
 * Defines the public schema-1 visual-materialization behavior. Persistence,
 * current-input reconciliation, and file inspection are exercised separately.
 */
import { describe, expect, it } from "vitest";

import {
  hashVisualMaterialization,
  serializeVisualMaterialization,
  validateVisualMaterialization
} from "../../src/index.js";

const now = "2026-07-14T12:00:00.000Z";
const assetHash = `sha256:${"a".repeat(64)}`;
const declarationHash = `sha256:${"b".repeat(64)}`;
const expectedRequirements = [
  { sceneId: "scene-1", requirementId: "visual-scene-1" },
  { sceneId: "scene-2", requirementId: "visual-scene-2" },
  { sceneId: "scene-3", requirementId: "visual-scene-3" },
  { sceneId: "scene-4", requirementId: "visual-scene-4" }
] as const;

function materialization() {
  return {
    schemaVersion: 1,
    projectId: "project-test",
    generator: { service: "visual-materialization", version: "1" },
    storyboard: {
      artifactId: "storyboard",
      artifactVersion: 4,
      artifactHash: `sha256:${"c".repeat(64)}`,
      approvalId: "approval-storyboard-4",
      approvedAt: now
    },
    entries: [
      {
        sceneId: "scene-1",
        requirementId: "visual-scene-1",
        status: "fulfilled",
        fulfillment: {
          kind: "registered-asset",
          assetId: "asset-1",
          contentHash: assetHash
        },
        context: {
          attributionRefs: ["asset:asset-1:attribution"],
          rightsWarningRefs: ["asset:asset-1:rights"],
          assumptions: ["Crop remains readable at delivery resolution"]
        }
      },
      {
        sceneId: "scene-2",
        requirementId: "visual-scene-2",
        status: "fulfilled",
        fulfillment: {
          kind: "composition-generated",
          declaration: {
            declarationId: "composition-scene-2",
            kind: "typography",
            sourceRefs: [{ sourceId: "source-1" }],
            dataIdentities: ["artifact:research-brief:sha256:data"],
            parameters: { text: "Exact approved wording", align: "center" }
          },
          declarationHash
        }
      },
      {
        sceneId: "scene-3",
        requirementId: "visual-scene-3",
        status: "unresolved",
        issue: {
          code: "fulfillment-required",
          message: "A frozen asset or composition declaration is required",
          recovery: "resolve-visual-requirement"
        }
      },
      {
        sceneId: "scene-4",
        requirementId: "visual-scene-4",
        status: "failed",
        issue: {
          code: "candidate-inspection-failed",
          message: "The supplied media candidate could not be inspected",
          recovery: "supply-readable-media"
        }
      }
    ],
    versionHistory: [],
    createdAt: now,
    updatedAt: now
  } as const;
}

describe("visual materialization schema", () => {
  it("accepts exact registered-asset and composition-generated fulfillment while preserving unresolved and failed entries", () => {
    const ledger = materialization();

    expect(validateVisualMaterialization(ledger, { expectedRequirements })).toEqual({
      valid: true,
      materialization: ledger,
      issues: []
    });
  });

  it("requires generator identity and validates entry review context", () => {
    const ledger = materialization();
    const { generator: _generator, ...missingGenerator } = ledger;
    expect(validateVisualMaterialization(missingGenerator, { expectedRequirements })).toEqual(
      expect.objectContaining({ valid: false, issues: expect.arrayContaining([expect.objectContaining({ code: "malformed-field", field: "generator" })]) })
    );
    expect(
      validateVisualMaterialization(
        {
          ...ledger,
          entries: ledger.entries.map((entry) =>
            entry.sceneId === "scene-1"
              ? {
                  ...entry,
                  context: {
                    ...("context" in entry ? entry.context : { attributionRefs: [], rightsWarningRefs: [], assumptions: [] }),
                    assumptions: [""]
                  }
                }
              : entry
          )
        },
        { expectedRequirements }
      )
    ).toEqual(
      expect.objectContaining({ valid: false, issues: expect.arrayContaining([expect.objectContaining({ code: "malformed-field", field: "entries.0.context.assumptions" })]) })
    );
  });

  it("serializes deterministically and hashes only meaningful visual identity", () => {
    const ledger = materialization();
    const reordered = { ...ledger, entries: [...ledger.entries].reverse() };

    expect(serializeVisualMaterialization(ledger as never)).toBe(serializeVisualMaterialization(reordered as never));
    expect(hashVisualMaterialization(ledger as never)).toBe(
      hashVisualMaterialization({ ...reordered, updatedAt: "2026-07-14T13:00:00.000Z" } as never)
    );
    expect(hashVisualMaterialization(ledger as never)).toMatch(/^sha256:[a-f0-9]{64}$/u);
    expect(
      hashVisualMaterialization({
        ...ledger,
        entries: ledger.entries.map((entry) =>
          entry.sceneId === "scene-1"
            ? { ...entry, fulfillment: { ...entry.fulfillment, contentHash: `sha256:${"d".repeat(64)}` } }
            : entry
        )
      } as never)
    ).not.toBe(hashVisualMaterialization(ledger as never));
  });

  it("rejects omitted and unknown scene coverage", () => {
    const ledger = materialization();
    expect(validateVisualMaterialization({ ...ledger, entries: ledger.entries.slice(0, 3) }, { expectedRequirements })).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([expect.objectContaining({ code: "incomplete-scene-coverage", sceneId: "scene-4" })])
      })
    );
    expect(
      validateVisualMaterialization(
        {
          ...ledger,
          entries: [
            ...ledger.entries.slice(0, 3),
            { ...ledger.entries[3], sceneId: "scene-unknown", requirementId: "visual-unknown" }
          ]
        },
        { expectedRequirements }
      )
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([expect.objectContaining({ code: "unknown-requirement", sceneId: "scene-unknown" })])
      })
    );
  });

  it.each([
    ["scene", { sceneId: "scene-1", requirementId: "visual-duplicate" }, "duplicate-scene-id"],
    ["requirement", { sceneId: "scene-duplicate", requirementId: "visual-scene-1" }, "duplicate-requirement-id"]
  ])("rejects duplicate %s identity", (_label, duplicate, issueCode) => {
    const ledger = materialization();

    expect(
      validateVisualMaterialization(
        { ...ledger, entries: [...ledger.entries, { ...ledger.entries[0], ...duplicate }] },
        { expectedRequirements: [...expectedRequirements, duplicate] }
      )
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([expect.objectContaining({ code: issueCode })])
      })
    );
  });

  it.each([
    ["registered asset hash", { ...materialization().entries[0], fulfillment: { kind: "registered-asset", assetId: "asset-1", contentHash: "not-a-hash" } }],
    [
      "composition declaration hash",
      { ...materialization().entries[1], fulfillment: { ...materialization().entries[1].fulfillment, declarationHash: "not-a-hash" } }
    ],
    ["unresolved issue", { sceneId: "scene-3", requirementId: "visual-scene-3", status: "unresolved" }],
    ["failed issue", { sceneId: "scene-4", requirementId: "visual-scene-4", status: "failed" }]
  ])("rejects malformed %s", (_label, replacement) => {
    const ledger = materialization();

    expect(
      validateVisualMaterialization(
        { ...ledger, entries: ledger.entries.map((entry) => (entry.sceneId === replacement.sceneId ? replacement : entry)) },
        { expectedRequirements }
      )
    ).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([expect.objectContaining({ code: "malformed-field", sceneId: replacement.sceneId })])
      })
    );
  });
});
