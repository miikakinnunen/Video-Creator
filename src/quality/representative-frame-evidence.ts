/**
 * Owns deterministic, layout-free representative-frame planning and byte
 * inspection. Process execution and durable frame storage are separate
 * injected boundaries.
 */
import { createHash } from "node:crypto";

import type { RenderPackageQualityReviewPoint } from "../render-package/index.js";
import type {
  QualityEvidenceMember,
  QualityFinding,
  QualityRepresentativeFrame
} from "./index.js";

export interface QualityRepresentativeFramePlan {
  readonly frameId: string;
  readonly reviewPointId: string;
  readonly timestampMs: number;
  readonly sceneId: string;
  readonly visualRequirementId: string;
  readonly role: string;
}

export type InspectRepresentativeFrameEvidenceResult =
  | {
      readonly status: "reviewable";
      readonly frame: QualityRepresentativeFrame;
      readonly evidenceMember: QualityEvidenceMember;
    }
  | { readonly status: "blocked"; readonly findings: readonly QualityFinding[] };

export interface RepresentativeFrameHashClassification {
  readonly status: "matched" | "changed";
  readonly reviewRequired: boolean;
  readonly acceptedHash: string;
  readonly currentHash: string;
}

/** Uses canonical timeline-relative review points without input-order drift. */
export function planRepresentativeFrames(
  reviewPoints: readonly RenderPackageQualityReviewPoint[]
): readonly QualityRepresentativeFramePlan[] {
  return [...reviewPoints]
    .sort((left, right) => left.timestampMs - right.timestampMs || left.reviewPointId.localeCompare(right.reviewPointId))
    .map((point) => ({
      frameId: `frame:${point.reviewPointId}`,
      reviewPointId: point.reviewPointId,
      timestampMs: point.timestampMs,
      sceneId: point.sceneId,
      visualRequirementId: point.visualRequirementId,
      role: point.role
    }));
}

/** Validates captured bytes and returns evidence without exposing a file path. */
export function inspectRepresentativeFrameEvidence(input: {
  readonly plan: QualityRepresentativeFramePlan;
  readonly pngBytes: Uint8Array | undefined;
  readonly expectedWidth: number;
  readonly expectedHeight: number;
  readonly blackFrame: boolean;
}): InspectRepresentativeFrameEvidenceResult {
  if (input.pngBytes === undefined) return blocked(input.plan, "missing");
  const dimensions = readPngDimensions(input.pngBytes);
  if (dimensions === undefined) return blocked(input.plan, "invalid-png");
  if (input.blackFrame) return blocked(input.plan, "black");
  if (dimensions.width !== input.expectedWidth || dimensions.height !== input.expectedHeight) {
    return blocked(input.plan, "wrong-size");
  }

  const contentHash = `sha256:${createHash("sha256").update(input.pngBytes).digest("hex")}`;
  const frame: QualityRepresentativeFrame = {
    frameId: input.plan.frameId,
    timestampMs: input.plan.timestampMs,
    sceneId: input.plan.sceneId,
    visualRequirementId: input.plan.visualRequirementId,
    role: input.plan.role,
    mediaType: "image/png",
    width: dimensions.width,
    height: dimensions.height,
    byteSize: input.pngBytes.byteLength,
    contentHash
  };
  return {
    status: "reviewable",
    frame,
    evidenceMember: {
      memberId: frame.frameId,
      kind: "representative-frame",
      mediaType: frame.mediaType,
      byteSize: frame.byteSize,
      contentHash: frame.contentHash
    }
  };
}

/** Pixel hashes are change detectors: a mismatch requests review, not failure. */
export function classifyRepresentativeFrameHash(input: {
  readonly acceptedHash: string;
  readonly currentHash: string;
}): RepresentativeFrameHashClassification {
  const changed = input.acceptedHash !== input.currentHash;
  return {
    status: changed ? "changed" : "matched",
    reviewRequired: changed,
    ...input
  };
}

function readPngDimensions(bytes: Uint8Array): { readonly width: number; readonly height: number } | undefined {
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (bytes.byteLength < 24 || signature.some((byte, index) => bytes[index] !== byte)) return undefined;
  if (String.fromCharCode(...bytes.slice(12, 16)) !== "IHDR") return undefined;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const width = view.getUint32(16);
  const height = view.getUint32(20);
  return width > 0 && height > 0 ? { width, height } : undefined;
}

function blocked(
  plan: QualityRepresentativeFramePlan,
  reason: "missing" | "invalid-png" | "black" | "wrong-size"
): InspectRepresentativeFrameEvidenceResult {
  const details = {
    missing: ["representative-frame-missing", "The required representative frame was not produced."],
    "invalid-png": ["representative-frame-invalid-png", "The representative frame is not a readable PNG."],
    black: ["representative-frame-black", "The representative frame is unexpectedly black."],
    "wrong-size": ["representative-frame-wrong-size", "The representative frame dimensions do not match the approved render settings."]
  } as const;
  const [code, message] = details[reason];
  return {
    status: "blocked",
    findings: [{
      findingId: `finding:${plan.frameId}:${reason}`,
      checkId: "representative-frames",
      severity: "blocking",
      code,
      message,
      recovery: "rerun-quality-assessment",
      sceneId: plan.sceneId
    }]
  };
}
