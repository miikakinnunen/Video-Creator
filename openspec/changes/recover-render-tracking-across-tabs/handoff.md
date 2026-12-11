<!-- PHASE-HANDOFF:1 -->
# Phase 1 handoff

**Change, schema and branch** `recover-render-tracking-across-tabs`, `spec-driven`, `recover-render-tracking-across-tabs`

**Progress** 6/11 overall, 6/6 in Phase 1. Sections 1–2 are complete.

**Gate** 467 passing files, 3,930 passing tests and eight opt-in tests skipped. Build, strict OpenSpec validation and diff check passed. [Phase gate and public surface sweep](evidence/phase-1.md#phase-gate)

**Build check** `npm run build`

**Test directory** `tests/39_recover-render-tracking-across-tabs/`

## Carried decisions

- The default backend provides `GET /api/projects/:projectId/render/attempt-observation` and the client calls it via `readRenderAttemptObservation(projectId, { signal })`. Routine polls are read-only. The first read may perform existing durable restart repair and record its diagnostic entry.
- The App integrates `useRenderObservation` at the selected project's scope and currently activates it in Render. Preserve project, attempt and generation guards, one in-flight request, a five-second deadline, one- and two-second retry delays and immediate read-only resume. Keep terminal observation independent of launch authority and resource refresh.
- Public result and lifecycle discriminants, exact fields and registration points are in the [public surface sweep](evidence/phase-1.md#public-surface-sweep). The runtime readiness allowance is 300 seconds. Discovery and browser observation use separate five-second deadlines.
- Phase 1 activates tracking in Render. Phase 2 owns keeping it active across tabs and independently refreshing terminal resources. [Design](design.md)

## Phase 2 scope

Sections 3–4 cover cross-tab tracking, terminal reconciliation and integration verification. Task 3.1 starts with retaining the same selected-project observer across tabs and exposing its recovery in the Render navigator at wide and narrow widths. [Task plan](tasks.md)

Focused checks for the next phase include `npm test -- tests/39_recover-render-tracking-across-tabs tests/08_local-frontend-backend-shell tests/20_improve-render-outputs-workflow --maxWorkers=2`. Run with local loopback access for the default backend test.

## Required context

- [Local frontend/backend shell spec](specs/local-frontend-backend-shell/spec.md) and [renderer output spec](specs/storyboard-renderer-output/spec.md) for all acceptance scenarios.
- [Design](design.md) for ownership, retry, independent terminal reconciliation, and launch and quality authority.
- [Scope and interface approval](evidence/phase-1.md#scope-and-interface-approval) and [public surface sweep](evidence/phase-1.md#public-surface-sweep) for exact interfaces, response values and runtime registrations.

## Supporting evidence

- [Default backend and client checks](evidence/phase-1.md#task-12) and [steady-state isolation](evidence/phase-1.md#task-13)
- [Mounted observer](evidence/phase-1.md#task-21), [recovery and launch authority](evidence/phase-1.md#task-22) and [timing and invalid-evidence tests](evidence/phase-1.md#task-23)
- [Integration audit](evidence/phase-1.md#integration-audit) and [change ledger](integration-ledger.md)

The project index has 71 Closed, 3 Deferred, 1 In progress and 1 Open record. ICL-1/PIL-75 remains In progress for Task 3.1 cross-tab wiring and Task 4.2 browser proof. ICL-2/PIL-76 remains Open for Tasks 3.2–3.3 and 4.2. The three project Deferred records are outside this change.

Resume in a fresh context with `/opsx:apply recover-render-tracking-across-tabs`.
<!-- END-PHASE-HANDOFF:1 -->
