<!-- PHASE-PLAN sections=6 tasks=22 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Evaluate and define the evidence contract (Sections 1–2 · heavy · 6 tasks)
  · Section 1: Baseline and acoustic policy evaluation (3 tasks, heavy)
  · Section 2: Evidence and recovery contracts (3 tasks, medium)

Phase 2 — Automatic verification and review runtime (Sections 3–4 · heavy · 8 tasks)
  · Section 3: Automatic verification and source safety (4 tasks, heavy)
  · Section 4: Review persistence and runtime reachability (4 tasks, heavy)

Phase 3 — Operator recovery and production proof (Sections 5–6 · heavy · 8 tasks)
  · Section 5: Narration review and diagnostic presentation (4 tasks, heavy)
  · Section 6: End-to-end verification and integration closure (4 tasks, heavy)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion; evaluated limits and versioned contracts are a durable handoff before implementing model acceptance and persistence.
- Phase 2 → Phase 3: Moderate cohesion; complete public runtime operations supply the stable boundary for mounted UI recovery, accessibility and actual production proof.

Why not an even split:
- Policy evaluation has fewer tasks but greater decision weight; 6/8/8 keeps each distinct evidence, runtime and operator-validation family together.
<!-- END-PHASE-PLAN -->

Integration obligations and audits: [integration ledger](integration-ledger.md) · [planning audit](planning-audit.md).

## 1. Baseline and acoustic policy evaluation

- [ ] 1.1 Inventory the session's acoustic encoder/frame-intersection patches and recover durable synthetic/disposable audio regressions for accented names, the 13 ms section-join overrun and low interior-character confidence, without depending on the operator's project or local cache.
- [ ] 1.2 Compare this delta against the canonical requirements synced from `add-natural-scene-pauses`, archived at `openspec/changes/archive/2026-10-25-add-natural-scene-pauses/`; explicitly preserve strict PCM/refinement/publication contracts and replace only the blanket interior-character rejection rule. Record canonical spec and archived evidence paths without rewriting its execution history.
- [ ] 1.3 Evaluate labeled safe/unsafe audio and commit the concrete contextual acceptance table, numeric limits, reference policy/version and counterexamples before enabling any new automatic path; retain review-only handling for candidate families that fail the no-truncated-speech gate.

## 2. Evidence and recovery contracts

- [ ] 2.1 Define versioned strict/contextual/operator-reviewed evidence, diagnostic discriminants, per-side ownership, reference encoding, original/intersected frame support and legacy/read-only behavior; bind model/reference/policy/raw timing/reconciliation identities.
- [ ] 2.2 Define readBoundaryReview/confirmBoundaryReview/revokeBoundaryReview service and typed command contracts, shared review/preview DTOs and GET/POST/DELETE review plus bounded-audio route/client contracts with expected binding/revision guards.
- [ ] 2.3 Define candidate eligibility, server revalidation, review history/revocation/storage authority and pause-only versus source-change invalidation; test policy/schema round trips and stale/unsupported evidence rejection before runtime implementation.

## 3. Automatic verification and source safety

- [ ] 3.1 Implement one shared versioned model-reference encoder for request/expected-reference/cache validation, preserving approved captions and measured identities; report unsupported tokens/segments without dropping or guessing lexical units.
- [ ] 3.2 Implement audited native-source intersection only within one 25 ms model window, preserving original/adjusted support and rejecting larger, empty or nonfinite ranges; keep raw recognition/audio immutable.
- [ ] 3.3 Implement the evaluated bounded contextual path with existing strict PCM path, quiet/speech guards, crop agreement, endpoint movement/order limits and exact affected-side diagnostics; preserve blocked outcomes for genuinely unsafe/ambiguous evidence.
- [ ] 3.4 Verify the pinned real worker plus model/runtime/FFmpeg identity checks, cache invalidation/reuse and legacy behavior across restart; no download, TTS or Whisper fallback inside timeline generation.

## 4. Review persistence and runtime reachability

- [ ] 4.1 Implement server-bound bounded PCM preview and eligible candidate reads across one/two-source joins, containment/hash/range limits and stale-binding rejection without arbitrary file access.
- [ ] 4.2 Implement explicit confirmation/revocation and versioned decision history with expected source/revision guards, atomic writes, failure/concurrency/restart recovery and no unchecked force-cut path.
- [ ] 4.3 Wire service factory/default startup/public exports/typed commands/Fastify contracts/client for review operations and preview; verify all through real runtime boundaries with controlled media.
- [ ] 4.4 Consume current reviewed decisions in generation/readiness, invalidate on relevant source/policy changes, preserve pause-only evidence reuse and coordinated audio/caption/timeline activation plus immutable frozen packages.

## 5. Narration review and diagnostic presentation

- [ ] 5.1 Add mounted transition review with short audio preview, source time ruler/waveform, observed/effective words, eligible candidates, explicit listening confirmation/note and distinct draft/saved/revoked states.
- [ ] 5.2 Separate blocking recovery from caption listening warnings and deduplicate identical diagnostics without hiding distinct word/time entries; keep earlier export success distinct from current blocked pacing and show exact affected boundary/side.
- [ ] 5.3 Guard stale project/action responses and confirmation revision races; verify keyboard/narrow layout, playback/candidate controls, cancellation, setup failure and reload/revoke behavior through frontend/browser tests.
- [ ] 5.4 Update normal workflow guidance so reviewable failures reach the review controls, unsupported references reach content guidance, setup failures reach reproducible setup and only current generation success advances to package preparation.

## 6. End-to-end verification and integration closure

- [ ] 6.1 Document explicit pinned model/Python/ONNX/FFmpeg setup and first-use diagnostics in README/narration-runtime docs; verify fresh-cache/missing/invalid/offline cases and preview/review storage permissions without implicit downloads.
- [ ] 6.2 Prove caption correction → source export → automatic or operator-reviewed boundary → paced media/JSON/SRT/VTT/timeline → package readiness across restart, including legacy/version-2 reconciliation fixtures and changed-source invalidation; no operator project edits required.
- [ ] 6.3 Run labeled actual-audio positive/negative acceptance, inspect/listen to generated cuts, verify no lost/reordered source samples or false automatic success, run focused/full required tests/build/OpenSpec/browser checks and preserve durable evidence and limitations.
- [ ] 6.4 Complete dependency/configuration/reachability/freshness audit, verify the delta merge preserves the synced canonical baseline, and close change/project obligations only against concrete executed evidence for every affected runtime/public surface.
