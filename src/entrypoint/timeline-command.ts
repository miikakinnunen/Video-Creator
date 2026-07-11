/** Scriptable production-timeline command dispatcher over injected service dependencies. */
import {
  createProductionTimelineService,
  type ProductionTimelineServiceDependencies
} from "../timeline/production-timeline-service.js";
import type { ProductionTimelineNonSpeechInput } from "../timeline/timeline-allocation.js";

interface TimelineCommandBase {
  readonly dependencies: ProductionTimelineServiceDependencies;
  readonly projectId: string;
}

export type TimelineCommandInput =
  | (TimelineCommandBase & { readonly command: "generate"; readonly nonSpeech: readonly ProductionTimelineNonSpeechInput[] })
  | (TimelineCommandBase & { readonly command: "read" | "validate" | "readiness" });

export type TimelineCommandResult =
  | { readonly ok: false; readonly code: "command-not-provided" }
  | {
      readonly ok: true;
      readonly code: "timeline-generated" | "timeline-read" | "timeline-validated" | "timeline-readiness-read";
      readonly data: unknown;
    };

/** Runs one timeline operation without parsing argv or constructing runtime dependencies. */
export async function runTimelineCommand(input?: TimelineCommandInput): Promise<TimelineCommandResult> {
  if (input === undefined) return { ok: false, code: "command-not-provided" };
  const service = createProductionTimelineService(input.dependencies);
  switch (input.command) {
    case "generate":
      return { ok: true, code: "timeline-generated", data: await service.generate(input) };
    case "read":
      return { ok: true, code: "timeline-read", data: await service.read(input) };
    case "validate":
      return { ok: true, code: "timeline-validated", data: await service.validate(input) };
    case "readiness":
      return { ok: true, code: "timeline-readiness-read", data: await service.readiness(input) };
  }
}
