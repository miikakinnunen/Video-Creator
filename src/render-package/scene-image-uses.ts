/** Validates package declarations against an injected current assignment snapshot.
 * Upstream adapters own ledger/registry trust; the member validator owns actual byte inspection.
 */
import type { AssetRegistry } from "../assets/index.js";
import type { VisualMaterializationFile } from "../visual-materialization/index.js";
import type { RenderPackageIssue, RenderPackageManifest, RenderPackageSceneImageInput } from "./index.js";

export function validateCurrentSceneImageUses(manifest: RenderPackageManifest, current: readonly RenderPackageSceneImageInput[] | undefined): readonly RenderPackageIssue[] {
  const uses = manifest.sceneImageUses ?? [];
  const issues: RenderPackageIssue[] = [];
  const issue = (sceneId: string, requirementId: string, message: string): RenderPackageIssue => ({
    code: "inconsistent-render-contract", field: "sceneImageUses", recovery: "regenerate-render-package",
    message: `Scene ${sceneId}, requirement ${requirementId}: ${message}. Regenerate the package from current image assignments.`
  });
  if (current === undefined) {
    if (uses.length > 0) issues.push(issue(uses[0].sceneId, uses[0].requirementId, "current image evidence is unavailable"));
    return issues;
  }
  for (const image of current) {
    const matches = uses.filter((u) => u.sceneId === image.sceneId && u.requirementId === image.requirementId);
    const use = matches[0];
    const member = manifest.members.find((m) => m.path === use?.path);
    if (matches.length !== 1 || use.assetId !== image.assetId || use.contentHash !== image.contentHash || use.fit !== image.fit ||
      member?.contentHash !== image.contentHash || member?.byteSize !== image.byteSize || member?.mediaType !== image.mediaType || member?.role !== "frozen-media" ||
      !manifest.frozenMedia.some((f) => f.assetId === image.assetId && f.path === use.path)) {
      issues.push(issue(image.sceneId, image.requirementId, "missing, duplicate or divergent image use, framing or frozen member"));
    }
  }
  for (const use of uses) {
    if (!current.some((image) => image.sceneId === use.sceneId && image.requirementId === use.requirementId)) {
      issues.push(issue(use.sceneId, use.requirementId, "image use has no current assignment"));
    }
  }
  return issues;
}

/** Projects already-validated current ledger/registry evidence without rewriting persisted defaults. */
export function currentSceneImages(ledger: VisualMaterializationFile | undefined, registry: AssetRegistry | undefined): readonly RenderPackageSceneImageInput[] {
  return (ledger?.entries ?? []).flatMap((entry): RenderPackageSceneImageInput[] => {
    if (entry.status !== "fulfilled" || entry.fulfillment.kind !== "registered-asset") return [];
    const asset = registry?.assets[entry.fulfillment.assetId];
    if (asset === undefined || !asset.mediaType?.startsWith("image/")) return [];
    return [{ sceneId: entry.sceneId, requirementId: entry.requirementId, assetId: asset.assetId,
      contentHash: entry.fulfillment.contentHash, sourcePath: asset.reference.path, byteSize: asset.byteSize,
      mediaType: asset.mediaType, fit: entry.fulfillment.presentation?.fit ?? "contain" }];
  }).sort((a, b) => a.sceneId.localeCompare(b.sceneId) || a.requirementId.localeCompare(b.requirementId));
}
