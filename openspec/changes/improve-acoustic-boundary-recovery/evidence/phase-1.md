# Phase 1 evidence

## Approved scope and interfaces

On 2026-11-08, after the phase/interface checkpoint and practical explanation,
the user said “ok proceed”. This approves the existing three-phase plan and Phase
1 Sections 1–2 (six tasks), the separate strict/contextual/operator-reviewed
evidence families, source-bound review operations and server-owned bounded audio
preview. Empirical acceptance limits must precede contextual enablement.

The approved service seam adds readBoundaryReview/confirmBoundaryReview/
revokeBoundaryReview with shared DTOs, command and GET/POST/DELETE review plus
bounded-audio contracts. Binding/revision guards and eligible candidate IDs,
server revalidation and revisioned history are required. Inject media/provider/
storage dependencies. Runtime ownership stays with tasks 4.1–4.4, mounted UI
with Section 5, complete runtime/source/publication proof with Section 6.
Exact version/discriminant/field definitions are deliverables of Section 2;
no next version was silently selected at this checkpoint.

Test directory: `tests/35_improve-acoustic-boundary-recovery/`.
Build check: `npm run build` (selected in the approved checkpoint).
No bounded batch or sub-agent delegation was requested or approved.

## Startup integration audit

Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project index: `planning/integration-ledger.md`; archive:
`planning/integration-ledger-closed.md`. Index counts: 56 Closed, 3 Deferred,
3 In progress, 2 Open (64 IDs). Relevant records PIL-45/48/49 are In progress;
PIL-46/47 are Open. All five local PIL links resolve and project Change record
links point to the corresponding ICL-1–5 anchors. ICL-6 has no project row.

Initial local statuses were six Open. ICL-1/4/5 are aligned to the corresponding
project In progress statuses to acknowledge consumed prerequisite work; this
does not claim new contextual/review/UI acceptance. After reconciliation:
3 Open / 3 In progress. No status is closed or deferred. The independent
canonical-spec comparison ICL-6 remains Open through tasks 1.2 and 6.4.

No formal blocked-by metadata exists in the change; no blocking-change audit
exception or invented dependency is needed. Relevant obligations are consumed
and carried to their exact task owners listed in the local ledger. Existing
numeric/caption/readiness closure is prerequisite context, not new proof.

## Task 1.1

Classification: exploratory/design — inventory and characterize the existing
baseline without changing runtime acceptance. Completion level: not runtime-facing.
RED skipped: production behavior is intentionally unchanged; characterization
must observe existing behavior. If this classification is wrong, the public
planner/control comparison and immutable-input checks would fail; the focused
existing acoustic suite protects source/reference and unsafe-cut contracts.

Acceptance-to-proof map:

- Encoding, native join, caption/numeric and inspection/shell inventory:
  [baseline inventory](baseline-inventory.md#source-seams).
- Accented references and immutable measured identities: new TypeScript
  characterization, composed/decomposed cases.
- Low interior confidence distinguished from endpoint/crop disagreement: new
  outgoing/incoming characterizations, each with passing identical-PCM control.
- Exact 13 ms overrun, numerical window limit, unsafe ranges and unchanged audio:
  generated disposable WAV plus actual Python worker boundary tests.
- No operator-project/cache fixture dependency: synthetic sources are generated
  locally; archived actual-audio candidates and proof limits are inventoried.

Executed checks:

```text
./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/baseline-characterization.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2
PASS: 3 files, 37 tests.

runtime/narration/.venv/bin/python -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p test_source_join_baseline.py
PASS: 3 tests (parameterized subcases included), 0.002 s; no model inference.
```

Public runtime surfaces changed: none. New tests and inventory only.
Ledger delta: ICL-1 → In progress (task investigation now started); ICL-4/5 →
In progress for project/local bookkeeping consistency, with existing prerequisite
scope and all remaining runtime owners preserved. No new dependency is introduced;
existing pinned Python/NumPy/ONNX runtime ran successfully without model access.
Fresh-machine/missing-runtime diagnostics remain task 3.4/6.1, ICL-3/PIL-47.

## Task 1.2

Classification: exploratory/design — reconcile current canonical contracts and
proposal scope, with no runtime implementation. Completion level: not runtime-facing.
RED skipped because this task changes planning/evidence only. If misclassified,
the canonical/delta scenario audit, strict OpenSpec validation and unchanged
runtime diff would expose a dropped public requirement or unintended code change.

Acceptance map: [complete semantic comparison](baseline-comparison.md#retention-and-intended-semantic-change),
exact current/archive sources in that document, and machine-readable
[54-requirement structural audit](baseline-comparison.json). Existing decomposed
accent scenario coverage was made explicit in the delta. The stale claim that
readiness is still active was corrected in the current design and annotated in
the planning audit; archived history is unchanged.

Executed checks:

```text
python3 openspec/changes/improve-acoustic-boundary-recovery/evidence/audit-baseline.py
PASS: 54 canonical requirements; 4 modified; 50 unchanged; 18 existing scenario
names retained in modified requirements; 21 added. No canonical sync performed.
openspec validate improve-acoustic-boundary-recovery --strict
PASS: change valid.
git diff --check
PASS.
```

Public runtime surfaces changed: none. Ledger delta: no status change; ICL-6
has a baseline-comparison proof link but remains Open for implementation/final
merge resweep in task 6.4. No new configuration or unowned capability is introduced.

## Task 1.3

Classification: exploratory/design — evaluate current audio/model evidence and
freeze an acceptance decision before any new runtime path. Completion level:
not runtime-facing. RED skipped because no production behavior is changed. If
misclassified, the production-source/archive diff, public planner regressions,
policy/source limit comparison and later task 3.3 public RED gate protect against
enabling unverified acceptance. The evaluator's assertions check original-copy
identity, exact positive sample reconstruction, unsafe interior detector quiet
and 39/40/41 ms threshold outcomes rather than claiming phoneme truth.

Acceptance-to-proof map:

- Concrete policy/version/reference/limits and positive/negative dispositions:
  [contextual policy](contextual-policy.md#concrete-acceptance-and-rejection-table)
  and [frozen policy data](contextual-policy.json).
- Labeled actual-waveform measurements and source preservation:
  [eight-case report](audio-evaluation.json), reproduced by
  `tests/35_improve-acoustic-boundary-recovery/evaluate_audio.py`.
- Positive safe point: both complete archived source payloads retained with
  one second of added zero samples; exact-safe midpoint 54.089333333333336 s.
- Unsafe speech/semantic examples: continuous sentence interior and attenuated
  measured word interior; labels and synthetic perturbations are explicit.
- Noise and near-threshold negatives: split-gap probe and 39/40/41 ms detector
  assertions, with weak incoming model evidence retained in the report.
- Accent and 13 ms regressions are task 1.1 characterizations, not new actual
  accented-speech endpoint labels. No actual accented-name recording or independent
  listened phoneme labels exists in the selected portable corpus.

Decision: `contextual-boundary-v1`, **zero qualified new automatic families**.
The corpus and current worker output cannot establish the no-truncated-speech
gate for weak-interior contextual acceptance. Keep those families review-only
under the proposal's explicit fallback. Preserve existing strict/refined paths,
all ten numeric limits and shared encoder. Actual review runtime is not delivered
by this policy artifact. Future automatic enablement requires versioned new
independent evidence and public behavior tests; no model score exception is approved.

Executed commands:

```text
runtime/narration/.venv/bin/python tests/35_improve-acoustic-boundary-recovery/evaluate_audio.py --output openspec/changes/improve-acoustic-boundary-recovery/evidence/audio-evaluation.json
PASS: 8 cases / 16 pinned-worker crops; sourceUnchanged=true; qualifiedAutomaticFamilies=[].

node --import tsx --input-type=module -e 'import { readFileSync } from "node:fs"; import { deepStrictEqual, equal } from "node:assert/strict"; import { sceneAcousticLimits } from "./src/timeline/scene-acoustic-boundaries.ts"; import { ENGLISH_ACOUSTIC_ENCODER_POLICY } from "./src/timeline/acoustic-reference.ts"; const p=JSON.parse(readFileSync("openspec/changes/improve-acoustic-boundary-recovery/evidence/contextual-policy.json","utf8")); deepStrictEqual(p.retainedLimits,sceneAcousticLimits); equal(p.reference.encoderPolicy,ENGLISH_ACOUSTIC_ENCODER_POLICY); deepStrictEqual(p.qualifiedAutomaticFamilies,[]); console.log("Policy limits match all 10 production limits; reference policy matches; no automatic family enabled.");'
PASS: exact match of all ten current production limits and encoder identity; empty family list.

npm run build
PASS: TypeScript noEmit, exit 0.

python3 openspec/changes/improve-acoustic-boundary-recovery/evidence/audit-baseline.py
openspec validate improve-acoustic-boundary-recovery --strict
git diff --check
PASS: structural compatibility retained; change valid; no whitespace errors.
```

Dependency audit: used the already-installed pinned model, Python 3.12.13 /
NumPy 2.2.6 / ONNX Runtime 1.27.0 and FFmpeg 4.4.2. All four model hashes are
verified before inference; worker validates runtime/source identity. Evaluation
is explicitly opt-in and reports missing/invalid model setup rather than
downloading. No new external dependency, env var, credential, port, provider,
model, operator project or runtime setting is introduced. Clean-machine/tool/
permission diagnostics remain ICL-3/PIL-47, tasks 3.4/4.1/6.1; this installed
workstation run does not close them. Disposable audio is cleaned automatically.

Public runtime surfaces changed: none. Ledger delta: current proof links added
to ICL-1/PIL-45; both remain In progress. All other runtime obligations and exact
later owners remain unchanged. No closure or deferral is claimed.

## Section 1 boundary

Progress: 3/22 overall, 3/6 in Phase 1. Section 1 tasks 1.1–1.3 are complete;
Section 2 is unstarted. Next task is 2.1, versioned evidence and diagnostic
contracts. Phase 1 is incomplete; no phase/final-gate or whole-change claim.

Verification carried: 37 TypeScript tests / 3 Python tests; eight actual-audio
cases / sixteen worker crops; policy/source consistency, type build, baseline
audit and strict OpenSpec validation pass. No production source, canonical spec,
archive or operator project was modified. Source identity is retained in the
evaluation report; no inference runs during ordinary characterization tests.

Project/local reciprocal link/status audit passes for all five PIL links.
Counts remain project 56 Closed / 3 Deferred / 3 In progress / 2 Open; local
3 In progress / 3 Open. Relevant unresolved owners: ICL-1/PIL-45 tasks 2–3/6;
ICL-2/PIL-46 tasks 2/4/6; ICL-3/PIL-47 tasks 3.4/4.1/6.1;
ICL-4/PIL-48 Section 5/6; ICL-5/PIL-49 tasks 2.1/3.1/4.4/6.2;
ICL-6 final comparison task 6.4. No record was Closed or Deferred this session.

Continuation assessment: this session has loaded substantial complete proposal,
capability, source, ledger and empirical evidence; no platform context meter is
available and no numeric capacity estimate is asserted. Section 2 has three
tasks covering persisted versions, cross-language evidence, shared unions,
service/command/HTTP/client contracts, security/revision/history and compatibility
validation. Those major seams benefit from a fresh context. Recoverability is
high: the approved approach, exact test directory/build check, empirical policy,
measurements, next task and remaining ownership are durable here. Recommendation:
write a mid-phase handoff and resume Section 2 in a fresh session. The user selected
this option with “ok create the handoff”. Section 2 has not begun.

## Section 1 handoff verification

User choice: on 2026-11-08, “ok create the handoff”; create a mid-phase handoff
and stop for a fresh session. This does not complete Phase 1 or authorize a
different interface approach. Reuse the existing Phase 1 interface approval
when the contracts remain within the recorded approach.

The focused TypeScript command from task 1.1 was rerun: 3 files / 37 tests pass.
Python was rerun with bytecode writes disabled:
`runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p test_source_join_baseline.py`
→ 3 tests pass. Strict OpenSpec validation and `git diff --check` pass.
No changed executable file remains unverified. No actual-model evaluation
rerun is necessary: evaluator, source, policy and report bytes are unchanged
since the successful task 1.3 run. Carry that executed measurement, its exact
command and its limitations; do not describe it as fresh whole-change acceptance.

Build check continuity: `npm run build`, successful in task 1.3; no TypeScript
or production source changes followed it. No phase gate or build-skip approval
is inferred from this section checkpoint.

Rechecked branch `improve-acoustic-boundary-recovery`, checked task IDs 1.1–1.3
only, 22 total tasks, 6 Phase 1 tasks, and project/local statuses and reciprocal
links. Counts remain project 56 Closed / 3 Deferred / 3 In progress / 2 Open;
local 3 Open / 3 In progress. No ledger transition is made by the handoff.
All current handoff required-context/evidence file and anchor links were verified
before atomic replacement of its temporary sibling. There was no prior handoff
to preserve or retire.

## Section 2 resume

2026-11-08: incomplete Phase 1 resume at task 2.1 on matching branch.
Reuse the approved interfaces and `npm run build`. Required proposal/design,
capability deltas/canonical specs, inventory/comparison, policy/report and approval/
task/handoff evidence cross-checked against source. No formal blocked-by metadata.
Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project active/archive: `planning/integration-ledger.md` / `planning/integration-ledger-closed.md`.
Index: 56 Closed / 3 Deferred / 3 In progress / 2 Open; local 3 In progress / 3 Open.
Five reciprocal PIL/ICL links/statuses match; exact runtime owners remain unchanged.

Before editing, reran:
- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/baseline-characterization.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2` → 3 files / 37 tests pass.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p test_source_join_baseline.py` → 3 tests pass.
- `openspec validate improve-acoustic-boundary-recovery --strict` and `git diff --check` pass.
Actual-model measurements remain historical evaluation, not new endpoint qualification.

## Task 2.1

Classification: contract — additive declarations, no runtime branch or default
change. Completion: boundary implementation; runtime owners 3.1–3.4/4.1–4.4.
RED skipped because types have no acceptance behavior. If misclassified,
public validation tests in 2.3 and unchanged planner tests expose acceptance
changes; `npm run build` checks import/type compatibility.

Acceptance map: [versions](recovery-contracts.md#versions-and-compatibility),
[binding/support](recovery-contracts.md#source-and-observation-identity),
[decisions/diagnostics](recovery-contracts.md#decisions-and-diagnostics).
Read current acoustic 2/3, pacing 3/3, reconciliation 3/4 from source. Staged
acoustic 3/4 and pacing 4/4, review 1; reference and numeric authority unchanged.
No automatic contextual family qualifies. Public direct-import surfaces:
`src/shared/acoustic-boundary-contracts.ts`,
`src/timeline/review-aware-pacing-contract.ts`; exports/runtime remain task 4.3.

`npm run build` before and after declarations → TypeScript noEmit passes, exit 0.
Ledger delta: scoped proof added to ICL-1/5 and PIL-45/49, still In progress;
exact runtime owners remain. No new external configuration/dependency.

## Task 2.2

Classification: contract — shared DTO/service/command/route/client declarations
without registration or dispatch. Completion: boundary implementation; runtime
owner tasks 4.1–4.4, public exports/default startup task 4.3.
RED skipped because no runtime request behavior changes. If misclassified,
`contract-types.test.ts` plus TypeScript checks require listening/binding/revision,
shared service types and no path/force/cut-point request surface; runtime HTTP
rejection/freshness remains a behavior RED gate for tasks 4.1–4.3.

Acceptance map: [operations/transport](recovery-contracts.md#review-operations-and-transport)
includes exact service/command names, routes, bodies, preview binary descriptor,
blocked status mapping, source/revision guards, independent save acknowledgment,
injected source/media/storage and cleanup/atomic-write ownership. These are the
previously approved seams, not new runtime reachability.

`npm run build` → pass, exit 0.
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/contract-types.test.ts --maxWorkers=2`
→ 1 file / 2 tests pass. Initial smoke used an invalid expectTypeOf matcher;
corrected to TypeScript Extract/never; both compiler and smoke pass afterward.
This was a test-helper failure, not evidence of a product behavior RED.

Public surfaces: shared boundary-review contracts, service contract and typed
command contract; existing service/factory/routes/client remain unchanged.
Ledger delta: ICL-2/PIL-46 Open → In progress for boundary contracts only;
4.1–4.4/6.2–6.4 still own runtime, storage and currentness closure. ICL-1/5 stay
In progress. No new configuration dependency; preview/tool/storage setup remains
ICL-3/PIL-47 under 4.1/6.1.

## Task 2.3

Classification: behavior — public portable compatibility/history validators;
completion: boundary implementation, actual eligibility/source/PCM/storage/runtime
owners 3.3/4.1–4.4. Acceptance family: versioned evidence/history can round trip,
stale/unsupported/forged/revoked evidence cannot be reused. The complete runtime
eligibility, revalidation, history/storage and source-versus-pause contract is
[defined here](recovery-contracts.md#eligibility-and-server-revalidation).

Public RED: `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/evidence-contract.test.ts --maxWorkers=2`
first exposed the missing public module; minimal failing exports then ran all
32 assertions, 13 failed / 19 passed. Strict/refined round trips, stale-binding
codes, bounded native support, reviewed authority and history assertions failed
against unsupported-evidence stubs, proving behavior was absent. No correct
code was removed. GREEN implemented only pure portable compatibility/history.
A later same-family one-source quiet interval at a two-source boundary test
failed (1 failed / 32 passed); geometry was corrected to allow a single bound
source range rather than requiring quiet on both sources. Native guard and
full join safety remain runtime obligations. Expanded source/hash/candidate
matrices passed within this same coherent acceptance cycle.

Acceptance-to-proof map (`evidence-contract.test.ts`):
- Strict/refined JSON round trip, immutable inputs and no inference requirement
  for aligned-quiet → positive controls.
- Current editorial/audio/raw/reconciliation/owner/model/reference/policy
  identity, forged numeric authority and envelope integrity → stale/tamper matrix.
- Acoustic schema 1/2/4/99, contextual-family attempt → explicit unsupported /
  unqualified outcome; no historical evidence upgrades.
- Original -13/-25 ms and tolerance edge with intersected support; larger,
  nonfinite/reversed support → positive/negative support matrix.
- Candidate native bounds/ownership/empty range/insertion and one/two-source
  ownership shape → geometry matrix (not PCM eligibility proof).
- Reviewed confirmation live event, revision, document bytes, revocation and
  project ownership → reviewed/history controls.
- Rehashed revision/chain/listening/note/schema/candidate changes → history matrix.

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery --maxWorkers=2`
→ 3 files / 48 tests pass, including 42 evidence/history tests.
`npm run build` → TypeScript noEmit pass, exit 0.
Public surface: `src/timeline/boundary-contract-validation.ts` returns portable
compatibility only; does not authorize cuts or do I/O. Full guard/eligibility,
CAS/atomic writes/restart/contained preview and two-pass/launch revalidation
remain 3.3/4.1–4.4/6.2. No runtime/old schema reader/default was replaced.

Ledger delta: ICL-1/2/5 and PIL-45/46/49 gain this scoped proof, remain In progress
with exact later owners. No Closed/Deferred transition; no new external tool,
configuration, model/runtime identity or setup obligation. Existing ICL-3/PIL-47
still owns real missing/invalid/offline/tool/preview-storage proof.

### Task 2.3 detector-limit audit correction

The public-surface resweep found that the staged binding named the policy but
omitted its concrete detector limits. Added a public adversarial test with changed
limits and recomputed binding/envelope hashes: 1 failed / 42 passed because the
portable validator incorrectly returned compatible. Added required `limits` to
BoundarySourceBinding and exact current-limit comparison. Focused change suite
then passed 3 files / 49 tests (43 evidence/history). Type build exposed that the
negative fixture supplied an impossible literal-typed limit; explicitly cast the
untrusted negative fixture rather than weakening the production contract.
`npm run build` then passed, exit 0. No active consumer/default changed. This
completes the same source/policy compatibility behavior family and strengthens
the approved binding contract; no threshold or policy choice changed.

## Phase gate execution environment

Initial `npm test -- --maxWorkers=2` redirected to
`/tmp/acoustic-phase1-full-suite.log` encountered existing producer-process tests
with `Unexpected end of JSON input`: sandboxed child commands returned empty
stdout. This was not a behavior RED or a passing gate. Diagnosed against
`tests/23_repair-render-package-input-preparation/helpers/persisted-package.ts` /
`scripts/render-package-visuals.mjs`; no producer application code was changed.
Escalated focused command:
`./node_modules/.bin/vitest run tests/23_repair-render-package-input-preparation/persisted-package-integration.test.ts --maxWorkers=2`
→ 1 file / 2 tests pass outside sandbox (30.68 s). Stopped sandbox suite with
Ctrl-C (exit 130) and reran the required full gate outside sandbox as
`npm test -- --maxWorkers=2 > /tmp/acoustic-phase1-full-suite-unrestricted.log 2>&1`.
Final gate result is recorded separately; the interrupted attempt proves no
closure. All fixture projects are disposable existing test roots under /tmp;
no operator project was edited and no standalone app/browser was started here.

## Phase gate

2026-11-08, Phase 1 Sections 1–2 complete, 6/6 in phase and 6/22 overall.
Branch: improve-acoustic-boundary-recovery; schema: spec-driven.

Executed required final checks:
- `npm test -- --maxWorkers=2 > /tmp/acoustic-phase1-full-suite-unrestricted.log 2>&1` outside sandbox → exit 0; 434 files passed / 6 opt-in files skipped (440 total), 3,451 tests passed / 8 opt-in tests skipped (3,459 total), 430.15 seconds. Includes the final 43-test evidence/history matrix after detector-limit correction. The skipped opt-in browser/render/model scenarios are not claimed as delivered runtime proof.
- `npm run build` after full suite → TypeScript noEmit pass, exit 0.
- `openspec validate improve-acoustic-boundary-recovery --strict` → valid, exit 0.
- `git diff --check` → pass.
- `python3 openspec/changes/improve-acoustic-boundary-recovery/evidence/audit-baseline.py` → 54 canonical requirements, 4 modified / 50 retained, all 18 existing scenario names retained, 21 added; no canonical sync. Limits remain 60,000 ms reads / 5,000 ms discovery.

Focused task proof: 49 tests in tests/35 plus the startup 37-test acoustic
selection and 3 Python native-bound tests. Actual-model evaluation remains
[task 1.3](#task-13), with its empty family list and explicit listening/corpus
limitations; no new inference/listening or runtime cut acceptance claimed.

Mandatory [public-surface/dependency/configuration/closure sweep](phase-1-public-contract-audit.md)
complete: all new discriminants, literal paths, versions, injected seams and
non-self-enforcing conventions enumerated. No formal blocked-by change or newly
unexposed prerequisite. Consumed numeric/caption/original-support authority
remains explicit; startup/HTTP/client/preview/storage/worker readers are still
owned by 4.1–4.4, mounted UI Section 5, full production/setup proof Section 6.
No new model/provider/credential/env/port/feature flag. Missing/invalid/offline/
permission/setup proof stays Open at ICL-3/PIL-47 under 3.4/4.1/6.1.

Ledger re-read/count/cross-check: project 56 Closed / 3 Deferred / 4 In progress /
1 Open (64 indexed IDs); local 4 In progress / 2 Open. All five reciprocal links,
project index and record/local statuses agree. Only ICL-2/PIL-46 changed status
(Open → In progress); no Closed/Deferred transitions. ICL-1/2/4/5 carry boundary
implementation to exact owners; ICL-3 setup and ICL-6 final merge stay Open.
Existing unrelated PIL-6/36/37 deferrals are not consumed or modified.
No completed runtime capability is blocked by an unowned record: none was
claimed in Phase 1. Task 6.4 retains whole-change integration closure.

No design divergence from approved seams or evaluation fallback. Exact new
versions/fields were delegated to Section 2. Active source writers/defaults,
canonical specs, archive execution history, operator projects and frozen packages
are unchanged. Existing test fixture cleanup owns its disposable /tmp projects;
no standalone server/browser or generated repository smoke artifacts remain.

The prior section handoff is preserved below before atomic replacement. Current
handoff required/supporting links and source symbols were verified; evidence
files cannot select a resume phase. Next phase is Sections 3–4 (8 tasks), starting
3.1, with a new phase-start interface checkpoint; no Phase 2 task was begun.

## Superseded section-1 handoff

Historical incomplete Phase 1 section boundary; superseded by the verified
Phase 1 handoff. Complete content preserved, with relative links rebased.

<!-- MID-PHASE-HANDOFF:1 -->
# Phase 1 Section Handoff — INCOMPLETE

> User-selected section-boundary handoff. Resume Phase 1; this is not phase completion.

**Change/schema/branch:** `improve-acoustic-boundary-recovery` / `spec-driven` / `improve-acoustic-boundary-recovery`
**Trigger:** Section 1 completed; recommendation: fresh session for the remaining major evidence/review seams; user chose “ok create the handoff”.
**Boundary assessment:** Substantial planning/source/ledger/audio context loaded; no platform context meter available. Section 2 has three tasks with persisted versions, cross-language evidence, service/command/HTTP/client and revision/history/security contracts. Recoverability is high because policy, measurements, interface approval, verification and next task are durable.
**Progress:** 3/22 overall · Phase 1: 3/6.
**Completed section:** 1. Baseline and acoustic policy evaluation.
**Next section:** 2. Evidence and recovery contracts (tasks 2.1–2.3).
**Last completed task:** 1.3 — evaluated and froze contextual acceptance policy, limits, reference version and counterexamples.
**Next task:** 2.1 — define versioned evidence/diagnostic contracts from current acoustic schema 2/algorithm 3, pacing schema/algorithm 3 and reconciliation schema 3/algorithm 4.
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.
**Build check:** `npm run build`; selected in the approved interface checkpoint, passed in task 1.3. [Approval](../evidence/phase-1.md#approved-scope-and-interfaces), [executed check](../evidence/phase-1.md#task-13).

## Focused verification

- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/baseline-characterization.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2` → 3 files / 37 tests pass at handoff.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p test_source_join_baseline.py` → 3 tests pass at handoff; no model inference.
- `openspec validate improve-acoustic-boundary-recovery --strict` and `git diff --check` → pass at handoff.
- Actual-model command and 8-case / 16-crop result are retained in [task 1.3 evidence](../evidence/phase-1.md#task-13); not rerun for a documentation-only handoff.

## RED/GREEN evidence since previous handoff

All three completed tasks are exploratory/design, not runtime behavior changes.
No artificial behavior RED was created. Characterizations preserve existing
rejection rather than asserting contextual acceptance. See [task 1.1](../evidence/phase-1.md#task-11),
[task 1.2](../evidence/phase-1.md#task-12), [task 1.3](../evidence/phase-1.md#task-13)
for classification, skipped-RED risk, acceptance-to-proof maps and exact commands.
Behavior-bearing validators or runtime changes in Section 2 still require their
own public-interface RED; a contract label cannot hide new validation behavior.

## Changed public surfaces and carried decisions

- **No production public surface changed.** Section 1 added portable tests,
  evaluation/audit scripts and durable planning/evidence. No canonical spec,
  archived history, operator project or production code was rewritten.
- Existing Phase 1 approval remains binding: separate strict/contextual/operator-reviewed
  evidence; shared source-bound DTOs and injected media/provider/storage seams;
  `readBoundaryReview`, `confirmBoundaryReview`, `revokeBoundaryReview`; typed commands,
  GET/POST/DELETE `/api/projects/:projectId/narration/boundaries/:boundaryId/review`,
  bounded GET `.../:boundaryId/audio`; expected binding/revision, eligible candidate
  IDs, explicit listening/note, server revalidation and immutable decision history.
  Runtime wiring is tasks 4.1–4.4, UI Section 5, complete production proof Section 6.
- Exact new production versions, discriminants and fields are **not selected yet**;
  task 2.1 owns them. `contextual-boundary-v1` is an evaluation-policy identity,
  not a new acoustic evidence schema or a runtime feature flag.
- **No new automatic contextual family qualified.** The frozen policy has an
  empty `qualifiedAutomaticFamilies` list. Preserve strict PCM and existing
  complete-word refinement. Weak-interior families remain unresolved/review-only
  until a revised policy has independent positive/negative endpoint proof.
  Do not implement “ignore interior scores” or infer safety from first/last scores.
- The corpus has one historical synthesized voice; no independently listened
  phoneme labels or actual accented-name endpoint audio. Safe control retains
  both complete source WAV payloads with added digital silence. Negative
  perturbations are explicitly synthetic, not natural quiet-consonant recordings.
- Preserve all ten current acoustic limits, shared `english-acoustic-nfkd-v1`,
  complete numeric authority, approved spelling and original measured IDs/support.
  The worker already intersects ≤25 ms + 1e-7 s; it currently omits original
  pre-intersection support, which tasks 2.1/3.2 must address without raw timing edits.
- Preserve sample coverage/coordinated successor activation and immutable frozen
  packages. Review cannot bypass detected speech, weak endpoints, crop disagreement,
  ambiguous ownership, unsupported text, missing tools or stale bindings.
- Readiness remains read-only, 60,000 ms with discovery ≤5,000 ms/remaining budget,
  two fresh passes/final barriers, actual document/source bytes and independent
  launch validation. No inference/repair/review writes during inspection. Explicit
  acoustic/preview execution limits remain separate. Preserve combined single
  Render/Outputs inspection, saved-action ownership and existing narration/numeric recovery.
- `render-readiness-timeout` is now archived; earlier planning statements that it
  remains active are stale. Current design and baseline comparison correct this;
  archived execution evidence is unchanged.

## Required context

- [Tasks and phase plan](../tasks.md): approved three-phase plan and exact next work.
- [Proposal](../proposal.md), [design](../design.md), including Phase 1 evaluation decision:
  complete problem, invariants, approved seams and evaluated fallback.
- Complete [timeline delta](../specs/production-timeline/spec.md) and
  [shell delta](../specs/local-frontend-backend-shell/spec.md): all relevant scenarios.
- Complete canonical [timeline capability](../../../specs/production-timeline/spec.md)
  and [shell capability](../../../specs/local-frontend-backend-shell/spec.md): retain
  shipped numeric/caption/pacing/readiness behavior when defining new contracts.
- [Policy rationale/table](../evidence/contextual-policy.md),
  [policy data](../evidence/contextual-policy.json), and
  [audio report](../evidence/audio-evaluation.json): frozen limits/qualification and
  exact measurement/label limitations; read before authoring acceptance contracts.
- [Baseline inventory](../evidence/baseline-inventory.md) and
  [canonical comparison](../evidence/baseline-comparison.md): current source seams,
  immutable-support/version constraints and the precise weak-character delta.
- [Current change ledger](../integration-ledger.md), [project active index](../../../../planning/integration-ledger.md)
  and relevant PIL-45–49 records: exact remaining ownership. Resolve archived
  prerequisite records only as required by the shared-schema protocol.
- [Approved approach](../evidence/phase-1.md#approved-scope-and-interfaces): reuse
  this Phase 1 approval unless a material interface choice changes.
- Cross-check actual source before defining contracts: `src/timeline/scene-acoustic-boundaries.ts`,
  `scene-speech-edge-provider.ts`, `speech-edge-contexts.ts`, `scene-pacing-plan.ts`,
  `production-timeline-service.ts`, `numeric-reference-authority.ts`,
  `timeline-acoustic-reference-groups.ts`; `scripts/acoustic_boundary_worker.py`;
  `src/narration/script-word-reconciliation-v4.ts`; existing numeric review/preview
  DTO/service/command/route/storage conventions and worker-safe inspection readers.

## Supporting evidence

- [Startup ledger reconciliation](../evidence/phase-1.md#startup-integration-audit):
  index-derived counts, ownership, reciprocal links and no formal blocked-by metadata.
- [Task 1.1](../evidence/phase-1.md#task-11): accented references, 13 ms/window negatives,
  weak interior outgoing/incoming public planner controls, unchanged inputs.
- [Task 1.2](../evidence/phase-1.md#task-12) and
  [comparison hashes/results](../evidence/baseline-comparison.json): 54 canonical
  requirements, four modified, all 18 prior scenario names retained, 21 added.
- [Task 1.3](../evidence/phase-1.md#task-13): actual pinned identities/crops, exact source
  preservation, empty automatic-family qualification, policy/source limit check and build.
- [Handoff verification](../evidence/phase-1.md#section-1-handoff-verification): user
  choice, focused rerun, build continuity, links and incomplete-phase status.

## Integration ledger state

Project: 56 Closed / 3 Deferred / 3 In progress / 2 Open (64 IDs).
Local: 3 In progress / 3 Open. No Closed/Deferred transition this session.

| Record | Status | Remaining owner |
|---|---|---|
| ICL-1 / PIL-45 | In progress | Evidence/reference contracts and runtime safety, tasks 2–3 and 6.3. |
| ICL-2 / PIL-46 | Open | Review/preview service/storage/runtime/read-only consumers, tasks 2, 4 and 6. |
| ICL-3 / PIL-47 | Open | Pinned setup, tools, storage/cancellation failures, tasks 3.4/4.1/6.1. |
| ICL-4 / PIL-48 | In progress | Mounted review, distinct diagnostics, exact saved-action ownership, Sections 5–6. |
| ICL-5 / PIL-49 | In progress | Current caption/numeric/original-source consumers, tasks 2.1/3.1/4.4/6.2. |
| ICL-6 | Open | Actual implementation/canonical-delta merge resweep, task 6.4; baseline comparison passed. |

Project Deferred PIL-6/36/37 are unrelated future handoff/video/screenshot-byte
capabilities; they are neither new acoustic owners nor blockers. Existing
upstream closure does not prove the new review or contextual runtime paths.

## Unresolved obligations

All Section 2 contracts and Sections 3–6 runtime/UI/end-to-end work remain.
Actual review eligibility, persistence, default startup/command/HTTP/client/UI,
read-only freshness, clean-machine setup and listening/final gates are unverified.
No automatic weak-interior family may be enabled from this evidence alone.

**Resume:** Clear context → `$openspec-apply-change improve-acoustic-boundary-recovery`
(equivalent workflow alias: `/opsx:apply improve-acoustic-boundary-recovery`).
Read required context, cross-check code/ledgers and rerun focused verification,
then resume the same Phase 1 at task 2.1 under its existing interface approval.
<!-- END-MID-PHASE-HANDOFF:1 -->


## Superseded Phase 1 handoff at task 3.2 boundary

Historical completed-Phase-1 handoff, superseded by the user-selected Phase 2
task-boundary handoff after task 3.2. Complete content follows; relative Markdown
links are rebased from the change root into this evidence directory.

<!-- HISTORICAL-PHASE-HANDOFF:1 -->
# Phase 1 Handoff — Sections 1–2 complete

**Change/schema/branch:** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery
**Progress:** 6/22 overall · Phase 1: 6/6.
**Gate:** 3,451 tests pass / 8 opt-in skipped; TypeScript build, baseline comparison, strict OpenSpec and diff checks pass. [Executed evidence](phase-1.md#phase-gate).
**Build check:** `npm run build` (approved and carried unchanged).
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.

## Decisions carried forward

- Staged acoustic evidence schema 3 / algorithm 4; pacing schema 4 / algorithm 4;
  review document schema 1. Active acoustic 2/3 and pacing 3/3 readers/writers are
  unchanged. Deploy version-aware readers before writers in Phase 2. Preserve
  current reconciliation 3/4 and actual historical versions; no relabeling.
- `BoundarySourceBinding` includes full source/raw/reconciliation/reference and
  original-group authority, exact model/runtime, policy and all ten concrete
  unchanged limits. Pause/lead-in tuning is excluded. Original/intersected model
  support is audited separately; native overrun remains <=25 ms + 1e-7 s.
- `contextual-boundary-v1` qualifies **zero new automatic families**. Preserve
  strict aligned PCM and strict complete-word refinement. Review may resolve
  lexical uncertainty only after independent hard endpoint/anchor/crop/native
  quiet/ownership/displacement/order/coverage checks. Current worker lacks that
  independent endpoint/anchor proof; do not fabricate eligibility from word means
  or first/last scores. Corpus/listening limitations remain binding.
- `inspectBoundaryEvidenceContract` and `inspectBoundaryReviewDocument` validate
  portable compatibility/history only. `compatible` never authorizes a cut.
  Current binding and actual document-byte hash must come from independent reads.
- Review operations are declarations, not delivered runtime: readBoundaryReview,
  confirmBoundaryReview, revokeBoundaryReview, readBoundaryAudio; command
  read/confirm/revoke/preview; GET/POST/DELETE review and bounded GET audio.
  Shared DTOs require expected binding/revision, server-owned candidate/preview,
  listening/note and actor; no arbitrary paths, coordinates or force flag.
- Review storage is `artifacts/production-timeline/boundary-reviews.json`,
  project-wide revision with hash-chained immutable confirm/revoke history,
  CAS on actual prior document bytes plus source revalidation before atomic commit.
  Saving acknowledges exact project/boundary/binding/revision independently of
  readiness and never activates timeline/media/captions. Normal generation owns
  coordinated successor publication and immutable frozen packages.
- Preserve read-only inspection workers, actual byte checks in both fresh passes
  and final barriers, operation-local reuse and independent enqueue/launch checks.
  No inference, initialization, journal repair or review writes in inspection.
  Reads remain 60,000 ms; discovery <=5,000 ms/remaining budget; explicit model/
  preview/render limits are separate, with cancellation/admission through cleanup.
- Preserve single Render/Outputs inspection, exact saved-action ownership,
  stale-script → audio, old numeric timing → timing-generation recovery and
  optional versus required pronunciation labels. Review supplements those paths.

## Patterns and approved contracts

[Recovery contracts](recovery-contracts.md) define mandatory exact
binding/support/transport/eligibility/storage conventions. The
[public contract audit](phase-1-public-contract-audit.md) contains every
new discriminant/status/literal, source surface and exact later owner; read it
before extending these seams. Inject current sources, explicit acoustic/media,
storage, clock/IDs; keep worker-safe read adapters separate from executors.
Direct-import type surfaces are staged; task 4.3 owns package exports, actual
service/factory/default startup, command dispatch, Fastify routes and API client.

**Design divergence:** none from the approved interfaces or evaluated fallback;
no newly qualified automatic path or runtime completion claim.

## Next phase

Phase 2 covers Sections 3–4 — Automatic verification/source safety and Review
persistence/runtime reachability (8 tasks). First task **3.1**: shared versioned
model-reference request/expected/cache encoding preserving captions/original IDs
and exact unsupported reference recovery. Do not begin before the normal new
phase interface checkpoint. Phase 1 approval does not waive that checkpoint.

Focused checks for resumption:
- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2` — portable policy/contracts and unchanged acoustic baseline.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p test_source_join_baseline.py` — bounded native support, no inference.
- Full-suite producer subprocess tests require execution outside the restricted
  sandbox; [diagnosis and successful rerun](phase-1.md#phase-gate-execution-environment).

## Required context

- [Tasks/phase plan](../tasks.md), [proposal](../proposal.md), complete [design](../design.md).
- Complete [timeline delta](../specs/production-timeline/spec.md), [shell delta](../specs/local-frontend-backend-shell/spec.md), canonical [timeline](../../../specs/production-timeline/spec.md) and [shell](../../../specs/local-frontend-backend-shell/spec.md) capabilities.
- Complete [recovery contracts](recovery-contracts.md) and [public contract audit](phase-1-public-contract-audit.md): all fields, full unions, literal values, constraints and owners.
- Actual staged surfaces: `src/shared/acoustic-boundary-contracts.ts`,
  `src/shared/boundary-review-contracts.ts`, `src/timeline/review-aware-pacing-contract.ts`,
  `src/timeline/boundary-review-service-contract.ts`,
  `src/entrypoint/boundary-review-command-contract.ts`,
  `src/timeline/boundary-contract-validation.ts`. Cross-check before consuming.
- [Frozen policy/table](contextual-policy.md), [policy data](contextual-policy.json), [actual-audio report](audio-evaluation.json): empty qualification and exact empirical limitations.
- [Inventory](baseline-inventory.md), [canonical comparison](baseline-comparison.md): current encoder/provider/worker/pacing/readiness/source ownership.
- [Change ledger](../integration-ledger.md), [project active index](../../../../planning/integration-ledger.md), relevant PIL-45–49; shared schema via apply skill.

## Supporting evidence

- [Resume checks](phase-1.md#section-2-resume) and [Phase 1 approval](phase-1.md#approved-scope-and-interfaces).
- [Task 2.1](phase-1.md#task-21), [2.2](phase-1.md#task-22), [2.3](phase-1.md#task-23), [detector-limit correction](phase-1.md#task-23-detector-limit-audit-correction).
- [Task 1.3 evaluation](phase-1.md#task-13): eight actual-audio cases / sixteen worker crops, no new automatic family, no independently listened endpoint labels.
- [Phase gate](phase-1.md#phase-gate) and [superseded section handoff](phase-1.md#superseded-section-1-handoff).

## Integration closure

Project 56 Closed / 3 Deferred / 4 In progress / 1 Open (64 IDs); local 4 In
progress / 2 Open. No new Closed/Deferred record. ICL-2/PIL-46 advanced Open →
In progress for contracts only. ICL-1/PIL-45: actual encoder/model/cut proof
3.1–3.4/6.3; ICL-2/PIL-46: preview/storage/public wiring/worker freshness
4.1–4.4/6.2–6.4; ICL-3/PIL-47 Open: setup/tool/permission/cancellation proof
3.4/4.1/6.1; ICL-4/PIL-48: mounted review/diagnostics/action ownership Sections
5–6; ICL-5/PIL-49: actual corrected-caption/numeric/original-source consumers
3.1/4.4/6.2; ICL-6 Open: implementation/canonical delta merge task 6.4.
Unrelated Deferred PIL-6/36/37 retain named handoff/video/screenshot triggers.
All completed runtime-facing tasks are boundary implementation, with exact
later owners; no new review or contextual runtime capability is delivered yet.

**Resume:** Clear context, then `$openspec-apply-change improve-acoustic-boundary-recovery`.
<!-- END-HISTORICAL-PHASE-HANDOFF:1 -->
