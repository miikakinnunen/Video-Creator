import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";
import {
  classifyRepresentativeFrameHash,
  inspectRepresentativeFrameEvidence,
  planRepresentativeFrames,
  type RenderPackageQualityReviewPoint
} from "../../src/index.js";

describe("representative frame evidence", () => {
  it("plans declared timeline timestamps deterministically and binds readable PNG identity to scene intent", () => {
    const plans = planRepresentativeFrames([
      reviewPoint({
        reviewPointId: "review-diagram",
        timestampMs: 13_000,
        sceneId: "scene-diagram",
        visualRequirementId: "visual-generated-timeline",
        role: "generated-diagram"
      }),
      reviewPoint({
        reviewPointId: "review-intro",
        timestampMs: 4_000,
        sceneId: "scene-intro",
        visualRequirementId: "visual-kinetic-title",
        role: "kinetic-typography"
      })
    ]);

    expect(plans).toEqual([
      expect.objectContaining({
        frameId: "frame:review-intro",
        timestampMs: 4_000,
        sceneId: "scene-intro",
        visualRequirementId: "visual-kinetic-title",
        role: "kinetic-typography"
      }),
      expect.objectContaining({
        frameId: "frame:review-diagram",
        timestampMs: 13_000,
        sceneId: "scene-diagram",
        visualRequirementId: "visual-generated-timeline",
        role: "generated-diagram"
      })
    ]);

    const pngBytes = pngHeader(1920, 1080);
    expect(inspectRepresentativeFrameEvidence({
      plan: plans[0],
      pngBytes,
      expectedWidth: 1920,
      expectedHeight: 1080,
      blackFrame: false
    })).toEqual({
      status: "reviewable",
      frame: {
        frameId: "frame:review-intro",
        timestampMs: 4_000,
        sceneId: "scene-intro",
        visualRequirementId: "visual-kinetic-title",
        role: "kinetic-typography",
        mediaType: "image/png",
        width: 1920,
        height: 1080,
        byteSize: pngBytes.byteLength,
        contentHash: `sha256:${createHash("sha256").update(pngBytes).digest("hex")}`
      },
      evidenceMember: expect.objectContaining({
        memberId: "frame:review-intro",
        kind: "representative-frame",
        mediaType: "image/png",
        byteSize: pngBytes.byteLength
      })
    });
  });

  it.each([
    ["missing", undefined, false, 1920, 1080, "representative-frame-missing"],
    ["unreadable", Buffer.from("not a png"), false, 1920, 1080, "representative-frame-invalid-png"],
    ["black", pngHeader(1920, 1080), true, 1920, 1080, "representative-frame-black"],
    ["wrong-size", pngHeader(1280, 720), false, 1920, 1080, "representative-frame-wrong-size"]
  ] as const)("blocks a %s required frame with typed recovery evidence", (_case, pngBytes, blackFrame, expectedWidth, expectedHeight, code) => {
    expect(inspectRepresentativeFrameEvidence({
      plan: planRepresentativeFrames([reviewPoint({})])[0],
      pngBytes,
      expectedWidth,
      expectedHeight,
      blackFrame
    })).toMatchObject({
      status: "blocked",
      findings: [{
        code,
        severity: "blocking",
        sceneId: "scene-intro",
        recovery: "rerun-quality-assessment"
      }]
    });
  });

  it("requires review when readable frame bytes differ from the accepted hash", () => {
    const acceptedHash = `sha256:${"a".repeat(64)}`;
    const currentHash = `sha256:${"b".repeat(64)}`;

    expect(classifyRepresentativeFrameHash({ acceptedHash, currentHash })).toEqual({
      status: "changed",
      reviewRequired: true,
      acceptedHash,
      currentHash
    });
    expect(classifyRepresentativeFrameHash({ acceptedHash, currentHash: acceptedHash })).toEqual({
      status: "matched",
      reviewRequired: false,
      acceptedHash,
      currentHash: acceptedHash
    });
  });
});

function reviewPoint(overrides: Partial<RenderPackageQualityReviewPoint>): RenderPackageQualityReviewPoint {
  return {
    reviewPointId: "review-intro",
    timestampMs: 4_000,
    sceneId: "scene-intro",
    visualRequirementId: "visual-kinetic-title",
    role: "kinetic-typography",
    expectedEvidenceMemberPaths: ["render-package/previews/intro.png"],
    attributionIds: [],
    ...overrides
  };
}

function pngHeader(width: number, height: number): Buffer {
  const bytes = Buffer.alloc(33);
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(bytes, 0);
  bytes.writeUInt32BE(13, 8);
  bytes.write("IHDR", 12, "ascii");
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  bytes[24] = 8;
  bytes[25] = 6;
  return bytes;
}
