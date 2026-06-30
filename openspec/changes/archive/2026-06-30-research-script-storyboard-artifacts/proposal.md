## Why

The project can already create workspaces, capture source material, and exchange structured AI task outputs, but it does not yet have a first-class model for the required research, script, storyboard, and claim mapping artifacts. This change makes AI outputs reviewable, traceable to sources, editable, and safe to use as inputs for later approval, narration, subtitle, and render stages.

## What Changes

- Add validation for the required artifact set: `research_brief`, `script`, `storyboard`, and `source_claims_map`.
- Add stable version and hash metadata for artifact content, with meaningful edits advancing the active version.
- Support safe inline edits to reviewable fields while preserving artifact structure and prior valid versions.
- Map important script claims back to project source records and captured source references.
- Expose review flags for unsupported claims, sensational phrasing, fake certainty, political dunking, hype, and similar factual-quality issues.
- Expose readiness checks so later approval and render stages can tell whether the artifact set is complete, valid, grounded, and current.
- Trigger downstream stale-stage markers when artifact changes invalidate later work.

## Capabilities

### New Capabilities

- `research-script-storyboard-artifacts`: Defines validated, versioned, editable, source-grounded research, script, storyboard, and claim-map artifacts.

### Modified Capabilities

- None.

## Impact

- Adds an artifact model and entrypoint for loading, validating, saving, editing, hashing, registering, and checking readiness of research/script/storyboard outputs.
- Integrates with project workspace manifest artifact registration and downstream stale-stage updates.
- Consumes source records and source readiness data from source discovery/capture.
- Consumes imported AI task results from the agent skill handoff layer while preserving the previous valid artifact set on malformed imports.
- Adds focused tests for schema validation, edit persistence, claim-source lookups, version/hash changes, malformed imports, readiness, and downstream invalidation.
