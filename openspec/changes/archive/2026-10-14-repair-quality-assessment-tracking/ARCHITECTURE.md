# Architecture: Repair Quality Assessment Tracking

## What This Slice Built

Render now follows a quality assessment until its exact report becomes available, with bounded waits and recovery when observation stops. Long-running jobs retain their actual status, old reports are labelled as prior evidence, and loading clears when observation ends. Operators can resume the same job and reject or request changes on a current failed report with a reason. Acceptance still requires passing evidence and the existing publish-review checks.

## Module Map

Paths are relative to the repository root.

| File | Responsibility |
|------|----------------|
| `src/frontend/assessment-tracker.ts` | Defines observation states and bounded, cancellable polling; never submits or cancels backend jobs. |
| `src/frontend/App.tsx` | Connects Render actions, observation history, exact report replacement, loading ownership and decision-specific controls; delegates persistence to the API. |
| `src/frontend/app-state.ts` | Tracks which action token owns stage loading and ignores another action's completion; performs no network reads. |
| `src/frontend/api-client.ts` | Forwards an optional abort signal on assessment GET requests; keeps submission separate. |
| `src/quality/index.ts` | Exposes the review result contract, including `technical-render` for recorded negative decisions. |
| `src/quality/publish-candidate-quality-service.ts` | Enforces current review evidence and prerequisites; returns the report's classification for negative decisions and `publish-candidate` for acceptance. |
| `tests/24_repair-quality-assessment-tracking/assessment-tracking.frontend.test.tsx` | Exercises mounted tracking, delayed publication, recovery, navigation and obsolete responses with controlled time. |
| `tests/24_repair-quality-assessment-tracking/action-ownership.test.ts` | Checks that loading completion respects action ownership. |
| `tests/24_repair-quality-assessment-tracking/assessment-client.test.ts` | Checks cancellation forwarding through the actual typed HTTP client. |
| `tests/24_repair-quality-assessment-tracking/decision-eligibility.frontend.test.tsx` | Checks failed-report negative decisions and exact-evidence guards in the UI. |
| `tests/24_repair-quality-assessment-tracking/fixtures.ts` | Supplies shared exact assessment, output and report evidence for the focused tests. |
| `tests/18_surface-production-workflow-and-quality/production-workflow-quality.frontend.test.tsx` | Retains existing workflow coverage using elapsed tracking budgets. |
| `tests/20_improve-render-outputs-workflow/quality-review-decision-matrix.test.ts` | Verifies service prerequisites and stale checks across acceptance and negative decisions. |
| `tests/20_improve-render-outputs-workflow/render-outputs-workflow.playwright.ts` | Covers the browser workflow with a report fixture carrying its required output hash. |
| `docs/production-workflow-quality.md` | Explains tracking budgets, recovery, navigation and review prerequisites to operators. |
| `openspec/changes/archive/2026-10-14-repair-quality-assessment-tracking/proposal.md` | Records the original problem and scope. |
| `openspec/changes/archive/2026-10-14-repair-quality-assessment-tracking/design.md` | Records tracking and ownership decisions, including the approved response-contract amendment. |
| `openspec/changes/archive/2026-10-14-repair-quality-assessment-tracking/specs/local-frontend-backend-shell/spec.md` | Defines required tracking, recovery and decision behavior. |
| `openspec/changes/archive/2026-10-14-repair-quality-assessment-tracking/tasks.md` | Records completion, phase handoff and runtime verification evidence. |
| `planning/integration-ledger.md` | Indexes the closed PIL-22 integration obligation alongside other project work. |
| `planning/integration-ledger-closed.md` | Preserves PIL-22's concrete closure evidence. |

## How It Fits Together

The Render assessment action acquires a parent loading token, submits once and retains the returned assessment identity for that project/output. `trackAssessment` reads that job with backoff. Only `succeeded` starts report refreshes; an available report must match both the assessment ID and selected output hash before observation becomes `applied`. The App then displays the refreshed evidence and releases the token. Resume and Refresh Render observe the retained job without another submission. Observation history lives in the App across Render navigation. Review controls require matching current report/output/classification evidence, then submit the chosen decision to the existing quality service.

Failed or interrupted jobs return a `terminal` observation with issues; budget exhaustion returns `suspended`, and read failures or mismatched assessment evidence return `read-error` with recovery guidance. Cancellation rejects observation, while App cleanup releases its token and ignores late results. Review controls remain disabled for missing, historical or mismatched evidence; the service returns typed `blocked` results for unmet prerequisites and `stale` results when submitted identities or production inputs changed.

## Entry Points

- `src/frontend/App.tsx :: ProductionQualityWorkflow` — start here for assessment actions, report replacement and review eligibility; its `observeAssessment` function connects the tracker to parent callbacks.
- `src/frontend/assessment-tracker.ts :: trackAssessment` — read here for execution/publication states, budgets and recovery results.
- `src/quality/publish-candidate-quality-service.ts :: createPublishCandidateQualityService` — read `submitReviewDecision` for authoritative review validation and classification responses.

## Key Decisions in Plain Language

- **What:** Give execution 120 seconds and publication a separate 30 seconds, polling from 500 ms with backoff capped at 2 seconds. **Why:** Time running out must never imply job success or report availability.
- **What:** Keep one observer per exact identity, preserve prior evidence and resume with a fresh observation budget. **Why:** Operators need recovery without accidentally starting another job.
- **What:** Release loading through an action token in both cleanup and completion paths. **Why:** A detached or late observer must neither strand loading nor clear newer work.
- **What:** Require exact current evidence for every review, adding passing evidence, baseline, checklist and warning dispositions only for acceptance. **Why:** Failed output must still support rejection or requested changes with a trimmed reason.
- **What:** The approved implementation amendment preserves the report's classification for negative-decision responses, extending the public result to admit `technical-render`. **Why:** Recording a rejection must not make failed output appear to be a review candidate; acceptance still returns `publish-candidate`.

## What This Slice Does NOT Own

- Does not introduce analyzer jobs, change quality thresholds or rewrite the assessed MP4; existing quality/runtime modules own those operations.
- Does not cancel backend jobs when navigating away; cancellation only detaches browser observation and pending reads.
- Does not move quality controls out of Render or redesign report/guidance presentation; presentation work belongs to `surface-actionable-quality-review`.
- Does not change persisted schemas or add runtime dependencies, credentials or configuration.
- Does not close render-package preparation or manual handoff work; those remain with their separately recorded owners.

## How to Verify

Run the focused tracking and decision path through mounted UI, reducer, HTTP client, routes and service:

```bash
npm test -- tests/24_repair-quality-assessment-tracking tests/18_surface-production-workflow-and-quality/production-workflow-quality.frontend.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/20_improve-render-outputs-workflow/quality-review-decision-matrix.test.ts
npm run build
```

For the existing Chrome workflow suite, run `npm run test:e2e` with its documented prerequisites. The completed-task record reports 63 focused tests, four browser scenarios and a final full gate of 1,085 passing tests with four opt-in tests skipped. It also records a real 209-second video assessment publishing automatically in about 14 seconds, releasing loading, recording a rejection and resuming a second job after an interrupted read without another submission. The mounted suite separately proves 30-second execution and budget boundaries.
