/** Verifies safe candidate intake through the public materialization boundary. */
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  createLocalVisualMediaCandidateStore,
  createVisualMaterializationCandidateIntakeService,
  type AssetRegistry,
  type VisualMaterializationFile,
  type VisualMaterializationIntakeRepository
} from "../../src/index.js";

const now = "2026-07-14T18:00:00.000Z";
const pngBytes = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.from("candidate-png")
]);

describe("local visual media candidate store", () => {
  it("stages verified bytes and atomically promotes them to deterministic project media", async () => {
    const root = await mkdtemp(join(tmpdir(), "video-creator-candidate-store-"));
    const projectPath = join(root, "project");
    const temporaryRoot = join(root, "allowed-upload");
    const sourcePath = join(temporaryRoot, "upload.bin");
    await mkdir(projectPath, { recursive: true });
    await mkdir(temporaryRoot, { recursive: true });
    await writeFile(sourcePath, pngBytes);
    try {
      const store = createLocalVisualMediaCandidateStore({ allowedTemporaryRoots: [temporaryRoot] });
      const prepared = await store.prepare({
        projectPath,
        candidate: { kind: "supplied-file", path: sourcePath }
      });
      expect(prepared).toMatchObject({
        status: "prepared",
        media: {
          contentHash: expect.stringMatching(/^sha256:[a-f0-9]{64}$/u),
          byteSize: pngBytes.byteLength,
          mediaType: "image/png",
          reference: { kind: "project-file", path: expect.stringMatching(/^assets\/media\/[a-f0-9]{64}\.png$/u) }
        }
      });
      if (prepared.status !== "prepared") throw new Error("expected prepared media");
      await expect(prepared.media.promote()).resolves.toEqual({ status: "promoted" });
      await expect(readFile(join(projectPath, prepared.media.reference.path))).resolves.toEqual(pngBytes);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it.each([
    ["missing", "missing.png", undefined],
    ["unsafe", "../escaped.png", pngBytes],
    ["unsupported", "unsupported.txt", Buffer.from("plain text")]
  ] as const)("rejects %s input before producing a promotable file", async (reason, relativePath, contents) => {
    const root = await mkdtemp(join(tmpdir(), "video-creator-candidate-store-reject-"));
    const projectPath = join(root, "project");
    const temporaryRoot = join(root, "allowed-upload");
    await mkdir(projectPath, { recursive: true });
    await mkdir(temporaryRoot, { recursive: true });
    const sourcePath = join(temporaryRoot, relativePath);
    if (contents !== undefined) await writeFile(sourcePath, contents);
    try {
      const store = createLocalVisualMediaCandidateStore({ allowedTemporaryRoots: [temporaryRoot] });
      await expect(
        store.prepare({ projectPath, candidate: { kind: "supplied-file", path: sourcePath } })
      ).resolves.toMatchObject({ status: "rejected", issue: { reason } });
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});

describe("visual media candidate intake", () => {
  it.each(["project-file", "supplied-file"] as const)(
    "freezes a contained %s with verified identity and intended usage",
    async (kind) => {
      const harness = await createHarness();
      try {
        const sourcePath =
          kind === "project-file"
            ? join(harness.projectPath, "incoming", "capture.png")
            : join(harness.temporaryRoot, "upload.png");
        await mkdir(join(harness.projectPath, "incoming"), { recursive: true });
        await writeFile(sourcePath, pngBytes);

        const result = await harness.service.resolveCandidate({
          ...candidateInput(),
          candidate: { kind, path: sourcePath }
        });

        expect(result).toMatchObject({
          status: "materialized",
          asset: {
            assetId: "asset-1",
            contentHash: expect.stringMatching(/^sha256:[a-f0-9]{64}$/u),
            byteSize: pngBytes.byteLength,
            mediaType: "image/png"
          }
        });
        expect(harness.registry().assets["asset-1"]?.intendedUsages).toEqual([
          { sceneId: "scene-1", requirementId: "visual-scene-1" }
        ]);
        expect(harness.materialization()?.entries[0]).toMatchObject({
          status: "fulfilled",
          fulfillment: { kind: "registered-asset", assetId: "asset-1" }
        });
        await expect(
          readFile(join(harness.projectPath, harness.registry().assets["asset-1"]!.reference.path))
        ).resolves.toEqual(pngBytes);
      } finally {
        await harness.cleanup();
      }
    }
  );

  it.each([
    ["missing", (harness: Harness) => ({ kind: "project-file" as const, path: join(harness.projectPath, "missing.png") })],
    ["unsafe", (harness: Harness) => ({ kind: "supplied-file" as const, path: join(harness.root, "escaped.png") })],
    ["unsupported", (harness: Harness) => ({ kind: "project-file" as const, path: join(harness.projectPath, "incoming", "notes.txt") })]
  ] as const)("rejects a %s candidate without activating registry or materialization state", async (reason, makeCandidate) => {
    const harness = await createHarness();
    try {
      await mkdir(join(harness.projectPath, "incoming"), { recursive: true });
      await writeFile(join(harness.root, "escaped.png"), pngBytes);
      await writeFile(join(harness.projectPath, "incoming", "notes.txt"), "not supported media");

      await expect(
        harness.service.resolveCandidate({ ...candidateInput(), candidate: makeCandidate(harness) })
      ).resolves.toMatchObject({ status: "rejected", issue: { reason, recovery: "supply-readable-media" } });
      expect(harness.activations()).toBe(0);
      expect(harness.registry().assets).toEqual({});
      expect(harness.materialization()).toBeUndefined();
    } finally {
      await harness.cleanup();
    }
  });

  it("keeps a remote URL as metadata only and cannot use it as renderable media", async () => {
    const harness = await createHarness();
    try {
      await expect(
        harness.service.resolveCandidate({
          ...candidateInput(),
          candidate: { kind: "remote-url", url: "https://example.test/image.png" }
        })
      ).resolves.toMatchObject({ status: "rejected", issue: { reason: "remote-only" } });
      expect(harness.activations()).toBe(0);
    } finally {
      await harness.cleanup();
    }
  });

  it("reuses an identical candidate and meaningful metadata without another activation", async () => {
    const harness = await createHarness();
    try {
      const sourcePath = join(harness.temporaryRoot, "same.png");
      await writeFile(sourcePath, pngBytes);
      const input = { ...candidateInput(), candidate: { kind: "supplied-file" as const, path: sourcePath } };

      await expect(harness.service.resolveCandidate(input)).resolves.toMatchObject({ status: "materialized" });
      await expect(harness.service.resolveCandidate(input)).resolves.toMatchObject({
        status: "unchanged",
        asset: { assetId: "asset-1" }
      });
      expect(harness.activations()).toBe(1);
      expect(Object.keys(harness.registry().assets)).toEqual(["asset-1"]);
    } finally {
      await harness.cleanup();
    }
  });

  it("creates a new identity for conflicting replacement bytes instead of mutating the prior asset", async () => {
    const harness = await createHarness();
    try {
      const sourcePath = join(harness.temporaryRoot, "replacement.png");
      await writeFile(sourcePath, pngBytes);
      await harness.service.resolveCandidate({
        ...candidateInput(),
        candidate: { kind: "supplied-file", path: sourcePath }
      });
      await writeFile(sourcePath, Buffer.concat([pngBytes, Buffer.from("changed")]));

      const replaced = await harness.service.resolveCandidate({
        ...candidateInput(),
        replaceAssetId: "asset-1",
        candidate: { kind: "supplied-file", path: sourcePath }
      });

      expect(replaced).toMatchObject({ status: "materialized", asset: { assetId: "asset-2" } });
      expect(Object.keys(harness.registry().assets)).toEqual(["asset-1", "asset-2"]);
      expect(harness.materialization()?.entries[0]).toMatchObject({
        fulfillment: { kind: "registered-asset", assetId: "asset-2" }
      });
    } finally {
      await harness.cleanup();
    }
  });

  it("validates staged registry and materialization candidates before activation", async () => {
    const harness = await createHarness();
    try {
      const sourcePath = join(harness.temporaryRoot, "invalid-metadata.png");
      await writeFile(sourcePath, pngBytes);
      const result = await harness.service.resolveCandidate({
        ...candidateInput(),
        asset: { ...candidateInput().asset, clipLengthSeconds: -1 },
        candidate: { kind: "supplied-file", path: sourcePath }
      });

      expect(result).toMatchObject({ status: "invalid" });
      expect(harness.activations()).toBe(0);
      expect(harness.registry().assets).toEqual({});
      expect(harness.materialization()).toBeUndefined();
      expect(await readdir(join(harness.projectPath, "assets/media"))).toEqual([]);
    } finally {
      await harness.cleanup();
    }
  });

  it("rolls back newly promoted media and preserves prior current state after injected activation failure", async () => {
    const harness = await createHarness();
    try {
      const sourcePath = join(harness.temporaryRoot, "failure.png");
      await writeFile(sourcePath, pngBytes);
      await harness.service.resolveCandidate({
        ...candidateInput(),
        candidate: { kind: "supplied-file", path: sourcePath }
      });
      const registryBefore = JSON.stringify(harness.registry());
      const materializationBefore = JSON.stringify(harness.materialization());
      const filesBefore = await readdir(join(harness.projectPath, "assets/media"));
      await writeFile(sourcePath, Buffer.concat([pngBytes, Buffer.from("failed replacement")]));
      harness.failNextActivation();

      await expect(
        harness.service.resolveCandidate({
          ...candidateInput(),
          replaceAssetId: "asset-1",
          candidate: { kind: "supplied-file", path: sourcePath }
        })
      ).resolves.toMatchObject({ status: "failed", issue: { reason: "promotion-failed" } });
      expect(JSON.stringify(harness.registry())).toBe(registryBefore);
      expect(JSON.stringify(harness.materialization())).toBe(materializationBefore);
      expect(await readdir(join(harness.projectPath, "assets/media"))).toEqual(filesBefore);
    } finally {
      await harness.cleanup();
    }
  });
});

function candidateInput() {
  return {
    projectId: "project-test",
    sceneId: "scene-1",
    requirementId: "visual-scene-1",
    asset: {
      type: "source-page-capture" as const,
      sourceReference: { sourceId: "source-1", url: "https://example.test/article" },
      attribution: { text: "Example publisher", url: "https://example.test/article" },
      rightsStatus: "unclear" as const,
      rightsNotes: "Review before publication",
      approvalStatus: "needs-review" as const
    }
  };
}

interface Harness {
  readonly root: string;
  readonly projectPath: string;
  readonly temporaryRoot: string;
  readonly service: ReturnType<typeof createVisualMaterializationCandidateIntakeService>;
  readonly registry: () => AssetRegistry;
  readonly materialization: () => VisualMaterializationFile | undefined;
  readonly activations: () => number;
  readonly failNextActivation: () => void;
  readonly cleanup: () => Promise<void>;
}

async function createHarness(): Promise<Harness> {
  const root = await mkdtemp(join(tmpdir(), "video-creator-candidate-intake-"));
  const projectPath = join(root, "project");
  const temporaryRoot = join(root, "allowed-upload");
  await mkdir(projectPath, { recursive: true });
  await mkdir(temporaryRoot, { recursive: true });
  let registry: AssetRegistry = {
    schemaVersion: 2,
    projectId: "project-test",
    assets: {},
    createdAt: now,
    updatedAt: now
  };
  let materialization: VisualMaterializationFile | undefined;
  let activations = 0;
  let failNextActivation = false;
  const repository: VisualMaterializationIntakeRepository = {
    read: async () => ({
      status: "ready",
      projectPath,
      storyboard: {
        identity: {
          artifactId: "storyboard",
          artifactVersion: 4,
          artifactHash: `sha256:${"a".repeat(64)}`,
          approvalId: "approval-storyboard-4",
          approvedAt: now
        },
        requirements: [{ sceneId: "scene-1", requirementId: "visual-scene-1", kind: "source-capture" }]
      },
      registry,
      ...(materialization === undefined ? {} : { materialization })
    }),
    activate: async (input) => {
      const promoted = await input.media.promote();
      if (promoted.status === "failed") return promoted;
      if (failNextActivation) {
        failNextActivation = false;
        return {
          status: "failed",
          issue: {
            code: "persistence-failed",
            reason: "promotion-failed",
            message: "Injected activation failure",
            recovery: "retry-materialization-save"
          }
        };
      }
      registry = input.registry;
      materialization = input.materialization;
      activations += 1;
      return { status: "activated" };
    }
  };
  let assetId = 0;
  const service = createVisualMaterializationCandidateIntakeService({
    now: () => now,
    createAssetId: () => `asset-${++assetId}`,
    mediaStore: createLocalVisualMediaCandidateStore({ allowedTemporaryRoots: [temporaryRoot] }),
    repository
  });

  return {
    root,
    projectPath,
    temporaryRoot,
    service,
    registry: () => registry,
    materialization: () => materialization,
    activations: () => activations,
    failNextActivation: () => void (failNextActivation = true),
    cleanup: () => rm(root, { recursive: true, force: true })
  };
}
