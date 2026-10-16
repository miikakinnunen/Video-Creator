/** Owns image-specific intent checks; callers retain byte decoding and persistence ownership. */
import type { AssetRecord } from "../assets/index.js";
import type { ImagePresentation, VisualMaterializationIssue } from "./index.js";
import type { VisualMaterializationStoryboardRequirementInput } from "./materialization-input-reader.js";

export function isImagePresentation(value: unknown): value is ImagePresentation {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const object = value as Record<string, unknown>;
  return Object.keys(object).length === 1 && (object.fit === "contain" || object.fit === "cover");
}

/** Rejects image use that would change approved intent or detach required provenance. */
export function imageRequirementIssue(
  requirement: VisualMaterializationStoryboardRequirementInput,
  asset: Pick<AssetRecord, "assetId" | "type" | "sourceReference" | "mediaType">
): VisualMaterializationIssue | undefined {
  let message: string | undefined;
  if (!["image/png", "image/jpeg", "image/webp"].includes(asset.mediaType ?? "") ||
      asset.type === "user-provided-clip" || asset.type === "official-source-clip") {
    message = "Attach a static PNG, JPEG or WebP image using image metadata; video intake is not supported.";
  } else if (requirement.kind === "source-capture") {
    const definition = requirement.definition;
    if (definition?.kind !== "source-capture" || definition.requirementId !== requirement.requirementId ||
        !definition.sourceRefs.some(source => source.sourceId === asset.sourceReference?.sourceId)) {
      message = "Image source linkage must match a source in the approved source-capture requirement. Refresh its source evidence.";
    }
  } else if (requirement.kind === "approved-asset") {
    const definition = requirement.definition;
    if (definition?.kind !== "approved-asset" || definition.requirementId !== requirement.requirementId || definition.assetId !== asset.assetId) {
      message = "Attach the exact approved asset identity or explicitly edit and reapprove the visual intent.";
    }
  } else if (requirement.kind !== "supplied-image") {
    message = "Use Change visual to image and approve the updated storyboard before attaching an image to this requirement.";
  }
  return message === undefined ? undefined : {
    code: "image-requirement-mismatch", sceneId: requirement.sceneId, requirementId: requirement.requirementId,
    message, recovery: "resolve-visual-requirement"
  };
}
