## Purpose

Define project-local source discovery, manual intake, capture, recovery, readiness, and approval behavior for source inputs used by downstream video creation stages.

## Requirements

### Requirement: Source discovery uses selected discovery provider
The system SHALL gather candidate source records for a project topic or query using the currently selected and valid discovery provider.

#### Scenario: Gather candidates from project query
- **WHEN** a caller requests source discovery for a loaded project topic or recent-news query
- **THEN** the system returns candidate source records with stable source IDs, URLs, titles when available, provider attribution, and pending capture status

#### Scenario: Validate selected provider before discovery
- **WHEN** the selected discovery provider is missing required configuration
- **THEN** the system returns a structured provider issue without adding discovered source records to the project

#### Scenario: Preserve existing sources during discovery failure
- **WHEN** discovery fails after the project already has source records
- **THEN** the system preserves the existing source records and reports the discovery failure as an actionable issue

### Requirement: Manual URL intake adds project source records
The system SHALL allow callers to add manual URLs to a project source list without running automated discovery.

#### Scenario: Add manual URL
- **WHEN** a caller adds a valid manual URL to a project
- **THEN** the system stores a source record with manual origin, pending capture status, the original URL, and project-linked timestamps

#### Scenario: Reject invalid manual URL
- **WHEN** a caller adds a malformed or unsupported URL
- **THEN** the system rejects the URL with a structured validation issue and preserves the previous source list

#### Scenario: Mark duplicate URL
- **WHEN** a caller adds a URL that already exists in the project source list after normalization
- **THEN** the system records or returns a duplicate source issue without overwriting the existing source record

### Requirement: Source capture stores readable content and metadata
The system SHALL capture each selected source into project-local references for readable extracted text, metadata, attribution, and screenshots where practical.

#### Scenario: Capture source successfully
- **WHEN** a pending source URL is fetched and readable content is extracted
- **THEN** the system stores extracted content and metadata as project-local references and marks the source capture status as ready

#### Scenario: Store screenshot when available
- **WHEN** screenshot capture succeeds for a source
- **THEN** the system stores a project-local screenshot reference on the source record

#### Scenario: Continue without screenshot when extraction succeeds
- **WHEN** readable text extraction succeeds but screenshot capture is unavailable or fails
- **THEN** the system preserves the captured text and metadata, records a screenshot issue, and marks the source as partial or ready according to the remaining required source data

#### Scenario: Preserve attribution metadata
- **WHEN** a source is captured
- **THEN** the system stores attribution fields including original URL, resolved URL when known, title when known, publisher or site name when known, fetched timestamp, and provider or manual origin

### Requirement: Failed and partial sources expose recoverable issue states
The system SHALL represent failed and partial source captures with structured issue state and recovery actions.

#### Scenario: Capture fetch fails
- **WHEN** page fetching fails for a source
- **THEN** the system marks that source failed with an issue code, message, retry action, remove action, paste-text fallback action, screenshot fallback action, and continue-without-source action

#### Scenario: Readable extraction fails after fetch
- **WHEN** a page fetch succeeds but readable text extraction fails
- **THEN** the system marks that source partial or failed with the captured metadata retained and recovery actions available

#### Scenario: Mark blocked or paywalled source
- **WHEN** capture detects or a caller marks a source as blocked or paywalled
- **THEN** the system records the issue state clearly while preserving any usable metadata or fallback references

#### Scenario: Mark low-quality source
- **WHEN** a caller marks a source as low-quality
- **THEN** the system records the quality issue without deleting the source record

### Requirement: Source recovery actions update source state
The system SHALL support retrying, removing, pasting fallback text, attaching screenshot fallbacks, and continuing without a failed source.

#### Scenario: Retry failed source
- **WHEN** a caller retries a failed or partial source
- **THEN** the system attempts capture again, records the new attempt timestamp, and updates only that source record based on the retry result

#### Scenario: Remove source
- **WHEN** a caller removes a source from the project list
- **THEN** the system marks the source removed or omits it from active readiness without deleting unrelated successful sources

#### Scenario: Paste text fallback
- **WHEN** a caller supplies pasted readable text for a failed or partial source
- **THEN** the system stores the pasted text as a project-local content reference and updates the source to a fallback-ready state

#### Scenario: Attach screenshot fallback
- **WHEN** a caller attaches a screenshot fallback for a failed or partial source
- **THEN** the system stores the screenshot reference and records that the visual evidence came from a manual fallback

#### Scenario: Continue without failed source
- **WHEN** a caller chooses to continue without a failed source
- **THEN** the system records the source as skipped for readiness calculations while preserving the issue history

### Requirement: Successful sources remain preserved across batch operations
The system SHALL preserve successful source records and their project-local references when other sources fail or are retried.

#### Scenario: Batch capture has mixed outcomes
- **WHEN** a batch capture includes successful and failed sources
- **THEN** the system keeps successful sources ready and marks only failed or partial sources with issue states

#### Scenario: Retry one failed source
- **WHEN** a caller retries one failed source in a project with ready sources
- **THEN** the system does not recapture, remove, or downgrade unrelated ready sources

### Requirement: Source readiness is available for later stages
The system SHALL expose source readiness and approval state so later AI handoff and artifact stages can determine whether source inputs are usable.

#### Scenario: Read source readiness
- **WHEN** a caller requests project source readiness
- **THEN** the system returns counts and source IDs for ready, partial, failed, skipped, removed, duplicate, low-quality, paywalled, and blocked sources

#### Scenario: Approve ready sources
- **WHEN** a caller approves a source set for downstream use
- **THEN** the system records approval state tied to the current source collection version or hash

#### Scenario: Source update invalidates readiness approval
- **WHEN** an approved source record or referenced source content changes
- **THEN** the system reports the source readiness approval as stale until approval is recorded again

### Requirement: Minimal entry point exposes source operations
The system SHALL expose a minimal scriptable entry point for source discovery, manual URL intake, capture, retry, removal, issue updates, fallback attachment, and readiness reads.

#### Scenario: Use entry point in automated tests
- **WHEN** automated tests call the source entry point
- **THEN** they can exercise discovery, manual URL intake, capture, issue recovery, fallback actions, and readiness without a browser UI

#### Scenario: Entry point hides capture internals
- **WHEN** callers use the source entry point
- **THEN** callers receive source records and readiness results without needing to know provider client, fetch, extraction, screenshot, or project file layout internals
