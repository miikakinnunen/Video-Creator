/** Owns production pacing configuration and its identity; does not inspect or mutate media. */
import { hashText } from "../schemas/manifest-serialization.js";
import type { ProductionTimelineIssue } from "./index.js";

export interface ScenePacingPolicy {
  readonly algorithmVersion: 1 | 2 | 3 | 5;
  /** Target total usable silence, including natural source silence, in seconds. */
  readonly scenePauseSeconds: number;
  /** Requested incoming visual lead-in; planning caps it at half the actual gap. */
  readonly sceneVisualLeadInSeconds: number;
}

export const defaultScenePacingPolicy: Readonly<ScenePacingPolicy> = Object.freeze({
  algorithmVersion: 3, scenePauseSeconds: 1, sceneVisualLeadInSeconds: 0.4
});

/** Current production publication uses recovery-v2. Legacy pure planners retain
 * their literal version-3 default until called with recovery dependencies. */
export function productionScenePacingPolicy(policy: ScenePacingPolicy = defaultScenePacingPolicy): ScenePacingPolicy {
  return { ...policy, algorithmVersion: 5 };
}

export type ScenePacingPolicyOverride = Partial<Pick<ScenePacingPolicy, "scenePauseSeconds" | "sceneVisualLeadInSeconds">>;
export type ResolveScenePacingPolicyResult =
  | { readonly status: "resolved"; readonly policy: ScenePacingPolicy; readonly hash: string }
  | { readonly status: "blocked"; readonly issues: readonly ProductionTimelineIssue[] };

/** Validates effective values before any production side effects. Overrides do not mutate defaults. */
export function resolveScenePacingPolicy(override: ScenePacingPolicyOverride = {}, algorithmVersion: 1 | 2 | 3 | 5 = defaultScenePacingPolicy.algorithmVersion): ResolveScenePacingPolicyResult {
  const policy = { ...defaultScenePacingPolicy, ...override, algorithmVersion };
  const issues: ProductionTimelineIssue[] = [];
  if (typeof policy.scenePauseSeconds !== "number" || !Number.isFinite(policy.scenePauseSeconds) || policy.scenePauseSeconds <= 0) {
    issues.push({ code: "invalid-pacing-policy", field: "scenePauseSeconds", message: "Set scenePauseSeconds to a finite positive number in the production pacing policy, then regenerate the timeline." });
  }
  if (typeof policy.sceneVisualLeadInSeconds !== "number" || !Number.isFinite(policy.sceneVisualLeadInSeconds) || policy.sceneVisualLeadInSeconds < 0) {
    issues.push({ code: "invalid-pacing-policy", field: "sceneVisualLeadInSeconds", message: "Set sceneVisualLeadInSeconds to a finite nonnegative number in the production pacing policy, then regenerate the timeline." });
  }
  return issues.length > 0 ? { status: "blocked", issues } : {
    status: "resolved", policy,
    hash: hashScenePacingPolicy(policy)
  };
}

export function hashScenePacingPolicy(policy: Omit<ScenePacingPolicy, "algorithmVersion"> & { readonly algorithmVersion: number }): string {
  return hashText(JSON.stringify([policy.algorithmVersion, policy.scenePauseSeconds, policy.sceneVisualLeadInSeconds]));
}
