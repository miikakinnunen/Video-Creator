## Why

When a Script review flag blocks approval of the editorial bundle, Script and the tabs waiting on it can all show “Blocked.” Operators need to see where they can act, even when they are inspecting another stage or the workflow selector is collapsed.

This change addresses [Issue 5](../../../../planning/issues/2026-12-11-workflow-feedback-issues.md#issue-5--the-sidebar-obscures-which-tab-owns-a-blocker).

## What Changes

- Include structured recovery destinations for blocking editorial flags, stale source approval, and narration prerequisites that require Script or Storyboard approval.
- Show “Review required” on a stage with supported recovery work and “Waiting for Script” or equivalent on dependent stages. Add a text attention cue to the collapsed workflow selector.
- Add an explicit action in the blocked stage’s guidance to open the owning tab and, when available, focus the relevant section.
- Refresh the indicators from current workflow evidence while preserving explicit stage selection and existing approval and action rules.

## Capabilities

### New Capabilities

### Modified Capabilities

- `local-frontend-backend-shell` adds structured blocker ownership to canonical readiness and exposes it in workflow navigation and blocked-stage guidance.

## Impact

The shared readiness DTO gains optional recovery metadata. The backend workflow projection, frontend workflow presentation, and default project shell use that metadata through the existing project read, navigation, and refresh paths. Coverage extends the workflow projection and reconciliation tests.
