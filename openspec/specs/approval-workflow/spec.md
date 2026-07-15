# approval-workflow Specification

## Purpose
Defines explicit human approval gates for research brief, script, storyboard, and render-package artifacts, including version/hash binding, stale detection, downstream invalidation, regenerate supersession, and unlock decisions for later workflow stages.

## Requirements
### Requirement: Approval records are explicit and version-bound
The system SHALL create approval records only through an explicit approval operation for supported approval stages and SHALL bind each approval to the approved artifact version and hash.

#### Scenario: Approve research brief artifact
- **WHEN** a caller approves the current research brief/source summary artifact with approver, artifact version, artifact hash, timestamp, and optional notes
- **THEN** the system stores an active approval record for `research_brief` with the supplied approval metadata

#### Scenario: Approve script artifact
- **WHEN** a caller approves the current script artifact with approver, artifact version, artifact hash, timestamp, and optional notes
- **THEN** the system stores an active approval record for `script` with the supplied approval metadata

#### Scenario: Approve storyboard artifact
- **WHEN** a caller approves the current storyboard/video plan artifact with approver, artifact version, artifact hash, timestamp, and optional notes
- **THEN** the system stores an active approval record for `storyboard` with the supplied approval metadata

#### Scenario: Approve render package artifact
- **WHEN** a caller approves the current ready render package with approver, package version, deterministic package hash, timestamp, and optional notes
- **THEN** the system stores an active approval record for `render_package` with the supplied approval metadata

#### Scenario: Reject unsupported approval stage
- **WHEN** a caller attempts to approve a stage other than `research_brief`, `script`, `storyboard`, or `render_package`
- **THEN** the system rejects the approval with a structured validation issue and preserves existing approval state

### Requirement: Approval creation validates current artifact metadata
The system SHALL reject approval records whose artifact version or hash does not match the current artifact metadata for the target stage.

#### Scenario: Accept matching artifact metadata
- **WHEN** a caller approves a supported stage with artifact version and hash matching the current artifact metadata
- **THEN** the system records the approval and registers a manifest approval reference for the matching artifact

#### Scenario: Reject stale artifact version
- **WHEN** a caller approves a supported stage with an artifact version that is older than the current artifact version
- **THEN** the system rejects the approval as stale and leaves the previous active approval unchanged

#### Scenario: Reject mismatched artifact hash
- **WHEN** a caller approves a supported stage with an artifact hash that differs from the current artifact hash
- **THEN** the system rejects the approval as mismatched and leaves the previous active approval unchanged

#### Scenario: Reject blocked artifact readiness
- **WHEN** a caller approves a supported stage whose artifact readiness is blocked or stale
- **THEN** the system rejects the approval with readiness issues describing why the artifact cannot be approved

### Requirement: Approval reads report active, missing, stale, and invalidated states
The system SHALL expose approval reads that distinguish active approvals from missing, stale, invalidated, and superseded approval states.

#### Scenario: Read active approval
- **WHEN** a caller reads approval state for a stage whose active approval still matches the current artifact version and hash
- **THEN** the system returns the active approval record and reports it as current

#### Scenario: Read missing approval
- **WHEN** a caller reads approval state for a supported stage with no prior approval record
- **THEN** the system reports the approval as missing without inferring approval from artifact existence

#### Scenario: Read stale approval after artifact edit
- **WHEN** the current artifact version or hash differs from the active approval record
- **THEN** the system reports the approval as stale with the approved and current artifact metadata

#### Scenario: Read invalidated approval
- **WHEN** a prior approval was explicitly invalidated by a regenerate request or upstream invalidation operation
- **THEN** the system reports the invalidation reason and does not treat the approval as active

### Requirement: Artifact changes invalidate related approvals and downstream stages
The system SHALL invalidate or mark stale approval records when relevant artifact versions or hashes change and SHALL request downstream stale-stage updates when configured dependencies are affected.

#### Scenario: Research edit stales research approval and downstream stages
- **WHEN** an accepted edit changes the research brief artifact hash after research approval exists
- **THEN** the system reports the research approval as stale and marks dependent script, storyboard, narration, render-package, and render stages stale or locked according to configured dependencies

#### Scenario: Script edit stales script approval and downstream stages
- **WHEN** an accepted edit changes the script artifact hash after script approval exists
- **THEN** the system reports the script approval as stale and marks dependent storyboard, narration, subtitle, render-package, and render stages stale or locked according to configured dependencies

#### Scenario: Storyboard edit stales storyboard approval and render stages
- **WHEN** an accepted edit changes the storyboard artifact hash after storyboard approval exists
- **THEN** the system reports the storyboard approval as stale and marks dependent render-package and render stages stale or locked according to configured dependencies

#### Scenario: Render package change stales package approval and render stage
- **WHEN** the active render-package version or hash changes, a package member no longer matches its declared identity, or a bound upstream artifact becomes non-current
- **THEN** the system reports the render-package approval as stale and marks the render stage stale or locked with the affected package or upstream identity

#### Scenario: Rejected edit preserves approval state
- **WHEN** an artifact edit is rejected during validation and does not change the current artifact version or hash
- **THEN** the system leaves approval records and downstream stage statuses unchanged

### Requirement: Stage unlock decisions are queryable
The system SHALL expose stage unlock decisions for later callers based on current artifact readiness, approval freshness, and upstream approval dependencies.

#### Scenario: Unlock script generation after research approval
- **WHEN** the research brief artifact is ready and has a current research approval
- **THEN** the system reports script generation as unlocked

#### Scenario: Lock script generation without research approval
- **WHEN** the research brief artifact exists but has no current research approval
- **THEN** the system reports script generation as locked with a missing-approval reason

#### Scenario: Unlock narration after script approval
- **WHEN** the script artifact is ready and has a current script approval
- **THEN** the system reports narration and subtitle generation as unlocked

#### Scenario: Unlock render-package preparation after storyboard approval
- **WHEN** upstream approvals are current and the storyboard artifact is ready with a current storyboard approval
- **THEN** the system reports render-package preparation as unlocked

#### Scenario: Unlock render preparation after package approval
- **WHEN** upstream approvals are current and the render package is ready with a current approval bound to its active version and hash
- **THEN** the system reports render preparation as unlocked

#### Scenario: Lock downstream stage for stale upstream approval
- **WHEN** an upstream approval required by a downstream stage is stale or invalidated
- **THEN** the system reports the downstream stage as locked with the stale or invalidated approval reason

### Requirement: Request-regenerate flows supersede prior approval state
The system SHALL allow callers to record a regenerate request for an approval stage and SHALL supersede or invalidate prior approvals affected by that request.

#### Scenario: Regenerate research supersedes downstream approvals
- **WHEN** a caller requests regeneration for the research brief stage after approvals exist
- **THEN** the system records the research approval as superseded and locks dependent script, storyboard, narration, and render stages until new current approvals are recorded

#### Scenario: Regenerate script supersedes script-dependent approvals
- **WHEN** a caller requests regeneration for the script stage after script or storyboard approvals exist
- **THEN** the system records affected approvals as superseded and locks dependent narration, storyboard, and render stages until new current approvals are recorded

#### Scenario: Regenerate storyboard supersedes storyboard approval
- **WHEN** a caller requests regeneration for the storyboard stage after storyboard approval exists
- **THEN** the system records the storyboard approval as superseded and locks render preparation until a new current storyboard approval is recorded

### Requirement: Minimal entrypoint exposes approval operations
The system SHALL expose a minimal scriptable entrypoint for approval creation, approval reads, approval invalidation, regenerate supersession, stale warning reads, and unlock-decision reads.

#### Scenario: Use approval entrypoint in automated tests
- **WHEN** automated tests call the approval entrypoint
- **THEN** they can exercise approval creation, version/hash mismatch rejection, stale approval detection, invalidation, regenerate supersession, downstream stale-stage updates, and unlock decisions without a browser UI

#### Scenario: Entrypoint hides approval file layout
- **WHEN** callers use the approval entrypoint
- **THEN** callers receive structured approval and unlock results without needing to know project-local approval filenames
