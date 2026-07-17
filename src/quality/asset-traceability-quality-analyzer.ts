/**
 * Cross-checks immutable package members, materialization evidence, and the
 * asset registry. It reports rights metadata for review without legal claims.
 */
import type {
  QualityAnalyzer,
  QualityAnalyzerInput,
  QualityAttributionEvidence,
  QualityContractIssue,
  QualityFinding,
  QualityMeasurement
} from "./index.js";

export interface QualityRequiredAssetMember {
  readonly memberPath: string;
  readonly assetId: string;
  readonly contentHash: string;
}

export interface QualityAssetMaterializationEvidence extends QualityRequiredAssetMember {}

export interface QualityAssetRegistryEvidence {
  readonly assetId: string;
  readonly sourceLabel: string;
  readonly rightsStatus: string;
  readonly attributionHash: string;
}

export interface AssetTraceabilityQualityInput {
  readonly requiredMembers: readonly QualityRequiredAssetMember[];
  readonly materializations: readonly QualityAssetMaterializationEvidence[];
  readonly assets: readonly QualityAssetRegistryEvidence[];
}

export type AssetTraceabilityQualityInputReadResult =
  | { readonly status: "available"; readonly value: AssetTraceabilityQualityInput }
  | { readonly status: "blocked"; readonly issues: readonly QualityContractIssue[] };

export interface AssetTraceabilityQualityInputReader {
  read(input: { readonly assessment: QualityAnalyzerInput["assessment"] }): Promise<AssetTraceabilityQualityInputReadResult>;
}

export interface AssetTraceabilityQualityAnalyzerDependencies {
  readonly inputReader: AssetTraceabilityQualityInputReader;
}

/** Creates exact package/member/registry traceability analysis. */
export function createAssetTraceabilityQualityAnalyzer(
  dependencies: AssetTraceabilityQualityAnalyzerDependencies
): QualityAnalyzer {
  return {
    analyzerId: "asset-traceability-quality",
    async analyze(input) {
      const resolved = await dependencies.inputReader.read({ assessment: input.assessment });
      if (resolved.status === "blocked") return { status: "failed", issues: resolved.issues };
      const materializations = new Map(resolved.value.materializations.map((entry) => [`${entry.memberPath}\0${entry.assetId}`, entry]));
      const assets = new Map(resolved.value.assets.map((asset) => [asset.assetId, asset]));
      const unresolvedAssets: string[] = [];
      const attribution: QualityAttributionEvidence[] = [];
      const findings: QualityFinding[] = [];

      for (const required of resolved.value.requiredMembers) {
        const materialized = materializations.get(`${required.memberPath}\0${required.assetId}`);
        const asset = assets.get(required.assetId);
        let resolvedMember = true;
        if (materialized === undefined) {
          resolvedMember = false;
          findings.push(blocking(required.assetId, "asset-member-untraceable", "Required package member has no matching materialization record."));
        } else if (materialized.contentHash !== required.contentHash) {
          resolvedMember = false;
          findings.push(blocking(required.assetId, "asset-member-hash-mismatch", "Materialized member hash does not match the immutable package member."));
        }
        if (asset === undefined) {
          resolvedMember = false;
          findings.push(blocking(required.assetId, "asset-registry-missing", "Required package asset is absent from the current asset registry."));
        }
        if (!resolvedMember || asset === undefined) {
          unresolvedAssets.push(required.assetId);
          continue;
        }
        attribution.push({
          attributionId: `attribution-${required.assetId}`,
          assetId: required.assetId,
          memberPath: required.memberPath,
          sourceLabel: asset.sourceLabel,
          rightsStatus: asset.rightsStatus,
          attributionHash: asset.attributionHash
        });
        if (asset.rightsStatus !== "approved") {
          findings.push({
            findingId: `rights-review-required-${required.assetId}`,
            checkId: "asset-traceability",
            severity: "warning",
            code: "rights-review-required",
            message: "Rights-sensitive metadata requires explicit reviewer disposition.",
            recovery: "review-warning",
            assetId: required.assetId
          });
        }
      }

      const blockingCount = findings.filter((finding) => finding.severity === "blocking").length;
      const measurement: QualityMeasurement = {
        checkId: "asset-traceability",
        status: blockingCount === 0 ? "passed" : "failed",
        value: {
          requiredAssets: resolved.value.requiredMembers.length,
          tracedAssets: resolved.value.requiredMembers.length - unresolvedAssets.length,
          unresolvedAssets
        },
        tool: { name: "package-traceability-analyzer", version: "1" }
      };
      return { status: "completed", measurements: [measurement], findings, attribution };
    }
  };
}

function blocking(assetId: string, code: string, message: string): QualityFinding {
  return {
    findingId: `${code}-${assetId}`,
    checkId: "asset-traceability",
    severity: "blocking",
    code,
    message,
    recovery: "repair-asset-traceability",
    assetId
  };
}
