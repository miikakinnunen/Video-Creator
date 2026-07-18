/**
 * Composes raw analyzers into the complete versioned policy measurement set.
 * It owns evidence normalization, not process execution or report persistence.
 */
import type {
  QualityAnalyzer,
  QualityAnalyzerInput,
  QualityAttributionEvidence,
  QualityContractIssue,
  QualityFinding,
  QualityJsonValue,
  QualityMeasurement,
  QualityRepresentativeFrameEvidence
} from "./index.js";
import { evaluatePublishCandidateQualityPolicy } from "./policy.js";

export interface QualityPolicyExpectedEvidence {
  readonly durationSeconds: number;
  readonly width: number;
  readonly height: number;
  readonly fps: number;
}

export type QualityPolicyExpectedEvidenceReadResult =
  | { readonly status: "available"; readonly value: QualityPolicyExpectedEvidence }
  | { readonly status: "blocked"; readonly issues: readonly QualityContractIssue[] };

export interface QualityPolicyExpectedEvidenceReader {
  read(input: { readonly assessment: QualityAnalyzerInput["assessment"] }): Promise<QualityPolicyExpectedEvidenceReadResult>;
}

export interface PolicyEvaluatingQualityAnalyzerDependencies {
  readonly analyzers: readonly QualityAnalyzer[];
  readonly expectedReader: QualityPolicyExpectedEvidenceReader;
}

/** Creates one analyzer that emits every required v1 policy check. */
export function createPolicyEvaluatingQualityAnalyzer(
  dependencies: PolicyEvaluatingQualityAnalyzerDependencies
): QualityAnalyzer {
  return {
    analyzerId: "publish-candidate-quality-policy.v1",
    async analyze(input) {
      const expected = await dependencies.expectedReader.read({ assessment: input.assessment });
      if (expected.status === "blocked") return { status: "failed", issues: expected.issues };
      const rawMeasurements: QualityMeasurement[] = [];
      const rawFindings: QualityFinding[] = [];
      const attribution: QualityAttributionEvidence[] = [];
      const representativeFrameEvidence: QualityRepresentativeFrameEvidence[] = [];
      for (const analyzer of dependencies.analyzers) {
        const result = await analyzer.analyze(input);
        if (result.status === "failed") return result;
        rawMeasurements.push(...result.measurements);
        rawFindings.push(...result.findings);
        attribution.push(...(result.attribution ?? []));
        representativeFrameEvidence.push(...(result.representativeFrameEvidence ?? []));
      }

      const stream = value(rawMeasurements, "stream-properties");
      const black = value(rawMeasurements, "black-spans");
      const frozen = value(rawMeasurements, "frozen-spans");
      const caption = value(rawMeasurements, "caption-quality");
      const audio = value(rawMeasurements, "audio-levels");
      const traceability = value(rawMeasurements, "asset-traceability");
      if ([stream, black, frozen, caption, audio, traceability].some((entry) => entry === undefined)) {
        return failed("measurements", "Required quality analyzer measurements are incomplete.");
      }

      const streamRecord = stream!;
      const policy = evaluatePublishCandidateQualityPolicy({
        expected: expected.value,
        measured: {
          durationSeconds: number(streamRecord.durationSeconds),
          videoStreamCount: streamCount(streamRecord, "video"),
          audioStreamCount: streamCount(streamRecord, "audio"),
          width: number(streamRecord.width),
          height: number(streamRecord.height),
          fps: number(streamRecord.fps),
          unexpectedBlackSpanSeconds: maximumSpan(black!),
          unexpectedFrozenSpanSeconds: maximumSpan(frozen!),
          captionCoverageRatio: number(caption!.coverageRatio),
          captionSafeAreaViolationCount: array(caption!.safeAreaViolations).length,
          maximumCaptionReadingSpeedCharactersPerSecond: number(caption!.maximumReadingSpeedCharactersPerSecond),
          integratedLoudnessLufs: number(audio!.integratedLoudnessLufs),
          truePeakDbtp: number(audio!.truePeakDbtp),
          missingAssetIds: findingAssets(rawFindings, "asset-registry-missing"),
          untracedAssetIds: findingAssets(rawFindings, "asset-member-untraceable", "asset-member-hash-mismatch"),
          rightsWarningAssetIds: findingAssets(rawFindings, "rights-review-required")
        },
        policy: input.policy
      });
      return {
        status: "completed",
        // Policy normalization replaces raw media/caption/traceability checks,
        // but representative-frame reviewability is already a canonical v1
        // check and must remain visible to report classification.
        measurements: [
          ...policy.measurements,
          ...rawMeasurements.filter((measurement) => measurement.checkId === "representative-frames")
        ],
        findings: deduplicateFindings([...rawFindings, ...policy.findings]),
        attribution,
        representativeFrameEvidence
      };
    }
  };
}

function value(measurements: readonly QualityMeasurement[], checkId: string): Record<string, QualityJsonValue> | undefined {
  const candidate = measurements.find((measurement) => measurement.checkId === checkId)?.value;
  return isRecord(candidate) ? candidate : undefined;
}

function streamCount(record: Record<string, QualityJsonValue>, type: "video" | "audio"): number {
  const direct = record[type === "video" ? "videoStreams" : "audioStreams"];
  if (typeof direct === "number") return direct;
  return array(record.streams).filter((entry) => isRecord(entry) && entry.type === type).length;
}

function maximumSpan(record: Record<string, QualityJsonValue>): number {
  return Math.max(0, ...array(record.spans).map((entry) => isRecord(entry) ? number(entry.durationSeconds) : 0));
}

function findingAssets(findings: readonly QualityFinding[], ...codes: readonly string[]): string[] {
  return [...new Set(findings.filter((finding) => codes.includes(finding.code)).flatMap((finding) => finding.assetId === undefined ? [] : [finding.assetId]))];
}

function deduplicateFindings(findings: readonly QualityFinding[]): QualityFinding[] {
  const seen = new Set<string>();
  return findings.filter((finding) => {
    const key = [finding.code, finding.cueId, finding.sceneId, finding.assetId].join("\0");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function number(value: QualityJsonValue | undefined): number {
  return typeof value === "number" && Number.isFinite(value) ? value : Number.NaN;
}

function array(value: QualityJsonValue | undefined): readonly QualityJsonValue[] {
  return Array.isArray(value) ? value : [];
}

function isRecord(value: QualityJsonValue | undefined): value is { readonly [key: string]: QualityJsonValue } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function failed(field: string, message: string) {
  return { status: "failed" as const, issues: [{ code: "inconsistent-evidence" as const, field, message }] };
}
