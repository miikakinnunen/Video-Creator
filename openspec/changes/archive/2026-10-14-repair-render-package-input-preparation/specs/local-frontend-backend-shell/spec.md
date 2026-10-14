## MODIFIED Requirements

### Requirement: Operator can complete render-package handoff and approval workflow
The system SHALL guide the operator through discovery and durable selection of existing handoffs, request creation, external skill invocation, selected-task status/import, rerun recovery, manifest-owned preview, and explicit approval of the exact current ready package without launching an AI agent, reading project files in the browser, or displaying transient state from another handoff.

#### Scenario: Backend prepares the exact package request
- **WHEN** current approved editorial, narration, caption, audio, and timeline inputs are eligible and explicit preparation has ensured current registry and ledger records
- **THEN** the aggregate workflow returns an exact backend-prepared `render-package` request containing exact registered editorial, timeline, narration, rich caption/export, verified audio, visual ledger, and asset registry declarations, bounded original-composition authorization, and the canonical `video-render-package.v1` manifest/report outputs for the frontend to submit unchanged

#### Scenario: Package request preparation is independently blocked
- **WHEN** required upstream evidence is missing, stale, failed, corrupt, unsupported for bounded authoring, or noncanonical
- **THEN** the aggregate workflow returns typed blocked request-preparation guidance while preserving other readable package, render, and quality resources

#### Scenario: Discover and select existing render-package handoff
- **WHEN** a project contains one or more existing render-package tasks
- **THEN** the aggregate and UI expose their validated summaries, allow explicit selection, and bind status, instruction, import, mutation feedback, and rerun actions to the selected task

#### Scenario: Restore selected handoff after refresh
- **WHEN** the operator refreshes stage data or reloads the browser with a project-valid selected task ID in the URL
- **THEN** every production-workflow read includes that task ID and the UI restores the same selected handoff without creating a new request

#### Scenario: Recommend a handoff without replacing explicit selection
- **WHEN** the Render tab loads without an explicit selected task
- **THEN** the aggregate recommends the newest valid non-imported render-package task, falling back to the newest valid task, while any later explicit operator selection remains authoritative

#### Scenario: Create request and show external invocation
- **WHEN** current upstream inputs unlock render-package preparation and the operator explicitly creates a request
- **THEN** the UI displays stable task status, declared inputs and manifest output, target `video-render-package` skill, and copyable external invocation guidance without claiming the agent is running

#### Scenario: Clear state when selecting another handoff
- **WHEN** an operator changes from handoff A to handoff B while A has loaded instructions, task overrides, operation issues, or mutation feedback
- **THEN** no A-scoped state remains visible under B while B's authoritative state loads, and any late A response is ignored

#### Scenario: Offer lifecycle-valid package actions
- **WHEN** the selected task is pending, recovery-required, imported, approved, or otherwise terminal
- **THEN** the UI identifies the next valid action, labels instruction generation as external guidance rather than execution, suppresses duplicate operations, and explains prerequisites for unavailable secondary actions

#### Scenario: Import valid selected package and preview evidence
- **WHEN** the operator imports completed output for the selected render-package handoff successfully
- **THEN** the UI retains that task selection, refreshes to the active package identity, and displays manifest-owned preview members, render settings, input identities, warnings, and attribution summary

#### Scenario: Resolved failed import shows exact selected-task recovery
- **WHEN** selected-task import returns a structured invalid or recovery-required result for stale upstream input or a missing, changed, unsafe, external, or undeclared package member, including through an HTTP-success response
- **THEN** the UI preserves the selected task and prior active package state, displays every exact affected input or member, and exposes rerun instructions for that same task

#### Scenario: Approve exact displayed package
- **WHEN** the previewed package is current and ready and the operator submits approval
- **THEN** the UI sends its exact package version and hash, displays the refreshed current approval, and unlocks rendering only for that identity

#### Scenario: Replacement package prevents stale approval
- **WHEN** package identity changes between preview and approval submission
- **THEN** the UI displays a typed conflict and requires refreshed preview rather than approving the replacement implicitly

#### Scenario: Workflow inspection does not perform preparation
- **WHEN** an operator opens or refreshes the production-workflow request resource for a project with missing preparable ledger/registry records
- **THEN** request inspection explains the explicit preparation action without initializing those records, mutating visual entries, or reserving a task

#### Scenario: Explicit creation prepares and revalidates
- **WHEN** the operator submits package-request creation for an eligible graphics-only project
- **THEN** the backend validates current approvals/timeline and submitted constraints, initializes missing records through domain services, rereads registrations, and creates only the resulting canonical complete handoff

#### Scenario: Stale browser request cannot bypass preparation
- **WHEN** submitted canonical input declarations or upstream context no longer match current project evidence
- **THEN** creation returns typed refresh/conflict guidance without publishing a misleading task or overwriting existing tasks

#### Scenario: Unresolved original graphics are authorable but not render-ready
- **WHEN** the ledger has current fulfilled evidence plus explicitly unresolved typography-only or generated-graphic requirements authorized by the approved storyboard
- **THEN** the shell allows explicit external authoring request creation and explains pending graphics while package sealing/import/render eligibility still requires complete current fulfillment

#### Scenario: Unsupported or failed visual work blocks authoring
- **WHEN** a required entry is failed, has invalid/tampered fulfillment, or is unresolved without a supported authorized original-composition treatment
- **THEN** request preparation returns the exact scene/requirement and public recovery action without silently substituting graphics or dropping coverage

#### Scenario: Default startup exposes preparation failures actionably
- **WHEN** domain preparation, dependency construction, or artifact registration is unavailable or fails
- **THEN** the default route/client/UI path returns typed preparation diagnostics and preserves independent prior package and task resources

