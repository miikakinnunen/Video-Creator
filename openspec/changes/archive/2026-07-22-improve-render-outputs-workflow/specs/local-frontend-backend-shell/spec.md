## MODIFIED Requirements

### Requirement: Dashboard exposes workflow stage tabs
The system SHALL provide dashboard tabs for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs; Render SHALL guide package handoff through publish review, while Outputs SHALL be a distinct deliverable-consumption surface for technical, review, and publish candidates.

#### Scenario: Stage navigation uses backend state
- **WHEN** an operator changes stage tabs
- **THEN** the app displays state and available actions for the selected stage using backend responses

#### Scenario: Narration and subtitles use route-backed controls
- **WHEN** the operator opens the Narration/Subtitles tab for a project
- **THEN** the app displays backend narration preview, provider/readiness issues, segment generation controls, segment regeneration controls, subtitle export controls, and burned-in subtitle readiness for the selected project

#### Scenario: Narration preview blocked state is normal tab content
- **WHEN** the operator opens the Narration/Subtitles tab before narration audio has been generated
- **THEN** the backend returns a structured blocked preview payload without a route-level failure and the frontend displays the missing-audio guidance inside the tab

#### Scenario: Render stage uses route-backed production workflow
- **WHEN** the operator opens the Render tab for a project
- **THEN** the app presents an explicit package-request, external-authoring, import, approval, render, assessment, and review sequence with one lifecycle-valid primary next action and labeled supporting evidence

#### Scenario: Outputs stage exposes consumable deliverables
- **WHEN** the operator opens the Outputs tab with a successful discovered render
- **THEN** the app displays labeled technical-render, review-candidate, publish-candidate, stale-assessment, and decision history metadata, embeds the selected video and captions when available, and offers download and copy-project-relative-path actions without duplicating Render's mutation workflow

### Requirement: Operator can complete render-package handoff and approval workflow
The system SHALL guide the operator through discovery and durable selection of existing handoffs, request creation, external skill invocation, selected-task status/import, rerun recovery, manifest-owned preview, and explicit approval of the exact current ready package without launching an AI agent, reading project files in the browser, or displaying transient state from another handoff.

#### Scenario: Backend prepares the exact package request
- **WHEN** the current project manifest contains the canonical registered production timeline
- **THEN** the aggregate workflow returns an exact backend-prepared `render-package` request containing that timeline declaration and the canonical `video-render-package.v1` manifest/report outputs for the frontend to submit unchanged

#### Scenario: Package request preparation is independently blocked
- **WHEN** the current production timeline is missing or its active registration is noncanonical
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

### Requirement: Operator can assess and review candidate quality
The system SHALL show the strongest honest candidate classification for each output and provide assessment, representative-frame review, warning disposition, baseline decision, and decision-specific publish-review controls derived from current backend evidence on the Render tab.

#### Scenario: Technical render is not overstated
- **WHEN** a successful output has no current passing quality report
- **THEN** Render and Outputs label it as a technical render, show assessment status or recovery, and do not present publish acceptance as available

#### Scenario: Completed assessment reconciles automatically
- **WHEN** assessment succeeds and its new report is published immediately or after a short persistence delay
- **THEN** the Render tab keeps the action pending until it applies the authoritative report/classification or reports a bounded delayed-publication recovery, without requiring a manual refresh or continuing to present prior evidence as current

#### Scenario: Review candidate displays complete evidence
- **WHEN** automated quality assessment passes
- **THEN** the UI labels the exact output a review candidate and displays policy/version, measurements, findings, warnings, attribution, tool versions, and representative thumbnails with timestamps and scene identities

#### Scenario: Publish review explains decision prerequisites
- **WHEN** acceptance, rejection, or change request is not currently eligible
- **THEN** the UI lists the unmet prerequisites for that specific decision and directs the operator to the relevant baseline, checklist, warning, current-evidence, or reason control

#### Scenario: Partial quality state remains recoverable
- **WHEN** assessment or one evidence read fails while the technical output, prior report, frames, or decision history remains readable
- **THEN** the UI preserves readable evidence, shows typed primary recovery, keeps raw diagnostics expandable, and does not render raw transport JSON

#### Scenario: Representative frames load once per assessment
- **WHEN** frame responses for one assessment resolve at different times while the component rerenders
- **THEN** each unique frame endpoint is requested at most once until explicit retry, resolved frames are committed in a batch, and requests for a replaced report are cancelled or ignored

## ADDED Requirements

### Requirement: Render attempt presentation distinguishes progress from outcome
The system SHALL derive labeled operator-facing render status from attempt lifecycle state and SHALL treat internal stages as live progress only while an attempt is non-terminal.

#### Scenario: Active attempt shows current stage
- **WHEN** an attempt is queued, preparing, rendering, inspecting, or promoting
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

### Requirement: Local shell serves discovered output artifacts safely
The local backend SHALL serve only renderer-discovered successful output and associated caption identities through project-scoped typed routes, with path containment, current-file validation, supported MIME types, and byte-range delivery for video.

#### Scenario: Stream a discovered MP4
- **WHEN** the selected project has a current discovered MP4 identity and the browser requests all or a valid byte range
- **THEN** the backend resolves the server-owned artifact reference beneath that project, returns video metadata and `200` or `206` bytes with range headers, and does not expose the absolute host path

#### Scenario: Download a discovered artifact
- **WHEN** the operator chooses Download for a discovered video or associated caption
- **THEN** the backend returns the validated artifact bytes with the supported content type and attachment filename

#### Scenario: Reject arbitrary or unsafe artifact access
- **WHEN** a request names an unknown identity, unsupported artifact kind, stale/missing file, traversal candidate, symlink escape, or artifact not associated with the selected discovered output
- **THEN** the backend returns a typed not-found, stale, or unsafe response and serves no bytes

#### Scenario: Client loads media and captions from typed routes
- **WHEN** Outputs renders a discovered video with associated VTT captions
- **THEN** the video and track elements use identity-based backend URLs and can load metadata without accepting a filesystem path from the browser
