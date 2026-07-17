/**
 * Composes the production quality analyzer graph from existing local-tool
 * diagnostics and injected exact-input readers. Default startup registration
 * remains the shell composition owner's responsibility.
 */
import type { QualityAnalyzer } from "./index.js";
import type { RenderToolChecker } from "../render/storyboard-renderer-service.js";
import {
  createProductionMediaQualityAnalyzer,
  type ProductionMediaQualityAnalyzerDependencies
} from "./production-media-quality-analyzer.js";
import {
  createStructuredCaptionQualityAnalyzer,
  type StructuredCaptionQualityInputReader
} from "./structured-caption-quality-analyzer.js";
import {
  createAssetTraceabilityQualityAnalyzer,
  type AssetTraceabilityQualityInputReader
} from "./asset-traceability-quality-analyzer.js";
import {
  createPolicyEvaluatingQualityAnalyzer,
  type QualityPolicyExpectedEvidenceReader
} from "./policy-evaluating-quality-analyzer.js";

export interface ProductionQualityAnalyzerDependencies {
  readonly tools: {
    readonly ffmpeg: RenderToolChecker;
    readonly ffprobe: RenderToolChecker;
  };
  readonly executor: ProductionMediaQualityAnalyzerDependencies["executor"];
  readonly mediaInputReader: ProductionMediaQualityAnalyzerDependencies["inputReader"];
  readonly captionInputReader: StructuredCaptionQualityInputReader;
  readonly traceabilityInputReader: AssetTraceabilityQualityInputReader;
  readonly expectedReader: QualityPolicyExpectedEvidenceReader;
  readonly representativeFrameAnalyzer?: QualityAnalyzer;
  readonly timeoutMs: number;
  readonly ffmpegExecutable?: string;
  readonly ffprobeExecutable?: string;
}

/** Creates the complete production analyzer behind actionable tool checks. */
export function createProductionQualityAnalyzer(
  dependencies: ProductionQualityAnalyzerDependencies
): QualityAnalyzer {
  const policyAnalyzer = createPolicyEvaluatingQualityAnalyzer({
    analyzers: [
      createProductionMediaQualityAnalyzer({
        executor: dependencies.executor,
        inputReader: dependencies.mediaInputReader,
        timeoutMs: dependencies.timeoutMs,
        ...(dependencies.ffmpegExecutable === undefined ? {} : { ffmpegExecutable: dependencies.ffmpegExecutable }),
        ...(dependencies.ffprobeExecutable === undefined ? {} : { ffprobeExecutable: dependencies.ffprobeExecutable })
      }),
      createStructuredCaptionQualityAnalyzer({ inputReader: dependencies.captionInputReader }),
      createAssetTraceabilityQualityAnalyzer({ inputReader: dependencies.traceabilityInputReader }),
      ...(dependencies.representativeFrameAnalyzer === undefined ? [] : [dependencies.representativeFrameAnalyzer])
    ],
    expectedReader: dependencies.expectedReader
  });
  return {
    analyzerId: "production-publish-candidate-quality",
    async analyze(input) {
      const [ffmpeg, ffprobe] = await Promise.all([
        dependencies.tools.ffmpeg.check({ projectId: input.assessment.projectId }),
        dependencies.tools.ffprobe.check({ projectId: input.assessment.projectId })
      ]);
      if (ffmpeg.status === "unavailable") {
        return unavailable("ffmpeg", ffmpeg.availability.message ?? ffmpeg.issue.message);
      }
      if (ffprobe.status === "unavailable") {
        return unavailable("ffprobe", ffprobe.availability.message ?? ffprobe.issue.message);
      }
      return policyAnalyzer.analyze(input);
    }
  };
}

function unavailable(field: "ffmpeg" | "ffprobe", message: string) {
  return { status: "failed" as const, issues: [{ code: "unavailable-input" as const, field, message }] };
}
