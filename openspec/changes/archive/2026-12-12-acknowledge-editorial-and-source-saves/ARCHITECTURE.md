# Architecture — Acknowledge editorial and source saves

## What This Slice Built

The workflow shell shows progress and acknowledges inline Script saves, Research Brief, Script and Storyboard approvals, and capture of pending sources as soon as it has a valid write response. Capture feedback reports how many sources are ready or need attention, with recovery actions beside the affected sources. If a follow-up read fails, the acknowledgment and available evidence stay visible. **Refresh status** checks current state and can also recover an action whose write response was lost.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/frontend/App.tsx` | Connects the normal Script, approval and capture controls to the action hook. Runs dashboard and stage reads and applies each result while its request is current. |
| `src/frontend/use-workflow-action.ts` | Admits one pending action per project and originating stage. Holds feedback and unresolved submissions in the shell session and schedules read-only retries. |
| `src/frontend/workflow-mutation.ts` | Defines submitted targets and checks whether the POST response confirms the action, explicitly rejects it, or leaves its result unknown. |
| `src/frontend/workflow-action-feedback.tsx` | Displays action progress, save acknowledgments, capture counts, generated-image issues, current observations and **Refresh status**. |
| `src/frontend/workflow-reconciliation.ts` | Coordinates dashboard, origin and destination reads and follows the dashboard recommendation when the approval and navigation checks pass. |
| `src/frontend/workflow-readback.ts` | Compares current stage data with the exact submitted Script field, reviewed approval or pending source IDs. |
| `src/frontend/app-state.ts` | Applies action dashboard updates and automatic approval advances only while the project, request or selected stage still owns the update. |
| `src/frontend/generated-storyboard-review.tsx` | Sends selected generated candidates through the shared action hook and the existing guarded approval client. Keeps image recovery tied to the current result. |
| `src/backend/server.ts` | Builds the capture POST's `{ result, workflow }` response from the persisted collection and uses the same source workflow mapping as ordinary reads. |
| `src/sources/source-discovery-capture-service.ts` | Exposes `calculateSourceReadiness` so the capture response and ordinary source reads calculate readiness the same way. |
| `src/backend/workflow-summaries.ts` | Includes the artifact version and hash stored on the current approval in the active editorial response. |
| `src/shared/shell-contracts.ts` | Declares the optional approval identity fields on `ShellApprovalSummaryDto`. |

## How It Fits Together

A control gives `useWorkflowAction.run` the submitted target and one write callback. The hook blocks duplicate submission immediately. `runWorkflowMutation` validates `edited`, `approved`, or `result.status: captured` against the request. The shell publishes confirmed feedback, then reads the dashboard and origin stage independently. For capture, the POST's persisted workflow snapshot supplies source rows and recovery actions while the reads run. For approval, a current dashboard recommendation can advance the tab after the required reads, with the acknowledgment still visible. Explicit tab selection takes precedence.

A structured rejection shows its actionable detail and leaves the Script draft in place. A lost, malformed, or ambiguous response leaves the action unknown and blocks another submission until current dashboard and origin-stage reads yield a usable observation of the submitted target. Failed reads leave readable evidence in place and flag it as potentially stale. **Refresh status** rechecks the necessary reads.

## Entry Points

- `src/frontend/App.tsx` — Start with `ArtifactTab` and `SourcesTab` for the controls, then follow `refreshActionWorkflow` for the reads. The browser mounts `App` with `createShellApiClient` in `src/frontend/main.tsx`.
- `src/frontend/use-workflow-action.ts` — `useWorkflowAction` connects write admission, feedback, and read-only recovery.
- `src/backend/server.ts` — Find `POST /api/projects/:projectId/sources/capture` in `createLocalShellServer` to see how the response uses persisted source data.

## Key Decisions in Plain Language

- A valid POST response earns the acknowledgment immediately, including a Script save that leaves the value unchanged, so a failed refresh cannot obscure an accepted action.
- Keep unresolved submissions by project and originating stage for the shell session so switching tabs or projects preserves the recovery path.
- Report matching, different or partial observations as current state, since a read cannot establish which write caused it. The implementation added approval version and hash to current approval summaries so readback can check the approval record itself.
- Build the capture snapshot from the persisted result so an independent read failure cannot hide a completed batch. During implementation, the shared source mapping began omitting null titles to keep capture and ordinary reads consistent with the optional string field.
- Keep generated-image confirmation and attachment feedback alongside the Storyboard save acknowledgment so an image issue still has a visible recovery path after the approval succeeds.

## What This Slice Does NOT Own

- The dashboard's existing workflow rules determine the recommended stage. The approval service and generated-image routes own approval, confirmation and attachment validation.
- Other source actions, artifact import, stage notes, review-flag resolution and regeneration use their existing handlers. Package, render, assessment and publication flows manage their own action state.
- Ordinary-read deadlines and HTTP error formatting belong to workflow feedback issue 7. [Issue 7](../../../../planning/issues/2026-12-11-workflow-feedback-issues.md#issue-7--workflow-reads-can-wait-indefinitely-and-lose-timeout-context)

## How to Verify

```sh
npm test -- tests/41_acknowledge-editorial-and-source-saves tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx tests/36_import-generated-storyboard-images/generated-review-ui.test.tsx
```

This covers the registered capture route, mounted Script and source controls, ordinary and generated approvals, navigation, and read-only retry. The full-suite and TypeScript build results are recorded in the phase evidence. [Final gate](evidence/phase-2.md#final-gate)
