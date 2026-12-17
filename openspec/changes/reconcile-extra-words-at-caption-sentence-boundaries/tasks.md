<!-- PHASE-PLAN sections=2 tasks=6 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.

**Single phase — all 2 sections, 6 tasks**

The matching and proof changes share one runtime path, and the publication and restart checks exercise that same result through existing fixtures.
<!-- END-PHASE-PLAN -->

## 1. Sentence-edge matching and proof

- [ ] 1.1 Add a deterministic fixture with an independently measured extra word at a supported internal boundary and a fully matched shared measurement immediately after two anchors. Use one sentence-ownership rule in matching and proof construction, and collect four independent exact anchors within the existing window and full-section uniqueness limits.
- [ ] 1.2 Cover original section start/end, short and windowed matching, and fail-closed cases for repeated context, insufficient independent anchors, partial groups, conflicting punctuation, shared or overlapping conflict support, protected numeric/negation text and reviewed wording. Preserve the existing mounted punctuation-disagreement blocker.
- [ ] 1.3 Persist the empty approved range and original removal evidence with a versioned policy marker. Recompute new proofs on read, reject stale or tampered decisions, and verify historical algorithm 3 and 4 proofs retain their exact prior replay behavior.

## 2. Timing workflow and project acceptance

- [ ] 2.1 Exercise fresh timing, `POST /api/projects/:projectId/narration/timing` with `alignmentMode: "reuse-current"`, and reload after restart. Assert approval, WAV and raw timing are preserved, cached refresh calls neither recognition nor synthesis, and the original removal IDs/interval are available in proof while the caption starts at the next retained measured word.
- [ ] 2.2 Verify JSON/SRT/VTT and production timeline generation consume corrected source captions through the existing routes, preserve measured support and downstream freshness, and retain prior publication on a later unsupported conflict.
- [ ] 2.3 Run cached refresh on a disposable Book of Enoch copy. Verify the extra “As” conflict clears and, if publication stops, record the newly observed blocker and its location. Run the focused narration, caption publication and timeline suites, the build and strict OpenSpec validation.

[Integration closure ledger](integration-ledger.md)
