## MODIFIED Requirements

### Requirement: Frontend opens to project browser

The system SHALL load the Vite/React app into a professionally structured project browser as the first screen, allowing operators to create, select, reopen, and resume projects through one unambiguous primary action per project.

#### Scenario: Initial app view lists available projects

- **WHEN** an operator opens the local app
- **THEN** the first visible view is a project browser with available projects and create/open controls

#### Scenario: Project rows communicate workflow progress

- **WHEN** the project browser has current authoritative workflow state for a loadable project
- **THEN** its structured row or card identifies the project title, current or last valid workflow step, stage progress, last update, and one clearly labeled resume action without duplicating the project in separate control lists

#### Scenario: Project selection opens last valid stage

- **WHEN** an operator selects a project with existing workflow state
- **THEN** the app opens the project dashboard at the last valid stage reported by the backend

#### Scenario: Project switching preserves explicit selection

- **WHEN** an operator switches from one project to another
- **THEN** the app reloads dashboard state for the newly selected project and no longer shows stale state from the previous project

Initial loading SHALL use lightweight manifest discovery without awaiting full domain workflow projection. Discovery-only cards SHALL explicitly show pending workflow status, title/update metadata and one Open project action, without fabricated stage labels or completed-stage counts. Card failures SHALL remain recoverable without hiding other projects. Opening SHALL obtain current authoritative dashboard/resume state. Automatic discovery SHALL NOT launch a full-workspace fan-out of expensive status reads. Project/request-generation guards SHALL prevent older results from overwriting newer authoritative state.

#### Scenario: A delayed workflow does not hide discovered projects
- **WHEN** one discovered project's workflow reader is deferred and another project has a valid manifest
- **THEN** both cards become visible through initial discovery without invoking or awaiting either full workflow reader, with explicit pending status and usable Open project actions

#### Scenario: Pending project opens at its authoritative stage
- **WHEN** an operator opens a discovery-only card
- **THEN** the existing open route recalculates current readiness and selects the backend-reported stage rather than a manifest-derived or browser-invented stage

#### Scenario: A project status failure remains local
- **WHEN** opening or refreshing one card fails
- **THEN** that project exposes recoverable failure/retry state while other discovered projects remain visible and operable

#### Scenario: Older responses cannot regress current progress
- **WHEN** an older discovery or project-detail response arrives after a newer dashboard/mutation result or project switch
- **THEN** project identity and request-generation checks preserve the newer authoritative progress and selected project, while a metadata refresh does not replace it with pending state


Open/create success and failure responses SHALL respect navigation request ownership. Returning to the browser or starting newer navigation SHALL invalidate older navigation responses; stale responses SHALL NOT replace the selected dashboard, clear newer pending work or attach errors to another project. A late completed creation SHALL be reconciled into its project card without reclaiming navigation.

#### Scenario: Later project opening owns navigation
- **WHEN** opening A is followed by opening B, B succeeds, and A succeeds later
- **THEN** B remains selected and A cannot replace its dashboard or package-task selection

#### Scenario: An obsolete failure cannot clear newer work
- **WHEN** an older open/create request fails while newer navigation is pending or after returning to the browser
- **THEN** it cannot clear the newer request's pending state or overwrite current error/navigation state

#### Scenario: Late creation reconciles without navigating
- **WHEN** a project creation finishes after the operator has started newer navigation
- **THEN** the created project is retained in browser data without replacing the newer selected project

Project dashboard reads used to open a project SHALL have an abortable observation deadline and delayed checking feedback for the affected project. After failure or expiry the affected card SHALL offer a fresh read of that project's dashboard.

#### Scenario: An open stalls and can be retried

- **WHEN** a project dashboard read passes the delayed-feedback threshold and reaches its browser deadline
- **THEN** the card first says it is still checking, then reports that the browser stopped waiting and offers a read-only retry
- **AND** other projects remain operable, the request signal is aborted, and any late result cannot reclaim navigation

#### Scenario: Dashboard retry after creation reopens the existing project

- **WHEN** project creation is confirmed and the subsequent dashboard read fails or expires
- **THEN** the created project remains in the browser and the recovery action opens its dashboard by project ID without resubmitting creation

### Requirement: Dashboard exposes workflow stage tabs

The system SHALL provide an accessible ordered workflow navigator for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs; it SHALL present these stages as numbered production steps, SHALL keep every stage inspectable, and SHALL present Outputs to operators as the Review & Publish deliverable-consumption step while preserving the existing `outputs` stage identifier. Render SHALL guide package handoff through publish review, while Outputs SHALL remain a distinct deliverable-consumption surface for technical, review, and publish candidates.

The navigator SHALL distinguish tabs that own supported recovery work from tabs waiting on recovery elsewhere. It SHALL make that distinction available in visible text and to assistive technology. The collapsed selector SHALL show a workflow attention cue alongside the selected stage whenever supported recovery work exists.

#### Scenario: Stage navigation uses backend state

- **WHEN** an operator changes workflow steps
- **THEN** the app displays state and available actions for the selected stage using backend responses

#### Scenario: Navigator communicates stage state

- **WHEN** project stage badges and readiness summaries identify completed, current, blocked, failed, stale, or not-yet-started work
- **THEN** the navigator presents a corresponding operator-facing complete, current, needs-attention, blocked, stale, or upcoming state using text or accessible labeling in addition to color

#### Scenario: Blocked and future stages remain inspectable

- **WHEN** an operator selects a stage whose mutation prerequisites are not satisfied
- **THEN** the app opens that stage, explains its purpose and unmet prerequisites, and leaves invalid mutations unavailable without preventing inspection

#### Scenario: Narration and subtitles use route-backed controls

- **WHEN** the operator opens the Narration/Subtitles step for a project
- **THEN** the app displays backend narration preview, provider/readiness issues, segment generation controls, segment regeneration controls, subtitle export controls, and burned-in subtitle readiness for the selected project

#### Scenario: Narration preview blocked state is normal tab content

- **WHEN** the operator opens the Narration/Subtitles step before narration audio has been generated
- **THEN** the backend returns a structured blocked preview payload without a route-level failure and the frontend displays the missing-audio guidance inside the step

#### Scenario: Render stage uses route-backed production workflow

- **WHEN** the operator opens the Render step for a project
- **THEN** the app presents an explicit package-request, external-authoring, import, approval, render, assessment, and review sequence with one lifecycle-valid primary next action and labeled supporting evidence

#### Scenario: Outputs stage exposes consumable deliverables

- **WHEN** the operator opens the Review & Publish step with a successful discovered render
- **THEN** the app displays labeled technical-render, review-candidate, publish-candidate, stale-assessment, and decision history metadata, embeds the selected video and captions when available, and offers download and copy-project-relative-path actions without duplicating Render's mutation workflow

#### Scenario: Script owns a blocker while Storyboard is selected

- **WHEN** a blocking Script review flag is reported while the operator is inspecting Storyboard and that flag prevents the Storyboard approval
- **THEN** Script shows “Review required,” Storyboard shows “Waiting for Script,” and Storyboard remains selected
- **AND** the same waiting label appears on other editorial tabs whose approval is blocked by that flag

#### Scenario: Several tabs own blockers

- **WHEN** the current projection contains supported blockers owned by more than one stage
- **THEN** the navigator identifies each distinct owner and each waiting stage identifies its relevant owners
- **AND** a stage with both local work and external prerequisites communicates both

#### Scenario: The selector is collapsed during active rendering

- **WHEN** the workflow selector is collapsed and the current project has a supported blocker and an observed render attempt
- **THEN** the selector shows the selected stage, a text attention cue for blocker ownership, and the independent render status
- **AND** the disclosure and the tabs inside it remain operable from the keyboard when the selector is opened

Ordinary stage entry and explicit stage refresh SHALL use bounded, abortable reads and report a delayed check, a failed read, or fresh evidence for the current stage selection. Retained evidence SHALL indicate when it may be stale while preserving existing prerequisites for actions that require current authority.

#### Scenario: Slow stage evidence arrives within the observation budget

- **WHEN** a stage read passes the delayed-feedback threshold and succeeds before its deadline
- **THEN** the panel reports that it is still checking and then shows current evidence and restores the refresh control

#### Scenario: Stage refresh stalls after the dashboard succeeds

- **WHEN** an explicit refresh obtains a current dashboard but the stage read exceeds its browser deadline
- **THEN** the shell applies the successful dashboard observation in its current context, keeps previously readable stage evidence visible with a freshness indication, and offers a read-only retry for the affected stage evidence

#### Scenario: A stage selection supersedes a pending read

- **WHEN** the operator changes the project, tab, or selected package task while a stage read is pending
- **THEN** the shell aborts the obsolete stage scope and any late success, failure, or delayed message cannot alter the newer view or clear its pending state

#### Scenario: A Storyboard resource stalls

- **WHEN** one Storyboard evidence resource exceeds its observation budget while an independent sibling succeeds
- **THEN** the successful evidence stays readable, the stalled resource has a recoverable read outcome, and loading settles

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

For inline Script field saves, editorial approvals, and pending source capture, the shell SHALL identify the mutation while it runs and show its confirmed result independently of dashboard and stage reconciliation. It SHALL preserve the submitted draft on rejection. If the operation outcome is unknown, the shell SHALL offer read-only reconciliation before permitting a deliberate repeat of the action. The shell SHALL preserve readable evidence across failed reads and use current request and navigation ownership when applying feedback and refreshed evidence.

#### Scenario: Repeated submission while an action is pending
- **WHEN** an operator begins a covered action and attempts to submit it again before the mutation settles
- **THEN** the shell shows the action name while it runs and issues only one mutation

#### Scenario: Confirmed Script save precedes status reads
- **WHEN** a Script field edit returns a recognized persisted result, including an accepted no-op, and dashboard or stage refresh is still pending
- **THEN** the shell shows that the edit was saved alongside the refresh state

#### Scenario: Editorial approval is acknowledged for the reviewed artifact
- **WHEN** an editorial approval response confirms approval of the submitted artifact version and hash
- **THEN** the shell acknowledges the approved stage before reconciliation completes and keeps the acknowledgment through automatic advancement for that approval
- **AND** if the Storyboard response also contains a generated-image confirmation or attachment issue, the shell reports the issue alongside the saved approval and preserves its recovery guidance

#### Scenario: Capture feedback reflects individual source outcomes
- **WHEN** the pending source capture response returns the completed batch
- **THEN** the shell acknowledges the batch outcome before dashboard or stage refresh, distinguishes empty, successful and issue-bearing results using the returned source outcomes, and keeps per-source recovery guidance for partial or failed entries

#### Scenario: Capture result survives unavailable follow-up state
- **WHEN** pending source capture completes but a subsequent source workflow read is unavailable
- **THEN** the persisted capture result remains available to the shell independently of that read, and the shell shows that status could not be refreshed without describing capture as rejected

#### Scenario: Confirmed result survives dashboard or stage refresh failure
- **WHEN** either read fails after a covered action is confirmed
- **THEN** the shell retains the action acknowledgment and any readable evidence, applies any independently successful read in its current context, and offers **Refresh status** with an indication that the affected evidence may be stale
- **AND** selecting **Refresh status** issues only the necessary reads and updates the evidence if they succeed

#### Scenario: An explicit rejection preserves the submitted Script draft
- **WHEN** a structured domain response confirms that a Script edit was rejected
- **THEN** the shell identifies the failed save, displays the relevant validation or recovery detail, and leaves the submitted draft available for correction

#### Scenario: A lost write response requires reconciliation before resubmission
- **WHEN** the shell cannot confirm whether a covered mutation completed
- **THEN** it shows that the result is unknown, offers **Refresh status**, and prevents repeat submission until current evidence of the intended target can be reviewed
- **AND** refresh checks the intended Script field and value, editorial approval identity, or pending source IDs as applicable, reports the observed state without attributing it to the original action, and preserves uncertainty when necessary evidence remains unavailable

#### Scenario: Late results respect project and tab ownership
- **WHEN** a covered action or its refresh settles after a project switch, explicit tab selection, or a superseding request
- **THEN** stale feedback and evidence cannot replace the current context or move the operator away from their explicit selection, and unresolved recovery remains scoped to its original target

Ordinary dashboard and stage reconciliation after a workflow mutation SHALL bound each observation and retain the established acknowledgment and retry semantics of the action.

#### Scenario: Saved action has a stalled follow-up read

- **WHEN** a covered save or capture completes and its ordinary dashboard or stage refresh reaches the observation deadline
- **THEN** the shell keeps the confirmed outcome and any readable evidence, describes the affected read deadline, and offers the existing read-only status recovery
- **AND** retry checks current evidence without replaying the mutation or moving the operator away from a newer explicit selection

## ADDED Requirements

### Requirement: Ordinary read failures preserve their source

The shell API client SHALL preserve HTTP status on non-success responses regardless of whether the response body decodes as JSON, and SHALL retain structured error details when available. The shell SHALL distinguish its own deadline, HTTP and network failures, invalid responses, typed backend inspection outcomes, and domain prerequisites. Scope cancellation SHALL suppress obsolete feedback.

#### Scenario: A gateway returns a non-JSON 504

- **WHEN** an ordinary workflow read receives an HTTP 504 with a non-JSON body
- **THEN** the shell reports the gateway timeout with HTTP 504 and offers a read-only retry without showing the body as a JSON parsing error or a browser deadline

#### Scenario: A structured inspection result has readable siblings

- **WHEN** a response reports a backend inspection timeout or busy check alongside otherwise readable workflow resources
- **THEN** the shell shows the affected check and its recovery guidance and preserves the readable resources

#### Scenario: The backend reports an unmet prerequisite

- **WHEN** the requested stage returns structured blocked workflow guidance
- **THEN** the shell displays the prerequisite and its supported recovery as stage content

#### Scenario: Network failure and invalid success have distinct feedback

- **WHEN** a read fails before receiving an HTTP response or receives an invalid successful response
- **THEN** the shell distinguishes the connection failure from the invalid response and restores a read-only retry
