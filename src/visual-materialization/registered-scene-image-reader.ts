/** Reads only contained project-owned registered image bytes. Verification and
 * full decoding precede serving; accepted EXIF/original bytes stay unchanged. */
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import type { AssetRightsRegistryService } from "../assets/asset-rights-registry-service.js";
import type { AssetRecord } from "../assets/index.js";
import { containedProjectFile } from "../filesystem/contained-project-files.js";
import type { VisualMaterializationProjectLocator } from "./materialization-persistence.js";
import { createStaticSceneImageDecoder, type StaticSceneImageDecoderOptions } from "./static-scene-image-decoder.js";
import type { SceneImageIssueDto } from "../shared/scene-image-contracts.js";

export type ReadRegisteredSceneImageResult =
  | { readonly status: "verified"; readonly bytes: Buffer; readonly asset: AssetRecord; readonly mediaType: string; readonly width: number; readonly height: number }
  | { readonly status: "not-found" | "blocked" | "unavailable"; readonly issues: readonly SceneImageIssueDto[] };

export function createRegisteredSceneImageReader(dependencies: { readonly projectLocator: VisualMaterializationProjectLocator; readonly assets: Pick<AssetRightsRegistryService, "inspectAssetRegistry">; readonly sceneImageOptions?: StaticSceneImageDecoderOptions }) {
  const decoder = createStaticSceneImageDecoder(dependencies.sceneImageOptions);
  const failure = (status: "not-found" | "blocked" | "unavailable", message: string): ReadRegisteredSceneImageResult => ({ status, issues: [{ code: "registered-image-unavailable", message, recovery: "Restore the exact registered image and contained storage, then refresh; replace explicitly if the image should change." }] });
  return { async read(input: { readonly projectId: string; readonly assetId: string }): Promise<ReadRegisteredSceneImageResult> {
    if (decoder.configurationIssue !== undefined) return failure("unavailable", decoder.configurationIssue.message);
    try {
      const [located, registry] = await Promise.all([dependencies.projectLocator.resolve(input), dependencies.assets.inspectAssetRegistry(input)]);
      if (located.status !== "ready" || registry.status === "missing") return failure("not-found", "This project's registered image is unavailable. Restore the project/registry and refresh.");
      if (registry.status !== "ready") return failure("blocked", "Restore this project's valid registered image metadata and refresh.");
      const asset = registry.registry.assets[input.assetId];
      if (asset === undefined) return failure("not-found", "Image ID is not registered in this project. Refresh and choose this project's assigned image.");
      if (asset.mediaType !== "image/png" && asset.mediaType !== "image/jpeg" && asset.mediaType !== "image/webp") return failure("blocked", "Choose a registered static PNG, JPEG or WebP image; video and other formats cannot be previewed here.");
      if (asset.byteSize > decoder.limits.maxEncodedBytes) return failure("blocked", "Registered image exceeds the configured byte limit. Review image limits or replace it explicitly.");
      const path = await containedProjectFile(located.projectPath, asset.reference.path);
      const stream = createReadStream(path);
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of stream) {
        size += chunk.length;
        if (size > decoder.limits.maxEncodedBytes) { stream.destroy(); return failure("blocked", "Registered image exceeds its byte limit. Restore the registered bytes and refresh."); }
        chunks.push(chunk);
      }
      const bytes = Buffer.concat(chunks, size);
      if (size !== asset.byteSize || `sha256:${createHash("sha256").update(bytes).digest("hex")}` !== asset.contentHash) return failure("blocked", "Registered image bytes changed. Restore the exact registered image or replace it explicitly, then refresh.");
      const decoded = await decoder.inspect(bytes);
      if (decoded.status === "rejected") return failure(decoded.reason === "decoder-unavailable" || decoded.reason === "invalid-configuration" ? "unavailable" : "blocked", decoded.message);
      if (decoded.mediaType !== asset.mediaType) return failure("blocked", "Registered MIME differs from inspected image bytes. Restore correct registered evidence and refresh.");
      return { status: "verified", bytes, asset, mediaType: decoded.mediaType, width: decoded.width, height: decoded.height };
    } catch { return failure("blocked", "Registered image bytes are missing, unreadable or unsafe. Restore the exact image in contained storage without symbolic links and refresh."); }
  } };
}
