## MODIFIED Requirements

### Requirement: Handoff supports manifest-owned render-package work
The system SHALL support `render-package` task requests whose primary structured output declares schema ID `video-render-package.v1` and whose manifest owns the complete multi-file package membership.

#### Scenario: Create render-package task request
- **WHEN** a caller creates a `render-package` task with current project artifact inputs, a target skill, `render-package/manifest.json` as the primary structured output, and an optional Markdown report
- **THEN** the system stores the request and expected package contract without requiring callers to declare an opaque directory output

#### Scenario: Reject render-package request without manifest contract
- **WHEN** a `render-package` request omits the primary manifest, declares a different schema ID, or attempts to use an opaque directory as the package output
- **THEN** the system rejects the request with structured contract issues and preserves existing handoff task files

#### Scenario: Application-prepared task declares complete authoring inputs
- **WHEN** the production workflow creates a render-package handoff after current input preparation
- **THEN** every required editorial, timeline, narration, caption/export, audio, visual ledger, and asset registry artifact is declared with its exact normalized registered input identity, and deterministic instructions scope original-composition recording to eligible current scene/requirement IDs

#### Scenario: Producer refreshes identities after authorized resolution
- **WHEN** the producer fulfills explicitly unresolved supported graphics through the documented production-backed command
- **THEN** it rereads current visual-materialization, registry, and workspace identities before sealing the six-field package snapshot and does not treat the pre-resolution snapshot as current

#### Scenario: Unfulfilled evidence cannot produce a valid candidate
- **WHEN** a required input is absent, stale, failed, or still unresolved after bounded composition authoring, or the recording boundary is unavailable
- **THEN** producer guidance requires exact blocking recovery and prior-candidate preservation rather than a manifest claiming valid validation

#### Scenario: Legacy timeline-only request remains readable
- **WHEN** an existing task lacks preparation records or the new bounded authorization
- **THEN** it remains discoverable without rewriting request/status/result history and invocation or rerun guidance directs the operator to explicit preparation and a refreshed request

#### Scenario: Authorization does not broaden approved intent
- **WHEN** canonical request instructions authorize original graphic composition
- **THEN** they preserve compatible operator constraints and exclude unsupported requirement kinds, additional media acquisition, editorial/audio edits, task publication, import, approval, and final rendering

