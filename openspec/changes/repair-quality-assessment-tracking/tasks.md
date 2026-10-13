<!-- PHASE-PLAN sections=3 tasks=9 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Assessment execution and ownership (Sections 1–1 · heavy · 4 tasks)
  · Section 1: Assessment state and action ownership (4 tasks, heavy)

Phase 2 — Decision eligibility and operator proof (Sections 2–3 · medium · 5 tasks)
  · Section 2: Decision-specific review eligibility (2 tasks, medium)
  · Section 3: Runtime proof and closure (3 tasks, medium)

Boundary reasoning:
- Moderate: decision eligibility uses the same exact evidence but can be implemented after the tracker and busy-state contract are stable.

Why not an even split:
- The four tracking tasks carry asynchronous ownership complexity; a task-count split would interrupt that contract.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> All records below are Open proposal obligations; listed proof has not yet run.

#### ICL-1: Decision-specific quality review and authoritative assessment refresh must align across service and shell

Status: Open
Project row: PIL-22
Source: Issue handoff plus proposal/design/specs dependency-surface and external-configuration audits
Needed by: `repair-quality-assessment-tracking`
Required closure:
- Implement exact-assessment execution/publication tracking and resume, cancellation and token-owned parent loading completion through the real Render action.
- Keep frontend negative-review prerequisites aligned with exact-current failed-report service behavior, without weakening acceptance or stale guards.
Verification:
- Planned proof, not yet run: production-quality mounted fake-timer frontend/reducer cases, tests/20_improve-render-outputs-workflow/quality-review-decision-matrix.test.ts and browser assessment/recovery/negative-review smoke.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Assessment state and action ownership

- [ ] 1.1 Add fake-timer mounted frontend regressions for a 30-second queued/running job, delayed publication only after terminal success, failed/interrupted/read-error states, and truthful execution/publication budget exhaustion.
- [ ] 1.2 Implement an exact-identity tracker with separate 120-second execution and 30-second publication budgets, 500 ms initial capped backoff, cancellation, late-response suppression and read-only resume.
- [ ] 1.3 Add token-owned parent action completion in app-state and cover timeout, unmount, navigation, project/output replacement and overlapping generations without clearing newer loading.
- [ ] 1.4 Keep previous evidence explicitly historical while tracking; enable Resume/Refresh after suspension and revalidate active work before allowing another start, preserving backend duplicate suppression.

## 2. Decision-specific review eligibility

- [ ] 2.1 Split current exact evidence from passing acceptance eligibility in ProductionQualityWorkflow; permit rejected/request-changes with current failed reports and trimmed reasons.
- [ ] 2.2 Extend frontend and tests/20_improve-render-outputs-workflow/quality-review-decision-matrix.test.ts for current failed, stale/missing report, blank/valid reason and acceptance-only prerequisites; preserve server-side stale conflicts.

## 3. Runtime proof and closure

- [ ] 3.1 Run the focused production-quality frontend/reducer/client/decision suites and npm run build; fix resulting contract failures.
- [ ] 3.2 Verify a production-duration assessment in the browser automatically replaces the report, releases Loading Render, supports resume/recovery and records a negative decision on exact failed evidence; document the new tracking behavior.
- [ ] 3.3 Run the integration audit for PIL-22, record concrete verification evidence and reconcile project/local ledgers without closing unrelated presentation obligations.

