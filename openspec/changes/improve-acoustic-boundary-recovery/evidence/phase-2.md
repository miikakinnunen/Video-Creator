# Phase 2 evidence

## Approved scope and interfaces

2026-11-08: resumed completed Phase 1 on matching branch
`improve-acoustic-boundary-recovery`, schema `spec-driven`, 6/22 complete.
User replied “it does” to the Phase 2 Sections 3–4 interface checkpoint.
Approval covers shared request/expected/cache encoding; audited original/native
support; strict safety with no qualified new automatic contextual family;
injected source/acoustic/media/storage adapters; bounded previews; revision/CAS
history; service/command/default-startup/HTTP/client wiring; read-only freshness
and coordinated successors. Current staged versions/contracts and all original
ownership and read-budget constraints remain binding. No bounded batch approved.

User additionally requires a continue-or-mid-phase-handoff question after every
completed task during this session. Do not begin a subsequent task before that
answer. This session preference strengthens the normal section boundaries.

Test directory: `tests/35_improve-acoustic-boundary-recovery/`.
Build check: `npm run build`, carried unchanged from Phase 1.

## Startup cross-check

Read the current handoff, complete task/proposal/design, both complete capability
deltas and canonical capabilities; recovery contracts/public audit; policy data,
audio-report identities/limitations/case dispositions, inventory/comparison; relied-on
Phase 1 approval, task 1.3, tasks 2.1–2.3, detector-limit correction and phase gate.
Cross-checked the six staged contract/validator surfaces and active encoder,
reference-group/authority/context/provider/evidence seams. Staged acoustic 3/4,
pacing 4/4 and review 1 have not replaced active acoustic 2/3 and pacing 3/3.
Portable compatibility is not source/PCM authorization. Zero new automatic
families remain qualified. No formal blocked-by change is declared.

Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project active/archive: `planning/integration-ledger.md` /
`planning/integration-ledger-closed.md`; change-local `integration-ledger.md`.
Index count independently reproduced: 64 IDs, 56 Closed / 3 Deferred /
4 In progress / 1 Open. Local: 4 In progress / 2 Open. All five reciprocal
PIL/ICL links/statuses match. No closure/deferral transition. ICL-1/2/3/5 have
Phase 2 owners; mounted UI ICL-4 and final merge ICL-6 carry to Phase 3.

Before task edits:
- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2`
  → exit 0, 5 files / 82 tests passed.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p test_source_join_baseline.py`
  → exit 0, 3 tests passed, no inference.

## Task 3.1 — public RED and scope decision pending

**Historical RED/pause; resolved by the user-approved implementation below.**
At this checkpoint there was no production implementation or checkbox change. Classification:
behavior, because encoding affects request/reference/cache behavior. Intended
completion: boundary implementation, with model/runtime proof 3.4 and public
review/downstream wiring 4.3–4.4/6.2. Acceptance family: versioned common encoding
preserves complete lexical units, original identity/support and spelling; unsupported
or empty references block at the actual source without inference/cache bypass.
Existing ICL-1/PIL-45 and ICL-5/PIL-49 cover these integration obligations.
No new dependency/configuration is introduced.

Public tests added in `reference-encoding.test.ts` call the real complete-group
resolver, current reconciliation, context/expected-reference/evidence validator
and provider. The scenario matrix covers composed/decomposed accents, a combining
mark with no precomposed Latin equivalent, curly apostrophe, mixed unsupported
scripts, empty output, current request/expected/cache agreement, self-rehashed
wrong references and an unsupported later source word before cache/model/worker.
It uses synthetic measured inputs, not actual acoustic acceptance evidence.

Command:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/reference-encoding.test.ts --maxWorkers=2`

Initial result: 4 failed / 8 passed. Two failures establish the lexical encoder
bug: `q\u0301ara` becomes `Q ARA` instead of `QARA` because
`pacingLexicalTokens` splits before the encoder removes combining marks. A third
exposed invalid decomposed-name ranges emitted by the fixture's historical 2/3
reconciliation; the fourth was an over-specific expected diagnostic omitting its
legitimate terminal punctuation. Neither is treated as encoder behavior RED.

Corrected the current-format fixture to explicitly request current reconciliation
using `numericSpeech: {}` and retained the complete diagnostic expression `猫.`.
No production code was changed. Latest result: **2 failed / 10 passed**, exit 1:
- Direct `resolveAcousticReferenceGroups` still returns `Q ARA` for `q\u0301ara`.
- Real current `reconcileScriptSpeechTiming` throws `TypeError: Cannot read
  properties of undefined (reading '0')` in
  `script-word-reconciliation-v3.ts:171`, called by the v4 producer. The current
  original-span reader counts one marked word while `pacingLexicalTokens`
  counts two, diverging approved and observed token indices.
- Current composed/decomposed Schrödinger, apostrophe, unsupported/empty source
  diagnostics and later-word provider rejection pass. Existing numeric/reference
  and full-suite/build gates have not been rerun after these test additions.

The TypeError is a product failure, not sandbox/invocation failure. Do not remove
or weaken this test merely to claim task completion. Existing historical
reconciliation replay must not be silently changed by a blanket tokenizer edit.
Task is paused before production edits for the material scope/version decision:
include a narrowly versioned/current-producer lexical consistency correction in
3.1, with public RED/legacy regression proof, or explicitly assign it a separate
task and revise acceptance/ownership before proceeding. ICL-5/PIL-49 records the
gap. No runtime capability, cut authorization or phase gate is claimed.

## Task 3.1 completion

Completed 2026-11-08: 7/22 overall, Phase 2 1/8. The preceding RED/pause section
is historical investigation, not the current decision: the user replied “include it”, explicitly
authorizing the current reconciliation correction within 3.1. Updated design and
task text record that choice; no additional task or acceptance family was added.

Classification: behavior; completion level: boundary implementation. Real pinned
worker/restart evidence remains 3.4; review/public wiring and downstream generation
remain 4.1–4.4/6.2. No contextual automatic family, endpoint score relaxation,
acoustic/pacing writer-version switch, new model/tool/env or cut authorization.

Public RED after adding current-versus-historical index proof: the exact command
above produced 3 failed / 13 passed. Failures were current numeric correspondence
blocking because of split marked-word indices, the group encoder's `Q ARA`, and
the current reconciliation TypeError. Historical output hashes were captured
before production edits and passed as unchanged controls.

Implementation:
- `englishAcousticLexicalReference` uses original lexical spans, then the existing
  versioned NFKD/combining-mark removal/uppercase normalizer; unsupported letters
  and numbers remain present for vocabulary rejection. Complete numeric resolution
  uses this one encoder for selected speech and conflicting-authority comparison;
  requests/expected references/cache validation consume its same resolved groups.
- `pacingLexicalTokens(text, numericPolicy?)` opts current callers into the existing
  original-span tokenizer. Omitted policy retains the old implementation literally.
  Current numeric matching, anchored producer counts, observed spelling and current
  scene matching/thought-end indices now agree. Historical producer/scene paths
  stay on their recorded tokenizer. No new reviewed semantic equivalents.
- The first implementation made 15/16 tests pass, revealing the current scene
  consumer still counted with the historical tokenizer. Applying the same recorded
  current policy there made all 16 pass. This was within the approved current
  producer/consumer behavior family, not a weaker assertion or removed test.

Acceptance-to-proof map (`reference-encoding.test.ts`, 16 tests):
- Marked-unit normalization, composed/decomposed Schrödinger and curly apostrophe
  → public complete-group resolver positives with unchanged display/IDs/support.
- Mixed unsupported scripts and empty/mark-only output → source-bound blocking
  diagnostics without silently stripping lexical material.
- Current `q\u0301ara twelve` versus measured `q\u0301ara` / `12` → current one-word
  indices and original legacy two-piece indices; unreviewed `qara` substitution
  remains blocked by semantic matching rather than acoustic accent folding.
- Three pre-edit captured historical 2/3 timing hashes → output-byte continuity.
- Current reconciliation 3/4 → semantic scene boundary → two request crops →
  expected lookup → valid acoustic envelope/cache hit, for all three name forms;
  raw timing, inputs and spelling retained, no model executor invoked.
- Self-rehashed wrong crop reference and stale current reconciliation reference
  authority → rejected by fresh validation/replay without mutation. Current
  reconciliation round trips; changed authority cannot authorize old evidence.
- Unsupported later word → provider returns its actual segment/word identity
  before cache, model files or worker; no fallback first-scene attribution.

Executed focused command:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/32_resolve-numeric-acoustic-references/reference-groups.test.ts tests/32_resolve-numeric-acoustic-references/reference-characterization.test.ts tests/32_resolve-numeric-acoustic-references/authority-binding.test.ts --maxWorkers=2`
→ exit 0, 9 files / 297 tests passed, including the expanded 16-test task matrix.
`npm run build` → TypeScript noEmit, exit 0.
`python3 openspec/changes/improve-acoustic-boundary-recovery/evidence/audit-baseline.py`
→ exit 0, 54 requirements / 4 modified / 50 retained, all 18 original scenario
names retained, 21 added; 60,000 ms reads / 5,000 ms discovery unchanged.
`openspec validate improve-acoustic-boundary-recovery --strict` → exit 0, valid.

Full-suite command launched outside the restricted sandbox, following the
recorded Phase 1 producer-subprocess requirement:
`npm test -- --maxWorkers=2 > /tmp/acoustic-task31-full-suite.log 2>&1`.
→ exit 0, **435 files passed / 6 opt-in files skipped; 3,467 tests passed /
8 opt-in tests skipped**, 441.38 seconds. Source code and task tests were unchanged
throughout that run. Skips supply no new real-render/browser/listening proof.
The TypeScript build above covers the final source/test changes. Final
`git diff --check` and strict OpenSpec validation pass after artifact updates.

Public surface delta: additive direct-import `englishAcousticLexicalReference`
in `src/timeline/acoustic-reference.ts`, same `english-acoustic-nfkd-v1` policy;
optional current-policy argument on existing `pacingLexicalTokens` in
`src/shared/speech-lexical-equivalence.ts`, also available through the existing
timeline compatibility exports. No new schema/discriminant, package registration,
environment setting or dependency. Existing normalizer and omitted-policy
contract remain unchanged. Source-bound provider/cache and producer-consumer
tests prove this boundary only; task 3.4 owns actual pinned worker/restart proof.

Ledger delta: ICL-1/PIL-45 and ICL-5/PIL-49 gain scoped executed proof; the
current-producer TypeError and encoder split are resolved in the approved task.
Both records remain In progress for their later model/review/publication owners.
Project counts remain 56 Closed / 3 Deferred / 4 In progress / 1 Open; local
4 In progress / 2 Open. No Closed/Deferred transition. ICL-3 setup and ICL-6
final merge remain Open; review persistence/reachability and Phase 3 proof remain
unimplemented. No operator project or raw source/audio/frozen package was edited.

Task checkbox is committed only after this proof and ledger updates. Next task
is 3.2; the user's continue-or-mid-phase-handoff answer is required before its
tests or implementation begin. This is a task checkpoint, not a phase gate or
a new authoritative resume handoff.

## Task 3.2 completion

Completed 2026-11-08: 8/22 overall, Phase 2 2/8. User explicitly authorized
continuing with 3.2 after the 3.1 checkpoint. Classification: behavior, because
worker evidence and source-bound validation now preserve/check model support.
Completion: boundary implementation; task 3.3 owns required audited observations
in the new acceptance envelope and 3.4 owns actual pinned-worker/runtime/restart
proof. This task enables no cut family and changes no acceptance thresholds.

Scenario: a valid model window overruns its own source by <=25 ms + 1e-7 s;
retain original segment-local support and its positive native-source intersection.
Larger/nonfinite/empty/reversed support or inconsistent audit claims must reject;
raw recognition/audio remain unchanged. Existing unaudited history stays under
its original contract, never receives fabricated original support.

Public RED:
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p test_audited_source_support.py`
  → 2 missing-originalSupport errors / 1 passing negative. The real `verify`
  boundary emitted adjusted endpoints only. Tests use real source WAV bytes,
  source hashes, CTC path and intersection, with controlled external ONNX logits,
  PCM-conversion response and manifest filesystem read. They neither mock owned
  alignment/intersection helpers nor depend on installed model caches. Controlled
  logits are frame/transport proof, not acoustic speech-acceptance labels.
- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/native-support.test.ts --maxWorkers=2`
  → 12 failed / 6 positive controls passed: fresh source validation and portable
  readers ignored self-rehashed malformed/partial audit fields and changed aliases.
  Strengthened negatives also set aliases to the claimed intersection, so native
  bounds/exact intersection are tested beyond mere alias-shape rejection.

Implementation/public surfaces:
- `scripts/acoustic_boundary_worker.py:verify` computes original model endpoints
  before the unchanged `bound_source_interval`; emits `originalSupport` and
  `intersectedSupport`, each `{ startSeconds, endSeconds }`, with existing adjusted
  start/end aliases. No recognition/audio mutation and no endpoint/anchor invention.
- `SceneSpeechEdgeWord` in `src/timeline/scene-acoustic-boundaries.ts` exposes the
  same optional audit pair on existing envelopes. Portable validation checks a
  complete finite positive pair and exact adjusted aliases; source-bound validation
  checks the <=25 ms + 1e-7 s limit and exact source-duration intersection.
- Existing provider spreading/hashing preserves audit fields without a new path.
  Active schema 2/algorithm 3 stays active: these additive audit fields change no
  cut semantics. Missing pairs are allowed only under the existing historical
  contract; supplied partial/malformed pairs reject. Staged schema 3/algorithm 4
  already requires both and must never upgrade missing history; 3.3 owns that
  consumer/writer transition. Endpoint/anchor proof and reviewed eligibility
  remain separate unfinished obligations.

Acceptance map:
- `test_audited_source_support.py`: actual worker-output outgoing +13 ms and
  incoming -13 ms retain original plus native clocks in both crops; larger/empty
  native ranges reject, and all disposable source WAV bytes remain identical.
- Existing `test_source_join_baseline.py` plus archived-baseline
  `test_acoustic_source_bounds.py`: one-window/tolerance/finite/positive/empty/
  reversed rejection matrix, including nonfinite duration/support; source bytes
  remain intact.
- `native-support.test.ts` (18 tests): exact -13/-25 ms and upper-duration
  positives including 1e-7 s tolerance; cached provider preserves audit data;
  self-rehashed excessive/invalid/partial/invented support and changed aliases
  reject. Existing inputs remain equal, unaudited historical evidence stays valid.
- Existing provider, acoustic pacing, reference/current authority/cache/readiness
  and numeric worker transport regressions preserve strict behavior and compatibility.

Verification:
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p 'test_*source*.py'`
  → exit 0, 6 tests passed.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/29_add-natural-scene-pauses -p test_acoustic_source_bounds.py`
  → exit 0, 4 tests passed.
- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-process.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts tests/32_resolve-numeric-acoustic-references/authority-binding.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts --maxWorkers=2`
  → final unrestricted run exit 0, 13 files / **148 tests passed**, 4.27 seconds.
  The first restricted run had 147 pass / one child-process test timeout with
  empty stdout. Same process test passes outside sandbox in 68 ms, consistent
  with Phase 1's known subprocess restriction. No process implementation/test
  timeout was changed. This is environment evidence, not behavior RED.
- `npm run build` → exit 0, TypeScript noEmit.
- `openspec validate improve-acoustic-boundary-recovery --strict` and
  `git diff --check` → exit 0.

No full-suite rerun: this task adds audited data/validation within the worker/
evidence boundary, with no broad shared refactor or phase completion. The focused
checks above cover its producer, portable/source readers, provider/cache and
strict pacing consumers. Task 3.1's whole-suite result remains scoped historical
proof; the Phase 2 gate must run its own required full checks.

Ledger delta: ICL-1/PIL-45 gains this source-support proof and stays In progress;
no new dependency, configuration or status transition. Existing Python/NumPy/ONNX
test/runtime prerequisites and pinned model/FFmpeg setup remain owned by
ICL-3/PIL-47, 3.4/6.1; controlled process/inference tests are not clean-machine
or actual pinned-model qualification. All ledger counts stay unchanged.
No operator project, source WAV, raw timing or frozen-package edits. Next task
3.3 is unstarted and requires the user's continue-or-mid-phase-handoff answer.

## Task 3.2 handoff boundary

2026-11-08: after asking about 3.3's workload and whether this was a suitable
boundary, the user explicitly said “create the handoff”. This authorizes a
**task-boundary** mid-phase handoff even though Section 3 is incomplete. Do not
describe it as a completed section or Phase 2 gate. Last completed task 3.2;
next task 3.3 is unclassified/untested/unimplemented. Progress 8/22 overall,
Phase 2 2/8; current phase scope remains Sections 3–4.

Boundary assessment:
- Session load includes full planning/contracts, two behavior cycles, the approved
  current-reconciliation scope extension, worker/TypeScript audit compatibility,
  ledger state and execution-environment findings. No platform usage/context
  percentage is available; no estimate of remaining five-hour quota was invented.
- Next work is larger: 3.3 must preserve strict PCM/refinement, consume the empty
  contextual qualification policy and independently establish or reject endpoint/
  anchor/crop/native quiet/ownership/displacement/order/coverage proof, with exact
  affected-side diagnostics. Task 3.4 then owns actual pinned-worker/restart/setup
  checks before Section 4 review persistence and reachability. No new automatic
  family may be enabled from the current evidence.
- Recoverability is good: tasks 3.1/3.2 are green with durable public RED/scenario
  maps, explicit compatibility decisions and exact commands; the next task is
  untouched. Approved phase interfaces are recorded, so a verified same-phase
  resume reuses them unless materially changed. The user chose a fresh-session
  handoff to avoid starting that larger work with a constrained usage window.

Handoff verification: no production/test file changed after 3.2's passing
148-test focused run, 10 Python tests and TypeScript build. Only task/evidence/
ledger/design/handoff documentation was subsequently updated. Reused those exact
commands/results from [3.2](#task-32-completion); no extra full-suite or build
gate is implied. The recorded build command remains `npm run build`, approved
in [Phase 1](phase-1.md#approved-scope-and-interfaces) and carried unchanged.
Final strict OpenSpec, whitespace, document-link/anchor and state checks pass.

Ledger reconciliation independently reproduced 64 indexed IDs: 56 Closed /
3 Deferred / 4 In progress / 1 Open. Local 4 In progress / 2 Open. All five
PIL-45–49 links and reciprocal ICL-1–5 links/statuses match; ICL-6 has no PIL.
No archived record was reopened and no Closed/Deferred transition occurred.
Unrelated PIL-6/36/37 retain handoff/video/screenshot triggers and are not
consumed by this work. Exact remaining owners are carried in the handoff.

The previous complete Phase 1 handoff is preserved under
[its originating evidence](phase-1.md#superseded-phase-1-handoff-at-task-32-boundary)
with rebased links and historical markers before successor replacement. There
is exactly one active resume handoff; no next-task implementation was started.
