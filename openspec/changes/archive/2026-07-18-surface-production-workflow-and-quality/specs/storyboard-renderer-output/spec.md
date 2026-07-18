## ADDED Requirements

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

## MODIFIED Requirements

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

