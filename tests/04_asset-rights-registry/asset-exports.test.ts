/**
 * Verifies the package-level asset exports. These tests do not cover asset
 * behavior; they protect the public import surface later frontend, renderer,
 * and command callers will use.
 */
import { describe, expect, it } from "vitest";

import {
  approvalStatuses,
  assetRegistrySchemaVersion,
  assetTypes,
  blockingIssueCodes,
  createAssetRightsRegistryService,
  hashAssetRegistry,
  rightsStatuses,
  runAssetCommand,
  serializeAssetRegistry,
  validateAssetRegistry,
  warningCodes
} from "../../src/index.js";
import type {
  AssetCommandResult,
  AssetRecord,
  AssetRegistry,
  AssetRightsRegistryService,
  AssetType,
  RegisterAssetResult
} from "../../src/index.js";

describe("asset exports", () => {
  it("exports asset commands, service factory, registry helpers, constants, and public types", () => {
    const record: AssetRecord = {
      assetId: "asset-export",
      type: "screenshot",
      reference: {
        kind: "project-file",
        path: "assets/screenshots/export.png"
      },
      contentHash: `sha256:${"a".repeat(64)}`,
      byteSize: 2_048,
      mediaType: "image/png",
      intendedUsages: [{ sceneId: "scene-1", requirementId: "visual-scene-1" }],
      rightsStatus: "unknown",
      approvalStatus: "needs-review",
      warnings: [],
      createdAt: "2026-06-28T12:00:00.000Z",
      updatedAt: "2026-06-28T12:00:00.000Z"
    };
    const registry: AssetRegistry = {
      schemaVersion: assetRegistrySchemaVersion,
      projectId: "project-export",
      assets: {
        [record.assetId]: record
      },
      createdAt: "2026-06-28T12:00:00.000Z",
      updatedAt: "2026-06-28T12:00:00.000Z"
    };
    const typeCheck: AssetType = "screenshot";
    const resultCheck: RegisterAssetResult = {
      status: "registered",
      asset: record,
      registry
    };
    const commandResultCheck: AssetCommandResult = {
      ok: true,
      code: "asset-exported"
    };
    const serviceCheck: AssetRightsRegistryService = createAssetRightsRegistryService({
      createId: () => "asset-export",
      now: () => "2026-06-28T12:00:00.000Z",
      workspace: {
        capability: "project-workspace-manifest"
      },
      fileReferences: {
        exists: async () => true
      }
    });

    expect(typeCheck).toBe("screenshot");
    expect(resultCheck.status).toBe("registered");
    expect(commandResultCheck.ok).toBe(true);
    expect(serviceCheck.capability).toBe("asset-rights-registry");
    expect(typeof runAssetCommand).toBe("function");
    expect(typeof serializeAssetRegistry).toBe("function");
    expect(typeof hashAssetRegistry).toBe("function");
    expect(typeof validateAssetRegistry).toBe("function");
    expect(assetTypes).toContain("official-source-clip");
    expect(rightsStatuses).toContain("rights-sensitive");
    expect(approvalStatuses).toContain("manual-fair-use-candidate");
    expect(warningCodes).toEqual(["rights-unclear", "rights-sensitive", "unapproved", "missing-reference"]);
    expect(blockingIssueCodes).toEqual(["missing-asset"]);
  });
});
