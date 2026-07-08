## ADDED Requirements

### Requirement: Local runtime source adapters perform real discovery and capture
The system SHALL provide local runtime adapter implementations for the source discovery and capture service so the default local backend can discover candidate URLs, fetch pages, and extract readable source content without test doubles.

#### Scenario: Brave Search adapter returns candidate sources
- **WHEN** the selected discovery provider is `brave-search`, required provider configuration is present, and discovery is requested for a project query
- **THEN** the local runtime discovery adapter calls Brave Search and returns candidate URLs and titles suitable for project-local pending source records

#### Scenario: Missing Brave Search key is provider-invalid workflow state
- **WHEN** the selected discovery provider is `brave-search` and `BRAVE_SEARCH_API_KEY` is missing
- **THEN** discovery returns a structured provider-invalid result naming the missing setting and does not add candidate source records

#### Scenario: Fetch adapter captures resolved page body metadata
- **WHEN** a pending source URL is captured through local runtime startup
- **THEN** the fetch adapter uses the runtime fetch API to return the resolved URL, raw body, fetch timestamp, and safe failure messages for non-successful fetches

#### Scenario: Extractor stores readable content without screenshots
- **WHEN** a fetched page has extractable readable text and no screenshotter is configured
- **THEN** capture stores readable text and metadata artifacts and marks the source ready without requiring browser screenshot capture

#### Scenario: Extraction failure remains recoverable
- **WHEN** a fetched page cannot be converted into usable readable text
- **THEN** capture records a partial or failed source issue with retry, remove, paste-text, attach-screenshot, and continue-without-source recovery actions

### Requirement: Source read model exposes collection state for the shell
The system SHALL expose source readiness, approval state, source rows, origins, statuses, artifacts, and issues in a shape that the local shell can render without inspecting project files directly.

#### Scenario: Read empty source collection
- **WHEN** a newly created project has no discovered or manually added source records
- **THEN** the source read model reports zero source rows, readiness counts of zero, and a missing approval state without treating the route as unavailable

#### Scenario: Read mixed source collection
- **WHEN** a project has ready, pending, failed, skipped, or removed source records
- **THEN** the source read model reports each source row with source ID, URL, title when available, origin kind, status, artifacts, and available issue recovery actions

#### Scenario: Read approval currency
- **WHEN** the current source collection has been approved or changed after approval
- **THEN** the source read model reports whether approval is approved, missing, or stale for the current collection hash
