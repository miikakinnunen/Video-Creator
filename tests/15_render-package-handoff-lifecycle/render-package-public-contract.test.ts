/** Guards the package-root import surface used by commands and later phases. */
import { describe, expect, it } from "vitest";

import {
  renderPackageIssueCodes,
  renderPackageMemberRoles,
  renderPackageReadinessStatuses,
  renderPackageRecoveryActions,
  renderPackageSchemaId,
  renderPackageSchemaVersion,
  type RenderPackageManifest,
  type RenderPackageReadinessResult
} from "../../src/index.js";

function acceptsPublicContract(_manifest: RenderPackageManifest, _readiness: RenderPackageReadinessResult): void {}

describe("render-package public contract", () => {
  it("exports the stable schema, member, issue, recovery, and readiness discriminants", () => {
    expect(renderPackageSchemaId).toBe("video-render-package.v1");
    expect(renderPackageSchemaVersion).toBe(1);
    expect(renderPackageMemberRoles).toContain("composition-entrypoint");
    expect(renderPackageIssueCodes).toContain("stale-upstream-input");
    expect(renderPackageRecoveryActions).toContain("regenerate-render-package");
    expect(renderPackageReadinessStatuses).toEqual(["ready", "stale", "blocked"]);
    expect(acceptsPublicContract).toBeTypeOf("function");
  });
});
