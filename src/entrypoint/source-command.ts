/**
 * Owns the minimal scriptable command entry point for source discovery and
 * capture operations. It does not parse process argv or construct network and
 * browser dependencies; callers inject those through the source service.
 */
import {
  createSourceDiscoveryCaptureService,
  type SourceDiscoveryCaptureDependencies
} from "../sources/source-discovery-capture-service.js";
import type { SourceCaptureStatus } from "../sources/index.js";

/** Command result returned by the scriptable source entry point. */
export interface SourceCommandResult {
  /** Whether the command was recognized and completed. */
  readonly ok: boolean;
  /** Machine-readable result or error identifier. */
  readonly code: string;
  /** Structured operation-specific response data. */
  readonly data?: unknown;
}

/** Shared dependency bundle accepted by all source commands. */
export interface SourceCommandDependenciesInput {
  /** Injected source service dependencies. */
  readonly dependencies: SourceDiscoveryCaptureDependencies;
}

/** Input accepted by the scriptable source command entry point. */
export type SourceCommandInput =
  | (SourceCommandDependenciesInput & {
      /** Discovers candidate sources for a project. */
      readonly command: "discover";
      /** Stable project identifier to operate on. */
      readonly projectId: string;
      /** Optional query override. */
      readonly query?: string;
    })
  | (SourceCommandDependenciesInput & {
      /** Adds a trusted manual URL to a project. */
      readonly command: "add-url";
      /** Stable project identifier to operate on. */
      readonly projectId: string;
      /** Manual source URL. */
      readonly url: string;
    })
  | (SourceCommandDependenciesInput & {
      /** Captures pending sources into project-local artifacts. */
      readonly command: "capture";
      /** Stable project identifier to operate on. */
      readonly projectId: string;
      /** Optional source IDs to capture. */
      readonly sourceIds?: readonly string[];
    })
  | (SourceCommandDependenciesInput & {
      /** Retries one failed or partial source. */
      readonly command: "retry";
      /** Stable project identifier to operate on. */
      readonly projectId: string;
      /** Source ID to retry. */
      readonly sourceId: string;
    })
  | (SourceCommandDependenciesInput & {
      /** Removes one source from active readiness. */
      readonly command: "remove";
      /** Stable project identifier to operate on. */
      readonly projectId: string;
      /** Source ID to remove. */
      readonly sourceId: string;
    })
  | (SourceCommandDependenciesInput & {
      /** Records an explicit source issue. */
      readonly command: "mark-issue";
      /** Stable project identifier to operate on. */
      readonly projectId: string;
      /** Source ID to update. */
      readonly sourceId: string;
      /** New source status. */
      readonly status: SourceCaptureStatus;
      /** Human-readable issue detail. */
      readonly message: string;
    })
  | (SourceCommandDependenciesInput & {
      /** Attaches pasted text fallback evidence. */
      readonly command: "attach-text";
      /** Stable project identifier to operate on. */
      readonly projectId: string;
      /** Source ID to update. */
      readonly sourceId: string;
      /** Pasted readable text. */
      readonly text: string;
    })
  | (SourceCommandDependenciesInput & {
      /** Attaches screenshot fallback evidence. */
      readonly command: "attach-screenshot";
      /** Stable project identifier to operate on. */
      readonly projectId: string;
      /** Source ID to update. */
      readonly sourceId: string;
      /** Screenshot bytes. */
      readonly data: Uint8Array;
    })
  | (SourceCommandDependenciesInput & {
      /** Marks a failed source skipped for downstream readiness. */
      readonly command: "continue-without-source";
      /** Stable project identifier to operate on. */
      readonly projectId: string;
      /** Source ID to skip. */
      readonly sourceId: string;
    })
  | (SourceCommandDependenciesInput & {
      /** Reads source readiness buckets. */
      readonly command: "readiness";
      /** Stable project identifier to operate on. */
      readonly projectId: string;
    })
  | (SourceCommandDependenciesInput & {
      /** Approves the current source set for downstream use. */
      readonly command: "approve-readiness";
      /** Stable project identifier to operate on. */
      readonly projectId: string;
      /** Human or agent approving the source set. */
      readonly approver: string;
    });

/**
 * Runs a source command through the scriptable source entry point.
 *
 * @param input - Command and command-specific data.
 * @returns Structured operation result.
 */
export async function runSourceCommand(input?: SourceCommandInput): Promise<SourceCommandResult> {
  if (input === undefined) {
    return {
      ok: false,
      code: "command-not-provided"
    };
  }

  const service = createSourceDiscoveryCaptureService(input.dependencies);

  switch (input.command) {
    case "discover":
      return ok("sources-discovered", await service.discoverSources(input));
    case "add-url":
      return ok("source-url-added", await service.addManualUrl(input));
    case "capture":
      return ok("sources-captured", await service.captureSources(input));
    case "retry":
      return ok("source-retried", await service.retrySource(input));
    case "remove":
      return ok("source-removed", await service.removeSource(input));
    case "mark-issue":
      return ok("source-issue-marked", await service.markIssue(input));
    case "attach-text":
      return ok(
        "source-text-attached",
        await service.attachFallback({
          projectId: input.projectId,
          sourceId: input.sourceId,
          kind: "pasted-text",
          text: input.text
        })
      );
    case "attach-screenshot":
      return ok(
        "source-screenshot-attached",
        await service.attachFallback({
          projectId: input.projectId,
          sourceId: input.sourceId,
          kind: "screenshot",
          data: input.data
        })
      );
    case "continue-without-source":
      return ok("source-skipped", await service.continueWithoutSource(input));
    case "readiness":
      return ok("source-readiness-read", await service.readReadiness(input));
    case "approve-readiness":
      return ok("source-readiness-approved", await service.approveReadiness(input));
  }
}

function ok(code: string, data: unknown): SourceCommandResult {
  return {
    ok: true,
    code,
    data
  };
}
