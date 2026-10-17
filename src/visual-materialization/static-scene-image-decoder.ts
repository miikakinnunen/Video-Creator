/** Owns bounded local static-image validation; accepted original bytes are never rewritten.
 * No storage, editorial authority, registry activation or provider credentials live here.
 */
import type sharp from "sharp";

export interface SceneImageLimits {
  readonly maxEncodedBytes: number;
  readonly maxPixels: number;
  readonly maxDimension: number;
  readonly maxFrames: number;
}

export const defaultSceneImageLimits: Readonly<SceneImageLimits> = Object.freeze({
  maxEncodedBytes: 20 * 1024 * 1024, maxPixels: 40_000_000, maxDimension: 16384, maxFrames: 1
});

export type SceneImageRejectionReason = "unsupported" | "animated" | "decode-failed" | "encoded-limit" | "pixel-limit" | "dimension-limit" | "invalid-configuration" | "decoder-unavailable";
export type InspectSceneImageResult =
  | { readonly status: "verified"; readonly mediaType: string; readonly extension: string; readonly width: number; readonly height: number; readonly frames: 1 }
  | { readonly status: "rejected"; readonly reason: SceneImageRejectionReason; readonly message: string };

export interface StaticSceneImageDecoder {
  readonly limits: Readonly<SceneImageLimits>;
  readonly configurationIssue?: Extract<InspectSceneImageResult, { status: "rejected" }>;
  inspect(bytes: Buffer): Promise<InspectSceneImageResult>;
}

export interface StaticSceneImageDecoderOptions {
  readonly limits?: Partial<SceneImageLimits>;
  /** Native capability boundary, loaded lazily so missing sharp cannot break sibling reads. */
  readonly loadSharp?: () => Promise<typeof sharp>;
}

/** Validates configuration on inspection with typed failure, never a signature-only fallback. */
export function createStaticSceneImageDecoder(options: StaticSceneImageDecoderOptions = {}): StaticSceneImageDecoder {
  const limits = Object.freeze({ ...defaultSceneImageLimits, ...options.limits });
  const invalid = Object.entries(limits).find(([key, value]) => !Number.isSafeInteger(value) || value <= 0 || (key === "maxFrames" && value !== 1));
  const configurationIssue = invalid === undefined ? undefined : reject("invalid-configuration", `Configure scene image ${invalid[0]} as a positive safe integer; maxFrames must be 1. Restart with valid image limits.`);
  const loadSharp = options.loadSharp ?? (async () => (await import("sharp")).default);
  return {
    limits,
    configurationIssue,
    async inspect(bytes) {
      if (configurationIssue !== undefined) return configurationIssue;
      if (bytes.length > limits.maxEncodedBytes) return reject("encoded-limit", `Choose an image no larger than ${limits.maxEncodedBytes} encoded bytes.`);
      const format = signature(bytes);
      if (format === undefined) return reject("unsupported", "Choose a static PNG, JPEG or WebP image. Video, SVG and other formats are unsupported.");
      if (format === "png" && hasPngAnimation(bytes)) return reject("animated", "Choose a static image; APNG animation is unsupported.");
      let factory: typeof sharp;
      try { factory = await loadSharp(); }
      catch { return reject("decoder-unavailable", "Image decoder unavailable. Run npm ci including optional native dependencies, then npm rebuild sharp for this platform and restart."); }
      try {
        const image = factory(bytes, { failOn: "warning", limitInputPixels: limits.maxPixels });
        const metadata = await image.metadata();
        if (metadata.format !== format) return reject("decode-failed", "Image signature and decoded format disagree. Choose a complete static image.");
        if ((metadata.pages ?? 1) !== 1 || metadata.delay !== undefined) return reject("animated", "Choose a static image; multiple frames/pages are unsupported.");
        const { width, height } = metadata;
        if (!width || !height) return reject("decode-failed", "Image dimensions could not be verified. Choose a complete image.");
        if (width * height > limits.maxPixels) return reject("pixel-limit", `Choose an image with at most ${limits.maxPixels} decoded pixels.`);
        if (width > limits.maxDimension || height > limits.maxDimension) return reject("dimension-limit", `Choose an image at most ${limits.maxDimension} pixels per dimension.`);
        // Metadata alone does not establish valid pixels. Materialize the entire bounded
        // oriented raster, discard it, and let storage freeze the original encoded bytes.
        const decoded = await image.rotate().raw().toBuffer({ resolveWithObject: true });
        return { status: "verified", mediaType: `image/${format}`, extension: format === "jpeg" ? "jpg" : format, width: decoded.info.width, height: decoded.info.height, frames: 1 };
      } catch (error) {
        if (error instanceof Error && /pixel limit/i.test(error.message)) return reject("pixel-limit", `Choose an image with at most ${limits.maxPixels} decoded pixels.`);
        return reject("decode-failed", "Image could not be fully decoded. Choose a complete, uncorrupted static PNG, JPEG or WebP image.");
      }
    }
  };
}

function reject(reason: SceneImageRejectionReason, message: string): Extract<InspectSceneImageResult, { status: "rejected" }> {
  return { status: "rejected", reason, message };
}

function signature(bytes: Buffer): "png" | "jpeg" | "webp" | undefined {
  if (bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
  return undefined;
}

// libvips can expose only the default PNG frame. Scan actual chunk boundaries,
// not arbitrary payload strings, so valid compressed pixels cannot mimic acTL.
function hasPngAnimation(bytes: Buffer): boolean {
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const length = bytes.readUInt32BE(offset);
    if (bytes.toString("ascii", offset + 4, offset + 8) === "acTL") return true;
    offset += length + 12;
  }
  return false;
}
