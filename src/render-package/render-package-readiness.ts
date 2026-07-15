/**
 * Purely derives package readiness from already-read immutable inputs. It does
 * not read files/services, alter package members, or update active state.
 */
import type {
  RenderPackageCurrentInputs,
  RenderPackageIssue,
  RenderPackageReadinessResult,
  RenderPackageUpstreamIdentities
} from "./index.js";

/** Derives ready, stale, or blocked while retaining exact identity evidence. */
export function deriveRenderPackageReadiness(
  input: RenderPackageCurrentInputs
): RenderPackageReadinessResult {
  if (!input.memberValidation.valid) {
    return {
      status: "blocked",
      identity: input.identity,
      issues: input.memberValidation.issues,
      warnings: input.manifest.warnings
    };
  }

  const staleIssues = compareUpstream(input.manifest.upstream, input.currentUpstream);
  if (staleIssues.length > 0) {
    return {
      status: "stale",
      identity: input.identity,
      manifest: input.manifest,
      issues: staleIssues,
      warnings: input.manifest.warnings
    };
  }

  return {
    status: "ready",
    identity: input.identity,
    manifest: input.manifest,
    members: input.memberValidation.members,
    warnings: input.manifest.warnings,
    issues: []
  };
}

function compareUpstream(
  bound: RenderPackageUpstreamIdentities,
  current: RenderPackageUpstreamIdentities
): RenderPackageIssue[] {
  const issues: RenderPackageIssue[] = [];
  for (const upstream of [
    "storyboardApproval",
    "productionTimeline",
    "narration",
    "captions",
    "visualMaterialization",
    "assetRegistry"
  ] as const) {
    const expectedIdentity = formatIdentity(bound[upstream]);
    const actualIdentity = formatIdentity(current[upstream]);
    if (expectedIdentity !== actualIdentity) {
      issues.push({
        code: "stale-upstream-input",
        upstream,
        expectedIdentity,
        actualIdentity,
        message: `Current ${upstream} identity differs from the package-bound identity`,
        recovery: "refresh-upstream-inputs"
      });
    }
  }
  return issues;
}

function formatIdentity(identity: RenderPackageUpstreamIdentities[keyof RenderPackageUpstreamIdentities]): string {
  const parts = [
    `${identity.artifactId}@${identity.artifactVersion}`,
    identity.artifactHash
  ];
  if ("approvalId" in identity) parts.push(identity.approvalId, identity.approvedAt);
  if ("durationMs" in identity) parts.push(`durationMs:${identity.durationMs}`);
  return parts.join("|");
}

