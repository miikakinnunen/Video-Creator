## MODIFIED Requirements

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
