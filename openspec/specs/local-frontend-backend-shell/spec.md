# local-frontend-backend-shell Specification

## Purpose
TBD - created by archiving change local-frontend-backend-shell. Update Purpose after archive.
## Requirements
### Requirement: Local backend exposes typed orchestration routes

The system SHALL provide a local Fastify backend with typed request and response contracts for operating projects through the existing workspace, provider, source, asset, artifact, handoff, and approval services.

#### Scenario: Project list and create routes use workspace state

- **WHEN** the frontend requests the project list or creates a project through the backend
- **THEN** the backend returns typed project summaries and creation results derived from the workspace service

#### Scenario: Provider and workflow routes return read-only configuration state

- **WHEN** a project dashboard requests provider and stage readiness data
- **THEN** the backend returns the current provider selection and workflow readiness without requiring the frontend to read project files directly

#### Scenario: Source asset artifact and approval routes delegate to services

- **WHEN** the frontend retries a source, removes a source, pastes replacement text, uploads screenshot metadata, imports artifacts, edits artifacts, approves a stage, or requests regeneration
- **THEN** the backend performs the action through the corresponding existing service and returns a typed success, validation, or recovery response

### Requirement: Frontend opens to project browser

The system SHALL load the Vite/React app into a project browser as the first screen, allowing operators to create, select, reopen, and resume projects.

#### Scenario: Initial app view lists available projects

- **WHEN** an operator opens the local app
- **THEN** the first visible view is a project browser with available projects and create/open controls

#### Scenario: Project selection opens last valid stage

- **WHEN** an operator selects a project with existing workflow state
- **THEN** the app opens the project dashboard at the last valid stage reported by the backend

#### Scenario: Project switching preserves explicit selection

- **WHEN** an operator switches from one project to another
- **THEN** the app reloads dashboard state for the newly selected project and no longer shows stale state from the previous project

### Requirement: Dashboard exposes workflow stage tabs

The system SHALL provide dashboard tabs for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs.

#### Scenario: Stage navigation uses backend state

- **WHEN** an operator changes stage tabs
- **THEN** the app displays state and available actions for the selected stage using backend responses

#### Scenario: Narration and subtitles use route-backed controls

- **WHEN** the operator opens the Narration/Subtitles tab for a project
- **THEN** the app displays backend narration preview, provider/readiness issues, segment generation controls, segment regeneration controls, subtitle export controls, and burned-in subtitle readiness for the selected project

#### Scenario: Render stage uses route-backed preflight and render controls

- **WHEN** the operator opens the Render tab for a project
- **THEN** the app displays backend render preflight status, blocking issues, warnings, render start controls, current attempt status, and preserved logs for the selected project

#### Scenario: Outputs stage shows discovered render artifacts

- **WHEN** the operator opens the Outputs tab for a project
- **THEN** the app displays backend-discovered successful video outputs, registered `.srt` and `.vtt` subtitle artifacts, retry history status, and no-outputs-yet state when no successful render exists

### Requirement: Local backend exposes renderer routes

The system SHALL provide local backend routes for render preflight, render start, render status, render logs, and output discovery using typed request and response contracts.

#### Scenario: Render routes delegate to renderer service

- **WHEN** the frontend requests render preflight, starts a render, reads render status, reads logs, or discovers outputs
- **THEN** the backend delegates to the renderer service and returns typed success, warning, blocking issue, or recovery responses without inspecting render file layout in the route handler

#### Scenario: Missing renderer dependency returns unavailable response

- **WHEN** a render or output route is called but the renderer service is not configured in the local shell server
- **THEN** the backend returns a typed unavailable response rather than pretending rendering is available

#### Scenario: Shell smoke tests cover renderer state

- **WHEN** backend route and frontend workflow smoke tests run
- **THEN** they cover render preflight display, render start/status display, log display, discovered output display, and no-outputs-yet state

### Requirement: Source issues are actionable from the UI

The system SHALL show source issue cards with route-backed actions for retry, remove, paste text, upload screenshot, and continue-with-warning.

#### Scenario: Source issue card exposes available recovery actions

- **WHEN** a captured source has a warning or blocking issue
- **THEN** the Sources tab shows an issue card with only the actions allowed by source state

#### Scenario: Source recovery action updates project state

- **WHEN** an operator chooses retry, remove, paste text, upload screenshot, or continue-with-warning on a source issue
- **THEN** the backend applies the selected source operation and the frontend refreshes the source issue state

### Requirement: Artifacts can be imported and edited inline

The system SHALL allow operators to import, validate, view, edit, and annotate research brief, script, and storyboard artifacts through the local shell.

#### Scenario: Artifact import validation is visible

- **WHEN** an operator imports an artifact set or handoff output
- **THEN** the app displays the backend validation result and does not present invalid content as active workflow state

#### Scenario: Inline edit persists through artifact service

- **WHEN** an operator edits an approved editable field or stage note in the Research Brief, Script, or Storyboard tab
- **THEN** the backend persists the edit through the artifact model and the refreshed stage view shows the updated value

### Requirement: Approval and regeneration actions use workflow contracts

The system SHALL expose approval state and request-regenerate controls that use the approval workflow and agent handoff contracts.

#### Scenario: Approval control reflects artifact readiness

- **WHEN** a stage artifact is ready for review
- **THEN** the app enables approval controls using approval workflow state returned by the backend

#### Scenario: Regeneration request creates handoff work

- **WHEN** an operator requests regeneration for a supported stage
- **THEN** the backend records the approval workflow action and creates or updates the corresponding handoff request according to the existing handoff contract

### Requirement: Recovery states guide operator choices

The system SHALL detect and display external file changes, stale stage state, validation failures, and corrupted metadata states with guided recovery choices.

#### Scenario: External file changes surface before destructive actions

- **WHEN** backend project state indicates external edits or stale data
- **THEN** the frontend displays the recovery state and requires an explicit supported recovery choice before continuing affected actions

#### Scenario: Corrupted metadata routes return guided choices

- **WHEN** a project has corrupted or invalid metadata detected by existing validators
- **THEN** the backend returns a typed recovery response and the frontend shows available guided choices rather than failing silently

### Requirement: Shell behavior has smoke workflow coverage

The system SHALL include focused backend route and frontend workflow smoke tests for the local shell.

#### Scenario: Backend route smoke tests cover core route groups

- **WHEN** the backend route tests run
- **THEN** they cover project switching inputs, source issue actions, provider reads, artifact import validation, inline artifact edits, approval state, and recovery responses

#### Scenario: Frontend workflow tests cover operator-visible states

- **WHEN** the frontend workflow tests run
- **THEN** they cover project browser selection, stage tab navigation, source issue cards, provider display, inline artifact editing, approval/regeneration state, artifact import validation, and recovery display
