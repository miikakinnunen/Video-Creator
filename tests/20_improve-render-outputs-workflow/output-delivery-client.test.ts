/** Verifies typed frontend delivery URLs against the registered Fastify route. */
import { type ReadStream } from "node:fs";
import { Readable } from "node:stream";

import { describe, expect, it } from "vitest";

import { createLocalShellServer, type LocalShellServerDependencies } from "../../src/backend/server.js";
import {
  createShellApiClient,
  type ShellOutputDownloadKind
} from "../../src/frontend/api-client.js";
import type { OutputDeliveryService, ResolveOutputArtifactInput } from "../../src/index.js";

describe("frontend output delivery URLs", () => {
  it("encodes exact media, caption, and download identities accepted by Fastify", async () => {
    const resolvedInputs: ResolveOutputArtifactInput[] = [];
    const outputDelivery: OutputDeliveryService = {
      async resolveArtifact(input) {
        resolvedInputs.push(input);
        const caption = input.artifactKind !== "video";
        const contents = Buffer.from(caption ? "WEBVTT\n" : "video");
        return {
          status: "resolved",
          metadata: {
            artifactKind: input.artifactKind,
            projectRelativePath: caption ? "outputs/current.vtt" : "outputs/current.mp4",
            fileName: caption ? "current.vtt" : "current.mp4",
            contentType: caption ? "text/vtt; charset=utf-8" : "video/mp4",
            contentLength: contents.length,
            acceptsByteRanges: !caption
          },
          openStream() {
            return Readable.from([contents]) as unknown as ReadStream;
          }
        };
      }
    };
    const server = createLocalShellServer({ ...baseDependencies(), outputDelivery });
    const client = createShellApiClient({ baseUrl: "http://shell.local" });
    const identity = {
      projectId: "project one",
      attemptId: "attempt/current",
      outputHash: "sha256:current output"
    };

    const urls = [
      client.buildOutputMediaUrl(identity),
      client.buildOutputCaptionUrl({ ...identity, captionKind: "captions-vtt" }),
      client.buildOutputDownloadUrl({ ...identity, artifactKind: "video" })
    ];

    expect(urls).toEqual([
      "http://shell.local/api/projects/project%20one/outputs/attempt%2Fcurrent/sha256%3Acurrent%20output/video/media",
      "http://shell.local/api/projects/project%20one/outputs/attempt%2Fcurrent/sha256%3Acurrent%20output/captions-vtt/media",
      "http://shell.local/api/projects/project%20one/outputs/attempt%2Fcurrent/sha256%3Acurrent%20output/video/download"
    ]);
    for (const url of urls) {
      const parsed = new URL(url);
      const response = await server.inject({ method: "GET", url: `${parsed.pathname}${parsed.search}` });
      expect(response.statusCode).toBe(200);
    }
    expect(resolvedInputs).toEqual([
      { ...identity, artifactKind: "video" },
      { ...identity, artifactKind: "captions-vtt" },
      { ...identity, artifactKind: "video" }
    ]);
  });

  it.each([
    ["captions-vtt", "captions-vtt"],
    ["captions-srt", "captions-srt"]
  ] as const)("builds a typed %s download URL", (artifactKind, expectedSegment) => {
    const client = createShellApiClient();
    const identity = { projectId: "project", attemptId: "attempt", outputHash: "hash" };

    const url = client.buildOutputDownloadUrl({ ...identity, artifactKind: artifactKind as ShellOutputDownloadKind });

    expect(url).toBe(`/api/projects/project/outputs/attempt/hash/${expectedSegment}/download`);
  });
});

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
