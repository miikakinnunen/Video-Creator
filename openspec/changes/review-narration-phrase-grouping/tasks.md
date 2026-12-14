<!-- PHASE-PLAN sections=5 tasks=13 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Grouping and durable review (Sections 1–2 · heavy · 5 tasks)
  · Section 1: Baseline and phrase validation (2 tasks, medium)
  · Section 2: Atomic review saves and decision continuity (3 tasks, heavy)

Phase 2 — Narration and editorial workflow (Section 3 · heavy · 3 tasks)
  · Section 3: Default runtime and Narration approval flow (3 tasks, heavy)

Phase 3 — Approved production and acceptance (Sections 4–5 · heavy · 5 tasks)
  · Section 4: Approved synthesis, caption and timeline consumers (3 tasks, heavy)
  · Section 5: End-to-end acceptance (2 tasks, heavy)

Boundary reasoning:
- Phase 1 → Phase 2. Once source matching, approved applicability and batch transactions have a verified service contract, the shell can expose that contract through the ordinary workflow.
- Phase 2 → Phase 3. Once operators can finish reviews without intermediate approvals, the last phase verifies that the approved decisions reach production consumers and completes the full workflow acceptance.

Why these splits: Persistence, browser and editorial workflow, and production verification have distinct evidence and release gates.
<!-- END-PHASE-PLAN -->

## 1. Baseline and phrase validation

- [x] 1.1 Reproduce the multi-blocker and reapproval workflow through the default application using a disposable fixture and, if available, a copy of Book of Enoch. Record whether each approval change comes from an editorial write, a pronunciation write or workflow guidance. Capture current behavior for legacy “point,” repeated matches and both example groupings.
- [x] 1.2 Implement bounded rejected-range grouping, optional validated suggestions and exact wording preview. Cover count plus numeric modifier, ordinal plus count, complete cardinal with an article, analogous unseen values and negative cases for overlaps, incomplete spans, changed meaning and previously supported readings.

## 2. Atomic review saves and decision continuity

- [x] 2.1 Read an exact active-script snapshot for preparation during pending approval. Preserve the current-approved-source authority used by generation and the original evidence rules for existing-audio review.
- [x] 2.2 Save multiple grouped and existing new-synthesis choices atomically using current source and revision checks. Verify invalid batches, unsubmitted blockers, source races, rollback, ambiguous response/retry, long sections, document bounds, restart and existing single-item caller compatibility.
- [x] 2.3 Derive applicable legacy and grouped decisions across reapproval and compatible edits. Verify unchanged same-section text, shifted offsets, changed context, moved or duplicate ownership, conflicts, revocation and supersession, approval-ID-only changes and immutable historical bindings.

## 3. Default runtime and Narration approval flow

- [ ] 3.1 Wire grouped review and batch save through startup, public commands, typed HTTP/client and the canonical Narration/workflow reads. Preserve committed acknowledgements through follow-up read failures and expose exact current blockers and prerequisites.
- [ ] 3.2 Add the contextual grouping and wording preview controls in Narration, support batch confirmation, and retain unresolved items and unsubmitted drafts during refresh, conflicts and pending approval. Verify keyboard, narrow layout and project/revision change guards.
- [ ] 3.3 Link ineligible phrases to the existing editorial workflow, allow the needed linked edits to accumulate before approval, and return to Narration with applicable reviews retained. Verify guidance requests each needed approval once after edits and leaves already-current stages alone.

## 4. Approved synthesis, caption and timeline consumers

- [ ] 4.1 Carry applicable groupings through generation preflight, exact provider request and verified audio plan. Verify missing approval and remaining required blockers keep provider calls at zero and changed current decisions require explicit regeneration of affected audio.
- [ ] 4.2 Match grouped approved wording to complete original measurements, including supported digit forms. Verify cached timing refresh, post-restart JSON/SRT/VTT, preserved raw word IDs and outer support, and precise mismatch recovery.
- [ ] 4.3 Bind timeline request/expected references and downstream freshness to the same current plan and measured group. Verify stale authority, partial evidence and independent acoustic/PCM failures still block affected successors.

## 5. End-to-end acceptance

- [ ] 5.1 Exercise default startup and mounted Narration with multiple blockers and earlier “point” decisions. Verify one review batch preserves all three approvals, and a separate real editorial edit path lets the operator defer approvals until the end, approve each affected stage once, then resume after restart with valid reviews retained. Include a truly changed phrase and a duplicate-occurrence conflict to verify only affected reviews return.
- [ ] 5.2 Verify configured synthesis, alignment, caption exports and production reference validation through the ordinary entry points in an isolated workspace. Separate genuine acoustic failures from successful pronunciation recovery. Run focused regressions, full relevant test/build gates and strict OpenSpec validation.
