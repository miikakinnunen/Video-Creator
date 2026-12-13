# Architecture of bounded workflow reads and timeout recovery

## What This Slice Built

The workflow shell now limits how long it waits when opening a project, loading or refreshing a stage, or checking the results of a workflow action. A slow read shows progress on the affected project card or in the workflow panel. If it fails, the shell explains the cause and lets the operator retry the read while keeping available evidence and any acknowledgment that the action was saved.

## Module Map

| File | Responsibility |
|---|---|
| `src/frontend/App.tsx` | Starts and cancels reads, checks that their results still belong to the current selection, and connects retry controls to the affected read. |
| `src/frontend/app-state.ts` | Tracks opening status for the affected project card and applies dashboard and stage results to shell state. |
| `src/frontend/presentation-components.tsx` | Displays delayed opening and failure feedback on both project card variants. |
| `src/frontend/read-with-deadline.ts` | Sets browser wait budgets and settles reads on completion, deadline, or cancellation. |
| `src/frontend/api-client.ts` | Passes abort signals to the HTTP requests and preserves HTTP status, parsed error details, and transport failure types. |
| `src/frontend/workflow-stage-read.ts` | Selects the read budget and client method for the current stage and passes through the selected package task. |
| `src/frontend/scene-image-state.ts` | Reads Storyboard editorial, visual, and generated-image resources within a shared time limit and returns the available pieces. |
| `src/frontend/workflow-read-error.ts` | Turns known read failures into operator-facing guidance and provides diagnostics for other failures. |
| `src/frontend/use-workflow-action.ts` | Keeps the action result and target while tracking the dashboard, current stage, and destination reads needed to update the view. |
| `src/frontend/workflow-action-feedback.tsx` | Shows saved or unknown-result feedback alongside follow-up read progress and the retry control. |
| `tests/42_bound-workflow-reads-and-preserve-timeout-context/read-with-deadline.test.ts` | Covers delayed feedback, deadline, cancellation, and timer cleanup. |
| `tests/42_bound-workflow-reads-and-preserve-timeout-context/shell-api-errors.test.ts` | Covers HTTP status and JSON details, network failure, invalid success responses, and cancellation during decoding. |
| `tests/42_bound-workflow-reads-and-preserve-timeout-context/workflow-read-signals.test.ts` | Checks signal forwarding and partial Storyboard results. |
| `tests/42_bound-workflow-reads-and-preserve-timeout-context/project-opening.frontend.test.tsx` | Exercises card feedback, post-creation opening, retry, and cancellation in the mounted shell. |
| `tests/42_bound-workflow-reads-and-preserve-timeout-context/stage-observation.frontend.test.tsx` | Exercises stage entry, independent refresh results, stale evidence, and retry under selection changes. |
| `tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx` | Checks that follow-up reads can fail and retry independently after an action. |
| `tests/41_acknowledge-editorial-and-source-saves/source-capture.frontend.test.tsx` | Checks that a saved source remains visible when its follow-up read encounters a gateway timeout. |

## How It Fits Together

`src/frontend/main.tsx` mounts `App` with the default API client. Opening a project, including after confirmed creation, starts a dashboard read. Stage entry, explicit refresh, and follow-up checks after workflow actions use the same deadline policy. The stage adapter passes the current selection and abort signal to the client. The shell can apply a successful dashboard or stage response as it arrives, even if the other read fails. Action callers that require a complete refresh receive confirmation after both requested reads succeed. When navigation or a newer request supersedes a read, the shell cancels it and ignores any late result.

A browser expiry rejects with `ReadDeadlineError`, cancellation keeps its original reason, and the HTTP client reports distinct errors for an HTTP failure, a network failure, or an invalid success body. On failure the shell clears the owning pending state, marks retained evidence as potentially stale where applicable, and retries the failed read for the same selection. Render and Review & Publish can also receive inspection timeout, busy, or prerequisite details in a readable response and show the matching guidance alongside available evidence.

## Entry Points

- `src/frontend/App.tsx` · `openProjectDashboard` and `readSelectedStage` for opening, selection ownership, and stage recovery.
- `src/frontend/workflow-stage-read.ts` · `observeStageData` for stage routing and deadlines.
- `src/frontend/use-workflow-action.ts` · `useWorkflowAction` for action feedback and follow-up read retry.

## Key Decisions in Plain Language

- Feedback appears after 750 ms so fast reads can complete without an extra status message.
- Light stage reads get 30 seconds. Dashboard, fallback readiness, Render, and Review & Publish get the server inspection allowance plus 15 seconds, which is 315 seconds at the shipped default.
- Storyboard applies one 30-second limit across its independent resources so a stalled visual or confirmation can leave completed evidence available.
- The shell checks the project, stage, package task, and request generation where applicable so a late response cannot update a newer selection.
- Follow-up retries repeat only the affected reads, which preserves saved acknowledgments and lets unknown outcomes be checked against the original action target.

## Related Ownership

- Initial project discovery uses the lightweight manifest list. The backend owns workflow projection and the typed inspection results.
- Workflow mutations retain their existing write and acknowledgment paths. Browser expiry ends the current wait and requests cancellation. Backend work can still be active.
- Render-attempt tracking, package readiness recovery, and exact-output assessment and publication checks keep their dedicated observers and retry controls.

## How to Verify

```bash
npm test -- tests/42_bound-workflow-reads-and-preserve-timeout-context tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx tests/41_acknowledge-editorial-and-source-saves/source-capture.frontend.test.tsx --maxWorkers=2
```

The live browser recovery and specialist verification are recorded in [Phase 2 evidence](evidence/phase-2.md#task-33).
