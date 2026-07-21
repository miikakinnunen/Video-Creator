/**
 * Resolves renderer-owned output identities to contained regular files for the
 * local shell. It owns filesystem safety and stream creation, but not HTTP
 * range parsing, response headers, or route registration.
 */
import { createReadStream, type ReadStream, type Stats } from "node:fs";
import { realpath, stat } from "node:fs/promises";
import { basename, isAbsolute, relative, resolve, sep } from "node:path";

import type { DurableRenderOutputDiscovery } from "../render/durable-render-output-discovery.js";
import type { RenderOutputSummary } from "../render/index.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";

export const outputArtifactKinds = ["video", "captions-vtt", "captions-srt"] as const;

/** Server-owned selector for one artifact associated with an exact output. */
export type OutputArtifactKind = (typeof outputArtifactKinds)[number];

/** Exact renderer identity accepted by the delivery boundary. */
export interface ResolveOutputArtifactInput {
  readonly projectId: string;
  readonly attemptId: string;
  readonly outputHash: string;
  readonly artifactKind: OutputArtifactKind;
}

/** Byte interval passed to the resolved stream without exposing its host path. */
export interface OutputArtifactStreamRange {
  readonly start?: number;
  readonly end?: number;
}

/** Caller-safe metadata for a resolved renderer artifact. */
export interface ResolvedOutputArtifactMetadata {
  readonly artifactKind: OutputArtifactKind;
  readonly projectRelativePath: string;
  readonly fileName: string;
  readonly contentType: "video/mp4" | "text/vtt; charset=utf-8" | "application/x-subrip; charset=utf-8";
  readonly contentLength: number;
  readonly acceptsByteRanges: boolean;
}

export type ResolveOutputArtifactResult =
  | {
      readonly status: "resolved";
      readonly metadata: ResolvedOutputArtifactMetadata;
      readonly openStream: (range?: OutputArtifactStreamRange) => ReadStream;
    }
  | {
      readonly status: "not-found" | "stale" | "unsafe" | "unsupported";
      readonly code:
        | "project-not-found"
        | "artifact-not-discovered"
        | "stale-output-identity"
        | "artifact-stale"
        | "unsafe-artifact-reference"
        | "artifact-outside-project"
        | "unsupported-artifact-kind"
        | "unsupported-artifact-format"
        | "unsupported-artifact-file";
      readonly message: string;
    };

export interface OutputDeliveryService {
  resolveArtifact(input: ResolveOutputArtifactInput): Promise<ResolveOutputArtifactResult>;
}

/** Narrow filesystem seam used to test or replace local file access. */
export interface OutputDeliveryFileSystem {
  realpath(path: string): Promise<string>;
  stat(path: string): Promise<Pick<Stats, "isFile" | "size">>;
  createReadStream(path: string, range?: OutputArtifactStreamRange): ReadStream;
}

export interface OutputDeliveryServiceDependencies {
  readonly workspace: Pick<WorkspaceService, "loadProject">;
  readonly outputDiscovery: Pick<DurableRenderOutputDiscovery, "discoverOutputs">;
  readonly filesystem?: OutputDeliveryFileSystem;
}

/** Creates the project-contained adapter used by media and download routes. */
export function createOutputDeliveryService(
  dependencies: OutputDeliveryServiceDependencies
): OutputDeliveryService {
  const filesystem = dependencies.filesystem ?? nodeOutputDeliveryFileSystem;

  return {
    async resolveArtifact(input) {
      if (!isOutputArtifactKind(input.artifactKind)) {
        return failure("unsupported", "unsupported-artifact-kind", "The requested output artifact kind is not supported.");
      }

      const loaded = await dependencies.workspace.loadProject({ projectId: input.projectId });
      if (loaded.status !== "loaded" || loaded.snapshot.manifest.projectId !== input.projectId) {
        return failure("not-found", "project-not-found", "The requested project was not found.");
      }

      const discovery = await dependencies.outputDiscovery.discoverOutputs({ projectId: input.projectId });
      const output = discovery.outputs.find((candidate) =>
        candidate.attemptId === input.attemptId && candidate.outputHash === input.outputHash
      );
      if (output === undefined) {
        return failure("stale", "stale-output-identity", "The requested output identity is no longer current.");
      }

      const artifactRef = selectArtifactReference(output, input.artifactKind);
      if (artifactRef === undefined) {
        return failure("not-found", "artifact-not-discovered", "The requested artifact is not associated with this output.");
      }
      if (isUnsafeArtifactReference(artifactRef)) {
        return failure("unsafe", "unsafe-artifact-reference", "The discovered artifact reference is unsafe.");
      }
      if (!hasSupportedFormat(artifactRef, input.artifactKind)) {
        return failure("unsupported", "unsupported-artifact-format", "The discovered artifact format is not supported for delivery.");
      }

      let canonicalProjectPath: string;
      let canonicalArtifactPath: string;
      try {
        canonicalProjectPath = await filesystem.realpath(loaded.snapshot.projectPath);
        canonicalArtifactPath = await filesystem.realpath(resolve(loaded.snapshot.projectPath, artifactRef));
      } catch {
        return failure("stale", "artifact-stale", "The discovered artifact file is missing or no longer current.");
      }

      if (!isContainedPath(canonicalProjectPath, canonicalArtifactPath)) {
        return failure("unsafe", "artifact-outside-project", "The discovered artifact resolves outside the selected project.");
      }

      let details: Pick<Stats, "isFile" | "size">;
      try {
        details = await filesystem.stat(canonicalArtifactPath);
      } catch {
        return failure("stale", "artifact-stale", "The discovered artifact file is missing or no longer current.");
      }
      if (!details.isFile()) {
        return failure("unsupported", "unsupported-artifact-file", "The discovered artifact is not a regular file.");
      }

      return {
        status: "resolved",
        metadata: {
          artifactKind: input.artifactKind,
          projectRelativePath: artifactRef,
          fileName: basename(artifactRef),
          contentType: contentTypeFor(input.artifactKind),
          contentLength: details.size,
          acceptsByteRanges: input.artifactKind === "video"
        },
        openStream: (range = {}) => filesystem.createReadStream(canonicalArtifactPath, range)
      };
    }
  };
}

const nodeOutputDeliveryFileSystem: OutputDeliveryFileSystem = {
  realpath,
  stat,
  createReadStream: (path, range = {}) => createReadStream(path, range)
};

function selectArtifactReference(output: RenderOutputSummary, artifactKind: OutputArtifactKind): string | undefined {
  if (artifactKind === "video") return output.artifactRef;
  const extension = artifactKind === "captions-vtt" ? ".vtt" : ".srt";
  return output.subtitleArtifactRefs.find((candidate) => candidate.toLowerCase().endsWith(extension));
}

function isOutputArtifactKind(value: string): value is OutputArtifactKind {
  return (outputArtifactKinds as readonly string[]).includes(value);
}

function isUnsafeArtifactReference(artifactRef: string): boolean {
  return artifactRef.length === 0 || isAbsolute(artifactRef) || artifactRef.split(/[\\/]/u).includes("..");
}

function hasSupportedFormat(artifactRef: string, artifactKind: OutputArtifactKind): boolean {
  const normalized = artifactRef.toLowerCase();
  if (artifactKind === "video") return normalized.endsWith(".mp4");
  if (artifactKind === "captions-vtt") return normalized.endsWith(".vtt");
  return normalized.endsWith(".srt");
}

function isContainedPath(projectPath: string, artifactPath: string): boolean {
  const contained = relative(projectPath, artifactPath);
  return contained !== ".." && !contained.startsWith(`..${sep}`) && !isAbsolute(contained);
}

function contentTypeFor(artifactKind: OutputArtifactKind): ResolvedOutputArtifactMetadata["contentType"] {
  if (artifactKind === "video") return "video/mp4";
  if (artifactKind === "captions-vtt") return "text/vtt; charset=utf-8";
  return "application/x-subrip; charset=utf-8";
}

function failure(
  status: Exclude<ResolveOutputArtifactResult["status"], "resolved">,
  code: Exclude<ResolveOutputArtifactResult, { readonly status: "resolved" }>["code"],
  message: string
): Exclude<ResolveOutputArtifactResult, { readonly status: "resolved" }> {
  return { status, code, message };
}
