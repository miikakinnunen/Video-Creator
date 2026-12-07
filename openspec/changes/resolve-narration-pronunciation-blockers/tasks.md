<!-- PHASE-PLAN sections=4 tasks=11 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Pronunciation decisions and Narration (Sections 1–2 · heavy · 6 tasks)
  · Section 1: Pronunciation decisions and synthesis (3 tasks, heavy)
  · Section 2: Narration workflow and operator controls (3 tasks, medium)

Phase 2 — Caption and production integration (Sections 3–4 · heavy · 5 tasks)
  · Section 3: Timing, captions, and production reference validation (3 tasks, heavy)
  · Section 4: End-to-end verification and instructions (2 tasks, medium)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion. The second phase consumes the approved-span mapping and verified audio plan exercised through Narration in the first phase.

Why not an even split:
- Keep decision storage, exact provider requests and normal operator reachability together. Complete measured correspondence and the full export check together in the second phase.
<!-- END-PHASE-PLAN -->

[Integration closure ledger](integration-ledger.md)

## 1. Pronunciation decisions and synthesis

- [x] 1.1 Add focused failing fixtures for the `point`, `July twenty fourth`, and `sixteen and seventeen` blockers, a repeated occurrence, and protected-meaning changes. Capture both spoken-word and digit recognition for the two-number fixture for downstream tests.
- [x] 1.2 Extend the existing source-bound decision schema and set/read/revoke validation with both new-synthesis variants. Test equivalence, range eligibility, protected meaning, stale revisions, source changes, restart, and existing choice compatibility.
- [x] 1.3 Compose the exact provider request and approved-to-spoken mapping using the saved decision. Validate and atomically activate the audio-bound plan across full and segment generation. Test blocked batches, invalidation of the affected segment, and progress on unaffected segments.

## 2. Narration workflow and operator controls

- [x] 2.1 Deliver the variants through default runtime injection, public commands, and typed HTTP and frontend contracts. Verify save/revoke and current preflight-derived readiness even before audio exists, and verify that changing a choice never invokes a provider as a side effect.
- [x] 2.2 Show both actions on eligible rejected phrases with no interpretation options, source context, exact spoken preview, save/revoke and actionable stale-state recovery. Retain the current interpretation, existing-audio and edit/regenerate routes. Verify keyboard interaction, narrow layouts and stale-response guards on the mounted panel.
- [x] 2.3 Verify the normal Narration tab progression from blocker to explicit full or affected-segment generation, including reload and other blockers left unresolved. Show expected and observed text and eligible existing audio preview when the downstream diagnostics support them.

## 3. Timing, captions, and production reference validation

- [ ] 3.1 Consume the verified audio-bound decision in raw timing validation, lexical correspondence, persisted reconciliation replay and cached refresh. Preserve fully supported measured groups, reject conflicting/ambiguous recognition, and carry the approved display span into rich JSON, SRT and VTT.
- [ ] 3.2 Use the same current reference and measured groups in production timeline construction and evidence validation. Verify stale readiness after a decision change, independent acoustic cut rejection, and continued package freshness enforcement through the existing pipeline.
- [ ] 3.3 Test restart, unchanged cached caption refresh, changed or revoked intent, new-plan activation failure and historical read compatibility. Verify raw audio, recognition, approvals and historical artifacts are preserved and that stale outputs cannot be exported or used as current.

## 4. End-to-end verification and instructions

- [ ] 4.1 Exercise the default browser/API workflow on an isolated project from initial blocker, through both saved actions, Generate narration, Generate subtitle timing, and Export subtitles. Check actual provider requests, verified captions, and targeted negative results using the existing local TTS and alignment runtime. Use controlled measured fixtures for reproducible downstream mismatch and timing failures. Record any environment blocker and exact unverified coverage.
- [ ] 4.2 Update the Narration workflow guidance in `docs/narration-runtime.md` for eligible recovery, unchanged script/captions, explicit generation and remaining mismatch recovery using existing setup instructions. Run focused regression suites and the build, verify the integration ledger closure, and validate the OpenSpec change.
