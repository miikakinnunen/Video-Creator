# storyboard-renderer-output Specification

## Purpose
TBD - created by archiving change storyboard-renderer-output. Update Purpose after archive.

## Requirements
### Requirement: Storyboard timeline validation gates render preparation

The system SHALL require a current valid production timeline bound to the approved storyboard and SHALL validate that canonical timeline before preparing or starting a render.

#### Scenario: Accept render-ready production timeline

- **WHEN** a caller validates a current production timeline with complete ordered scene, script, verified audio, caption, and explicit non-speech span coverage
- **THEN** the system returns a valid timeline result that can be used by render preflight

#### Scenario: Reject malformed production timeline

- **WHEN** a caller validates a timeline with malformed links, missing coverage, unexplained gaps, overlaps, stale hashes, or duration drift beyond tolerance
- **THEN** the system returns structured validation issues and does not prepare a render attempt

#### Scenario: Reject stale or unapproved storyboard for render

- **WHEN** the production timeline references a storyboard whose approval is missing, stale, invalidated, or not bound to the current storyboard artifact version and hash
- **THEN** the system returns a blocking approval/timeline issue and does not prepare a render attempt

### Requirement: Render preflight reports blocking issues and warnings

The system SHALL compute render preflight from current production-timeline validity, current visual-materialization readiness, required registered assets and composition-generated declarations, rights warnings, disk space, FFmpeg/FFprobe availability, HyperFrames CLI availability, and HyperFrames browser/Chrome availability.

#### Scenario: Ready preflight includes render inputs

- **WHEN** the production timeline and visual-materialization ledger are valid and current, every scene requirement is fulfilled, required local assets match their recorded hashes, disk space is sufficient, FFmpeg/FFprobe are available, the HyperFrames CLI is available, and browser/Chrome requirements are satisfied
- **THEN** the system reports ready with the production timeline artifact/version/hash, visual-materialization artifact/version/hash, duration and coverage summary, exact registered asset and composition declaration identities, current subtitle references, and detected tool metadata

#### Scenario: Missing required asset blocks render

- **WHEN** a current materialization entry references a required asset that is absent from the project registry, missing on disk, outside the project, or different from its recorded content hash
- **THEN** the system reports a blocking missing/invalid-asset issue identifying the scene, requirement, asset, and failed identity check

#### Scenario: Composition-generated scene needs no external asset

- **WHEN** a current scene requirement is fulfilled by a valid composition-generated declaration
- **THEN** preflight accepts the declaration identity without requiring a synthetic or external media asset

#### Scenario: Missing or stale materialization blocks render

- **WHEN** any current storyboard scene is unresolved or failed, or the materialization ledger is missing, malformed, incomplete, or stale against its storyboard, approval, registry, or file inputs
- **THEN** the system reports blocking visual-materialization issues with affected scene and requirement identities and does not allow render start

#### Scenario: Rights-unclear media produces warning

- **WHEN** a fulfilled scene references a registered asset whose rights status is unclear, rights-sensitive, unapproved, or otherwise warning-worthy
- **THEN** the system reports a non-blocking rights warning with asset ID, scene ID, requirement ID, rights status, and rights notes without representing the warning as a legal judgment

#### Scenario: Missing or stale production timeline blocks render

- **WHEN** the timeline or any bound narration audio, speech timing, caption export, script, or storyboard input is missing, stale, or failed
- **THEN** the system reports blocking production-timeline issues with the affected artifact and input identities and does not allow render start

#### Scenario: Tool or disk preflight failure blocks render

- **WHEN** FFmpeg, FFprobe, the HyperFrames CLI, HyperFrames browser/Chrome support, or required local disk space is unavailable
- **THEN** the system reports blocking environment issues with remediation text and does not start rendering

### Requirement: HyperFrames composition workspace generation is deterministic

The system SHALL generate deterministic project-local HyperFrames composition files from the canonical production timeline and current structured visual fulfillment before invoking local rendering.

#### Scenario: Compose storyboard scenes into render plan

- **WHEN** a caller prepares a render from a valid approved production timeline and current visual-materialization ledger
- **THEN** the system creates a timeline plan and HyperFrames composition workspace containing intro title card, chapter or segment cards, scene layers bound to exact asset or composition declaration identities, lower-third source labels, burned-in subtitle cues, and outro or summary card

#### Scenario: Preserve source labeling and attribution context

- **WHEN** fulfilled scenes reference source captures, approved clips, or composition-generated visuals derived from approved sources
- **THEN** the timeline plan includes source labels, attribution references, and requirement identities needed by rendered lower thirds and later package inspection

#### Scenario: Generated simple visuals remain local and reproducible

- **WHEN** a scene is fulfilled by a composition-generated chart, timeline, map, diagram, or typography declaration
- **THEN** the system uses the current hashed declaration and approved input identities without keyword inference, remote media, or an invented external asset reference

### Requirement: Local renders use temporary outputs before promotion

The system SHALL render locally through the HyperFrames CLI into a temporary attempt output and promote outputs only after a successful render integrity check.

#### Scenario: Successful render promotes final artifacts

- **WHEN** FFmpeg completes successfully and the temporary video passes output integrity checks
- **THEN** the system promotes the video to a successful render output, registers the video artifact, registers current `.srt` and `.vtt` subtitle artifacts, and marks the render stage completed

#### Scenario: Failed render preserves logs and previous success

- **WHEN** HyperFrames CLI rendering fails, composition generation fails, FFmpeg-backed encoding fails, or the temporary video fails integrity checks
- **THEN** the system preserves attempt logs and failure metadata, leaves the previous successful render discoverable, and does not overwrite the previous successful video artifact

#### Scenario: Retry creates separate attempt

- **WHEN** a caller starts a new render after a prior success or failure
- **THEN** the system creates a distinct render attempt with its own temporary output path, logs, status, and attempt metadata

### Requirement: Render status and logs are queryable

The system SHALL expose render status, preflight state, attempt metadata, and logs through a stable scriptable interface.

#### Scenario: Read render status during or after attempt

- **WHEN** a caller reads render status for a project with a current render attempt
- **THEN** the system returns attempt ID, status, started timestamp when known, completed timestamp when known, blocking issues, warnings, and successful output references when available

#### Scenario: Read render logs after failure

- **WHEN** a caller reads logs for a failed render attempt
- **THEN** the system returns preserved composition-generation, HyperFrames CLI, and FFmpeg log entries without requiring the caller to inspect project file paths directly

#### Scenario: Report missing render state

- **WHEN** a caller reads render status for a project with no render attempts
- **THEN** the system returns an explicit no-render-attempt state rather than failing with an unstructured error

### Requirement: Previous successful outputs remain discoverable

The system SHALL discover successful render outputs and subtitle artifacts across retries without exposing internal file layout.

#### Scenario: Discover current successful output

- **WHEN** a project has a successful render output registered in the manifest
- **THEN** the system returns the current video artifact, subtitle artifact references, render timestamp, source storyboard metadata, and output status

#### Scenario: Discover previous successful output after failed retry

- **WHEN** a render retry fails after an earlier successful render
- **THEN** the system still returns the earlier successful video and subtitle artifacts as discoverable outputs while also reporting the failed attempt status

#### Scenario: Report no outputs yet

- **WHEN** a project has no successful render outputs
- **THEN** the system returns an empty output list with a no-outputs-yet status that the frontend can display

### Requirement: Renderer operations are scriptable

The system SHALL expose a minimal scriptable entrypoint for timeline validation, render preflight, render start, render status reads, log reads, and output discovery.

#### Scenario: Use renderer entrypoint in automated tests

- **WHEN** automated tests call the renderer entrypoint
- **THEN** they can exercise timeline validation, preflight issue classification, rights warning propagation, temporary output handling, log preservation, previous-success preservation, and output registration without a browser UI

#### Scenario: Entrypoint hides render file layout

- **WHEN** callers use the renderer entrypoint
- **THEN** callers receive structured validation, preflight, status, log, and output discovery results without needing to know project-local render filenames
