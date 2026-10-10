## ADDED Requirements

### Requirement: Shell workflow progression is projected from current domain evidence
The local backend SHALL project the canonical ordered shell stages from current source approval, active editorial artifacts, editorial approvals, narration readiness, render workflow, output evidence, and relevant persisted failure or stale state. Project list, open, select, resume, and readiness responses SHALL use the same projection and SHALL NOT depend on raw manifest stage keys matching shell stage identifiers.

#### Scenario: Approved sources resume at editorial import
- **WHEN** a project has a current source approval and no active editorial artifact bundle
- **THEN** the shell reports Sources complete and resumes at Research Brief with guidance to generate and import the artifact bundle

#### Scenario: Imported bundle resumes at Research Brief
- **WHEN** a project has current approved sources and a valid active research/script/storyboard artifact bundle without a current research approval
- **THEN** the shell reports Research Brief as the current resume stage even when the manifest registers the bundle under a producer-oriented `artifacts` stage

#### Scenario: Editorial approvals advance in order
- **WHEN** the active bundle is ready and Research Brief, Script, or Storyboard receives its current approval
- **THEN** the projection advances the resume stage to Script, Storyboard, or Narration/Subtitles respectively

#### Scenario: Blocking review flag keeps editorial recovery visible
- **WHEN** an active artifact bundle contains an unresolved blocking review flag
- **THEN** the shell resumes at the earliest affected editorial review stage, displays the blocker, and does not enable approval that the artifact service rejects

#### Scenario: Reopen preserves projected progression
- **WHEN** an operator closes and reopens or reloads a project after source approval, artifact import, or editorial approval
- **THEN** the backend recomputes the same resume stage and readiness from durable domain state

#### Scenario: Partial downstream read preserves earlier progression
- **WHEN** a later-stage dependency is unavailable while source, artifact, or approval state remains readable
- **THEN** the shell preserves the readable earlier-stage projection and marks only affected later stages unavailable or blocked

### Requirement: Workflow-changing mutations reconcile dashboard state
The frontend SHALL reconcile the complete dashboard projection after a successful mutation that can change workflow progression, while preserving explicit inspection navigation except when the completed action advances the currently recommended stage.

#### Scenario: Successful artifact import advances review
- **WHEN** an operator imports a valid editorial artifact bundle
- **THEN** the app refreshes dashboard and artifact state and selects Research Brief without requiring project reload

#### Scenario: Successful editorial approval advances review
- **WHEN** an operator approves the current recommended Research Brief, Script, or Storyboard stage
- **THEN** the app refreshes the dashboard and selects the newly recommended stage

#### Scenario: Source mutation refreshes progression
- **WHEN** an operator removes or approves sources
- **THEN** the app refreshes source state and the dashboard projection so stale approval and downstream guidance are immediately visible

#### Scenario: Refresh does not steal explicit inspection
- **WHEN** the operator is inspecting a stage other than the current recommended stage and a non-progression refresh completes
- **THEN** the app preserves the explicitly selected stage while updating its badges and guidance

### Requirement: Blocking artifact review flags are actionable in the shell
The local shell SHALL expose stage-relevant artifact review flags and SHALL provide an explicit resolution operation that requires operator notes, delegates to the artifact service, and refreshes artifact version, readiness, approval state, and workflow progression.

#### Scenario: Display unresolved review flag
- **WHEN** an active artifact has an unresolved review flag
- **THEN** its affected review tab displays stable flag identity, kind, message, blocking state, resolution state, and appropriate recovery guidance

#### Scenario: Resolve review flag with notes
- **WHEN** an operator submits non-empty resolution notes for an unresolved flag
- **THEN** the backend delegates the versioned resolution to the artifact service and the refreshed shell shows the flag resolved and the new artifact metadata

#### Scenario: Resolution updates approval eligibility
- **WHEN** the final unresolved blocking review flag is resolved and no other readiness issue remains
- **THEN** refreshed approval controls use the resulting ready state and exact current stage-specific artifact hash

#### Scenario: Source-grounding flag recommends regeneration
- **WHEN** a review flag indicates stale or conflicting source evidence that requires source changes
- **THEN** the shell keeps source update, reapproval, and regeneration guidance visible rather than implying that dismissal alone makes the evidence current

### Requirement: Sources tab supports pre-capture candidate curation
The Sources tab SHALL expose a remove action for every active source row, including healthy pending candidates returned by automated discovery, without requiring that the source first enter an issue state.

#### Scenario: Remove undesired discovered candidate
- **WHEN** an operator reviews an active pending discovered source and chooses Remove source before capture
- **THEN** the frontend calls the existing per-source removal route, disables conflicting controls while pending, and refreshes the source workflow

#### Scenario: Removed row is visibly inactive
- **WHEN** source workflow state contains a removed source record
- **THEN** the Sources tab identifies it as removed and does not offer capture or repeated active-source removal actions for it

#### Scenario: Removing one candidate preserves others
- **WHEN** an operator removes one of several pending candidates
- **THEN** all unrelated candidates and captured sources remain visible and unchanged

### Requirement: Real-service shell progression has regression coverage
The system SHALL verify workflow projection and recovery against default service wiring and persisted project files in addition to fixture-based route and component tests.

#### Scenario: Persisted workflow progresses across restart
- **WHEN** an integration test approves sources, imports a valid bundle, records editorial approvals, and reopens the project
- **THEN** each reopened dashboard resumes at the stage derived from the persisted service evidence

#### Scenario: Pending-source removal survives reload
- **WHEN** an integration test removes a pending discovery candidate and reloads the project before capture
- **THEN** the candidate remains removed, is not captured, and is absent from active readiness

#### Scenario: Review-flag resolution refreshes readiness
- **WHEN** an integration test resolves the final blocking flag with notes through the shell route
- **THEN** the persisted artifact version advances and the shell recomputes approval eligibility and workflow guidance
