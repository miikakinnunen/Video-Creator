import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  validateRenderPackageManifest,
  validateRepresentativeSampleInputs
} from "../../src/index.js";

const sampleRoot = join(process.cwd(), "Projects/path-of-exile-2-representative-sample");
const packageRoot = join(sampleRoot, "render-package");

describe("representative sample package contract", () => {
  it("freezes one exact production-bound package with reviewable quality evidence", async () => {
    const [profile, assetRegistry, manifest, report, composition, captions, attribution, frozenSource] = await Promise.all([
      readJson(join(sampleRoot, "artifacts/representative-sample/profile.json")),
      readJson(join(sampleRoot, "assets/asset-registry.json")),
      readJson(join(packageRoot, "manifest.json")),
      readFile(join(packageRoot, "report.md"), "utf8"),
      readFile(join(packageRoot, "index.html"), "utf8"),
      readFile(join(packageRoot, "captions/en.vtt"), "utf8"),
      readFile(join(packageRoot, "attribution.md"), "utf8"),
      readFile(join(sampleRoot, "assets/representative-sample-map.svg"))
    ]);

    expect(validateRenderPackageManifest(manifest)).toMatchObject({ valid: true });
    expect(validateRepresentativeSampleInputs({ profile, manifest, assetRegistry })).toMatchObject({ status: "ready" });
    expect(manifest.renderSettings).toMatchObject({ width: 1920, height: 1080, fps: 30, durationMs: 24_800, audioMixPolicy: "replace" });
    expect(manifest.audioTracks).toEqual([
      expect.objectContaining({ trackId: "narration-main", order: 0, path: "render-package/audio/narration.wav" })
    ]);
    expect(manifest.captions).toEqual([
      expect.objectContaining({ captionId: "captions-en", order: 0, path: "render-package/captions/en.vtt", format: "vtt", language: "en" })
    ]);
    expect(manifest.qualityReview.captionRegions).toEqual([{
      regionId: "captions-main",
      captionId: "captions-en",
      bounds: { x: 0.08, y: 0.75, width: 0.84, height: 0.16 }
    }]);
    expect(manifest.qualityReview.reviewPoints).toEqual(profile.scenes.map((scene: Record<string, unknown>) =>
      expect.objectContaining({
        timestampMs: scene.reviewTimestampMs,
        sceneId: scene.sceneId,
        visualRequirementId: scene.visualRequirementId,
        expectedEvidenceMemberPaths: [expect.stringMatching(/^render-package\/previews\/.+\.png$/u)]
      })
    ));

    const memberPaths = new Set(manifest.members.map((member: Record<string, unknown>) => member.path));
    for (const member of manifest.members as Record<string, unknown>[]) {
      const bytes = await readFile(join(sampleRoot, String(member.path)));
      expect(bytes.byteLength, String(member.path)).toBe(member.byteSize);
      expect(hash(bytes), String(member.path)).toBe(member.contentHash);
    }
    expect(memberPaths).toEqual(new Set([
      "render-package/attribution.md",
      "render-package/audio/narration.wav",
      "render-package/captions/en.vtt",
      "render-package/composition/gsap.min.js",
      "render-package/fonts/EBGaramond.ttf",
      "render-package/fonts/IBMPlexMono-Regular.ttf",
      "render-package/fonts/LeagueGothic.ttf",
      "render-package/fonts/OFL-EBGaramond.txt",
      "render-package/fonts/OFL-IBMPlexMono.txt",
      "render-package/fonts/OFL-LeagueGothic.txt",
      "render-package/index.html",
      "render-package/media/representative-sample-map.svg",
      "render-package/previews/contact-sheet.jpg",
      "render-package/previews/sample-map.png",
      "render-package/previews/sample-timeline.png",
      "render-package/previews/sample-title.png",
      "render-package/report.md"
    ]));

    expect(composition).toContain('data-composition-id="representative-sample"');
    expect(composition).toContain('data-duration="24.8"');
    expect(composition).toContain('<audio id="narration"');
    expect(composition).not.toMatch(/https?:\/\//u);
    expect(captions).toContain("00:00.000 --> 00:08.000");
    expect(captions).toContain("00:16.000 --> 00:24.800");
    expect(captions).toContain("Return of the Ancients redraws the endgame");
    expect(captions).toContain("The final frame binds a project-authored frozen map");
    expect(attribution).toContain("asset-sample-map");
    expect(attribution).toContain(profile.frozenAssets[0].contentHash);
    expect(attribution).toContain("No legal clearance claim");
    expect(report).toContain("## Validation evidence");
    expect(report).toContain("Narration intelligibility — human review required");
    expect(report).toContain("Caption readability — human review required");

    const frozenPackage = await readFile(join(packageRoot, "media/representative-sample-map.svg"));
    expect(frozenPackage).toEqual(frozenSource);
  });
});

function hash(bytes: Buffer): string {
  return `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
}

async function readJson(path: string): Promise<Record<string, any>> {
  return JSON.parse(await readFile(path, "utf8"));
}
