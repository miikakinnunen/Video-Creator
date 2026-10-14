## Why

A normal 25–31 second quality assessment outlives the frontend's roughly two-second polling window, which invents success and leaves Render globally busy. Failed current reports also cannot receive the negative decisions already supported by the backend.

## What Changes

- Track assessment execution separately from authoritative report publication, with bounded elapsed-time polling, resumable reads, and identity-scoped cancellation.
- Release the owning parent action on every exit without allowing an obsolete request to clear newer work; keep recovery usable and suppress duplicate analysis.
- Allow rejection and requested changes on exact current failed reports with a reason, keeping passing report, baseline, checklist, and warning dispositions acceptance-only.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `local-frontend-backend-shell`: extend the existing quality workflow with long-running tracking, action ownership, and failed-report decision scenarios.

## Impact

Issues 1–3 in `planning/issues/2026-10-13-quality-assessment-issues.md`. Affects `src/frontend/App.tsx`, `src/frontend/app-state.ts`, typed assessment reads, frontend workflow tests, and the existing decision matrix. Reuses current quality routes and policy; no new runtime dependency, control relocation, or report mutation.

