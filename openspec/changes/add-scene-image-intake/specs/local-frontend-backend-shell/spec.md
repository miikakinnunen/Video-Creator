## MODIFIED Requirements

### Requirement: Source issues are actionable from the UI

The system SHALL show source issue cards with route-backed actions for retry, remove, paste text, record screenshot metadata, and continue-with-warning. The existing screenshot metadata control SHALL explicitly state that it does not upload image bytes or assign final-video scene media.

#### Scenario: Source issue card exposes available recovery actions

- **WHEN** a captured source has a warning or blocking issue
- **THEN** the Sources tab shows an issue card with only the actions allowed by source state

#### Scenario: Source recovery action updates project state

- **WHEN** an operator chooses retry, remove, paste text, record screenshot metadata, or continue-with-warning on a source issue
- **THEN** the backend applies the selected source operation and the frontend refreshes the source issue state

## ADDED Requirements

### Requirement: Storyboard exposes an image attachment and visual intent workflow
The local shell SHALL expose scene-bound Change visual to image, image selection, preview, Fit/Fill, rights/attribution entry, explicit Attach/Replace, persisted assignment state, and reviewed reconciliation through typed domain-backed controls.

#### Scenario: Guided intent change requires review
- **WHEN** an operator saves Change visual to image for an approved graphic scene
- **THEN** the shell explains actual approval/downstream effects including shared-version Research/Script reapproval when stale, exposes storyboard review and reapproval, and enables the file picker only after the new approval is current

#### Scenario: Attach supplied image
- **WHEN** an operator chooses a supported image for a current supplied-image scene, previews fit, enters metadata and confirms attachment
- **THEN** the client sends actual file bytes, the backend uses production intake, and refreshed scene state shows stable assignment identity, preview, framing, warnings and readiness without requiring filesystem edits

#### Scenario: Cancel selection or fail attachment
- **WHEN** the operator cancels before attachment or intake fails
- **THEN** the previous assignment remains visible and a failed attachment does not undo a previously saved editorial edit or claim the new image was attached

#### Scenario: Restart restores actual assignment
- **WHEN** services restart and the operator reopens the project
- **THEN** scene state is reconstructed from persisted registry, ledger and verified bytes, including framing and warnings

#### Scenario: Obsolete response cannot change another scene
- **WHEN** project or scene selection changes while an upload, preview or state request is pending
- **THEN** its late response cannot overwrite the newly selected context or clear another action's busy state

#### Scenario: Review stale assignments
- **WHEN** storyboard reapproval leaves a stale ledger
- **THEN** the shell presents reviewed carry-forward/reset choices and does not offer image attachment as a way to silently rebind all prior scenes

### Requirement: Default backend provides safe typed image routes
The default local backend SHALL construct real image-intake dependencies and provide bounded multipart upload, scene visual-state, framing update, explicit reconciliation and registered-image preview operations. Routes SHALL delegate authority and mutations to domain services and return typed subject-specific validation, conflict, unavailable and recovery outcomes without exposing local absolute paths.

#### Scenario: Default startup reaches production intake
- **WHEN** a real fixture image is posted through the default-startup route for a current approved scene
- **THEN** its actual bytes reach the production store and coordinated repository without test-only injection

#### Scenario: Serve registered image preview
- **WHEN** a registered image ID belongs to the requested project and its current contained bytes match registered identity
- **THEN** preview returns the inspected image MIME with nosniff and the same orientation/framing semantics as package composition

#### Scenario: Reject arbitrary preview path
- **WHEN** a request identifies another project's asset, supplies a raw path, or references missing, altered or unsafe bytes
- **THEN** preview returns typed recovery without reading an arbitrary local file or silently serving changed content

#### Scenario: Intake unavailable is honest
- **WHEN** an explicitly constructed backend lacks image dependencies or valid local decoder/storage capability
- **THEN** image operations return actionable unavailable state while other project resources remain inspectable

### Requirement: Image mutations reconcile package and workflow guidance
The shell SHALL refresh authoritative visual, approval and dashboard state after successful image or intent mutations, preserve explicit stage inspection, and explain stale package/request recovery without running external authoring automatically.

#### Scenario: Replacement requires a successor package
- **WHEN** an image or its framing changes after package request creation or package approval
- **THEN** the shell preserves prior task/package/output evidence and directs a fresh request, external authoring, import, review and approval before rendering current inputs

#### Scenario: Resolve media blocker before external graphics request
- **WHEN** an unresolved supplied-image requirement blocks request preparation
- **THEN** Render identifies the scene and links to its Storyboard image controls, and successful attachment refreshes preparation without inventing fulfilled graphics or narration readiness

#### Scenario: Scope remains image only
- **WHEN** an operator selects video or looks for footage audio controls
- **THEN** the image workflow rejects video with supported-image guidance and exposes no working video playback or audio insertion claim
