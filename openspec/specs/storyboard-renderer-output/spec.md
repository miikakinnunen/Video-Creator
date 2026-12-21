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

The system SHALL compute render preflight from current render-package validity and approval, the package-bound production timeline and visual-materialization identities, current manifest-owned member bytes, rights warnings, disk space, FFmpeg/FFprobe availability, HyperFrames CLI availability, and HyperFrames browser/Chrome availability.

#### Scenario: Ready preflight includes approved package inputs

- **WHEN** the active render package is valid, current, and approved for its exact version and hash, every manifest-owned member matches current local bytes, all bound upstream identities remain current, disk space is sufficient, FFmpeg/FFprobe are available, the HyperFrames CLI is available, and browser/Chrome requirements are satisfied
- **THEN** the system reports ready with the render-package ID/version/hash, approval identity, composition entrypoint, render settings, production-timeline identity, member identity summary, preview references, warnings, and detected tool metadata

#### Scenario: Missing or changed package member blocks render

- **WHEN** a required package member is absent, outside the project/package root, undeclared, or different from its recorded byte size or content hash
- **THEN** the system reports a blocking package-member issue identifying the path, role, expected identity, and failed check

#### Scenario: Missing or stale package blocks render

- **WHEN** the active render package is missing, malformed, incomplete, or stale against its storyboard approval, production timeline, narration/audio, captions, visual materialization, asset registry, or other bound input
- **THEN** the system reports blocking render-package issues with the affected package and bound/current input identities and does not allow render start

#### Scenario: Missing or stale package approval blocks render

- **WHEN** render-package approval is missing, stale, invalidated, superseded, or bound to a different package version or hash
- **THEN** the system reports a blocking package-approval issue and does not allow render start

#### Scenario: Rights-unclear media produces warning

- **WHEN** the current approved package references media whose rights status is unclear, rights-sensitive, unapproved, or otherwise warning-worthy
- **THEN** the system reports a non-blocking rights warning with the package member, asset identity, usage, rights status, and rights notes without representing the warning as a legal judgment

#### Scenario: Tool or disk preflight failure blocks render

- **WHEN** FFmpeg, FFprobe, the HyperFrames CLI, HyperFrames browser/Chrome support, or required local disk space is unavailable
- **THEN** the system reports blocking environment issues with remediation text and does not start rendering

Preflight SHALL settle within a default 30-minute operation deadline shared by the default renderer, render inspection worker and aggregate production workflow as ready, blocked or typed unavailable/check-failed state. Every timed-out or failed dependency SHALL be identified with a retryable inspection or setup recovery action; unknown or unfinished checks SHALL NOT count as ready. Tool-discovery subprocesses SHALL have a five-second maximum bounded by remaining operation time, with cleanup on timeout or cancellation. These limits SHALL NOT shorten render execution or output-inspection timeouts. Expensive synchronous work SHALL yield or be isolated so deadline handling can execute. Successful preflight on a representative approved workload SHALL complete within the active budget with both full validation passes and final authority barriers intact. Timing evidence SHALL report observation conditions and elapsed times, with min/median/max when measured across multiple runs.

#### Scenario: A dependency never resolves
- **WHEN** a package, approval, execution-input, timeline, tool or disk check does not finish before the preflight deadline
- **THEN** preflight returns a typed non-ready result naming unfinished checks and read-only retry/setup guidance within that deadline rather than waiting indefinitely

#### Scenario: Discovery subprocess outlives its budget
- **WHEN** a tool version or managed-browser discovery process exceeds its allowed time or its inspection is cancelled
- **THEN** the runtime terminates and reaps the child, reports that tool's unavailable/check-failed state when a response is still deliverable, and never treats the incomplete check as passed

#### Scenario: Concurrent inspection does not multiply expensive work
- **WHEN** a second preflight for one project arrives while its first operation or cleanup remains active
- **THEN** the second read returns typed retryable busy/checking state without starting another validation graph, other projects remain independent, and no completed readiness result is cached

#### Scenario: Abandoned inspection cannot publish readiness
- **WHEN** the client disconnects or the deadline expires before all checks complete
- **THEN** cancellation propagates where supported, unfinished work remains tracked until settlement/cleanup, late completion cannot publish ready state to that response, and admission prevents another inspection from duplicating outstanding work

#### Scenario: Dependency timing supports diagnosis
- **WHEN** default-runtime preflight is measured
- **THEN** diagnostics correlate request/project and known package identity with named dependency durations, outcomes and nested invocation counts without exposing source contents in public responses

#### Scenario: Actual workload demonstrates latency and authority
- **WHEN** before/after verification runs against the same captured approved package workload and the accessible actual project
- **THEN** evidence reports successful-ready latency separately from bounded failure, effective deadline, storage/workload conditions and overlapping/disconnected work; a failed check or missed target is not recorded as successful-ready performance proof

### Requirement: Render attempts execute the frozen approved package

The system SHALL enqueue local rendering from the current approved render package's exact project-local HyperFrames entrypoint and settings, record the package identity durably on the attempt, execute it asynchronously without changing package members, and prevent overlapping active attempts for one project.

#### Scenario: Enqueue render from approved package

- **WHEN** preflight succeeds for a current approved render package and the project has no non-terminal attempt
- **THEN** the renderer durably creates a queued isolated attempt with package ID, version, hash, approval, settings, entrypoint, and member-validation metadata and returns before the complete render finishes

#### Scenario: Worker executes exact package

- **WHEN** the local render worker claims a queued attempt whose package remains current and approved
- **THEN** it invokes the repository-pinned HyperFrames runtime against the package's exact entrypoint and settings without generating, copying, or rewriting composition, audio, caption, or media members

#### Scenario: Retry without creative regeneration

- **WHEN** a caller retries a terminal or interrupted render while the same package remains current and approved
- **THEN** the renderer creates a separate attempt bound to the same package version and hash without generating or rewriting composition files

#### Scenario: Package mutation before command aborts execution

- **WHEN** package identity, approval, or member validation changes between enqueue and command invocation
- **THEN** the renderer fails the attempt before executing HyperFrames, records a blocking stale-package issue, and preserves prior attempts and successful outputs

#### Scenario: Concurrent start preserves active attempt

- **WHEN** a caller starts a render while the project already has a queued, preparing, rendering, inspecting, or promoting attempt
- **THEN** the renderer returns the existing active-attempt state and does not launch a second encoder

Preflight reuse SHALL NOT authorize enqueue or command invocation without independent current package/member, upstream and exact approval validation at those existing launch boundaries.

#### Scenario: Ready preflight expires before launch
- **WHEN** preflight was ready but a member, package version/hash, upstream identity or approval changes before enqueue or command invocation
- **THEN** fresh launch validation rejects the changed input, starts no command from stale authority and preserves approved historical content and prior outputs

#### Scenario: Former cutoff does not end current inspection
- **WHEN** an otherwise valid inspection is still checking at five minutes and completes before the 30-minute deadline
- **THEN** it can publish ready after completing both validation passes and final authority barriers before the active deadline

#### Scenario: Current default inspection deadline
- **WHEN** an inspection dependency remains unfinished at the default 30-minute deadline
- **THEN** direct, worker-backed, aggregate and workflow consumers return named non-ready timeout outcomes with a 1,800,000 ms budget, preserve independently available resources, and retain admission until actual cleanup

### Requirement: Local renders use temporary outputs before promotion

The system SHALL render locally through the repository-pinned HyperFrames runtime into a temporary attempt output and SHALL promote it only as a technical render after FFprobe-backed integrity checks prove a nonempty readable file with required video and audio streams and duration within tolerance of the approved package and canonical timeline; promotion SHALL NOT imply review-candidate or publish-candidate quality.

#### Scenario: Successful render promotes technical artifacts

- **WHEN** HyperFrames completes successfully and inspection confirms a video stream, an audio stream, and expected duration within configured tolerance
- **THEN** the system records measured stream and duration evidence, promotes the video as a successful technical render, registers the video artifact, registers current `.srt` and `.vtt` subtitle artifacts, and marks the attempt succeeded without assigning review or publish candidacy

#### Scenario: Silent output fails integrity

- **WHEN** the temporary output is readable and contains video but no audio stream
- **THEN** inspection returns a blocking output-integrity issue, the attempt fails, and the output is not promoted

#### Scenario: Duration drift fails integrity

- **WHEN** the measured output duration differs from the approved package or canonical timeline beyond configured tolerance
- **THEN** inspection records expected and actual duration evidence, the attempt fails, and the output is not promoted

#### Scenario: Failed render preserves logs and previous success

- **WHEN** HyperFrames execution fails or the temporary video fails stream, readability, or duration integrity checks
- **THEN** the system preserves attempt logs, temporary-output diagnostics, and failure metadata, leaves the previous successful technical render discoverable, and does not overwrite the previous successful video artifact

#### Scenario: Retry creates separate attempt

- **WHEN** a caller starts a new render after a prior success or failure
- **THEN** the system creates a distinct render attempt with its own temporary output path, logs, status, and attempt metadata

### Requirement: Render status and logs are queryable

The system SHALL persist render status, package evidence, issues, warnings, output references, and chronological logs under the project and expose them through a stable scriptable interface across request and backend process lifetimes.

#### Scenario: Read render status during or after attempt

- **WHEN** a caller reads render status for a project with a current render attempt
- **THEN** the system returns attempt ID, queued or execution stage, started timestamp when known, completed timestamp when known, blocking issues, warnings, and successful output references when available

#### Scenario: Read render logs after failure

- **WHEN** a caller reads logs for a failed render attempt
- **THEN** the system returns preserved preparation, HyperFrames, inspection, and promotion log entries in chronological order without requiring the caller to inspect project file paths directly

#### Scenario: Restart preserves terminal attempt evidence

- **WHEN** the backend restarts after an attempt succeeded or failed
- **THEN** status and log reads return the same terminal attempt, package identity, issues, warnings, logs, and output references from durable project state

#### Scenario: Restart reconciles interrupted attempt

- **WHEN** the backend starts with a queued or executing attempt that has no live local runtime owner
- **THEN** it durably marks the attempt failed at its last known stage, preserves existing logs and temporary evidence, and returns exact-package retry guidance without promoting uncertain output

#### Scenario: Report missing render state

- **WHEN** a caller reads render status for a project with no render attempts
- **THEN** the system returns an explicit no-render-attempt state rather than failing with an unstructured error

### Requirement: Previous successful outputs remain discoverable

The system SHALL discover registered successful render outputs and subtitle artifacts across retries and backend restarts without exposing internal file layout.

#### Scenario: Discover current successful output

- **WHEN** a project has a successful render output registered in the manifest
- **THEN** the system returns the current video artifact, subtitle artifact references, render timestamp, source storyboard metadata, package identity, and output status

#### Scenario: Discover previous successful output after failed retry

- **WHEN** a render retry fails after an earlier successful render
- **THEN** the system still returns the earlier successful video and subtitle artifacts as discoverable outputs while also reporting the failed attempt status

#### Scenario: Discover successful output after restart

- **WHEN** the backend restarts after a successful output was promoted and registered
- **THEN** output discovery reconstructs the successful output from durable project and workspace state rather than an in-memory cache

#### Scenario: Report no outputs yet

- **WHEN** a project has no successful render outputs
- **THEN** the system returns an empty output list with a no-outputs-yet status that the frontend can display

### Requirement: Renderer operations are scriptable

The system SHALL expose a minimal scriptable entrypoint for package-bound timeline validation, render preflight, durable asynchronous render start, render status reads, log reads, output discovery, and interrupted-attempt reconciliation.

#### Scenario: Use renderer entrypoint in automated tests

- **WHEN** automated tests call the renderer entrypoint with injected repository, scheduler, process, inspection, and promotion boundaries
- **THEN** they can exercise package and approval gating, bound-timeline validation, package-member issue classification, rights warning propagation, frozen-entrypoint execution, durable state transitions, restart recovery, output integrity, log preservation, previous-success preservation, and output registration without a browser UI or real encoder

#### Scenario: Entrypoint hides render file layout

- **WHEN** callers use the renderer entrypoint
- **THEN** callers receive structured package validation, preflight, attempt, status, log, recovery, and output discovery results without needing to know project-local render or package persistence filenames

### Requirement: Technical render outputs expose stable quality input evidence
The system SHALL expose each successful technical render with stable output byte identity, attempt identity, approved package identity, upstream identity summary, measured stream/duration evidence, artifact registrations, and current downstream assessment classification without requiring quality callers to inspect renderer persistence paths.

#### Scenario: Resolve quality input from successful attempt
- **WHEN** a quality caller selects a discovered successful technical render
- **THEN** output discovery returns the exact output hash, attempt, package, upstream, stream, duration, video, and subtitle identities required to revalidate and assess it

#### Scenario: Report no current assessment
- **WHEN** a successful technical render has no quality report bound to its exact output identity
- **THEN** output discovery labels it `technical-render` and `not-assessed` without implying review or publish candidacy

#### Scenario: Preserve stale assessment classification
- **WHEN** a prior quality report or publish decision no longer matches the output, package, upstream, or policy identity
- **THEN** output discovery preserves the technical render and reports the downstream evidence as stale rather than current

### Requirement: The renderer exposes current-attempt observation independently of output discovery

The renderer SHALL expose a project-scoped read for current attempt observation through the local shell's typed API. It SHALL reuse durable attempt authority and restart reconciliation, expose exact identity and lifecycle or recovery evidence, and settle independently of package preflight, logs, quality and output discovery.

#### Scenario: Read a current attempt using the narrow operation

- **WHEN** the shell reads the current attempt for a project with an active or terminal attempt
- **THEN** the response identifies the project and attempt and supplies its authoritative lifecycle status, stage, known timestamps and recovery evidence
- **AND** the read does not run package preflight, read render logs, inspect quality, discover outputs, or start a render
- **AND** steady-state observation performs zero writes

#### Scenario: An active attempt from an earlier runtime requires restart repair

- **WHEN** the current durable attempt is active and belongs to an earlier runtime
- **THEN** the read uses the existing restart reconciliation to record the interruption and its diagnostic log entry and returns the repaired durable attempt

#### Scenario: No trustworthy attempt evidence is available

- **WHEN** the project has no attempt, the attempt repository requires recovery or the renderer is unavailable
- **THEN** the operation returns distinct typed outcomes for those conditions and does not invent an active or terminal observation

#### Scenario: Existing renderer read contracts remain available

- **WHEN** an existing caller reads combined status, logs or outputs
- **THEN** the existing route and response contract for that operation remain usable, including discovery of a previous successful output after a failed retry
