<!-- PHASE-PLAN sections=6 tasks=25 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Revised with user approval 2026-11-08: retain all eleven completed tasks; update remaining Sections 4–6 for automatic verification → eligible human listening review → unchanged-audio omitted-pause fallback. Add pending 4.0 (contract revision) and 4.5 (fallback), giving six sections / 25 tasks / three phases. See [approved recovery revision](recovery-policy-revision.md).

Phase 1 — Evaluate and define the evidence contract (Sections 1–2 · heavy · 6 tasks)
  · Section 1: Baseline and acoustic policy evaluation (3 tasks, heavy)
  · Section 2: Evidence and recovery contracts (3 tasks, medium)

Phase 2 — Automatic verification and review runtime (Sections 3–4 · heavy · 11 tasks)
  · Section 3: Automatic verification, source safety and feasibility checkpoint (5 tasks, heavy)
  · Section 4: Review, fallback and runtime reachability (6 tasks, heavy)

Phase 3 — Operator recovery and production proof (Sections 5–6 · heavy · 8 tasks)
  · Section 5: Narration review and diagnostic presentation (4 tasks, heavy)
  · Section 6: End-to-end verification and integration closure (4 tasks, heavy)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion; evaluated limits and versioned contracts are a durable handoff before implementing model acceptance and persistence.
- Phase 2 → Phase 3: Moderate cohesion; complete public runtime operations supply the stable boundary for mounted UI recovery, accessibility and actual production proof.

Why not an even split:
- Policy evaluation has fewer tasks but greater decision weight; the revised 6/11/8 allocation keeps the added feasibility decision ahead of review runtime investment.
<!-- END-PHASE-PLAN -->

Current baseline: shared caption/numeric contracts and bounded read-only readiness
are already implemented; branch UI/timing recovery fixes must be preserved.
Readiness is **60 seconds**, discovery at most **5 seconds**; these are not
acoustic-generation execution limits. See [current design baseline](design.md#current-implementation-baseline).

Integration obligations and audits: [integration ledger](integration-ledger.md) · [planning audit](planning-audit.md).

Progress: **25/25**, Phase 3 **8/8**. See the [passing Phase 2 gate](evidence/phase-2.md#phase-2-gate),
[handoff](handoff.md) and [Task 6.3 verification](evidence/phase-3.md#task-63).

## 1. Baseline and acoustic policy evaluation

- [x] 1.1 Inventory current shared acoustic encoding/frame-intersection code, completed caption/numeric work and the read-only inspection-worker/branch UI baseline and recover durable synthetic/disposable audio regressions for accented names, the 13 ms section-join overrun and low interior-character confidence, without depending on the operator's project or local cache.
- [x] 1.2 Compare this delta against the canonical requirements synced from `add-natural-scene-pauses`, archived at `openspec/changes/archive/2026-10-25-add-natural-scene-pauses/`; also reconcile completed numeric/reconciliation and current render-readiness source/deltas (including the user-approved 60-second inspection budget); explicitly preserve strict PCM/refinement/publication contracts and replace only the blanket interior-character rejection rule. Record canonical spec and archived evidence paths without rewriting its execution history.
- [x] 1.3 Evaluate labeled safe/unsafe audio and commit the concrete contextual acceptance table, numeric limits, reference policy/version and counterexamples before enabling any new automatic path; retain review-only handling for candidate families that fail the no-truncated-speech gate.

## 2. Evidence and recovery contracts

- [x] 2.1 Define versions relative to current acoustic schema 2/algorithm 3, pacing schema/algorithm 3 and reconciliation schema 3/algorithm 4 for strict/contextual/operator-reviewed evidence, diagnostic discriminants, per-side ownership, reference encoding, original/intersected frame support and legacy/read-only behavior; bind model/reference/policy/raw timing/reconciliation identities.
- [x] 2.2 Define readBoundaryReview/confirmBoundaryReview/revokeBoundaryReview service and typed command contracts, shared review/preview DTOs and GET/POST/DELETE review plus bounded-audio route/client contracts with expected binding/revision guards.
- [x] 2.3 Define candidate eligibility, server revalidation, review history/revocation/storage authority and pause-only versus source-change invalidation; test policy/schema round trips and stale/unsupported evidence rejection before runtime implementation.

## 3. Automatic verification and source safety

- [x] 3.1 Implement one shared versioned model-reference encoder for request/expected-reference/cache validation, preserving approved captions and measured identities; report unsupported tokens/segments without dropping or guessing lexical units. Include the user-approved current-reconciliation combining-mark token/index correction and matching scene consumer while preserving historical replay.
- [x] 3.2 Implement audited native-source intersection only within one 25 ms model window, preserving original/adjusted support and rejecting larger, empty or nonfinite ranges; keep raw recognition/audio immutable.
- [x] 3.3 Implement the evaluated bounded contextual path with existing strict PCM path, quiet/speech guards, crop agreement, endpoint movement/order limits and exact affected-side diagnostics; preserve blocked outcomes for genuinely unsafe/ambiguous evidence.
- [x] 3.4 Verify the pinned real worker plus model/runtime/FFmpeg identity checks, cache invalidation/reuse and legacy behavior across restart; no download, TTS or Whisper fallback inside timeline generation.
- [x] 3.5 Run the bounded exploratory feasibility investigation in `feasibility-plan.md` before Section 4: confirm availability and provenance of the original scene-1 → scene-2 “looks.” → “Schrödinger” audio/timing, reproduce its current rejection on disposable copies, and assess whether one safe difficult-case cut can satisfy the existing independent endpoint/anchor, crop, native PCM, ownership, displacement/order and exact sample-preservation requirements. Record actual measurements, listening/label provenance, controls, missing proof and a demonstrated/not-demonstrated/inconclusive result in `evidence/feasibility-report.md`. Stop for the user's proceed/revise/narrow decision; do not enable an automatic family, weaken safety, substitute an easier sample or begin 4.1 from task completion alone.

## 4. Review, fallback and runtime reachability

- [x] 4.0 Revise the staged evidence/review/pacing contracts, version-aware readers and policy identities under `recovery-policy-revision.md`: separate automatic/model proof from explicit operator judgment, add source-bound omitted-pause outcomes with no cut authority, distinguish recoverable pause failures from hard prerequisites, and update public contract/legacy tests before new writers. Preserve completed encoder/measurement/strict-path behavior and the historical v1 policy/evidence.
- [x] 4.1 Implement server-bound bounded original and proposed-pause PCM previews and eligible candidate reads across one/two-source joins. Permit model lexical uncertainty or absent qualified endpoint/anchor proof to reach listening review under the revised policy when native numeric/ownership/order guards pass; retain model uncertainty honestly, reject positive speech/crop/ambiguity/source failures, enforce containment/hash/range/resource limits and stale bindings without arbitrary file access.
- [x] 4.2 Implement explicit listening confirmation/revocation and versioned decision history with expected source/revision guards, exact original/proposed preview and candidate identity, actor/note, atomic writes and failure/concurrency/restart recovery. Operator judgment replaces only the declared missing model speech-edge proof; no fabricated confidence, arbitrary force-cut or bypass of native/source/ownership/coverage guards. Saving activates no successor.
- [x] 4.3 Wire service factory/default startup/public exports/typed commands/Fastify contracts/client plus worker-safe timeline/review readers for revised review operations/previews and per-boundary outcomes; verify real runtime boundaries with controlled media. Skip/decline requires no new cut-approval endpoint: generation without a current confirmation can use only the explicit omitted-pause policy.
- [x] 4.4 Consume current reviewed decisions in explicit generation and read-only readiness, including operation-local reuse, two fresh passes/final barriers, actual review-document reads and independent enqueue/launch validation. Preserve 60-second reads/five-second discovery, cleanup/admission and no inference/repair/writes in inspection. Reject stale/revoked reviewed plans pending explicit regeneration; preserve pause-only reuse, coordinated successors and immutable frozen packages; prepare the source-bound outcome contract for 4.5.

- [x] 4.5 Implement per-boundary automatic-first resolution followed by a current eligible reviewed decision, otherwise unchanged-audio pause omission for recoverable boundary uncertainty/no safe candidate/unconfirmed review. Add zero silence only at that boundary, preserve all original samples and existing gaps, derive ordered visual-only switches without a fictitious quiet insertion or silence lead-in, and record bound reason/target/actual outcome. Verify mixed outcomes, all-omitted and no-candidate cases through planner/materializer/current validation/readiness; invalid media, source authority, semantics/order/coverage, setup or storage must still block.

## 5. Narration review and diagnostic presentation

- [x] 5.1 Add mounted optional transition review with short original and proposed-pause playback, source time ruler/waveform, observed/effective words, server-eligible candidates, explicit listening confirmation of the marked insertion point and note, plus distinct draft/saved/revoked states. Explain that human judgment replaces missing model proof, not verified automatic certainty; offer continue without this added pause, with no mandatory review loop.
- [x] 5.2 Separate hard blockers, optional review opportunities, omitted-pause notices and nonblocking caption listening warnings; deduplicate only identical diagnostic identities. Show exact boundary/side, requested/default one-second total silence versus verified added/natural silence, and the omission reason; never label the diagnostic 489 ms quiet run a verified safe cut or an achieved one-second target. Retain historical export success separately.
- [x] 5.3 Acknowledge exact saved boundary/revision independently of readiness refresh; guard stale project/action/source/preview responses, unavailable refresh and confirmation revision races without duplicate inspections. Test keyboard/narrow layout, original/proposed playback, candidate controls, cancel/skip/decline/confirm/reload/revoke, setup failure, optional later improvement of an omitted pause and explicit regeneration; no stale approval or UI draft may authorize a cut.
- [x] 5.4 Preserve stale-script → audio, old numeric-bound timing → timing-generation recovery, optional versus required pronunciation labels and combined Render/Outputs single-inspection loading. Guide hard failures to their existing repair actions; offer optional review for eligible model uncertainty and finish generation with clearly reported omissions when review is absent/declined or no eligible point exists. Advance to package preparation only after a coherent current successor, including valid omitted-pause outcomes, is verified.

## 6. End-to-end verification and integration closure

- [x] 6.1 Document automatic-first recovery, explicit listening responsibility, skipped/declined/revoked review behavior, one-second total-silence target and unchanged-audio omission fallback. Document pinned model/Python/ONNX/FFmpeg setup and first-use diagnostics; verify fresh-cache/missing/invalid/offline and preview/review storage permissions. Missing runtime, invalid source/current timing or corrupt authority remains actionable hard failure, never silently converted into pause omission or implicit downloads.
- [x] 6.2 Prove corrected captions → source export → automatic, explicitly operator-reviewed or source-bound omitted-pause outcome → coherent audio/JSON/SRT/VTT/timeline → package readiness and actual render across restart. Include mixed outcomes in one video, legacy/current 3/4 reconciliation, direct/combined/narrow worker inspection, source/review-document invalidation and independent launch checks; revoked/stale approvals require explicit regeneration and may then omit the pause honestly. Preserve saved-action ownership and operator inputs.
- [x] 6.3 Run labeled actual-audio positive/negative acceptance including the original looks. → Schrödinger transition when its hash-bound inputs remain available; test eligible review without invented endpoint/anchor fields and explicit confirm versus skip/no-candidate omission, plus speech-interior/crop/ownership/hard-error negatives. Inspect/listen to original/proposed/produced audio with recorded provenance, prove exact sample retention and honest outcomes, render a disposable mixed-outcome video, run focused/full required tests/build/OpenSpec/browser checks and preserve limitations. Missing human listening blocks claims of reviewed listening acceptance, not the independently proven unchanged-audio fallback.
- [x] 6.4 Complete dependency/configuration/reachability/freshness audit and canonical delta-merge audit for automatic, operator-reviewed and omitted-pause outcomes. Verify all current package/render consumers accept valid outcomes, hard blockers remain blockers, omitted pauses never impersonate verified silence/approval, historical policy/evidence stays unchanged and no runtime path is falsely closed. Close change/project obligations only against concrete executed evidence.

## Follow-up fixes — 2026-11-25

### Save linked storyboard narration and script together

The Bible project exposed two issues in the editorial workflow. Narration preflight rejected “a thousand years” because the numeric parser treated “thousand” as a standalone expression. Changing it to “one thousand years” passed preflight, but saving either the script or the scene first made their narration disagree and failed bundle validation.

- Editing scene narration in Storyboard now opens a linked script preview. When the original narration appears exactly once in one linked section, the editor proposes the replacement there. Otherwise, the operator can edit the linked text in the preview. **Save narration and script** sends both changes in one request against the loaded bundle version and hash.
- The editorial service validates both edits together and publishes one successor version. It serializes the final version check and publication per project and accepts older bundles whose hash was calculated before the source collection binding was added. The save requires fresh Research Brief, Script, and Storyboard approvals under the shared bundle version.
- The inline edit route now maps the field and artifact kind to the service contract. The frontend refreshes after successful saves and displays structured errors on rejection. The follow-up fixed a refresh regression caught by the full test run. The build and the 94-test targeted rerun passed. [Linked save regression](../../../../tests/06_research-script-storyboard-artifacts/artifact-service-edit.test.ts) · [Frontend workflow regression](../../../../tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx)

### Correct one substitution in a two-word measurement

Subtitle timing reported `caption-correspondence-unresolved` when recognition bundled “Revelations says” into one measured interval at the start of a sentence. The approved wording was “Revelation says.” The original matcher stopped at the bundled match and could not use the following independently timed words as anchors.

- The matcher can now correct one substituted word inside a two-word measurement when the other word matches exactly and the existing anchor, uniqueness, sentence and timing checks pass. The correction uses the original start and end for both words as one caption span. Protected numeric and negation checks still apply, and scene cuts cannot split the span.
- New proofs record `bundledSubstitutionSupport: "whole-measured-word-v1"` when this rule is used. Proofs without the marker replay with their original policy. Existing audio and raw recognition remain the evidence for **Refresh captions from existing alignment**.
- Refreshing a disposable copy through the frontend's timing endpoint published 84 cues and corrected “Revelations says” at 3.22–3.62 seconds. The WAV and raw alignment bytes matched their originals. The build passed. The full run passed 3,739 tests and flagged one test that expected blanket rejection of bundled measurements. That test now checks rejection of a three-word bundle. Both reconciliation test files passed in the 23-test targeted rerun. [Bundled substitution regressions](../../../../tests/31_reconcile-anchored-caption-spans/bundled-substitution.test.ts) · [Existing reconciliation contract tests](../../../../tests/29_add-natural-scene-pauses/script-word-reconciliation.test.ts)
