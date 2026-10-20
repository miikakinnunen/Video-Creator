# research-script-storyboard-artifacts Specification

## Purpose
TBD - created by archiving change research-script-storyboard-artifacts. Update Purpose after archive.
## Requirements
### Requirement: Required AI artifact set is validated
The system SHALL validate a project-local artifact set containing `research_brief`, `script`, `storyboard`, and `source_claims_map` before making it active for downstream stages.

#### Scenario: Accept complete artifact set
- **WHEN** a caller imports or saves an artifact set containing valid research brief, script, storyboard, and source-claims-map artifacts
- **THEN** the system records the artifact set as valid and makes it available for downstream readiness checks

#### Scenario: Reject missing required artifact
- **WHEN** a caller imports or saves an artifact set missing any required artifact kind
- **THEN** the system rejects the artifact set with a structured validation issue identifying the missing artifact kind

#### Scenario: Reject unsupported artifact kind
- **WHEN** a caller imports or saves an artifact set containing an unsupported artifact kind
- **THEN** the system rejects the artifact set with a structured validation issue without replacing the active valid artifact set

#### Scenario: Reject malformed artifact structure
- **WHEN** a caller imports or saves an artifact whose required fields are malformed
- **THEN** the system rejects the artifact set with field-level validation issues and preserves the previous valid artifact version when present

### Requirement: Script artifacts represent factual explainer structure
The system SHALL require script artifacts to represent a neutral factual explainer structure with hook, context, timeline, why-it-matters, competing interpretations where relevant, and grounded conclusion sections.

#### Scenario: Accept neutral explainer script
- **WHEN** a script artifact includes the required explainer sections with non-empty reviewable text
- **THEN** the system treats the script structure as valid

#### Scenario: Reject script missing required section
- **WHEN** a script artifact omits hook, context, timeline, why-it-matters, or grounded conclusion
- **THEN** the system rejects the script artifact with a validation issue naming the missing section

#### Scenario: Allow absent competing interpretations with reason
- **WHEN** a script artifact has no competing interpretations but records why none are relevant
- **THEN** the system treats that portion of the script as valid

### Requirement: Artifact versions and hashes change after meaningful edits
The system SHALL assign stable version and hash metadata to each active artifact set and update that metadata after meaningful content or review-state edits.

#### Scenario: Create first artifact version
- **WHEN** a valid artifact set is saved for a project with no active artifact set
- **THEN** the system stores version metadata, a deterministic content hash, created timestamp, updated timestamp, and manifest artifact registration

#### Scenario: Advance version after content edit
- **WHEN** a caller edits a supported summary, script, storyboard, claim, or review field
- **THEN** the system persists the edit, advances the artifact version, computes a new hash, and registers the updated artifact reference

#### Scenario: Preserve version after no-op edit
- **WHEN** a caller submits an edit that does not change meaningful artifact content or review state
- **THEN** the system leaves the artifact version and hash unchanged

### Requirement: Inline artifact edits preserve structure
The system SHALL persist inline edits only for supported editable fields while preserving the required artifact structure.

#### Scenario: Edit research summary
- **WHEN** a caller edits a supported research brief summary field
- **THEN** the system saves the updated summary and keeps the rest of the artifact set valid

#### Scenario: Edit script section text
- **WHEN** a caller edits the text of a supported script section
- **THEN** the system saves the updated text and keeps the required script section identity intact

#### Scenario: Edit storyboard scene field
- **WHEN** a caller edits a supported storyboard scene field
- **THEN** the system saves the updated scene field and keeps scene ordering, timing, and source references valid

#### Scenario: Reject unsupported edit path
- **WHEN** a caller attempts to edit an unsupported artifact path or structural field
- **THEN** the system rejects the edit with a structured validation issue and preserves the active artifact set unchanged

### Requirement: Important script claims map to project sources
The system SHALL validate and expose mappings between important script claims and project source records or captured source references.

#### Scenario: Resolve claim to source records
- **WHEN** a caller requests source mappings for an important script claim with valid source references
- **THEN** the system returns the claim, mapped source IDs, and available captured evidence references

#### Scenario: Reject claim map with unknown source
- **WHEN** the source-claims-map references a source ID that is not present in the project source collection
- **THEN** the system rejects the artifact set with a validation issue identifying the unknown source reference

#### Scenario: Report ungrounded important claim
- **WHEN** an important script claim has no valid source mapping
- **THEN** the system reports the claim as ungrounded and blocks ready-for-approval status

### Requirement: Review flags identify factual quality concerns
The system SHALL represent review flags for unsupported claims, hype, sensational phrasing, political dunking, fake certainty, and other groundedness or tone concerns.

#### Scenario: Flag unsupported claim
- **WHEN** validation or a caller marks a claim as unsupported
- **THEN** the system records a review flag tied to the affected claim or script section

#### Scenario: Flag sensational or hype phrasing
- **WHEN** validation or a caller marks script language as hype, sensational, or fake certainty
- **THEN** the system records a review flag tied to the affected script field

#### Scenario: Flag political dunking
- **WHEN** validation or a caller marks script language as political dunking
- **THEN** the system records a review flag tied to the affected script field

#### Scenario: Resolve review flag
- **WHEN** a caller records a supported resolution for a review flag
- **THEN** the system persists the resolution and includes it in the next artifact version and hash calculation

### Requirement: Invalid imports preserve previous valid artifact versions
The system SHALL preserve the latest valid artifact set when a later import, save, or edit fails validation.

#### Scenario: Failed reimport keeps previous valid artifact set
- **WHEN** a project already has a valid active artifact set and a later handoff import fails artifact validation
- **THEN** the system keeps the previous valid artifact set readable and returns validation issues for the failed import

#### Scenario: Successful reimport advances active artifact set
- **WHEN** a project already has a valid active artifact set and a later handoff import validates successfully
- **THEN** the system records a new active version while preserving previous version metadata for inspection or recovery

#### Scenario: Malformed persisted artifact is not loaded as active
- **WHEN** the active artifact file on disk is malformed or violates the supported schema
- **THEN** the system reports the invalid state and exposes the latest previous valid version when available

### Requirement: Artifact readiness is computed for downstream stages
The system SHALL compute artifact readiness from required artifact presence, validation state, source grounding, source-readiness currency, unresolved review flags, and current artifact version metadata.

#### Scenario: Ready artifact set
- **WHEN** all required artifacts are valid, important claims are grounded, source readiness is current, and no blocking review flags remain unresolved
- **THEN** the system reports artifact readiness as ready with the active artifact version and hash

#### Scenario: Block readiness for validation issues
- **WHEN** any required artifact is missing, malformed, or unsupported
- **THEN** the system reports artifact readiness as blocked with validation issues

#### Scenario: Block readiness for stale source approval
- **WHEN** the artifact set was derived from a source collection whose approval is stale or no longer matches the current source hash
- **THEN** the system reports artifact readiness as blocked or stale with the source-readiness issue

#### Scenario: Block readiness for unresolved review flags
- **WHEN** an artifact set contains unresolved blocking review flags
- **THEN** the system reports artifact readiness as blocked with the affected flags

### Requirement: Artifact changes mark downstream stages stale
The system SHALL mark configured downstream stages stale when an accepted artifact version or hash change invalidates later workflow outputs.

#### Scenario: Mark downstream stages stale after accepted edit
- **WHEN** an accepted artifact edit changes the active artifact version or hash after downstream stages have completed or been approved
- **THEN** the system marks configured downstream stages stale and records the changed artifact as the stale reason

#### Scenario: Do not stale downstream stages after rejected edit
- **WHEN** an artifact edit or import is rejected during validation
- **THEN** the system leaves downstream stage statuses unchanged

#### Scenario: Do not stale unrelated stages
- **WHEN** an artifact changes for a stage with no configured dependency on an unrelated stage
- **THEN** the system does not mark the unrelated stage stale

### Requirement: Minimal entrypoint exposes artifact operations
The system SHALL expose a minimal scriptable entrypoint for artifact import, load, save/edit, validation, claim-source lookup, readiness reads, and review-flag updates.

#### Scenario: Use entrypoint in automated tests
- **WHEN** automated tests call the artifact entrypoint
- **THEN** they can exercise artifact import, validation, edit persistence, version/hash generation, claim-source lookup, readiness, review-flag updates, previous-valid preservation, and stale-stage updates without a browser UI or external AI service

#### Scenario: Entrypoint hides artifact file layout
- **WHEN** callers use the artifact entrypoint
- **THEN** callers receive structured artifact, validation, readiness, claim-source, edit, and review results without needing to know project-local artifact filenames beyond stable project and artifact identifiers

### Requirement: Artifact metadata supports approval freshness checks
The system SHALL expose current artifact version and hash metadata for approval-stage artifacts in a stable form that approval workflow callers can use to verify freshness.

#### Scenario: Read research approval metadata
- **WHEN** an approval workflow caller requests current metadata for the research brief/source summary stage
- **THEN** the system returns the current research artifact version and hash needed for approval validation

#### Scenario: Read script approval metadata
- **WHEN** an approval workflow caller requests current metadata for the script stage
- **THEN** the system returns the current script artifact version and hash needed for approval validation

#### Scenario: Read storyboard approval metadata
- **WHEN** an approval workflow caller requests current metadata for the storyboard/video plan stage
- **THEN** the system returns the current storyboard artifact version and hash needed for approval validation

#### Scenario: Report missing approval metadata
- **WHEN** no active valid artifact exists for a requested approval stage
- **THEN** the system reports that approval metadata is unavailable without inventing a version or hash

### Requirement: Artifact changes are observable by approval workflow callers
The system SHALL expose accepted artifact version/hash changes in a form the approval workflow can use to mark related approvals stale or superseded.

#### Scenario: Report accepted artifact change
- **WHEN** an artifact import or edit is accepted and changes the active artifact version or hash
- **THEN** the system exposes the changed approval stage, previous metadata when known, and current metadata to approval workflow callers

#### Scenario: Ignore rejected artifact change for approvals
- **WHEN** an artifact import or edit is rejected and leaves the active artifact version and hash unchanged
- **THEN** the system does not report an approval-affecting artifact change

### Requirement: Storyboard scenes link structurally to approved script sections
The system SHALL require every storyboard scene to declare one or more stable script section IDs and SHALL validate scene narration against the linked approved script text using deterministic normalization.

#### Scenario: Accept structured script linkage
- **WHEN** ordered storyboard scenes cover every spoken approved script section and their normalized narration agrees with the linked section text
- **THEN** the artifact set is valid for storyboard approval and later production timeline generation

#### Scenario: Reject prose-only linkage
- **WHEN** a scene refers to script content only through narration, visual description, or notes without structured section IDs
- **THEN** artifact validation reports the missing structured linkage and does not treat text similarity as approval-safe identity

#### Scenario: Reject divergent storyboard narration
- **WHEN** concatenated normalized scene narration for a linked section materially differs from the approved script section text
- **THEN** artifact validation reports the divergent scene and section IDs and blocks production timeline readiness

#### Scenario: Guide legacy storyboard migration
- **WHEN** an existing storyboard lacks structured script links
- **THEN** the system preserves it for review, reports required linkage edits, and requires current storyboard approval after migration

### Requirement: Storyboard scenes declare structured visual requirements
The system SHALL require every storyboard scene to declare one stable structured visual requirement while retaining prose visual description only as a creative brief. The supported kinds SHALL include `supplied-image`, which declares image intent without requiring a pre-existing asset ID.

#### Scenario: Accept generated graphic requirement
- **WHEN** a storyboard scene declares a stable requirement ID, `generated-graphic` kind, and non-empty brief with valid source/data identities when supplied
- **THEN** artifact validation accepts the visual requirement without inferring its kind from prose keywords

#### Scenario: Accept source capture or approved asset requirement
- **WHEN** a storyboard scene declares `source-capture` with known source identities or `approved-asset` with a known asset identity
- **THEN** artifact validation preserves those structured identities for downstream materialization

#### Scenario: Accept footage placeholder or typography-only requirement
- **WHEN** a storyboard scene explicitly declares `footage-placeholder` or `typography-only` with its stable identity and required details
- **THEN** artifact validation preserves the declared intent while leaving downstream fulfillment decisions to visual materialization

#### Scenario: Reject prose-only visual readiness
- **WHEN** a current-schema storyboard scene has visual prose but lacks a valid structured visual requirement
- **THEN** artifact validation reports the scene-specific malformed or missing requirement and does not treat words such as chart, map, screenshot, generated, or approved as structured readiness

#### Scenario: Approve image intent before uploading
- **WHEN** a scene declares a unique stable requirement ID, `supplied-image` kind and non-empty brief without an asset ID
- **THEN** validation accepts its editorial structure while downstream visual readiness remains unresolved until an image is attached

#### Scenario: Existing storyboard remains readable
- **WHEN** a supported existing schema-3 storyboard uses only previously supported kinds
- **THEN** it loads without automatic migration, reapproval or identity changes caused solely by the new kind

### Requirement: Legacy visual requirements migrate through review
The system SHALL preserve legacy prose-only storyboards for inspection and guide callers to add structured visual requirements through normal versioned artifact mutation and approval behavior.

#### Scenario: Guide legacy storyboard migration
- **WHEN** a legacy storyboard lacks structured visual requirements
- **THEN** the system reports each affected scene and may propose migration values without activating those values or claiming they were approved

#### Scenario: Migrated requirements require current approval
- **WHEN** proposed or manually authored structured visual requirements are accepted into the storyboard
- **THEN** the artifact version and hash advance and downstream callers require a current storyboard approval bound to the changed content

#### Scenario: Failed migration preserves previous artifact
- **WHEN** a migration candidate has unknown sources, invalid asset identities, duplicate requirement IDs, or malformed kind-specific details
- **THEN** the system rejects the candidate and preserves the previous readable artifact version

### Requirement: Image intent changes are explicit versioned storyboard edits
The system SHALL provide a guarded structured edit for changing a scene to supplied-image, preserving scene/requirement identities, script linkage, ordering and timing, updating the visual brief and description coherently, and using normal artifact versioning and approval invalidation.

#### Scenario: Change graphic to image intent
- **WHEN** an operator explicitly saves a revised image brief for a generated-graphic scene against current artifact identity
- **THEN** the system saves a supplied-image requirement and coherent visual description, invalidates storyboard approval through normal workflow behavior, and requires current reapproval before image attachment

#### Scenario: Reject obsolete edit
- **WHEN** the storyboard changed after the operator loaded the intent editor
- **THEN** the edit returns refresh guidance without overwriting newer content or approvals

#### Scenario: Cancel or reject visual edit
- **WHEN** an operator cancels before saving or submits an invalid brief
- **THEN** the active artifact, approval and downstream state remain unchanged

#### Scenario: Preserve shared-version approval freshness
- **WHEN** a meaningful image-intent edit changes only Storyboard content and advances the shared artifact-bundle version
- **THEN** content-change reporting identifies Storyboard only, existing Research/Script/Storyboard approvals follow their existing version-bound freshness rules, and the system does not silently retain approvals against an obsolete bundle version

#### Scenario: Identical guarded intent edit is unchanged
- **WHEN** the operator repeats the same image intent against current expected bundle identity
- **THEN** no semantic version, approval freshness or workspace registration changes
