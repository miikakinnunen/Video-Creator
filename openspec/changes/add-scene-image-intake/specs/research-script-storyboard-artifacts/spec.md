## MODIFIED Requirements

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

## ADDED Requirements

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
