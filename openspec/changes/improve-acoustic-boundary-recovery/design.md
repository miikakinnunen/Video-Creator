## Context

The existing pipeline already performs strict PCM checks and independent acoustic refinement using the pinned local English ONNX CTC model. The reported blocker passed through four layers: approved “Schrödinger” was unsupported by the ASCII model adapter; its optional model cache was absent; one 25 ms frame crossed a section join by about 13 ms; then whole-word character confidence rejected the scene transition. Corrected caption wording and safe audio cuts are separate contracts.

Historical October session work added `englishAcousticReference`, consistent expected-reference encoding, bounded frame/source intersection and tests. Those source changes subsequently entered the codebase; the current shared encoder/numeric implementation is the starting point, not an uncommitted patch to recreate. A model installed in one workstation cache still does not establish clean-environment setup or completion of this acoustic proposal. `add-natural-scene-pauses` was synced to canonical specs and archived on 2026-10-25 at `openspec/changes/archive/2026-10-25-add-natural-scene-pauses/`. Its canonical refined-boundary requirement in `openspec/specs/production-timeline/spec.md` is the baseline. Its blanket rejection of weak edge-word character evidence conflicts with the contextual policy proposed here; this delta explicitly modifies that canonical requirement while preserving PCM, ambiguity, freshness and coordinated activation guarantees.

Implemented patch details, reasons and exact verification limits: [2026-10-25 session supplement](../archive/2026-10-25-add-natural-scene-pauses/evidence/session-fixes-2026-10-25.md). This is baseline evidence, not acceptance of this proposal.

<a id="current-implementation-baseline"></a>
## Current implementation baseline — refreshed 2026-11-07

| Area | Current baseline to preserve |
|---|---|
| Source/caption authority | Narration schema 3 and audio-bound numeric speech plans; reconciliation schema 3 / algorithm 4, including original measured support and indivisible replacement groups. Older formats remain history/compatibility inputs. |
| Acoustic reference/evidence | Shared numeric/English reference resolution, actual original evidence and context hashes; current acoustic envelope schema 2 / algorithm 3, with legacy schema 1 / algorithm 2 readers. Numeric pronunciation does not authorize a cut. |
| Pacing | Pacing schema/algorithm 3. Current limits in `sceneAcousticLimits` include 500 ms maximum outgoing tail, 100 ms incoming distance, 40 ms crop spread/quiet minimum, 0.5 character and 0.85 mean-word probability. These are the starting limits, not newly calibrated contextual acceptance. |
| Readiness | `render-readiness-timeout` provides read-only inspection workers, operation-local reuse, two fresh validation passes and final authority barriers, independent enqueue/launch revalidation, cancellation and admission held through actual cleanup. Default renderer/worker/workflow budget is now 60,000 ms; discovery remains at most 5,000 ms and remaining budget. |
| Current shell | Render/Outputs use `production-workflow?includeRender=true` for one inspection; recommendation adoption avoids a duplicate load. Post-save package readiness remains a separate narrow read with immediate saved-action feedback and guarded dashboard reconciliation. |
| Narration recovery | Stale script binding recommends audio generation; old timing requiring current numeric authority reports `missing-timing` and recommends timing generation. Parsed/resolved pronunciation settings are optional unless current occurrence-specific issues or stale decisions require action. |

Authoritative source seams: `src/timeline/scene-acoustic-boundaries.ts`,
`scene-speech-edge-provider.ts`, `original-speech-evidence.ts`,
`timeline-acoustic-reference-groups.ts`, `scene-pacing-policy.ts`,
`src/narration/script-word-reconciliation-v4.ts`,
`production-speech-timing-service.ts`, `src/render/production-inspection-readers.ts`,
`production-inspection-worker.ts`, `src/diagnostics/read-inspection-operation.ts`,
and the current shell projection/client. Read the then-current constants before
apply rather than copying October versions or hardcoding a next version here.

Completed prerequisite changes include `improve-caption-boundary-reconciliation`,
`reconcile-anchored-caption-spans`, `resolve-numeric-acoustic-references`, and
`narration-timeline-fix-and-loading-performance`. `render-readiness-timeout` is
now archived at `openspec/changes/archive/2026-11-07-render-readiness-timeout/`;
its canonical specs, current source and `evidence/policy-60s.md` establish the
60-second policy. The earlier active-change description was stale at apply startup. No formal blocked-by link or new implementation dependency is
introduced. Branch-local UI/recovery changes are identified as such until committed.

The current project rejection remains a measurement input: the generic message
does not establish whether the incoming name, outgoing word, or crop spread failed.
Phase 1 still owns exact per-side measurements and labeled safe/unsafe calibration.
All 22 tasks remain unexecuted for this change.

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

### Task 3.1 approved lexical consistency correction — 2026-11-08

The user explicitly included the newly reproduced current-reconciliation
combining-mark defect in task 3.1. Model reference encoding must retain a marked
lexical unit until NFKD/mark removal; `q\u0301ara` must encode as `QARA`, not
`Q ARA`. Current reconciliation schema 3/algorithm 4 matching, original spelling,
group indices and its scene-boundary consumer must consistently use the existing
original-span tokenizer. Acoustic folding does not authorize additional semantic
word equivalents or change raw measurements/caption spelling.

Gate current lexical behavior on the existing explicit numeric policy/current
reconciliation identity. Omitted-policy historical reconciliation and scene
matching keep their frozen tokenization and output bytes. This repairs the
documented Unicode policy rather than introducing a new reconciliation schema,
model, encoder policy or cut-acceptance family. Full reference/group/context
hashes change when corrected output differs; persisted current reconciliation
and acoustic evidence must pass independent recomputation or request explicit
regeneration, never be rewritten or silently upgraded on read. Historical invalid
original ranges remain invalid; the correction does not repair historical artifacts.
Executed proof and scope history: [task 3.1](evidence/phase-2.md#task-31-completion).

### 3. Typed review operations with explicit authority

Extend the existing timeline service and scriptable boundary with `readBoundaryReview`, `confirmBoundaryReview` and `revokeBoundaryReview`. Expose GET/POST/DELETE `/api/projects/:projectId/narration/boundaries/:boundaryId/review` and a bounded GET `/api/projects/:projectId/narration/boundaries/:boundaryId/audio` preview. Define additive shared DTOs, exports, startup DI and client methods; do not leave a UI-only or test-only service.

Read returns the exact outgoing/incoming scene, section, segment and word identities, observed/effective wording, measured candidate ranges, diagnostics, source binding and an opaque preview identity. Preview resolves only the bound verified audio ranges on the server, supports the bounded two-source join, rejects arbitrary paths/ranges and streams an inspectable WAV excerpt. The UI shows a source-clock clip/waveform or time ruler and eligible quiet intervals; candidate choices remain in native source-frame coordinates.

Confirm requires an explicit operator listening/review action, note, current expected binding and selected eligible candidate. Re-read approved editorial/audio/alignment and verify containment, quiet/speech guards, order, source ownership, endpoint displacement and coverage before persisting a decision. Operator review can resolve model lexical uncertainty, not tool absence, unsupported references, ambiguous ownership, continuous speech or tampered media. Arbitrary timestamps and unchecked “force” flags are rejected. Revocation invalidates dependent readiness but preserves history. Submission alone does not activate a timeline; normal generation publishes the validated successor.

### 4. Versioned automatic and reviewed evidence

Use a tagged decision union for strict/automatic-context/operator-reviewed outcomes. Advance evidence and pacing algorithm versions wherever semantics change; do not reuse current algorithm-3 or legacy algorithm-2 evidence as if it satisfied changed contextual/review semantics. Persist reviewer decisions separately at `artifacts/production-timeline/boundary-reviews.json`, with immutable decision history, revision, binding, candidate, note, timestamp and explicit operator provenance. Review bindings include approved script/storyboard identities, audio hashes/native format, raw alignment/reconciliation identities, boundary word ownership and acoustic policy/model/reference versions. Pause/visual-lead-in changes alone can reuse current cut evidence; relevant source changes invalidate it.

Use existing project containment, atomic replacement and concurrency conventions. Reject late/conflicting confirmations and interrupted writes without changing active decisions. Current schema-3 pacing and schema-2 acoustic evidence, plus legacy version-1/2 history, remain inspectable under their actual contracts; old consumers receive explicit regeneration guidance for unsupported new variants. Renderer/package consumers must accept only validated canonical successors; no manual decision travels as a fake high-confidence automatic result. No frozen package mutation is authorized.

### 5. One actionable Narration presentation

Persist discriminated blockers for runtime/model setup, unsupported reference, invalid measurements, weak endpoint support, crop disagreement, ambiguous quiet intervals and stale review. Include the actual affected side/word; do not attach every provider error to the first scene by default. Display primary blocking recovery separately from caption-correction listening warnings, deduplicating identical diagnostic identities without merging distinct words/times. Preview/review/save/revoke is reachable from the existing Narration tab, works with keyboard and narrow layouts, and guards obsolete project/action responses. Keep earlier successful exports labeled as historical successes rather than proof that pacing is ready.

### 6. Consume current bounded readiness and recovery contracts

Review confirmation/revocation is an explicit mutation. Readiness only reads and
validates saved decisions and their actual current source/document bindings; it
must not run acoustic inference, TTS, alignment, initialization, journal repair or
review writes. Candidate/evidence production remains with explicit timeline/review
operations. Extend `createProductionInspectionReaders` and its worker-safe timeline
reader when introducing review state, rather than importing backend startup or
provider executors into the inspection worker.

Bind review state into current timeline freshness so direct preflight, combined
Render/Outputs, narrow package refresh, approval/package consumers and independent
enqueue/pre-command checks see confirmation, revocation and actual document-byte
changes. Reuse equivalent pure/read preparation only inside the existing pass;
fresh passes and launch boundaries must re-read authority. No completed readiness
cache, cross-request authority, implicit approval or extra UI inspection fan-out.

Retain the user-approved **60,000 ms** read-inspection budget, five-second bounded
discovery, named timeout/busy/cancelled failures and admission through actual
worker/read/process cleanup. These are inspection limits, not acoustic inference
or preview/render execution limits. New explicit operations own bounded preview,
cancellation and subprocess cleanup under their separately documented policies.

A successful boundary save should be acknowledged for its exact project/boundary,
source binding and revision before readiness refresh completes. A failed or
superseded refresh preserves that acknowledgment and inspectable evidence but
cannot authorize rendering. Guard late preview/save/revoke/read/dashboard results
against navigation and source changes. Preserve current stale-script and timing
recovery, optional pronunciation labels, occurrence-specific numeric blockers and
single-inspection Render/Outputs loading. Boundary review is additional recovery,
not a replacement pronunciation workflow or a reason to reconfirm resolved words.

## Risks / Trade-offs

- [Contextual verification might accept truncated speech] → Labeled audio evaluation is a prerequisite to enabling each acceptance family; keep the strict path and safety limits, inspect actual boundary previews and retain negative near-phoneme fixtures.
- [Manual confirmation becomes an unsafe bypass] → Only source-bound eligible native quiet candidates can be confirmed, with server revalidation and immutable operator provenance; no unrestricted cut editor.
- [Cache/legacy drift authorizes an old decision] → Explicit algorithm/reference/decision versions, hash-bound reads and adversarial stale/restart tests.
- [Missing cache is mistaken for bad content] → Typed capability checks plus clean-machine setup documentation; no automatic downloads.
- [Preview leaks filesystem content or races audio replacement] → Server-owned references, bounded PCM ranges, path containment and binding checks before streaming/confirmation.

## Migration Plan

Phase 1 inventories session patches and the synced canonical pacing specs, establishes the contextual safety policy and new contracts. Phase 2 implements versioned automatic/provider/review persistence and public runtime operations. Phase 3 exposes mounted UI recovery, deduplicated diagnostics, setup guidance and real-audio end-to-end acceptance. Deploy version-aware readers before writing new evidence. Regenerate explicitly from unchanged source WAVs where possible; preserve all previous successful history. Rollback leaves new reviewed decisions unsupported/stale on old readers and never silently falls back to old authorization.

## Open Questions

The contextual acoustic-boundary acceptance policy is deliberately an empirical Phase 1 deliverable: its reviewed table, algorithm version and negative cases must be committed before implementation enables it. This is not permission to invent thresholds during a later integration fix. No new provider, model, credential or port is planned. Comparison of this delta against the synced canonical pacing baseline is owned by Phase 1, without altering the archived change’s execution history.

## Phase 1 evaluation decision — 2026-11-08

Task 1.3 records [contextual-boundary-v1](evidence/contextual-policy.md) and its
[machine-readable policy](evidence/contextual-policy.json). Eight actual-audio
cases / sixteen pinned-worker crop measurements establish positive sample
retention and adversarial quiet/semantic negatives, but do not qualify any new
automatic contextual family. Existing strict paths and numeric limits remain
unchanged. The new contextual path must preserve typed unresolved/review-only
handling unless a later versioned, independently labeled policy qualifies a
family. Endpoint/anchor/original-support contracts and eligible operator review
remain in scope; this outcome does not authorize automatic acceptance from a
first/last character score or quiet duration alone. See the evaluation's explicit
corpus/listening limitations rather than treating this as broad safety proof.

## Phase 1 recovery contracts — 2026-11-08

Tasks 2.1–2.3 select staged acoustic evidence schema 3 / algorithm 4, pacing
schema 4 / algorithm 4 and review document schema 1. Existing active writers
remain acoustic 2/3 and pacing 3/3 until Phase 2 supplies version-aware readers,
provider output and coordinated successors. Reconciliation stays at its actual
supported version (current 3/4); the model, encoder and ten detector limits are
unchanged and explicitly bound. No contextual automatic family is enabled.

[Recovery contracts](evidence/recovery-contracts.md) define exact fields,
compatibility, read/confirm/revoke/audio DTOs, command/HTTP/client and injectable
service/storage seams, server eligibility/revalidation, immutable history and
actual-byte freshness. [Public contract audit](evidence/phase-1-public-contract-audit.md)
records complete discriminants and future wiring owners. Portable public
validators check compatibility/history only; Section 4 must independently prove
current source bytes, native PCM and eligible cut safety before consuming review.
This uses the approved Phase 1 approach and preserves the evaluated fallback.
