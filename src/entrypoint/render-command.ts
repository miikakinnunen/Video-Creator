/**
 * Owns the minimal scriptable command entry point for storyboard renderer
 * operations. It does not parse process argv, expose project-local render
 * paths, or construct renderer dependencies; callers inject those through the
 * renderer service boundary.
 */
import {
  createStoryboardRendererService,
  type StoryboardRendererServiceDependencies
} from "../render/storyboard-renderer-service.js";
import type { RenderProjectInput } from "../render/index.js";

/** Command result returned by the scriptable renderer entry point. */
export interface RenderCommandResult {
  /** Whether the command was recognized and completed. */
  readonly ok: boolean;
  /** Machine-readable result or error identifier. */
  readonly code: string;
  /** Structured operation-specific response data. */
  readonly data?: unknown;
}

/** Shared dependency bundle accepted by renderer commands. */
export interface RenderCommandDependenciesInput {
  /** Injected storyboard renderer service dependencies. */
  readonly dependencies: StoryboardRendererServiceDependencies;
}

/** Input accepted by the scriptable renderer command entry point. */
export type RenderCommandInput =
  | (RenderCommandDependenciesInput & {
      /** Validates the active storyboard timeline. */
      readonly command: "validate";
    } & RenderProjectInput)
  | (RenderCommandDependenciesInput & {
      /** Reads render preflight issues, warnings, and tool availability. */
      readonly command: "preflight";
    } & RenderProjectInput)
  | (RenderCommandDependenciesInput & {
      /** Starts a render attempt when preflight allows it. */
      readonly command: "start";
    } & RenderProjectInput)
  | (RenderCommandDependenciesInput & {
      /** Reads current or latest render status. */
      readonly command: "status";
    } & RenderProjectInput)
  | (RenderCommandDependenciesInput & {
      /** Reads preserved render logs. */
      readonly command: "logs";
    } & RenderProjectInput)
  | (RenderCommandDependenciesInput & {
      /** Discovers successful render outputs. */
      readonly command: "outputs";
    } & RenderProjectInput);

/**
 * Runs a storyboard renderer command through the scriptable entry point.
 *
 * @param input - Command and command-specific data.
 * @returns Structured operation result.
 */
export async function runRenderCommand(input?: RenderCommandInput): Promise<RenderCommandResult> {
  if (input === undefined) {
    return {
      ok: false,
      code: "command-not-provided"
    };
  }

  switch (input.command) {
    case "validate":
      return ok("render-timeline-validated", await serviceFor(input).validateTimeline(input));
    case "preflight":
      return ok("render-preflight-read", await serviceFor(input).readPreflight(input));
    case "start":
      return ok("render-started", await serviceFor(input).startRender(input));
    case "status":
      return ok("render-status-read", await serviceFor(input).readStatus(input));
    case "logs":
      return ok("render-logs-read", await serviceFor(input).readLogs(input));
    case "outputs":
      return ok("render-outputs-discovered", await serviceFor(input).discoverOutputs(input));
    default:
      return {
        ok: false,
        code: "command-not-recognized",
        data: {
          command: (input as { readonly command?: string }).command
        }
      };
  }
}

function serviceFor(input: RenderCommandDependenciesInput) {
  return createStoryboardRendererService(input.dependencies);
}

function ok(code: string, data: unknown): RenderCommandResult {
  return {
    ok: true,
    code,
    data
  };
}
