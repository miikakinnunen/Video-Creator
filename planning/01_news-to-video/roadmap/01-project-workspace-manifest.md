---
id: 01-project-workspace-manifest
type: agent
blocked-by: []
testing: tdd
prd-source: planning/01_news-to-video/prd.md
---

# Slice 01: Project Workspace Manifest

## What to Build

Build the local project workspace and manifest foundation for news-to-video projects. This slice should let the system create, discover, load, validate, and update isolated local video project folders with a versioned manifest, stage statuses, artifact references, approval references, timestamps, and version/hash metadata.

The slice should include enough minimal backend or scriptable entry points to create and inspect a project end-to-end without the full frontend.

## Acceptance Criteria

- [ ] A new project can be created from a topic or recent-news query into its own isolated local folder.
- [ ] Existing projects can be discovered and loaded from the configured workspace root.
- [ ] Project manifests are schema-versioned and validated on load.
- [ ] Stage status updates and artifact registrations persist to the manifest.
- [ ] Approval references can be registered without implementing the full approval workflow.
- [ ] Downstream stages can be marked stale after upstream artifact/version changes.
- [ ] External file changes can be detected while preserving the last valid loaded state.
- [ ] Corrupted or missing metadata produces guided repair/import-backup/create-copy options.
- [ ] The module exposes a minimal testable entry point for create/load/discover/validate operations.

## Module Design Notes

Build or modify `Project Workspace & Manifest`.

Public interface should expose project creation, project discovery, project loading, manifest validation, stage status updates, artifact registration, approval registration, stale-stage detection, conflict detection, backup import, and repaired-copy creation. Callers should not need to know exact file layout beyond stable project and artifact identifiers.

This module is intentionally deep because nearly every later slice depends on the project-state contract.

## Testing Approach

**Tier:** tdd

Drive implementation with tests for project creation, discovery, manifest schema validation, artifact registration, approval registration, stale-stage detection, external-change detection, corrupted metadata handling, and repaired-copy/backup-import behavior.

## User Stories Covered

US-1, US-2, US-3, US-4, US-32, US-33, US-59, US-60, US-65

## Blocked By

None - can start immediately.

## Out of Scope for This Slice

Do not build source discovery, provider configuration, asset upload, AI artifact validation, full approval gates, narration, rendering, or the full browser UI. Keep UI needs to minimal inspectable entry points only.
