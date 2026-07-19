## ADDED Requirements

### Requirement: Handoff task creation never overwrites durable task identity

The system SHALL reserve a unique project-local task identity before publishing a request and MUST preserve every existing task artifact byte-for-byte when generated identities collide.

#### Scenario: Skip identities that already exist after restart

- **WHEN** task creation generates one or more IDs whose task workspaces already contain handoff artifacts
- **THEN** the system reserves a later unique ID, creates the new task there, and leaves every existing request, status, result, attempt, and version artifact unchanged

#### Scenario: Concurrent reservation collision is safe

- **WHEN** another caller reserves the same candidate task identity between allocation and creation
- **THEN** exclusive reservation prevents overwrite and task creation either selects another unique identity or returns a typed collision result

#### Scenario: Collision exhaustion preserves existing tasks

- **WHEN** the configured bounded allocation attempts cannot reserve a unique task identity
- **THEN** the system returns a typed creation failure and does not create, truncate, or re-register any existing task artifact

### Requirement: Existing handoff tasks are discoverable through the public boundary

The system SHALL list validated project-local handoff task summaries through the service and minimal entrypoint without requiring callers to know the handoff directory layout.

#### Scenario: List render-package tasks after restart

- **WHEN** a caller lists tasks for a loaded project filtered to `render-package`
- **THEN** the system returns stable summaries for every valid render-package request with task identity, target skill, timestamps, current status, validation state, and result availability

#### Scenario: Task listing preserves partial discovery

- **WHEN** one task contains missing or invalid request, status, or result metadata while other tasks are valid
- **THEN** the system returns the valid summaries plus typed issues for the invalid task without exposing private filesystem paths or rejecting the entire list

#### Scenario: Missing project does not create handoff storage

- **WHEN** a caller lists tasks for a project that cannot be loaded
- **THEN** the system returns typed not-found or dependency state and does not create a handoff directory
