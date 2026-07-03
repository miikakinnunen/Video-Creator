## MODIFIED Requirements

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

## ADDED Requirements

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
