## Why

Current quality reports conceal failed measurements among almost 200 repeated messages, while stage guidance and project health ignore the blockers. Operators cannot connect findings to corrections or understand representative-frame baseline acceptance.

## What Changes

- Present assessment outcome, report identity/time, measurements with units and thresholds, and grouped findings with expandable exact cue/scene evidence.
- Project quality blockers into next-action guidance and health, preserving technical render success and linking Review & Publish back to Render.
- Expose typed, exact-evidence recovery guidance for package corrections and upstream captions, including a reviewable copyable authoring handoff and the import/approval/render/reassess sequence.
- Label representative frames by scene, role, and timestamp, enable exact-output seeking, and explain baseline acceptance and successor comparison.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `local-frontend-backend-shell`: refine quality-aware guidance, report presentation, recovery reachability, and representative-frame context.

## Impact

Issues 4–7 in `planning/issues/2026-10-13-quality-assessment-issues.md`. Affects workflow projection/presentation, `ProductionQualityWorkflow`, production facade/DTO/client contracts, and quality recovery routes where needed. Assessment and approval stay in Render; Review & Publish consumes deliverables. Existing policy and immutable histories remain authoritative.

