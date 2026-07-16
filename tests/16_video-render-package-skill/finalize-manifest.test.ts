import { execFile } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

import { describe, expect, it } from "vitest";

import { validateRenderPackageManifest } from "../../src/index.js";

const execFileAsync = promisify(execFile);
const finalizer = resolve(".codex/skills/video-render-package/scripts/finalize-manifest.ts");
const hash = (digit: string) => `sha256:${digit.repeat(64)}`;

describe("video-render-package manifest finalizer", () => {
  it("creates, reuses, versions, and preserves a structurally valid package", async () => {
    const project = await mkdtemp(join(tmpdir(), "video-render-package-skill-"));
    try {
      await writePackageFiles(project);
      await writeDraft(project);

      const created = await runFinalizer(project);
      expect(created).toMatchObject({ status: "created", packageVersion: 1, memberCount: 6 });
      const firstBytes = await readFile(join(project, "render-package/manifest.json"), "utf8");
      expect(validateRenderPackageManifest(JSON.parse(firstBytes))).toMatchObject({ valid: true });

      const idempotent = await runFinalizer(project);
      expect(idempotent).toMatchObject({ status: "idempotent", packageVersion: 1 });
      await expect(readFile(join(project, "render-package/manifest.json"), "utf8")).resolves.toBe(firstBytes);

      await updateDraft(project, (draft) => {
        const qualityReview = draft.qualityReview as Record<string, unknown>;
        (qualityReview.reviewPoints as Record<string, unknown>[])[0].timestampMs = 1_200;
      });
      const successor = await runFinalizer(project);
      expect(successor).toMatchObject({ status: "successor", packageVersion: 2 });
      const successorBytes = await readFile(join(project, "render-package/manifest.json"), "utf8");
      expect(validateRenderPackageManifest(JSON.parse(successorBytes))).toMatchObject({
        valid: true,
        manifest: { qualityReview: { reviewPoints: [{ timestampMs: 1_200 }] } }
      });

      await updateDraft(project, (draft) => {
        const qualityReview = draft.qualityReview as Record<string, unknown>;
        (qualityReview.reviewPoints as Record<string, unknown>[])[0].timestampMs = 2_500;
      });
      await expect(runFinalizer(project)).rejects.toMatchObject({
        stderr: expect.stringContaining("qualityReview.reviewPoints.0.timestampMs")
      });
      await expect(readFile(join(project, "render-package/manifest.json"), "utf8")).resolves.toBe(successorBytes);

      await writeFile(join(project, "render-package/undeclared.txt"), "not declared\n", "utf8");
      await expect(runFinalizer(project)).rejects.toMatchObject({
        stderr: expect.stringContaining("undeclared: render-package/undeclared.txt")
      });
      await expect(readFile(join(project, "render-package/manifest.json"), "utf8")).resolves.toBe(successorBytes);
    } finally {
      await rm(project, { recursive: true, force: true });
    }
  });

  it("requires new producer drafts to declare structured quality-review evidence", async () => {
    const project = await mkdtemp(join(tmpdir(), "video-render-package-quality-draft-"));
    try {
      await writePackageFiles(project);
      await writeDraft(project);
      await updateDraft(project, (draft) => delete draft.qualityReview);

      await expect(runFinalizer(project)).rejects.toMatchObject({
        stderr: expect.stringContaining("Producer draft must include qualityReview")
      });
    } finally {
      await rm(project, { recursive: true, force: true });
    }
  });
});

async function runFinalizer(project: string): Promise<Record<string, unknown>> {
  const result = await execFileAsync(process.execPath, [
    "--import",
    "tsx",
    finalizer,
    "--project",
    project,
    "--draft",
    "draft.json"
  ], { cwd: resolve(".") });
  return JSON.parse(result.stdout.trim());
}

async function writePackageFiles(project: string): Promise<void> {
  const files = {
    "render-package/composition/index.html": "<!doctype html><html><body>Frozen</body></html>\n",
    "render-package/audio/narration.wav": "fixture-audio\n",
    "render-package/captions/en.vtt": "WEBVTT\n\n00:00.000 --> 00:02.000\nFrozen.\n",
    "render-package/previews/frame.svg": "<svg xmlns=\"http://www.w3.org/2000/svg\"></svg>\n",
    "render-package/attribution.md": "# Attribution\n\nSynthetic fixture.\n",
    "render-package/report.md": "# Report\n\nInitial candidate.\n"
  };
  for (const [path, content] of Object.entries(files)) {
    const destination = join(project, path);
    await mkdir(resolve(destination, ".."), { recursive: true });
    await writeFile(destination, content, "utf8");
  }
}

async function writeDraft(project: string): Promise<void> {
  const now = "2026-07-16T08:00:00.000Z";
  const draft = {
    schemaId: "video-render-package.v1",
    schemaVersion: 1,
    projectId: "universal-eval-project",
    packageId: "render-package-main",
    packageRoot: "render-package",
    generator: { skillId: "video-render-package", skillVersion: "1.0.0" },
    upstream: {
      storyboardApproval: {
        approvalId: "storyboard-approval-1",
        approvedAt: now,
        artifactId: "storyboard",
        artifactVersion: 1,
        artifactHash: hash("1")
      },
      productionTimeline: {
        artifactId: "production-timeline",
        artifactVersion: 1,
        artifactHash: hash("2"),
        durationMs: 2_000
      },
      narration: { artifactId: "narration", artifactVersion: 1, artifactHash: hash("3") },
      captions: { artifactId: "captions", artifactVersion: 1, artifactHash: hash("4") },
      visualMaterialization: { artifactId: "visual-materialization", artifactVersion: 1, artifactHash: hash("5") },
      assetRegistry: { artifactId: "asset-registry", artifactVersion: 1, artifactHash: hash("6") }
    },
    renderSettings: {
      entrypoint: "render-package/composition/index.html",
      width: 1920,
      height: 1080,
      fps: 30,
      durationMs: 2_000,
      background: "#10131a",
      audioMixPolicy: "replace"
    },
    audioTracks: [{ trackId: "narration-main", order: 0, path: "render-package/audio/narration.wav", gainDb: 0 }],
    captions: [{ captionId: "captions-en", order: 0, path: "render-package/captions/en.vtt", format: "vtt", language: "en" }],
    compositionFiles: ["render-package/composition/index.html"],
    generatedVisuals: [],
    frozenMedia: [],
    previews: [{ previewId: "frame", kind: "snapshot", path: "render-package/previews/frame.svg", timelineMs: 1_000 }],
    qualityReview: {
      captionRegions: [{
        regionId: "caption-region-main",
        captionId: "captions-en",
        bounds: { x: 0.1, y: 0.72, width: 0.8, height: 0.2 }
      }],
      sceneRoles: [{ sceneId: "scene-main", role: "kinetic-typography" }],
      visualRequirementRoles: [{
        visualRequirementId: "visual-main",
        sceneId: "scene-main",
        role: "kinetic-typography"
      }],
      attributions: [{
        attributionId: "attribution-main",
        memberPath: "render-package/attribution.md",
        assetIds: []
      }],
      reviewPoints: [{
        reviewPointId: "review-main",
        timestampMs: 1_000,
        sceneId: "scene-main",
        visualRequirementId: "visual-main",
        role: "representative-frame",
        expectedEvidenceMemberPaths: ["render-package/previews/frame.svg"],
        attributionIds: ["attribution-main"]
      }]
    },
    attributionRefs: ["render-package/attribution.md"],
    warnings: [],
    validation: { status: "valid", issues: [] },
    members: [
      { path: "render-package/composition/index.html", role: "composition-entrypoint", mediaType: "text/html" },
      { path: "render-package/audio/narration.wav", role: "audio", mediaType: "audio/wav" },
      { path: "render-package/captions/en.vtt", role: "captions", mediaType: "text/vtt" },
      { path: "render-package/previews/frame.svg", role: "preview", mediaType: "image/svg+xml" },
      { path: "render-package/attribution.md", role: "attribution", mediaType: "text/markdown" },
      { path: "render-package/report.md", role: "report", mediaType: "text/markdown" }
    ]
  };
  await writeFile(join(project, "draft.json"), `${JSON.stringify(draft, null, 2)}\n`, "utf8");
}

async function updateDraft(project: string, update: (draft: Record<string, unknown>) => void): Promise<void> {
  const path = join(project, "draft.json");
  const draft = JSON.parse(await readFile(path, "utf8")) as Record<string, unknown>;
  update(draft);
  await writeFile(path, `${JSON.stringify(draft, null, 2)}\n`, "utf8");
}
