## 1. Project Setup

- [ ] 1.1 Create the TypeScript project structure, package scripts, Node 22 configuration, and test runner needed for this slice.
- [ ] 1.2 Add shared workspace module directories for schemas, filesystem utilities, workspace service code, and the minimal scriptable entry point.
- [ ] 1.3 Add test fixtures and temporary-workspace helpers for isolated project-folder tests.

## 2. Manifest Schema and Validation

- [ ] 2.1 Write failing tests for supported manifest loading, unsupported schema versions, malformed metadata, and missing metadata recovery responses.
- [ ] 2.2 Implement manifest schema types and runtime validation for project identity, source query/topic, stages, artifacts, approvals, timestamps, versions, and hashes.
- [ ] 2.3 Implement stable manifest serialization and hashing utilities.
- [ ] 2.4 Verify schema validation rejects invalid manifests without overwriting existing files.

## 3. Project Creation and Discovery

- [ ] 3.1 Write failing tests for creating projects from a topic, creating projects from a recent-news query, and avoiding folder-name collisions.
- [ ] 3.2 Implement project creation with unique folder generation and initial valid manifest writing.
- [ ] 3.3 Write failing tests for discovering valid projects, ignoring non-project folders, and reporting invalid project folders.
- [ ] 3.4 Implement workspace discovery that returns valid project summaries plus structured recovery status for invalid project folders.

## 4. Loading and Persisted Updates

- [ ] 4.1 Write failing tests for loading valid projects and preserving loaded manifest hash/version metadata.
- [ ] 4.2 Implement project loading as a validated snapshot with last-valid-state metadata.
- [ ] 4.3 Write failing tests for stage status updates and reload persistence.
- [ ] 4.4 Implement persisted stage status updates with timestamps and issue metadata.

## 5. Artifact and Approval Registration

- [ ] 5.1 Write failing tests for registering a new artifact, updating an existing artifact version after content changes, and preserving previous references after invalid registration.
- [ ] 5.2 Implement artifact registration with stable artifact IDs, paths, types, versions, hashes, and timestamps.
- [ ] 5.3 Write failing tests for registering approval references and rejecting approvals for missing artifacts or mismatched hashes.
- [ ] 5.4 Implement approval registration tied to artifact ID, version, hash, approver, timestamp, stage, and optional notes.

## 6. Stale Stage and Conflict Detection

- [ ] 6.1 Write failing tests for marking dependent downstream stages stale after upstream artifact changes and preserving unrelated stages.
- [ ] 6.2 Implement downstream stale-stage detection and manifest persistence for stale causes.
- [ ] 6.3 Write failing tests for detecting external manifest changes, external artifact changes, and invalid external metadata while preserving last valid loaded state.
- [ ] 6.4 Implement conflict detection for manifest hashes and registered artifact hashes without mutating the validated snapshot.

## 7. Recovery Operations

- [ ] 7.1 Write failing tests for missing manifest recovery options, valid backup import, backup import rejection, and repaired-copy creation.
- [ ] 7.2 Implement backup import with validation, active metadata replacement, and preservation of broken metadata when present.
- [ ] 7.3 Implement repaired-copy creation with valid metadata and copied recoverable artifact references.
- [ ] 7.4 Verify recovery operations never destroy the only copy of invalid or broken metadata.

## 8. Minimal Entry Point and Final Verification

- [ ] 8.1 Implement the minimal scriptable entry point for create, discover, load, validate, update-stage, register-artifact, register-approval, detect-conflicts, import-backup, and create-repaired-copy operations.
- [ ] 8.2 Add integration tests that exercise the entry point end-to-end without a browser UI.
- [ ] 8.3 Run the full automated test suite and fix failures.
- [ ] 8.4 Run OpenSpec validation/status checks for `project-workspace-manifest` and confirm the change is apply-ready.
