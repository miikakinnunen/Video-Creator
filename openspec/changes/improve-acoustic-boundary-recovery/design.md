## Context

The existing pipeline already performs strict PCM checks and independent acoustic refinement using the pinned local English ONNX CTC model. The reported blocker passed through four layers: approved “Schrödinger” was unsupported by the ASCII model adapter; its optional model cache was absent; one 25 ms frame crossed a section join by about 13 ms; then whole-word character confidence rejected the scene transition. Corrected caption wording and safe audio cuts are separate contracts.

Session work added `englishAcousticReference`, consistent expected-reference encoding, bounded frame/source intersection and tests, and installed a model in one local cache. These are partial implementation to review, not evidence that this proposal is complete. `add-natural-scene-pauses` was synced to canonical specs and archived on 2026-10-25 at `openspec/changes/archive/2026-10-25-add-natural-scene-pauses/`. Its canonical refined-boundary requirement in `openspec/specs/production-timeline/spec.md` is the baseline. Its blanket rejection of weak edge-word character evidence conflicts with the contextual policy proposed here; this delta explicitly modifies that canonical requirement while preserving PCM, ambiguity, freshness and coordinated activation guarantees.

Implemented patch details, reasons and exact verification limits: [2026-10-25 session supplement](../archive/2026-10-25-add-natural-scene-pauses/evidence/session-fixes-2026-10-25.md). This is baseline evidence, not acceptance of this proposal.

## Goals / Non-Goals

**Goals:** automatically handle supported difficult names when cut evidence is sufficient, preserve script/caption spelling, distinguish failure causes, and provide explicit source-bound review when automation cannot establish a safe cut.

**Non-Goals:** replacing the speech engines, weakening every confidence threshold, assuming silence always means a safe cut, forced changes to operator projects, regenerating TTS implicitly, adding a new paid provider, or allowing manual approval of malformed/stale media or cuts through detected speech.

## Decisions

### 1. An acoustic adapter owns model encoding

Keep approved words, effective caption words, raw recognition and acoustic reference separate. Share one versioned encoder between request construction, expected-reference validation and cache bindings. Review the current Latin diacritic decomposition against the pinned vocabulary; retain word IDs and fail with the exact segment/token and setup/recovery category for unsupported scripts, numbers or empty output. Normalization must never erase a lexical unit or change captions. Pronunciation substitutions or alternate reference candidates are allowed only as versioned, bounded encoder policy validated against actual audio, never arbitrary phonetic guesses per project.

Clip inferred frame support to its owning native source only for the known 25 ms model window overlap; reject larger overruns, nonfinite or empty intervals. Retain original inferred support and the intersection in evidence so the adjustment is auditable. Do not clamp raw Whisper timing. Existing model/runtime hashes and first-use checks remain mandatory; setup stays explicit and offline reads cannot download models.

### 2. Separate lexical uncertainty from boundary support

Retain the strict aligned-gap path unchanged. Where refinement is needed, return per-side word/character support, crop agreement and candidate quiet intervals with native-frame ownership. Add a bounded contextual path using reliable flanking anchors, independent crop agreement, guarded PCM silence, unique word order and existing maximum endpoint displacement. A low character score away from the proposed edge is a lexical diagnostic; it cannot alone reject a cut once the documented contextual boundary criteria are satisfied. Weak onset/tail support, disagreement, ambiguous candidates and quiet phonemes remain blockers.

Phase 1 must calibrate and document a concrete deterministic acceptance policy using labeled positive and negative audio: names, low-energy consonants, cross-section joins, continuous speech, noise and near-threshold cuts. Preserve or strengthen existing crop/displacement/quiet limits unless separate evidence justifies a versioned change. Do not implement “ignore low scores” or allow averaged high interior scores to conceal weak endpoint evidence. If a candidate family cannot meet the no-truncated-speech gate, leave that family blocked for review; the review flow still supplies complete recovery.

Alternatives: lower the current .5 per-character/.85 word-mean thresholds globally, move project scenes around names, or treat caption correction as acoustic evidence. Rejected because none establishes a safe endpoint generally.

### 3. Typed review operations with explicit authority

Extend the existing timeline service and scriptable boundary with `readBoundaryReview`, `confirmBoundaryReview` and `revokeBoundaryReview`. Expose GET/POST/DELETE `/api/projects/:projectId/narration/boundaries/:boundaryId/review` and a bounded GET `/api/projects/:projectId/narration/boundaries/:boundaryId/audio` preview. Define additive shared DTOs, exports, startup DI and client methods; do not leave a UI-only or test-only service.

Read returns the exact outgoing/incoming scene, section, segment and word identities, observed/effective wording, measured candidate ranges, diagnostics, source binding and an opaque preview identity. Preview resolves only the bound verified audio ranges on the server, supports the bounded two-source join, rejects arbitrary paths/ranges and streams an inspectable WAV excerpt. The UI shows a source-clock clip/waveform or time ruler and eligible quiet intervals; candidate choices remain in native source-frame coordinates.

Confirm requires an explicit operator listening/review action, note, current expected binding and selected eligible candidate. Re-read approved editorial/audio/alignment and verify containment, quiet/speech guards, order, source ownership, endpoint displacement and coverage before persisting a decision. Operator review can resolve model lexical uncertainty, not tool absence, unsupported references, ambiguous ownership, continuous speech or tampered media. Arbitrary timestamps and unchecked “force” flags are rejected. Revocation invalidates dependent readiness but preserves history. Submission alone does not activate a timeline; normal generation publishes the validated successor.

### 4. Versioned automatic and reviewed evidence

Use a tagged decision union for strict/automatic-context/operator-reviewed outcomes. Advance evidence and pacing algorithm versions wherever semantics change; do not reuse algorithm-2 evidence under new policy. Persist reviewer decisions separately at `artifacts/production-timeline/boundary-reviews.json`, with immutable decision history, revision, binding, candidate, note, timestamp and explicit operator provenance. Review bindings include approved script/storyboard identities, audio hashes/native format, raw alignment/reconciliation identities, boundary word ownership and acoustic policy/model/reference versions. Pause/visual-lead-in changes alone can reuse current cut evidence; relevant source changes invalidate it.

Use existing project containment, atomic replacement and concurrency conventions. Reject late/conflicting confirmations and interrupted writes without changing active decisions. Version-1/2 history remains readable; old consumers receive explicit regeneration guidance for unsupported new variants. Renderer/package consumers must accept only validated canonical successors; no manual decision travels as a fake high-confidence automatic result. No frozen package mutation is authorized.

### 5. One actionable Narration presentation

Persist discriminated blockers for runtime/model setup, unsupported reference, invalid measurements, weak endpoint support, crop disagreement, ambiguous quiet intervals and stale review. Include the actual affected side/word; do not attach every provider error to the first scene by default. Display primary blocking recovery separately from caption-correction listening warnings, deduplicating identical diagnostic identities without merging distinct words/times. Preview/review/save/revoke is reachable from the existing Narration tab, works with keyboard and narrow layouts, and guards obsolete project/action responses. Keep earlier successful exports labeled as historical successes rather than proof that pacing is ready.

## Risks / Trade-offs

- [Contextual verification might accept truncated speech] → Labeled audio evaluation is a prerequisite to enabling each acceptance family; keep the strict path and safety limits, inspect actual boundary previews and retain negative near-phoneme fixtures.
- [Manual confirmation becomes an unsafe bypass] → Only source-bound eligible native quiet candidates can be confirmed, with server revalidation and immutable operator provenance; no unrestricted cut editor.
- [Cache/legacy drift authorizes an old decision] → Explicit algorithm/reference/decision versions, hash-bound reads and adversarial stale/restart tests.
- [Missing cache is mistaken for bad content] → Typed capability checks plus clean-machine setup documentation; no automatic downloads.
- [Preview leaks filesystem content or races audio replacement] → Server-owned references, bounded PCM ranges, path containment and binding checks before streaming/confirmation.

## Migration Plan

Phase 1 inventories session patches and the synced canonical pacing specs, establishes the contextual safety policy and new contracts. Phase 2 implements versioned automatic/provider/review persistence and public runtime operations. Phase 3 exposes mounted UI recovery, deduplicated diagnostics, setup guidance and real-audio end-to-end acceptance. Deploy version-aware readers before writing new evidence. Regenerate explicitly from unchanged source WAVs where possible; preserve all previous successful history. Rollback leaves new reviewed decisions unsupported/stale on old readers and never silently falls back to old authorization.

## Open Questions

The numeric contextual acceptance policy is deliberately an empirical Phase 1 deliverable: its reviewed table, algorithm version and negative cases must be committed before implementation enables it. This is not permission to invent thresholds during a later integration fix. No new provider, model, credential or port is planned. Comparison of this delta against the synced canonical pacing baseline is owned by Phase 1, without altering the archived change’s execution history.
