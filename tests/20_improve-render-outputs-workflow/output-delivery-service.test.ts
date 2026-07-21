/** Verifies safe renderer-owned artifact delivery through the package root. */
import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import {
  createOutputDeliveryService,
  type OutputArtifactKind,
  type RenderOutputSummary
} from "../../src/index.js";

const temporaryRoots: string[] = [];
const projectId = "project-delivery";
const attemptId = "attempt-current";
const outputHash = "sha256:current-output";

afterEach(async () => {
  await Promise.all(temporaryRoots.splice(0).map((path) => rm(path, { recursive: true, force: true })));
});

describe("renderer-discovered output delivery", () => {
  it.each([
    {
      artifactKind: "video" as const,
      artifactRef: "artifacts/render/outputs/current.mp4",
      expectedContentType: "video/mp4",
      expectedBytes: "video-bytes"
    },
    {
      artifactKind: "captions-vtt" as const,
      artifactRef: "artifacts/render/outputs/current.vtt",
      expectedContentType: "text/vtt; charset=utf-8",
      expectedBytes: "WEBVTT\n"
    },
    {
      artifactKind: "captions-srt" as const,
      artifactRef: "artifacts/render/outputs/current.srt",
      expectedContentType: "application/x-subrip; charset=utf-8",
      expectedBytes: "1\n00:00:00,000 --> 00:00:01,000\nCaption\n"
    }
  ])("resolves and opens the discovered $artifactKind without exposing its absolute path", async ({
    artifactKind,
    artifactRef,
    expectedContentType,
    expectedBytes
  }) => {
    const fixture = await createFixture();
    await fixture.writeArtifact(artifactRef, expectedBytes);

    const result = await fixture.service.resolveArtifact(exactIdentity(artifactKind));

    expect(result).toMatchObject({
      status: "resolved",
      metadata: {
        artifactKind,
        projectRelativePath: artifactRef,
        contentType: expectedContentType,
        contentLength: Buffer.byteLength(expectedBytes)
      }
    });
    if (result.status !== "resolved") throw new Error("Expected a resolved artifact.");
    await expect(readStream(result.openStream())).resolves.toBe(expectedBytes);
    expect(JSON.stringify(result)).not.toContain(fixture.projectPath);
  });

  it("reports a discovered artifact whose current file is missing as stale", async () => {
    const fixture = await createFixture();

    await expect(fixture.service.resolveArtifact(exactIdentity("video"))).resolves.toEqual({
      status: "stale",
      code: "artifact-stale",
      message: expect.any(String)
    });
  });

  it("rejects an unsupported artifact kind without resolving a path", async () => {
    const fixture = await createFixture();

    await expect(fixture.service.resolveArtifact(exactIdentity("storyboard" as OutputArtifactKind))).resolves.toEqual({
      status: "unsupported",
      code: "unsupported-artifact-kind",
      message: expect.any(String)
    });
  });

  it("rejects traversal in a renderer-discovered artifact reference", async () => {
    const fixture = await createFixture({ artifactRef: "../outside.mp4" });

    await expect(fixture.service.resolveArtifact(exactIdentity("video"))).resolves.toEqual({
      status: "unsafe",
      code: "unsafe-artifact-reference",
      message: expect.any(String)
    });
  });

  it("rejects a renderer-discovered symlink that resolves outside the project", async () => {
    const fixture = await createFixture();
    const outsidePath = join(fixture.rootPath, "outside.mp4");
    await writeFile(outsidePath, "outside-video");
    await fixture.ensureParent("artifacts/render/outputs/current.mp4");
    await symlink(outsidePath, join(fixture.projectPath, "artifacts/render/outputs/current.mp4"));

    await expect(fixture.service.resolveArtifact(exactIdentity("video"))).resolves.toEqual({
      status: "unsafe",
      code: "artifact-outside-project",
      message: expect.any(String)
    });
  });

  it.each([
    { attemptId: "attempt-stale", outputHash },
    { attemptId, outputHash: "sha256:stale-output" }
  ])("rejects stale exact output identity %#", async (identity) => {
    const fixture = await createFixture();
    await fixture.writeArtifact("artifacts/render/outputs/current.mp4", "video-bytes");

    await expect(fixture.service.resolveArtifact({
      projectId,
      ...identity,
      artifactKind: "video"
    })).resolves.toEqual({
      status: "stale",
      code: "stale-output-identity",
      message: expect.any(String)
    });
  });

  it("keeps output identities isolated to the requested project", async () => {
    const fixture = await createFixture();
    await fixture.writeArtifact("artifacts/render/outputs/current.mp4", "video-bytes");

    await expect(fixture.service.resolveArtifact({
      ...exactIdentity("video"),
      projectId: "project-other"
    })).resolves.toEqual({
      status: "not-found",
      code: "project-not-found",
      message: expect.any(String)
    });
    expect(fixture.discoveryProjectIds).toEqual([]);
  });
});

function exactIdentity(artifactKind: OutputArtifactKind) {
  return { projectId, attemptId, outputHash, artifactKind };
}

async function createFixture(options: { readonly artifactRef?: string } = {}) {
  const rootPath = await mkdtemp(join(tmpdir(), "video-creator-output-delivery-"));
  temporaryRoots.push(rootPath);
  const projectPath = join(rootPath, "project");
  await mkdir(projectPath);
  const videoRef = options.artifactRef ?? "artifacts/render/outputs/current.mp4";
  const output: RenderOutputSummary = {
    artifactId: "render-video-current",
    artifactRef: videoRef,
    outputHash,
    sizeBytes: 11,
    renderedAt: "2026-07-21T10:00:00.000Z",
    sourceStoryboardVersion: 3,
    sourceStoryboardHash: "sha256:storyboard",
    subtitleArtifactRefs: [
      "artifacts/render/outputs/current.vtt",
      "artifacts/render/outputs/current.srt"
    ],
    attemptId
  };
  const discoveryProjectIds: string[] = [];
  const service = createOutputDeliveryService({
    workspace: {
      async loadProject(input) {
        if (input.projectId !== projectId) return { status: "not-found", projectId: input.projectId };
        return {
          status: "loaded",
          snapshot: {
            projectPath,
            manifest: { projectId },
            loadedVersion: {},
            lastValidManifest: { projectId }
          }
        } as Awaited<ReturnType<import("../../src/index.js").WorkspaceService["loadProject"]>>;
      }
    },
    outputDiscovery: {
      async discoverOutputs(input) {
        discoveryProjectIds.push(input.projectId);
        return { status: "available", outputs: [output] };
      }
    }
  });

  return {
    rootPath,
    projectPath,
    service,
    discoveryProjectIds,
    async ensureParent(artifactRef: string) {
      await mkdir(join(projectPath, artifactRef, ".."), { recursive: true });
    },
    async writeArtifact(artifactRef: string, contents: string) {
      await mkdir(join(projectPath, artifactRef, ".."), { recursive: true });
      await writeFile(join(projectPath, artifactRef), contents);
    }
  };
}

async function readStream(stream: NodeJS.ReadableStream): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks).toString("utf8");
}
