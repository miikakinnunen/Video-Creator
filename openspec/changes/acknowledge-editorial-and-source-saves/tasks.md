<!-- PHASE-PLAN sections=4 tasks=10 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Action results and refresh ownership (Sections 1–2 · heavy · 5 tasks)
  · Section 1: Mutation response contracts (2 tasks, medium)
  · Section 2: Shell action and refresh ownership (3 tasks, heavy)

Phase 2 — Operator controls and integration verification (Sections 3–4 · heavy · 5 tasks)
  · Section 3: Wire the operator actions (3 tasks, heavy)
  · Section 4: Verify workflow integration (2 tasks, light)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion. The controls consume the result and readback contracts, which can be tested independently before wiring up each action.

Why not an even split:
- Task counts happen to match. The boundary follows the tested shell contract so each operator flow can be completed and verified in the same phase.
<!-- END-PHASE-PLAN -->

## 1. Mutation response contracts

- [ ] 1.1 Model affirmative edit, approval, and capture outcomes using the existing service discriminants and submitted identities. Preserve actionable domain rejection details and classify ambiguous write failures as unknown. Cover explicit rejection, malformed responses, and backend failures with uncertain commit status.
- [ ] 1.2 Build the successful capture response's existing workflow snapshot from its persisted collection using the canonical readiness logic. Add route coverage for the compatible envelope and successful capture when subsequent source reads fail.

## 2. Shell action and refresh ownership

- [ ] 2.1 Add named mutation progress and outcome state with a synchronous in-flight guard, target identity, and current project and navigation ownership. Retain an unknown action while its target can still be revisited in the session.
- [ ] 2.2 Extend existing workflow reconciliation with current, failed, and superseded outcomes for dashboard and stage reads. Apply successful reads under the existing guards, preserve readable evidence, surface **Refresh status**, and provide a read-only retry for the required observations.
- [ ] 2.3 Support readback of the exact originating target for an unknown result, even if an approval changes the recommended stage. Preserve canonical advancement and explicit tab selection. Verify delayed, failed, superseded, and partially successful refreshes.

## 3. Wire the operator actions

- [ ] 3.1 Connect inline Script field saves to the shell action state. Preserve draft input on rejection and reconcile the submitted path and value on ambiguous outcomes. Extend mounted Script refresh-failure coverage to assert acknowledgment and zero repeat writes after a retry.
- [ ] 3.2 Connect Research Brief, Script, and Storyboard approvals, including the generated-image branch, to the action lifecycle. Preserve version/hash checks and generated-image confirmation and attachment handling. Cover approval advancement, approval saved with a generated-image issue, and uncertain approval readback in mounted tests.
- [ ] 3.3 Connect pending source capture with specific progress and batch feedback, including empty, mixed, and all-issue outcomes. Retain inline issue recovery and reconcile submitted pending source IDs on ambiguous outcomes. Cover source refresh failure, retained evidence, and read-only retry in mounted tests.

## 4. Verify workflow integration

- [ ] 4.1 Exercise the default shell handlers and request counts under repeated clicks, lost write responses, failed dashboard and stage reads, and navigation changes. Verify matched, differing, and unavailable readback and ensure retries never post a mutation.
- [ ] 4.2 Run the workflow reconciliation and shell suites, source route coverage, and existing generated-image, package readiness, render tracking, assessment, and publication regressions. Run the TypeScript build and verify the integration ledger closure against the mounted and route evidence.
