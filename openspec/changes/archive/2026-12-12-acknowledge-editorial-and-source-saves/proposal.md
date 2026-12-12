## Why

A Script edit, editorial approval, or source capture can complete before the shell finishes refreshing. When the follow-up read fails, operators can mistake the missing acknowledgment for a rejected action and submit the same change again. [Workflow feedback issue 6](../../../../planning/issues/2026-12-11-workflow-feedback-issues.md#issue-6--editorial-saves-and-downstream-refresh-failures-share-one-error-path)

## What Changes

- Name the action while it is running and acknowledge the confirmed result as soon as the mutation response arrives. Report partial and failed source capture outcomes with the source issues that explain them.
- Keep the acknowledgment and readable evidence visible if dashboard or stage refresh fails. Offer **Refresh status** to retry the necessary reads.
- Preserve Script drafts on rejection. If the write response is lost, show that the result is unknown and reconcile with current state before enabling another submission of that action.
- Apply this behavior to inline Script field saves, editorial approvals from Research Brief, Script, and Storyboard, and capture of pending sources.

## Capabilities

### New Capabilities

### Modified Capabilities

- `local-frontend-backend-shell` adds action-specific outcomes and read-only recovery to workflow mutation reconciliation.

## Impact

Affected paths include the Sources and editorial controls, the shell's dashboard and stage reconciliation, the browser API result handling, and mounted workflow tests. Existing backend persistence and readiness contracts supply the evidence for feedback and recovery. No new runtime setup is required.
