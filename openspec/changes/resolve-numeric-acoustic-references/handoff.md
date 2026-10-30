<!-- MID-PHASE-HANDOFF:3 -->
# Phase 3 Task Handoff — INCOMPLETE

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User explicitly requested “create the handoff notes” after task 5.7.
This is a task-boundary handoff within Section 5; no section or phase completion
is claimed. [Request/boundary evidence](evidence/phase-3.md#requested-task-boundary-handoff).
**Progress:** **27/31 overall** · Phase 3 **3/7 complete**.
**Current scope:** Phase 3 — Real-runtime acceptance and closure, Section 5.
Completed here: **5.1, 5.2 and approved corrective 5.7**. Pending: **5.3–5.6**.
**Last completed task:** **5.7 — bounded worker transport and authority validation**.
**Next task:** **5.3 — real pinned-worker numeric/reference/cut positives and
negatives across supported families; inspect/listen to evidence and prove no
lost/reordered source samples; record independent blockers without threshold tuning**.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` (`tsc --noEmit`) — PASS; unchanged phase/final
command. [Latest checks](evidence/phase-3.md#full-regression-and-closure-checklist).
**Verification:** latest full suite PASS, **406 files / 2,941 tests**, six existing
opt-in files / eight tests skipped; build and strict OpenSpec PASS. This verifies
the completed correction, not Phase 3 or whole-change completion.
**Workspace:** implementation, integration test, design/task/ledger/evidence and
this handoff are uncommitted. Preserve all current changes. No pending RED,
partial task 5.3 implementation or owned running probe/server remains.

## Resume procedure and approvals

1. Resume **incomplete Phase 3 / Section 5 / task 5.3**, not fresh Phase 3 or the
   superseded Phase 2 → 5.1 checkpoint. Cross-check task boxes, ledger status,
   linked proof, changed code and actual retained-copy availability first.
2. Phase 3 interface approach was approved with “it does”; the scoped corrective
   transport change was approved with “sure”. Reuse these approvals for unchanged
   contracts. Added **5.7 before 5.3** increased the plan from 30 to 31 tasks;
   original task IDs and phase boundaries are retained. [Approval/scope](evidence/phase-3.md#interface-approval-and-scope),
   [corrective approval](evidence/phase-3.md#task-57).
3. Rerun the focused resume selection below before task edits. Classify 5.3
   normally; any discovered behavior fix needs meaningful public RED first.
   A material new contract decision requires its own checkpoint.
4. **One task at a time. Ask after each completed task and wait.** Write/replace
   handoffs only when the user explicitly asks to stop/create one. The current
   request authorizes this handoff, not starting 5.3 in this session.
5. Task 5.4 remains the listed final audit task; 5.5 real-provider and 5.6 legacy/
   listening/browser acceptance remain unexecuted. A passing 5.7 full suite does
   not waive 5.4 or the skill's final gate after every task is checked.

## Current real-project outcome and exact limits

- Original `/mnt/e/Video_Projects/story-of-jesus` is unchanged. All six WAV hashes
  still match the archived capture. The original has no full raw alignment cache;
  the old pre-session `/tmp/anchored-real-project-*` copies were absent.
- Task 5.2 explicitly reacquired raw alignment on a copy: **six ASR / zero TTS**.
  Its subsequent cached pass made **zero ASR/TTS** and produced **99 cues** across
  all six sections. The historical 98-cue report used a different, lost capture;
  do not pretend this is that old raw data. Source display/editorial is preserved.
- Current shared references resolve **907 groups**, including original measured
  `12` → `TWELVE` by approved spoken counterpart. Exact original word/support:
  `word-script-timeline-13-4`, `phrase-script-timeline-13`, **28.10–28.36 s**.
  Complete original IDs/timing/confidence and all raw bytes remain unchanged.
- Task 5.7's actual cache-only rerun made **TTS 0 / ASR 0 / acoustic worker 1**.
  Twelve complete contexts now reach the pinned worker in **31,865 request
  bytes** (payload 31,683), below the unchanged **4,194,304-byte** bound. The worker
  exits 0 with completed/verified data for **12 boundaries**. ICL-7/PIL-56 is Closed.
- Actual pacing then rejects **scene-5 / script-timeline**: “No complete native
  quiet interval satisfies independent ownership, guards and displacement.”
  Package preparation/render preflight/restart preserve that real cut blocker.
  No pacing/package/render success or safe insertion is claimed.
- **The TWELVE group is outside those twelve cropped boundary neighborhoods**
  (`numericReferences: []` in the actual request). This proves shared reference
  resolution and real worker reachability, not acoustic verification of TWELVE
  or all numeric families. Task 5.3 still needs independent positives/negatives,
  listening and source-sample preservation evidence.
- **No automatic historical family is eligible.** New-synthesis defaults, top
  candidate scores, saved speech intent and listening choices cannot waive
  independent crop/confidence/PCM/cut rules. No thresholds or model pins changed.

## Retained disposable data and reproduction

Freshest retained copy:
`/tmp/numeric-52-project-sb3saW/story-of-jesus`.
Earlier acquired-raw source copy:
`/tmp/numeric-52-project-Mk97JY/story-of-jesus`.
Both were deliberately retained; verify availability and hashes before use.
Raw alignment SHA-256:
`794abd777e3231483d3c53ffbc24b06494f1f7959e44affbba70e635c059bb55`.
The durable [latest report](evidence/task-57-project-result.json) contains source
hashes, raw segment identities, actual worker request/outcome, all operation
results, preservation checks and changed-copy file inventory.

To reproduce the cache inventory, **copy again** through the existing probe:

```sh
env NODE_ENV=test node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-52-project-probe.mts /tmp/numeric-52-project-sb3saW/story-of-jesus /tmp/numeric-next-project-result.json
```

The probe copies its source and counts/forbids TTS and cached recognition. It
explicitly acquires missing raw data if none is present; inspect before invoking
to preserve a zero-ASR claim. If both copies vanished, reacquisition must be an
explicit, separately counted copy-only operation; portable fixtures cannot
fabricate a six-section cache. Never run mutations against the operator project.
Interrupted copies `01EuBA` and synthetic transport-test roots were removed.
Runtime harness imports require **NODE_ENV=test before `src/backend/start.ts`**.
Local sockets/tsx/Chrome may require escalation; `node --import tsx` avoids the
tsx CLI's IPC listener where useful. Own and close all processes/files.

## Changed code and still-binding contracts

- `src/timeline/scene-speech-edge-provider.ts:createSceneSpeechEdgeProvider`
  projects contexts onto worker-consumed boundary/crop fields, omitting only the
  duplicate full `referenceAuthority`. Keep the complete local contexts for hash
  computation and evidence; every crop/range/group/reference/ID/hash stays on wire.
- `src/timeline/scene-acoustic-boundaries.ts:validateSceneSpeechEdgeEvidence`
  reuses its freshly resolved full authority for endpoint reference lookup.
  Whole-source re-resolution per side/crop was pathologically slow. All binding,
  full snapshot equality, context/reference/order/native-support predicates stay
  the same; there is no await between recomputation and lookup. The public
  `sceneSpeechEdgeReference` resolver is unchanged.
- New `numeric-worker-transport.test.ts` uses actual installed model hashes,
  synthetic PCM and a fake process executor. Large-case transport checks all
  complete crops and rejects incomplete output; small cases accept full schema-2
  authority and reject a shape-valid THIRTEEN and source drift. It skips if pinned
  model assets are absent; **skips do not establish runtime acceptance**. All four
  cases ran in the recorded full suite. No production flag/download was added.
- Keep the complete [Phase 2 contract audit](phase-2-public-contract-audit.md):
  exact unions, policy/algorithm/schema versions, registration IDs, public routes,
  source-reader non-recursion, activation/source-recheck/history rules and stale
  UI guards. This handoff does not replace those detailed required contracts.
- Retain policy `english-numeric-speech-v1`, occurrence IDs
  `numeric-expression-v1:<64 lowercase SHA-256 hex>`, choice/plan schema 1,
  narration schema 3, reconciliation schema 3/algorithm 4, acoustic schema 2/
  algorithm 3 and pacing schema/algorithm 3. Legacy readers/history stay intact.
- Default startup injects one numeric runtime into narration/timing/timeline;
  package/render and standalone visual commands consume it. Source reads use
  committed approval/registered original WAV/raw support without choice-dependent
  readiness recursion. Registration hashes decoded UTF-8; WAV identity hashes bytes.
- Set/revoke/preview/read retain exact revision/occurrence/source guards;
  existing-audio saves require available current preview/listening confirmation;
  revocation uses fresh **decision revokeBinding**. Save/revoke invoke no models
  or downstream generation and authorize no cut. New intent needs explicit audio
  generation; retrospective choices permit explicit reusable-cache refresh.
- Browser keeps approved display and server-produced options/IDs, discards stale
  project/read/mutation/playback responses, reloads uncertain cancelled writes,
  and disables writes through accepted workflow refresh. Preview bounds remain
  PCM16 mono/stereo 8–96 kHz, 30 s / 4 MiB response, 256 MiB source / 4096 chunks.
- Keep original script/editorial/WAV/raw IDs/support and frozen packages unchanged.
  No invented intra-group cut/timestamps. Existing Vitest default remains 30 s;
  explicit budgets and opt-in policies remain. No implicit model/network fallback.

## Required context

- Complete [tasks](tasks.md), [proposal](proposal.md), [design](design.md), and all
  four complete capability specs: [numeric](specs/numeric-speech-normalization/spec.md),
  [narration](specs/narration-subtitle-pipeline/spec.md),
  [timeline](specs/production-timeline/spec.md), [shell](specs/local-frontend-backend-shell/spec.md).
- Complete [Phase 2 public-contract audit](phase-2-public-contract-audit.md) and
  [transport contract](contract-inventory.md#phase-2-transport-and-side-effect-contract).
- [Phase 3 approval](evidence/phase-3.md#interface-approval-and-scope),
  [5.2 source/recognition/proof limits](evidence/phase-3.md#task-52),
  complete [5.7 correction/proof/closure](evidence/phase-3.md#task-57),
  [task/handoff preference](evidence/phase-2.md#continuation-and-handoff-clarification).
- [Local ledger](integration-ledger.md), [planning dependency audit](planning-audit.md),
  [project index](../../../planning/integration-ledger.md), relevant full active
  PIL-45/48/49/54/55; archived [PIL-56](../../../planning/integration-ledger-closed.md#pil-56)
  for the relied-on transport closure. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
- Consumed code: shared numeric/parser/lexical authority; numeric speech service/
  runtime/current/plan/preview; original-support/reference authority and
  `speech-edge-contexts.ts`, `scene-speech-edge-provider.ts`,
  `scene-acoustic-boundaries.ts`, `scene-pacing-planner.ts`; normal source/timing/
  timeline/package readers and startup. Reuse public fixtures and existing tests.
- [Numeric guide](../../../docs/numeric-speech.md),
  [runtime setup](../../../docs/narration-runtime.md),
  [candidate evaluation](evidence/numeric-candidate-evaluation.json) and
  `tests/32_resolve-numeric-acoustic-references/evaluate-pinned-candidates.py`.
  That evaluation qualified no automatic historical family.

## Supporting evidence and focused resume checks

- [5.1 fixture loop](evidence/phase-3.md#task-51) and
  [result](evidence/task-51-runtime-result.json): actual HTTP/package/freshness
  loop with injected speech/alignment; not real provider/listening proof.
- [5.2 inventory](evidence/task-52-project-result.json) and
  [original request-size diagnosis](evidence/task-52-context-size.json): earlier
  context-size rejection is historical and fixed, not the current cut blocker.
- [5.7 latest result](evidence/task-57-project-result.json),
  [policy audit](evidence/task-57-policy-audit.json),
  [full regression/closure](evidence/phase-3.md#full-regression-and-closure-checklist).
  Full suite/build are current; no pending failure/RED or unverified transport fix.

Rerun on resume before edits (the post-refactor selection passed **5 files / 52
tests**; model-dependent four transport cases must execute for that proof):

```sh
./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts --maxWorkers=2
```

Do not rerun the nine-minute full suite merely to orient if code is unchanged;
the skill's focused resume checks and later phase/final gates still apply. Build
command remains `npm run build`. Browser evidence from Phase 2 used synthetic PCM;
real provider/listening/browser acceptance remains 5.5/5.6.

## Integration closure state and exact remaining owners

Project **2 Open / 5 In progress / 3 Deferred / 46 Closed**; local **six In progress /
one Closed**. No formal blocked-by change or new external dependency. Unrelated
PIL-6/36/37 deferrals are not consumed.

- **ICL-7/PIL-56 Closed:** transport-specific public RED/GREEN, full suite/build,
  default actual worker/cache and source-preservation proof complete. Keep it
  closed unless fresh evidence contradicts that specific claim.
- **ICL-1/PIL-45 In progress:** independent numeric-family/reference/cut proof 5.3
  and final audit 5.4; sibling contextual calibration remains separately owned.
- **ICL-2/PIL-49 In progress:** actual current/legacy source→pacing→package and
  preserved-sample/freshness proof in remaining 5.3–5.6; sibling cut consumers
  remain separate. The real scene-5 guard failure is not a numeric wording cure.
- **ICL-3/PIL-48 In progress:** actual audio/browser/package recovery 5.4–5.6;
  sibling general boundary-review presentation remains separate.
- **ICL-4 In progress:** 5.3 real worker/listening/cut proof, 5.4 dependency/config/
  overlapping-delta/ownership audit. No model/cut threshold tuning is approved.
- **ICL-5/PIL-54 In progress:** real-provider request/audio/provenance acceptance
  5.5; previous injected-provider results do not close it.
- **ICL-6/PIL-55 In progress:** independent existing-audio listening/legacy/browser/
  package acceptance 5.6; synthetic browser playback does not close it.

Full-change completion/verify/archive is premature. Resume one task at a time.

**Resume:** Clear context, then run:
`$openspec-apply-change resolve-numeric-acoustic-references`

The skill should select this **incomplete Phase 3** handoff, cross-check it,
rerun the focused selection and continue from **task 5.3** with unchanged approved
interfaces. Do not start 5.1/5.2/5.7 again from historical handoffs.
<!-- END-MID-PHASE-HANDOFF:3 -->
