## MODIFIED Requirements

### Requirement: Local backend exposes renderer routes

The system SHALL provide local backend routes for aggregate render-stage state, render preflight, asynchronous render start, durable render status, current-attempt observation, render logs, and output discovery using typed request and response contracts.

#### Scenario: Render routes delegate to renderer service

- **WHEN** the frontend requests aggregate render state or preflight, starts a render, reads render status or current-attempt observation, reads logs, or discovers outputs
- **THEN** the backend delegates to the renderer service and returns typed success, warning, blocking issue, unavailable-subresource, or recovery responses without inspecting render file layout in the route handler

#### Scenario: Missing renderer dependency returns unavailable response

- **WHEN** a render or output route is called on an explicitly constructed shell whose renderer service is not configured
- **THEN** the backend returns a typed unavailable response rather than pretending rendering is available

#### Scenario: Shell smoke tests cover renderer state

- **WHEN** backend route and frontend workflow smoke tests run
- **THEN** they cover default-startup preflight reachability, asynchronous render start and status display, partial-state handling, log display, failure recovery, discovered previous output display, and no-outputs-yet state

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
- **THEN** the backend returns the durable queued attempt promptly and the frontend can observe that attempt with bounded, recoverable reads until it reaches a terminal state

The aggregate render-stage read SHALL surface bounded preflight failure or busy state without discarding independently readable attempt/log/output evidence. Production-workflow resources required for package/readiness refresh SHALL also settle or return independently bounded typed failure so they cannot leave the frontend waiting indefinitely behind another aggregate.

#### Scenario: Preflight deadline preserves prior output
- **WHEN** preflight times out or reports busy while prior output, status and logs remain readable
- **THEN** the route/client/UI expose those resources with the named retryable readiness failure and keep Start render disabled

#### Scenario: Workflow resource stalls after package success
- **WHEN** a production-workflow resource required for the post-mutation refresh cannot settle within its documented inspection budget
- **THEN** it returns typed failure while other settled package/render evidence remains available and the frontend can retry inspection without repeating the mutation

### Requirement: Render attempt presentation distinguishes progress from outcome

The system SHALL derive labeled operator-facing render status from attempt lifecycle state and SHALL treat internal stages as live progress only while a verified non-terminal attempt is being tracked and current observation is available. During retry or paused tracking the shell SHALL label state and stage as last observed.

#### Scenario: Active attempt shows current stage
- **WHEN** current observation shows that an attempt is queued, preparing, rendering, inspecting, or promoting
- **THEN** the Render tab labels the attempt as in progress and shows its current stage and attempt identity

#### Scenario: Successful attempt shows completion
- **WHEN** an attempt is succeeded with a completion time and discovered output
- **THEN** the Render tab shows `Render complete`, completion time, and output location, while any last internal stage is omitted from primary status or labeled as a completed diagnostic step

#### Scenario: Terminal failure shows recovery
- **WHEN** an attempt is failed or interrupted
- **THEN** the Render tab identifies the terminal outcome and recovery guidance without presenting its last stage as active

#### Scenario: Duplicate diagnostic logs remain renderable
- **WHEN** two append-ordered render log entries contain identical timestamps, stages, and messages
- **THEN** both rows render with unique view identities and React reports no duplicate-key error

## ADDED Requirements

### Requirement: The project shell tracks a known render attempt across workflow tabs

The shell SHALL own one active observation for a known render attempt in the selected project and bind observations to project and attempt identity. It SHALL use a typed current-attempt read with an abortable deadline, finite automatic retries with backoff and an explicit paused state. The Render row SHALL distinguish attempt status from a workflow recommendation and provide accessible tracking feedback across workflow tabs.

#### Scenario: An active attempt survives tab navigation

- **WHEN** an authoritative Start result or Render read identifies a queued or executing attempt and the operator switches to another tab in the same project
- **THEN** the shell continues the same bounded observation and the navigator identifies the active attempt independently of the recommended step
- **AND** a recommended Render step without observed active work does not claim that an encoder is running

#### Scenario: Rejected and stalled reads preserve the last successful observation

- **WHEN** the current-attempt read rejects, expires, or returns unavailable or invalid evidence
- **THEN** the shell shows the last observed status and check time with tracking recovery feedback, retries under a finite policy and pauses when that policy is exhausted
- **AND** a stalled read is aborted at its deadline and a late result cannot overwrite more recent evidence

#### Scenario: Resume observes the same attempt

- **WHEN** the operator chooses Resume render tracking after automatic retries are exhausted
- **THEN** the shell starts a fresh read-only observation cycle for that attempt and can show its eventual successful, failed or interrupted result
- **AND** it does not send a Start request or enable Start based on missing or stale attempt or package authority

#### Scenario: Obsolete evidence cannot update the selected project or the wrong attempt

- **WHEN** the operator switches projects, exits to the browser or a newer current attempt supersedes the tracked attempt
- **THEN** timers and in-flight reads for the superseded observer are canceled and late results cannot alter the current tracker, view, or launch eligibility
- **AND** a different attempt's result is never published as the terminal result of the formerly tracked attempt

### Requirement: A terminal render observation reconciles workflow and visible evidence separately

On an authoritative terminal observation, the shell SHALL stop progress polling for that attempt, publish its terminal status and reconcile the canonical dashboard and relevant visible Render or Review & Publish resources with independently owned read outcomes. It SHALL preserve explicit stage navigation and any still-discoverable selected historical output. Reconciliation SHALL preserve the existing package and exact-output quality authority checks.

#### Scenario: Review & Publish updates when the render succeeds

- **WHEN** a render finishes while the operator is on Review & Publish
- **THEN** the dashboard and visible output evidence refresh without navigation, and a discovered output becomes available in the view
- **AND** an explicitly selected historical output remains selected while it remains discoverable

#### Scenario: A terminal render and a failed follow-up read are distinct

- **WHEN** a render reaches a terminal status and a follow-up dashboard, readiness or output read fails or stalls
- **THEN** the verified terminal status and readable previous evidence remain visible, successful independent reads can update their resources, and failed resources offer a read-only retry
- **AND** a failed or interrupted render preserves previous successful outputs and receives no newly inferred output or publication approval

#### Scenario: A late refresh preserves newer navigation and evidence

- **WHEN** the operator changes tabs, projects, package tasks or output selection while terminal reconciliation is pending, or a newer refresh supersedes a read
- **THEN** the obsolete response cannot replace unrelated evidence, restore an old selection, or take control of navigation
