## Why

The project can validate and version research/script/storyboard artifacts, but later workflow stages still need explicit human approval gates before script generation, narration, and rendering can proceed. This change makes approvals inspectable, tied to exact artifact versions and hashes, and invalidated when upstream content changes.

## What Changes

- Add an approval workflow model for `research_brief`, `script`, and `storyboard` stages.
- Persist approval records with stage, artifact version, artifact hash, approver, approved timestamp, optional notes, and downstream invalidation intent.
- Expose approval creation, approval reads, explicit invalidation/supersession, stale-approval warnings, and stage unlock decisions through a focused service and scriptable entrypoint.
- Reject approvals that do not match the current artifact version/hash or that target unsupported stages.
- Detect stale approvals after accepted artifact edits or regenerate requests change relevant artifact hashes.
- Mark or report downstream stages as locked or stale when upstream approvals become invalid.

## Capabilities

### New Capabilities

- `approval-workflow`: Defines explicit approval gates for research brief/source summary, script, and storyboard/video plan artifacts, including version/hash binding, stale detection, downstream invalidation, and stage unlock decisions.

### Modified Capabilities

- `research-script-storyboard-artifacts`: Expose artifact version/hash and artifact change signals in a form the approval workflow can consume for stale approval and unlock decisions.

## Impact

- Adds approval domain types, runtime validation, persistence helpers, service operations, and command/entrypoint exports.
- Integrates with the project workspace manifest approval registration and stale-stage behavior.
- Consumes current artifact metadata and readiness from the research/script/storyboard artifact model.
- Adds focused tests for approval creation, version/hash mismatches, stale approval detection, downstream invalidation, regenerate supersession, and stage unlock decisions.
