<!-- MID-PHASE-HANDOFF:3 -->
# Phase 3 Task Handoff — INCOMPLETE

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User explicitly requested “ok create the handoff” after task 5.3
and its listening review. This is a task boundary within Section 5, not section,
phase or whole-change completion.
**Progress:** **28/31 overall; Phase 3 4/7 complete**.
**Scope:** Phase 3 — Real-runtime acceptance and closure, Section 5.
Complete: **5.1, 5.2, 5.3 and corrective 5.7**. Pending: **5.4, 5.5, 5.6**.
**Last completed task:** **5.3 — real numeric worker/reference/cut verification,
sample preservation, percentage boundary fix and user listening acceptance**.
**Next task:** **5.4 — focused/full tests, build, browser, strict OpenSpec and
dependency/configuration/link/ownership audits, including sibling overlap**.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` (`tsc --noEmit`), unchanged; PASS after task 5.3's
final source/test changes. [Proof](evidence/phase-3.md#percentage-sentence-completion--public-red-and-green).
**Workspace:** task 5.3's product change, regression test, reports, audio and
task/ledger/evidence/handoff updates are uncommitted. Preserve them all. No
pending RED, partial next task or owned running probe/server remains.

## Resume procedure and approvals

1. Select **incomplete Phase 3 / Section 5 / task 5.4**. Cross-check task boxes,
   evidence, code, ledger counts and retained assets; do not restart completed
   tasks from historical handoffs.
2. Phase 3 interface approval was “it does”; corrective 5.7 was approved with
   “sure”. Reuse those approvals for unchanged contracts. The 31-task plan and
   original IDs/phase boundaries are unchanged.
3. **One task at a time; ask and wait between tasks.** The user explicitly
   forbids writing/replacing handoffs unless asked to stop/create one. This
   request authorizes this handoff and stop, not task 5.4 in this session.
   A fresh apply invocation resumes 5.4 after the normal cross-checks.
4. Rerun the focused resume selection below before edits. New behavior defects
   require public RED before fixes; materially new contracts require a checkpoint.
5. Task 5.4 remains the next listed audit task, but **5.5 and 5.6 are still
   unexecuted**. A passing 5.4 suite cannot establish their real provider/legacy/
   browser acceptance or close their records. The skill's final gate still runs
   after every task is checked. Do not silently reorder IDs or waive remaining
   work to call 5.4 “final”.

Boundary assessment: the user reported **363K context used** and selected a
fresh-session handoff. The next audits span full tests, browser, configuration,
ownership and sibling deltas, followed by two substantial real-runtime tasks.
There is no incomplete implementation cycle; decisions and exact proof are
durable. Reorientation has lower risk than carrying the accumulated context.

## Task 5.3 outcome and product change

- Real installed, hash-verified Kokoro/CTC/FFprobe checks cover all eight numeric
  families plus a large-cardinal example. Controlled fixture generation made
  **12 explicit TTS / zero recognition** calls; real provider investigation made
  **18 worker executions**, plus one historical lexical probe process. These
  fixtures do not satisfy 5.5's application-level synthesis/provenance acceptance.
- **Seven actual CTC-refined cuts** (large cardinal, ordinal, year, percentage,
  money, date, digits) materialized into independently probed native chunks.
  Reconstruction preserves **515,868 original frames byte-for-byte**, in order.
  Inputs, original group IDs/support/display and source WAVs remain unchanged.
- Cardinal and signed-decimal references resolve, but those controlled cuts
  remain blocked by weak edge characters. Silence is rejected. A separate
  ordinal negative passes both model crops' confidence limits but fails native
  quiet-interval ownership with gap amplitude 66/32768 above the unchanged .001
  PCM limit. No thresholds/model pins or automatic family eligibility changed.
- Real percentage input exposed a semantic completion bug: `12.5%. Continue.`
  resolved the reference but did not find a complete sentence boundary.
  `src/timeline/scene-speech-boundaries.ts:thoughtEnds` now skips a `%` suffix
  after a numeric token when inspecting following terminal punctuation. Actual
  punctuation is still required; abbreviation/decimal/group protections remain.
  Public matcher RED had four failures/two passing negatives; all six now pass.
  The real percentage rerun then passes worker → planner → native materializer.
  No export/interface/schema/policy version changed. Regression:
  `tests/32_resolve-numeric-acoustic-references/numeric-boundaries.test.ts`.
- **User listening acceptance is complete.** User reported the comparisons sound
  fine, flagging only the final historical excerpt at ~60 s. That excerpt is
  original source **27.8–29.0 s**, beginning inside “him” (27.70–27.94) and ending
  inside “old” (28.56–29.04). Byte comparison proves review-assembly cropping,
  not a paced cut or source rewrite. Preserve the reviewed montage unchanged.
  A separate **26.94–32.64 s** contextual excerpt is supplied. Do not request
  another acceptance of the already accepted paced pairs or call the snippet
  a production cut defect. [Exact acceptance and crop proof](evidence/phase-3.md#user-listening-acceptance-and-historical-excerpt-crop).
- Durable [summary](evidence/task-53-summary.json) chooses successor reports.
  The main report retains its historical pre-fix percentage boundary rejection;
  current percentage proof is in `task-53-percentage-result.json`.

## Real-project outcome retained from 5.2 and 5.7

Original `/mnt/e/Video_Projects/story-of-jesus` is unchanged. All six original and
retained-copy WAV hashes match capture. Original project has no complete raw
cache; old pre-session copies were absent. Task 5.2 explicitly acquired six ASR /
zero TTS on a copy, then reused the raw cache with zero ASR/TTS. It produced
**99 cues**, not the lost older capture's 98. Current shared authority resolves
**907 groups**, including measured `12` → `TWELVE` by approved counterpart,
original word `word-script-timeline-13-4`, support **28.10–28.36 s**.

Task 5.7's cache-only default-startup HTTP/client run made **TTS 0 / ASR 0 /
worker 1**. Twelve contexts fit **31,865 request bytes** under the unchanged
4 MiB bound. The real worker returns completed/verified twelve-boundary data.
**TWELVE is outside those crops**; that run proves reachability/transport,
not acoustic verification of the numeric group. ICL-7/PIL-56 remains Closed.

The actual project still blocks **scene-5 / script-timeline**: “No complete
native quiet interval satisfies independent ownership, guards and displacement.”
Package preparation, render preflight and restart retain that blocker. No
six-WAV pacing/package/render success is claimed. Pronunciation cannot cure an
independent unsafe cut; sibling contextual calibration remains separately owned.

Retained disposable roots (verify availability/hashes before use):

- `/tmp/numeric-52-project-sb3saW/story-of-jesus` — latest six-WAV cache copy.
- `/tmp/numeric-52-project-Mk97JY/story-of-jesus` — initial acquired-raw copy.
- Raw SHA-256: `794abd777e3231483d3c53ffbc24b06494f1f7959e44affbba70e635c059bb55`.
- `/tmp/numeric-53-recordings` and `/tmp/numeric-53-money` — generated calibration
  sources/chunks. Durable results/audio are in change-local `evidence/task-53-*`.

The existing `evidence/task-52-project-probe.mts` **copies its source** and forbids
TTS/cached recognition, but explicitly acquires raw data when absent. Inspect
cache availability before a zero-ASR run; never mutate the operator project.
Use `NODE_ENV=test` before importing `src/backend/start.ts`; use `node --import
tsx` to avoid the tsx CLI IPC socket. Loopback HTTP tests require socket access;
the sandbox produced `listen EPERM 127.0.0.1`, resolved by the permitted escalation.
No implicit download/provider/recognition fallback or broad process termination.

## Still-binding contracts

- Read the complete [Phase 2 public-contract audit](phase-2-public-contract-audit.md)
  for exact unions, registration/routes, versions, source-reader non-recursion,
  atomic publication/recovery and stale UI guards; this summary does not replace it.
- Policy `english-numeric-speech-v1`; occurrence ID
  `numeric-expression-v1:<64 lowercase SHA-256 hex>`; plan/choice schema 1;
  narration schema 3; reconciliation schema 3/algorithm 4; acoustic schema 2/
  algorithm 3; pacing schema/algorithm 3. Legacy readers/history stay intact.
- Keep full numeric reference authority in local contexts, hashes and durable
  evidence. Worker transport omits only its repeated full `referenceAuthority`;
  preserve every crop/range/group/reference/ID/context hash. Validator reuses its
  freshly recomputed authority synchronously for endpoint lookups. Full source,
  reference, evidence and context predicates remain mandatory.
- Default startup injects one numeric runtime into narration/timing/timeline;
  package/render and standalone visual commands consume it. Read original
  approval/registered WAV/raw support without choice-dependent readiness recursion.
  Registration hashes decoded UTF-8; original WAV identity hashes bytes.
- Save/revoke/preview/read require exact occurrence/source/revision guards.
  Existing-audio confirmation needs current playable preview/listening. Revoke
  uses fresh decision-specific **revokeBinding**, not set/preview binding.
  Operations invoke no TTS/ASR and authorize no cuts. New intent needs explicit
  audio generation; retrospective choices allow explicit reusable-cache refresh.
- UI keeps approved display/server options, rejects obsolete responses, reloads
  uncertain writes and guards workflow refresh. Preview remains PCM16 mono/stereo
  8–96 kHz, 30 s / 4 MiB response, 256 MiB source / 4096 RIFF chunks.
- Preserve original script/editorial/WAV/raw IDs/support and frozen packages.
  No internal group timestamps/cuts or fictional legacy speech plans. Historical
  automatic eligibility is empty. Vitest default stays 30 s; explicit budgets
  and opt-in policies remain. No model/cut threshold tuning is approved.

## Verification and focused resume

Current task 5.3 proof: **1,003 distinct focused tests pass** across an initial
28-file run (1,002 pass / one socket denial) and a socket-enabled rerun of all
six numeric-operation tests. Build and strict OpenSpec pass. This is not a claim
of one clean 1,003-test invocation or a full-suite gate after the percentage fix.
Historical 5.7 full suite: 406 files / 2,941 tests passed, six existing opt-in
files / eight tests skipped. **It predates the percentage fix**. Task 5.4 must
run a fresh full suite/build/browser/audits; whole-change final gate remains later.

At this handoff, the six percentage boundary tests passed again; only notes,
listening acceptance metadata and the contextual excerpt changed after task
verification. No redundant full/runtime test was needed for these handoff edits.

Rerun on resume before edits (**six files / 58 tests** expected, with all four
installed-model transport cases executing):

```sh
./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-boundaries.test.ts tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts --maxWorkers=2
```

## Required context

- Complete [tasks](tasks.md), [proposal](proposal.md), [design](design.md) and all
  four complete capability specs: [numeric](specs/numeric-speech-normalization/spec.md),
  [narration](specs/narration-subtitle-pipeline/spec.md),
  [timeline](specs/production-timeline/spec.md), [shell](specs/local-frontend-backend-shell/spec.md).
- Complete [public-contract audit](phase-2-public-contract-audit.md),
  [transport/side-effect contract](contract-inventory.md#phase-2-transport-and-side-effect-contract),
  [planning audit](planning-audit.md), [numeric guide](../../../docs/numeric-speech.md)
  and [runtime setup](../../../docs/narration-runtime.md): final whole-change sweep.
- [Phase 3 approval](evidence/phase-3.md#interface-approval-and-scope), complete
  [5.3 proof](evidence/phase-3.md#task-53), complete
  [5.7 correction/closure](evidence/phase-3.md#task-57),
  [5.2 source/reacquisition limits](evidence/phase-3.md#task-52),
  [continuation/handoff preference](evidence/phase-2.md#continuation-and-handoff-clarification).
- [Change ledger](integration-ledger.md), [project index/active records](../../../planning/integration-ledger.md),
  relevant full PIL-45/48/49/54/55 and archived [PIL-56](../../../planning/integration-ledger-closed.md#pil-56).
  Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
- Source surfaces: numeric parser/lexical/service/runtime/current/plan/preview,
  reconciliation/support/reference authority, speech-edge contexts/provider/
  validation, scene speech matching/planner/materializer, normal timing/timeline/
  package/readiness/startup and mounted UI. Sweep their exports and consumers
  against task 5.4 rather than treating passing unit tests as runtime closure.

## Supporting evidence

- [Latest task map](evidence/task-53-summary.json),
  [source/policy audit](evidence/task-53-source-audit.json),
  [user feedback/crop manifest](evidence/task-53-listening-review.json),
  [reviewed audio](evidence/task-53-listening-review.wav),
  [fuller original context](evidence/task-53-historical-context.wav).
- [5.1 runtime fixture](evidence/task-51-runtime-result.json),
  [5.7 real-project result](evidence/task-57-project-result.json),
  [5.7 policy audit](evidence/task-57-policy-audit.json),
  [historical candidate probe](evidence/task-53-historical-candidates.json).
- [This handoff request/checks](evidence/phase-3.md#handoff-after-task-53).
  The predecessor is preserved as historical evidence, not another resume point.

## Integration state and remaining owners

Project **2 Open / 5 In progress / 3 Deferred / 46 Closed**; change **six In
progress / one Closed**. No formal blocked-by change or new external dependency.
Unrelated PIL-6/36/37 deferrals are not consumed. No task 5.3 record closes merely
because its focused/runtime/listening proof passes.

- **ICL-7/PIL-56 Closed:** bounded worker transport proof remains verified.
- **ICL-1/PIL-45 In progress:** numeric real-family/cut/listening proof now done;
  final numeric audit 5.4 and sibling contextual calibration remain separate.
- **ICL-2/PIL-49 In progress:** native sample preservation done; final/current/
  legacy/application/package acceptance remains 5.4–5.6; sibling consumers separate.
- **ICL-3/PIL-48 In progress:** actual audio/browser/package recovery 5.4–5.6;
  sibling general boundary-review presentation separately owned.
- **ICL-4 In progress:** real worker/setup/cut/listening proof done; dependency,
  configuration, overlapping deltas and ownership audit remains 5.4.
- **ICL-5/PIL-54 In progress:** real application provider request/audio/provenance
  acceptance 5.5. Direct fixture synthesis does not close it.
- **ICL-6/PIL-55 In progress:** source-bound existing-audio legacy listening/
  browser/save/reload/revoke/package acceptance 5.6. Calibration listening does
  not close that application workflow.

**Resume:** Clear context, then run:
`$openspec-apply-change resolve-numeric-acoustic-references`

Resume **task 5.4**, one task at a time. Do not suggest verify/archive or claim
full completion until 5.4–5.6 and the prescribed final gate actually pass.
<!-- END-MID-PHASE-HANDOFF:3 -->
