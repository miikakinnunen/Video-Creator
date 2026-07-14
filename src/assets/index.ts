/**
 * Owns the public asset rights registry data contract. It does not validate,
 * persist, inspect files, decide legal rights, or mutate workspace manifests;
 * service and registry modules own those behaviors.
 */

/** Current schema version for the project-local asset registry artifact. */
export const assetRegistrySchemaVersion = 2;

/** Asset categories supported by the registry across capture, upload, generated, and clip workflows. */
export const assetTypes = [
  "screenshot",
  "uploaded-asset",
  "source-page-capture",
  "generated-visual",
  "stock-open-license-media",
  "user-provided-clip",
  "official-source-clip"
] as const;

/** Rights states recorded from supplied metadata without making legal decisions. */
export const rightsStatuses = ["unknown", "unclear", "licensed", "user-provided", "rights-sensitive"] as const;

/** Operator review states used by downstream review and render-readiness callers. */
export const approvalStatuses = ["needs-review", "approved", "manual-fair-use-candidate"] as const;

/** Non-blocking render-readiness warning codes generated from asset registry state. */
export const warningCodes = ["rights-unclear", "rights-sensitive", "unapproved", "missing-reference"] as const;

/** Blocking usage issue codes for asset references that cannot be resolved. */
export const blockingIssueCodes = ["missing-asset"] as const;

/** Supported project asset category. */
export type AssetType = (typeof assetTypes)[number];

/** Persisted rights state for one asset. */
export type RightsStatus = (typeof rightsStatuses)[number];

/** Persisted operator approval state for one asset. */
export type ApprovalStatus = (typeof approvalStatuses)[number];

/** Machine-readable non-blocking warning code for render-readiness checks. */
export type WarningCode = (typeof warningCodes)[number];

/** Machine-readable blocking issue code for usage checks. */
export type BlockingIssueCode = (typeof blockingIssueCodes)[number];

/** Project-local asset file reference stored in the registry. */
export interface AssetReference {
  /** Reference kind so future registry versions can distinguish local files from derived references. */
  readonly kind: "project-file";
  /** Project-relative path to the asset or captured media file. */
  readonly path: string;
}

/** Exact storyboard requirement that a frozen asset is intended to fulfill. */
export interface AssetIntendedUsage {
  /** Stable storyboard scene identity from the approved editorial artifact. */
  readonly sceneId: string;
  /** Stable structured visual requirement identity within that scene. */
  readonly requirementId: string;
}

/** Source-record link retained when an asset came from source capture context. */
export interface AssetSourceReference {
  /** Stable source identifier from the source collection, when available. */
  readonly sourceId?: string;
  /** Source or attribution URL associated with this asset, when available. */
  readonly url?: string;
  /** Human-readable title associated with the source, when available. */
  readonly title?: string;
  /** Publisher, site, channel, or official source label, when available. */
  readonly publisher?: string;
}

/** Attribution and license metadata supplied by callers or upstream capture stages. */
export interface AssetAttribution {
  /** Human-readable attribution text to show near generated or rendered output. */
  readonly text?: string;
  /** Attribution or source URL supplied for review and rendering. */
  readonly url?: string;
  /** License label or identifier supplied by the caller, when known. */
  readonly license?: string;
  /** License URL supplied by the caller, when known. */
  readonly licenseUrl?: string;
}

/** Non-blocking warning attached to an asset or returned from registry checks. */
export interface AssetWarning {
  /** Machine-readable warning category for UI and renderer policy. */
  readonly code: WarningCode;
  /** Asset identifier the warning describes. */
  readonly assetId: string;
  /** Human-readable warning detail suitable for project inspection. */
  readonly message: string;
  /** Warning severity; Phase 1 only establishes non-blocking warning records. */
  readonly severity: "warning";
}

/** Blocking usage issue returned when a required asset cannot be used. */
export interface AssetUsageBlockingIssue {
  /** Machine-readable issue category for missing required assets. */
  readonly code: BlockingIssueCode;
  /** Requested asset identifier that failed the usage check. */
  readonly assetId: string;
  /** Human-readable issue detail suitable for caller diagnostics. */
  readonly message: string;
}

/** Persisted asset record inside the project-local asset registry. */
export interface AssetRecord {
  /** Stable asset identity used across registry operations. */
  readonly assetId: string;
  /** Supported asset category. */
  readonly type: AssetType;
  /** Project-local media or artifact reference. */
  readonly reference: AssetReference;
  /** SHA-256 identity of the frozen project-local file bytes. */
  readonly contentHash: string;
  /** Exact frozen file size in bytes. */
  readonly byteSize: number;
  /** Normalized supported image or video MIME type when inspection can identify it. */
  readonly mediaType?: string;
  /** Distinct approved scene requirements this frozen identity is intended to fulfill. */
  readonly intendedUsages: readonly AssetIntendedUsage[];
  /** Optional source capture link and source attribution context. */
  readonly sourceReference?: AssetSourceReference;
  /** Optional attribution and license metadata supplied for review and rendering. */
  readonly attribution?: AssetAttribution;
  /** Persisted rights state recorded from supplied metadata or conservative rules. */
  readonly rightsStatus: RightsStatus;
  /** Operator or upstream notes about rights context, preserved for review. */
  readonly rightsNotes?: string;
  /** Operator review state for this asset. */
  readonly approvalStatus: ApprovalStatus;
  /** Stable numeric video clip length used by renderer and frontend callers. */
  readonly clipLengthSeconds?: number;
  /** Non-blocking warnings currently associated with this asset. */
  readonly warnings: readonly AssetWarning[];
  /** ISO timestamp when this asset record was created. */
  readonly createdAt: string;
  /** ISO timestamp when this asset record was last updated. */
  readonly updatedAt: string;
}

/** Project-local asset registry artifact persisted for a single project. */
export interface AssetRegistry {
  /** Explicit schema version for migration and compatibility checks. */
  readonly schemaVersion: typeof assetRegistrySchemaVersion;
  /** Project manifest identifier this asset registry belongs to. */
  readonly projectId: string;
  /** Asset records keyed by stable asset ID. */
  readonly assets: Record<string, AssetRecord>;
  /** ISO timestamp when this registry artifact was created. */
  readonly createdAt: string;
  /** ISO timestamp when this registry artifact was last updated. */
  readonly updatedAt: string;
}

/** Usage check result split into blocking missing references and non-blocking rights warnings. */
export interface UsageCheckResult {
  /** Blocking issues for required assets absent from the registry or otherwise unavailable. */
  readonly blockingIssues: readonly AssetUsageBlockingIssue[];
  /** Non-blocking rights and readiness warnings for registered assets. */
  readonly warnings: readonly AssetWarning[];
}
