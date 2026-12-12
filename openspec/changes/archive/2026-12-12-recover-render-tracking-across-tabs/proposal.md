## Why

A failed render poll can leave “Render in progress” on screen after tracking has stopped. Switching tabs also stops tracking, so Review & Publish can keep showing an old output list after the render finishes. This change addresses [Issues 3 and 4](../../../../planning/issues/2026-12-11-workflow-feedback-issues.md#issue-3--render-tracking-stops-after-a-failed-poll-and-leaves-a-running-label).

## What Changes

- Track a known render attempt at the project shell level across workflow tabs. Show the attempt separately from the workflow’s recommended step.
- Give each status read a deadline and use a finite retry policy. Keep the last verified status and check time visible when tracking is interrupted. Provide a read-only **Resume render tracking** action.
- Add a typed attempt-only read for frequent progress checks. On a verified terminal result, reconcile the dashboard, visible output data and Render evidence independently.
- Preserve operator navigation and any still-available explicit historical output selection. Keep render launch and publication behind their existing authority checks.

## Capabilities

### New Capabilities

### Modified Capabilities

- `local-frontend-backend-shell` gains recoverable render observation and cross-tab progress and output reconciliation.
- `storyboard-renderer-output` gains an attempt-only current status operation alongside the existing status, log and output reads.

## Impact

The renderer service, backend routes and typed shell client gain a status read used by the project shell. Render, the workflow navigator and Review & Publish share its observation and terminal refresh behavior. The change uses the current renderer runtime, storage and setup. Workflow blocker ownership, editorial save feedback and ordinary workflow-read deadlines remain covered by Issues 5–7.
