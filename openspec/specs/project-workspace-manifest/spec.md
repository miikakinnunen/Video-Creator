## Purpose

Define local video project workspace metadata, lifecycle operations, validation, conflict detection, and recovery behavior for isolated project folders.

## Requirements

### Requirement: Project creation creates isolated local workspace

The system SHALL create a new video project from a topic or recent-news query in an isolated folder under the configured workspace root.

#### Scenario: Create project from topic
- **WHEN** a caller creates a project with a topic
- **THEN** the system creates a unique project folder containing a valid manifest with the original topic recorded

#### Scenario: Create project from recent-news query
- **WHEN** a caller creates a project with a recent-news query
- **THEN** the system creates a unique project folder containing a valid manifest with the original query recorded

#### Scenario: Prevent project folder collision
- **WHEN** a generated project folder name already exists
- **THEN** the system creates a non-conflicting folder without modifying the existing project

### Requirement: Project discovery loads workspace projects

The system SHALL discover existing projects from the configured workspace root and return loadable project summaries.

#### Scenario: Discover valid projects
- **WHEN** the workspace root contains multiple folders with valid manifests
- **THEN** the system returns summaries for each valid project with project ID, title or query, updated timestamp, and current stage state

#### Scenario: Ignore non-project folders
- **WHEN** the workspace root contains folders without project manifests
- **THEN** the system does not report those folders as valid projects

#### Scenario: Report invalid project folders
- **WHEN** the workspace root contains a folder with missing or invalid project metadata
- **THEN** the system reports that folder with a guided recovery status instead of treating it as a valid loaded project

### Requirement: Manifest is schema-versioned and validated on load

The system SHALL store each project manifest with an explicit schema version and validate the manifest before returning it as loaded project state.

#### Scenario: Load supported manifest
- **WHEN** a caller loads a project with a supported schema version and valid manifest fields
- **THEN** the system returns the validated project state and records the loaded manifest version and hash

#### Scenario: Reject unsupported manifest version
- **WHEN** a caller loads a project manifest with an unsupported schema version
- **THEN** the system returns a validation error with recovery options and does not treat the manifest as loaded state

#### Scenario: Reject malformed manifest
- **WHEN** a caller loads a project manifest that is not parseable or violates the schema
- **THEN** the system returns guided repair, import-backup, and create-copy options without overwriting the manifest

### Requirement: Stage status updates persist to manifest

The system SHALL allow callers to update project stage statuses and persist those changes to the manifest.

#### Scenario: Persist stage status update
- **WHEN** a caller marks a stage as ready, blocked, in progress, completed, failed, or stale
- **THEN** the manifest stores the new status with updated timestamps and any supplied issue metadata

#### Scenario: Reload updated stage status
- **WHEN** a project is loaded after a persisted stage status update
- **THEN** the loaded state contains the updated stage status

### Requirement: Artifact registration persists version and hash metadata

The system SHALL allow callers to register artifact references with stable IDs, file references, artifact type, version metadata, hash metadata, and timestamps.

#### Scenario: Register new artifact
- **WHEN** a caller registers an artifact for a project stage
- **THEN** the manifest stores the artifact reference with a stable artifact ID, version, hash, path, type, and creation timestamp

#### Scenario: Update artifact version after content change
- **WHEN** a caller registers a changed artifact under an existing artifact ID
- **THEN** the manifest records a new artifact version and updated hash without losing the prior project identity

#### Scenario: Preserve previous valid artifact reference on invalid update
- **WHEN** artifact registration fails validation
- **THEN** the manifest keeps the previous valid artifact reference unchanged

### Requirement: Approval references can be registered

The system SHALL allow callers to register approval references tied to artifact versions and hashes without implementing the full approval workflow.

#### Scenario: Register approval reference
- **WHEN** a caller registers an approval for an artifact
- **THEN** the manifest stores the approval stage, artifact ID, artifact version, artifact hash, approver, timestamp, and optional notes

#### Scenario: Reject approval for missing artifact
- **WHEN** a caller registers an approval for an unknown artifact ID or mismatched artifact hash
- **THEN** the system rejects the approval and leaves existing approvals unchanged

### Requirement: Downstream stages become stale after upstream artifact changes

The system SHALL mark downstream stages stale when an upstream artifact version or hash changes in a way that invalidates later work.

#### Scenario: Mark dependent stages stale
- **WHEN** an upstream artifact is updated after downstream stages have completed or approval references exist
- **THEN** the system marks configured downstream stages stale and records the upstream artifact that caused the stale state

#### Scenario: Preserve unrelated stages
- **WHEN** an artifact changes for a stage that has no configured downstream dependency on another stage
- **THEN** the system does not mark the unrelated stage stale

### Requirement: External file changes are detected while preserving valid state

The system SHALL detect external manifest or artifact file changes after load and preserve the last valid loaded state until the caller chooses a recovery or reload action.

#### Scenario: Detect external manifest change
- **WHEN** the manifest hash on disk differs from the hash recorded at load time
- **THEN** the system reports an external-change conflict with the last valid loaded state still available

#### Scenario: Detect external artifact change
- **WHEN** a registered artifact file hash differs from the hash stored in the manifest
- **THEN** the system reports the artifact conflict and identifies the affected artifact and stage

#### Scenario: Preserve loaded state after invalid external change
- **WHEN** an external change makes the manifest invalid
- **THEN** the system keeps the last valid loaded state available and returns guided recovery options

### Requirement: Corrupted or missing metadata offers guided recovery

The system SHALL provide guided recovery options when project metadata is corrupted, missing, unsupported, or incomplete.

#### Scenario: Offer recovery options for missing manifest
- **WHEN** a project folder is missing its manifest
- **THEN** the system offers import-backup and create-repaired-copy options

#### Scenario: Import valid manifest backup
- **WHEN** a caller imports a valid backup manifest for a project folder
- **THEN** the system validates the backup, writes it as active metadata, and preserves the previous broken metadata when present

#### Scenario: Create repaired project copy
- **WHEN** a caller requests a repaired copy for a project with invalid metadata
- **THEN** the system creates a new project folder with valid metadata and copied recoverable artifact references

### Requirement: Minimal entry point exposes workspace operations

The system SHALL expose a minimal testable entry point for project create, discover, load, validate, update, conflict-detect, backup-import, and repaired-copy operations.

#### Scenario: Use entry point in automated tests
- **WHEN** automated tests call the workspace entry point
- **THEN** they can exercise project creation, discovery, loading, validation, stage updates, artifact registration, approval registration, stale detection, conflict detection, backup import, and repaired-copy creation without a browser UI

#### Scenario: Entry point hides internal layout
- **WHEN** callers use the workspace entry point
- **THEN** callers do not need to know manifest filenames or internal folder layout beyond stable project and artifact identifiers
