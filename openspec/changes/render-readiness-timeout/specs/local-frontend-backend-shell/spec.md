## MODIFIED Requirements

### Requirement: Render stage read model preserves partial state

The system SHALL expose a typed render-stage read model whose preflight, attempt status, logs, and successful outputs can each be represented as available, blocked, empty, or unavailable without one failed subread discarding the others.

#### Scenario: One failed subread preserves available state

- **WHEN** preflight cannot be computed but durable attempt status, logs, or previous successful outputs are readable
- **THEN** the backend returns those available resources alongside a typed preflight failure and the frontend displays them

#### Scenario: Operator sees typed progress and recovery

- **WHEN** an attempt is queued, executing, interrupted, failed, or succeeded
- **THEN** the Render tab displays its current stage, operator-facing status or recovery guidance, expandable chronological logs, and previous successful output without showing raw transport JSON

#### Scenario: Start response supports polling

- **WHEN** an operator starts a render whose preflight is ready
- **THEN** the backend returns the durable queued attempt promptly and the frontend refreshes the render-stage model until the attempt reaches a terminal state

The aggregate render-stage read SHALL surface bounded preflight failure or busy state without discarding independently readable attempt/log/output evidence. Production-workflow resources required for package/readiness refresh SHALL also settle or return independently bounded typed failure so they cannot leave the frontend waiting indefinitely behind another aggregate.

#### Scenario: Preflight deadline preserves prior output
- **WHEN** preflight times out or reports busy while prior output, status and logs remain readable
- **THEN** the route/client/UI expose those resources with the named retryable readiness failure and keep Start render disabled

#### Scenario: Workflow resource stalls after package success
- **WHEN** a production-workflow resource required for the post-mutation refresh cannot settle within its documented inspection budget
- **THEN** it returns typed failure while other settled package/render evidence remains available and the frontend can retry inspection without repeating the mutation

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

The shell SHALL acknowledge successful import or approval as soon as the authoritative mutation result is received, bound to initiating project/task and known exact package identity, before dependent refresh completes. It SHALL distinguish mutation success, readiness checking, refresh failure and current ready state. Pending or unavailable readiness alone SHALL NOT be presented as failed authoring or require rerun. Genuine structured domain failures, identity conflicts and selected-task recovery SHALL remain visible. Start render SHALL require latest authoritative ready preflight for the displayed package, no active attempt and existing recovery guards; saved approval alone SHALL NOT enable it.

#### Scenario: Successful import precedes delayed refresh
- **WHEN** selected-task import succeeds but subsequent workflow/readiness reads remain pending
- **THEN** the UI immediately acknowledges that import succeeded, preserves selected-task and readable package evidence with freshness labels, explains readiness checking and suppresses obsolete rerun guidance caused only by pending data

#### Scenario: Successful approval precedes delayed refresh
- **WHEN** approval of the displayed exact package succeeds but readiness refresh is delayed
- **THEN** the UI immediately says approval was saved for that identity, shows readiness checking and leaves Start render disabled until current authoritative preflight succeeds

#### Scenario: Refresh failure offers inspection retry
- **WHEN** import or approval succeeded and dependent refresh times out, fails or returns unavailable/busy
- **THEN** the successful mutation acknowledgment remains visible with specific check/recovery guidance and a read-only retry that cannot import, approve, create a task, author a package or start rendering

#### Scenario: Ready retry enables only current package
- **WHEN** read-only retry returns current ready preflight and matching package/approval identities with no active attempt or blocking recovery
- **THEN** Start render becomes available without repeating import or approval

#### Scenario: Late refresh cannot change another context
- **WHEN** project, selected task, displayed package, navigation or request generation changes during mutation acknowledgment, readiness retry or dashboard reconciliation
- **THEN** obsolete success/failure cannot overwrite the new context, reclaim its tab, enable render from old evidence, or clear newer pending/error state

#### Scenario: HTTP success is not domain success
- **WHEN** import returns structured invalid or recovery-required state through a successful HTTP response
- **THEN** the UI retains exact selected-task failure and prior-package evidence without claiming successful import or replacing genuine recovery with readiness checking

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

Successful package mutations SHALL acknowledge their own authoritative result without awaiting full-project dashboard projection. Relevant package/render reads and canonical dashboard reconciliation SHALL have explicit independently owned success, failed and superseded outcomes. Pending, failed or obsolete readiness SHALL revoke stale render eligibility while preserving labeled readable evidence. Dashboard reconciliation SHALL retain canonical projection semantics and navigation ownership.

#### Scenario: Slow dashboard does not hide saved package action
- **WHEN** a package mutation succeeds and full-project dashboard reconciliation is delayed
- **THEN** package success and bounded readiness refresh remain visible independently of that dashboard read and a later dashboard response cannot reclaim navigation or replace newer state

#### Scenario: Refresh failure differs from navigation supersession
- **WHEN** a dependent refresh fails or becomes obsolete after navigation
- **THEN** current-context failure shows retryable read guidance while superseded work produces no error against another context; neither is misreported as mutation failure
