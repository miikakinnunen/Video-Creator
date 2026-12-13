<!-- PHASE-PLAN sections=3 tasks=8 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Read policy and transport (Section 1 · medium · 3 tasks)
  · Section 1 — Read policy and transport (3 tasks, medium)

Phase 2 — Shell recovery and reconciliation (Sections 2–3 · heavy · 5 tasks)
  · Section 2 — Project opening and stage recovery (2 tasks, medium)
  · Section 3 — Reconciliation and verification (3 tasks, heavy)

Boundary reasoning
- Phase 1 → Phase 2 has moderate cohesion. The shell can use a verified deadline, signal, and failure contract before wiring ownership and retry through the mounted views.

Sections 2 and 3 share the same ownership and recovery rules and can be verified together across navigation and post-action reads.
<!-- END-PHASE-PLAN -->

## 1. Read policy and transport

- [x] 1.1 Extend the existing browser deadline helper for use in ordinary reads. Choose finite read budgets and a delayed-feedback threshold after checking the actual route budgets. Test expiry, success after the delay, scope cancellation, timer cleanup, and a transport that ignores abort.
- [x] 1.2 Preserve HTTP status and structured JSON error payloads in the shared client. Cover a non-JSON 504, malformed success, a network failure, and cancellation during body decoding.
- [x] 1.3 Thread optional signals through the default client for project opening, Sources, editorial artifacts, Storyboard visual and generated-image resources, Narration preview, Render and Review & Publish evidence, and fallback readiness. Verify all branches receive the owned signal and a stalled Storyboard resource preserves successful siblings.

## 2. Project opening and stage recovery

- [ ] 2.1 Wire bounded reads to project opening, including the dashboard read after confirmed project creation. Show delayed and failure feedback on the owning project card. Verify read-only retry, safe project switching, return to browser, and unmount in the shell frontend suite.
- [ ] 2.2 Wire bounded reads to stage entry and explicit refresh. Distinguish the dashboard and stage outcomes, preserve prior evidence and freshness guards, and retry the failed ordinary read without changing the current selection. Verify delayed completion, never-settling reads, late success and failure, timeout across task changes, and non-JSON 504 in the mounted shell.

## 3. Reconciliation and verification

- [ ] 3.1 Apply the observation policy to ordinary post-action dashboard, visible stage, and destination reads. Preserve saved and unknown-result feedback, source capture snapshots, explicit navigation, and independently successful reads. Extend the existing workflow reconciliation frontend tests with deferred and non-JSON 504 responses and assert retry issues only the necessary reads.
- [ ] 3.2 Verify typed inspection timeout, busy and prerequisite feedback through Render and Review & Publish. Run the existing package readiness, cross-tab render tracking, exact-output quality, and editorial and source reconciliation suites to verify their recovery and authority checks.
- [ ] 3.3 Verify the real shell entry points use the bounded read and retry paths. Run the focused suites and build, and record the results against the integration ledger.
