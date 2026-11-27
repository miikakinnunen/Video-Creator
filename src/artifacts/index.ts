/**
 * Owns the public research/script/storyboard artifact data contract. It does
 * not validate, persist, edit, resolve sources, or mutate workspace manifests;
 * artifact runtime and service modules own those behaviors.
 */
import type { SourceRecord } from "../sources/index.js";

/** Current schema version for the project-local artifact set bundle. */
export const artifactSetSchemaVersion = 3;

/** Structured visual requirement kinds supported by the current storyboard schema. */
export const visualRequirementKinds = [
  "generated-graphic",
  "source-capture",
  "approved-asset",
  "supplied-image",
  "footage-placeholder",
  "typography-only"
] as const;

/** Required artifact kinds produced by research, script, storyboard, and claim-map handoff tasks. */
export const artifactKinds = ["research_brief", "script", "storyboard", "source_claims_map"] as const;

/** Script section identifiers required for a neutral factual explainer. */
export const scriptSectionKinds = [
  "hook",
  "context",
  "timeline",
  "why_it_matters",
  "competing_interpretations",
  "grounded_conclusion"
] as const;

/** Review flag categories surfaced for factual quality and tone review. */
export const reviewFlagKinds = [
  "unsupported_claim",
  "hype",
  "sensational_phrasing",
  "political_dunking",
  "fake_certainty",
  "ungrounded_claim",
  "tone_concern"
] as const;

/** Review flag lifecycle states used to decide whether a flag blocks readiness. */
export const reviewFlagResolutionStatuses = ["unresolved", "resolved", "accepted_risk"] as const;

/** Named editable fields accepted by inline artifact edit operations. */
export const editableFieldKinds = [
  "research_summary",
  "script_section_text",
  "storyboard_scene_field",
  "storyboard_scene_script_sections",
  "storyboard_scene_visual_requirement",
  "claim_text",
  "claim_notes",
  "review_flag_resolution_notes"
] as const;

/** Storyboard scene fields that may be edited without changing structural timing or ordering. */
export const editableStoryboardSceneFields = ["visualDescription", "narration", "onScreenText", "notes"] as const;

/** Artifact readiness states consumed by approval, narration, subtitle, and render stages. */
export const artifactReadinessStatuses = ["ready", "blocked", "stale"] as const;

/** Machine-readable validation issue codes returned by artifact validators and services. */
export const artifactValidationIssueCodes = [
  "missing-artifact",
  "unsupported-artifact-kind",
  "unsupported-schema-version",
  "malformed-field",
  "missing-script-section",
  "unknown-source",
  "missing-evidence",
  "ungrounded-claim",
  "invalid-review-flag",
  "missing-storyboard-script-link",
  "unknown-script-section-link",
  "duplicate-script-section-link",
  "out-of-order-script-section-link",
  "divergent-storyboard-narration",
  "legacy-storyboard-linkage-required",
  "missing-visual-requirement",
  "malformed-visual-requirement",
  "duplicate-visual-requirement-id",
  "unknown-visual-source",
  "legacy-visual-requirement-required",
  "unsupported-edit-path",
  "artifact-edit-conflict",
  "stale-source-readiness"
] as const;

/** Supported artifact kind in a complete research/script/storyboard bundle. */
export type ArtifactKind = (typeof artifactKinds)[number];

/** Artifact kinds that correspond to explicit approval workflow stages. */
export type ArtifactApprovalStage = Extract<ArtifactKind, "research_brief" | "script" | "storyboard">;

/** Required factual explainer script section identity. */
export type ScriptSectionKind = (typeof scriptSectionKinds)[number];

/** Discriminant for one structured storyboard visual requirement. */
export type VisualRequirementKind = (typeof visualRequirementKinds)[number];

/** Review flag category for factual quality or tone concerns. */
export type ReviewFlagKind = (typeof reviewFlagKinds)[number];

/** Resolution state for a review flag. */
export type ReviewFlagResolutionStatus = (typeof reviewFlagResolutionStatuses)[number];

/** Named editable field accepted by the artifact edit service. */
export type EditableFieldKind = (typeof editableFieldKinds)[number];

/** Supported editable storyboard scene field. */
export type EditableStoryboardSceneField = (typeof editableStoryboardSceneFields)[number];

/** Readiness state reported for downstream approval and render stages. */
export type ArtifactReadinessStatus = (typeof artifactReadinessStatuses)[number];

/** Machine-readable artifact validation issue category. */
export type ArtifactValidationIssueCode = (typeof artifactValidationIssueCodes)[number];

/** Metadata shared by every artifact in the active artifact set. */
export interface ArtifactMetadata {
  /** Stable artifact identifier inside the project workspace. */
  readonly artifactId: string;
  /** Required artifact kind this value represents. */
  readonly kind: ArtifactKind;
  /** Explicit schema version for migration and compatibility checks. */
  readonly schemaVersion: typeof artifactSetSchemaVersion;
  /** Human-readable title retained for review surfaces. */
  readonly title?: string;
  /** ISO timestamp when this artifact was first created. */
  readonly createdAt: string;
  /** ISO timestamp when this artifact was last updated. */
  readonly updatedAt: string;
}

/** Version metadata for one active or previous-valid artifact bundle. */
export interface ArtifactSetVersion {
  /** Monotonic active artifact-set version. */
  readonly version: number;
  /** Deterministic content hash for meaningful artifact content and review state. */
  readonly hash: string;
  /** ISO timestamp when this version was created. */
  readonly createdAt: string;
  /** ISO timestamp when this version was last updated. */
  readonly updatedAt: string;
  /** Project-relative path to the persisted artifact bundle for this version. */
  readonly artifactRef: string;
  /** Whether this version is the currently active readable version. */
  readonly active: boolean;
}

/** Current artifact metadata exposed for approval freshness checks. */
export interface ArtifactApprovalMetadata {
  /** Approval stage that maps to this artifact metadata. */
  readonly stage: ArtifactApprovalStage;
  /** Stable artifact identifier from the active artifact. */
  readonly artifactId: string;
  /** Active artifact-set version that contains this artifact. */
  readonly artifactVersion: number;
  /** Deterministic active artifact-set hash that approval records bind to. */
  readonly artifactHash: string;
}

/** Result returned when reading approval metadata for one artifact stage. */
export type ArtifactApprovalMetadataReadResult =
  | {
      /** Discriminant indicating current approval metadata is available. */
      readonly status: "available";
      /** Current version/hash metadata for the requested approval stage. */
      readonly metadata: ArtifactApprovalMetadata;
    }
  | {
      /** Discriminant indicating no current valid metadata can be supplied. */
      readonly status: "unavailable";
      /** Requested approval stage. */
      readonly stage: ArtifactApprovalStage;
      /** Machine-readable reason metadata cannot be supplied. */
      readonly reason: "not-found" | "invalid" | "missing-version";
      /** Validation issues that explain invalid active artifact state, when available. */
      readonly issues?: readonly ArtifactValidationIssue[];
    };

/** Approval-affecting artifact version/hash change from an accepted import or edit. */
export interface ArtifactApprovalChange {
  /** Approval stage affected by the accepted artifact change. */
  readonly stage: ArtifactApprovalStage;
  /** Prior active metadata, absent for the first accepted import. */
  readonly previous?: ArtifactApprovalMetadata;
  /** Current active metadata after the accepted import or edit. */
  readonly current: ArtifactApprovalMetadata;
}

/** Field-level validation issue returned before an artifact set can become active. */
export interface ArtifactValidationIssue {
  /** Machine-readable issue category for caller branching and recovery. */
  readonly code: ArtifactValidationIssueCode;
  /** Artifact kind affected by the issue, when applicable. */
  readonly artifactKind?: ArtifactKind;
  /** Dot-delimited field path affected by the issue, when applicable. */
  readonly field?: string;
  /** Stable claim identifier affected by the issue, when applicable. */
  readonly claimId?: string;
  /** Stable source identifier affected by the issue, when applicable. */
  readonly sourceId?: string;
  /** Stable storyboard scene affected by structured-link validation. */
  readonly sceneId?: string;
  /** Stable visual requirement affected by structured visual validation. */
  readonly requirementId?: string;
  /** Stable approved script section affected by structured-link validation. */
  readonly scriptSectionId?: ScriptSectionKind;
  /** Machine-readable operator recovery for actionable migration issues. */
  readonly recovery?:
    | "add-script-section-links-and-reapprove-storyboard"
    | "add-visual-requirements-and-reapprove-storyboard";
  /** Human-readable diagnostic detail suitable for project inspection. */
  readonly message: string;
}

/** Source reference used as evidence for a research note, claim, or storyboard scene. */
export interface ArtifactSourceReference {
  /** Stable source identifier from the project source collection. */
  readonly sourceId: string;
  /** Captured source artifact or evidence reference, when known. */
  readonly evidenceRef?: string;
  /** Short quote, excerpt, or support note retained for reviewer traceability. */
  readonly excerpt?: string;
}

/** Reviewable summary item inside the research brief. */
export interface ResearchBriefSummary {
  /** Stable summary identifier for inline edits. */
  readonly summaryId: string;
  /** Reviewable factual summary text. */
  readonly text: string;
  /** Source references supporting this summary. */
  readonly sourceRefs: readonly ArtifactSourceReference[];
}

/** Research brief artifact produced before script and storyboard generation. */
export interface ResearchBriefArtifact {
  /** Shared artifact metadata. */
  readonly metadata: ArtifactMetadata & { readonly kind: "research_brief" };
  /** Short research topic or angle being explained. */
  readonly topic: string;
  /** Reviewable thesis or framing statement. */
  readonly thesis: string;
  /** Key source-grounded facts to carry into the script. */
  readonly summaries: readonly ResearchBriefSummary[];
  /** Optional open questions retained for reviewers or reruns. */
  readonly openQuestions?: readonly string[];
}

/** One required factual explainer script section. */
export interface ScriptSection {
  /** Required section identity used for validation and inline edits. */
  readonly kind: ScriptSectionKind;
  /** Reviewable narration text for this section. */
  readonly text: string;
  /** Important claim IDs introduced or discussed in this section. */
  readonly claimIds: readonly string[];
  /** Reason competing interpretations are absent, required when that section has no text. */
  readonly absenceReason?: string;
}

/** Factual explainer script artifact with required neutral structure. */
export interface ScriptArtifact {
  /** Shared artifact metadata. */
  readonly metadata: ArtifactMetadata & { readonly kind: "script" };
  /** Ordered required explainer sections. */
  readonly sections: readonly ScriptSection[];
  /** Optional editorial notes retained for review. */
  readonly notes?: readonly string[];
}

interface VisualRequirementBase {
  /** Stable identity used to bind downstream materialization to editorial intent. */
  readonly requirementId: string;
  /** Human-readable creative direction; never parsed to determine requirement kind or readiness. */
  readonly brief: string;
}

/** A locally generated graphic, optionally grounded in structured project sources. */
export interface GeneratedGraphicVisualRequirement extends VisualRequirementBase {
  readonly kind: "generated-graphic";
  readonly sourceRefs?: readonly ArtifactSourceReference[];
}

/** A capture that must remain bound to at least one structured project source. */
export interface SourceCaptureVisualRequirement extends VisualRequirementBase {
  readonly kind: "source-capture";
  readonly sourceRefs: readonly ArtifactSourceReference[];
}

/** An explicitly selected asset identity; registry verification belongs to later materialization. */
export interface ApprovedAssetVisualRequirement extends VisualRequirementBase {
  readonly kind: "approved-asset";
  readonly assetId: string;
}

/** Editorial placeholder that remains unresolved until materialization supplies frozen media. */
export interface FootagePlaceholderVisualRequirement extends VisualRequirementBase {
  readonly kind: "footage-placeholder";
}

/** Reviewed static-image intent; asset identity is assigned later by image intake. */
export interface SuppliedImageVisualRequirement extends VisualRequirementBase {
  readonly kind: "supplied-image";
}

/** Composition-owned text that requires no synthetic external media asset. */
export interface TypographyOnlyVisualRequirement extends VisualRequirementBase {
  readonly kind: "typography-only";
  readonly text: string;
}

/** Complete discriminated visual requirement stored on every current storyboard scene. */
export type VisualRequirement =
  | GeneratedGraphicVisualRequirement
  | SourceCaptureVisualRequirement
  | ApprovedAssetVisualRequirement
  | SuppliedImageVisualRequirement
  | FootagePlaceholderVisualRequirement
  | TypographyOnlyVisualRequirement;

/** One storyboard scene aligned to script and source context. */
export interface StoryboardScene {
  /** Stable scene identifier for edits and render-stage references. */
  readonly sceneId: string;
  /** One-based scene order used by rendering and review surfaces. */
  readonly order: number;
  /** Ordered approved script sections whose spoken text this scene covers. */
  readonly scriptSectionIds: readonly ScriptSectionKind[];
  /** Start time in seconds for the scene. */
  readonly startSeconds: number;
  /** End time in seconds for the scene. */
  readonly endSeconds: number;
  /** Visual direction for the scene. */
  readonly visualDescription: string;
  /** Structured visual intent consumed by materialization; prose is retained only as a creative brief. */
  readonly visualRequirement: VisualRequirement;
  /** Narration text or cue aligned to this scene. */
  readonly narration: string;
  /** Optional on-screen text for titles, labels, or captions. */
  readonly onScreenText?: string;
  /** Source references relevant to this scene. */
  readonly sourceRefs: readonly ArtifactSourceReference[];
  /** Optional reviewer notes for this scene. */
  readonly notes?: string;
}

/** Storyboard artifact consumed by later visual selection and rendering stages. */
export interface StoryboardArtifact {
  /** Shared artifact metadata. */
  readonly metadata: ArtifactMetadata & { readonly kind: "storyboard" };
  /** Ordered scenes that cover the script. */
  readonly scenes: readonly StoryboardScene[];
}

/** Important script claim that must be grounded before approval readiness. */
export interface SourceClaim {
  /** Stable claim identifier referenced from script sections and review flags. */
  readonly claimId: string;
  /** Reviewable claim text. */
  readonly text: string;
  /** Whether this claim blocks readiness when ungrounded. */
  readonly important: boolean;
  /** Source references supporting the claim. */
  readonly sourceRefs: readonly ArtifactSourceReference[];
  /** Optional reviewer or AI notes about the mapping. */
  readonly notes?: string;
}

/** Source claims map artifact linking important script claims to project sources. */
export interface SourceClaimsMapArtifact {
  /** Shared artifact metadata. */
  readonly metadata: ArtifactMetadata & { readonly kind: "source_claims_map" };
  /** Claim mappings keyed by stable claim IDs through the claimId field. */
  readonly claims: readonly SourceClaim[];
}

/** Review flag resolution retained in meaningful content hashes. */
export interface ReviewFlagResolution {
  /** Resolution state used by readiness checks. */
  readonly status: ReviewFlagResolutionStatus;
  /** Human or agent note explaining the resolution. */
  readonly notes?: string;
  /** ISO timestamp when the resolution was recorded. */
  readonly resolvedAt?: string;
  /** Human or agent that recorded the resolution. */
  readonly resolvedBy?: string;
}

/** Factual quality or tone concern attached to an artifact field or claim. */
export interface ReviewFlag {
  /** Stable review flag identifier for edits and readiness reporting. */
  readonly flagId: string;
  /** Machine-readable review concern category. */
  readonly kind: ReviewFlagKind;
  /** Whether this flag blocks approval readiness while unresolved. */
  readonly blocking: boolean;
  /** Artifact kind affected by this flag. */
  readonly artifactKind: ArtifactKind;
  /** Dot-delimited affected path inside the artifact. */
  readonly path: string;
  /** Claim affected by this flag, when applicable. */
  readonly claimId?: string;
  /** Human-readable review concern detail. */
  readonly message: string;
  /** Current resolution state for this flag. */
  readonly resolution: ReviewFlagResolution;
}

/** Complete project-local artifact set persisted atomically for downstream stages. */
export interface ResearchScriptStoryboardArtifactSet {
  /** Explicit bundle schema version for migration and compatibility checks. */
  readonly schemaVersion: typeof artifactSetSchemaVersion;
  /** Project manifest identifier this artifact set belongs to. */
  readonly projectId: string;
  /** Research brief artifact. */
  readonly researchBrief: ResearchBriefArtifact;
  /** Factual explainer script artifact. */
  readonly script: ScriptArtifact;
  /** Storyboard artifact. */
  readonly storyboard: StoryboardArtifact;
  /** Source claims map artifact. */
  readonly sourceClaimsMap: SourceClaimsMapArtifact;
  /** Review flags attached to artifacts, fields, or claims. */
  readonly reviewFlags: readonly ReviewFlag[];
  /** Active version metadata, when the bundle has been persisted. */
  readonly version?: ArtifactSetVersion;
  /** Previous valid versions retained for inspection and recovery. */
  readonly versionHistory: readonly ArtifactSetVersion[];
  /** Source collection hash used when this artifact set was derived. */
  readonly sourceCollectionHash?: string;
  /** ISO timestamp when this artifact set was created. */
  readonly createdAt: string;
  /** ISO timestamp when this artifact set was last updated. */
  readonly updatedAt: string;
}

/** Inline edit operation accepted by the artifact service. */
interface TextArtifactEditOperation {
  /** Named editable field category being changed. */
  readonly field: Exclude<
    EditableFieldKind,
    "storyboard_scene_script_sections" | "storyboard_scene_visual_requirement"
  >;
  /** Artifact kind affected by the edit. */
  readonly artifactKind: ArtifactKind;
  /** Dot-delimited artifact path or stable entity identifier for the edit. */
  readonly path: string;
  /** Replacement text or value for the supported editable field. */
  readonly value: string;
}

/** Structured edit that replaces one scene's approved script-section links atomically. */
export interface StoryboardScriptSectionEditOperation {
  readonly field: "storyboard_scene_script_sections";
  readonly artifactKind: "storyboard";
  /** Stable scene identity whose links are replaced. */
  readonly path: string;
  /** Ordered approved script sections covered by the scene. */
  readonly value: readonly ScriptSectionKind[];
}

/** Structured edit that replaces one scene's visual requirement atomically. */
export interface StoryboardVisualRequirementEditOperation {
  readonly field: "storyboard_scene_visual_requirement";
  readonly artifactKind: "storyboard";
  /** Stable scene identity whose visual requirement is replaced. */
  readonly path: string;
  /** Complete replacement visual requirement validated before persistence. */
  readonly value: VisualRequirement;
}

/** Supported text or structured artifact edit operation. */
export type ArtifactEditOperation =
  | TextArtifactEditOperation
  | StoryboardScriptSectionEditOperation
  | StoryboardVisualRequirementEditOperation
  | {
      readonly field: "linked_scene_narration";
      readonly artifactKind: "storyboard";
      readonly path: string;
      readonly value: {
        readonly narration: string;
        readonly sections: readonly Pick<ScriptSection, "kind" | "text">[];
      };
    };

/** Successful validation result for a complete artifact set. */
export interface ArtifactSetValidationSuccess {
  /** Discriminant indicating the artifact set is safe to make active. */
  readonly valid: true;
  /** Validated complete artifact set. */
  readonly artifactSet: ResearchScriptStoryboardArtifactSet;
  /** Empty issue list retained for consistent caller rendering. */
  readonly issues: readonly [];
}

/** Failed validation result for an artifact set or edit attempt. */
export interface ArtifactSetValidationFailure {
  /** Discriminant indicating the artifact set must not become active. */
  readonly valid: false;
  /** Machine-readable validation issues. */
  readonly issues: readonly ArtifactValidationIssue[];
  /** Latest previous valid version metadata, when available for preservation. */
  readonly previousValidVersion?: ArtifactSetVersion;
}

/** Runtime validation result for artifact-set-shaped values. */
export type ArtifactSetValidationResult = ArtifactSetValidationSuccess | ArtifactSetValidationFailure;

/** Caller choices accepted when proposing schema-2 visual requirement migration. */
export interface LegacyVisualRequirementProposalOptions extends ValidateArtifactSetOptionsShape {
  /** Explicit reviewed replacements keyed by scene ID; omitted scenes receive conservative deterministic proposals. */
  readonly requirementsBySceneId?: Readonly<Record<string, VisualRequirement>>;
}

interface ValidateArtifactSetOptionsShape {
  /** Known project sources used to reject migration proposals with stale source identities. */
  readonly knownSourceIds?: readonly string[];
}

/** Non-activating result returned by the schema-2 visual requirement proposal boundary. */
export type LegacyVisualRequirementProposalResult =
  | {
      readonly status: "proposed";
      readonly artifactSet: ResearchScriptStoryboardArtifactSet;
      readonly issues: readonly [];
    }
  | {
      readonly status: "not-required";
      readonly artifactSet: ResearchScriptStoryboardArtifactSet;
      readonly issues: readonly [];
    }
  | {
      readonly status: "invalid";
      readonly issues: readonly ArtifactValidationIssue[];
    };

/** Claim-source lookup returned to callers without exposing artifact file layout. */
export interface ClaimSourceLookupResult {
  /** Stable claim identifier that was requested. */
  readonly claimId: string;
  /** Claim text as stored in the active source claims map. */
  readonly claimText: string;
  /** Source and evidence references currently mapped to the claim. */
  readonly sourceRefs: readonly ArtifactSourceReference[];
  /** Project source records resolved from sourceRefs. */
  readonly sourceRecords: readonly SourceRecord[];
  /** Validation issues that make the mapping incomplete or unusable. */
  readonly issues: readonly ArtifactValidationIssue[];
}

/** Readiness result consumed by downstream approval and render stages. */
export interface ArtifactReadinessResult {
  /** Overall readiness state for this artifact set. */
  readonly status: ArtifactReadinessStatus;
  /** Active artifact version metadata, when available. */
  readonly version?: ArtifactSetVersion;
  /** Blocking or stale issues that explain a non-ready state. */
  readonly issues: readonly ArtifactValidationIssue[];
  /** Unresolved blocking review flags that prevent approval readiness. */
  readonly unresolvedBlockingFlags: readonly ReviewFlag[];
}
