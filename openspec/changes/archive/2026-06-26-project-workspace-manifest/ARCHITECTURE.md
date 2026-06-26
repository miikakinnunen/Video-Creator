# Architecture: Project Workspace Manifest

## What This Slice Built

This slice added the first working project-state layer for the news-to-video app. A caller can now create a local project folder, write and validate a versioned JSON manifest, discover and load projects, update stages, register artifacts and approvals, detect stale or externally changed work, and recover from broken metadata without a browser UI.

## Module Map

| File | Responsibility |
|------|----------------|
| `package.json` | Defines the TypeScript/Vitest project scripts, Node 22 engine target, and dev dependencies. |
| `package-lock.json` | Locks the installed TypeScript and Vitest dependency graph. |
| `tsconfig.json` | Configures strict TypeScript checking for source, tests, and Vitest config. |
| `vitest.config.ts` | Configures Vitest to run Node-based tests with restored mocks. |
| `.gitignore` | Keeps generated dependency, build, and coverage folders out of git. |
| `src/index.ts` | Re-exports the public workspace, manifest, loader, serialization, and command APIs. |
| `src/filesystem/workspace-files.ts` | Owns stable filesystem names used inside project folders. |
| `src/schemas/manifest.ts` | Owns manifest types, constants, recovery option types, and runtime manifest validation. |
| `src/schemas/manifest-serialization.ts` | Owns stable manifest JSON serialization and SHA-256 hashing helpers. |
| `src/workspace/project-loader.ts` | Loads one project folder manifest and returns either validated state or guided recovery status. |
| `src/workspace/workspace-service.ts` | Owns the main workspace service for create, discover, load, update, artifact, approval, stale, conflict, and recovery operations. |
| `src/entrypoint/workspace-command.ts` | Provides a thin scriptable command dispatcher over the workspace service. |
| `tests/helpers/temp-workspace.ts` | Creates isolated temporary folders for filesystem tests. |
| `tests/fixtures/manifest-fixtures.ts` | Builds reusable manifest fixtures for validation and recovery tests. |
| `tests/project-setup.test.ts` | Verifies the public package entry point is importable. |
| `tests/module-layout.test.ts` | Verifies schema, filesystem, service, and command modules are exposed. |
| `tests/temp-workspace-helper.test.ts` | Verifies temporary workspace test isolation. |
| `tests/manifest-validation.test.ts` | Covers supported, unsupported, malformed, invalid, and missing manifest validation behavior. |
| `tests/manifest-serialization.test.ts` | Covers stable manifest serialization and hash equality across object key order. |
| `tests/project-creation.test.ts` | Covers topic/query project creation and folder collision handling. |
| `tests/project-discovery.test.ts` | Covers valid project summaries, ignored non-project folders, and invalid project recovery reports. |
| `tests/project-loading.test.ts` | Covers service-level loading snapshots and persisted stage updates. |
| `tests/artifact-registration.test.ts` | Covers artifact registration, version bumps, hashes, and invalid update preservation. |
| `tests/approval-registration.test.ts` | Covers approval registration and rejection for missing or hash-mismatched artifacts. |
| `tests/stale-stage.test.ts` | Covers downstream stale-stage marking after upstream artifact changes. |
| `tests/conflict-detection.test.ts` | Covers external manifest, artifact, and invalid metadata conflict reports. |
| `tests/recovery-operations.test.ts` | Covers backup import, repaired copy creation, and broken metadata preservation. |
| `tests/workspace-command.test.ts` | Exercises the scriptable entry point end-to-end without a browser UI. |
| `openspec/changes/project-workspace-manifest/tasks.md` | Tracks completed implementation tasks for this OpenSpec change. |

## How It Fits Together

Caller code usually starts with the service or command entry point:

```text
caller
  -> createWorkspaceService({ workspaceRoot })
  -> createProject / discoverProjects / loadProject
  -> project.json on disk
  -> loadProjectManifest()
  -> validateProjectManifest()
  -> typed result
```

Mutating operations load the current valid manifest, make one focused change, serialize it with stable key ordering, and write it back. Artifact registration hashes file contents; approval registration checks the current artifact hash; conflict detection compares a loaded snapshot with disk state.

Failure paths return typed results instead of overwriting questionable data. Missing, malformed, unsupported, or invalid metadata returns `status: "invalid"` with recovery options. Invalid artifact or approval requests return `status: "invalid"` and leave existing manifest references unchanged. Backup import rejects invalid backups, and repaired-copy creation leaves the original broken metadata in place.

## Entry Points

- `src/workspace/workspace-service.ts :: createWorkspaceService` - start here for the main public API and how project operations persist manifest state.
- `src/workspace/project-loader.ts :: loadProjectManifest` - start here for manifest loading, validation, hashing, and recovery status.
- `src/entrypoint/workspace-command.ts :: runWorkspaceCommand` - start here for the scriptable command surface used by integration tests and future backend calls.

## Key Decisions in Plain Language

- **What:** Project metadata is a JSON manifest. **Why:** JSON is easy for tests, agents, frontend code, backend code, and people to inspect.
- **What:** Callers use service methods and IDs instead of writing manifest fields directly. **Why:** This keeps hashing, stale detection, and recovery rules in one place.
- **What:** Loading returns a validated snapshot with hash metadata. **Why:** The caller can detect outside edits without losing the last known good state.
- **What:** Artifacts use both versions and content hashes. **Why:** Versions are readable in UI, while hashes catch real content changes.
- **What:** Recovery preserves broken metadata before replacing it or creates a repaired copy. **Why:** The operator should not lose the only clue to what went wrong.

## What This Slice Does NOT Own

- Does not discover or scrape news sources - that belongs to slice `03-source-discovery-capture`.
- Does not configure AI or provider credentials - that belongs to slice `02-provider-configuration`.
- Does not implement the full approval workflow UI or gates - that belongs to slice `07-approval-workflow`.
- Does not generate research, scripts, storyboard, narration, subtitles, or rendered video - those belong to later content and rendering slices.
- Does not implement a browser frontend or backend server shell - that belongs to slice `08-local-frontend-backend-shell`.

## How to Verify

```bash
npm test
npm run build
openspec validate project-workspace-manifest --strict
```
