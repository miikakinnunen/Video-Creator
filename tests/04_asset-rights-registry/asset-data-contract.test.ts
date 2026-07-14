/**
 * Verifies the public asset registry data contract. These tests do not own
 * persistence or registry service behavior; they protect the shape later
 * service, command, frontend, and renderer callers will consume.
 */
import { describe, expect, it } from "vitest";

import {
  approvalStatuses,
  assetRegistrySchemaVersion,
  assetTypes,
  rightsStatuses,
  warningCodes
} from "../../src/assets/index.js";
import type {
  ApprovalStatus,
  AssetRecord,
  AssetReference,
  AssetRegistry,
  AssetType,
  RightsStatus,
  UsageCheckResult,
  WarningCode
} from "../../src/assets/index.js";

describe("asset data contract", () => {
  it("represents asset records, references, statuses, warnings, and usage check results", () => {
    const assetType: AssetType = "official-source-clip";
    const rightsStatus: RightsStatus = "rights-sensitive";
    const approvalStatus: ApprovalStatus = "needs-review";
    const warningCode: WarningCode = "rights-sensitive";
    const reference: AssetReference = {
      kind: "project-file",
      path: "assets/clips/source-clip.mp4"
    };
    const record: AssetRecord = {
      assetId: "asset-1",
      type: assetType,
      reference,
      contentHash: `sha256:${"a".repeat(64)}`,
      byteSize: 8_192,
      mediaType: "video/mp4",
      intendedUsages: [{ sceneId: "scene-1", requirementId: "visual-scene-1" }],
      sourceReference: {
        sourceId: "source-1",
        url: "https://example.com/watch"
      },
      attribution: {
        text: "Example Publisher",
        url: "https://example.com/watch",
        license: "Rights reserved"
      },
      rightsStatus,
      rightsNotes: "Short clip needs human review.",
      approvalStatus,
      clipLengthSeconds: 12.5,
      warnings: [
        {
          code: warningCode,
          assetId: "asset-1",
          message: "Official-source clip remains rights-sensitive.",
          severity: "warning"
        }
      ],
      createdAt: "2026-06-28T12:00:00.000Z",
      updatedAt: "2026-06-28T12:00:00.000Z"
    };
    const registry: AssetRegistry = {
      schemaVersion: 2,
      projectId: "project-test",
      assets: {
        [record.assetId]: record
      },
      createdAt: "2026-06-28T12:00:00.000Z",
      updatedAt: "2026-06-28T12:00:00.000Z"
    };
    const usage: UsageCheckResult = {
      blockingIssues: [
        {
          code: "missing-asset",
          assetId: "missing-asset",
          message: "Required asset is missing from the registry."
        }
      ],
      warnings: record.warnings
    };

    expect(assetRegistrySchemaVersion).toBe(2);
    expect(assetTypes).toEqual([
      "screenshot",
      "uploaded-asset",
      "source-page-capture",
      "generated-visual",
      "stock-open-license-media",
      "user-provided-clip",
      "official-source-clip"
    ]);
    expect(rightsStatuses).toEqual(["unknown", "unclear", "licensed", "user-provided", "rights-sensitive"]);
    expect(approvalStatuses).toEqual(["needs-review", "approved", "manual-fair-use-candidate"]);
    expect(warningCodes).toEqual(["rights-unclear", "rights-sensitive", "unapproved", "missing-reference"]);
    expect(registry.assets["asset-1"]).toEqual(record);
    expect(usage.warnings).toEqual(record.warnings);
  });
});
