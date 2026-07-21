/** Exercises output media/download routes through Fastify and default startup. */
import { type ReadStream } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";

import { describe, expect, it, onTestFinished } from "vitest";

import { createLocalShellServer, type LocalShellServerDependencies } from "../../src/backend/server.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import type { OutputDeliveryService, ResolveOutputArtifactResult } from "../../src/index.js";

const bytes = Buffer.from("0123456789");
const identityPath = "/api/projects/project-delivery/outputs/attempt-current/sha256%3Acurrent/video";

describe("output delivery routes", () => {
  it("serves a complete discovered MP4 with inline metadata", async () => {
    const server = createServer(resolvedVideo());

    const response = await server.inject({ method: "GET", url: `${identityPath}/media` });

    expect(response.statusCode).toBe(200);
    expect(response.rawPayload).toEqual(bytes);
    expect(response.headers).toMatchObject({
      "content-type": "video/mp4",
      "content-length": String(bytes.length),
      "accept-ranges": "bytes",
      "content-disposition": "inline; filename=\"current.mp4\""
    });
  });

  it.each([
    { endpoint: "media", disposition: "inline" },
    { endpoint: "download", disposition: "attachment" }
  ])("returns metadata without bytes for HEAD $endpoint", async ({ endpoint, disposition }) => {
    const server = createServer(resolvedVideo());

    const response = await server.inject({ method: "HEAD", url: `${identityPath}/${endpoint}` });

    expect(response.statusCode).toBe(200);
    expect(response.rawPayload).toHaveLength(0);
    expect(response.headers).toMatchObject({
      "content-type": "video/mp4",
      "content-length": String(bytes.length),
      "accept-ranges": "bytes",
      "content-disposition": `${disposition}; filename=\"current.mp4\"`
    });
  });

  it("uses attachment disposition for a complete download", async () => {
    const server = createServer(resolvedVideo());

    const response = await server.inject({ method: "GET", url: `${identityPath}/download` });

    expect(response.statusCode).toBe(200);
    expect(response.rawPayload).toEqual(bytes);
    expect(response.headers["content-disposition"]).toBe("attachment; filename=\"current.mp4\"");
  });

  it("serves an associated VTT with text metadata and no MP4 range advertisement", async () => {
    const server = createServer(resolvedVtt());
    const captionPath = "/api/projects/project-delivery/outputs/attempt-current/sha256%3Acurrent/captions-vtt";

    const media = await server.inject({ method: "GET", url: `${captionPath}/media` });
    const download = await server.inject({ method: "GET", url: `${captionPath}/download` });

    expect(media.statusCode).toBe(200);
    expect(media.body).toBe("WEBVTT\n");
    expect(media.headers["content-type"]).toBe("text/vtt; charset=utf-8");
    expect(media.headers["accept-ranges"]).toBeUndefined();
    expect(media.headers["content-disposition"]).toBe("inline; filename=\"current.vtt\"");
    expect(download.headers["content-disposition"]).toBe("attachment; filename=\"current.vtt\"");
  });

  it.each([
    { range: "bytes=2-5", expectedBody: "2345", expectedRange: "bytes 2-5/10" },
    { range: "bytes=7-", expectedBody: "789", expectedRange: "bytes 7-9/10" },
    { range: "bytes=-3", expectedBody: "789", expectedRange: "bytes 7-9/10" }
  ])("serves one valid MP4 range: $range", async ({ range, expectedBody, expectedRange }) => {
    const server = createServer(resolvedVideo());

    const response = await server.inject({
      method: "GET",
      url: `${identityPath}/media`,
      headers: { range }
    });

    expect(response.statusCode).toBe(206);
    expect(response.body).toBe(expectedBody);
    expect(response.headers).toMatchObject({
      "content-range": expectedRange,
      "content-length": String(expectedBody.length),
      "accept-ranges": "bytes"
    });
  });

  it.each(["bytes=invalid", "items=0-1", "bytes=0-1,4-5"])("rejects malformed range %s", async (range) => {
    const server = createServer(resolvedVideo());

    const response = await server.inject({
      method: "GET",
      url: `${identityPath}/media`,
      headers: { range }
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({
      status: "invalid-range",
      code: "malformed-range",
      message: expect.any(String)
    });
  });

  it("returns 416 and the current size for an unsatisfiable range", async () => {
    const server = createServer(resolvedVideo());

    const response = await server.inject({
      method: "GET",
      url: `${identityPath}/media`,
      headers: { range: "bytes=20-30" }
    });

    expect(response.statusCode).toBe(416);
    expect(response.headers["content-range"]).toBe("bytes */10");
    expect(response.json()).toEqual({
      status: "invalid-range",
      code: "unsatisfiable-range",
      message: expect.any(String)
    });
  });

  it.each([
    {
      result: { status: "stale", code: "stale-output-identity", message: "The output changed." } as const,
      expectedStatus: 409
    },
    {
      result: { status: "unsafe", code: "artifact-outside-project", message: "The artifact is unsafe." } as const,
      expectedStatus: 404
    }
  ])("maps $result.status delivery failures without serving bytes", async ({ result, expectedStatus }) => {
    const server = createServer(result);

    const response = await server.inject({ method: "GET", url: `${identityPath}/media` });

    expect(response.statusCode).toBe(expectedStatus);
    expect(response.json()).toEqual(result);
  });

  it("constructs and registers delivery through default local startup", async () => {
    const workspaceRoot = await mkdtemp(join(tmpdir(), "video-creator-output-route-startup-"));
    onTestFinished(() => rm(workspaceRoot, { recursive: true, force: true }));
    const dependencies = createLocalShellServerDependencies({ workspaceRoot, environment: {} });
    const delivery = (dependencies as typeof dependencies & { outputDelivery?: OutputDeliveryService }).outputDelivery;

    expect(delivery?.resolveArtifact).toBeTypeOf("function");
    const server = createLocalShellServer(dependencies);
    const response = await server.inject({ method: "GET", url: `${identityPath}/media` });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ status: "not-found", code: "project-not-found" });
  });
});

function createServer(result: ResolveOutputArtifactResult) {
  const outputDelivery: OutputDeliveryService = {
    async resolveArtifact() {
      return result;
    }
  };
  const dependencies = {
    ...baseDependencies(),
    outputDelivery
  } as LocalShellServerDependencies;
  return createLocalShellServer(dependencies);
}

function resolvedVideo(): ResolveOutputArtifactResult {
  return {
    status: "resolved",
    metadata: {
      artifactKind: "video",
      projectRelativePath: "artifacts/render/outputs/current.mp4",
      fileName: "current.mp4",
      contentType: "video/mp4",
      contentLength: bytes.length,
      acceptsByteRanges: true
    },
    openStream(range = {}) {
      const start = range.start ?? 0;
      const end = range.end ?? bytes.length - 1;
      return Readable.from([bytes.subarray(start, end + 1)]) as unknown as ReadStream;
    }
  };
}

function resolvedVtt(): ResolveOutputArtifactResult {
  const captionBytes = Buffer.from("WEBVTT\n");
  return {
    status: "resolved",
    metadata: {
      artifactKind: "captions-vtt",
      projectRelativePath: "artifacts/render/outputs/current.vtt",
      fileName: "current.vtt",
      contentType: "text/vtt; charset=utf-8",
      contentLength: captionBytes.length,
      acceptsByteRanges: false
    },
    openStream() {
      return Readable.from([captionBytes]) as unknown as ReadStream;
    }
  };
}

function baseDependencies(): LocalShellServerDependencies {
  return {
    workspace: {
      capability: "project-workspace-manifest",
      async discoverProjects() {
        return { projects: [], invalidProjects: [] };
      }
    },
    providerConfiguration: {
      async loadSelections() {
        return {} as never;
      },
      async selectProvider() {
        return {} as never;
      },
      async validateConfiguration() {
        return {} as never;
      }
    }
  };
}
