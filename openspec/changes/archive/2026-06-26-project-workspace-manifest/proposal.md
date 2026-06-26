## Why

The news-to-video workflow needs a durable local project contract before source gathering, AI handoffs, approvals, narration, or rendering can safely build on top of it. This change establishes isolated project folders and versioned manifests so projects can be created, reopened, inspected, recovered, and invalidated without hidden state.

## What Changes

- Add a local workspace module that creates one isolated folder per video project from a topic or recent-news query.
- Add project discovery and loading from a configured workspace root.
- Add a schema-versioned project manifest with stage statuses, artifact references, approval references, timestamps, version metadata, and hash metadata.
- Add manifest validation that preserves the last valid loaded state when external files change or metadata becomes invalid.
- Add persistence APIs for stage status updates, artifact registration, approval registration, and stale-stage marking after upstream artifact changes.
- Add guided recovery primitives for corrupted or missing metadata: repair in place where safe, import backup, or create a repaired copy.
- Add a minimal scriptable backend entry point for create, discover, load, validate, update, and recovery operations.

## Capabilities

### New Capabilities

- `project-workspace-manifest`: Defines local project folder creation, discovery, manifest validation, artifact and approval registration, stale-stage tracking, conflict detection, and repair/backup recovery behavior.

### Modified Capabilities

None.

## Impact

- Introduces the first persistent file contract for news-to-video projects under a configurable workspace root.
- Establishes shared TypeScript schemas for project manifests, stage states, artifact references, approval references, and validation results.
- Provides a minimal Node.js/TypeScript command or backend-callable module surface for tests and future frontend/backend integration.
- Creates the foundation later slices will depend on for source capture, skill handoff, artifact validation, approvals, narration, rendering, and project browser workflows.
