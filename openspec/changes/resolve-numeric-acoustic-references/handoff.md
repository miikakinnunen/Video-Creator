<!-- MID-PHASE-HANDOFF:3 -->
# Phase 3 Task Handoff — INCOMPLETE

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User reported **391K context used**, accepted the recommendation
to hand off at a verified task boundary and instructed **“do the handoffs”**.
This is within Section 5; Section 5, Phase 3 and the whole change remain incomplete.
**Progress:** **30/31 overall; Phase 3 6/7**. Complete: 5.1–5.5 and corrective 5.7.
**Last completed task:** **5.5 — real synthesis request/plan/audio/caption proof,
approved measured-piece fix and explicit regeneration acceptance**.
**Next task:** **5.6 — actual legacy digit-only 1989/12 listening/choice recovery,
save/reload/revoke, semantic/source races and independent cut/package readiness**.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` (`tsc --noEmit`), unchanged and PASS after all
final task 5.5 source/test changes. [Current gate proof](evidence/phase-3.md#task-55-full-regression-and-scoped-closure).
**Workspace:** task 5.4/5.5 changes, captured fixtures/reports/audio, source,
tests and this handoff are **uncommitted**. Preserve tracked and untracked files.
No pending RED, partial task 5.6 or owned running server/worker remains.

## Resume procedure and approvals

1. Resume **incomplete Phase 3 / Section 5 / task 5.6**. Cross-check task boxes,
   current source, evidence, links and ledgers before edits. Read Required context
   and the supporting claims below; historical handoffs never select the task.
2. Reuse Phase 3 approval **“it does”**, transport correction **“sure”**, and
   measured-piece approach approval **“ok do that”**. Exact new derived input/hash
   decisions are in the contract inventory. No further interface approval is
   needed for unchanged contracts; newly discovered material seams require one.
3. **One task at a time; ask and wait between tasks.** Do not replace handoffs
   unless explicitly asked. A fresh apply invocation authorizes resuming 5.6
   after the normal cross-checks; this handoff-writing turn starts no 5.6 work.
4. Rerun the focused selection below before edits. Behavior defects need public
   RED; existing verification tasks use actual runtime proof without synthetic
   success claims. Legacy listening acceptance must be established, not inferred
   from scripted clicks or the earlier unrelated cut-listening review.
5. After 5.6, execute the skill's **whole-change final gate**: full suite/build,
   public-surface sweep, configuration/dependency/ownership and ledger closure.
   A checked 5.4 does not waive this later gate. No verify/archive recommendation
   until every applicable remaining obligation is closed or validly Deferred.

Boundary assessment: task 5.5 is fully verified and all decisions/proof are
durable. The next task spans real legacy audio, browser/listening, races and
package/readiness; the final gate spans the whole change. The user's reported
context load makes a fresh session appropriate. [Request/history](evidence/phase-3.md#handoff-after-task-55).

## Current implementation and proof

- **5.4:** full suite/build, real desktop/narrow browser save/revoke/PCM playback,
  nine offline first-use failures, usable runtime and complete dependency/link/
  ownership audit passed. Restored two canonical caption scenarios verbatim and
  rebased only the sibling's overlapping timeline/shell requirement blocks.
  Sibling task state/implementation claims and archived caption history stayed
  unchanged. [Audit](task-54-public-contract-audit.md), [proof](evidence/phase-3.md#task-54).
- **5.5:** actual normal application → official real Kokoro/verifier/Whisper/
  FFprobe adapters; observation only wraps the real process executor. Six initial
  TTS calls use exact saved speech plans, retain digit display and bind verified
  audio/provider/script/request identities. Ambiguous currency/date batches
  return typed HTTP 409 before any provider/verifier call.
- The real raw phrase contains `12.5%`, but measured pieces are `12`, `.5`, `%`.
  The approved fix derives **numeric-only** joins from exact original phrase/
  piece coverage. Caption and acoustic references retain all three original IDs
  and full **2.10–3.58 s** support. Grammar is unchanged; missing/conflicting
  source proof or symbols still block. Legacy replay remains frozen.
- `src/shared/measured-numeric-text.ts` owns projection and original lexical-
  piece token ranges. `anchored-caption-correspondence.ts` and the current
  support engine in `script-word-reconciliation-v3.ts` consume it. The acoustic
  adapter supplies optional **`AcousticReferenceInput.measuredPhrases`** original
  phraseId/text/ordered sourceWordIds, only for joined phrases. The resolver
  validates/recomputes it and binds proof into group/source hashes.
- Existing nonsplit bindings and all persisted versions stay unchanged. These
  split inputs previously had no valid successful authority to reuse. No worker
  payload, provider, model, numeric grammar or cut/PCM limit changed. Read the
  [exact approved contract](contract-inventory.md#approved-measured-piece-contract--task-55).
- Public captured RED expanded to seven failing positives/authority cases and
  five passing negatives; all **12 now pass**, including signs/currency/date/
  ordinal/repeated values and tampered/missing phrase proof. Portable capture is
  `tests/32_resolve-numeric-acoustic-references/fixtures/split-percent-capture.json`.
- The retained real six-WAV/raw copy refreshed captions and exports with **zero
  additional TTS/ASR**. Caption display is exactly `In 1989, the rate was 12.5%
  for 12 people.` Current narration has **warning, zero blocking issues** for a
  separate case-only `the` → `The` correction; no human listening is fabricated.
- Saving a different year reading leaves state/WAV/raw bytes unchanged, returns
  **regenerate-audio**, and produces numeric-choice-stale across restart. Only
  explicit hook regeneration invokes Kokoro once, preserving old audio/plan
  history and all five unaffected segments. Total investigation: **TTS 7 / ASR 6**;
  approved follow-up adds **TTS 1 / ASR 0**. No implicit download.
- Task 5.5 real project `/tmp/numeric-55-project-SSwmc0` was **cleaned on success**.
  Do not run its resume probe expecting that root to exist. Durable initial/
  regenerated hook WAVs, raw/state/report and test capture remain available.
  These WAVs are controlled new-synthesis evidence, not historical legacy TTS
  provenance. Any 5.6 legacy fixture must be explicitly identified and frozen
  before recovery; never invent a historical speech plan or rewrite operator data.

## Still-binding safety and lifecycle contracts

- Policy `english-numeric-speech-v1`; occurrence IDs
  `numeric-expression-v1:<64 lowercase SHA-256 hex>`; plan/choice schema 1;
  narration schema 3; reconciliation schema 3/algorithm 4; acoustic schema 2/
  algorithm 3; pacing schema/algorithm 3. Legacy readers/history stay intact.
- **Historical automatic eligibility is empty.** Defaults/high CTC scores and
  saved pronunciation establish neither historical wording nor safe cuts.
  Use real existing-audio preview/listening/choice recovery where unresolved.
- Save/revoke/preview/read use exact occurrence/source/revision guards. Existing-
  audio confirmation needs current playable preview and actual listening.
  Revoke uses fresh decision-specific **revokeBinding**, not set/preview binding.
  Save/revoke never invokes TTS/recognition or grants cut authority.
- New synthesis intent requires explicit audio generation; retrospective choice
  preserves WAV/raw/script and allows explicit cache refresh when current.
  Source readers use original committed approval/registration/WAV/raw support,
  without recursive choice-dependent readiness. Registration hashes decoded
  UTF-8; original WAV identity hashes bytes.
- Keep full numeric authority in local contexts/hashes/durable evidence. Worker
  projection omits only its repeated full `referenceAuthority`; every crop/range/
  group/reference/ID/context hash and unchanged 4 MiB bound remains. Expected
  lookup reuses freshly recomputed authority synchronously without weaker checks.
- Preview bounds: native PCM16 mono/stereo, 8–96 kHz, complete group ≤30 s,
  4 MiB response, 256 MiB source and 4096 RIFF chunks. UI owns cancellation/Blob
  cleanup, stale project/action guards and explicit listening confirmation.
- Preserve original script/editorial/WAV/raw IDs/confidence/support and frozen
  package bytes. No internal group timestamps/cuts or model/PCM threshold tuning.
  Vitest default stays 30 s; explicit budgets and opt-in policies remain.

## Historical real-project/cut proof and limits

Original `/mnt/e/Video_Projects/story-of-jesus` remains unchanged; six original
WAV hashes match capture. It lacks the old complete raw cache. Task 5.2 explicitly
acquired six ASR/zero TTS on a copy, then reused it with zero models: 99 cues,
907 groups, measured `12` → `TWELVE` by approved counterpart, original support
28.10–28.36 s. Old `/tmp/numeric-52-project-*` copies are **not dependable**;
5.4 found the retained copy absent. Durable reports retain the exact prior proof.
Never silently reacquire ASR or claim zero-call reuse of an absent cache.

5.7's real default-startup cache run made TTS 0 / ASR 0 / worker 1, sending
31,865 bytes / twelve contexts and receiving verified twelve-boundary data.
TWELVE was outside those model crops; transport proof is separate from numeric
speech proof. Actual **scene-5 / script-timeline native quiet-interval failure**
remains blocked through pacing/package/render/restart. Pronunciation cannot cure
it; sibling contextual calibration owns that independent difficult boundary.

5.3 separately verified all numeric families, seven accepted controlled cuts,
515,868 source frames reconstructed exactly and user listening acceptance.
Cardinal/decimal weak-edge, silence and native-PCM negatives remain blocked.
The old historical snippet's clipped edges were a review-assembly artifact;
fuller original context was supplied. Do not reclassify it as a production defect
or treat accepted controlled cut pairs as 5.6 legacy application listening proof.

## Verification and focused resume

Current full suite after all final 5.5 source/tests:
`npm test -- --maxWorkers=2` → **408 files / 2,959 tests pass**, six existing
opt-in files/eight tests skipped, 386.42 s. `npm run build` and strict OpenSpec
pass. All twelve measured-piece and four installed-asset transport cases execute.
[Exact evidence](evidence/phase-3.md#task-55-full-regression-and-scoped-closure).

The same handoff selection **PASSed: six files / 109 tests**, exit 0, 22.27 s.
Rerun before resume edits:

```sh
./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/split-numeric-measurements.test.ts tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts tests/32_resolve-numeric-acoustic-references/numeric-pronunciation-preview.test.ts tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts tests/32_resolve-numeric-acoustic-references/numeric-controls.test.tsx tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts --maxWorkers=2
```

Use `NODE_ENV=test` before importing backend startup and `node --import tsx` for
probes. Loopback tests need socket access; prior sandbox EPERM was resolved by
approved escalation. No implicit downloads or broad process termination.
The read-only `evidence/task-54-audit.py` now supports **`--allow-handoff-update`**
for this explicitly authorized uncommitted replacement; without it the historical
assertion that handoff equals HEAD will deliberately fail. All ledger/link/source
checks remain enforced. Verify this handoff against its task/evidence state.

## Required context

- Complete [tasks](tasks.md), [proposal](proposal.md), [design](design.md), and
  all four complete specs: [numeric](specs/numeric-speech-normalization/spec.md),
  [narration](specs/narration-subtitle-pipeline/spec.md),
  [timeline](specs/production-timeline/spec.md), [shell](specs/local-frontend-backend-shell/spec.md).
- Complete [Phase 2 contract inventory](phase-2-public-contract-audit.md), including
  its task 5.5 supplement; [transport/side effects](contract-inventory.md#phase-2-transport-and-side-effect-contract)
  and [measured-piece contract](contract-inventory.md#approved-measured-piece-contract--task-55).
  Preserve complete discriminants/versions, source non-recursion and stale UI guards.
- [Planning audit](planning-audit.md), [5.4 public/dependency/ownership audit](task-54-public-contract-audit.md),
  [numeric guide](../../../docs/numeric-speech.md) and [runtime setup](../../../docs/narration-runtime.md).
- [Phase 3 interface approval](evidence/phase-3.md#interface-approval-and-scope),
  [task 5.5 approved implementation](evidence/phase-3.md#approved-measured-piece-implementation),
  [actual cached recovery/regeneration](evidence/phase-3.md#real-cache-recovery-and-explicit-regeneration-acceptance),
  [5.5 closure](evidence/phase-3.md#task-55-full-regression-and-scoped-closure),
  [5.3 listening/limits](evidence/phase-3.md#task-53),
  [5.7 transport/closure](evidence/phase-3.md#task-57),
  [5.2 source/cache limits](evidence/phase-3.md#task-52).
- [User continuation/handoff rule](evidence/phase-2.md#continuation-and-handoff-clarification),
  [current handoff request/checks](evidence/phase-3.md#handoff-after-task-55).
- [Local ledger](integration-ledger.md), [project index/active records](../../../planning/integration-ledger.md),
  relevant PIL-45/48/49/55 and archived [PIL-54](../../../planning/integration-ledger-closed.md#pil-54)
  / [PIL-56](../../../planning/integration-ledger-closed.md#pil-56).
  Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence

- [5.5 actual successor report](evidence/task-55-successor-result.json),
  [original blocked capture](evidence/task-55-blocked-result.json),
  [original raw](evidence/task-55-raw.json), [state](evidence/task-55-state.json),
  [initial WAV](evidence/task-55-initial.wav), [regenerated WAV](evidence/task-55-regenerated.wav),
  [policy/dependency audit](evidence/task-55-policy-audit.json).
- [5.4 browser report](evidence/task-54-browser-result.json),
  [offline first-use checks](evidence/task-54-runtime-results.json),
  [installed runtime](evidence/task-54-installed-runtime.json).
- [5.3 final map](evidence/task-53-summary.json),
  [actual user acceptance/crop proof](evidence/phase-3.md#user-listening-acceptance-and-historical-excerpt-crop),
  [5.7 worker report](evidence/task-57-project-result.json),
  [5.1 fixture/package proof](evidence/task-51-runtime-result.json).
- [Complete predecessor preserved](evidence/phase-3.md#superseded-handoff-after-task-53).

## Integration state and remaining owners

Project **2 Open / 4 In progress / 3 Deferred / 47 Closed**; local **four In
progress / three Closed**. No formal blocked-by change or new dependency.
Unrelated PIL-6/36/37 deferrals are not consumed.

- **ICL-4 Closed:** extension/setup/configuration/overlap audit verified in 5.4.
- **ICL-5/PIL-54 Closed:** actual producer/request/provenance/caption/regeneration
  acceptance and six closure checks pass in 5.5; project record archived.
- **ICL-7/PIL-56 Closed:** bounded transport/default worker reachability verified.
- **ICL-1/PIL-45 In progress:** numeric proof done; sibling contextual calibration
  and precise final integration disposition remain separately owned.
- **ICL-2/PIL-49 In progress:** current/new-audio support/exports verified; 5.6
  legacy application/package acceptance and sibling cut consumers remain.
- **ICL-3/PIL-48 In progress:** 5.6 actual legacy listening/browser/package
  recovery; sibling general cut-review presentation remains separate.
- **ICL-6/PIL-55 In progress:** 5.6 source-bound 1989/12 legacy preview/listen/
  select/custom/save/reload/revoke, semantic/race/cut/package acceptance.

Shared project records cannot globally close from numeric tests alone while
sibling work is unverified. Final gate must resolve each local scope honestly;
do not invent deferrals or waive graceful-behavior/ownership requirements.

**Resume:** Clear context, then run:
`$openspec-apply-change resolve-numeric-acoustic-references`

Resume **task 5.6**, then perform the prescribed final gate. This is one current
incomplete-phase handoff, not whole-change verification or archive readiness.
<!-- END-MID-PHASE-HANDOFF:3 -->
