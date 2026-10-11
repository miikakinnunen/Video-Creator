## MODIFIED Requirements

### Requirement: Source recovery actions update source state
The system SHALL support retrying, removing, pasting fallback text, attaching screenshot fallbacks, and continuing without a failed source. Removal SHALL be available for any active source, including a pending discovered or manually added candidate before capture, and SHALL preserve the source record as audit history while excluding it from capture and active readiness.

#### Scenario: Retry failed source
- **WHEN** a caller retries a failed or partial source
- **THEN** the system attempts capture again, records the new attempt timestamp, and updates only that source record based on the retry result

#### Scenario: Remove pending source before capture
- **WHEN** a caller removes an active pending source that has not been captured
- **THEN** the system marks the source removed, preserves its origin and identity for audit, and excludes it from later batch capture and active readiness

#### Scenario: Remove captured or failed source
- **WHEN** a caller removes an active captured, partial, or failed source from the project list
- **THEN** the system marks the source removed or omits it from active readiness without deleting unrelated sources or existing project-local evidence

#### Scenario: Removed source is not captured
- **WHEN** batch capture runs after a pending candidate has been removed
- **THEN** the system does not fetch, extract, or change the removed source

#### Scenario: Remove source after source approval
- **WHEN** a caller removes a source from an approved collection
- **THEN** the changed collection hash makes the prior source approval non-current until the remaining active collection is approved again

#### Scenario: Paste text fallback
- **WHEN** a caller supplies pasted readable text for a failed or partial source
- **THEN** the system stores the pasted text as a project-local content reference and updates the source to a fallback-ready state

#### Scenario: Attach screenshot fallback
- **WHEN** a caller attaches a screenshot fallback for a failed or partial source
- **THEN** the system stores the screenshot reference and records that the visual evidence came from a manual fallback

#### Scenario: Continue without failed source
- **WHEN** a caller chooses to continue without a failed source
- **THEN** the system records the source as skipped for readiness calculations while preserving the issue history
