/**
 * Owns the minimal scriptable command entry point for narration/subtitle
 * operations. It does not parse process argv, expose project-local narration
 * paths, or construct provider/artifact dependencies; callers inject those
 * through the narration service boundary.
 */
import {
  createNarrationSubtitleService,
  type GenerateNarrationSegmentInput,
  type GenerateSubtitleTimingInput,
  type NarrationProjectInput,
  type NarrationSubtitleServiceDependencies
} from "../narration/narration-subtitle-service.js";

/** Command result returned by the scriptable narration entry point. */
export interface NarrationCommandResult {
  /** Whether the command was recognized and completed. */
  readonly ok: boolean;
  /** Machine-readable result or error identifier. */
  readonly code: string;
  /** Structured operation-specific response data. */
  readonly data?: unknown;
}

/** Shared dependency bundle accepted by narration commands. */
export interface NarrationCommandDependenciesInput {
  /** Injected narration/subtitle service dependencies. */
  readonly dependencies: NarrationSubtitleServiceDependencies;
}

/** Input accepted by the scriptable narration command entry point. */
export type NarrationCommandInput =
  | (NarrationCommandDependenciesInput & {
      /** Generates narration for every approved script segment. */
      readonly command: "generate";
    } & NarrationProjectInput)
  | (NarrationCommandDependenciesInput & {
      /** Generates or regenerates one approved script segment. */
      readonly command: "regenerate-segment";
    } & GenerateNarrationSegmentInput)
  | (NarrationCommandDependenciesInput & {
      /** Reads segment preview rows and warnings. */
      readonly command: "preview";
    } & NarrationProjectInput)
  | (NarrationCommandDependenciesInput & {
      /** Generates subtitle timing cues from current narration durations. */
      readonly command: "timing";
    } & GenerateSubtitleTimingInput)
  | (NarrationCommandDependenciesInput & {
      /** Exports generated subtitle cues to SRT and VTT artifacts. */
      readonly command: "export";
    } & NarrationProjectInput)
  | (NarrationCommandDependenciesInput & {
      /** Reads burned-in subtitle readiness for downstream render callers. */
      readonly command: "readiness";
    } & NarrationProjectInput)
  | (NarrationCommandDependenciesInput & {
      /** Reads final-render narration/subtitle preflight blockers. */
      readonly command: "render-preflight";
    } & NarrationProjectInput);

/**
 * Runs a narration/subtitle command through the scriptable entry point.
 *
 * @param input - Command and command-specific data.
 * @returns Structured operation result.
 */
export async function runNarrationCommand(input?: NarrationCommandInput): Promise<NarrationCommandResult> {
  if (input === undefined) {
    return {
      ok: false,
      code: "command-not-provided"
    };
  }

  switch (input.command) {
    case "generate":
      return ok("narration-generated", await serviceFor(input).generateNarration(input));
    case "regenerate-segment":
      return ok("narration-segment-generated", await serviceFor(input).generateSegment(input));
    case "preview":
      return ok("narration-preview-read", await serviceFor(input).readPreview(input));
    case "timing":
      return ok("subtitle-timing-generated", await serviceFor(input).generateSubtitleTiming(input));
    case "export":
      return ok("subtitles-exported", await serviceFor(input).exportSubtitles(input));
    case "readiness":
      return ok("narration-readiness-read", await serviceFor(input).readReadiness(input));
    case "render-preflight":
      return ok("narration-render-preflight-read", await serviceFor(input).readRenderPreflight(input));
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

function serviceFor(input: NarrationCommandDependenciesInput) {
  return createNarrationSubtitleService(input.dependencies);
}

function ok(code: string, data: unknown): NarrationCommandResult {
  return {
    ok: true,
    code,
    data
  };
}
