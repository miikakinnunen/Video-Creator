## ADDED Requirements

### Requirement: Default local startup constructs the production render runtime

The system SHALL construct and inject the production render-package lifecycle and storyboard renderer when the backend is started through the default local startup path.

#### Scenario: Default startup exposes real renderer preflight

- **WHEN** the local backend starts with a valid workspace and the Render tab requests preflight
- **THEN** the route delegates to the production renderer and returns package, approval, timeline, tool, and disk readiness rather than `renderer-unavailable`

#### Scenario: Missing local tool is actionable workflow state

- **WHEN** default startup can construct the renderer but the repository-pinned HyperFrames runtime, browser/Chrome, FFmpeg, FFprobe, or required disk space is unavailable
- **THEN** preflight returns a typed blocking issue with detected path/version state and setup or recovery guidance rather than treating the renderer service as absent

#### Scenario: Injected shell may omit renderer explicitly

- **WHEN** a focused test or alternate shell constructs the backend without a renderer dependency
- **THEN** renderer routes retain the typed unavailable response and do not pretend production startup wiring exists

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

## MODIFIED Requirements

### Requirement: Dashboard exposes workflow stage tabs

The system SHALL provide dashboard tabs for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs.

#### Scenario: Stage navigation uses backend state

- **WHEN** an operator changes stage tabs
- **THEN** the app displays state and available actions for the selected stage using backend responses

#### Scenario: Narration and subtitles use route-backed controls

- **WHEN** the operator opens the Narration/Subtitles tab for a project
- **THEN** the app displays backend narration preview, provider/readiness issues, segment generation controls, segment regeneration controls, subtitle export controls, and burned-in subtitle readiness for the selected project

#### Scenario: Narration preview blocked state is normal tab content

- **WHEN** the operator opens the Narration/Subtitles tab before narration audio has been generated
- **THEN** the backend returns a structured blocked preview payload without a route-level failure and the frontend displays the missing-audio guidance inside the tab

#### Scenario: Render stage uses route-backed durable state and controls

- **WHEN** the operator opens the Render tab for a project
- **THEN** the app displays backend render preflight, blocking issues, warnings, render start controls, durable current or latest attempt state, chronological logs, typed recovery, and any previous successful output for the selected project

#### Scenario: Outputs stage shows discovered render artifacts

- **WHEN** the operator opens the Outputs tab for a project
- **THEN** the app displays backend-discovered successful video outputs, registered `.srt` and `.vtt` subtitle artifacts, retry history status, and no-outputs-yet state when no successful render exists

### Requirement: Local backend exposes renderer routes

The system SHALL provide local backend routes for aggregate render-stage state, render preflight, asynchronous render start, durable render status, render logs, and output discovery using typed request and response contracts.

#### Scenario: Render routes delegate to renderer service

- **WHEN** the frontend requests aggregate render state or preflight, starts a render, reads render status, reads logs, or discovers outputs
- **THEN** the backend delegates to the renderer service and returns typed success, warning, blocking issue, unavailable-subresource, or recovery responses without inspecting render file layout in the route handler

#### Scenario: Missing renderer dependency returns unavailable response

- **WHEN** a render or output route is called on an explicitly constructed shell whose renderer service is not configured
- **THEN** the backend returns a typed unavailable response rather than pretending rendering is available

#### Scenario: Shell smoke tests cover renderer state

- **WHEN** backend route and frontend workflow smoke tests run
- **THEN** they cover default-startup preflight reachability, asynchronous render start and status display, partial-state handling, log display, failure recovery, discovered previous output display, and no-outputs-yet state
