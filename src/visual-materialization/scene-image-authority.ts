/** Server-issued optimistic identities. These guard saved state, never establish media bytes. */
import { hashAssetRegistry } from "../assets/asset-registry.js";
import { hashText } from "../schemas/manifest-serialization.js";
import type { VisualMaterializationRequirementIdentity, VisualMaterializationStoryboardIdentity } from "./index.js";
import type { ReadVisualMaterializationIntakeResult } from "./visual-media-candidate-intake-service.js";
import { hashVisualMaterialization } from "./visual-materialization.js";

export interface SceneImageExpected {
  readonly storyboard: VisualMaterializationStoryboardIdentity;
  readonly registryHash: string | "absent";
  readonly materializationHash: string | "absent";
  readonly previousFulfillmentHash: string | "absent";
}

/** Includes every presentation/declaration field, independent of JSON property order. */
export function createSceneImageExpectedIdentity(
  current: Extract<ReadVisualMaterializationIntakeResult, { status: "ready" }>,
  target: VisualMaterializationRequirementIdentity
): SceneImageExpected {
  const entry = current.materialization?.entries.find(item => item.sceneId === target.sceneId && item.requirementId === target.requirementId);
  return {
    storyboard: current.storyboard.identity,
    registryHash: current.registryHash ?? hashAssetRegistry(current.registry),
    materializationHash: current.materialization === undefined ? "absent" : hashVisualMaterialization(current.materialization),
    previousFulfillmentHash: entry?.status === "fulfilled" ? hashText(canonicalIdentity(entry.fulfillment)) : "absent"
  };
}

export function canonicalIdentity(value: unknown): string {
  return JSON.stringify(canonical(value));
}

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => [key, canonical(item)]));
}

export function sceneImageConflict() {
  return { status: "blocked" as const, issues: [{ code: "materialization-conflict" as const, message: "Saved scene state changed or expected state is missing. Refresh the storyboard, review the current visual assignment, and retry. Newer saved state was preserved.", recovery: "retry-materialization-save" as const }] };
}
