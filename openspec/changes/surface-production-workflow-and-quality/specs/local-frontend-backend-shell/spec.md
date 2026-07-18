## ADDED Requirements

### Requirement: Local backend exposes production workflow and quality routes
The system SHALL provide typed routes for aggregate production-workflow state, render-package request creation, render-package import, rerun guidance, package approval, quality assessment, representative evidence, baseline decisions, publish-review decisions, and representative sample execution by delegating to injected domain services.

#### Scenario: Aggregate workflow preserves independent resources
- **WHEN** package handoff state is unavailable or blocked but package preview, a prior technical output, or historical quality evidence remains readable
- **THEN** the backend returns each resource independently as available, blocked, empty, or unavailable without discarding readable siblings

#### Scenario: Package mutations delegate exact identities
- **WHEN** the frontend creates a package request, imports a task result, requests rerun guidance, or approves the displayed package
- **THEN** the backend delegates to the handoff, package, or approval service with exact project/task/package version and hash inputs and returns typed validation, conflict, or recovery state

#### Scenario: Quality mutations delegate exact identities
- **WHEN** the frontend starts assessment, accepts a frame baseline, or submits a publish review
- **THEN** the backend delegates to the quality service with exact displayed output, attempt, package, report, frame, baseline, and policy identities and returns typed current, stale, blocking, or accepted state

#### Scenario: Missing optional dependency is explicit
- **WHEN** a focused shell is constructed without package-workflow or quality dependencies
- **THEN** the related resource and mutation returns typed unavailable state while renderer and other readable workflow resources remain usable

### Requirement: Operator can complete render-package handoff and approval workflow
The system SHALL guide the operator through request creation, external skill invocation, task status/import, rerun recovery, manifest-owned preview, and explicit approval of the exact current ready package without launching an AI agent or reading project files in the browser.

#### Scenario: Backend prepares the exact package request
- **WHEN** the current project manifest contains the canonical registered production timeline
- **THEN** the aggregate workflow returns an exact backend-prepared `render-package` request containing that timeline declaration and the canonical `video-render-package.v1` manifest/report outputs for the frontend to submit unchanged

#### Scenario: Package request preparation is independently blocked
- **WHEN** the current production timeline is missing or its active registration is noncanonical
- **THEN** the aggregate workflow returns typed blocked request-preparation guidance while preserving other readable package, render, and quality resources

#### Scenario: Create request and show external invocation
- **WHEN** current upstream inputs unlock render-package preparation and the operator creates a request
- **THEN** the UI displays stable task status, declared inputs and manifest output, target `video-render-package` skill, and copyable external invocation guidance without claiming the agent is running

#### Scenario: Import valid package and preview evidence
- **WHEN** the operator imports completed render-package handoff output successfully
- **THEN** the UI refreshes to the active package identity and displays manifest-owned preview members, render settings, input identities, warnings, and attribution summary

#### Scenario: Failed import shows exact rerun recovery
- **WHEN** import fails for stale upstream input or a missing, changed, unsafe, external, or undeclared package member
- **THEN** the UI preserves the prior active package state and displays exact affected inputs/members plus rerun instructions and target skill

#### Scenario: Approve exact displayed package
- **WHEN** the previewed package is current and ready and the operator submits approval
- **THEN** the UI sends its exact package version and hash, displays the refreshed current approval, and unlocks rendering only for that identity

#### Scenario: Replacement package prevents stale approval
- **WHEN** package identity changes between preview and approval submission
- **THEN** the UI displays a typed conflict and requires refreshed preview rather than approving the replacement implicitly

### Requirement: Operator can assess and review candidate quality
The system SHALL show the strongest honest candidate classification for each output and provide assessment, representative-frame review, warning disposition, baseline decision, and publish-review controls derived from current backend evidence.

#### Scenario: Technical render is not overstated
- **WHEN** a successful output has no current passing quality report
- **THEN** Render and Outputs label it as a technical render, show assessment status or recovery, and do not present publish approval controls

#### Scenario: Review candidate displays complete evidence
- **WHEN** automated quality assessment passes
- **THEN** the UI labels the exact output a review candidate and displays policy/version, measurements, findings, warnings, attribution, tool versions, and representative thumbnails with timestamps and scene identities

#### Scenario: Publish review records checklist and warnings
- **WHEN** a reviewer completes every required human check and warning disposition for the current review candidate
- **THEN** the UI submits exact output/report identities and displays the accepted, rejected, or request-changes decision without hiding prior history

#### Scenario: Partial quality state remains recoverable
- **WHEN** assessment or one evidence read fails while the technical output, prior report, frames, or decision history remains readable
- **THEN** the UI preserves readable evidence, shows typed primary recovery, keeps raw diagnostics expandable, and does not render raw transport JSON

### Requirement: Representative sample workflow is reachable in the shell
The system SHALL expose the pinned dedicated Path of Exile representative-sample project/profile and its request-through-review workflow in the local shell while reporting real local tool and input prerequisites and leaving the separate full-length Path of Exile project unchanged.

#### Scenario: Start representative sample workflow
- **WHEN** the operator opens the sample project with current inputs and required tools
- **THEN** the UI identifies its 20–30 second scope and scene roles and enables the same package, approval, render, assessment, and review actions used by normal projects

#### Scenario: Sample prerequisite is missing
- **WHEN** a sample input, frozen asset, HyperFrames/browser capability, FFmpeg/FFprobe capability, disk requirement, or accepted baseline is unavailable or changed
- **THEN** the UI shows the specific blocking or review-required state and setup/recovery guidance without claiming the sample passed

## MODIFIED Requirements

### Requirement: Dashboard exposes workflow stage tabs

The system SHALL provide dashboard tabs for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs, with Render covering package handoff through publish review and Outputs distinguishing technical, review, and publish candidates.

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
- **THEN** the app displays package request/import/rerun state, manifest-owned preview, package approval, render preflight/start/progress/recovery, quality assessment, representative evidence, and publish-review controls according to current backend state

#### Scenario: Outputs stage shows classified render artifacts

- **WHEN** the operator opens the Outputs tab
- **THEN** the app displays backend-discovered video and subtitle artifacts with technical-render, review-candidate, publish-candidate, stale-assessment, and no-outputs-yet states plus links to current reports and decisions
