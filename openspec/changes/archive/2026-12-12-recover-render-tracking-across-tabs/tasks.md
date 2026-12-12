<!-- PHASE-PLAN sections=4 tasks=11 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Recover render observation (Sections 1–2 · heavy · 6 tasks)
  · Section 1 — Attempt-only status (3 tasks, medium)
  · Section 2 — Bounded observation and recovery (3 tasks, heavy)

Phase 2 — Track across tabs and reconcile outputs (Sections 3–4 · heavy · 5 tasks)
  · Section 3 — Cross-tab tracking and terminal reconciliation (3 tasks, heavy)
  · Section 4 — Regression and integration verification (2 tasks, medium)

Boundary reasoning
- Phase 1 establishes the typed route and observer behavior with a reachable Render recovery flow. Phase 2 relies on that behavior and adds project-wide presentation and independently owned refreshes.

Why the task counts differ
- The status service, route and client are separable tasks in Phase 1. Phase 2 has fewer, broader tasks covering shell coordination and output selection.
<!-- END-PHASE-PLAN -->

[Integration closure ledger](integration-ledger.md)

## 1. Attempt-only status

- [x] 1.1 Characterize the original aggregate poll in the mounted shell and verify the existing status service's output-discovery dependency. Add route and service cases for available, no-attempt, recovery and unavailable states.
- [x] 1.2 Implement the durable current-attempt observation read with restart reconciliation. Register the typed GET in the default backend, including the missing-renderer outcome. Preserve the existing combined status, logs and outputs contracts.
- [x] 1.3 Add the typed shell client call with AbortSignal propagation. Prove through the public route/client that status observation skips preflight, output discovery, log reads and quality work, and that steady-state observation performs zero writes. Verify restart repair is the only write exception.

## 2. Bounded observation and recovery

- [x] 2.1 Implement the project/attempt-owned observer and replace aggregate progress polling in Render. Seed it from Start, existing-active responses and authoritative Render reads. Guard concurrent, superseded and mismatched observations.
- [x] 2.2 Show live, retrying and paused observation with a last-checked time, and implement read-only resume. Keep Start gated by current package authority and trustworthy attempt evidence.
- [x] 2.3 Use deterministic timers and deferred responses to verify retry/backoff/reset, request deadline and abort, ignored late responses, typed invalid evidence, paused state, and resume to success or failure without a second Start.

## 3. Cross-tab tracking and terminal reconciliation

- [x] 3.1 Keep the observer active across tabs in the same project and expose its state and recovery in the Render navigator at wide and narrow widths. Label a recommended step separately. Verify project exit, project switch and supersession cancel the previous observer.
- [x] 3.2 Independently reconcile dashboard, selected Render evidence and visible output discovery as applicable after a terminal observation. Preserve prior evidence through failed or delayed reads and provide read-only retries. Honor the existing server readiness allowance and protect newer read and navigation ownership.
- [x] 3.3 Update Review & Publish after output discovery while retaining any explicit historical selection that still exists. Keep quality evidence exact to its output and test completion, delayed output or readiness, terminal failure with prior outputs, and late responses after scope changes.

## 4. Regression and integration verification

- [x] 4.1 Run renderer and shell service/route/client tests, the mounted shell poll tests, Review & Publish output presentation tests, and package-readiness, assessment and publication regressions. Run the TypeScript build and check the diff.
- [x] 4.2 Exercise the normal local backend and browser for status reachability, cross-tab recovery and terminal output refresh. Check keyboard access and narrow navigation. Record the results against both integration obligations.
