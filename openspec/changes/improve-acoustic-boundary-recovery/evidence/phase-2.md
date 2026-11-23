# Phase 2 evidence

## Task 4.5 editorial interval decision pending

Resumed on `improve-acoustic-boundary-recovery-2` with explicit branch approval.
Task 4.5 is behavior work with a runtime-capability target. At this investigation
it was pending at 16/25 overall and 10/11 in Phase 2. The existing review,
contract and runtime baseline passed the handoff check:

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/reviewed-readiness.test.ts tests/35_improve-acoustic-boundary-recovery/recovery-v2-contract.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts --maxWorkers=2`
→ exit 0, 3 files and 102 tests passed before implementation.

The [approved recovery policy](../recovery-policy-revision.md#versioned-outcomes-visual-timing-and-production-consumers)
requires continuous original playback and a visual-only switch for an omitted
pause. The [approved accounting decision](task-44-editorial-accounting-plan.md)
preserves explicitly requested editorial intervals at verified or reviewed
splits. The public typed `generate` command in `src/entrypoint/timeline-command.ts`
accepts `nonSpeech` with scene anchors. `scene-pacing-planner.ts` places these
intervals at the same native cut used by the pause policy, and
`pacing-validation.ts` independently requires that evidenced placement. The
Narration HTTP generation route supplies an empty `nonSpeech` list.

The missing contract is what generation should do when an explicit editorial
pause or transition is anchored to a boundary whose insertion point cannot be
verified or confirmed. Keeping it in place needs cut authority. Dropping or
moving it changes the explicit request. Neither action is authorized by the
current omission contract.

**Approved policy:** the user replied “ok add the rule”. When a named boundary has an explicit editorial
interval and no safe insertion, return an actionable placement blocker identifying
the interval and boundary, and preserve the prior active successor. Allow the
caller to remove or re-anchor the interval explicitly, or obtain eligible
listening confirmation when available. Ordinary omission continues for otherwise
valid boundaries without an explicit interval. Existing trailing placement still
applies when the caller explicitly requests trailing editorial time. The change
spec and recovery policy now record the approved behavior.

ICL-2/PIL-46 own runtime behavior, and ICL-6 owns canonical compatibility.
The shared ledger schema is
`/home/miika/project-skills/.claude/shared/ledger-schema.md`. The project index
has 56 Closed, 3 Deferred and 5 In progress. The change ledger has 5 In progress
and 1 Open. No declared blocking change or new configuration was identified.

## Task 4.5 runtime verification

Behavior, runtime capability. Current source-valid boundaries try automatic
verification, then current listening authority. An eligible unsaved/revoked
review or a bounded native window without an eligible point can produce an
omission. Invalid native/source/semantic authority, corrupt review storage,
invalid setup and resource/cancellation failures still block. An explicit
editorial interval at an omitted boundary returns `invalid-span-order` with
the span and both scene IDs. This is a request error, so it neither replaces
the active timeline nor writes a durable pacing blocker against that timeline.

- Public RED ran `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/reviewed-readiness.test.ts -t 'blocks an explicit' --maxWorkers=2`.
  One test failed at the expected placement issue: the service returned a
  generic saved-review failure without `spanId` or recovery for the interval.
  The next run isolated scene/section coverage, which had required a separate
  audio span for each scene. The validated caption map now proves both scene
  links when one unchanged PCM range crosses a visual-only switch.
- `reviewed-readiness.test.ts` verifies failed explicit placement preserves the
  prior successor, successful regeneration after removal, all-omitted one- and
  two-source playback with exact native samples, original midpoint visibility,
  captions for both scenes, forged insertion rejection, stale source bytes,
  unavailable runtime and corrupt review storage. Existing reviewed source and
  saved-document invalidation/read-only cases remain in the same suite. All
  eight tests passed in 7.41 seconds during the unrestricted phase run. The
  existing `pacing-service-runtime.test.ts` also passed all 18 cases.
- `NODE_ENV=test node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-45-omitted-runtime-smoke.mts`
  exited 0 with local process/socket access. Default production startup produced
  one omission and ten automatic boundaries, with two controlled acoustic
  executions across both generation requests and zero during reads. The
  explicit placement blocker preserved the active timeline byte-for-byte.
  Every materialized original-source sample matched, and package import,
  approval and independent worker readiness succeeded after restart for a
  package with 16 frozen members. The two earlier invocations exposed a probe
  wiring error and a durable placement blocker. The probe uses the assembled
  timeline service, and the placement failure now uses the request-error path.
- `npm run build`, `openspec validate improve-acoustic-boundary-recovery --strict`
  and `git diff --check` exited 0. Actual difficult-case listening/render and mounted presentation remain
  Sections 5 and 6. No new external/configuration requirement or automatic
  cut family. Original and materialized media, timing and review authority
  continue through existing registered-source, publication and worker checks.

## Phase 2 public surface and integration audit

- Current backend and worker both call `productionScenePacingPolicy` and build the
  same registered-source, timeline and saved-document readers. The worker's
  permitted use is read-only. Explicit generation controls model execution,
  materialization and activation. The package producer reads the same timeline
  runtime, and enqueue and pre-command validation retain independent freshness
  checks. The existing renderer/worker/workflow inspection budget is 60,000 ms
  and discovery is at most 5,000 ms. [Startup](../../../../src/backend/start.ts).
  [Inspection readers](../../../../src/render/production-inspection-readers.ts).
  [Package producer](../../../../src/entrypoint/render-package-visual-command.ts).
- Public generation uses pacing schema/algorithm **5/5**, acceptance policy
  `boundary-recovery-v2`, cut evidence **4/5**, worker measurements **2/3**, and
  current reconciliation **3/4** with original measured support. The legacy
  policies, evidence and portable history retain their literal versions.
  Outcome values are `automatic`, `operator-reviewed`, `pause-omitted`. Cut
  methods are `aligned-quiet`, `ctc-refined`, `automatic-contextual`,
  `operator-reviewed`. `automatic-contextual` remains unqualified. Omission
  reasons are `lexical-uncertainty`, `weak-endpoint-support`, `crop-disagreement`,
  `detected-speech`, `ambiguous-quiet-intervals`, `excessive-displacement`,
  `no-quiet-interval`, `review-unconfirmed`, `review-declined`. The diagnostic
  values are `runtime-unavailable`, `unsupported-reference`,
  `invalid-measurements`, `lexical-uncertainty`, `weak-endpoint-support`,
  `crop-disagreement`, `detected-speech`, `no-quiet-interval`,
  `ambiguous-quiet-intervals`, `invalid-ownership`, `excessive-displacement`,
  `invalid-source-coverage`, `stale-review`, `unsupported-evidence`,
  `storage-failed`, and `preview-unavailable`. Diagnostic owners use `outgoing`
  and `incoming`. Portable inspections distinguish `compatible` and `regeneration-required`
  with `unsupported-evidence`, `stale-binding`, `invalid-evidence`,
  `unqualified-contextual-family` or `stale-review`.
  [Acoustic contract](../../../../src/shared/acoustic-boundary-contracts.ts).
  [Portable validator](../../../../src/timeline/boundary-contract-validation.ts).
- Saved review history uses schema **2**, with `confirm` and `revoke` actions
  and decision projections `saved`, `stale`, `revoked`. Review result statuses
  are `ready`, `blocked`, `saved`, `revoked`, `preview`. Blocked reasons are
  `invalid-request`, `not-found`, `conflict`, `unavailable`, `domain`,
  `cancelled`. Playback kinds are `original` and `proposed-pause`. Confirmation
  requires `previewPairId`, current binding/revision, `candidateId`, listening
  acknowledgment, actor and note. Audio accepts `previewId` and
  `expectedBindingHash` for a server-owned excerpt. Saved mutations acknowledge
  the exact identity and return `nextAction: "generate-timeline"`. There is no
  decline mutation. History path is
  `artifacts/production-timeline/boundary-reviews.json`. Routes are GET/POST/DELETE
  `/api/projects/:projectId/narration/boundaries/:boundaryId/review` and GET
  `/api/projects/:projectId/narration/boundaries/:boundaryId/audio`. The scriptable
  command discriminants are `read`, `confirm`, `revoke`, `preview`.
  [Shared review contract](../../../../src/shared/boundary-review-contracts.ts).
  [Route registration](../../../../src/backend/boundary-review-routes.ts).
  [Command contract](../../../../src/entrypoint/boundary-review-command-contract.ts).
  [Client](../../../../src/frontend/api-client.ts).
- Consumers use `pacing.boundaries[].recovery` for exact typed authority and
  warning identity. Omission keeps `original`, policy target and zero
  `insertedFrames`, without a cut, a quiet duration or an inserted silence ID.
  Use `sceneVisibility` for the visual clock and `captionMappings` for scene
  ownership even when one audio range spans several scenes. Use source ranges
  for audio coverage. Count natural, approved editorial and policy top-up
  independently for verified/reviewed outcomes. Failed placement of a specific
  editorial interval is `invalid-span-order` with the exact `spanId`; it must
  remain a request error. Both clarifications are in the approved policy and the
  editorial accounting decision. No further Phase 2 design divergence identified.
  [Pacing contract](../../../../src/timeline/review-aware-pacing-contract.ts).
  [Timeline validation](../../../../src/timeline/timeline-coverage.ts).
- No declared `blocked-by` dependency or newly required setting, credential,
  provider, executable, port or migration. The phase consumes current caption
  and numeric raw/approved support, pinned Python/ONNX model configuration and
  FFmpeg/FFprobe, independent authority reads and bounded project storage.
  Controlled missing runtime/invalid media/corrupt storage fail closed through
  explicit generation, and task 3.4 verified the installed worker and tools.
  ICL-3/PIL-47 retains fresh/offline/permissions and operator setup proof in 6.1.
  Phase 3 owns mounted review/diagnostics (5.1–5.4, ICL-4/PIL-48), actual source
  and render acceptance (6.2–6.3, ICL-1/2/5 and PIL-45/46/49), and canonical
  closure (6.4, ICL-6). Reviewed saves are durable authority only and activate
  no timeline. No project or change records qualify for closure at this phase.
  [Dependency and configuration audit](../planning-audit.md).

## Phase 2 gate investigation

`npm test -- --maxWorkers=2` with local subprocess/socket access completed in
970.17 seconds, exit 1: 442 files passed, 5 failed, 6 skipped; 3,703 tests passed,
6 failed, 8 skipped. All task 4.5 runtime and portable coverage tests passed.
The gate failures were three aggregate package timeouts (40 s in
`persisted-package-integration.test.ts`, 60 s in `package-image-lifecycle.test.ts`,
40 s in `package-image-inputs.test.ts`), one Narration tab wait in
`refresh-history.test.tsx`, and two mounted `pacing-shell.test.tsx` assertions
(initial workflow status region and expected scene-specific diagnostic).
Raw supplementary log: `/tmp/video-creator-task45-full.log`.

The five failing files were rerun with
`npm test -- tests/23_repair-render-package-input-preparation/persisted-package-integration.test.ts tests/27_scene-image-intake/package-image-lifecycle.test.ts tests/27_scene-image-intake/package-image-inputs.test.ts tests/29_add-natural-scene-pauses/pacing-shell.test.tsx tests/30_improve-caption-boundary-reconciliation/refresh-history.test.tsx --maxWorkers=1`
in 200.18 seconds. The shared-image package inputs and caption refresh history
cases passed. Both aggregate package timeouts and both mounted pacing shell
failures recurred. All runs used local subprocess/socket access.

An unchanged `git archive 43416cb` in a disposable workspace, linked to the
same local dependencies and pinned Python environment, ran
`npm test -- tests/23_repair-render-package-input-preparation/persisted-package-integration.test.ts tests/27_scene-image-intake/package-image-lifecycle.test.ts tests/29_add-natural-scene-pauses/pacing-shell.test.tsx --maxWorkers=1`.
Exit 1 in 155.45 seconds, 2 tests passed and 3 failed. Both aggregate package
timeouts and the first mounted test's Narration status-panel wait reproduced
on the unchanged commit. The second mounted test passed on the old behavior.

The old second mounted test expected the first uncertain pause to be a hard
blocker. The updated fixture now explicitly makes the pinned model unavailable
at that first boundary, retaining the scene-specific hard-blocker/restart/retry
and corrected-alignment assertions. `npm test -- tests/29_add-natural-scene-pauses/pacing-shell.test.tsx -t 'retains scene-specific failure' --maxWorkers=1`
exited 0, one test passed and one was outside the selector, 17.49 seconds.
No runtime behavior or timeout was changed for the three reproduced baseline
failures. Phase 2 owns re-establishing a green whole-suite gate before Phase 3.

### Targeted rerun with longer test limits

The user authorized more generous test limits to distinguish timeout failures
from logic failures. The three selected cases now have 240-second overall
limits. The mounted Narration case also allows 30 seconds for asynchronous
readiness and navigation assertions. Application deadlines and existing test
assertions stayed the same.

`npm test -- tests/23_repair-render-package-input-preparation/persisted-package-integration.test.ts tests/27_scene-image-intake/package-image-lifecycle.test.ts tests/29_add-natural-scene-pauses/pacing-shell.test.tsx -t 'records every authorized graphic|binds selected imports to pinned images|shows effective policy and mapped production exports' --maxWorkers=1`
with local subprocess/socket access exited 0 in 147.79 seconds. All three
selected cases passed, and two other cases were outside the selector.
Package import after restart took 58.24 seconds, image package lifecycle
took 62.35 seconds, and the mounted Narration workflow took 21.68 seconds.
Each exceeded its old overall time budget. The full regression suite has
yet to run with these test limits.

### Caption refresh history follow-up

The operator's full-suite rerun reported one remaining failure in
`refresh-history.test.tsx`, waiting for the mounted Narration workflow status
panel. The case had previously passed in the serial rerun. The test now uses
30-second asynchronous UI waits and a 240-second overall budget, retaining its
success/history, failed refresh, exact warning, and restart assertions.

`npm test -- tests/30_improve-caption-boundary-reconciliation/refresh-history.test.tsx tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx tests/29_add-natural-scene-pauses/pacing-shell.test.tsx --maxWorkers=2`
exited 0, 3 files and 4 tests passed in 41.24 seconds. The history case took
21.54 seconds. Build and `git diff --check` passed. Application behavior and
deadlines were unchanged. A full-suite rerun with the new history-test waits
remains pending.

## Phase 2 gate

- The user confirmed that their manual full-suite rerun passed with the updated
  wait limits, following the shared command `npm test -- --maxWorkers=2`.
  Exact pass/skip counts were not supplied. This supersedes the earlier
  failing full suite and interim targeted reruns as the regression gate result.
- `npm run build`, `openspec validate improve-acoustic-boundary-recovery --strict`
  and `git diff --check` exited 0. All 11 Phase 2 tasks are checked, leaving
  eight tasks for Phase 3.
- The [public surface and integration audit](#phase-2-public-surface-and-integration-audit)
  still applies. The timeout follow-ups changed test waits only. The project
  index and reciprocal PIL-45–49 links were rechecked. Project counts are
  56 Closed, 3 Deferred and 5 In progress. Local counts are 5 In progress and
  1 Open. Sections 5 and 6 retain their existing obligations and owners.

## Task 4.4 completion

Behavior, verified at runtime capability level. New production generation
requires current original timing and reconciliation. It applies verified
automatic boundaries first and consumes saved listening authority only when
the exact source-bound candidate and decision are current. Reviewed pacing
uses a distinct V5 outcome and keeps original measurement provenance intact.

- One- and two-source native planning, materialization and caption mapping,
  revocation, strict current-timing recovery and editorial silence accounting
  are covered by [the task resume and prior RED evidence](#task-44-resume-verification--2026-11-22)
  and [current-timing continuation](#task-44-current-timing-continuation--2026-11-10).
- `reviewed-readiness.test.ts` verifies same-pass reuse and fresh pass/final
  rechecks, actual review/source changes, no inference or authority writes,
  and hard storage recovery for malformed history. `pacing-service-runtime`
  verifies the normal startup policy and legacy recovery guidance.
- The [disposable default runtime probe](task-44-reviewed-runtime-smoke.mts)
  proves pause-only cache reuse, coordinated publication and both post-registration
  race rollbacks, real standalone package preparation/import/approval, worker
  domain readiness, combined/narrow blocking, and independent enqueue and
  pre-command validation. One reviewed and ten automatic boundaries, six model
  calls, no render command, and all 17 frozen members byte-identical. Model
  output, listening and external render-tool checks were controlled. Actual
  listening and rendering are Section 6 work.
- `npm test -- --maxWorkers=2` with socket/subprocess access exited 0 in
  711.64 seconds: **447 files passed / 6 skipped; 3,705 tests passed / 8 skipped**.
  The producer, source-clock substitution, placement/retry and persisted
  workflow assertions all ran successfully at their applicable limits.
  `npm run build` and strict OpenSpec validation passed. User-approved changes
  affect aggregate fixture limits only, with production inspection/discovery
  at 60/5 seconds.

Public seams carried forward are `productionScenePacingPolicy`, the V5
`ScenePacingPlan` union and its source/clock/readiness adapters, the backend
and worker's registered-source and saved-document readers, and the renderer's
existing independent start and launch validators. Runtime capability for
source-bound omitted outcomes is still owned by 4.5. ICL-1/2/5 and PIL-45/46/49
remain In progress for 4.5 and Section 6 acceptance. No new setup requirement,
blocker dependency or status transition. Project index and all five reciprocal
links were verified. The required task checkpoint precedes 4.5.

## Task 4.4 resume verification — 2026-11-22

The user authorized continuing on `improve-acoustic-boundary-recovery-2`.
The handoff draft is committed in `ea1bad0` on top of `53c01b0`; the existing
`apply-suggestions.md` edit is outside this task. Phase 2 remains 9/11, overall
15/25. The recorded Phase 2 interfaces and `npm run build` decision still apply.

The daemon interrupted the first focused rerun before a final result. The same
focused command from the handoff, with local subprocess/socket access, then
exited 0: **23 files / 389 tests**, 41.75 seconds.

`NODE_ENV=test node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-44-reviewed-runtime-smoke.mts`
with subprocess access reached the standalone visual producer and exited 1 with
`stale-pacing-policy`. The probe had retuned the disposable graph to 1.2 seconds;
the separate producer used the 1.0-second production default. The probe now
verifies stale policy and retuning in both directions and returns to the default
before standalone package preparation. It uses the renderer's actual shutdown
method and guarantees fixture cleanup if shutting down readers fails. This is a
fixture correction; policy/freshness semantics are unchanged.

The corrected probe then exited 0 with one reviewed and ten automatic
boundaries, six model-double calls total, successful package import/approval,
ready worker-domain inspection, stale timeline after an actual review-byte
change, blocked enqueue and failed pre-command validation with zero command
executions. Combined/narrow readiness blocked and 17 frozen members remained
byte-identical. Retuning in both directions reused the saved observations.
The model and listening were controlled and render tools were substituted.

The readiness audit found that malformed review history was surfaced as stale
regeneration advice. The public RED was:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/reviewed-readiness.test.ts -t 'hard failure' --maxWorkers=1`
→ exit 1, expected blocked storage failure, received stale with
`pacing-regeneration-required`. The timeline now preserves review diagnostics
and differentiates unavailable history from concurrent read conflicts. GREEN:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/reviewed-readiness.test.ts --maxWorkers=1`
→ exit 0, four tests, including malformed-history readiness/generation with
unchanged review bytes, active successor and inference count.

`npm run build` and `openspec validate improve-acoustic-boundary-recovery --strict`
both exited 0 after the storage classification fix. No declared blocking change
or introduced dependency/configuration was found. The project index has 64 IDs
(56 Closed, 3 Deferred, 5 In progress), and the local ledger has five In progress
and one Open. The reciprocal PIL-45–49 records retain their current owners.

The final expanded probe, using the same `NODE_ENV=test node --import tsx`
command above with subprocess access, exited 0. In both additional cases, a
change after real timeline registration (actual review-document bytes or
original WAV bytes) blocked publication and rolled back the active timeline,
caption and manifest bytes while preserving the changed authority. It also
verified the command builder actually ran before the independent pre-command
check stopped launch. All package, worker, enqueue, launch and frozen-member
assertions passed again with six model-double calls and zero render commands.
The full regression was started with `npm test -- --maxWorkers=2` and normal
subprocess/socket access. It timed out in seven standalone visual producer
cases (20 seconds), both source-clock substitution cases (30 seconds), and the
paced package placement case (60 seconds). The run was then stopped (exit 130)
to isolate failures without concurrent suite load. Task 4.4 remains unchecked.

`npm test -- tests/23_repair-render-package-input-preparation/render-package-visual-command.test.ts tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts -t 'fulfills sequential graphics|source-clock substitution of audio' --maxWorkers=1`
reproduced both timeouts (20 and 30 seconds) in isolation. The same command
passed both cases on a disposable copy of `53c01b0` (10.76 and 26.27 seconds).
Disposable public fixture profiling observed a current timeline-readiness call
at 909 ms versus 289 ms before task 4.4 and a graph creation at 7.13 versus 4.83
seconds. The current read trace showed four complete timeline input reads in one
ordinary readiness call. Blocker lookup and validation now use the same initial
validated inputs, followed by independent registered source and saved-review
rechecks. Publication no longer duplicates an input read already performed by
the registered-source adapter. The pass/final/enqueue/pre-command barriers and
native verification are retained. Reviewed readiness and pacing-service suites
passed together, 22 tests, after the initial reuse changes.

After the reuse fix, the isolated sequential graphics case passed in 16.39
seconds and the source-clock substitution case still hit its 30-second
aggregate fixture limit. The user authorized increasing aggregate test limits
where appropriate, prioritizing correctness. The affected visual producer
cases allow 60 seconds, the two full packaging/substitution cases 90 seconds,
and the placement/import/retry case 120 seconds. Production inspection and
discovery limits stay at 60 and 5 seconds, respectively, with the existing
assertions intact. The additional producer-inspection consolidation was
removed so authorization retains its existing fresh reads.

Final edited source passed `npm run build` and the expanded runtime probe
again, including two publication rollbacks, one reviewed plus ten automatic
boundaries, six model-double calls, blocked enqueue, blocked pre-command
launch and 17 unchanged frozen members. The full regression was restarted
with `npm test -- --maxWorkers=2` after adjusting the test budgets.

## Task 4.4 usage handoff — 2026-11-10

**User choice:** after reporting about 4% weekly usage remaining, the user asked
how close 4.4 was, clarified whether implementation/testing remained, then said
**“ok, do the handoff”**. Stop at this incomplete task boundary. Main code is
written in draft and partially verified; testing may still require code fixes.
4.4 is **not complete**, 4.5 and Phase 3 remain unstarted. Progress **15/25 overall /
Phase 2 9/11**, branch `improve-acoustic-boundary-recovery-2`, base commit `53c01b0`.
All current code/tests/artifacts are uncommitted and must be preserved.

### Current executed proof

After the last implementation changes, exact handoff-focused command:

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts tests/29_add-natural-scene-pauses/pacing-shell.test.tsx tests/29_add-natural-scene-pauses/pacing-coverage.test.ts tests/29_add-natural-scene-pauses/acoustic-startup.test.ts tests/34_render-readiness-timeout/preparation-reuse.test.ts tests/34_render-readiness-timeout/launch-freshness.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts --maxWorkers=2`

→ exit 0, **23 files / 389 tests**, **38.17 seconds**. Supplemental log
`/tmp/acoustic-44-handoff-focused.log`; durable command/counts here are sufficient.
`npm run build` → exit 0, TypeScript noEmit on current source/test files
(`/tmp/acoustic-44-handoff-build.log`). Build decision remains the unchanged
[approved `npm run build`](phase-1.md#approved-scope-and-interfaces).

The already-running isolated package command settled before handoff:
`./node_modules/.bin/vitest run tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts --maxWorkers=2`
with normal escalation for child-process fixtures → exit 0, **1 file / 4 tests**,
**76.10 seconds** (74.85 s test work). Individual cases: producer inspection 9.831 s,
registration recovery 7.532 s, source-audio substitution rejection 28.791 s,
source-caption substitution rejection 28.694 s. Assertions/timeouts were retained.
The final two cases are close to their existing 30-second limits under load.
Supplemental log `/tmp/acoustic-44-package-green.log`. This does not prove reviewed
package/launch acceptance or a clean wider suite.

### Acceptance map and public surfaces

- `recovery-editorial-accounting.test.ts` (13 cases) proves the approved accounting
  fix and invalid/missing/unrelated/duplicate/overlapping editorial credit rejection.
- `pacing-service-runtime.test.ts` (18 cases) retains real media/workspace/publication
  checks with generated current reconciliation and registrations, plus explicit
  refresh guidance for missing provenance. No absent-metadata binding variant.
- `reviewed-pacing.test.ts` (2 one/two-source cases) proves actual saved review → V5
  plan → caption formatting/native materialization, unchanged originals and rejection
  of changed actual review bytes/source/revocation without model calls in validation.
- `reviewed-readiness.test.ts` (3 cases) proves same-pass read reuse, fresh reads in
  the next pass/request and final barriers, changed document/source rejection, no
  inference and unchanged review/audio. Its publication boundary is injected;
  actual default publication proof is the separate controlled-runtime probe.
- Existing startup/mounted shell, current numeric readiness, source coverage,
  preparation reuse and generic launch-freshness regression checks pass in the
  focused command. Generic launch tests do **not** replace new review-document
  enqueue/pre-command proof.
- `task-44-reviewed-runtime-smoke.mts` initially reproduced pause-only RED (9 versus
  7 model calls), then its pre-expansion run passed with **one operator-reviewed /
  ten automatic** boundaries, **6 worker calls total**, ready timeline and no new
  model calls for readiness or pause-only retuning. Controlled model output and
  simulated listening are explicit limitations; original difficult-case acceptance
  and actual human listening/render remain 6.3.

Draft source changes: V5 plan union and clock/caption/coverage consumers;
`recovery-pacing.ts` / `recovery-pacing-reader.ts`; per-boundary automatic-first then
current reviewed decisions; operation-local measurement reuse and bound V5 crop
replay on pause-only generation; actual saved-document/source checks and final
barriers; shared worker reader injection; centralized production 5/5 policy via
`productionScenePacingPolicy`; explicit current-timing prerequisite; preserved
legacy pure-planner 3/3 semantics; source ceilings separated from preview limits;
and operation-scoped **pure** preparation without completed authority caching.
No omitted-pause runtime consumption is enabled yet. Structural compatibility
alone remains weaker than current native/source/review authority.

### Unresolved work and exact next checks

1. Expanded default-runtime probe is **not passing**. First expansion reached a
   fixture `source-capture` authoring prerequisite; the fixture now explicitly
   selects approved generated graphics before editorial approval. Latest command:
   `NODE_ENV=test node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-44-reviewed-runtime-smoke.mts`
   → exit 1: child `node scripts/render-package-visuals.mjs --project <disposable>
   --request agent-handoff/tasks/source-7/request.json --operation inspect` returned
   code 1 with **empty stdout and stderr**. Log `/tmp/acoustic-44-runtime-expanded2.log`.
   Sandbox/process constraints are a suspected cause, not confirmed by this run.
   Resume with normal escalation for this probe; do not weaken producer checks or
   confuse this failure with the separately passing all-automatic package test.
2. The probe contains unfinished executable assertions for current reviewed package
   import/approval, actual worker domain readiness, changed-review staleness,
   rejection of stale worker delivery before enqueue, and changed review during
   command building before launch, plus combined/narrow reads and frozen member
   preservation. These assertions were **not reached/proven** in the latest run.
   Its renderer tool checks are controlled, no render command should execute, and
   it is not actual video-render acceptance. Fix integration as needed.
3. Expand remaining generation/plan adversarial and publication-race coverage as
   necessary; validate all new public source/type seams, actual-document/current
   binding reads, and honest stale versus hard-blocker behavior. No runtime path
   is closed by portable shape acceptance or injected publication tests.
4. Rerun affected pacing/numeric/inspection checks and the full required regression
   after final code fixes. Latest broad unrestricted run was **1,541 passed /
   5 failed in 3 files**, 161.70 s, **before** version-expectation, diagnostic and
   preparation fixes. The five were the old 3/3 expectation, two 30-second package
   cases and two mounted waits. Current focused checks plus isolated package tests
   pass, but no current broad/full-suite green is claimed.

Stop after publishing this handoff; do not continue implementation or broaden
testing during this usage-limited handoff turn.
The two outstanding commands settled; the failed runtime probe's `finally` closed
owned graphs and removed its fixture. The reported disposable root
`/tmp/caption-mounted-shell-hmQGP5` is absent. No operator project, original recording,
frozen operator package, historical policy or runtime dependency was edited.

### Integration and storage audit

Project index `planning/integration-ledger.md`: **64 IDs / 56 Closed / 3 Deferred /
5 In progress / 0 Open**; archive `planning/integration-ledger-closed.md`.
Change-local: **5 In progress / 1 Open**. All five reciprocal PIL-45–49 links and
statuses agree. Shared schema remains
`/home/miika/project-skills/.claude/shared/ledger-schema.md`.
ICL-1/2/5 carry source, reviewed successor and readiness/launch work through
4.4–4.5/6.2–6.4; ICL-3 setup documentation remains 6.1; ICL-4 mounted review and
recovery remain 5.1–5.4; ICL-6 remains Open for 6.4 canonical audit. No status
transition, blocking-change declaration or new external dependency.

Prior completed-4.3 handoff is preserved in full at
[the superseded handoff](#superseded-completed-43-handoff-before-task-44--2026-11-10),
with reversible link/marker rebasing and original-byte SHA-256. The new current
handoff is staged as a sibling, audited, then replaces the single active handoff.
Task 4.4 remains unchecked; no phase/final gate or implementation-complete claim.

Installed-handoff audit: **247 Markdown file/anchor references** across the new
handoff, tasks, local/project ledgers and archived predecessor resolve. Task count
is 15 checked / 10 pending; named new source symbols, single current MID-PHASE
marker, branch and build-check continuity match. The predecessor was round-trip
verified before atomic replacement. `openspec validate
improve-acoustic-boundary-recovery --strict` and `git diff --check` exit 0. The
temporary sibling is gone. No implementation or tests were started after these
handoff checks; user-selected stop remains in effect.

## Task 4.4 current-timing continuation — 2026-11-10

The user prioritized future projects over added backwards-compatibility work and
approved requiring current timing: **“yes lets go with that”**. This resolves the
strict-path decision pause below. Do not add the proposed absent-reconciliation
binding variant. Updated design/spec/contracts/tasks record explicit cached-caption
refresh/export/timeline regeneration for older timing, while historical reads
remain literal. Approved editorial accounting remains in place.

Task 4.4 remains **behavior / runtime capability intended**, currently incomplete,
15/25 overall / Phase 2 9/11, same `-2` branch. Reused existing Phase 2 interfaces,
source/CAS/recovery approvals and test directory. No batching or delegation.

Fresh public RED before implementation continuation:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/reviewed-pacing.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts --maxWorkers=2`
→ exit 1, **3 failed / 17 passed**, 10.16 seconds. One existing-runtime generation
case incorrectly generated from timing without reconciliation instead of returning
the new explicit refresh guidance. Both one/two-source reviewed-plan cases returned
blocked instead of planned. No correct implementation was removed to create RED.

The preserved experimental patch supplied an implementation starting point only,
then was revised under the current-timing decision. Current fixtures use actual
reconciliation output and registration, retaining all source/media/coverage
assertions plus a dedicated legacy recovery case. Ordinary production source reads
retain streaming size policy; bounded preview limits remain separate. Strict
file-edge midpoint ties retain the outgoing source identity and need contiguous
quiet on both adjacent sources; no final-source out-of-range insertion is accepted.

The new durable default-runtime probe established a further behavioral RED:
`NODE_ENV=test node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-44-reviewed-runtime-smoke.mts`
initially failed **9 != 7** model calls on pause-only generation. Current per-boundary
automatic-first attempts, operation-local measurement reuse and source-bound replay
of saved V5 observations pass the probe with **one operator-reviewed / ten automatic
boundaries**, **6 external worker calls total** and no new calls for readiness or
pause-only retuning. Model output and listening are controlled/simulated; actual
human listening/difficult-case/render acceptance remains 6.3. Probe owns/removes its
disposable workspace. Its final expanded currentness/launch results will be recorded
separately; this intermediate GREEN is not task completion.

Affected regression initially hit known sandbox socket/child constraints. A disposable
tsx probe failed on IPC `listen EPERM`; normal escalation was requested and used.
The first unrestricted affected run passed **1,541 tests** and failed five assertions
in three files: a current writer's old 3/3 expectation, two package-workflow 30-second
budgets and two mounted startup waits. This is intermediate failure evidence, not a
clean gate. Current work aligns version expectations and removes repeated pure
preparation within one live operation, preserving fresh actual source/document reads,
two renderer passes, final barriers and no completed cross-request cache. Build and
focused/final regression results remain pending until executed below.

ICL-1/2/5 are consumed and carried within 4.4; 4.5 retains omission ownership,
Sections 5–6 UI/setup/acceptance and ICL-6 canonical audit remain later work.
No ledger status or checkbox transition, external config, model or provider change.

## Task 4.4 accounting fix and strict-path compatibility pause — 2026-11-10

The user approved the [editorial accounting correction](task-44-editorial-accounting-plan.md)
with “ok, go with the proposed fix”, after explanations distinguishing the new
staged reader from the working active production path. This supersedes the prior
accounting decision pause below. Classification remains **behavior**, completion
level for this subsection **boundary implementation**; whole-task runtime
capability is still pending in 4.4. No checkbox or status transition.

Implemented only the approved accounting change in active production source:
`inspectBoundaryOutcomeContract` accepts finite nonnegative explicit editorial
context, defaulting to zero. `inspectRecoveryPacingExtension` derives credit from
identified plan intervals for the outgoing boundary, checks positive duration and
consistent clocks, rejects duplicate IDs/overlap/misplacement, and credits that
duration alongside natural silence and policy frames. Persisted fields/versions,
source safety and old standalone behavior remain unchanged. Full runtime source
split/coverage verification remains 4.4. Design and Recovery-V2 contracts record
the approved interpretation before implementation.

Acceptance/proof map in `recovery-editorial-accounting.test.ts`:
- 0.62 natural + 0 editorial → 0.38 policy; 0.62 + 0.1 editorial → 0.28 policy;
  0.62 + 0.5 editorial → zero policy and 1.12 total. Existing natural/policy
  fields retain their actual values. The latter two were the prior public RED.
- Missing/unrelated/duplicate/overlapping/negative/nonfinite/inconsistent-duration/
  outside-gap/malformed editorial credit rejects.
- Standalone outcomes require explicit context to count editorial time and reject
  invalid context. The existing default-zero behavior is unchanged.

Executed proof after the fix:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/recovery-editorial-accounting.test.ts tests/35_improve-acoustic-boundary-recovery/recovery-v2-contract.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts --maxWorkers=2`
→ exit 0, **3 files / 110 tests**, 9.71 seconds.

Continuing task 4.4 produced a new compatibility/design finding, fully recorded
with commands, the meaningful reviewed-planner RED, limited intermediate GREEN,
regression failures, proposed contract correction and preserved experimental patch
in [the strict-path compatibility plan](task-44-strict-compatibility-plan.md).
The draft default V5 wrapper requires reconciliation metadata even on strict PCM
inputs accepted by existing runtime controls. No metadata versions were invented
and no legacy test was weakened. The draft integration also failed mounted
package-progression checks; its version wiring was not completed or verified.

Per the carried unexpected-issue/design checkpoint, **all experimental integration
source/test/type edits were restored**, preserving their replayable patch first.
The only active source change is the approved accounting fix. `git apply --check
openspec/changes/improve-acoustic-boundary-recovery/evidence/task-44-reviewed-integration-experiment.patch`
→ exit 0 on the restored state. The patch is historical unverified work, not an
implementation to apply without the proposed contract decision and fresh tests.

Final current-state checks after restoration:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts tests/29_add-natural-scene-pauses/pacing-shell.test.tsx --maxWorkers=2`
→ exit 0, **16 files / 315 tests**, 23.85 seconds; includes all 17 existing runtime
cases, 2 mounted startup/client workflows and 13 new accounting cases.
`npm run build` → exit 0, TypeScript noEmit.
These are focused subsection checks, not the full task/phase/final gate.

The shared schema/index/local statuses and five reciprocal PIL links remain as
audited above/below: project **64 IDs / 56 Closed / 3 Deferred / 5 In progress**;
local **5 In progress / 1 Open**. ICL-2/PIL-46 gains verified accounting proof but
retains generation/currentness/native/launch obligations at 4.4–4.5. ICL-1/5 retain
source/caption/native integration, ICL-6 final canonical audit. No new external
dependency, model, configuration, automatic family, operator project, source WAV
or frozen package change. All check processes settled; fixtures remove their
disposable roots. No app/browser server or production data remains from this run.

**Current pause:** the user has been asked whether to continue with the proposed
explicit strict-only absent-reconciliation binding correction and 4.4, or write a
mid-phase handoff and stop. This additional persisted contract decision is pending.
Progress **15/25 overall / Phase 2 9/11**. 4.4 remains incomplete, 4.5 and Phase 3
unstarted. The current handoff remains the historical completed-4.3 boundary;
this section and the task link contain the current pending finding. No new
handoff is published before the requested user disposition.

## Task 4.4 editorial accounting decision pause — 2026-11-10

User invoked apply on the existing **improve-acoustic-boundary-recovery-2** branch
and explicitly authorized the suffix. Worktree was clean at commit `53c01b0`
(`Task 4.3 done`); this commit supersedes the previous handoff's uncommitted-work
description without changing its saved interfaces. CLI schema `spec-driven`,
15/25 complete, incomplete Phase 2 Sections 3–4, next task 4.4, Phase 2 9/11.
Build decision remains `npm run build`; existing Phase 2/recovery/persistence
approvals and per-task/unexpected-issue checkpoints are retained.

Resume verification before edits:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/pacing-runtime-inputs.test.ts tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx --maxWorkers=2`
→ exit 0, **15 files / 285 tests**, 12.70 seconds. Existing saved reader, default
review operations, worker reader construction and source bindings are present.
This is focused resumption proof, not a new full-suite or task-completion gate.

Shared ledger schema read from
`/home/miika/project-skills/.claude/shared/ledger-schema.md`. Index audit reproduces
**64 project IDs / 56 Closed / 3 Deferred / 5 In progress / 0 Open**; local
**5 In progress / 1 Open**. All five PIL-45–49 active records/statuses and reciprocal
links match. Active/archive paths remain `planning/integration-ledger.md` /
`planning/integration-ledger-closed.md`. No formal blocked-by change or new external
dependency. No Closed/Deferred transition.

Classification: **behavior**, because 4.4 changes reviewed generation, persisted
successor acceptance and current readiness/launch validation. Intended completion
level: **runtime capability**; it is not yet achieved. Relevant complete delta
scenarios include Listening review resolves lexical uncertainty, Review changes
during readiness inspection, Readiness inspection preserves source and review
state, and Stale or revoked reviewed insertion requires a new successor. Existing
canonical Explicit editorial intervals count toward total silence must remain
valid under the new writer. ICL-1/2/5 carry to 4.4–4.5 and acceptance Sections 5–6;
ICL-6 retains final canonical compatibility audit at 6.4.

Before implementing reviewed successors, source inspection found a **new staged
contract conflict**. The portable V5 reader excludes preserved editorial pauses
from its target check. New public regression
`tests/35_improve-acoustic-boundary-recovery/recovery-editorial-accounting.test.ts`
reproduces two meaningful assertion failures: 0.62 natural + 0.1 editorial + 0.28
policy seconds, and 0.62 natural + 0.5 editorial + zero policy seconds. The
zero-editorial control and all 17 existing active runtime tests pass. Exact
command/result, scope and concrete proposed correction are in
[the decision plan](task-44-editorial-accounting-plan.md).

Additional check: `npm run build` → exit 0, TypeScript noEmit with the new tests.
The behavioral regression intentionally remains RED pending a material contract
decision. No production writer/reader or persisted schema has changed; no operator
project, frozen package, source media, original policy or historical evidence was
edited. Task 4.4 remains unchecked; 4.5/Phase 3 remain unstarted. No runtime
capability, final gate or completed phase is claimed.

**Pause:** user was asked whether to continue with the proposed compatibility
correction and task 4.4, or write a mid-phase handoff and stop, as required by the
carried unexpected-issue checkpoint and skill's material-design rule. The proposed
plan is reviewable but unapproved. The current handoff still records the prior
completed-4.3 boundary; this section and the task link record the new pending issue.
Do not interpret that older handoff's “4.4 unstarted” or old all-green focused
counts as current proof after this RED addition. No replacement handoff is
published before the user's requested disposition.

## Task 4.3 completion

2026-11-09: **4.3 completed at runtime-capability level**, under the carried
Phase 2 interface/persistence/recovery approvals, explicit continue-wiring and
investigate/fix decisions, and the approved aggregate test allowance below.
Progress after ledger and checkbox updates: **15/25 overall / Phase 2 9/11**.
No batching/delegation or 4.4/4.5 implementation. Stop for the carried
continue-or-mid-phase-handoff task checkpoint before beginning 4.4.

### Acceptance and executed proof

- **Normal startup / command / HTTP / client reachability:** the real default
  timeline now exposes all four review operations and default backend injects it
  as `boundaryReviews`. Public RED and initial transport/default/worker cases are
  in [the subsection proof](#task-43-default-service-and-saved-reader-subsection--2026-11-09).
  The default lifecycle probe below verifies both native previews, exact simulated
  confirmation, restart/read, revocation and unchanged narration through actual
  default graph, service/storage, socket routes and typed client. Only external
  acoustic output is controlled. The separate real pinned-model smoke verifies
  normal Python/ONNX/runtime/source reachability and honest zero-candidate diagnostics.
- **Bounded source and request authority:** the current source reader validates
  actual registrations, source hashes and final barriers before/after upstream
  preparation. The existing 10 source / 9 streaming / 36 preview / 39 history
  cases plus expanded route cases cover limits, cancellation, source/revision/
  preview races, read-only legacy/corrupt storage, rollback and exact native bytes.
  Registered routes reject malformed JSON/unknown coordinates at 400, unknown
  ownership at 404, stale source at 409, and typed unavailable/setup at 503;
  domain/eligible-empty states retain the shared 200 contract. Rejected transport
  writes preserve history revision zero. Existing command tests dispatch the same
  service and protect unsupported/missing-service outcomes.
- **Real route cancellation / cleanup:** the strengthened default lifecycle
  probe aborts a real socket while the external executor is suspended, verifies
  cancellation forwarding/settlement, empty owned temporary root and unchanged
  review bytes. Existing real process tests retain cancellation/output ceilings.
- **Worker-safe saved authority:** independent `createBoundaryReviewReader`
  construction is exposed by `createProductionInspectionReaders` as
  `boundaryReviewDocuments`, with only `read`. Tests independently reread changed
  actual document bytes despite unchanged embedded identity, handle V1/V2/missing/
  corrupt authority and cancellation, and invoke no external tools, inference,
  initialization, recovery or mutation method. This supplies the reader seam;
  actual reviewed-plan/currentness consumers, fresh two-pass/final barriers and
  independent launch consumption remain **4.4**, with omission/mixed native plan
  consumers **4.5**. Portable V5 extension validation remains weaker than full
  native/media/caption/visual currentness. No reader construction grants cut authority.
- **Compatibility:** fresh unrestricted full regression exits **0**:
  `npm test -- --maxWorkers=2` → **444 files passed / 6 skipped; 3,685 tests passed /
  8 skipped**, **780.90 seconds**. The persisted workflow passes at **32,360 ms**
  with all sequential endpoint/restart assertions intact; the caption test's
  actual-response synchronization is included. The original failing full-suite
  result remains historical evidence, not the current gate. Existing opt-in
  skipped tests retain their configured triggers; no additional skip was introduced.
- **Build:** `npm run build` → exit 0, TypeScript noEmit on current production
  source/test surfaces. OpenSpec strict validation and whitespace checks pass;
  final state reconciliation is recorded below after the checkbox update.

Public source surfaces: `production-timeline-runtime.ts`, backend `start.ts`,
root `index.ts`, `production-inspection-readers.ts`, new
`boundary-review-reader.ts`, and the existing storage factory's extracted shared
read path. Existing service/preview/source/route/client/command DTOs and policy
versions are retained. The two successful manual probes are durable change-local
scripts; the actual model run and controlled-process lifecycle are distinct proofs.

No new external dependency/model/provider/configuration/credential/port setting;
missing pinned model setup remains actionable. ICL-2/PIL-46 gains executed default
runtime/worker-reader/transport/current-source proof and clean compatibility;
**4.4–4.5 / 6.2–6.4** still own reviewed/omitted production consumers and final
acceptance. ICL-3/PIL-47 gains default setup/cancellation/cleanup proof; **6.1**
still owns discoverable fresh/offline/permissions documentation and acceptance.
All statuses stay unchanged: project **64 IDs / 56 Closed / 3 Deferred /
5 In progress**, local **5 In progress / 1 Open**. No runtime path is declared
closed from a synthetic listening fixture, no new automatic family qualifies,
and actual human listening/difficult-case/render proof remains **6.3**.

Final task-state reconciliation: `openspec status --change
improve-acoustic-boundary-recovery --json` and `openspec instructions apply
--change improve-acoustic-boundary-recovery --json` agree on **15 complete /
10 remaining / 25 total**, next pending **4.4**. Task 4.3 is checked only after
this executed proof and both local/project ledger updates; task 4.4 remains
unchecked. `openspec validate improve-acoustic-boundary-recovery --strict` and
`git diff --check` exit 0. Independent count/reciprocal-link audit reproduces
the unchanged ledger counts above and all five PIL/ICL links/statuses.
Both owned manual-probe servers/workspaces are cleaned, all verification processes
have settled, and no test-only profiling instrumentation or runtime artifacts
remain in the repository. The current handoff's task state is updated; a new
mid-phase handoff is written only if selected at the required checkpoint.

## Task 4.3 approved aggregate test budget — 2026-11-09

After the timeout explanation, the user explicitly authorized a test budget of
several minutes: **“you can increase the timeout to whatever for all care, it can
be several minutes even, more crucial information is that if it even passes, then
we can figure out if the timing for it needs optimization or not”**. This supersedes
the earlier pending 20 → 30 second decision and the carried prohibition for this
aggregate regression test. Functional completion is checked first; performance
optimization is a subsequent evidence-based decision.

Changed only the persisted-workflow test's aggregate allowance from **20,000 to
180,000 ms**. All public endpoint assertions, sequential independent inspections,
restart checks, source/media behavior and cleanup remain unchanged. Production
inspection stays **60,000 ms**, discovery stays at most **5,000 ms**, and acoustic
execution policies are unchanged. No assertion, product deadline or admission
guard is relaxed. This is a mechanical verification-harness adjustment inside
unfinished 4.3, not new runtime behavior or a task-completion claim. The existing
public workflow assertions remain the proof; no new RED test is appropriate for
an explicitly approved aggregate test allowance.

Executed with the required unrestricted process/socket access:

`./node_modules/.bin/vitest run tests/22_repair-workflow-progression-and-source-curation/persisted-workflow-integration.test.ts tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx --maxWorkers=2`
→ exit 0, **2 files / 2 tests passed**, 32.15 s. The complete persisted workflow
passes in **29,941 ms**, including timing/export/timeline and final restart
assertions; the caption workflow passes in **6,781 ms**. This establishes actual
functional completion without a 30-second near-threshold allowance. It does not
claim that 29.94 seconds is an acceptable product performance target.

`npm run build` → exit 0, TypeScript noEmit.
Supplemental logs: `/tmp/acoustic-approved-budget-check.log`,
`/tmp/acoustic-approved-budget-build.log`.

Because shared default runtime/storage construction changed and the original
full regression was unresolved, `npm test -- --maxWorkers=2` was started with the
required unrestricted process/socket access. Its final result will be recorded
here; no clean full gate or task completion is inferred while it runs.
Supplemental log: `/tmp/acoustic-approved-budget-full-suite.log`.

Additional executed default-lifecycle proof, exit 0:

`NODE_ENV=test node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-43-default-review-lifecycle.mts`

The probe constructs a **second actual default dependency graph** over a
disposable persisted project after real domain narration/timing/export operations.
It injects only the existing external acoustic process executor; pinned model
file identities, source readers, native guards, preview/service/storage, default
registration, real loopback HTTP and typed client are production implementations.
The controlled observations are explicitly synthetic, retain weak incoming lexical
scores and supply no fabricated endpoint/anchor fields. The retained native
guards independently derive one candidate from the fixture's complete quiet run.

Executed original/proposed playback → simulated confirmation revision **1** →
new default graph/server restart → saved decision read at revision **1** →
revocation revision **2**. The actor/note identify an automated transport fixture;
this is not human listening, actual speech-edge acceptance, difficult-case
recovery or a reviewed production successor. Narration bytes and synthesis/
alignment call counts remain unchanged. The read/confirm/revoke history and
native positive transport path are now exercised through default construction,
not just the earlier injected-service route fixture.

The strengthened probe suspends the next external executor, aborts the actual
client socket, observes the forwarded server cancellation and executor settlement,
then verifies the owned worker temporary root is empty and saved review bytes
are unchanged. Final output: **passed / 13 executor calls / both previews /
saved after restart / revoked revision 2 / socketCancellationSettled=true /
workerTemporaryRootEmpty=true**. Fixture workspace and server are closed/removed
in `finally`. No operator project, model asset, frozen package or product source
was changed. Supplemental output: `/tmp/acoustic-default-review-lifecycle.log`.

## Task 4.3 default service and saved-reader subsection — 2026-11-09

The user answered **“Continue wiring (Recommended)”** at the resume-investigation
checkpoint. This authorizes this 4.3 subsection under the existing contracts;
continue task/subsection checkpoints. Classification: **behavior**, completion
target **runtime capability**, still **unchecked / 14 of 25 / Phase 2 8 of 11**.
No batching or delegation. Task 4.4 owns actual reviewed successor/readiness
consumption and 4.5 owns omitted/mixed outcomes; neither was begun.

### Public RED and current implementation

Default source/provider family:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/boundary-review-runtime.test.ts --maxWorkers=2`
first failed **1 / 4** tests: unknown-project default review expected 404, received
503 because default startup omitted the service. After implementation the new
scenario reached the actual pinned-model missing-directory diagnostic; the test
initially expected a returned result instead of the client's established
`ShellApiError` for HTTP 503. Correcting that assertion preserved product behavior
and retained exact status/payload checking. Subsequent **4 tests passed**.

Independent saved-reader family:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/boundary-review-reader.test.ts --maxWorkers=2`
failed **2 / 2** behavioral assertions against inert factory scaffolding:
missing authority returned unavailable instead of a read-only missing snapshot;
cancelled reads returned unavailable instead of cancelled. Implemented by extracting
the existing validated bounded read path out of the mutation-storage constructor,
retaining old load/CAS semantics and adding per-chunk cancellation. Reader/history
verification then passed **41 tests across 2 files**, including all 39 existing
confirmation/concurrency/journal/rollback/permissions cases.

Worker graph family: the runtime test command failed **1 / 5**, specifically
missing `boundaryReviewDocuments` on `createProductionInspectionReaders`. Adding
the independent reader passed the combined focused suite: **14 files / 283 tests**
in 15.17 seconds, exit 0. The subsequently strengthened worker scenario also
checks changed actual document bytes against unchanged embedded document identity;
its final result belongs in the subsection verification below.

Current public seams:

- `createProductionTimelineRuntime` now returns
  `ReviewAwareProductionTimelineService`: the four explicit review operations
  compose the current registered/bounded source reader, real native preview,
  existing per-project pinned provider/options/cache, atomic storage and clock/ID
  injection. Provider construction/verification remains lazy per explicit request;
  no completed cross-request source/review authority cache is added. Ordinary
  generation/readiness behavior is unchanged and does not consume reviewed cuts yet.
- `createLocalShellServerDependencies` supplies `boundaryReviews: timeline`.
  The typed command can use that same default timeline service without a separate
  review-service injection. Existing routes/client remain unchanged.
- `createBoundaryReviewReader({ resolveProject }).read(projectId, signal?)` reads
  missing or literal V1/V2 saved authority with actual bytes hash, containment,
  bounded regular-file access, immutable history validation, activation/project
  barriers and cancellation. It cannot prepare acoustic candidates, initialize or
  repair storage, acquire a mutation lease or append. Storage shares the extracted
  raw snapshot function inside its already-owned transaction; existing exports
  and 4 MiB limits remain compatible. The raw helper is direct-import/internal
  cooperation, not a root package export.
- `createProductionInspectionReaders` returns `boundaryReviewDocuments` with only
  `read`. This is worker graph construction, **not yet** injection into native
  pacing/currentness consumers or independent launch validation (4.4).
- Root exports include saved-reader and current-source factories/types.

### Actual default loopback and pinned-model smoke

Executed, exit 0:

```text
NODE_ENV=test node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-43-default-review-smoke.mts
```

The probe uses a disposable `/tmp/caption-mounted-shell-*` workspace with real
editorial approvals, registrations, timing/reconciliation and exports from the
default domain graph; only external synthesis/alignment are deterministic fixtures.
It binds a loopback ephemeral port and reaches the actual installed pinned
acoustic provider/Python worker through the default review HTTP path, then the
typed client over the real socket. Both return **200 / ready / revision 0**,
**0 eligible candidates**. Diagnostics: lexical-uncertainty, crop-disagreement,
lexical-uncertainty, weak-endpoint-support. Python **3.12.13**, NumPy **2.2.6**,
ONNX Runtime **1.27.0**, model revision
`1069a135be5e7a72b173421acc29111b0763adf8`; provider validates the existing four
pinned model file hashes. No additional synthesis/alignment invocation occurred.
This is real default/provider/native/transport reachability on synthetic PCM,
not an accepted cut, human listening, difficult-case recovery or production output.

The first probe invocation omitted `NODE_ENV=test`, so importing the repository's
existing startup module attempted the default 5174 socket and hit sandbox EPERM.
Corrected the invocation to suppress that unrelated import-time server and retried
with the required socket/process escalation. The owned ephemeral server and fixture
are closed/removed in `finally`; no operator project, frozen package, source/model
asset or repository startup PID/log was changed. The script is durable; supplemental
output is `/tmp/acoustic-default-review-smoke.log`.

### Subsection verification and remaining ownership

Initial focused command:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/pacing-runtime-inputs.test.ts --maxWorkers=2`
→ **14 files / 283 tests passed**, exit 0. `npm run build` passed after initial
wiring. Expanded affected regression/final build results will be recorded here
once settled; no full compatibility gate is claimed from these focused checks.

Latest focused verification on the retained source and corrected caption test:

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx --maxWorkers=2`
→ exit 0, **14 files / 284 tests**, 17.92 seconds. Includes the strengthened
worker actual-byte freshness scenario and registered malformed JSON/unknown
coordinate/400/404/stale-binding-409 rejection family, retaining unchanged revision
zero after rejected saves. `npm run build` passes on the final source/test surface.
Logs: `/tmp/acoustic-wiring-final-focused.log`, `/tmp/acoustic-wiring-final-build.log`.

`npm run build` subsequently passed on the strengthened worker-read scenario.
The expanded affected run is **not clean**. Command:

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses tests/32_resolve-numeric-acoustic-references tests/34_render-readiness-timeout tests/22_repair-workflow-progression-and-source-curation/persisted-workflow-integration.test.ts tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx --maxWorkers=2`

At the first observed failure checkpoint, three cases in
`tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts` and the case in
`pacing-package-placement.test.ts` fail with **Unexpected end of JSON input**.
Cause is not established; do not label this an invocation/sandbox failure or
unrelated flake without evidence. No assertion/timeout was changed or failing
case rerun. The suite is allowed to settle to retain its complete results and
cleanup. Supplemental output: `/tmp/acoustic-wiring-regression.log`.

Per the carried instruction for new unexpected issues, paused further edits and
asked whether to investigate/fix the failures or write a mid-phase handoff after
checks settle. The user chose **Investigate and fix (Recommended)**. Final affected
result: exit 1, **73 files passed / 8 failed; 1,879 tests passed / 14 failed**,
218.68 seconds. This is a failed sandbox run, not a clean compatibility gate.

Unrestricted isolation command:

`./node_modules/.bin/vitest run tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts tests/29_add-natural-scene-pauses/pacing-package-placement.test.ts tests/29_add-natural-scene-pauses/acoustic-process.test.ts tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts tests/34_render-readiness-timeout/default-inspection-wiring.test.ts tests/34_render-readiness-timeout/discovery-cleanup.test.ts tests/22_repair-workflow-progression-and-source-curation/persisted-workflow-integration.test.ts tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx --maxWorkers=2`

→ exit 1, **6 files passed / 2 failed; 36 tests passed / 2 failed**, 97.22 s.
All twelve package/process/socket failures from the sandbox run pass with the
required process/socket access, without source/test changes. Their original
failures were: four empty producer-stdout JSON parsing failures at
`tests/23_repair-render-package-input-preparation/helpers/persisted-package.ts:16`,
five loopback/startup EPERM failures, two tool-discovery output/timeout assertions,
and one oversized acoustic stdout/stderr transport timeout. This establishes the
execution-context correction for those checks, not a product fix or a waiver of
the larger affected/full suite. The original persisted-workflow timeout and
caption next-action failure remain reproduced without sandbox restrictions.

Temporary public-client instrumentation (subsequently removed) isolated the
persisted test's aggregate work: **40** open/resume/readiness/list reads before
timing generation, generally **350–450 ms each**, with narration completing at
**19,552 ms** and the existing test expiring at **20,004 ms** before timing/export/
timeline/final restart checks. These were unchanged real domain inspections, not
calls into the new explicit review operations. Concurrent independent checkpoint
reads were attempted without changing assertions or time limit, but correctly
encountered the current `inspection-busy` admission guard. That attempted test
change was reverted byte-for-byte; all four endpoint reads remain sequential.
No production inspection/admission semantics were changed or weakened.

Caption diagnostic instrumentation (also removed) captured the unchanged
`generate-timing` stage at the DOM query's **1,005 ms** default deadline, with
only completed HTTP requests visible in the fixture's request log. That log does
not prove a missing request: requests are appended only after response completion.
An initial wait for an enabled button did not solve the failure and was removed.
The retained correction wraps the real client call, awaits/asserts its actual
successful timing response within the existing **20-second** test budget, then
retains the exact UI next-action assertion and all no-speech-model/cache assertions.
`./node_modules/.bin/vitest run tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx --maxWorkers=2`
passes **1 test**, exit 0, 7.62 seconds (test 5.94 s). No product/UI behavior or
DOM-query timeout changed. This addresses test synchronization with actual
six-segment generation, not a claim that the old request log proved an ignored click.

The remaining persisted-workflow budget decision was presented concretely:
approve a **test-only 20 → 30 seconds** allowance preserving all sequential
assertions and production 60-second inspection limits, retain 20 seconds and
pursue a separate runtime optimization, or choose handoff. Approval is required
because the carried handoff explicitly forbids raising the timeout just to pass.
Until that decision, its test limit and source are unchanged. Supplemental logs:
`/tmp/acoustic-wiring-failures-unrestricted.log`, `/tmp/acoustic-persisted-profile.log`,
`/tmp/acoustic-refresh-profile.log`, `/tmp/acoustic-regression-harness-green.log`
(failed/reverted concurrency attempt), `/tmp/acoustic-caption-synchronized.log`.
No completed task or compatibility gate is claimed.

No policy/version, model/provider, credential, env var, binary, port setting or
inspection deadline is introduced. Existing explicit acoustic setup and writable
project storage remain ICL-3/PIL-47 with documentation/fresh-environment owner 6.1.
ICL-2/PIL-46 gains real default/provider reachability and worker saved-reader
construction; currentness/successor consumers stay 4.4–4.5. Comprehensive remaining
4.3 transport-negative/cancellation/default mutation proof and full compatibility
remain pending before its checkbox can be checked. Native operator listening and
actual mixed rendered successor acceptance remain Sections 5–6. All integration
statuses/counts remain unchanged; no Closed/Deferred transition.

## Task 4.3 resume regression investigation — 2026-11-09

Resumed the incomplete Phase 2 handoff on matching branch at commit `702d637`
(`Task 4.3 halfway done`), initially clean worktree. The predecessor's statement
that implementation was uncommitted describes its original session; that code is
now committed. No implementation was lost or rewritten. Overall **14/25**, Phase 2
**8/11**, next task **4.3**, still unchecked. Reuse the recorded Phase 2 interface,
recovery-policy and persistence approvals. Preserve the task/subsection checkpoint
and unexpected-issue pause instructions.

This subsection is **verification**, within behavior task 4.3's intended
**runtime capability**. No new behavior or test was added: rerun the existing
public regression scenarios before changing source. Skipped-RED risk: if source
compatibility is broken, the existing persisted default HTTP workflow and mounted
caption-refresh assertions fail; the focused suite additionally observes native
source, preview, storage and transport behavior. These are narrower checks than
the required full regression and cannot replace it.

Executed on unchanged implementation:

```text
./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/pacing-runtime-inputs.test.ts --maxWorkers=2
PASS, exit 0: 13 files / 279 tests, 5.47 seconds.

./node_modules/.bin/vitest run tests/22_repair-workflow-progression-and-source-curation/persisted-workflow-integration.test.ts tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx --maxWorkers=2
PASS, exit 0: 2 files / 2 tests, 18.65 seconds.
Persisted workflow: 17,324 ms under the unchanged 20,000 ms test limit.
Mounted caption refresh: 4,391 ms, including the Export-subtitles assertion.

npm run build
PASS, exit 0: TypeScript noEmit.

openspec validate improve-acoustic-boundary-recovery --strict
PASS, exit 0.

git diff --check
PASS, exit 0.
```

The two recorded full-suite failures **did not reproduce in isolation**. Neither
is established as a known flake, unrelated failure or fixed regression. The
persisted scenario repeatedly projects readiness across full dependency-graph
restarts; its aggregate elapsed time is close to its explicit limit. The UI test
awaits `Next action: Export subtitles` with Testing Library's default async wait;
an isolated pass establishes the expected current action but does not establish
the failing full-run action or its cause. No timeout/wait was raised, no assertion
was weakened, and no product correction was made. The historical supplemental log
`/tmp/acoustic-43-source-full-suite.log` is absent in this session; its durable
failure messages/counts remain in the original evidence and handoff. Without the
raw DOM/timing from that run, no finer failure-state claim is supported. A clean
full regression remains required before compatibility closure.

Code cross-check confirms `createLocalShellServerDependencies` still does not
provide `boundaryReviews`, the timeline runtime still returns the old service,
and inspection construction has no independent saved-review authority reader.
Existing optional transport registration, injected command and root service
exports exist; `createBoundaryReviewSourceReader` is still direct-import only.
No default/model/worker reachability or 4.4/4.5 consumption is claimed.

Startup ledger audit uses `/home/miika/project-skills/.claude/shared/ledger-schema.md`:
project `planning/integration-ledger.md`, archive
`planning/integration-ledger-closed.md`, local `integration-ledger.md`.
Index **64 IDs / 56 Closed / 3 Deferred / 5 In progress / 0 Open**;
local **5 In progress / 1 Open**. All five reciprocal PIL-45–49 links and
statuses agree. No formal blocked-by change or new configuration dependency.
ICL-2/PIL-46 gains this limited regression evidence, stays **In progress**:
4.3 owns real default/worker wiring and compatibility, 4.4–4.5 own consumers,
6.2–6.4 own final acceptance. No other ledger transition.

At this convenient subsection, asked the carried continue-wiring versus
mid-phase-handoff question before beginning default/worker implementation. The
user then chose **continue wiring**, recorded in the next subsection above.
The existing handoff remains the incomplete-task resume source; this investigation
does not publish a completed task/phase or authorize a later task. Build decision
remains `npm run build`. Supplemental current logs:
`/tmp/acoustic-resume-focused.log`, `/tmp/acoustic-resume-regressions.log`,
`/tmp/acoustic-resume-build.log`. Only current evidence/handoff/ledger summaries
changed; task checkboxes, source and tests are unchanged.

## Task 4.2 persistence checkpoint pending

Historical pause: the user subsequently approved the persistence approach. See
[task 4.2 completion](#task-42-completion) for the implemented boundary and proof.

2026-11-09 resume: 4.1-focused checks pass again (8 files / 217 tests).
Task 4.2 has draft public service tests but no implementation or behavioral RED
yet: test collection fails on the missing service module. A newly uncovered
coordination contract needs approval before implementation. The proposed
transaction callback, exact allowlist addition, recovery/read-only distinction,
test plan and executed evidence are in
[the persistence checkpoint](boundary-review-persistence-plan.md).
The user decision is pending. Task 4.2 remains unchecked; progress and ledger
statuses remain 13/25, Phase 2 7/11, with no closure. This is an issue pause,
not a completed-task or replacement phase handoff. `git diff --check` passes.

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

## Task 3.3 resume audit

2026-11-08: matching branch, clean initial worktree, schema `spec-driven`,
8/22 overall and Phase 2 2/8. Resumed the single task-3.2 handoff as incomplete
Phase 2, Sections 3–4. Reused the recorded interface approval and `npm run build`
decision. No batch or delegation. Required complete proposal/design, both delta
and canonical capabilities, recovery contracts/public audit, policy/data/audio
limitations, baseline inventory/comparison, six staged contracts and relied-on
Phase 1/2 approval/task proofs were cross-checked against code and task state.

Before edits, the handoff's exact 13-file focused Vitest command (recorded under
[3.2](#task-32-completion)) passed **148 tests**, unrestricted as recorded for
the process test. Its exact Python discovery commands passed **6 + 4 tests**.
This verifies resumption, not a phase gate or new actual-speech qualification.

Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project active/archive: `planning/integration-ledger.md` /
`planning/integration-ledger-closed.md`; local `integration-ledger.md`.
Independently counted **56 Closed / 3 Deferred / 4 In progress / 1 Open** across
64 project IDs; local **4 In progress / 2 Open**. Five reciprocal PIL-45–49 /
ICL-1–5 statuses and links agree. No formal blocked-by metadata; consumed baseline
capabilities remain present. ICL-1/2/3/5 continue to their named Phase 2 owners;
ICL-4/6 retain Phase 3 presentation/production/final-audit owners. Unrelated
Deferred PIL-6/36/37 are not consumed or changed. No closure/deferral transition.

## Task 3.3 completion

Completed 2026-11-08: **9/22 overall, Phase 2 3/8**. Classification: behavior;
completion level: **boundary implementation**. Implements the evaluated
`contextual-boundary-v1` fallback, not a new qualified automatic cut family.
Same-phase interface approval remains unchanged. Original source/recognition,
all ten limits, strict full-gap PCM and complete-word refinement remain intact.

Public behavior and scenario map:

- `boundary-diagnostics.test.ts` (9 tests), through `planScenePacing`: low
  interior outgoing/incoming scores remain blocked with exact side/scene/section/
  segment/phrase/original word IDs, distinct lexical and missing qualified
  endpoint/anchor reasons, separate crop disagreement, both failed words retained,
  deterministic source-bound diagnostic IDs that change with source identity.
  Native quiet inside speech, multiple eligible intervals and >750 ms movement
  remain blocked with distinct causes; subminimum noise fragments produce one
  bounded failure rather than one issue per sample fragment.
- `evidence-contract.test.ts` adds 8 staged pre-decision reader cases: complete
  audited strict support can proceed to native checks; missing originals,
  invented intersections, absent crops, stale context and wrong original-group
  references reject. Endpoint-shaped fields plus weak lexical scores never create
  automatic or review eligibility. `strict-support` is deliberately **not cut
  authorization**. No candidate or decision is fabricated by this reader.
- `reference-encoding.test.ts` adds observed/effective ownership proof: the real
  reconciliation producer, original-evidence validator, context/evidence validators
  and public acoustic resolver report original `Schrodinger.` separately from
  corrected `Schrödinger.`. Reads use validated original phrases when available;
  existing historical injected phrases remain the fallback.
- The complete existing acoustic/pacing/numeric suites retain strict-gap/model
  refinement, quiet phoneme/stereo/truncated-run rejection, crop/score/source
  tamper rejection, movement/order guards, exact source coverage, current/legacy
  reference/cache behavior, paced media/captions/publication and restart workflow.
  Successful control cut calculations and source bytes remain unchanged.

Public RED and corrections:

- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/boundary-diagnostics.test.ts --maxWorkers=2`
  initially **5 failed**: the resolver returned one combined outgoing error.
  Separate native-cause cases then had **3 failed / 5 passed** before their
  implementation. The displacement fixture was corrected to a complete native
  run at 2.751–2.800 s inside the bounded scan, without changing raw word order.
- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/evidence-contract.test.ts --maxWorkers=2`
  initially **8 failed / 43 passed**, missing public staged assessor. Positive
  observation fixtures were bound to actual reference groups before GREEN.
- The noise case reproduced **1 failed / 8 passed**. Short/incomplete runs remain
  noncandidates; no per-fragment diagnostic allocation occurs. Complete plausible
  intervals retain source-specific diagnostics. The first broad run encountered
  this newly added RED, **1 failed / 1,346 passed**; it is not passing evidence.
- Original-versus-effective spelling reproduced **1 failed / 16 passed** after
  retaining legitimate terminal punctuation in the assertion. The resolver had
  read corrected production words for both fields; selecting validated original
  phrases fixed that actual diagnostic defect. No acceptance/recognition edit.
- Existing baseline tests were updated only for intended cause/side precision;
  the incoming unstable-crop test now expects scene-4 rather than scene-3. No
  blocked outcome, threshold, process timeout or safety assertion was weakened.

Final verification on the final source and tests:

```text
./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses tests/32_resolve-numeric-acoustic-references --maxWorkers=2 > /tmp/acoustic-task33-verified-focused.log 2>&1
PASS, exit 0: 57 files / 1,348 tests, 99.03 seconds; unrestricted for recorded process/socket requirements.

./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2
PASS, exit 0: 7 files / 130 tests.

npm run build
PASS, exit 0: TypeScript noEmit after the original/effective-word correction.

openspec validate improve-acoustic-boundary-recovery --strict
python3 openspec/changes/improve-acoustic-boundary-recovery/evidence/audit-baseline.py
git diff --check
PASS: strict change validation; 54 canonical requirements, four replacements,
50 retained / all 18 existing scenario names retained; whitespace clean.
```

The preceding 1,347-test broad pass predates the original/effective-word fix;
the final 1,348-test run supersedes it. No phase/full-change gate or new listening
acceptance is inferred. Phase 2's actual gate still owns the full suite/build/
public-surface and integration resweep. Startup Python 6+4 proof is recorded
above; no Python/worker/model code changed in this task.

Public surfaces: new direct-import `assessAuditedBoundaryCrops`, validated-crop
assessment and diagnostic construction in `src/timeline/boundary-acoustic-policy.ts`;
`inspectBoundaryObservationContract` in `boundary-contract-validation.ts`, sharing
the existing mandatory audited-crop checks with the evidence reader; optional
typed `ProductionTimelineIssue.boundaryDiagnostic`. The live strict resolver uses
the same score/crop policy and emits exact causes without changing accepted cuts.
Existing acoustic 2/3 and pacing 3/3 writers stay active. Staged mandatory 3/4
observations can be assessed before a decision exists; old observations are never
upgraded by fabricating originals/endpoints/anchors. No new accepted contextual
envelope is written because the evaluated policy qualifies zero automatic families.

Remaining owners: **3.4** actual pinned worker/runtime/model/FFmpeg/cache/restart
proof; **4.1** independently current source/binding/context adapters, complete
native candidate/preview eligibility; **4.2–4.3** history and public review wiring;
**4.4** version-aware reviewed generation/readiness/coordinated publication;
**5.2** mounted diagnostic presentation; **6.2–6.4** actual-source/listening/end-to-end
and final closure. The assessor is not a substitute for those safety checks.
The worker still lacks independent timed endpoint/flanking-anchor proof, so this
task grants no new review eligibility and no first/last-score shortcut.

Ledger delta: ICL-1/PIL-45 gain scoped policy/guard/diagnostic proof; ICL-4/PIL-48
gain diagnostic producer proof (UI remains pending); ICL-5/PIL-49 gain original
versus effective owner proof. Statuses stay In progress. Project counts remain
56 Closed / 3 Deferred / 4 In progress / 1 Open; local 4 In progress / 2 Open.
No new external dependency, env var, provider, model, flag, port or default
execution budget. Existing pinned setup remains ICL-3/PIL-47 (3.4/4.1/6.1).
No declared blocker surface is unaccounted for. No operator project, source WAV,
raw recognition, frozen package or inspection-worker mutation.

The task checkbox follows final proof and ledger updates. Section 3 and Phase 2
remain incomplete. **Next task 3.4 is unstarted**; the user's recorded task-by-task
continue-or-handoff choice is required before beginning it. This completion entry
is task evidence, not a replacement resume handoff or Phase 2 gate.

## Task 3.4 completion

2026-11-08: user replied **“continue”** to the task-3.3 checkpoint. Completed
**10/22 overall, Phase 2 4/8; Section 3 complete**. Classification: verification,
because this task exercises the shipped worker/provider/cache contracts without
changing production behavior. Completion level: **runtime capability**, scoped
to the existing independent acoustic provider/real worker and saved-evidence
reuse/rejection. New review service/default wiring/publication remain 4.1–4.4.

RED skipped: no behavior implementation or test addition. Wrong-classification
protection is the executed provider/worker identity, cache/current-source,
restart/history and source-immutability checks below. The manual runtime driver
is reproducible executed evidence, not a new test-suite registration. No production
source changed after task 3.3's passing final build and 1,348-test regression.
Existing ICL-1/PIL-45 and ICL-3/PIL-47 own the runtime/configuration obligations;
neither closes from one installed environment.

### Executed checks and scenario map

`./node_modules/.bin/vitest run tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-process.test.ts tests/29_add-natural-scene-pauses/acoustic-startup.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts tests/35_improve-acoustic-boundary-recovery --maxWorkers=2 > /tmp/acoustic-task34-regression.log 2>&1`
→ exit 0, **11 files / 125 tests**, 6.29 seconds; unrestricted for the recorded
process/socket constraints. Covers current/legacy readiness rejection, current
saved-evidence reuse after provider reconstruction and pause-only tuning, changed
choice/reference/model/runtime/context/source identity rejection, missing/invalid
model guidance, worker transport and normal startup's strict/no-model versus
refinement/setup branches. Mocked-score/cache cases remain compatibility proof,
not new actual-speech acceptance.

`runtime/narration/.venv/bin/python -B tests/35_improve-acoustic-boundary-recovery/evaluate_audio.py --output /tmp/acoustic-task34-audio-evaluation.json`
→ exit 0, **8 actual-audio cases / 16 pinned-worker crops**,
`sourceUnchanged=true`, `qualifiedAutomaticFamilies=[]`. Durable full output:
[task-34-audio-evaluation.json](task-34-audio-evaluation.json). Now includes the
real worker's original/intersected supports. Same positive sample-construction,
semantic/speech-interior, noise and 39/40/41 ms limitations as Phase 1; no new
endpoint listening labels or contextual family qualification is inferred.

Real runtime driver: [task-34-runtime-probe.mts](task-34-runtime-probe.mts).
Exact executed commands (repository root, each node command a separate process):

```text
mkdir -p /tmp/acoustic-task34-runtime
node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-34-runtime-probe.mts cold /tmp/acoustic-task34-runtime /tmp/acoustic-task34-cold.json
node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-34-runtime-probe.mts restart /tmp/acoustic-task34-runtime /tmp/acoustic-task34-restart.json
node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-34-runtime-probe.mts failures /tmp/acoustic-task34-runtime /tmp/acoustic-task34-failures.json
node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-34-runtime-probe.mts legacy-save /tmp/acoustic-task34-runtime /tmp/acoustic-task34-legacy-save.json
node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-34-runtime-probe.mts legacy-read /tmp/acoustic-task34-runtime /tmp/acoustic-task34-legacy-read.json
```

All commands exit 0 / **PASS**. Cold and controlled worker-failure modes ran
unrestricted for real child execution. Full durable results, actual worker
responses and typed failures: [task-34-runtime-report.json](task-34-runtime-report.json).

- **Cold reachability:** repository fixture editorial linkage plus the hash-checked
  archived complete `script-competing-interpretations.wav`, copied to the disposable
  project. Real TS provider → Node executor → pinned Python worker → ONNX CPU model
  → native-source FFmpeg crop conversion → real audited output → current source-bound
  validator. Exactly **one** `verify-scene-edges` worker call; both crops retain
  original/intersected support. No cut/publication is inferred from `verified` model
  observations. Source hash remains
  `sha256:eadabd83ce214eabe741587c1d510de2207b38b983a1c0634eb4b70bb6d5b059`.
- **Identity:** all four installed model files match pinned hashes. Actual runtime
  is Python **3.12.13**, NumPy **2.2.6**, ONNX Runtime **1.27.0**. FFmpeg and FFprobe
  are `/usr/bin/ffmpeg` / `/usr/bin/ffprobe`, both **4.4.2-0ubuntu0.22.04.1**;
  resolved binary hashes are retained in the report. The existing contract requires
  usable FFmpeg, not one pinned binary hash; this task records rather than invents
  a new version-enforcement rule.
- **Restart/cache:** separate Node process reads actual saved JSON bytes with an
  absent-model directory, reuses the exact evidence hash and performs **zero**
  worker calls. Independently changed source support, reference encoder, runtime,
  model and context reject reuse even after recomputing the outer hash. Missing-model
  guidance is returned after rejection; saved bytes remain unchanged. Existing
  numeric-cache/readiness tests independently cover pause tuning and choice revisions.
- **Failures:** absent/corrupt model files block before worker execution. A
  byte-identical worker copy with a deliberately drifted disposable runtime manifest
  rejects runtime identity; a worker launched with a disposable empty tool PATH
  rejects missing FFmpeg. Exactly **two** real worker invocations across these
  four failure cases, both safely blocked. This does not claim a second installed
  Python version or fresh-machine/permission coverage. Operator assets and the
  installed model/manifest/binaries were not modified.
- **Legacy:** actual archived `acoustic-runtime-current/timeline-1.json` (timeline
  schema 1, pacing 2, acoustic schema 1 / algorithm 2) is copied unchanged, read
  in another Node process, passes its portable evidence and timeline validators,
  and cannot authorize the new source binding. Both processes use zero workers;
  saved legacy and current cache bytes remain unchanged. Initial exploratory read
  of the earlier `acoustic-runtime-clean/timeline-1.json` found **no runtime field**;
  it correctly fails current portable/timeline validation. No assertion or source
  fix was suppressed, and missing historical runtime/support was not fabricated.
- **No fallback/cleanup:** driver accepts only `verify-scene-edges` at the real
  executor boundary. Provider and worker source inspection confirms no setup,
  download, TTS or Whisper fallback; every invocation directory is empty afterward.
  Durable reports were copied before the complete owned
  `/tmp/acoustic-task34-runtime` tree (source copy, evidence, drift fixtures) was
  removed. Evaluator disposable audio cleans itself. Raw `/tmp` logs/reports are
  supplemental, not required resume evidence.

`openspec validate improve-acoustic-boundary-recovery --strict` and
`git diff --check` pass after the evidence writes. Build check remains
**`npm run build`**, carried from its approved selection and final task-3.3 pass;
no production source changed in this verification task. This is a section check,
not the Phase 2 full-suite/build/integration gate.

Ledger delta: ICL-1/PIL-45 gains actual pinned provider/audited support and
independent-process current/legacy cache proof; ICL-3/PIL-47 gains installed identity,
controlled missing/drifted dependency and cleanup proof. Both retain their status
(In progress / Open). Fresh-cache/offline/Python/tool/preview-storage/permissions
documentation and complete configuration proof remain **4.1/6.1**; real cut/listening
acceptance remains **6.3**. Native reviewed candidate authority, storage, startup,
command/routes/client and worker-safe publication/freshness remain **4.1–4.4**.
No new dependency, model/provider, env/port/flag or execution budget. Project
counts remain 56 Closed / 3 Deferred / 4 In progress / 1 Open; local 4 In progress /
2 Open. No closure or deferral transition; all five reciprocal links/statuses match.

## Section 3 continuation assessment

Section 3 tasks 3.1–3.4 are verified; Phase 2 remains incomplete. Next section is
**4 — Review persistence and runtime reachability**, four pending behavior-bearing
tasks; exact next task **4.1**, bounded server-owned PCM preview and eligible
candidate reads. It has not been classified/tested/implemented in this checkpoint.

- **Session load:** loaded complete planning/canonical/contracts/ledgers, task-3.3
  policy/diagnostic/native guard and observed-versus-effective behavior cycles,
  plus real worker/identity/restart/failure/legacy investigation. No platform
  context percentage is available or invented. More cross-module runtime/security
  work now carries material context-quality risk.
- **Next workload:** four substantial tasks cover native source containment and
  candidate guards, preview resources, immutable revision/CAS history, startup/
  service/command/HTTP/client wiring, worker-safe actual-byte freshness, cancellation
  and coordinated publication. Empty contextual qualification and absent independent
  worker endpoint/anchor proof remain binding: do not manufacture review eligibility
  from quiet, whole-word endpoints or first/last scores. Material new evidence
  or acceptance design requires a decision before implementation.
- **Recoverability:** approval, exact contracts, task-3.3 source changes/proof,
  final focused commands, durable worker/audio reports, build decision and exact
  remaining ICL/PIL owners are on disk. No required proof depends on the removed
  disposable project. A new handoff can preserve these with low information loss.

**Recommendation:** write a mid-phase handoff and resume Section 4 in a fresh
session. Reorientation costs less than carrying this context into its four large
runtime/persistence/security tasks. Await the user's section-continuation choice;
do not write a user-selected handoff or begin Section 4 before that answer.


<a id="task-32-handoff-history"></a>
## Superseded task-3.2 handoff at Section 3 boundary

Historical task-boundary handoff, superseded by the user-selected Section 3 handoff. Original base directory: `openspec/changes/improve-acoustic-boundary-recovery/`. Complete content follows; only active markers and Markdown link bases are adjusted for historical storage. Original UTF-8 SHA-256: `3358756afc03e734d781c9d8e565e69184fd0daed38c603f0925642e281d21ee`.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 Task Handoff — INCOMPLETE
> User-selected task-boundary handoff after 3.2. Resume the same phase; Section 3 and Phase 2 are incomplete.

**Change/schema/branch:** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery
**Trigger:** User explicitly requested “create the handoff” before the larger task 3.3; this extends handoff checkpoints to completed tasks for this session.
**Boundary assessment:** Loaded two behavior cycles and cross-module compatibility; next task requires substantial safety/diagnostic work; code, decisions and proof are durable. No usage percentage was available or invented. [Assessment](../evidence/phase-2.md#task-32-handoff-boundary).
**Progress:** 8/22 overall · Phase 2: 2/8.
**Phase scope:** Sections 3–4, approved; same-phase interfaces remain approved unless materially changed.
**Completed section:** None in Phase 2. Section 3 tasks 3.1–3.2 complete; 3.3–3.4 pending. Section 4 wholly pending.
**Next section:** Continue Section 3 — Automatic verification and source safety.
**Last completed task:** 3.2 — audited native-source intersection.
**Next task:** 3.3 — evaluated bounded contextual path, strict PCM/refinement safeguards and exact affected-side diagnostics. Unstarted.
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.
**Build check:** `npm run build`, carried unchanged from [approved selection](../evidence/phase-1.md#approved-scope-and-interfaces); passes for final source/tests in task 3.2.

## Focused verification for resumption

- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-process.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts tests/32_resolve-numeric-acoustic-references/authority-binding.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts --maxWorkers=2`
  → **13 files / 148 tests pass**, outside restricted sandbox. The process-output test times out with empty stdout under the sandbox and passes unrestricted in 68 ms; use the recorded execution permissions, not a changed test timeout.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p 'test_*source*.py'`
  → **6 tests pass**, controlled inference and native-source checks, no model-cache dependency.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/29_add-natural-scene-pauses -p test_acoustic_source_bounds.py`
  → **4 tests pass**.

No source/test change followed these checks. Task 3.1's full-suite result was
3,467 passing / 8 opt-in skipped; it predates 3.2 and is not a Phase 2 gate.
Task 3.2 used focused checks/build. Run the prescribed full suite/build/audits
at the actual Phase 2 gate; do not run them merely to rewrite this handoff.

## Completed behavior and changed public surfaces

- **3.1:** `englishAcousticLexicalReference` in `src/timeline/acoustic-reference.ts`
  preserves complete original lexical spans until NFKD/mark removal/uppercase.
  `numeric-acoustic-references.ts` supplies the same resolved groups to request,
  expected-reference and cache validation; unsupported/empty speech stays blocked
  with actual source IDs. Caption spelling, original IDs/support and numeric
  plan/choice authority remain intact.
- The user explicitly included a discovered current-reconciliation marked-word
  TypeError in 3.1. `pacingLexicalTokens(text, numericPolicy?)` now uses original
  spans for the explicit current policy; omitted policy keeps frozen behavior.
  Current anchored reconciliation/spelling and current scene matching/thought-end
  indices agree. Historical 2/3 outputs have pre-edit byte-hash controls. Current
  3/4 retains its version; changed full reference/provenance hashes must fail
  fresh replay and request regeneration. Do not rewrite history or add new
  semantic spelling equivalents from acoustic folding. [Approved design](../design.md#task-31-approved-lexical-consistency-correction--2026-11-08).
- **3.2:** `scripts/acoustic_boundary_worker.py:verify` emits `originalSupport`
  and `intersectedSupport`, each `{ startSeconds, endSeconds }` in segment-local
  seconds, before/after the unchanged <=25 ms + 1e-7 s source intersection.
  Existing start/end fields alias the intersection. No raw timing/audio edit.
- `SceneSpeechEdgeWord` in `src/timeline/scene-acoustic-boundaries.ts` adds the
  optional pair for existing-envelope compatibility. Supplied pairs must be
  finite/positive/complete, match adjusted aliases and exact source intersection;
  excessive/empty/invented ranges reject even after rehashing. Historical evidence
  may omit both; **never fabricate its missing original support**. Existing
  provider spreading/hashing preserves the pair without a new provider path.
- Active acoustic **2/3** and pacing **3/3** remain active. The worker's additive
  audit data does not change acceptance semantics. Staged acoustic **3/4**,
  pacing **4/4**, review **1** remain mandatory new contracts; deploy readers
  before their writers. Task 3.3 owns consumption of required audited observations
  and new acceptance envelopes; 3.4 owns actual worker/runtime/restart proof.

## Still-binding safety and runtime decisions

- `contextual-boundary-v1` qualifies **zero new automatic families**. Preserve
  strict full-gap PCM and strict complete-word refinement. Low lexical confidence
  alone is not endpoint proof; silence, a word mean or first/last scores cannot
  fabricate independently timed endpoints/anchors or review eligibility.
  The worker now audits word support but **still lacks independent endpoint and
  flanking-anchor proof**. Missing/unsafe/ambiguous evidence must remain blocked.
  A materially new evidence/qualification design requires a decision before edits.
- Preserve all ten existing detector/score/movement limits, including 500 ms
  outgoing tail, 100 ms incoming distance, 40 ms crop spread/quiet minimum,
  750 ms displacement, 25 ms ownership guard, 0.5 character / 0.85 mean score.
  Two crops remain 100/180 ms. No new model/provider or implicit download/TTS/
  Whisper fallback. Synthetic measurements qualify no new real-speech family.
- `BoundarySourceBinding` binds original ownership/raw/reconciliation/reference,
  exact model/runtime/policy/limits and native sources; pause/lead-in tuning is
  excluded. `inspectBoundaryEvidenceContract`/`inspectBoundaryReviewDocument`
  prove portable compatibility only; `compatible` never authorizes a cut.
- Review read/confirm/revoke/audio service, command and HTTP/client contracts are
  **declarations**, not runtime delivery. Server owns candidate/preview/ranges;
  requests carry expected binding/revision, listening/note/actor, never arbitrary
  paths/coordinates/force flags. Task 4.3 owns exports/default startup/dispatch/
  routes/client. Tasks 4.1/4.2 own native preview and persistence/revalidation.
- Review document: `artifacts/production-timeline/boundary-reviews.json`, project
  revision and immutable hash-chained confirm/revoke history; CAS actual prior
  bytes and revalidate sources before atomic commit. Save acknowledgment is exact
  project/boundary/binding/revision, independent of readiness. Saving activates
  nothing; normal generation publishes coherent media/captions/timeline successors.
- Readiness stays read-only: no inference, initialization, recovery write lease,
  journal repair or review writes. Actual source/document-byte checks in both
  fresh passes/final barriers and independent enqueue/launch validation; reuse
  only inside the operation. Retain 60,000 ms reads, <=5,000 ms/remaining-budget
  discovery and admission through cleanup. Explicit inference/preview/render
  execution limits remain separate. Frozen package bytes stay immutable.
- Preserve combined single Render/Outputs inspection, exact saved-action ownership,
  stale-script → audio, old numeric timing → timing-generation recovery and optional
  versus required pronunciation labels. No UI recovery work is delivered yet.
- User requested continue-or-handoff questions after each completed task for
  this session. No bounded batch or agent delegation was approved. Reuse Phase 2
  interface approval on verified resume; do not treat it as batch authorization.

## Required context

- [Tasks and phase plan](../tasks.md), [proposal](../proposal.md), complete [design](../design.md).
- Complete [timeline delta](../specs/production-timeline/spec.md), [shell delta](../specs/local-frontend-backend-shell/spec.md), canonical [timeline](../../../specs/production-timeline/spec.md) and [shell](../../../specs/local-frontend-backend-shell/spec.md) capabilities.
- Complete [recovery contracts](../evidence/recovery-contracts.md) and [Phase 1 public contract audit](../evidence/phase-1-public-contract-audit.md): exact binding, observation, discriminant, transport, eligibility, storage and future-owner rules; the 3.2 additive bridge above updates current worker emission only.
- Actual staged contracts: `src/shared/acoustic-boundary-contracts.ts`, `src/shared/boundary-review-contracts.ts`, `src/timeline/review-aware-pacing-contract.ts`, `src/timeline/boundary-review-service-contract.ts`, `src/entrypoint/boundary-review-command-contract.ts`, `src/timeline/boundary-contract-validation.ts`. Cross-check before consumption.
- [Frozen contextual policy/table](../evidence/contextual-policy.md), [policy data](../evidence/contextual-policy.json), [audio-report limitations/measurements](../evidence/audio-evaluation.json): no qualified automatic family, no independent listened endpoint labels.
- [Inventory](../evidence/baseline-inventory.md), [canonical comparison](../evidence/baseline-comparison.md): current numeric/original-support/readiness ownership; worker audit delta is recorded above.
- [Phase 2 approval](../evidence/phase-2.md#approved-scope-and-interfaces), [task 3.1](../evidence/phase-2.md#task-31-completion), [task 3.2](../evidence/phase-2.md#task-32-completion): approved scope extension, source changes, proof and limitations.
- [Change ledger](../integration-ledger.md), [project active index](../../../../planning/integration-ledger.md), relevant PIL-45–49. Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence

- [Handoff boundary/state audit](../evidence/phase-2.md#task-32-handoff-boundary).
- [3.1 public RED, approval and regression map](../evidence/phase-2.md#task-31-completion); earlier pause is historical and resolved by “include it”.
- [3.2 worker/TypeScript RED–GREEN and exact focused commands](../evidence/phase-2.md#task-32-completion), including sandbox failure and passing unrestricted correction.
- [Phase 1 policy evaluation](../evidence/phase-1.md#task-13), [contract validation](../evidence/phase-1.md#task-23), [detector-limit correction](../evidence/phase-1.md#task-23-detector-limit-audit-correction).
- [Preserved predecessor](../evidence/phase-1.md#superseded-phase-1-handoff-at-task-32-boundary) is historical completed-Phase-1 evidence, not another resume point.

## Integration ledger state and unresolved owners

Project active/archive: `planning/integration-ledger.md` /
`planning/integration-ledger-closed.md`. Index: **56 Closed / 3 Deferred /
4 In progress / 1 Open**, 64 IDs. Local: **4 In progress / 2 Open**.
Five reciprocal PIL/ICL links/statuses match; no new Closed/Deferred record.

- ICL-1/PIL-45 In progress: encoder/source-support boundary verified; contextual/
  endpoint/diagnostic/new-envelope work **3.3**, real pinned-worker/cache/restart
  **3.4**, labeled actual cuts/listening **6.3**.
- ICL-2/PIL-46 In progress: preview/storage/public wiring/worker freshness
  **4.1–4.4**, end-to-end and final audit **6.2–6.4**.
- ICL-3/PIL-47 Open: actual pinned Python/ONNX/model/FFmpeg setup, failures,
  permissions/cancellation/cleanup **3.4/4.1/6.1**.
- ICL-4/PIL-48 In progress: mounted review/diagnostics/saved-action ownership
  **5.1–5.4/6.2–6.4**.
- ICL-5/PIL-49 In progress: current marked-word producer/reference consumption
  verified; new reviewed/paced/package original-source consumers **4.4/6.2**.
- ICL-6 Open, no PIL: actual implementation/canonical delta-merge audit **6.4**.
- Unrelated Deferred PIL-6/36/37 retain named handoff/video/screenshot triggers;
  not consumed or changed here. No unowned or falsely closed runtime capability.

**Resume:** Clear context, then `$openspec-apply-change improve-acoustic-boundary-recovery`.
Cross-check code/evidence/ledger, rerun focused checks above, reuse unchanged
Phase 2 interfaces and continue with **3.3**. Do not restart Phase 1 or claim a
Phase 2 gate from this task-boundary handoff.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->


## Section 3 handoff boundary

2026-11-08: after the verified Section 3 continuation assessment, the user explicitly
said **“create the handoff”**. This selects a mid-phase **section-boundary** handoff
and stop; no Section 4 classification, tests or implementation is authorized by
that choice. Progress **10/22 overall, Phase 2 4/8**, Section 3 complete; next
section **4**, exact next task **4.1**. No phase gate or whole-change completion.

The predecessor is preserved in [its full historical copy](#task-32-handoff-history),
including original content digest, still-binding decisions, and rebased evidence
links. It cannot select a resume point. The successor carries the original
`npm run build` decision from [Phase 1 approval](phase-1.md#approved-scope-and-interfaces),
with its final source/test pass in [3.3](#task-33-completion).

Focused evidence is reused unchanged from the completed tasks: final 7-file /
130-test policy/native-guard selection and TypeScript build in task 3.3; final
11-file / 125-test provider/startup/cache selection, eight actual-audio cases /
16 real crops and five passing runtime-driver modes in task 3.4; Python source
support checks 6+4 at verified resumption. No source/test or runtime-driver change
followed its last executed checks. Subsequent changes only update task/evidence/
ledger/handoff documents. A new full suite/build merely for handoff replacement
is unnecessary; the full Phase 2 gate remains due after Section 4.

Handoff-specific verification: exact branch/progress/next task, source symbol
existence, current build command, all successor/predecessor Markdown file/anchor
links, single active marker, durable runtime/audio report contents, removed
disposable root, reciprocal PIL/ICL links/statuses, strict OpenSpec validation and
`git diff --check`. Project active/index `planning/integration-ledger.md`; archive
`planning/integration-ledger-closed.md`; local `integration-ledger.md`. Counts remain
64 project IDs (**56 Closed / 3 Deferred / 4 In progress / 1 Open**) and local
**4 In progress / 2 Open**. All five reciprocal links/statuses match; no closure
or deferral. ICL-1/2/3/5 retain Section 4 and production-proof owners, ICL-4
retains mounted UI/production proof, ICL-6 the final delta merge. Unrelated
Deferred PIL-6/36/37 keep their named external-handoff/video/screenshot triggers.

The next session reads the single active `handoff.md`, its Required context and
relied-on supporting proof, cross-checks code/ledger/task state, reruns the exact
focused commands, and reuses unchanged Phase 2 interface approval. Missing hard
endpoint/anchor proof still blocks eligibility; neither this handoff nor the
completed runtime checks authorize a new cut policy or review bypass.


<a id="section-3-pre-feasibility-handoff"></a>
## Superseded Section 3 handoff before feasibility checkpoint

Historical handoff after tasks 3.1–3.4, superseded by the user-approved addition of task 3.5. Original base: `openspec/changes/improve-acoustic-boundary-recovery/`. Complete content preserved with historical markers and rebased Markdown links. Original UTF-8 SHA-256: `1e753798a2e8e72d9de80bffd1afff82789c3631f491a61266bb0d24a2e63254`.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 Section Handoff — INCOMPLETE
> User-selected Section 3 boundary. Resume this phase; Phase 2 is not complete.

**Change/schema/branch:** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery
**Trigger:** Section 3 completed; recommended fresh-session handoff; user said “create the handoff”.
**Boundary assessment:** This session loaded planning/contracts, task-3.3 policy/diagnostic/native-guard behavior and task-3.4 real-worker/cache/legacy investigation. Section 4 has four substantial preview/persistence/runtime/security tasks. Decisions and executed proof are durable; fresh orientation has lower risk than carrying the current load. No context percentage is available or invented. [Detailed assessment](../evidence/phase-2.md#section-3-continuation-assessment).
**Progress:** 10/22 overall · Phase 2: 4/8.
**Phase scope:** Sections 3–4, already approved. Reuse unchanged Phase 2 interfaces on a verified resume; no bounded batch or agent delegation approved.
**Completed section:** 3 — Automatic verification and source safety (3.1–3.4).
**Next section:** 4 — Review persistence and runtime reachability (all four tasks pending).
**Last completed task:** 3.4 — pinned real worker/model/runtime/FFmpeg, cache and legacy verification.
**Next task:** 4.1 — server-bound bounded PCM preview and eligible candidate reads across one/two-source joins, containment/hash/range limits and stale binding rejection. Unstarted.
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.
**Build check:** `npm run build`, unchanged from [approved selection](../evidence/phase-1.md#approved-scope-and-interfaces); final source/tests pass in [task 3.3](../evidence/phase-2.md#task-33-completion). Task 3.4 and this handoff change evidence/documentation only.

## Focused verification for resumption

- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2`
  → **7 files / 130 tests pass** on final source/tests.
- `./node_modules/.bin/vitest run tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-process.test.ts tests/29_add-natural-scene-pauses/acoustic-startup.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts tests/35_improve-acoustic-boundary-recovery --maxWorkers=2`
  → **11 files / 125 tests pass**, unrestricted for recorded process/socket constraints. A process test previously timed out with empty stdout under the sandbox and passed unrestricted; do not raise its timeout to conceal that restriction.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p 'test_*source*.py'`
  → **6 tests pass**, controlled inference/native support, no model-cache dependency.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/29_add-natural-scene-pauses -p test_acoustic_source_bounds.py`
  → **4 tests pass**.

The final task-3.3 broader selection passed **57 files / 1,348 tests**; task 3.4
adds **8 actual-audio cases / 16 real crops**, one cold real provider invocation,
separate-process warm/legacy reads and controlled dependency failures. Exact
commands, results and limitations are in the supporting evidence below. No source
or test changed after those checks. Reuse proof for this documentation-only handoff;
the resuming session reruns focused checks before implementation. Do not mistake
these results for the Phase 2 full-suite/build/integration gate, which remains due
after Section 4.

## Completed behavior and changed public surfaces

- **3.1:** `englishAcousticLexicalReference` in `src/timeline/acoustic-reference.ts`
  retains original lexical spans through NFKD/mark removal/uppercase. Shared
  numeric groups feed requests, expected references and cache validation. Caption
  spelling, raw IDs/support and numeric choice/plan authority remain intact.
- The approved current-reconciliation marked-word correction uses
  `pacingLexicalTokens(text, numericPolicy?)`: explicit current policy selects the
  original-span tokenizer in producer and scene consumers; omitted policy retains
  historical behavior. Current reconciliation stays **3/4**. Corrected full hashes
  must fail stale replay and request regeneration; do not rewrite history or add
  semantic equivalents merely from acoustic folding. [Approved design](../design.md#task-31-approved-lexical-consistency-correction--2026-11-08).
- **3.2:** `scripts/acoustic_boundary_worker.py:verify` emits `originalSupport` and
  `intersectedSupport`, each `{ startSeconds, endSeconds }` in segment-local seconds,
  under the unchanged <=25 ms + 1e-7 s intersection rule. Existing start/end fields
  alias the intersection. `SceneSpeechEdgeWord` adds the optional audit pair for
  existing-envelope compatibility; supplied pairs must be complete/finite/positive,
  match aliases and exact source intersection. Never fabricate missing originals
  for historical evidence.
- **3.3:** `src/timeline/boundary-acoustic-policy.ts` adds direct-import
  `assessAuditedBoundaryCrops({ binding, crops, expectedContextHashes })` returning
  **`strict-support`** with detached crops or **`blocked`** with diagnostics.
  `strict-support` is a pre-decision score assessment, **not cut or review authority**.
  Callers independently derive current source binding/context hashes and verify
  all native PCM/ownership/order/coverage guards. Low lexical scores remain blocked
  under the evaluated policy, including endpoint-shaped unqualified claims.
- `inspectBoundaryObservationContract` in
  `src/timeline/boundary-contract-validation.ts` shares required audited-crop
  validation with the new-envelope reader; portable `compatible` is never PCM
  safety or source-currentness proof. `assessBoundaryCropSupport` expects already
  version-validated crops; never use it as a portable validator.
- Optional `ProductionTimelineIssue.boundaryDiagnostic` carries the exact cause,
  affected original owners, optional native range and stable source-bound identity.
  The live strict resolver distinguishes lexical/endpoint/crop/native speech,
  ambiguity and displacement causes, retains both failed words and bounds noise
  fragments. Observed spelling comes from validated original evidence when present;
  corrected effective spelling is separate. Existing strict accepted cuts and all
  ten limits are unchanged. UI projection/presentation remains later work.
- **3.4:** real TS provider → pinned Python/ONNX/FFmpeg → audited evidence verified
  on copied repository audio. Separate processes reuse saved current evidence with
  zero workers; source/reference/context/model/runtime drift rejects reuse. Real
  missing/corrupt model, drifted disposable runtime manifest and absent FFmpeg block.
  Valid archived acoustic **1/2** history stays readable/unchanged but cannot
  authorize new sources. Older snapshots missing runtime identity remain invalid.
  FFmpeg/FFprobe binary identities are recorded; no new exact-version pin was added.

## Still-binding safety and runtime decisions

- `contextual-boundary-v1` qualifies **zero new automatic families**. The worker
  audits whole-word support but **still lacks independently timed endpoint and
  flanking-anchor proof**. Quiet, means, first/last character scores, shape-valid
  endpoint fields and listening alone cannot fabricate this proof or review
  eligibility. Keep missing/unsafe/ambiguous evidence blocked. A materially new
  qualification/evidence design requires a decision before implementation.
- Preserve strict full-gap PCM, complete-word refinement and all ten limits:
  amplitude .001, quiet/crop spread 40 ms, character .5 / word mean .85, endpoint
  movement 750 ms, outgoing tail 500 ms, incoming distance 100 ms, model window and
  ownership guard 25 ms. Crops retain 100/180 ms padding; intersection tolerance
  remains 1e-7 s. No new model/provider or implicit download/TTS/Whisper fallback.
- Active writers remain acoustic **2/3**, pacing **3/3**. Staged acoustic **3/4**,
  pacing **4/4**, review document **1** must be deployed with version-aware readers
  before writers and coordinated successors. Task 3.3 supplies observation reading,
  not new contextual acceptance/publication. Tasks **4.1–4.4** own current native
  adapters, reviewed evidence and generation/freshness integration. Never relabel
  legacy/current evidence or mutate frozen package bytes.
- `BoundarySourceBinding` binds approved editorial, raw/reconciliation/reference,
  original ownership, actual native media, exact model/runtime/policy and all limits;
  pause/lead-in tuning is excluded. Preserve complete numeric groups and actual
  current reconciliation identities, with independently reproduced source proof.
- Review read/confirm/revoke/audio service, command and HTTP/client contracts are
  still **declarations**. Server owns candidate/preview IDs and ranges; requests
  carry expected binding/revision, explicit listening/note/actor, never arbitrary
  paths/coordinates/force flags. Tasks **4.1/4.2** own preview/eligibility/storage;
  **4.3** owns factory/default startup/exports/dispatch/Fastify/client wiring.
- Review path is `artifacts/production-timeline/boundary-reviews.json`, project
  revision with immutable hash-chained confirm/revoke history. CAS actual prior
  bytes and revalidate sources inside commit coordination before atomic replacement.
  Save acknowledgment owns exact project/boundary/binding/revision, independent of
  readiness refresh; saving activates nothing. **4.4** owns normal coordinated
  media/caption/timeline successors and reviewed decision consumers.
- Readiness stays read-only: no inference, initialization, recovery lease/journal
  repair or review writes. Preserve actual source/document checks in two fresh
  passes/final barriers and independent enqueue/launch validation, operation-local
  reuse, **60,000 ms** reads and <=**5,000 ms**/remaining-budget discovery, admission
  through actual cleanup. Explicit inference/preview/render execution limits are
  separate; new preview resource limits/cleanup still need their owning task.
- Preserve combined single Render/Outputs inspection and exact saved-action ownership,
  stale-script → audio, old numeric timing → timing generation, optional versus
  required pronunciation labels. No new review UI is delivered yet.
- User requested continue-or-handoff checkpoints after completed tasks; no batching
  or delegation was approved. Reuse Phase 2 interface approval on verified resume
  unless materially changed; that approval is not permission for a new cut policy.

## Required context

- [Tasks/phase plan](../tasks.md), [proposal](../proposal.md), complete [design](../design.md).
- Complete [timeline delta](../specs/production-timeline/spec.md), [shell delta](../specs/local-frontend-backend-shell/spec.md), canonical [timeline](../../../specs/production-timeline/spec.md) and [shell](../../../specs/local-frontend-backend-shell/spec.md).
- Complete [recovery contracts](../evidence/recovery-contracts.md) and [public contract audit](../evidence/phase-1-public-contract-audit.md): exact binding/observations/discriminants, transport, eligibility, storage and future ownership.
- Staged source contracts: `src/shared/acoustic-boundary-contracts.ts`, `src/shared/boundary-review-contracts.ts`, `src/timeline/review-aware-pacing-contract.ts`, `src/timeline/boundary-review-service-contract.ts`, `src/entrypoint/boundary-review-command-contract.ts`, `src/timeline/boundary-contract-validation.ts`; cross-check before consumption.
- [Frozen policy](../evidence/contextual-policy.md), [policy data](../evidence/contextual-policy.json), [original evaluation limitations](../evidence/audio-evaluation.json) and [current real worker/audio report](../evidence/task-34-audio-evaluation.json). No new independently listened endpoint labels.
- [Baseline inventory](../evidence/baseline-inventory.md), [canonical comparison](../evidence/baseline-comparison.md), [Phase 2 approval](../evidence/phase-2.md#approved-scope-and-interfaces), [task 3.3](../evidence/phase-2.md#task-33-completion), [task 3.4](../evidence/phase-2.md#task-34-completion); use the live policy/diagnostic source files named above.
- [Local ledger](../integration-ledger.md), [project active index](../../../../planning/integration-ledger.md), relevant PIL-45–49; archive `planning/integration-ledger-closed.md` via the index. Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence

- [Section 3 boundary verification/state](../evidence/phase-2.md#section-3-handoff-boundary) and [assessment](../evidence/phase-2.md#section-3-continuation-assessment).
- [3.3 RED/GREEN/scenario/build proof](../evidence/phase-2.md#task-33-completion), including final 1,348-test regression and original/effective diagnostic correction.
- [3.4 exact commands/scenarios/limitations](../evidence/phase-2.md#task-34-completion), [durable runtime report](../evidence/task-34-runtime-report.json), [reproducible driver](../evidence/task-34-runtime-probe.mts). Its disposable project was removed after reports were frozen; raw `/tmp` outputs are not required proof.
- [3.1 approved Unicode producer/consumer proof](../evidence/phase-2.md#task-31-completion), [3.2 native-support proof](../evidence/phase-2.md#task-32-completion), [Phase 1 policy](../evidence/phase-1.md#task-13), [portable contract proof](../evidence/phase-1.md#task-23), [limit audit correction](../evidence/phase-1.md#task-23-detector-limit-audit-correction).
- [Preserved prior task-3.2 handoff](../evidence/phase-2.md#task-32-handoff-history) is historical, not another active resume point.

## Integration ledger state and unresolved owners

Project active/archive: `planning/integration-ledger.md` /
`planning/integration-ledger-closed.md`. Index: **56 Closed / 3 Deferred /
4 In progress / 1 Open**, 64 IDs; local **4 In progress / 2 Open**.
Five reciprocal links/statuses agree; no Closed/Deferred transition.

- **ICL-1/PIL-45 In progress:** encoder/audited support, fail-closed policy and
  real provider/restart proof verified. Current native/reviewed consumers
  **4.1–4.4**, actual labeled cuts/listening **6.3** remain.
- **ICL-2/PIL-46 In progress:** all preview/storage/public wiring/worker-safe
  freshness **4.1–4.4**, end-to-end/final closure **6.2–6.4**.
- **ICL-3/PIL-47 Open:** installed identities and controlled failure/cleanup
  proof verified; fresh/offline/configuration/preview/storage/permission/setup
  documentation and complete resource/cancellation proof **4.1/6.1** remain.
- **ICL-4/PIL-48 In progress:** exact diagnostic producer verified; mounted
  review/presentation/saved-action ownership **5.1–5.4/6.2–6.4** remain.
- **ICL-5/PIL-49 In progress:** current marked-word authority and original versus
  effective diagnostic ownership verified; reviewed/paced/package consumers
  **4.4/6.2** remain.
- **ICL-6 Open**, no PIL: actual implementation/canonical delta-merge audit **6.4**.
- Unrelated Deferred PIL-6/36/37 retain external-handoff/video/screenshot triggers;
  they are not consumed or changed here. No unowned or falsely closed runtime path.

**Resume:** Clear context, then `$openspec-apply-change improve-acoustic-boundary-recovery`.
Cross-check code/evidence/ledger, rerun focused checks, reuse unchanged approved
Phase 2 interfaces and begin **4.1**. Do not restart Section 3, claim a Phase 2
gate, or enable a new contextual/review bypass from this handoff.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->


## Approved feasibility checkpoint plan update

2026-11-08: after discussion of the unproven central recovery goal, the user
approved updating the current change files (“ok do that”). This authorizes the
planning revision; the investigation has **not** run in this update.

Added pending exploratory task **3.5** and the complete
[bounded investigation plan](../feasibility-plan.md). Original task IDs and all ten
completed checkboxes/proofs remain unchanged. There are now **23 tasks**,
**10 complete / 13 pending**. Phase allocation is **6 / 9 / 8**; Phase 2 is **4/9**.
Section 3 is reopened only for its new fifth task; all Section 4 tasks remain
pending and gated on the feasibility report and an explicit user disposition.
The previous “Section 3 complete” statement remains true for its original four
tasks at that historical boundary; it is not the current resume scope.

Primary sample is the original “looks.” → “Schrödinger” transition, with availability
and bindings still unconfirmed. No actual accented-name recording exists in the
portable evaluation corpus. The bounded pass uses one primary transition, the
existing two context crops and explicit safe/unsafe controls; it must establish
source/label provenance, reproduce the actual failure and distinguish available
measurements from missing independent endpoint/anchor proof. Outcomes are
demonstrated / not demonstrated / inconclusive, with precise report requirements.
A completed investigation alone neither delivers recovery nor opens Section 4.
One positive case cannot qualify an automatic family or waive any existing guard.

Updated proposal/design/tasks, local ICL-1/2 and project PIL-45/46, and the active
handoff. No production code, tests, capability specs, thresholds, policy data,
operator inputs or previous execution results changed. Existing source tests/build
remain historical proof for unchanged implementation; this planning edit uses
strict OpenSpec, task/count/checkbox preservation, ledger reciprocity, Markdown
file/anchor links, single current handoff and whitespace checks. No runtime test
is claimed for the unexecuted investigation. Build command remains `npm run build`.

Ledger statuses/counts are unchanged: project 56 Closed / 3 Deferred / 4 In progress /
1 Open, local 4 In progress / 2 Open. ICL-1/PIL-45 owns unproven feasibility through
3.5; ICL-2/PIL-46 carries the prerequisite before 4.1–4.4. No new record, closure
or deferral. The superseded complete handoff is preserved
[above](#section-3-pre-feasibility-handoff). Next resume task is **3.5**, not 4.1.

Planning-update validation: strict OpenSpec and `git diff --check` pass; a scoped
state/link audit verifies 98 Markdown file/anchor references across updated
proposal/design/tasks/plan/handoff and the preserved predecessor, all ten original
completed IDs, 6/9/8 phase counts and six sections.
`openspec instructions apply --change improve-acoustic-boundary-recovery --json`
reports **total 23 / complete 10 / remaining 13**, with **3.5** first pending.
Five reciprocal local/project ledger links/statuses and unchanged counts match.
The prior complete handoff and its original digest were verified before atomic
replacement. Only `handoff.md` participates as the current resume source; evidence
copies are historical. No implementation checks were rerun for this documentation
revision, and no feasibility success is claimed.


## Task 3.5 completion

2026-11-08, matching branch, schema spec-driven. Verified incomplete-Phase-2
resume; unchanged approved interfaces and `npm run build` retained. Scope: the
approved bounded feasibility investigation only, no Section 4 implementation.
Classification: **exploratory-design**; completion level: **not runtime-facing**.
RED skipped because no runtime behavior/contract is changed. Wrong-classification
protection: real public input/provider/resolver replay, unchanged source/copy
hashes, focused regressions, strict OpenSpec and scoped diff review. Findings,
acceptance mapping, exact probe commands, measurements, provenance and limitations
are authoritative in [feasibility-report.md](feasibility-report.md).

### Resume verification and audit

Executed before investigation:

- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2 > /tmp/acoustic-task35-resume.log 2>&1`
  → exit 0, **7 files / 130 tests**, 3.49 s.
- `./node_modules/.bin/vitest run tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-process.test.ts tests/29_add-natural-scene-pauses/acoustic-startup.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts tests/35_improve-acoustic-boundary-recovery --maxWorkers=2 > /tmp/acoustic-task35-runtime-regression.log 2>&1`
  → exit 0, **11 files / 125 tests**, 10.90 s, unrestricted for recorded child/socket requirements.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p 'test_*source*.py'`
  → exit 0, **6 tests**.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/29_add-natural-scene-pauses -p test_acoustic_source_bounds.py`
  → exit 0, **4 tests**.

Complete context: current handoff/tasks/proposal/design/feasibility plan, both
capability deltas and canonical specs; recovery contracts/public audit, policy,
baseline inventory/comparison, relevant Phase 2 approvals/3.3/3.4/plan-update proof,
staged contracts and current input/worker/context/resolver/media/order seams.
No formal blocked-by metadata. Installed model/runtime/FFmpeg remain existing
dependencies; actionable setup and remaining fresh/offline/preview/storage proof
retain ICL-3/PIL-47 owners 4.1/6.1. The project active index/archive paths are
`planning/integration-ledger.md` / `planning/integration-ledger-closed.md`;
local ledger `integration-ledger.md`. Counts and five reciprocal links/statuses
agree: project **56 Closed / 3 Deferred / 4 In progress / 1 Open**, local
**4 In progress / 2 Open**. Archived/unrelated Deferred records were not changed.

### Result and scenario map

- Actual original source/current approvals/reconciliation/ownership: recovered
  and independently read through normal source adapters on disposable copies.
- Original rejection: real provider one worker / two crops, followed by public
  resolver. Incoming lexical and missing endpoint proof block; no crop disagreement.
- Native safety investigation: two complete >=40 ms quiet runs; only one passes
  numeric/model-relative guards. Real resolver replay with both runs remains
  blocked. Conditional derived-order public check passes; no score edits.
- Independent proof: worker internally has joint CTC character frames, but emits
  no qualified independent timed endpoint/flanking-anchor evidence. No such
  observations or listening labels were fabricated. Overall **inconclusive**.
- Controls: exactly safe-by-construction full-source join and synthetically
  attenuated speech interior, two crops each; labels and limits of control proof
  are explicit. No contextual family qualification or full review-runtime claim.
- Preservation/listening: original/copy 75-file hashes unchanged, untouched
  native excerpt PCM equality verified. No operator listening obtained and no
  cut/pause demo constructed because prerequisites failed. Disposable root removed.

No production public surface changed. New change-local evidence consists of the
report, reproducible manual probe/helper scripts, measurements and untouched WAV
excerpt. These are exploratory artifacts, not production paths or new test cases.
Ledger delta: ICL-1/PIL-45 records inconclusive original-case feasibility;
ICL-2/PIL-46 records pending user disposition before 4.1. Statuses unchanged;
no new obligation, closure or deferral. Completed-task state becomes **11/23**,
Phase 2 **5/9**; Section 3 complete, Phase 2 incomplete. Section 4 remains gated.

### Documentation verification

`openspec validate improve-acoustic-boundary-recovery --strict` → PASS;
`git diff --check` → PASS. Scoped Python audit → all task-35 JSON parses,
all task-35 Python scripts parse without bytecode generation, 75-file source/copy
hash and exact native-excerpt assertions retained, five reciprocal local/project
ledger links/statuses match, counts match index, report/current-handoff/local-ledger
file links resolve, disposable root absent. Task count verified 11 checked / 12
pending. No production file is edited by this task; no full phase/build gate claimed.

### Section 3 decision pause

The current session has loaded contracts, regression evidence, real-source
measurements and the unresolved feasibility question; no context percentage is
inferred. Section 4 has four substantial behavior/runtime tasks spanning native
preview, eligibility, CAS history, public startup/command/HTTP/client and worker-safe
freshness/publication. Implementing them cannot resolve the missing independent
proof by itself. Recommend deciding/revising the evidence approach first, then
resuming implementation in fresh context after artifacts/interfaces are approved.
Report, exact measurements, commands, source manifest and unchanged public contracts
make that resumption recoverable. A context/handoff choice alone does not satisfy
the mandatory feasibility disposition. User decision remains pending; no next
section is classified or begun. This is an issue/decision pause, not a Phase 2 gate
or a user-selected completed-section handoff.


## Superseded unexecuted feasibility checkpoint handoff

Historical predecessor, preserved before task-3.5 decision-pause update. Original SHA-256: `169b3307f9d32bc5b6bd131d209791bbced15680fed11e55d6f3c3883802967d`. Markdown links adjusted for this evidence directory.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 Feasibility Checkpoint Handoff — INCOMPLETE
> User-approved plan revision: investigate task 3.5 before Section 4. Phase 2 remains incomplete.

**Change/schema/branch:** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery
**Trigger:** User approved a bounded feasibility investigation before Section 4 (“ok do that”). This updates the previous handoff; the investigation is unexecuted.
**Boundary assessment:** Completed conservative verification and real-worker/cache proof do not establish recovery of the original difficult case. The user approved checking feasibility before further review runtime investment. Source availability and independent endpoint/anchor proof remain unconfirmed. [Planning decision](../evidence/phase-2.md#approved-feasibility-checkpoint-plan-update).
**Progress:** 10/23 overall · Phase 2: 4/9.
**Phase scope:** Sections 3–4; revised nine-task Phase 2 approved by the user. Existing implementation interfaces remain approved when unchanged. Task 3.5 grants no new acceptance/evidence contract, batching or delegation.
**Completed scope:** Original Section 3 tasks 3.1–3.4 remain complete; expanded Section 3 has task 3.5 pending.
**Next section:** Continue Section 3 at the new feasibility checkpoint. Section 4 remains gated.
**Last completed task:** 3.4 — pinned real worker/model/runtime/FFmpeg, cache and legacy verification.
**Next task:** 3.5 — bounded exploratory feasibility investigation of the original “looks.” → “Schrödinger” transition. Read the complete plan before doing any investigation. Unstarted.
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.
**Build check:** `npm run build`, unchanged from [approved selection](../evidence/phase-1.md#approved-scope-and-interfaces); final source/tests pass in [task 3.3](../evidence/phase-2.md#task-33-completion). Task 3.4 and this handoff change evidence/documentation only.

## Feasibility gate before Section 4

Read the complete [feasibility plan](../feasibility-plan.md) and
[approved design revision](../design.md#feasibility-checkpoint). Locate the actual
recording/timing/bindings read-only and work on disposable copies; availability
has not been verified. The existing portable corpus has no actual accented-name
recording. Missing original inputs or required labels mean **inconclusive**, not
an easy substitute or an invented safe result.

Bound this pass to one primary transition, existing 100/180 ms crops and explicit
safe/unsafe controls. Reproduce the real failure, determine whether required
independent endpoint/anchor and native cut evidence can be justified, and preserve
source samples exactly for any demonstration. Record findings and provenance in
`evidence/feasibility-report.md` (not created yet). No production policy changes,
new model/provider, implicit download/TTS/Whisper, threshold tuning, operator-project
writes or Section 4 implementation are authorized by this exploratory task.

Report **demonstrated / not demonstrated / inconclusive**, then stop for the user
to decide proceed/revise/narrow or obtain identified missing inputs. Completing 3.5
alone does not open Section 4. Material evidence/contract changes require a decision
before implementation. One positive case does not qualify an automatic family.

## Focused verification for resumption

- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2`
  → **7 files / 130 tests pass** on final source/tests.
- `./node_modules/.bin/vitest run tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-process.test.ts tests/29_add-natural-scene-pauses/acoustic-startup.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts tests/35_improve-acoustic-boundary-recovery --maxWorkers=2`
  → **11 files / 125 tests pass**, unrestricted for recorded process/socket constraints. A process test previously timed out with empty stdout under the sandbox and passed unrestricted; do not raise its timeout to conceal that restriction.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p 'test_*source*.py'`
  → **6 tests pass**, controlled inference/native support, no model-cache dependency.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/29_add-natural-scene-pauses -p test_acoustic_source_bounds.py`
  → **4 tests pass**.

The final task-3.3 broader selection passed **57 files / 1,348 tests**; task 3.4
adds **8 actual-audio cases / 16 real crops**, one cold real provider invocation,
separate-process warm/legacy reads and controlled dependency failures. Exact
commands, results and limitations are in the supporting evidence below. No source
or test changed after those checks. Reuse proof for this documentation-only handoff;
the resuming session reruns focused checks before implementation. Do not mistake
these results for the Phase 2 full-suite/build/integration gate, which remains due
after Section 4.

## Completed behavior and changed public surfaces

- **3.1:** `englishAcousticLexicalReference` in `src/timeline/acoustic-reference.ts`
  retains original lexical spans through NFKD/mark removal/uppercase. Shared
  numeric groups feed requests, expected references and cache validation. Caption
  spelling, raw IDs/support and numeric choice/plan authority remain intact.
- The approved current-reconciliation marked-word correction uses
  `pacingLexicalTokens(text, numericPolicy?)`: explicit current policy selects the
  original-span tokenizer in producer and scene consumers; omitted policy retains
  historical behavior. Current reconciliation stays **3/4**. Corrected full hashes
  must fail stale replay and request regeneration; do not rewrite history or add
  semantic equivalents merely from acoustic folding. [Approved design](../design.md#task-31-approved-lexical-consistency-correction--2026-11-08).
- **3.2:** `scripts/acoustic_boundary_worker.py:verify` emits `originalSupport` and
  `intersectedSupport`, each `{ startSeconds, endSeconds }` in segment-local seconds,
  under the unchanged <=25 ms + 1e-7 s intersection rule. Existing start/end fields
  alias the intersection. `SceneSpeechEdgeWord` adds the optional audit pair for
  existing-envelope compatibility; supplied pairs must be complete/finite/positive,
  match aliases and exact source intersection. Never fabricate missing originals
  for historical evidence.
- **3.3:** `src/timeline/boundary-acoustic-policy.ts` adds direct-import
  `assessAuditedBoundaryCrops({ binding, crops, expectedContextHashes })` returning
  **`strict-support`** with detached crops or **`blocked`** with diagnostics.
  `strict-support` is a pre-decision score assessment, **not cut or review authority**.
  Callers independently derive current source binding/context hashes and verify
  all native PCM/ownership/order/coverage guards. Low lexical scores remain blocked
  under the evaluated policy, including endpoint-shaped unqualified claims.
- `inspectBoundaryObservationContract` in
  `src/timeline/boundary-contract-validation.ts` shares required audited-crop
  validation with the new-envelope reader; portable `compatible` is never PCM
  safety or source-currentness proof. `assessBoundaryCropSupport` expects already
  version-validated crops; never use it as a portable validator.
- Optional `ProductionTimelineIssue.boundaryDiagnostic` carries the exact cause,
  affected original owners, optional native range and stable source-bound identity.
  The live strict resolver distinguishes lexical/endpoint/crop/native speech,
  ambiguity and displacement causes, retains both failed words and bounds noise
  fragments. Observed spelling comes from validated original evidence when present;
  corrected effective spelling is separate. Existing strict accepted cuts and all
  ten limits are unchanged. UI projection/presentation remains later work.
- **3.4:** real TS provider → pinned Python/ONNX/FFmpeg → audited evidence verified
  on copied repository audio. Separate processes reuse saved current evidence with
  zero workers; source/reference/context/model/runtime drift rejects reuse. Real
  missing/corrupt model, drifted disposable runtime manifest and absent FFmpeg block.
  Valid archived acoustic **1/2** history stays readable/unchanged but cannot
  authorize new sources. Older snapshots missing runtime identity remain invalid.
  FFmpeg/FFprobe binary identities are recorded; no new exact-version pin was added.

## Still-binding safety and runtime decisions

- `contextual-boundary-v1` qualifies **zero new automatic families**. The worker
  audits whole-word support but **still lacks independently timed endpoint and
  flanking-anchor proof**. Quiet, means, first/last character scores, shape-valid
  endpoint fields and listening alone cannot fabricate this proof or review
  eligibility. Keep missing/unsafe/ambiguous evidence blocked. A materially new
  qualification/evidence design requires a decision before implementation.
- Preserve strict full-gap PCM, complete-word refinement and all ten limits:
  amplitude .001, quiet/crop spread 40 ms, character .5 / word mean .85, endpoint
  movement 750 ms, outgoing tail 500 ms, incoming distance 100 ms, model window and
  ownership guard 25 ms. Crops retain 100/180 ms padding; intersection tolerance
  remains 1e-7 s. No new model/provider or implicit download/TTS/Whisper fallback.
- Active writers remain acoustic **2/3**, pacing **3/3**. Staged acoustic **3/4**,
  pacing **4/4**, review document **1** must be deployed with version-aware readers
  before writers and coordinated successors. Task 3.3 supplies observation reading,
  not new contextual acceptance/publication. Tasks **4.1–4.4** own current native
  adapters, reviewed evidence and generation/freshness integration. Never relabel
  legacy/current evidence or mutate frozen package bytes.
- `BoundarySourceBinding` binds approved editorial, raw/reconciliation/reference,
  original ownership, actual native media, exact model/runtime/policy and all limits;
  pause/lead-in tuning is excluded. Preserve complete numeric groups and actual
  current reconciliation identities, with independently reproduced source proof.
- Review read/confirm/revoke/audio service, command and HTTP/client contracts are
  still **declarations**. Server owns candidate/preview IDs and ranges; requests
  carry expected binding/revision, explicit listening/note/actor, never arbitrary
  paths/coordinates/force flags. Tasks **4.1/4.2** own preview/eligibility/storage;
  **4.3** owns factory/default startup/exports/dispatch/Fastify/client wiring.
- Review path is `artifacts/production-timeline/boundary-reviews.json`, project
  revision with immutable hash-chained confirm/revoke history. CAS actual prior
  bytes and revalidate sources inside commit coordination before atomic replacement.
  Save acknowledgment owns exact project/boundary/binding/revision, independent of
  readiness refresh; saving activates nothing. **4.4** owns normal coordinated
  media/caption/timeline successors and reviewed decision consumers.
- Readiness stays read-only: no inference, initialization, recovery lease/journal
  repair or review writes. Preserve actual source/document checks in two fresh
  passes/final barriers and independent enqueue/launch validation, operation-local
  reuse, **60,000 ms** reads and <=**5,000 ms**/remaining-budget discovery, admission
  through actual cleanup. Explicit inference/preview/render execution limits are
  separate; new preview resource limits/cleanup still need their owning task.
- Preserve combined single Render/Outputs inspection and exact saved-action ownership,
  stale-script → audio, old numeric timing → timing generation, optional versus
  required pronunciation labels. No new review UI is delivered yet.
- User requested continue-or-handoff checkpoints after completed tasks; no batching
  or delegation was approved. Reuse Phase 2 interface approval on verified resume
  unless materially changed; that approval is not permission for a new cut policy.

## Required context

- [Tasks/phase plan](../tasks.md), [proposal](../proposal.md), complete [design](../design.md), complete [feasibility plan](../feasibility-plan.md). The user-approved next scope is exploratory task 3.5; Section 4 requires a later report/disposition.
- Complete [timeline delta](../specs/production-timeline/spec.md), [shell delta](../specs/local-frontend-backend-shell/spec.md), canonical [timeline](../../../specs/production-timeline/spec.md) and [shell](../../../specs/local-frontend-backend-shell/spec.md).
- Complete [recovery contracts](../evidence/recovery-contracts.md) and [public contract audit](../evidence/phase-1-public-contract-audit.md): exact binding/observations/discriminants, transport, eligibility, storage and future ownership.
- Staged source contracts: `src/shared/acoustic-boundary-contracts.ts`, `src/shared/boundary-review-contracts.ts`, `src/timeline/review-aware-pacing-contract.ts`, `src/timeline/boundary-review-service-contract.ts`, `src/entrypoint/boundary-review-command-contract.ts`, `src/timeline/boundary-contract-validation.ts`; cross-check before consumption.
- [Frozen policy](../evidence/contextual-policy.md), [policy data](../evidence/contextual-policy.json), [original evaluation limitations](../evidence/audio-evaluation.json) and [current real worker/audio report](../evidence/task-34-audio-evaluation.json). No new independently listened endpoint labels.
- [Baseline inventory](../evidence/baseline-inventory.md), [canonical comparison](../evidence/baseline-comparison.md), [Phase 2 approval](../evidence/phase-2.md#approved-scope-and-interfaces), [task 3.3](../evidence/phase-2.md#task-33-completion), [task 3.4](../evidence/phase-2.md#task-34-completion); use the live policy/diagnostic source files named above.
- [Local ledger](../integration-ledger.md), [project active index](../../../../planning/integration-ledger.md), relevant PIL-45–49; archive `planning/integration-ledger-closed.md` via the index. Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence

- [Approved feasibility plan revision](../evidence/phase-2.md#approved-feasibility-checkpoint-plan-update) and [preserved prior Section 3 handoff](../evidence/phase-2.md#section-3-pre-feasibility-handoff). Prior 10/22 / 4/8 counts are historical; current counts are 10/23 / 4/9.

- [Section 3 boundary verification/state](../evidence/phase-2.md#section-3-handoff-boundary) and [assessment](../evidence/phase-2.md#section-3-continuation-assessment).
- [3.3 RED/GREEN/scenario/build proof](../evidence/phase-2.md#task-33-completion), including final 1,348-test regression and original/effective diagnostic correction.
- [3.4 exact commands/scenarios/limitations](../evidence/phase-2.md#task-34-completion), [durable runtime report](../evidence/task-34-runtime-report.json), [reproducible driver](../evidence/task-34-runtime-probe.mts). Its disposable project was removed after reports were frozen; raw `/tmp` outputs are not required proof.
- [3.1 approved Unicode producer/consumer proof](../evidence/phase-2.md#task-31-completion), [3.2 native-support proof](../evidence/phase-2.md#task-32-completion), [Phase 1 policy](../evidence/phase-1.md#task-13), [portable contract proof](../evidence/phase-1.md#task-23), [limit audit correction](../evidence/phase-1.md#task-23-detector-limit-audit-correction).
- [Preserved prior task-3.2 handoff](../evidence/phase-2.md#task-32-handoff-history) is historical, not another active resume point.

## Integration ledger state and unresolved owners

Project active/archive: `planning/integration-ledger.md` /
`planning/integration-ledger-closed.md`. Index: **56 Closed / 3 Deferred /
4 In progress / 1 Open**, 64 IDs; local **4 In progress / 2 Open**.
Five reciprocal links/statuses agree; no Closed/Deferred transition.

- **ICL-1/PIL-45 In progress:** encoder/audited support, fail-closed policy and
  real provider/restart proof verified; original-case recovery remains unproven.
  Task **3.5** owns the feasibility result and user decision before Section 4. Current native/reviewed consumers
  **4.1–4.4**, actual labeled cuts/listening **6.3** remain.
- **ICL-2/PIL-46 In progress:** Section 4 is gated on task **3.5** and explicit user disposition; all preview/storage/public wiring/worker-safe
  freshness **4.1–4.4**, end-to-end/final closure **6.2–6.4**.
- **ICL-3/PIL-47 Open:** installed identities and controlled failure/cleanup
  proof verified; fresh/offline/configuration/preview/storage/permission/setup
  documentation and complete resource/cancellation proof **4.1/6.1** remain.
- **ICL-4/PIL-48 In progress:** exact diagnostic producer verified; mounted
  review/presentation/saved-action ownership **5.1–5.4/6.2–6.4** remain.
- **ICL-5/PIL-49 In progress:** current marked-word authority and original versus
  effective diagnostic ownership verified; reviewed/paced/package consumers
  **4.4/6.2** remain.
- **ICL-6 Open**, no PIL: actual implementation/canonical delta-merge audit **6.4**.
- Unrelated Deferred PIL-6/36/37 retain external-handoff/video/screenshot triggers;
  they are not consumed or changed here. No unowned or falsely closed runtime path.

**Resume:** Clear context, then `$openspec-apply-change improve-acoustic-boundary-recovery`.
Cross-check code/evidence/ledger, rerun focused checks, reuse unchanged approved
Phase 2 interfaces and begin **3.5** under the approved exploratory plan. Preserve
completed 3.1–3.4. Do not begin **4.1** before the report and user disposition,
claim a Phase 2 gate, or enable a contextual/review bypass from this handoff.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->


## Approved human review and omitted-pause plan revision

2026-11-08: after the task-3.5 report and discussion, the user instructed:
“Ok, do the changes for the remaining sections, and again the idea is that we try
to solve each issue or blocker as we currently have already done, but in cases
where safe pause is not found like the sample on shrödinger, then we fall to the
ones we talked about”. This records the explicit **revise** disposition and
remaining-plan authorization. It supersedes the previous pending decision gate;
it does not change the inconclusive original-audio finding or invent listening.

Planning scope: update remaining Sections 4–6, proposal/design/capability deltas,
current handoff and local/project obligations. All eleven completed task texts and
checkboxes are byte-equal to the pre-revision list. Two new pending tasks: **4.0**
(revised policy/version-aware contracts/readers) and **4.5** (unchanged-audio
per-boundary omission and visual mapping). Allocation **6/11/8**, 25 total,
11 complete / 14 pending, Phase 2 5/11. No runtime task is checked by this edit.

Current contract: [approved recovery policy revision](../recovery-policy-revision.md).
Existing automatic strict/refinement paths and all prior attempted recovery remain
first; no new automatic family qualifies. Explicit original/proposed listening can
replace declared missing model endpoint/anchor proof and lexical certainty for
otherwise server-eligible quiet points. Positive speech conflicts, crop disagreement,
source/ownership/order/coverage failures cannot be confirmed. Missing eligible
confirmation or no candidate permits zero added silence at that source-valid
boundary with a truthful omission outcome; hard source/reference/runtime/storage
or invalid original scene mapping still blocks. This changes evidence authority
and the mandatory-pause rule explicitly; it is not just a lower score threshold.

Task 4.0 owns new policy boundary-recovery-v2, decision envelope 4/5, pacing 5/5,
review document 2, separate omitted outcomes/no fictitious cut, reader-first
migration and public negative tests. Worker measurement protocol/2/3 and current
reconciliation 3/4 remain. v1 policy/old staged contracts and completed proofs stay
historical; their old endpoint requirement is not applied to the new listening
family. Other retained guards, exact sample preservation, coordinated publication,
60-second read-only inspection/five-second discovery and independent actual-source/
review-document freshness/launch checks remain required.

Verification: `openspec validate improve-acoustic-boundary-recovery --strict`
passes. Initial wording had SHALL on a continuation line; the validator requires
it in its parsed requirement opening. Rephrasing that opening resolved the
artifact validation failure without a semantic change. Existing `audit-baseline.py`
`audit()` was executed through import and saved to a **new**
[recovery-policy-comparison.json](recovery-policy-comparison.json), preserving the
historical baseline JSON. Structural result: 54 canonical requirements, seven
explicit modifications / 47 unchanged, all 31 existing scenario names in those
requirements retained and 34 added. This is structural proof only; current design
records the deliberate semantic review/pause/visibility changes. Full semantic
implementation/delta-merge proof remains 6.4.

Scoped verification also checks original completed-task equality, unique task IDs,
6/11/8 section/phase counts, CLI next task 4.0, Markdown file/anchor links, single
active handoff, reciprocal five local/project statuses and unchanged ledger counts,
plus `git diff --check`. Planning-only: no source/test/installed runtime/operator
project/canonical spec or prior evaluation artifact is edited, no model run or
build is claimed. Build gate remains `npm run build` from the existing approval.
No batching/delegation/task-continuation permission is inferred beyond this plan
revision; use the existing task-by-task checkpoints during implementation.

ICL-1/PIL-45 carries new-policy review eligibility; ICL-2/PIL-46 carries review and
omission runtime/startup/worker/publication; ICL-4/PIL-48 carries optional review
and honest omitted presentation; ICL-5/PIL-49 carries caption/numeric/currentness
through all three outcomes. ICL-3/PIL-47 setup owners and ICL-6 final canonical merge
remain. All statuses unchanged: project 56 Closed / 3 Deferred / 4 In progress /
1 Open; local 4 In progress / 2 Open. Approval and docs close no runtime obligation.

The predecessor is preserved below; **handoff.md** alone is current. Next work
is **4.0**, not another feasibility investigation or a requirement to obtain missing
model endpoints before implementing the approved human-review contract. The
Schrödinger case remains a mandatory real-input target when available, with honest
listening provenance and a separately executable unchanged-audio route to a video.

## Superseded feasibility decision pause before recovery revision

Historical incomplete Phase 2 decision pause, original SHA-256: `b9e40661dbaa935047468fc1930a400dffc848464c538db2159f7dc50d525c3f`.
Preserved before replacing the current state; relative Markdown links adjusted
for this evidence directory. Its pending-disposition statements are historical.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 Feasibility Decision Pause — INCOMPLETE
> User-approved plan revision: investigate task 3.5 before Section 4. Phase 2 remains incomplete.

**Change/schema/branch:** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery
**Trigger:** User approved a bounded feasibility investigation before Section 4 (“ok do that”). This updates the previous handoff; the investigation is now complete with an inconclusive result; user disposition is pending.
**Boundary assessment:** Completed conservative verification and real-worker/cache proof do not establish recovery of the original difficult case. The user approved checking feasibility before further review runtime investment. Source availability is verified; required independent endpoint/anchor proof and listening labels remain missing. [Planning decision](../evidence/phase-2.md#approved-feasibility-checkpoint-plan-update).
**Progress:** 11/23 overall · Phase 2: 5/9.
**Phase scope:** Sections 3–4; revised nine-task Phase 2 approved by the user. Existing implementation interfaces remain approved when unchanged. Task 3.5 grants no new acceptance/evidence contract, batching or delegation.
**Completed scope:** Section 3 tasks 3.1–3.5 complete; investigation completion does not deliver recovery or open Section 4.
**Next section:** Section 4 remains gated on an explicit report-based user disposition and missing-evidence resolution.
**Last completed task:** 3.5 — original-case feasibility investigation; [report](../evidence/feasibility-report.md), outcome **inconclusive**.
**Next task:** User decision first: revise evidence approach, obtain identified missing labels/proof, or narrow scope. Do not begin 4.1 from another apply invocation alone.
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.
**Build check:** `npm run build`, unchanged from [approved selection](../evidence/phase-1.md#approved-scope-and-interfaces); final source/tests pass in [task 3.3](../evidence/phase-2.md#task-33-completion). Task 3.4 and this handoff change evidence/documentation only.

## Feasibility gate before Section 4

Task 3.5 is complete: read the complete [report](../evidence/feasibility-report.md),
[measurements](../evidence/task-35-primary-measurements.json),
[public replay](../evidence/task-35-resolver-replay.json) and
[task proof](../evidence/phase-2.md#task-35-completion).
Original inputs/current approvals/reconciliation were recovered; current incoming
lexical and missing-endpoint rejection reproduced with one real worker/two crops.
Crops agree. One 489 ms native quiet run passes conditional numeric/model guards;
qualified independent endpoint/anchor proof and listening labels remain missing.
**INCONCLUSIVE**; no eligible candidate, cut demonstration or automatic family.
75 original/copy file hashes remained unchanged; disposable root removed.
Untouched native excerpt and durable reports survive. No production source/test
changed in 3.5; no new runtime path is delivered.

User disposition is **pending**. Recommend revising the evidence approach before
Section 4; independent annotations or narrowing scope are alternatives. Do not
relax the contract or treat listening alone as the missing proof. A proceed decision
must address missing hard evidence. No section continuation, interface revision,
batching or delegation approval is inferred. This is a decision pause, not a
user-selected section handoff or a completed-phase gate.

## Focused verification for resumption

- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2`
  → **7 files / 130 tests pass** on final source/tests.
- `./node_modules/.bin/vitest run tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-process.test.ts tests/29_add-natural-scene-pauses/acoustic-startup.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts tests/35_improve-acoustic-boundary-recovery --maxWorkers=2`
  → **11 files / 125 tests pass**, unrestricted for recorded process/socket constraints. A process test previously timed out with empty stdout under the sandbox and passed unrestricted; do not raise its timeout to conceal that restriction.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p 'test_*source*.py'`
  → **6 tests pass**, controlled inference/native support, no model-cache dependency.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/29_add-natural-scene-pauses -p test_acoustic_source_bounds.py`
  → **4 tests pass**.

The final task-3.3 broader selection passed **57 files / 1,348 tests**; task 3.4
adds **8 actual-audio cases / 16 real crops**, one cold real provider invocation,
separate-process warm/legacy reads and controlled dependency failures. Exact
commands, results and limitations are in the supporting evidence below. No source
or test changed after those checks. Reuse proof for this documentation-only handoff;
the resuming session reruns focused checks before implementation. Do not mistake
these results for the Phase 2 full-suite/build/integration gate, which remains due
after Section 4.

## Completed behavior and changed public surfaces

- **3.1:** `englishAcousticLexicalReference` in `src/timeline/acoustic-reference.ts`
  retains original lexical spans through NFKD/mark removal/uppercase. Shared
  numeric groups feed requests, expected references and cache validation. Caption
  spelling, raw IDs/support and numeric choice/plan authority remain intact.
- The approved current-reconciliation marked-word correction uses
  `pacingLexicalTokens(text, numericPolicy?)`: explicit current policy selects the
  original-span tokenizer in producer and scene consumers; omitted policy retains
  historical behavior. Current reconciliation stays **3/4**. Corrected full hashes
  must fail stale replay and request regeneration; do not rewrite history or add
  semantic equivalents merely from acoustic folding. [Approved design](../design.md#task-31-approved-lexical-consistency-correction--2026-11-08).
- **3.2:** `scripts/acoustic_boundary_worker.py:verify` emits `originalSupport` and
  `intersectedSupport`, each `{ startSeconds, endSeconds }` in segment-local seconds,
  under the unchanged <=25 ms + 1e-7 s intersection rule. Existing start/end fields
  alias the intersection. `SceneSpeechEdgeWord` adds the optional audit pair for
  existing-envelope compatibility; supplied pairs must be complete/finite/positive,
  match aliases and exact source intersection. Never fabricate missing originals
  for historical evidence.
- **3.3:** `src/timeline/boundary-acoustic-policy.ts` adds direct-import
  `assessAuditedBoundaryCrops({ binding, crops, expectedContextHashes })` returning
  **`strict-support`** with detached crops or **`blocked`** with diagnostics.
  `strict-support` is a pre-decision score assessment, **not cut or review authority**.
  Callers independently derive current source binding/context hashes and verify
  all native PCM/ownership/order/coverage guards. Low lexical scores remain blocked
  under the evaluated policy, including endpoint-shaped unqualified claims.
- `inspectBoundaryObservationContract` in
  `src/timeline/boundary-contract-validation.ts` shares required audited-crop
  validation with the new-envelope reader; portable `compatible` is never PCM
  safety or source-currentness proof. `assessBoundaryCropSupport` expects already
  version-validated crops; never use it as a portable validator.
- Optional `ProductionTimelineIssue.boundaryDiagnostic` carries the exact cause,
  affected original owners, optional native range and stable source-bound identity.
  The live strict resolver distinguishes lexical/endpoint/crop/native speech,
  ambiguity and displacement causes, retains both failed words and bounds noise
  fragments. Observed spelling comes from validated original evidence when present;
  corrected effective spelling is separate. Existing strict accepted cuts and all
  ten limits are unchanged. UI projection/presentation remains later work.
- **3.4:** real TS provider → pinned Python/ONNX/FFmpeg → audited evidence verified
  on copied repository audio. Separate processes reuse saved current evidence with
  zero workers; source/reference/context/model/runtime drift rejects reuse. Real
  missing/corrupt model, drifted disposable runtime manifest and absent FFmpeg block.
  Valid archived acoustic **1/2** history stays readable/unchanged but cannot
  authorize new sources. Older snapshots missing runtime identity remain invalid.
  FFmpeg/FFprobe binary identities are recorded; no new exact-version pin was added.

## Still-binding safety and runtime decisions

- `contextual-boundary-v1` qualifies **zero new automatic families**. The worker
  audits whole-word support but **still lacks independently timed endpoint and
  flanking-anchor proof**. Quiet, means, first/last character scores, shape-valid
  endpoint fields and listening alone cannot fabricate this proof or review
  eligibility. Keep missing/unsafe/ambiguous evidence blocked. A materially new
  qualification/evidence design requires a decision before implementation.
- Preserve strict full-gap PCM, complete-word refinement and all ten limits:
  amplitude .001, quiet/crop spread 40 ms, character .5 / word mean .85, endpoint
  movement 750 ms, outgoing tail 500 ms, incoming distance 100 ms, model window and
  ownership guard 25 ms. Crops retain 100/180 ms padding; intersection tolerance
  remains 1e-7 s. No new model/provider or implicit download/TTS/Whisper fallback.
- Active writers remain acoustic **2/3**, pacing **3/3**. Staged acoustic **3/4**,
  pacing **4/4**, review document **1** must be deployed with version-aware readers
  before writers and coordinated successors. Task 3.3 supplies observation reading,
  not new contextual acceptance/publication. Tasks **4.1–4.4** own current native
  adapters, reviewed evidence and generation/freshness integration. Never relabel
  legacy/current evidence or mutate frozen package bytes.
- `BoundarySourceBinding` binds approved editorial, raw/reconciliation/reference,
  original ownership, actual native media, exact model/runtime/policy and all limits;
  pause/lead-in tuning is excluded. Preserve complete numeric groups and actual
  current reconciliation identities, with independently reproduced source proof.
- Review read/confirm/revoke/audio service, command and HTTP/client contracts are
  still **declarations**. Server owns candidate/preview IDs and ranges; requests
  carry expected binding/revision, explicit listening/note/actor, never arbitrary
  paths/coordinates/force flags. Tasks **4.1/4.2** own preview/eligibility/storage;
  **4.3** owns factory/default startup/exports/dispatch/Fastify/client wiring.
- Review path is `artifacts/production-timeline/boundary-reviews.json`, project
  revision with immutable hash-chained confirm/revoke history. CAS actual prior
  bytes and revalidate sources inside commit coordination before atomic replacement.
  Save acknowledgment owns exact project/boundary/binding/revision, independent of
  readiness refresh; saving activates nothing. **4.4** owns normal coordinated
  media/caption/timeline successors and reviewed decision consumers.
- Readiness stays read-only: no inference, initialization, recovery lease/journal
  repair or review writes. Preserve actual source/document checks in two fresh
  passes/final barriers and independent enqueue/launch validation, operation-local
  reuse, **60,000 ms** reads and <=**5,000 ms**/remaining-budget discovery, admission
  through actual cleanup. Explicit inference/preview/render execution limits are
  separate; new preview resource limits/cleanup still need their owning task.
- Preserve combined single Render/Outputs inspection and exact saved-action ownership,
  stale-script → audio, old numeric timing → timing generation, optional versus
  required pronunciation labels. No new review UI is delivered yet.
- User requested continue-or-handoff checkpoints after completed tasks; no batching
  or delegation was approved. Reuse Phase 2 interface approval on verified resume
  unless materially changed; that approval is not permission for a new cut policy.

## Required context

- [Tasks/phase plan](../tasks.md), [proposal](../proposal.md), complete [design](../design.md), complete [feasibility plan](../feasibility-plan.md). Task 3.5 is complete; the report and explicit user disposition govern any next work.
- Complete [timeline delta](../specs/production-timeline/spec.md), [shell delta](../specs/local-frontend-backend-shell/spec.md), canonical [timeline](../../../specs/production-timeline/spec.md) and [shell](../../../specs/local-frontend-backend-shell/spec.md).
- Complete [recovery contracts](../evidence/recovery-contracts.md) and [public contract audit](../evidence/phase-1-public-contract-audit.md): exact binding/observations/discriminants, transport, eligibility, storage and future ownership.
- Staged source contracts: `src/shared/acoustic-boundary-contracts.ts`, `src/shared/boundary-review-contracts.ts`, `src/timeline/review-aware-pacing-contract.ts`, `src/timeline/boundary-review-service-contract.ts`, `src/entrypoint/boundary-review-command-contract.ts`, `src/timeline/boundary-contract-validation.ts`; cross-check before consumption.
- [Frozen policy](../evidence/contextual-policy.md), [policy data](../evidence/contextual-policy.json), [original evaluation limitations](../evidence/audio-evaluation.json) and [current real worker/audio report](../evidence/task-34-audio-evaluation.json). No new independently listened endpoint labels.
- [Baseline inventory](../evidence/baseline-inventory.md), [canonical comparison](../evidence/baseline-comparison.md), [Phase 2 approval](../evidence/phase-2.md#approved-scope-and-interfaces), [task 3.3](../evidence/phase-2.md#task-33-completion), [task 3.4](../evidence/phase-2.md#task-34-completion); use the live policy/diagnostic source files named above.
- [Local ledger](../integration-ledger.md), [project active index](../../../../planning/integration-ledger.md), relevant PIL-45–49; archive `planning/integration-ledger-closed.md` via the index. Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence

- [Task 3.5 proof](../evidence/phase-2.md#task-35-completion), [complete feasibility report](../evidence/feasibility-report.md) and [historical predecessor](../evidence/phase-2.md#superseded-unexecuted-feasibility-checkpoint-handoff). Current counts are 11/23 overall / 5/9 Phase 2.

- [Approved feasibility plan revision](../evidence/phase-2.md#approved-feasibility-checkpoint-plan-update) and [preserved prior Section 3 handoff](../evidence/phase-2.md#section-3-pre-feasibility-handoff). Prior 10/22 / 4/8 and 10/23 / 4/9 counts are historical; current counts are 11/23 / 5/9.

- [Section 3 boundary verification/state](../evidence/phase-2.md#section-3-handoff-boundary) and [assessment](../evidence/phase-2.md#section-3-continuation-assessment).
- [3.3 RED/GREEN/scenario/build proof](../evidence/phase-2.md#task-33-completion), including final 1,348-test regression and original/effective diagnostic correction.
- [3.4 exact commands/scenarios/limitations](../evidence/phase-2.md#task-34-completion), [durable runtime report](../evidence/task-34-runtime-report.json), [reproducible driver](../evidence/task-34-runtime-probe.mts). Its disposable project was removed after reports were frozen; raw `/tmp` outputs are not required proof.
- [3.1 approved Unicode producer/consumer proof](../evidence/phase-2.md#task-31-completion), [3.2 native-support proof](../evidence/phase-2.md#task-32-completion), [Phase 1 policy](../evidence/phase-1.md#task-13), [portable contract proof](../evidence/phase-1.md#task-23), [limit audit correction](../evidence/phase-1.md#task-23-detector-limit-audit-correction).
- [Preserved prior task-3.2 handoff](../evidence/phase-2.md#task-32-handoff-history) is historical, not another active resume point.

## Integration ledger state and unresolved owners

Project active/archive: `planning/integration-ledger.md` /
`planning/integration-ledger-closed.md`. Index: **56 Closed / 3 Deferred /
4 In progress / 1 Open**, 64 IDs; local **4 In progress / 2 Open**.
Five reciprocal links/statuses agree; no Closed/Deferred transition.

- **ICL-1/PIL-45 In progress:** encoder/audited support, fail-closed policy,
  real provider/restart and task-3.5 original-case measurements verified; recovery
  remains unproven. Inconclusive report requires a user evidence/scope decision before Section 4. Current native/reviewed consumers
  **4.1–4.4**, actual labeled cuts/listening **6.3** remain.
- **ICL-2/PIL-46 In progress:** Section 4 is gated on task **3.5** and explicit user disposition; all preview/storage/public wiring/worker-safe
  freshness **4.1–4.4**, end-to-end/final closure **6.2–6.4**.
- **ICL-3/PIL-47 Open:** installed identities and controlled failure/cleanup
  proof verified; fresh/offline/configuration/preview/storage/permission/setup
  documentation and complete resource/cancellation proof **4.1/6.1** remain.
- **ICL-4/PIL-48 In progress:** exact diagnostic producer verified; mounted
  review/presentation/saved-action ownership **5.1–5.4/6.2–6.4** remain.
- **ICL-5/PIL-49 In progress:** current marked-word authority and original versus
  effective diagnostic ownership verified; reviewed/paced/package consumers
  **4.4/6.2** remain.
- **ICL-6 Open**, no PIL: actual implementation/canonical delta-merge audit **6.4**.
- Unrelated Deferred PIL-6/36/37 retain external-handoff/video/screenshot triggers;
  they are not consumed or changed here. No unowned or falsely closed runtime path.

**Resume:** Read the task-3.5 report and obtain the explicit user disposition first.
Another `$openspec-apply-change improve-acoustic-boundary-recovery` invocation
alone does not open Section 4. Retain unchanged approved interfaces, `npm run build`,
completed 3.1–3.5 and all source/evidence invariants. No Phase 2 gate is claimed.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

## Recovery revision planning verification

Final planning audit (2026-11-08): strict OpenSpec and `git diff --check` pass.
A scoped `python3 -B` audit verifies **105 planning Markdown file/anchor links**,
all **11 exact completed task lines preserved**, **25 unique task IDs**, six section
counts **3/3/5/6/4/4**, phase allocation **6/11/8**, one active handoff, five reciprocal
local/project links/statuses and unchanged **56 Closed / 3 Deferred / 4 In progress /
1 Open** project counts / **4 In progress / 2 Open** local counts. The historical v1
qualification list remains empty. The executed current baseline comparison retains
**31 existing canonical scenario names** across **seven explicitly modified
requirements**, with **47 other requirements unchanged**.
`openspec instructions apply --change improve-acoustic-boundary-recovery --json`
returns **25 total / 11 complete / 14 remaining**, first pending **4.0**. No application
behavior was implemented by this planning edit; no runtime suite/build is claimed.

## Task 4.0 completion

2026-11-09: **12/25 overall, Phase 2 6/11**. Classification: **behavior**,
because portable reader acceptance/rejection changes. Completion level:
**boundary implementation**; tasks 4.1–4.5 own runtime delivery. No batch or
subagent was used. Existing Phase 2 approval and the explicitly approved recovery
revision prescribe these interfaces; no new material policy decision was required.
The user-required per-task continue-or-handoff checkpoint still applies.

### Resume and integration audit

Matching branch `improve-acoustic-boundary-recovery`, initially clean worktree;
CLI schema spec-driven / ready / 11 of 25 complete, next 4.0. Reused the incomplete
Phase 2 scope, test directory and `npm run build` gate. Read the current handoff,
policy revision, change artifacts and canonical capability context; original
recovery contracts/public audit and retained policy/feasibility constraints were
interpreted through the approved supersession, without rewriting historical proof.
Cross-checked staged source contracts, portable readers, strict acoustic policy,
planner and validation seams. Actual source audit confirms no current writer,
startup route or worker imports the new staged publication versions. Active
measurements stay 2/3 and pacing writers 3/3; current reconciliation stays 3/4.

Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project index/active `planning/integration-ledger.md`, archive
`planning/integration-ledger-closed.md`, local `integration-ledger.md`.
Independently reproduced 64 project IDs: **56 Closed / 3 Deferred / 4 In progress /
1 Open**; local **4 In progress / 2 Open**. All five PIL-45–49 reciprocal records
and statuses match. No formal blocked-by metadata. ICL-1/2/5 are consumed and
carried to exact remaining runtime owners; ICL-3 remains setup/preview 4.1/6.1,
ICL-4 mounted UI Sections 5–6, ICL-6 canonical merge 6.4. No Closed/Deferred
transition. No new external tool, provider, model, env var, port or flag.

Pre-edit resume checks, all exit 0:

- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2`
  — **7 files / 130 passed**.
- `./node_modules/.bin/vitest run tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-process.test.ts tests/29_add-natural-scene-pauses/acoustic-startup.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts tests/35_improve-acoustic-boundary-recovery --maxWorkers=2`
  — **11 files / 125 passed**, unrestricted for the already recorded child/socket fixtures.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p 'test_*source*.py'`
  — **6 passed**.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/29_add-natural-scene-pauses -p test_acoustic_source_bounds.py`
  — **4 passed**. No Python/worker source changed.

### Public RED and scenario map

Through direct-import public reader functions, new
`tests/35_improve-acoustic-boundary-recovery/recovery-v2-contract.test.ts` covers:

- **Current formats / historical evidence:** exact 4/5, 5/5, review-2 and
  boundary-recovery-v2 identities; unchanged legacy 3/4, 4/4, review-1 round trips;
  old source/policy/document cannot be relabelled as revised human authority.
- **Listening resolves lexical uncertainty / missing model endpoint proof:**
  V4 retains low actual lexical probabilities, absent endpoint fields and empty
  anchors; distinct explicit human judgment, exact original/proposed pair and
  review-2 event permit portable compatibility without inventing model scores.
  This is **not native cut authorization or actual listening acceptance**.
- **Review cannot force a cut / late confirmation or revocation:** malformed,
  missing or changed pair/candidate/binding/ranges/durations/insertion/target,
  unknown authority/uncertainty fields, missing judgment, old document, changed
  actual byte identity/revision, changed pair/judgment or revoked decision reject.
  Full immutable history remains inspectable; no writer or storage mutation exists.
- **Strict path / qualified automatic evidence:** aligned-quiet remains portable
  with empty crops; no new automatic-contextual family qualifies under V2.
- **Omitted pause has no cut authority:** source-bound reason/target, zero frames
  and original endpoints round trip; candidate/insertion/evidence/quiet/review/
  derived-edge/target-achieved fields, hard-failure reasons, changed binding or
  boundary and reversed/out-of-source mapping reject. No candidate is needed.
- **Scene visibility / pacing versions and coordinated metadata:** schema-5
  recovery extension retains original omitted endpoints and midpoint switch,
  rejects assumed silence lead-in and unclaimed/incorrect silence records,
  duplicate/missing boundary identities, wrong policy/version/hash/target,
  fabricated review authority or legacy acoustic evidence. A reviewed extension
  binds actual insertion frames and current review bytes. Cut outcomes cannot
  claim an achieved target with zero shortfall incorrectly inserted.
- **Hard prerequisites cannot become omitted pauses:** nine explicitly typed
  pause reasons are classified recoverable only for possible unchanged audio;
  runtime/reference/source/measurement/ownership/coverage/storage/stale review,
  preview availability, cancellation and unknown failures stay hard. No caller
  receives source-validity or cut permission from this classifier.

Initial public RED command:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/recovery-v2-contract.test.ts --maxWorkers=2`
— **44 failed / 13 passed**. Existing evidence/history readers reject the new
human-authority positive, current versions are absent, and omission/disposition
functions are absent. Negative cases already rejecting are not claimed as RED.
The pacing-extension family then reproduced **14 failed / 59 passed** before its
reader existed. Added authority-field/zero-shortfall cases reproduced **4 failed /
73 passed**; exact insertion/target metadata checks reproduced **5 failed / 75
passed** before fixing those reader gaps. Correct code was preserved throughout.
No unrelated task behavior was implemented.

### Final verification and limits

On final behavior code, all exit 0:

```text
./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery --maxWorkers=2
PASS: 7 files / 181 tests (80 new recovery-v2 cases).

./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses tests/32_resolve-numeric-acoustic-references --maxWorkers=2
PASS: 58 files / 1,428 tests, 109.52 seconds, unrestricted for process/socket fixtures.

npm run build
PASS: TypeScript noEmit, including revised public type assertions, after the broad regression and final playback DTO declaration.

openspec validate improve-acoustic-boundary-recovery --strict
PASS.

git diff --check
PASS.
```

Raw supplemental logs: `/tmp/acoustic-40-red.log`,
`/tmp/acoustic-40-pacing-red.log`, `/tmp/acoustic-40-authority-red.log`,
`/tmp/acoustic-40-insertion-red.log`, `/tmp/acoustic-40-final-focused.log`,
`/tmp/acoustic-40-regression.log`, `/tmp/acoustic-40-final-build.log`.
The command/count/scenario evidence above remains authoritative if logs disappear.

Exact public contract/discriminant/current-versus-historical ownership inventory:
[Recovery-v2 contracts](recovery-contracts-v2.md). Changed surfaces are shared
acoustic/review contracts, review-aware pacing and service/storage declarations,
and the portable validator. Existing typed command/HTTP/client declarations use
the shared revised DTOs; actual exports/startup/dispatch/client operations remain
4.3. The new pacing reader is an **extension** compatibility check, not full
source-range/materialized-media/caption/visual coverage validation or readiness.
Tasks 4.4–4.5 must integrate those independently. Native preview eligibility and
positive speech/crop/ownership guard execution remain 4.1; actual commit/CAS/history
and source revalidation remain 4.2. No model inference, human listening, difficult-case
accepted cut, UI runtime or current generation success is claimed by this task.
No operator inputs, frozen packages, original policy/evaluation or historical proof
files changed. No phase/final integration gate is claimed.

Ledger delta: ICL-1/PIL-45 gains revised authority/policy portable proof;
ICL-2/PIL-46 gains reader/preview/history/omission and pacing-extension contract
proof; ICL-5/PIL-49 gains literal source/numeric/reconciliation identity carriage.
All remain In progress with runtime/final owners unchanged. Counts unchanged.
After verified proof and ledger updates, mark only task 4.0 complete. **Next task
4.1 is unstarted.** Ask the recorded continue-or-handoff question before starting
it. This task evidence is not a replacement resume handoff or a Phase 2 gate.

## Task 4.1 completion

2026-11-09: user answered **continue** after task 4.0. Implemented only task 4.1;
**13/25 overall, Phase 2 7/11**. Classification: **behavior** (candidate eligibility,
actual preview bytes, source/security/resource/currentness rejection). Completion
level: **boundary implementation**, with default startup/service/command/HTTP/client
reachability explicitly owned by 4.3, persistence by 4.2 and production consumers
by 4.4–4.5. No batch/delegation or later task was started. Existing Phase 2 approval
and the approved recovery revision cover injected source/acoustic/media adapters;
no new material evidence-authority choice was introduced.

### Scope and public contract

The direct-import `createBoundaryPreviewReader` accepts an independently current
production source reader, the existing pinned acoustic provider and optional typed
pause override. It exposes `readBoundaryCandidates` and `readBoundaryAudio`.
The existing semantic matcher, original/reconciliation/numeric authority, pinned
measurement verifier and native WAV helpers supply the checks; it does not invent
endpoint/anchor observations, lower automatic thresholds, write history/media or
register itself in the application. It owns native file handles through cleanup.

Full interface, guard/discriminant and resource/ownership inventory:
[Boundary preview contract](boundary-preview-contract.md). Runtime source reader
construction must use independently validated actual approval/original/raw/numeric/
registration readers, not an envelope supplied as its own current proof (4.3).
Source/policy binding is V2; provider measurements remain 2/3 and reconciliation
versions remain literal. Model lexical/endpoint/anchor uncertainty may reach a
candidate only after retained native/crop/speech/ownership/order guards pass.
Source/runtime/invalid-measurement/resource failures remain typed blockers.

No external package, binary, provider, model, environment variable or credential
was introduced. Native PCM16 parsing reuses existing containment/WAV helpers;
provider process execution retains its existing explicit default 180,000 ms and
forwarded cancellation, independently of 60-second read-only inspection. Concrete
new local bounds are documented: 12-second original / 30-second proposed / 4 MiB
response / 256 MiB source / 4,096 WAV chunks / 128 complete quiet runs, native
8–96 kHz mono/stereo with equal rate/channels across a serialized two-source WAV.
Unsupported/oversized inputs return actionable preview-unavailable, never conversion.
Fresh/offline/permission/setup documentation remains task 6.1.

### Public RED and corrections

New `boundary-preview.test.ts` exercises the exported reader using real disposable
native files and production semantic/reconciliation/reference/observation validators.
Only the external model executor is a deterministic boundary double. Synthetic
markers are labeled as such; these tests are not phoneme or operator listening proof.

- After declaring the public seam with an unavailable scaffold,
  `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/boundary-preview.test.ts --maxWorkers=2`
  reproduced **15 failed / 6 passed**. The valid one-source positive expected ready
  previews but received unavailable; arbitrary request fields and runtime reason
  reporting were missing. The initial missing-module collection error is not
  counted as public behavior RED. Two initial cross-source fixtures had a floating
  raw duration inconsistency; they were corrected to retain the original source
  duration representation, without weakening source-order or native guards.
- First implementation: **3 failed / 18 passed**. The ambiguous fixture initially
  had only one run satisfying the incoming-distance guard. It was corrected to
  two complete runs that both satisfy the retained numeric guards. This is a fixture
  correction, not a change to ambiguity policy; all original 21 cases then passed.
- Extended native lifecycle/diagnostic proof reproduced **2 failed / 31 passed**:
  a valid pending transaction journal was actually recovered during preview, and
  a rejected speech-interior interval lacked side/range identity. Wrapping the
  operation in `inspectNarrationWithoutRecovery` and retaining the exact rejected
  interval/side resolved both. The initial race fixture accidentally recursively
  called its replaced spy; capturing its original implementation corrected the
  fixture, without changing production behavior or weakening race assertions.
- Cross-source single-side interval tests reproduced **4 failed / 31 passed** with
  the two previous pending failures: endpoint clamping incorrectly moved the other
  file's speech endpoint to its edge. Retaining that side's original endpoint fixed
  the new cases; no negative or invented speech time is used.
- Source-end clock RED reproduced **1 failed / 35 passed**: an incoming group's
  valid floating endpoint caused a one-frame read beyond the native WAV. Bounded
  frame rounding with the existing numeric tolerance and exact native frame cap
  resolves it. No raw timing/audio was clamped or rewritten.
- Initial TypeScript build caught an overloaded-stat number/bigint type and a
  widened test provider return literal/implicit request type. Explicit `Stats` and
  typed external provider signatures corrected these compiler failures.

### Scenario-to-proof map

All **36 preview cases** pass:

- **Missing model endpoint proof / listening resolves lexical uncertainty:** one
  source and two-source mono/stereo controls retain actual low lexical scores,
  absent endpoint fields and empty anchors, with explicit separate listening
  judgment and original/proposed preview pairs. No automatic-safe claim is made.
- **Contained original and proposed PCM:** both playbacks cover identical bounded
  source ranges. Splitting produced PCM around the exact marked insertion reconstructs
  original prefix and suffix byte-for-byte with only the expected 0.6-second zeros
  between. Both original source WAV hashes remain unchanged. A two-source quiet
  run can cross the join or lie wholly in outgoing/incoming source while preserving
  the other original speech endpoint. A sample-clock source-end representation passes.
- **Review cannot force an unsafe cut:** crop disagreement, positive speech overlap,
  two eligible quiet intervals, invalid model order, missing audited support and
  stale context produce no offered candidate/preview. Additional controls reject
  no-quiet, truncated and one-channel-noisy stereo runs. A rejected speech-interior
  interval carries outgoing owner/native range independently of another valid point.
- **Preview access is contained/current:** raw path/range/force fields reject before
  source/model reads. Unknown boundary/preview, obsolete binding, changed editorial,
  symlink escape, changed WAV hash and invalid format return blocked results.
- **Resource/setup safety:** source-size, excessive RIFF chunks, original-duration
  and proposed-duration limits block explicitly; missing pinned runtime stays
  runtime-unavailable rather than being treated as human eligibility or omission.
- **Read-only/freshness/cancellation:** a valid pending recovery journal is unchanged
  and blocks before model execution. Source mutation and same-byte inode replacement
  during verification produce conflict. Cancellation produces cancelled and all
  owned file descriptors are closed before return (Linux `/proc/self/fd` inspection
  confirms no handle under the fixture root). Pre-aborted audio also blocks.

Tests own only disposable `/tmp/boundary-preview-*` roots and remove them in
`afterEach`; no backend/browser process or repository smoke project was started.

### Final verification

All exit 0 on final code:

```text
./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery --maxWorkers=2
PASS: 8 files / 217 tests, including 36 native preview cases.

./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses tests/32_resolve-numeric-acoustic-references --maxWorkers=2
PASS: 59 files / 1,464 tests, 171.92 seconds; unrestricted for recorded child/socket requirements.

npm run build
PASS: TypeScript noEmit, repeated after the broader regression.

openspec validate improve-acoustic-boundary-recovery --strict
git diff --check
PASS.
```

Supplemental logs: `/tmp/acoustic-41-public-red.log`,
`/tmp/acoustic-41-first-green.log`, `/tmp/acoustic-41-lifecycle-red.log`,
`/tmp/acoustic-41-cross-source-red.log`, `/tmp/acoustic-41-clock-red.log`,
`/tmp/acoustic-41-final-focused.log`, `/tmp/acoustic-41-regression.log`,
`/tmp/acoustic-41-final-build.log`. Durable commands/counts/scenario mapping above
remain usable if those logs disappear.

### Integration delta and task boundary

ICL-1/PIL-45 gains native eligible-review guard/uncertainty proof; ICL-2/PIL-46 gains
source-bound preview/read-only/freshness proof. **ICL-3/PIL-47 Open → In progress**
when native preview work began; source/format/resource/setup failure and handle
cleanup are now verified at this injected boundary, while actual default provider
construction/registration remains 4.3 and fresh/offline/storage/setup documentation
remains 6.1. No Closed/Deferred transition or fully delivered runtime claim.
ICL-5/PIL-49 retains corrected/numeric source authority consumption and complete
original group IDs through binding/observations; actual successors remain 4.4/4.5/6.2.

Project active/index `planning/integration-ledger.md`, archive
`planning/integration-ledger-closed.md`: **64 IDs / 56 Closed / 3 Deferred /
5 In progress / 0 Open**. Local: **5 In progress / 1 Open**. Five reciprocal records
remain consistent. No declared blocked-by change, new upstream surface deferral,
provider/configuration change or inspection budget change. ICL-4 UI and ICL-6
canonical merge retain Sections 5–6 ownership.

Actual original Schrödinger/listened insertion acceptance remains 6.3; the earlier
inconclusive report, conditional 489 ms observation and original v1 policy/evidence
remain untouched. This task neither confirms listening nor activates production
media/captions/timeline. Task 4.2 must re-read current candidates/preview/source and
actual review-document authority under commit coordination; a preview alone is
never permission for a cut. No saved decision or production capability is inferred.

After proof and ledger updates, mark only task 4.1 complete. **Next task 4.2 is
unstarted**; ask the recorded continue-or-mid-phase-handoff checkpoint before it.
This entry is task evidence, not a replacement resume handoff or Phase 2 gate.


## Handoff after task 4.1

2026-11-09: the user explicitly requested **write the handoff** after verified
4.0–4.1 and discussion of 4.2's persistence/race/restart workload. This is the
strengthened task-by-task checkpoint, not a completed section or phase. Current
scope is Phase 2 Sections 3–4: 7/11 done, 13/25 overall; Section 4's 4.2–4.5
remain pending. Last task 4.1; next 4.2 is unstarted. No further implementation,
batch or delegation was authorized by this handoff-writing request.

Assessment: substantial policy/version/native preview/source and ledger context
has accumulated. Next task needs expected source/revision guards, actual-document
CAS, atomic immutable history and interruption/concurrency/restart verification.
Exact current interfaces, guards, source/evidence ownership and test commands are
recoverable from code and the two new contract documents; a fresh session avoids
carrying the full exploration history. No platform token percentage is inferred.

No implementation code changed after task 4.1's final tests/build. The handoff
reran `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery
--maxWorkers=2` → **8 files / 217 passed**, exit 0, 4.74 seconds. Supplemental
log `/tmp/acoustic-handoff-41-focused.log`; complete durable scenario proof is
[task 4.0](#task-40-completion) / [task 4.1](#task-41-completion).
The existing 59-file / 1,464-test broad regression and post-regression
`npm run build` remain task-4.1 proof, not a Phase 2/full implementation gate.
The effective build selection `npm run build` and its Phase 1 approval are unchanged.

Reconciled CLI checkboxes/progress, next task, all five reciprocal PIL links and
statuses: project 64 IDs / **56 Closed / 3 Deferred / 5 In progress / 0 Open**;
local **5 In progress / 1 Open**. No handoff-time status transition. ICL-1/2/5
carry remaining 4.2–4.5/6 obligations; ICL-3 setup/native resources stays In progress
with actual startup 4.3 / fresh/offline/permission/storage documentation 6.1;
ICL-4 UI remains Sections 5–6; ICL-6 canonical merge remains 6.4. Unrelated
Deferred PIL-6/36/37 retain their named triggers. No declared blocking change or
new external dependency was introduced.

The current handoff preserves complete native/source/policy/inspection invariants,
current V2 versus historical authorities, public source/preview/service/command
surfaces, test/build continuity, explicit not-yet-wired capability levels and
exact remaining ownership. It calls out read-only transaction handling, actual
review-byte authority/CAS, legacy history and the existing narration write allowlist
as required context for 4.2. All prior decisions remain binding. Worktree changes
are uncommitted and must be preserved; no operator input, frozen package or original
v1 evaluation changed. The previous planning checkpoint is preserved below with
historical markers and relative links rebased from its original change-root base.

Verification before replacement: strict OpenSpec validation, whitespace, single
active handoff marker, complete predecessor preservation/rebased links, current
handoff/evidence Markdown file+anchor links, declared source/test paths, CLI counts
and reciprocal ledger audit pass. The current handoff is the sole resume selector;
this historical/evidence chapter is not an alternate handoff. Resume 4.2 after
cross-checking and rerunning its recorded focused check in the fresh session.


## Superseded recovery plan handoff before task 4.2

Historical Phase 2 planning checkpoint after task 3.5; superseded by the user-selected
task-4.1 handoff. Original base: change root; working Markdown links are rebased
to this evidence directory. Original task/progress/ownership claims stay historical.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 revised recovery plan — INCOMPLETE

**Change/schema/branch:** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery
**Trigger:** User explicitly approved revising remaining sections after task 3.5; [decision and scope](phase-2.md#approved-human-review-and-omitted-pause-plan-revision).
**Progress:** 11/25 overall · Phase 2 5/11 · phase allocation 6/11/8.
**Scope:** Sections 3–4. Section 3 complete; Section 4 has six pending tasks (4.0–4.5). Phase 3 Sections 5–6 remains later work. This is a planning checkpoint, not a phase gate or runtime completion.
**Last completed task:** 3.5, original-case feasibility investigation, result inconclusive.
**Next task:** 4.0, revise staged contracts/policy/version-aware readers before new writers. No runtime task was implemented in the planning revision.
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.
**Build check:** `npm run build`, unchanged from [approved selection](phase-1.md#approved-scope-and-interfaces).

## Approved direction and superseded gate

The user's explicit revise disposition satisfies the old report-based decision
gate. Read the complete [recovery policy revision](../recovery-policy-revision.md)
before the old staged contracts. Automatic verification/normal repairs remain
first. Eligible original/proposed listening can replace missing model endpoint/
anchor proof and lexical certainty. Otherwise source-valid continuous audio can
finish with a reported omitted pause. Hard prerequisites are not bypassed.
The older gate demanding model endpoint/anchor proof even for listening review
is superseded only for the new human-authority family; automatic guards remain.
No additional permission question is needed to repeat this policy decision.

The user approved updating the remaining plan; implementation is still pending.
Reuse existing phase approval where unchanged and the prescribed revised contracts;
apply interface-readiness rules to any uncovered material choice. Preserve the
recorded task-by-task continue/handoff checkpoints; no batch or delegation approval.

## Evidence and retained implementation

Original/current inputs were verified on disposable copies: scene 1 → scene 2,
looks. → Schrödinger within script-hook. Two real crops agree; incoming lexical
confidence and missing model endpoint/anchor proof reject automatic insertion.
The measured 489 ms run is a conditional native quiet observation, not a verified
safe cut. No human listening/approval was obtained; the [original report](feasibility-report.md)
remains inconclusive under its original contract. The later policy decision does
not rewrite those results. Seventy-five original/copy files were unchanged and
owned disposable inputs removed. A native untouched excerpt survives in evidence.

Completed 3.1–3.4 retain the shared NFKD encoder/numeric/current marked-token
producer-consumer authority, legacy replay, original/intersected <=25 ms support,
strict confidence/native guards and exact side/cause diagnostics. Direct-import
`assessAuditedBoundaryCrops`/`inspectBoundaryObservationContract` are existing
conservative pre-decision boundaries; portable compatibility never authorizes a
cut. Active measurement writers remain acoustic 2/3 and pacing 3/3. No new automatic
contextual family is enabled. No existing behavior is changed by this plan edit.

## Revised interfaces and invariants to implement

- Task 4.0: policy `boundary-recovery-v2`, decision envelope 4/5, pacing 5/5,
  review document 2; reader-first deployment. Preserve old staged 3/4, 4/4 and
  review 1 literally. Do not relabel old evidence. Worker measurements stay 2/3;
  current reconciliation remains 3/4. New runtime contracts are pending.
- Keep strict full-gap PCM, 100/180 ms crops, all-channel .001 amplitude, 40 ms
  quiet/crop limits, .5/.85 automatic scores, 750 ms movement, 500 ms outgoing
  tail, 100 ms incoming distance, 25 ms model/ownership guards and 1e-7 tolerance.
  Human review supplies only declared missing model speech-edge judgment; known
  speech/crop/native/source/ownership/order/coverage failures cannot be approved.
- Bound review to actual approved/raw/reconciliation/numeric/model/source identity,
  server candidate/preview IDs and ranges. Original/proposed playback, explicit
  listening/actor/note, expected revision and actual-document CAS/atomic history
  remain required. No arbitrary paths, coordinates, force flags or fake certainty.
- Keep `artifacts/production-timeline/boundary-reviews.json` and read/confirm/revoke/
  audio service/typed command/GET-POST-DELETE review/audio route family. Task 4.0
  owns revised DTOs; 4.1 eligibility/preview; 4.2 storage; 4.3 real public wiring.
- Task 4.4 owns current reviewed successors/read-only freshness. Task 4.5 adds
  typed omitted outcomes with zero inserted frames and no cut authority/fictitious
  speech endpoints; switch visuals on valid original mapping, retain source samples
  once/in order and synchronize captions. Mixed and all-omitted valid successors
  must reach current package/render readiness with warnings.
- Stale/revoked consumed review invalidates the prior timeline; only explicit new
  generation may revalidate and publish omission. Readiness never infers, repairs,
  writes or regenerates. Two fresh passes/final barriers, actual source/document
  reads and independent enqueue/launch validation remain mandatory.
- Preserve 60,000 ms read-only inspection, <=5,000 ms/remaining-budget discovery,
  cancellation/admission through actual cleanup; explicit inference/preview/render
  policies remain separate. No new provider/model/download/TTS/Whisper fallback.
- Preserve combined one-inspection Render/Outputs, exact saved-action ownership,
  stale-script → audio and old numeric timing → timing generation recovery,
  optional versus required pronunciation labels and immutable frozen packages.

## Verification continuity

Latest executed source checks (task 3.5 resume; no production code changed since):

- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2` → 7 files / 130 tests pass.
- `./node_modules/.bin/vitest run tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-process.test.ts tests/29_add-natural-scene-pauses/acoustic-startup.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts tests/35_improve-acoustic-boundary-recovery --maxWorkers=2` → 11 files / 125 tests pass, unrestricted for recorded child/socket requirements.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p 'test_*source*.py'` → 6 tests pass.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/29_add-natural-scene-pauses -p test_acoustic_source_bounds.py` → 4 tests pass.

[Exact source/probe checks and limitations](phase-2.md#task-35-completion).
Task 3.3's final 1,348-test regression/build and task 3.4's real runtime/cache
proof remain historical support for unchanged behavior, not a Phase 2 gate.
Planning revision checks: strict OpenSpec, current canonical structural comparison,
completed-task/count/link/ledger audit and whitespace. Runtime/build tests were
not rerun for Markdown/JSON planning changes. Rerun focused checks before next
implementation under the apply resume protocol.

## Required context

- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md),
  [approved recovery revision](../recovery-policy-revision.md), both complete capability
  deltas: [timeline](../specs/production-timeline/spec.md) and
  [shell](../specs/local-frontend-backend-shell/spec.md); complete canonical
  [timeline](../../../specs/production-timeline/spec.md) and
  [shell](../../../specs/local-frontend-backend-shell/spec.md).
- Historical [recovery contracts](recovery-contracts.md) and
  [public contract audit](phase-1-public-contract-audit.md), interpreted
  through the new policy's explicit supersessions; the exact old invariants and
  version-specific readers must be retained while revising the pending surfaces.
- Source contracts: `src/shared/acoustic-boundary-contracts.ts`,
  `src/shared/boundary-review-contracts.ts`, `src/timeline/review-aware-pacing-contract.ts`,
  `src/timeline/boundary-review-service-contract.ts`,
  `src/entrypoint/boundary-review-command-contract.ts`,
  `src/timeline/boundary-contract-validation.ts`, current
  `boundary-acoustic-policy.ts`, `scene-acoustic-boundaries.ts`,
  `scene-silence-planner.ts`, `scene-pacing-planner.ts` and `pacing-validation.ts`.
- Original [v1 policy](contextual-policy.md), [policy data](contextual-policy.json),
  [feasibility report](feasibility-report.md) and
  [primary measurements](task-35-primary-measurements.json): retain honest
  limitations, automatic qualification and original case/provenance.
- [Local ledger](../integration-ledger.md), [project active index](../../../../planning/integration-ledger.md),
  PIL-45–49; archive via index at `planning/integration-ledger-closed.md`.
  Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence

- [Approved plan/policy revision](phase-2.md#approved-human-review-and-omitted-pause-plan-revision)
  and [preserved previous decision pause](phase-2.md#superseded-feasibility-decision-pause-before-recovery-revision).
- [Task 3.5](phase-2.md#task-35-completion),
  [3.4](phase-2.md#task-34-completion), [3.3](phase-2.md#task-33-completion),
  [3.2](phase-2.md#task-32-completion), [3.1](phase-2.md#task-31-completion),
  [existing phase interface approval](phase-2.md#approved-scope-and-interfaces).
- [Current structural canonical comparison](recovery-policy-comparison.json),
  [planning audit](../planning-audit.md#approved-recovery-revision--2026-11-08).

## Integration state and remaining owners

Project active/archive `planning/integration-ledger.md` /
`planning/integration-ledger-closed.md`: 64 IDs, **56 Closed / 3 Deferred /
4 In progress / 1 Open**. Local: **4 In progress / 2 Open**; five reciprocal
links/statuses match; no closure/deferral transition.

- ICL-1/PIL-45 In progress: revised authority/eligibility 4.0–4.5, actual acceptance 6.3.
- ICL-2/PIL-46 In progress: review/omission public runtime, persistence, successor/currentness 4.0–4.5/6.2–6.4.
- ICL-3/PIL-47 Open: preview resources and fresh/offline/setup/storage documentation 4.1/6.1.
- ICL-4/PIL-48 In progress: optional review/omission UI and exact saved ownership 5.1–5.4/6.2–6.4.
- ICL-5/PIL-49 In progress: corrected/numeric source authority through all three outcomes 4.0/4.4/4.5/6.2.
- ICL-6 Open: actual canonical merge of refined review, target exceptions, visibility and coverage 6.4.
- Unrelated Deferred PIL-6/36/37 retain handoff/video/screenshot-byte triggers; not consumed or changed.

**Resume:** `$openspec-apply-change improve-acoustic-boundary-recovery`; cross-check
current artifacts/code/evidence, rerun focused checks and start **4.0**. Do not
reopen the superseded pending-disposition gate, claim a completed Phase 2, or
interpret the planning revision as delivered runtime acceptance.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

## Task 4.2 completion

2026-11-09: implemented only **4.2** under the approved Phase 2 Sections 3–4
scope. Classification: **behavior**, because confirmation/revocation, persistent
history, source/byte CAS, concurrency and recovery are observable behavior.
Completion level: **boundary implementation**. After verified proof and ledger
updates, progress is **14/25 overall / Phase 2 8/11**. Task 4.3 default service,
exports/commands/HTTP/client and worker wiring remains unstarted. No batching or
delegation. The required continue-or-mid-phase-handoff checkpoint applies before
starting another task.

### Approval and concrete interface

The initial persistence issue pause above is historical. After an explanation of
read-only preview versus interrupted-write recovery, the user explicitly replied
**“ok i approve”** to [the concrete persistence plan](boundary-review-persistence-plan.md).
The approved extension adds `BoundaryReviewStorage.withMutation(projectId,
operation)` around recovery, source/preview preparation and exactly one append.
The same existing `activateNarration` lease/journal owns the entire operation;
append does not nest activation. Only the exact review-document path was added
to its write allowlist. Existing rollback, checked backups and divergent-newer
file protection are retained.

New public direct-import surfaces:

- `src/timeline/boundary-review-service.ts`: `createBoundaryReviewService`, using
  `BoundaryReviewServiceDependencies` with the existing `BoundaryPreviewReader`,
  storage, clock and unique-ID injection. Provides all four shared operations;
  audio delegates to the existing contained native adapter. Review reads prepare
  current candidates as explicit operations; this executor is not an inspection
  worker reader. Saved acknowledgments contain exact project/boundary/binding/
  revision/event and `generate-timeline`; no successor/readiness is activated.
- `src/timeline/boundary-review-storage.ts`: `createBoundaryReviewStorage`,
  server-owned `resolveProject` dependency and `boundaryReviewStorageLimits`
  (4 MiB). Reads use bounded regular-file/NOFOLLOW access, actual byte hashes,
  document integrity validation and read-only narration barriers. Missing history
  is revision zero without initialization. Literal V1 history stays readable but
  read-only; current appends require V2. Malformed/unsupported history blocks.
- `src/timeline/boundary-review-service-contract.ts`: approved preview-adapter
  composition and mutation callback. Scope rejects outside/cross-project/nested/
  repeated append attempts, reserves a single append before awaited I/O and
  settles started append work before lease release. Service revalidates complete
  current binding/candidate/judgment/original-proposed pair and crop proof at
  publication/final commit; revocation uses current source binding even for a
  stale prior confirmation, and targets only the latest unretracted decision.
- `src/narration/narration-activation.ts`: one exact allowlist addition,
  `artifacts/production-timeline/boundary-reviews.json`. No journal schema,
  model/runtime, media generation, inspection deadline or publication-policy change.

### Public RED and correction evidence

Initial missing-module collection failure is recorded in the persistence plan;
it was **not** counted as behavioral RED. After approval, inert exported factory
scaffolds allowed actual public calls. Command:

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/boundary-review.test.ts --maxWorkers=2`

failed **17 assertions**, expecting ready current review state but receiving the
unimplemented blocked result. The first implementation passed all 17 cases.
The expanded lifecycle family initially passed 36/37; the remaining failure was
a test helper assuming a committed review file existed after a correctly rolled
back first confirmation. Selecting the single rollback journal fixed that helper
without changing correct product behavior.

A subsequent concurrency RED had **2 failures / 36 passes**: a competing project
writer returned unavailable instead of conflict; simultaneous in-scope appends
were not reserved before awaited work. Mapping the existing busy-lock result to
conflict and reserving/settling one append per scope fixed both. Current review
suite passes **39 tests**. TypeScript also caught an incorrect diagnostic literal
in the external-provider test double; replacing it with the real
`pacing-tool-unavailable` code additionally verifies propagation as the distinct
runtime-unavailable review blocker.

### Scenario-to-proof map

`tests/35_improve-acoustic-boundary-recovery/boundary-review.test.ts`, using real
disposable contained PCM files and the actual preview/semantic/reference/native
validators, proves:

- **Listening review / confirm and reload:** one/two-source transitions persist
  exact server candidate, original/proposed preview pair, explicit actor/note/time,
  real missing-model judgment and V2 hash-chain history. Restarted service reads
  the saved decision; revocation appends an exact target and retains the original
  event. Both original WAVs and project bytes are unchanged; no production successor
  is created. Missing endpoint/anchor fields are never synthesized.
- **Late confirmation / cannot force a cut:** stale revisions, bindings, candidates,
  preview pairs, absent listening or note/actor, raw path/frame/force fields reject.
  Newly conflicting speech, disagreeing crops, changed source and unavailable
  runtime block confirmation. Superseded/already-revoked targets reject.
- **Actual-document authority:** storage CAS checks revision plus independent prior
  byte hash, including whitespace-only changes with the same embedded document
  hash. Source changes at final commit roll back a provisional append. First/final
  revalidation failures preserve previous authority. Concurrent service instances
  have one winning revision; simultaneous append attempts allow one append only.
- **Source invalidation / pause reuse:** changed source projects the saved decision
  stale and allows explicit withdrawal against the new current binding. Pause-only
  tuning retains binding/candidate and saved status, but a new confirmation must
  identify the new exact proposed preview pair.
- **Read-only versus restart recovery:** valid pending-journal states are reconstructed
  from actual committed transaction bytes at first and later revisions. Review/
  storage reads block and preserve both review and journal bytes. Explicit mutation
  rolls back the interrupted write and appends against restored revision/history,
  cleaning staging. Divergent newer review bytes remain untouched and recovery
  stays blocked. These are deterministic crash-state simulations, not a claimed
  live process-kill or real runtime/UI acceptance test.
- **Failure/resource/ownership:** cancellation before preparation, during provider
  work and after provisional publication returns cancelled after owned work settles
  and releases the lock. Real directory permission failure retains prior bytes;
  restoring permissions permits explicit recovery and saving. Oversized authority,
  symlinked/corrupt/unsupported files and valid V1 history cannot be initialized
  over or silently relabeled. Active mutation ownership blocks concurrent reads,
  audio previews and another save without creating authority.

The native fixture's model is an injected deterministic **external boundary**
double, not independent phoneme truth or actual human listening acceptance.
Original looks. → Schrödinger evidence remains inconclusive and unchanged;
real-source/listening/render acceptance remains 6.3. Native sample preservation
of produced successors/readiness is still 4.4–4.5/6.2–6.4.

### Final verification

All commands exit 0 on current implementation:

```text
./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery --maxWorkers=2
PASS: 9 files / 256 tests, including 39 review/history/storage cases; 9.12 seconds.

./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses tests/32_resolve-numeric-acoustic-references --maxWorkers=2
PASS: 60 files / 1,503 tests; 180.86 seconds. Existing handoff's unrestricted
process/socket requirement used for the real loopback/child fixtures.

npm run build
PASS: TypeScript noEmit on the final source/test contracts.

openspec validate improve-acoustic-boundary-recovery --strict
PASS.

git diff --check
PASS; separately checked all new untracked source/test lines for whitespace.
```

Supplemental logs: `/tmp/acoustic-42-behavior-red.log`,
`/tmp/acoustic-42-first-green.log`, `/tmp/acoustic-42-lifecycle.log`,
`/tmp/acoustic-42-scope-red.log`, `/tmp/acoustic-42-scope-green.log`,
`/tmp/acoustic-42-final-focused.log`, `/tmp/acoustic-42-regression.log`,
`/tmp/acoustic-42-final-build.log`. The commands/counts/scenario mapping here
remain authoritative if logs disappear. Tests own and remove only disposable
`/tmp/boundary-preview-*` roots, restoring restricted permissions in finally.
No local app/browser, operator project or frozen package was modified.

### Integration delta and checkpoint

ICL-2/PIL-46 gains executed direct-import confirmation/revocation/history/CAS,
rollback/restart and read-only storage proof; real default/transport/worker wiring
is **4.3**, reviewed production consumers **4.4–4.5**, final acceptance **6.2–6.4**.
ICL-3/PIL-47 gains bounded history/permission failure and explicit recovery proof;
fresh/offline operator setup and discoverable review-path documentation remain
**6.1**, default runtime construction **4.3**. Both stay **In progress**.
Other obligations and all unrelated Closed/Deferred records are unchanged.

Startup/completion ledger audit: project active/index `planning/integration-ledger.md`,
archive `planning/integration-ledger-closed.md`, local `integration-ledger.md`.
Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
**64 project IDs / 56 Closed / 3 Deferred / 5 In progress / 0 Open**; local
**5 In progress / 1 Open**; all five reciprocal links/statuses agree. No formal
blocked-by change, new external dependency, env var, provider/model, binary or
inspection-budget change. Existing contained writable project storage is consumed;
its operator documentation/fresh-environment audit retains the exact 6.1 owner.
No Closed/Deferred transition or phase/final runtime closure is claimed.

Task 4.2 is complete only at the verified injected boundary level. **4.3 is
unstarted**. Pause for the recorded continue-or-mid-phase-handoff choice before
starting it. The existing 4.1 handoff remains its historical checkpoint; this task
proof does not publish a new phase handoff or waive any later integration gate.

## Task 4.3 source-adapter checkpoint

2026-11-09: user explicitly authorized continuing 4.3, with a new binding
instruction: if unexpected issues arise, ask whether to continue tackling them or
create a handoff so the user controls remaining usage. **14/25 overall / Phase 2
8/11**. Task 4.3 is behavior work with intended **runtime capability**; it remains
unchecked and incomplete. No batch/delegation or task 4.4 work.

### Verified partial transport family

Started the approved service/startup/command/HTTP/client/worker wiring family with
public RED:

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/boundary-review-runtime.test.ts --maxWorkers=2`

failed **3/3 assertions**: registered unavailable review route expected 503 but
received missing-route 404; public command export missing; typed client operation
missing. The same command subsequently passes **3 tests**, exit 0 (2.45 seconds):
registered unavailable recovery, public command validation/read dispatch, and real
Fastify/client read → original/proposed native WAV → confirm → reload → revoke.
The latter uses task 4.2's actual native preview/service/storage and a deterministic
external-model/source fixture, not default startup's production source adapter.
It proves this transport operation loop, not default model/source/worker reachability.

Changed partial public surfaces:

- `src/backend/boundary-review-routes.ts`, registered by `server.ts` through an
  optional `boundaryReviews` service. Exact GET/POST/DELETE review plus GET audio
  routes, typed status/error mapping, route-owned project/boundary, body/query
  field filtering and abort forwarding. WAV replies carry no-store/nosniff and
  `x-boundary-preview`; server CORS exposes it alongside existing numeric metadata.
- `src/entrypoint/boundary-review-command.ts`, shared command discriminants and
  typed dispatch/error recovery, exported from `src/index.ts`.
- `src/frontend/api-client.ts`: `ShellApiClient extends BoundaryReviewClient`,
  encoded route identity and all four shared operations. Audio validates returned
  project/boundary/preview/binding metadata before returning bytes.
- Public shared/review/acoustic/preview/storage/service/command exports in
  `src/index.ts` and shared DTO exports in `src/shared/index.ts`.

`npm run build` passes on these source/test additions, exit 0.
`openspec validate improve-acoustic-boundary-recovery --strict` and
`git diff --check` pass. Full required task runtime and negative/cancellation/
real-socket/worker coverage is not complete. Logs:
`/tmp/acoustic-43-public-red.log`, `/tmp/acoustic-43-transport-green.log`,
`/tmp/acoustic-43-build-early.log`.

### Unexpected source-adapter issue and user decision pending

Before default startup wiring, inspected
`src/timeline/production-timeline-runtime.ts`,
`createProductionTimelineRuntimeInputReader`. Its narration reader at lines
282–287 directly calls `readFile` on each original WAV before the new preview
adapter runs, with no source-byte ceiling or AbortSignal at that read. The new
`boundary-preview-reader.ts` obtains `readCurrent` first (before opening/bounding
selected WAVs). Reusing this reader unchanged would therefore allow full audio
allocation before the preview's 256 MiB source guard/cancellation checks. The
reader's narration branch also does not independently cross-check current audio
registrations in the loaded project manifest; the default preview adapter must
supply genuinely current registered source authority, as required by 4.1.

This is a pre-existing input-reader limitation to address before enabling the new
default review path, not a proven production regression from transport work or a
claim that no upstream service performs any registration checks. No huge-file/OOM
probe was run. The static read order and missing check in this reader establish
the uncovered adapter requirement; a failing public runtime regression should
precede its correction after authorization. No default preview service has been
wired yet, so this gap is not exposed as apparently verified review authority.

Asked the user to choose **continue with bounded, cancellation-aware,
registration-checked source-adapter work** or **write a handoff and stop**.
Default service construction, a worker-safe saved-document reader, per-boundary
reader wiring, complete command/HTTP/client negative cases and real runtime
smokes remain 4.3. Generation/readiness consumption is still 4.4–4.5. No source
adapter or worker architecture change is authorized by the mere passage of time;
wait for the user's choice.

ICL-2/PIL-46 remains In progress for actual default/worker reachability and current
source authority; ICL-3/PIL-47 remains In progress for default native resource/setup
proof. Other statuses/counts unchanged: project 64 IDs / 56 Closed / 3 Deferred /
5 In progress; local 5 In progress / 1 Open. This is an issue checkpoint, not a
completed task or new phase handoff. The old 4.1 handoff plus task 4.2 completion
proof remain available; a new mid-phase handoff will be written only if chosen.

Checkpoint focused verification:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery --maxWorkers=2`
→ exit 0, **10 files / 259 tests passed**, 7.72 seconds. Supplemental log
`/tmp/acoustic-43-pause-focused.log`. Task 4.3 stays unchecked; no task 4.4 work.

## Task 4.3 bounded source-adapter subsection

2026-11-09: after the source-adapter checkpoint, the user authorized continuing
**only until the next convenient subsection**, then asked for the same
continue-or-handoff question again. The source-adapter subsection is implemented;
4.3 remains **unchecked**, 14/25 overall / Phase 2 8/11. No default review startup,
new worker reader or 4.4/4.5 consumer is claimed by this subsection.

### Scope, public RED and implementation

Behavior family: current registered source preparation must enforce review audio
ceilings/cancellation before upstream reads, retain actual source/registration
freshness and preserve existing identities. Existing approved native limits and
source/transport DTOs remain unchanged. No model/provider/env/port was introduced.

`source-audio-read.test.ts` began with a pass-through scope and ordinary read
scaffold. Public RED command
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/source-audio-read.test.ts --maxWorkers=2`
failed **3 tests / 2 passed**: the scope did not reject oversized reads or forward
cancellation. Implemented `src/filesystem/source-audio-read.ts`: contained regular
NOFOLLOW streaming reads, stat-before-payload size checks, bounded 64 KiB chunks,
per-chunk cancellation, original/open-path file identity barriers, distinct binary
and incrementally UTF-8-decoded registration hashes and operation-local policy.
Nested policies cannot relax the parent's cap/cancellation. Started file work
settles before the scope returns; no completed read/authority cache is retained.
Ordinary operations keep their prior size policy; numeric preview retains its
existing explicit maximum.

`boundary-review-source.test.ts` then used the actual production input adapter
and controlled persisted-domain fixtures. Public RED command
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/boundary-review-source.test.ts --maxWorkers=2`
failed **8 tests / 2 passed** against an unchecked source adapter: missing/wrong
registrations, oversized sources, cancellation and final registration changes
were not rejected. The oversized regression uses a disposable sparse source just
above the 256 MiB ceiling; it is not operator audio or an independent listening
label. No model inference is involved.

Implemented direct-import `createBoundaryReviewSourceReader` and
`BoundaryReviewSourceReaderDependencies` in
`src/timeline/boundary-review-source-reader.ts`. Dependencies are the server
workspace loader and existing `ProductionTimelineInputReader`. It runs inside
`inspectNarrationWithoutRecovery` and the explicit review read policy. Before
calling upstream preparation it reads validated committed narration, independently
checks project/segment registration type, stage, path and actual registration
hash, and establishes native source identities. After current inputs it independently
rehashes actual source bytes, reloads manifest/narration bytes and compares activation
barriers. No client coordinate/binding is used as source proof, no read repairs
journals or registrations, and no candidate/cut authority is granted here.

To avoid performing the old unbounded allocation inside downstream preparation,
existing native identity reads in timeline input/original evidence, default
production-timing hashing, numeric source hashing and worker timing hashing now
share the streaming identity helper. For identical valid files both native binary
and historical workspace UTF-8 registration hashes are unchanged. The PCM helpers
inherit a source-preparation signal/ceiling when their caller supplies no explicit
signal, including rounding-related media inspection. The production input composer
settles every sibling domain branch before surfacing a failure, so a failed branch
cannot return while another still owns native source work.

### Scenario map and focused proof

New source family: **10 source-adapter cases / 9 scoped-read cases**, plus existing
preview/history and the existing production runtime input regression:

- Actual native and legacy registration hashes, including multi-byte UTF-8 split
  across a 64 KiB chunk, match their previous whole-file definitions.
- A size failure occurs before payload reads; the sparse over-limit source never
  reaches upstream timing preparation. Missing registration and wrong path/type/
  stage/hash also block before upstream timing calls.
- Cancellation during real FileHandle streaming rejects with AbortError; nested
  policies retain the outer cap; a translated/caught size error cannot become a
  successful return; subsequent ordinary reads inherit no completed policy/cache.
- Native PCM hashing inherits cancellation without a new signal argument at each
  existing caller. Sibling input readers settle before a failed source branch
  returns. Native readers retain source-handle cleanup in finally.
- Changed registration at the final source barrier conflicts. Actual source WAV
  and narration bytes remain unchanged. Symlink source escape remains rejected.

Focused verification on the implemented subsection:

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/pacing-runtime-inputs.test.ts --maxWorkers=2`
→ exit 0, **13 files / 279 passed**, 11.09 seconds.
`npm run build` passes; OpenSpec strict validation and `git diff --check` pass.
Logs: `/tmp/acoustic-43-source-red.log`, `/tmp/acoustic-43-source-green.log`,
`/tmp/acoustic-43-adapter-red.log`, `/tmp/acoustic-43-adapter-green.log`,
`/tmp/acoustic-43-source-checkpoint-focused.log`,
`/tmp/acoustic-43-adapter-checkpoint-build.log`.

Because this extracts a shared source-audio read boundary, the full suite
`npm test -- --maxWorkers=2` was started with the recorded process/socket access
requirement. Its current/final outcome is recorded below; focused success alone
is not claimed as whole-change integration closure. Supplemental log:
`/tmp/acoustic-43-source-full-suite.log`.

The native/source fixtures and low-level filesystem doubles prove read bounds,
hash compatibility, source freshness and cleanup; they do not prove actual
phoneme safety, human listening, new automatic acceptance, a reviewed successor
or mounted UI. Original v1 policy and difficult-case evidence remain unchanged.
The pending user question is again **continue the remaining 4.3 startup/worker
wiring/runtime proof, or write a handoff and stop**, after this subsection's checks.
No dependent startup/worker implementation should begin before that decision.

### Full-suite timeout — user disposition pending

During `npm test -- --maxWorkers=2`, the existing
`tests/22_repair-workflow-progression-and-source-curation/persisted-workflow-integration.test.ts`
failed its single scenario, **“curates discovered sources and progresses persisted
editorial and narration state across dependency-graph restarts”**, after **20,006 ms**:
`Test timed out in 20000ms.` No failing assertion or root cause is established.
Do not call this a known flake, unrelated failure, invocation mistake or a passing
full regression. Focused source checks remain 279 passed and TypeScript passes.
The full process is allowed to settle so remaining results and cleanup can be
captured. Its final summary belongs below when available.

Per the user's explicit unexpected-issue instruction, asked whether to investigate
this timeout before continuing 4.3, or write a handoff and stop after checks settle.
This new decision supersedes the earlier pending choice about proceeding directly
to startup/worker wiring. No timeout was raised, test disabled, failing test rerun
or product correction attempted without that choice. Task 4.3 remains incomplete,
and its full compatibility proof is unresolved. No startup/worker or later task
implementation has begun.

At the decision checkpoint the full suite is still running (tool exec session
53651, output `/tmp/acoustic-43-source-full-suite.log`); final exit/counts have not
been claimed. Capture its completion and any additional failures before replacing
handoff state. The current user question is whether to investigate the observed
20-second timeout or preserve the incomplete work in a handoff. No dependent
startup/worker work is authorized until that answer. Source subsection focused
checks, build, whitespace and new evidence links pass; task 4.3 stays unchecked.

### Full-suite final result at usage checkpoint

The full run has now settled: `npm test -- --maxWorkers=2` exits nonzero,
**441 files passed / 2 failed / 6 skipped**; **3,678 tests passed / 2 failed /
8 skipped**, 747.95 seconds. Failures are the 20-second persisted-workflow
integration timeout above and
`tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx`,
“offers explicit refresh with cache recovery and succeeds without invoking speech
models” (operator-control lookup at line 26). Both causes remain unestablished;
neither was rerun, disabled or classified as an unrelated flake. Source focused
279 tests and build remain passing, but no clean full regression is claimed.
The user reports 11% remaining usage and has asked for a completion estimate.
Task 4.3 is still unchecked: default startup/provider construction, worker-safe
saved-review readers and remaining runtime/negative proof are unfinished.


## Superseded handoff after task 4.1 — 2026-11-09

Historical Phase 2 task-boundary handoff, now superseded by the user-selected
incomplete-task/issue handoff. Original base directory: `openspec/changes/improve-acoustic-boundary-recovery/`.
Only active markers and relative link bases are adjusted below. Original UTF-8
SHA-256: `0259eef3b1fc5fad189084c764e91660cbacc300a088a75a3d24e508aa9b5857`.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 task handoff — INCOMPLETE

**Change/schema/branch:** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery
**Trigger/user choice:** On 2026-11-09, after verified tasks 4.0 and 4.1 and the task-by-task continuation checkpoint, the user explicitly requested “write the handoff”. Stop here; 4.2 is unstarted.
**Progress:** **13/25 overall · Phase 2 7/11**; phase allocation 6/11/8.
**Scope:** Phase 2 Sections 3–4. Section 3 is complete; Section 4 is partial (4.0–4.1 complete, 4.2–4.5 pending). Phase 3 Sections 5–6 remains later work. This is a task-boundary handoff, not section/phase completion or runtime closure.
**Last completed task:** 4.1 — source-bound native review candidates and original/proposed PCM preview adapter.
**Next task:** 4.2 — explicit listening confirmation/revocation, actual-document revision/CAS authority, atomic versioned history, failures/concurrency/restart recovery. Saving activates no successor.
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.
**Build check:** `npm run build`, unchanged from [approved selection](../evidence/phase-1.md#approved-scope-and-interfaces); passed after the latest broad regression.
**Boundary assessment:** This session loaded policy/version compatibility, native candidate/preview and ledger reasoning. Persistence introduces substantial commit/race/restart verification. Completed behavior, exact public contracts and remaining owners are durable, so a fresh-session handoff is recoverable with little tacit context loss. The user chose that boundary; no context percentage is assumed.

## Carried authorization and policy

Reuse the [Phase 2 interface approval](../evidence/phase-2.md#approved-scope-and-interfaces)
and [approved recovery revision](../recovery-policy-revision.md). The earlier task-3.5
pending-disposition gate was explicitly satisfied by the user's revise decision;
do not reopen it or require model endpoint/anchor measurements before implementing
eligible human review. Automatic strict verification/normal repairs remain first.
New automatic contextual qualification remains empty. Explicit human listening
may supply declared missing model lexical/endpoint/anchor judgment only when all
retained native/source/crop/ownership/order guards pass. Otherwise explicit generation
may eventually use the separately source-valid unchanged-audio omission policy.
Hard prerequisites cannot be converted into omissions.

The user requires a **continue-or-mid-phase-handoff checkpoint after every completed
task**. Preserve that preference. This handoff authorizes resuming the unchanged
approved approach at 4.2 after normal source/evidence cross-checks; it does not
approve batching or delegation. A new material persistence/interface decision
still needs the skill's checkpoint. Stop at the Phase 2 gate after 4.5; do not
start Phase 3 in the same apply run.

## Completed boundary work and changed public surfaces

- [Acoustic contracts](../../../../src/shared/acoustic-boundary-contracts.ts): staged
  `acousticBoundaryVersions` is decision 4/5, pacing 5/5, review 2,
  `boundary-recovery-v2`. `legacyAcousticBoundaryVersions`, old V3 evidence/V1
  binding/cut types retain literal prior semantics. Worker measurements remain
  2/3; current reconciliation remains 3/4; active pacing writers remain 3/3.
- [Review contracts](../../../../src/shared/boundary-review-contracts.ts): V1/V2
  history readers; V2 confirms bind full candidate, judgment and exact original/
  proposed pair. Confirm uses **previewPairId**, audio fetch uses **previewId**.
  Requests carry expected binding/revision, actor/note and explicit listening.
  No client paths/ranges/frames/force fields. Save/revoke results acknowledge
  exact identity and request explicit timeline generation, never readiness.
- [Portable readers](../../../../src/timeline/boundary-contract-validation.ts):
  version-aware observation/evidence/history, `inspectBoundaryOutcomeContract`,
  `inspectRecoveryPacingExtension`, and explicit `boundaryFailureDisposition`.
  Compatibility is not independent source/native eligibility, publication or
  render authority. The pacing reader validates the recovery **extension**;
  full source-range/media/caption/visual coverage remains 4.4–4.5.
- [Pacing declarations](../../../../src/timeline/review-aware-pacing-contract.ts):
  retain `ReviewAwareScenePacingPlanV4`; new V5 boundaries nest `recovery` outcomes.
  Omission has zero inserted frames, bound reason/original endpoints and no cut,
  quiet, derived-edge or review authority. Review bytes/revision occur only when
  actual reviewed evidence is consumed.
- [Preview adapter](../../../../src/timeline/boundary-preview-reader.ts):
  `createBoundaryPreviewReader`, `boundaryReviewId`, `boundaryPreviewLimits`,
  source/dependency/result types; methods `readBoundaryCandidates` and
  `readBoundaryAudio`. Inject a genuinely current **read-only** production source
  reader and existing pinned acoustic provider. This is direct-import boundary
  implementation, not startup/service/command/HTTP/client registration.
- [Service/storage declarations](../../../../src/timeline/boundary-review-service-contract.ts)
  and [typed command declarations](../../../../src/entrypoint/boundary-review-command-contract.ts)
  remain the future wiring contract; they are not completed dispatch/storage.

Complete fields/discriminants, binding/hash/preview geometry, legacy policy and
runtime ownership are in the **Required context** documents below. No new accepted
automatic family, durable confirmation or production successor exists yet.

## Task 4.2 implementation cautions

- Consume newly revalidated server candidates, original/proposed pair and judgment;
  a supplied binding or preview ID cannot serve as its own current-source proof.
  Every audio/candidate request reconstructs authority; there is no cross-request
  completed authority cache. Only declared missing model judgment is replaceable.
- Expected revision and **actual prior document bytes** must be checked under
  project mutation coordination, with current source/preview revalidation inside
  commit. Event/document self-hashes alone do not prove freshness. Missing document
  is revision zero; malformed/unsupported authority must not be initialized over.
- Preserve immutable confirm/revoke hash-chain history and literal legacy V1
  semantics. V1 history remains inspectable; current appends require V2. Do not
  silently relabel old events or discard old evidence. Readiness/preview reads
  never repair, initialize, acquire a write lease or recover journals.
- Review path remains `artifacts/production-timeline/boundary-reviews.json`.
  Inspect existing contained-file, project-document/atomic and mutation/journal
  conventions before choosing storage. In particular, do not assume narration's
  existing write allowlist already permits the new review path. Record any newly
  uncovered material coordination/migration decision before implementing it.
- Preview reads are wrapped in `inspectNarrationWithoutRecovery`; a valid pending
  narration transaction blocks unchanged. Preserve this behavior. Real default
  source/provider construction, independent worker-safe readers and public
  registration belong to 4.3, not a false reachability claim in 4.2.
- Exact saved project/boundary/binding/revision/event acknowledgment is independent
  of readiness refresh. Confirm/revoke alone activates no media/caption/timeline,
  changes no frozen package and cannot enable render.

## Still-binding native and production invariants

Retain strict full-gap PCM; complete-word automatic .5/.85 confidence; 100/180 ms
crops, .001 all-channel amplitude, 40 ms complete quiet/crop limits, 750 ms movement,
500 ms outgoing tail, 100 ms incoming distance, 25 ms model/source/ownership guards
and 1e-7 tolerance. No unqualified score-mean/first-last-character shortcut.
Original/intersected support remains audited; raw recognition/audio is immutable.
A native quiet run wholly in one source retains the other source's original
speech endpoint. Rejected speech-interior intervals retain side/range diagnostics.

Preview limits: 12-second original / 30-second proposed / 4 MiB response /
256 MiB source / 4,096 RIFF chunks / 128 complete quiet runs; native PCM16 mono/
stereo 8–96 kHz, equal native rate/channels across a serialized join. No resampling,
downmixing or truncation of complete target speech. Existing provider explicit
process deadline is 180,000 ms by default, with forwarded cancellation and cleanup;
this is separate from inspection's budget. No new provider/download/TTS/Whisper.

Read-only renderer/worker/workflow inspection remains **60,000 ms**, discovery at
most **5,000 ms/remaining budget**, with cancellation/admission through actual
cleanup, two fresh passes/final barriers, actual source/review-document reads and
independent enqueue/launch validation. No inference, implicit repair or writes
in inspection. Preserve combined one-inspection Render/Outputs and narrow refresh,
exact saved-action ownership, stale-script → narration and old numeric timing →
timing generation recovery, optional pronunciation labels and frozen package bytes.

The original looks. → Schrödinger recording remains an actual acceptance target
when hash-bound inputs are available. Its report is still **inconclusive**, the
489 ms run remains a diagnostic/conditional observation, and no human listening
or original difficult-case safe cut was proved by 4.0–4.1. Synthetic native tests
prove byte/security/guard behavior, not phoneme truth. Actual listening/model/render
acceptance remains 6.3; omission generation is still pending 4.5.

## Verification to retain and rerun on resume

Latest handoff-focused check (2026-11-09):

- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery --maxWorkers=2`
  → **8 files / 217 passed**, including 80 recovery-V2 and 36 native-preview cases.

Latest unchanged-source broad check from task 4.1:

- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses tests/32_resolve-numeric-acoustic-references --maxWorkers=2`
  → **59 files / 1,464 passed**; unrestricted for recorded process/socket fixtures.
- `npm run build` → passed after that regression.
- `openspec validate improve-acoustic-boundary-recovery --strict` and
  `git diff --check` → passed; task/ledger/link reconciliation also checked.

Rerun the focused check before editing on resume. Broader task and phase/final
checks remain risk-proportional and must not be waived by this handoff.
No source changed after the final task-4.1 verification; handoff edits are state/
evidence only. Worktree changes from 4.0–4.1 are intentionally uncommitted,
including new source/tests/contracts/evidence; preserve them. No operator project,
source audio, raw timing, frozen package or original v1 evaluation was edited.

## Required context

- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md),
  [approved recovery revision](../recovery-policy-revision.md), both complete deltas:
  [timeline](../specs/production-timeline/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md),
  and complete canonical [timeline](../../../specs/production-timeline/spec.md) /
  [shell](../../../specs/local-frontend-backend-shell/spec.md) capabilities.
- Complete [Recovery-V2 contracts](../evidence/recovery-contracts-v2.md) and
  [native preview contract](../evidence/boundary-preview-contract.md): current shared
  fields, historical/current authority, guards, resource and ownership boundaries.
- Historical [recovery contracts](../evidence/recovery-contracts.md), especially
  History and storage authority / Portable validation boundary, and
  [Phase 1 public audit](../evidence/phase-1-public-contract-audit.md), interpreted
  through the approved supersessions; retain original hash-chain/CAS/transport
  invariants without reinstating the old missing-model-proof listening ban.
- Source surfaces linked above, plus current `boundary-acoustic-policy.ts`,
  `scene-acoustic-boundaries.ts`, semantic/native planners and `pacing-validation.ts`.
  Tests: `recovery-v2-contract.test.ts`, `boundary-preview.test.ts`,
  `evidence-contract.test.ts`, `contract-types.test.ts` and shared fixture under
  `tests/35_improve-acoustic-boundary-recovery/`.
- Existing persistence/source conventions: `src/narration/numeric-speech-service.ts`,
  `src/narration/narration-activation.ts`, `src/narration/numeric-speech-runtime.ts`,
  `src/filesystem/contained-project-files.ts`, `src/filesystem/project-document-write.ts`.
  Read those as implementation context before storage changes; no speculative
  storage integration is claimed by this handoff.
- Original [v1 policy](../evidence/contextual-policy.md), [policy data](../evidence/contextual-policy.json),
  [feasibility report](../evidence/feasibility-report.md) and
  [primary measurements](../evidence/task-35-primary-measurements.json): preserve
  qualification, original-case provenance and listening limitations.
- [Change ledger](../integration-ledger.md), [project active index](../../../../planning/integration-ledger.md)
  and relevant PIL-45–49; archive via index at `planning/integration-ledger-closed.md`.
  Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence

- [Task 4.0](../evidence/phase-2.md#task-40-completion): public RED, version-aware human/
  omitted authority, literal legacy readers and 1,428-test regression/build.
- [Task 4.1](../evidence/phase-2.md#task-41-completion): native candidate/preview RED–GREEN,
  source/sample/cancellation/read-only/resource proof, limitations and latest broad build.
- [Task-boundary assessment and handoff audit](../evidence/phase-2.md#handoff-after-task-41):
  current user choice, focused verification, counts, links and remaining owners.
- [Approved Phase 2 interfaces](../evidence/phase-2.md#approved-scope-and-interfaces),
  [approved policy revision](../evidence/phase-2.md#approved-human-review-and-omitted-pause-plan-revision),
  [task 3.5](../evidence/phase-2.md#task-35-completion) and
  [task 3.4](../evidence/phase-2.md#task-34-completion) for retained installed-runtime/source limits.
- [Current structural comparison](../evidence/recovery-policy-comparison.json) and
  [planning audit](../planning-audit.md#approved-recovery-revision--2026-11-08).

## Integration state and remaining owners

Project active/archive `planning/integration-ledger.md` /
`planning/integration-ledger-closed.md`: **64 IDs / 56 Closed / 3 Deferred /
5 In progress / 0 Open**. Change-local: **5 In progress / 1 Open**. Five reciprocal
links/statuses match. Task 4.1 moved ICL-3/PIL-47 Open → In progress; no record was
Closed or Deferred in this run. No formal blocked-by change or new external setup.

- ICL-1/PIL-45 In progress: native eligibility/current policy boundary verified;
  confirmation/current consumers 4.2–4.5, actual original/listening acceptance 6.3.
- ICL-2/PIL-46 In progress: previews/portable history verified; real atomic storage
  4.2, public/default/worker wiring 4.3, successors/readiness 4.4–4.5, final 6.2–6.4.
- ICL-3/PIL-47 In progress: native limits/errors/handle cleanup verified; real
  default provider integration 4.3 and fresh/offline/permissions/storage/setup 6.1.
- ICL-4/PIL-48 In progress: optional review/omission UI, exact saved ownership and
  existing recovery preservation 5.1–5.4/6.2–6.4.
- ICL-5/PIL-49 In progress: corrected/numeric/original identity boundary verified;
  actual reviewed/omitted successor/package consumption 4.4–4.5/6.2.
- ICL-6 Open: actual canonical merge/target-exception/visual/sample-coverage audit 6.4.
- Unrelated Deferred PIL-6/36/37 retain named handoff/video/screenshot-byte triggers;
  not consumed or changed. No runtime path is falsely closed.

**Resume:** Clear context, then `$openspec-apply-change improve-acoustic-boundary-recovery`.
Cross-check this handoff/code/evidence/ledgers, rerun focused checks and begin **4.2**
under the unchanged approved approach. Phase 2 and the implementation remain incomplete.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

## Handoff during task 4.3

2026-11-09: the user explicitly chose **write the handoff** after reporting 11%
remaining usage and asking how close 4.3 was to completion. This is an
incomplete-task/issue checkpoint: 14/25 overall, Phase 2 Sections 3–4 8/11;
last completed task 4.2, next unfinished 4.3. Task 4.3 is not checked. The user
chose fresh-session recovery instead of further regression investigation or
startup/worker implementation in this session. The prior task-4.1 handoff is
preserved in full under [its historical heading](#superseded-handoff-after-task-41--2026-11-09),
with reversible marker/link-base adjustments and the original content hash.

Boundary assessment: accumulated contracts, source/atomic/storage/cancellation and
transport reasoning plus two unresolved full-suite failures are substantial.
Remaining 4.3 includes actual default/provider construction, independent saved
review inspection readers and full transport/runtime negatives. These decisions,
partial boundaries and exact failures are verifiable in code/evidence, so handoff
has low tacit-information loss. The user's reported usage percentage is not a
platform-provided context estimate. No batch/delegation or phase completion.

Handoff-focused verification rerun on unchanged final implementation:

- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/pacing-runtime-inputs.test.ts --maxWorkers=2`
  → exit 0, **13 files / 279 passed**, **10.29 seconds**.
- `npm run build` → exit 0, TypeScript noEmit; build selection is carried unchanged
  from Phase 1 approval. Supplemental logs `/tmp/acoustic-43-handoff-focused.log`
  and `/tmp/acoustic-43-handoff-build.log`.
- `openspec validate improve-acoustic-boundary-recovery --strict` and
  `git diff --check` pass. New handoff/task/evidence links, active-marker selection,
  task counts and five reciprocal ledger statuses/links were reconciled before
  replacing the current handoff. New source/test untracked-file whitespace was
  checked separately because git diff does not cover untracked files.

The full suite is settled, exit **1**, **441 passed / 2 failed / 6 skipped files**,
**3,678 passed / 2 failed / 8 skipped tests**. Both failures and exact messages are
recorded in [the final full result](#full-suite-final-result-at-usage-checkpoint)
and current handoff. For clarity, the frontend failure is specifically
`Unable to find an element with the text: Next action: Export subtitles`, not an
established missing refresh-control defect. Neither failure was individually
rerun or diagnosed, and no test timeout/expectation was weakened. Focused passing
proof permits recording this recoverable incomplete issue handoff; it does not
publish a verified completed-section/phase handoff or a clean compatibility gate.

Project ledger index count remains **64 IDs / 56 Closed / 3 Deferred /
5 In progress / 0 Open**; local **5 In progress / 1 Open**. Relevant ICL-2/PIL-46
carries both full-regression failures and incomplete runtime/default/worker
reachability in 4.3; ICL-3/PIL-47 carries default provider and operator setup.
All five reciprocal links/statuses match, with no Closed/Deferred transition.
Other exact remaining owners are unchanged in the current ledger/handoff.

No implementation changes were made while writing the handoff. Worktree changes,
including new source/tests/evidence, remain intentionally uncommitted and must be
preserved. No operator source project/audio/raw timing, frozen package, original
v1 policy/evaluation or archived execution history was changed. Tests used owned
disposable temporary roots. The full test process has exited; no manually started
app/browser or full-suite process is intentionally left running.

Resume with the current handoff's Required context and focused cross-checks,
then address the recorded failures and finish **4.3** under existing approvals.
Retain the user's unexpected-issue and subsection/task continue-or-handoff rules.
Do not proceed to 4.4 from partial transport/source success.


## Handoff after task 4.3

2026-11-09: at the required task checkpoint, the user asked about 4.4's size,
then explicitly selected **“create the handoff notes in that case”**. This is a
user-selected **task-boundary mid-phase handoff**, not a section/phase completion.
Task 4.3 is complete; 4.4 and 4.5 remain unstarted; Phase 3 remains later scope.
Progress **15/25 overall / Phase 2 9/11**, next **4.4**. No implementation or new
classification/tests for 4.4 were started.

Boundary assessment: the session loaded and changed source/storage/default/runtime
and worker-reader contracts, diagnosed regression execution/synchronization/test
budget issues, and completed public runtime proof. Task 4.4's generation,
readiness/currentness and independent launch seams are substantial. Decisions,
limits, actual source symbols, exact commands, evidence and remaining owners are
durable; fresh resumption has lower risk than extending the implementation now.
No context-meter percentage is inferred. Suggested 4.4 checkpoints are navigation
only, not an approved batch or newly invented interface contract.

Handoff-focused verification, exact command:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/pacing-runtime-inputs.test.ts tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx --maxWorkers=2`
→ exit 0, **15 files / 285 tests**, 18.98 seconds. Supplemental log:
`/tmp/acoustic-task43-handoff-focused.log`; commands/counts here are durable.
Production source and runtime behavior are unchanged after the completed-task
full suite/build and this focused check. The handoff changes only execution state
and documentation, with strict OpenSpec/whitespace/link/ledger checks recorded
when the replacement is installed. Build decision remains **`npm run build`**
with provenance at [Phase 1 approval](phase-1.md#approved-scope-and-interfaces).
No additional full suite or build is needed solely for Markdown replacement.

Current closure state: project index **64 IDs / 56 Closed / 3 Deferred /
5 In progress / 0 Open**; change-local **5 In progress / 1 Open**. PIL-45–49
reciprocal links/statuses match. Readiness/generation/launch obligations remain
owned by 4.4; omission/mixed native outcomes 4.5; UI/setup/end-to-end/canonical
closure Sections 5–6. No Closed/Deferred transition. Existing test budget approval
is carried: aggregate persisted workflow **180,000 ms**, production inspection
**60,000 ms**, discovery at most **5,000 ms**. Do not reintroduce the superseded
20-second restriction. Original human-listening/difficult-case safety remains
unproven; simulated confirmation is transport proof only.

The previous current handoff is preserved in full below, with relative links
rebased from the change root to this evidence directory and its markers labelled
historical. Reversing those two mechanical transformations reproduces the exact
original text; its SHA-256 is recorded with the snapshot. The current handoff is
prepared as a sibling, validated, then atomically replaces `handoff.md`.


Handoff reconciliation passes: **79** Markdown file/anchor references across the
new handoff, compact tasks and archived predecessor resolve. Task counts are
15 checked / 10 pending; the five project/local links and In progress statuses
match. Named runtime exports, default `boundaryReviews: timeline`, independent
`boundaryReviewDocuments`, single MID-PHASE marker and `npm run build` continuity
match code/artifacts. The predecessor archive was verified before replacing the
current file. `openspec validate improve-acoustic-boundary-recovery --strict` and
`git diff --check` pass on the installed handoff. No implementation, task status
or ledger status changed during this documentation-only handoff operation.


## Superseded handoff before task 4.4 — 2026-11-09

Historical Phase 2 incomplete-task/issue handoff and accumulated task-state updates.
Original boundary: task 4.3 completed, awaiting the continue-or-handoff choice.
Superseded by the user-selected handoff after 4.3; never select this for resume.
Original UTF-8 SHA-256: `820c6c8e2804b90e8e04a44b5a38a19baf0f289f1c3fc2ebeaeff157406684e6`.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 issue/task handoff — INCOMPLETE

**Current checkpoint — task 4.3 complete, 2026-11-09:** The user approved
continuing wiring, investigating failures and a several-minute aggregate test
budget. Default review construction, real original/proposed preview → simulated
confirm → restart → revoke lifecycle, socket cancellation/cleanup, independent
worker saved-document readers and public rejection guards are verified. The
persisted workflow passes in **29.94 seconds** alone and **32.36 seconds** in the
full suite under its approved **180-second test allowance**. Full regression exits
0: **444 files passed / 6 skipped; 3,685 tests passed / 8 skipped**. Build passes.
See [task 4.3 completion](../evidence/phase-2.md#task-43-completion) and
[approved budget / live default probes](../evidence/phase-2.md#task-43-approved-aggregate-test-budget--2026-11-09).

**Pending user checkpoint:** Continue to **4.4**, or write a refreshed mid-phase
handoff and stop. Do not begin 4.4 before that choice. This file's remaining
partial-4.3 investigation/inventory is retained historical context; its old missing
startup/reader-construction and uninvestigated-failure statements are superseded
by the current completion proof. Actual reviewed-generation/currentness/launch
consumption remains 4.4, omitted/mixed production outcomes remain 4.5. Human
listening/difficult-case/render acceptance remains 6.3. No new automatic family
or production successor is authorized by the simulated confirmation probe.
This is a task-state update to the existing incomplete-phase handoff, not a
completed-phase handoff or whole-change verification notice.

**Resume investigation, 2026-11-09:** The new apply invocation reran 279 focused
tests and both recorded failures on unchanged implementation; all pass in
isolation. Full-run causes and full compatibility remain unresolved. The prior
raw `/tmp` log is absent; durable failure messages below remain authoritative.
No timeout, assertion or product behavior changed. Current source matches the
remaining default/worker wiring described below at that checkpoint. The user
answered its convenient-subsection question **continue wiring**. See the
[current investigation](../evidence/phase-2.md#task-43-resume-regression-investigation--2026-11-09).
The earlier handoff's user choice and uninvestigated status below describe its
original boundary, not an instruction to discard these new executed checks.

**Change/schema/branch:** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery
**User choice:** On 2026-11-09, after reporting 11% remaining usage, the user explicitly requested **“write the handoff”**. Stop without investigating the two full-suite failures or continuing 4.3 wiring in this session.
**Progress:** **15/25 overall · Phase 2 9/11**; phase allocation 6/11/8.
**Scope:** Phase 2 Sections 3–4. Section 3 is complete. Section 4: **4.0–4.3 complete**, 4.4–4.5 unstarted. Phase 3 Sections 5–6 remains later work. This is an incomplete-task/issue handoff, not a completed-section/phase handoff or a clean regression gate.
**Last completed task:** 4.3 — default review/runtime/transport reachability and worker saved-reader construction, with clean full compatibility.
**Next task:** **4.4**, only after the required task checkpoint. Consume current saved reviews in generation/read-only readiness, two fresh passes/final barriers and independent launch checks; do not repeat completed 4.3 wiring.
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.
**Build check:** `npm run build`, carried unchanged from [approved selection](../evidence/phase-1.md#approved-scope-and-interfaces).
**Boundary assessment:** This session accumulated approved persistence, shared source-read safety, transport and unresolved full-suite evidence. Remaining default/worker seams and regression diagnosis are substantial. Exact contracts, partial code, commands, failures and owners are durable; a fresh session can resume without reconstructing tacit decisions. The 11% figure is the user's reported usage allowance, not a context-meter estimate.

## Authorization and pause rules

Reuse the [Phase 2 interface approval](../evidence/phase-2.md#approved-scope-and-interfaces),
[approved recovery policy](../recovery-policy-revision.md) and the **approved**
[persistence transaction plan](../evidence/boundary-review-persistence-plan.md).
The user explicitly approved the project-scoped `withMutation` callback and exact
review-path addition to narration's existing journal allowlist after the recovery
cycle was explained. This decision is settled; do not reopen it unnecessarily.
The user also approved fixing the uncovered bounded/registered source-reader issue.

The user requires a **continue-or-mid-phase-handoff checkpoint after each completed
task**, and for current 4.3 asked to pause again at convenient subsections. On any
**new unexpected issue**, ask whether to continue tackling it or write a handoff;
the user controls usage. No batching/delegation was approved. This request chooses
a handoff instead of further investigation now; it does not cancel the change.
A future apply invocation resumes the unfinished 4.3 under these carried approvals.
Stop at the Phase 2 gate after 4.5; do not start Phase 3 in the same run.

## Current verification and unresolved failures

Handoff-focused verification (2026-11-09):

- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/pacing-runtime-inputs.test.ts --maxWorkers=2`
  → **13 files / 279 tests passed**. Rerun before editing on resume.
- `npm run build` → passed, TypeScript noEmit.
- `openspec validate improve-acoustic-boundary-recovery --strict` and `git diff --check`
  → passed; task/ledger/link reconciliation also checked.

**Full regression is NOT clean.** `npm test -- --maxWorkers=2` settled nonzero:
**441 files passed / 2 failed / 6 skipped; 3,678 tests passed / 2 failed / 8 skipped**,
747.95 seconds. Both failures remain uninvestigated:

1. `tests/22_repair-workflow-progression-and-source-curation/persisted-workflow-integration.test.ts:49`:
   “curates discovered sources and progresses persisted editorial and narration
   state across dependency-graph restarts” → **Test timed out in 20000ms**.
2. `tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx:26`:
   “offers explicit refresh with cache recovery and succeeds without invoking
   speech models” → **Unable to find text `Next action: Export subtitles`**.

Do not describe either as an unrelated failure/known flake or raise a timeout to
make the suite pass. No individual rerun, product correction or root-cause finding
has been performed. First isolate these with the smallest relevant commands and
current unchanged source; check actual action/readiness state for the UI failure.
The full run used the recorded unrestricted process/socket fixture requirement.
Task 4.2's earlier 60-file / 1,503-test affected regression passed before 4.3's
source extraction; that result does not supersede this later failing full run.

Exact evidence: [4.2](../evidence/phase-2.md#task-42-completion),
[partial transport](../evidence/phase-2.md#task-43-source-adapter-checkpoint),
[source subsection](../evidence/phase-2.md#task-43-bounded-source-adapter-subsection),
[full result](../evidence/phase-2.md#full-suite-final-result-at-usage-checkpoint), and
[handoff audit](../evidence/phase-2.md#handoff-during-task-43).
Supplemental full output: `/tmp/acoustic-43-source-full-suite.log`; durable failure
messages/counts above remain usable without that log. The full process has settled;
no full-suite process is intentionally left running.

## Implemented boundaries and partial 4.3 surfaces

- `src/timeline/boundary-review-service.ts`: `createBoundaryReviewService` provides
  read/confirm/revoke/audio over injected native preview, storage, clock and ID
  dependencies. Confirm revalidates exact full current binding/candidate/judgment/
  crops/original-proposed pair at publication/final commit. Revoke targets the
  latest unretracted confirmation and permits withdrawing a stale decision against
  the new current source binding. Save acknowledges exact identity and requests
  explicit timeline generation; it activates no successor/readiness.
- `src/timeline/boundary-review-storage.ts` and service contract: actual-byte read/CAS,
  `withMutation(projectId, operation)` and one reserved append per scope use existing
  `activateNarration` lease/recovery/journal. Read-only reads never initialize/recover.
  Existing V1 history is readable but read-only; current appends require V2.
  Malformed/unsupported authority is not overwritten. History bound is 4 MiB.
  Narration's exact allowlist now includes only the new review document
  `artifacts/production-timeline/boundary-reviews.json`; no journal-schema change.
- `src/backend/boundary-review-routes.ts` / `server.ts`: exact GET/POST/DELETE review
  and GET audio routes, field filtering, typed statuses and request cancellation.
  Server has optional **`boundaryReviews`** dependency. WAV metadata uses
  **`x-boundary-preview`**, exposed by CORS; bytes use no-store/nosniff.
- `src/entrypoint/boundary-review-command.ts`: exported `runBoundaryReviewCommand`
  dispatches the shared service contract; it still requires injected `service`.
  `src/frontend/api-client.ts` implements all four operations through
  `ShellApiClient extends BoundaryReviewClient`, with encoded IDs and audio
  project/boundary/preview/binding metadata checks. Root/shared exports are added.
  The three public transport tests use actual service/native PCM/storage behind
  controlled source/model boundaries, **not real default startup**.
- `src/timeline/boundary-review-source-reader.ts`: direct-import
  `createBoundaryReviewSourceReader({workspace, inputReader})`. It checks actual
  audio registration type/stage/path/hash before upstream preparation, then current
  input identity, independently reread WAV hashes, manifest/narration bytes and
  activation barriers. Runs under read-only narration and a scoped read policy.
  It is **not yet constructed by default startup** or exported from root index.
- `src/filesystem/source-audio-read.ts`: scoped bounded, cancellable streaming native
  and historical UTF-8 registration identity reads; no full-WAV allocation/cache.
  Source changes/unsafe paths reject; nested policies cannot relax outer limits.
  Existing source-hash call sites in timeline inputs/original proof, default timing,
  numeric runtime and inspection timing now use it. PCM helpers inherit scoped
  cancellation/ceilings; input composition settles sibling reads before failure.
  Ordinary source size policy and exact hash identities are retained. These shared
  changes are the reason the full regression was run; its failures remain open.

The source tests use actual production input composition with controlled persisted
upstream-domain fixtures and real disposable WAV/filesystem reads. They do not
prove default service construction or a model-backed operator acceptance case.
The implementation through partial 4.3 is now committed at `702d637`;
the resume investigation began with a clean worktree. Preserve that implementation.
No operator project,
original source recording/raw timing, frozen package or v1 policy was edited.

## Remaining 4.3 work and next seams

1. Investigate the two full-suite failures before claiming compatibility.
2. Construct the actual current source adapter plus **existing pinned per-project
   acoustic provider**, preview, storage and review service through the timeline
   runtime/default startup. **`createLocalShellServerDependencies` currently does
   not provide `boundaryReviews`; `createProductionTimelineRuntime` still returns
   only the old timeline service.** A default HTTP review request currently gets
   typed unavailable. Do not mistake test injection for completed wiring.
3. Add independently worker-safe **saved review-document/authority readers** and
   required per-boundary reader plumbing. `createProductionInspectionReaders` has
   only the shared hash-helper change so far. Do not inject `readBoundaryReview`
   into readiness: that explicit-operation service prepares acoustic candidates.
   The storage module currently combines read and mutation construction; keep real
   inspection reads free of inference, recovery/write leases and initialization.
4. Finish public exports and service/command/default HTTP/client/runtime cases:
   unavailable/setup, bad JSON/unknown fields, 400/404/409/503/domain distinctions,
   source/revision races, preview response identity, cancellation/cleanup, restart
   and real loopback/native controlled-media evidence. Existing 4.3 runtime test
   file has only three tests; do not infer complete negative coverage from it.
5. Only after full 4.3 proof/ledger updates, check 4.3 and ask its task checkpoint.
   **4.4** owns actual reviewed generation/readiness consumption, fresh two-pass/
   final barriers and independent launch validation. **4.5** owns omission/mixed
   outcomes. Do not enable those prematurely or invent a decline approval endpoint.

## Still-binding evidence, native and production contracts

Staged decision evidence **4/5**, pacing **5/5**, review **2**, policy
`boundary-recovery-v2`; active worker measurements remain **2/3**, reconciliation
**3/4**, active pacing writers **3/3**. Literal legacy types/readers remain intact.
**Confirm uses `previewPairId`; audio uses `previewId`.** V2 decisions bind explicit
human judgment, exact original/proposed pair and retained model uncertainty; no
fabricated scores/endpoints/anchors. New automatic contextual qualification remains
empty. Existing strict automatic verification remains first. Human listening may
replace only declared missing model judgment while retained native guards pass.
Otherwise the separately source-valid omission policy still needs 4.5 implementation.

Retain strict full-gap PCM, automatic .5/.85 scores, 100/180 ms crops, .001 all-channel
amplitude, 40 ms quiet/crop limits, 750 ms movement, 500 ms outgoing tail, 100 ms
incoming distance, 25 ms model/source/ownership guards and 1e-7 tolerance. Native
quiet wholly in one source retains the other original endpoint; rejected speech
interiors retain exact owner/range diagnostics. Original recognition/audio is immutable.
Preview limits: 12 s original / 30 s proposed / 4 MiB response / 256 MiB source /
4,096 RIFF chunks / 128 quiet runs, PCM16 mono/stereo 8–96 kHz, equal native format
across joins. No resampling/downmix/truncation. Provider process deadline remains
180,000 ms by default, with cancellation and cleanup; no implicit download/TTS/Whisper.

Inspection remains **60,000 ms**, discovery at most **5,000 ms/remaining budget**,
no inference/repair/writes, admission through actual cleanup, two fresh passes/final
barriers and independent enqueue/launch checks. No completed cross-request authority
cache. Retain combined one-inspection Render/Outputs, narrow package refresh, exact
saved-action ownership, stale-script → narration and old numeric timing → timing
recovery, optional pronunciation labels and immutable frozen packages.

Portable V5 outcome/pacing inspection remains an **extension** check, not proof of
full native/media/caption/visual coverage. Omission carries zero inserted frames,
original source-bound endpoints/reason and no cut/quiet/review authority. Actual
production consumption is still 4.4–4.5. Original looks. → Schrödinger acceptance
remains **inconclusive**; the 489 ms run is diagnostic, no actual human listening
or difficult-case safe insertion was proved here. Actual listening/render proof is 6.3.

## Required context

- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md),
  [approved recovery revision](../recovery-policy-revision.md), both complete deltas
  [timeline](../specs/production-timeline/spec.md) / [shell](../specs/local-frontend-backend-shell/spec.md),
  and complete canonical [timeline](../../../specs/production-timeline/spec.md) /
  [shell](../../../specs/local-frontend-backend-shell/spec.md) capabilities.
- Complete [Recovery-V2 contracts](../evidence/recovery-contracts-v2.md),
  [native preview contract](../evidence/boundary-preview-contract.md), and
  [approved persistence contract](../evidence/boundary-review-persistence-plan.md).
  Historical [recovery contracts](../evidence/recovery-contracts.md), especially
  History/storage authority and Portable validation, plus
  [Phase 1 public audit](../evidence/phase-1-public-contract-audit.md), interpreted
  through the approved supersessions; never restore the old human-listening ban.
- All source surfaces named above; existing `production-timeline-runtime.ts`,
  `scene-speech-edge-provider.ts`, `production-inspection-readers.ts`,
  `boundary-contract-validation.ts`, `boundary-acoustic-policy.ts`,
  `scene-acoustic-boundaries.ts`, semantic/native planners and `pacing-validation.ts`.
  Existing activation/contained-document conventions remain required.
- Task 4.2 completion, 4.3 transport/source subsection and failure proof linked above.
  Tests: all `tests/35_improve-acoustic-boundary-recovery/` TypeScript files;
  the two failing test files and their actual default/frontend fixtures.
- Original [v1 policy](../evidence/contextual-policy.md), [policy data](../evidence/contextual-policy.json),
  [feasibility report](../evidence/feasibility-report.md),
  [primary measurements](../evidence/task-35-primary-measurements.json); preserve provenance/limits.
- [Change ledger](../integration-ledger.md), [project active index](../../../../planning/integration-ledger.md),
  relevant PIL-45–49, and archive via index at `planning/integration-ledger-closed.md`.
  Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Integration state and remaining owners

Project active/archive `planning/integration-ledger.md` /
`planning/integration-ledger-closed.md`: **64 IDs / 56 Closed / 3 Deferred /
5 In progress / 0 Open**. Local: **5 In progress / 1 Open**. Five reciprocal links/
statuses match; no status transition or new formal blocking change/external setup.

- ICL-1/PIL-45 In progress: versioned/native review boundary proof; default/current
  consumers 4.3–4.5 and original/listening acceptance 6.3.
- ICL-2/PIL-46 In progress: atomic history and partial transport/source proof;
  full regression failures and real default/worker reachability 4.3, current
  successors/readiness 4.4–4.5 and final 6.2–6.4.
- ICL-3/PIL-47 In progress: bounded native/storage/source resource proof; real
  default provider integration 4.3 and fresh/offline/permissions/setup documentation 6.1.
- ICL-4/PIL-48 In progress: optional review/omission UI, saved ownership and
  preserved recovery 5.1–5.4/6.2–6.4.
- ICL-5/PIL-49 In progress: original/corrected/numeric source boundary identity;
  actual reviewed/omitted successor/package consumers 4.4–4.5/6.2.
- ICL-6 Open: actual canonical merge, target exception and visual/sample coverage 6.4.
- Unrelated Deferred PIL-6/36/37 keep their named handoff/video/screenshot triggers;
  not consumed or changed. No runtime path is falsely closed.

**Resume:** Clear context, then `$openspec-apply-change improve-acoustic-boundary-recovery`.
Cross-check this incomplete-task handoff/code/evidence/ledgers, rerun focused checks,
and resume **4.3**, starting with the recorded regression failures. A fully verified
implementation, phase gate or clean full regression has not been achieved.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->


## Superseded completed-4.3 handoff before task 4.4 — 2026-11-10

Historical incomplete-Phase-2/task-4.3 boundary, superseded by the user-selected
task-4.4 usage handoff. Markdown targets are rebased from the change root to this
evidence directory, and active markers are labelled historical. Reversing those
two transformations reproduces the original complete handoff. SHA-256 of the
original UTF-8 bytes: `707ff8690dba5a7b66d41d00041a8a40df38f61d91d545ac1c096e1a2162348a`.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 task handoff — INCOMPLETE
> User-selected handoff after completed task 4.3. Resume Phase 2 at 4.4; this is not phase or whole-change completion.

**Change/schema/branch:** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery
**User choice:** On 2026-11-09, after discussing the size of 4.4, the user requested **“create the handoff notes in that case”**. Write this handoff and stop. Do not start 4.4 in this session.
**Progress:** **15/25 overall · Phase 2 9/11**; phase allocation 6/11/8.
**Scope:** Phase 2 Sections 3–4. Section 3 and tasks 4.0–4.3 are complete. Section 4 remains incomplete: **4.4–4.5 unstarted**. Phase 3 Sections 5–6 remains later work.
**Last completed task:** 4.3 — default review service/command/HTTP/client lifecycle, current-source and worker saved-document readers, cancellation/cleanup and full compatibility.
**Next task:** **4.4** — consume saved reviews in explicit generation/read-only readiness, actual-document freshness, fresh two-pass/final barriers and independent enqueue/launch validation. Prepare the source-bound outcome seam for 4.5.
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.
**Build check:** `npm run build`, retained from [approved build selection](../evidence/phase-1.md#approved-scope-and-interfaces); current passing result is in [4.3 completion](../evidence/phase-2.md#task-43-completion).
**Boundary assessment:** The session completed substantial source/storage/default runtime wiring and regression diagnosis. 4.4 adds safety-critical generation/readiness consumers across multiple seams, with 4.5 omission and later mounted UI still separate. A fresh session can recover the settled contracts, source changes, commands and owners from the links below. No platform context-percentage claim is made.
**Worktree:** Base commit `702d637`. Current 4.3 source/test/evidence changes, new reader and manual probes are **uncommitted**, including untracked files. Preserve them. No operator project, source recording/raw timing, frozen package or original v1 policy was edited.

## Authorization and continuation rules

- Reuse [Phase 2 interface approval](../evidence/phase-2.md#approved-scope-and-interfaces), the [approved recovery revision](../recovery-policy-revision.md) and [approved persistence plan](../evidence/boundary-review-persistence-plan.md). The project-scoped `withMutation` callback and exact review-document journal allowlist addition are settled approvals.
- The user requires a **continue-or-mid-phase-handoff checkpoint after every completed task**. For 4.3 they also requested convenient-subsection checkpoints. On any **new unexpected issue**, ask whether to continue tackling it or write a handoff; the user controls usage. No batching or delegation was approved.
- The user explicitly approved a several-minute aggregate test allowance, prioritizing whether the workflow passes before performance optimization. The persisted-workflow test now has **180,000 ms**, with every sequential assertion retained. Do not reopen the earlier 20 → 30 second permission question. This test allowance does not change production deadlines. [Approval and measurements](../evidence/phase-2.md#task-43-approved-aggregate-test-budget--2026-11-09).
- A future apply invocation resumes 4.4 under these carried approvals after cross-checking and focused verification. Do not reimplement 4.3. Pause for a materially changed/uncovered contract; routine implementation follows the approved interfaces.
- Stop at the Phase 2 gate after 4.5; do not start Phase 3 in that run.

## Verified current state

Detailed commands, public RED and scenario mapping live once in [4.3 completion](../evidence/phase-2.md#task-43-completion) and its linked subsection/probes.

- `npm test -- --maxWorkers=2` → exit 0, **444 files passed / 6 skipped; 3,685 tests passed / 8 skipped**, 780.90 seconds. Existing opt-in skips were unchanged. Full-suite process/socket fixtures require unrestricted execution under the current sandbox; request normal escalation rather than weakening tests.
- `npm run build` → exit 0, TypeScript noEmit.
- Handoff-focused command, rerun before editing on resume:
  `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/pacing-runtime-inputs.test.ts tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx --maxWorkers=2`
  → exit 0, **15 files / 285 tests**, 18.98 seconds.
- `openspec validate improve-acoustic-boundary-recovery --strict` and `git diff --check` pass; task/ledger/link reconciliation is recorded in [this handoff audit](../evidence/phase-2.md#handoff-after-task-43).

The original two full-suite failures are resolved, not current blockers. The persisted workflow completes in **29.94 s alone / 32.36 s in the full suite** under its approved three-minute allowance. The caption test now awaits/asserts the actual timing response before checking its unchanged next-action text, within the original test limit. All temporary profiling and the failed concurrent-read experiment were removed; serial inspection admission remains intact. Historical sandbox JSON/stdout/socket failures cleared under the required process/socket access. Do not restart those investigations without new failing evidence.

## Public surfaces ready for 4.4

- `src/timeline/production-timeline-runtime.ts`: `createProductionTimelineRuntime` returns `ReviewAwareProductionTimelineService`, exposing `readBoundaryReview`, `confirmBoundaryReview`, `revokeBoundaryReview` and `readBoundaryAudio` alongside existing timeline operations. Explicit operations compose current registered/bounded source reads, native preview, existing pinned per-project provider/options/cache, atomic storage and clock/ID injection. Generation/readiness **do not yet consume saved reviews**.
- `src/backend/start.ts`: default dependency graph supplies **`boundaryReviews: timeline`**. `src/backend/server.ts` / `boundary-review-routes.ts` register GET/POST/DELETE review and GET audio. Typed client and exported `runBoundaryReviewCommand` use this service; the command accepts the configured default timeline as its injected service.
- `src/timeline/boundary-review-source-reader.ts`: `createBoundaryReviewSourceReader({workspace, inputReader})` is now constructed by the runtime and root-exported. It independently checks actual registration type/stage/path/hash, native source hashes, current inputs, manifest/narration bytes and final activation barriers under the existing read-only scoped streaming policy. No request-selected file/range is source authority.
- `src/timeline/boundary-review-reader.ts`: independent root-exported **`createBoundaryReviewReader({resolveProject}).read(projectId, signal?)`**. It returns a typed blocker or `{status: "read", document, documentBytesHash}`; missing document has both values undefined. Bounded contained reads validate literal V1/V2 authority and hash actual bytes. It owns no candidate preparation, inference, recovery, initialization, write lease or append. Storage shares its raw snapshot helper only inside its already-owned transaction; the raw helper is not a root export.
- `src/render/production-inspection-readers.ts`: `createProductionInspectionReaders` exposes **`boundaryReviewDocuments`**, with only `read`. **Use this saved-authority seam in inspection, not `readBoundaryReview`**, which explicitly prepares candidates and can run the model. The new reader is constructed but not yet consumed by reviewed-plan/currentness/launch validation.
- `src/timeline/boundary-review-service.ts` / `boundary-review-storage.ts`: confirmation/revocation retain actual-byte CAS, current full binding/candidate/judgment/crops/preview-pair checks at publication and final commit, project-scoped `withMutation` and exactly one append under the existing narration transaction. Review path is `artifacts/production-timeline/boundary-reviews.json`; history limit **4 MiB**. V1 is readable/read-only; new appends require V2. Saving acknowledges exact event/revision and requests explicit generation, activating no successor.
- `src/filesystem/source-audio-read.ts`: streaming native and historical UTF-8 registration hashes, scoped size/cancellation, final file identity barriers and no completed cache. Existing timing/numeric/original-source call sites and native PCM helpers share it. Ordinary read-size policy and exact old hash identities are preserved.
- Root/shared exports, typed DTOs and pure `boundary-contract-validation.ts` / `inspectRecoveryPacingExtension` exist. Portable V5 extension compatibility is **not** native/media/caption/visual currentness or cut authority.

## What 4.4 must finish

1. Consume current saved reviewed decisions during **explicit generation**, preserving automatic-first verification, native/source/ownership/order guards, pause-only reuse and coordinated audio/JSON/SRT/VTT/timeline activation. Saving alone grants no readiness. No implicit TTS, Whisper or model download.
2. Wire actual saved review-document bytes and independently current source bindings into **read-only readiness** through the new worker seam. Preserve operation-local preparation reuse, two fresh validation passes/final barriers, direct/combined/narrow consumers and independent enqueue/pre-command launch revalidation. No inference, repair, writes or completed cross-request authority cache during inspection.
3. Reject existing reviewed plans whose consumed review/source authority changes or is revoked; require explicit regeneration and preserve frozen package bytes. Prepare the bound outcome contract for 4.5 without implementing omitted-pause planning/materialization early.

Likely existing seams to inspect: `paced-timeline-generation.ts`, `production-timeline-service.ts`, `scene-pacing-planner.ts`, `scene-pacing-plan.ts`, `pacing-validation.ts`, `pacing-successor-publication.ts`, `production-inspection-readers.ts`, `production-inspection-worker.ts`, `render-inspection.ts`, `read-inspection-operation.ts`, renderer enqueue/execution guards and the contracts below. These are navigation guidance, not a newly approved implementation design or batch.

The scope comparison discussed with the user was **comparable to, potentially somewhat larger than 4.3**. Suggested checkpoints were generation consumption, readiness/freshness, then enqueue/launch proof. This is an estimate, not an implementation or time commitment.

## Still-binding evidence and production contracts

- Staged decision evidence **4/5**, pacing **5/5**, review history **2**, policy **`boundary-recovery-v2`**. Active worker measurements remain **2/3**, reconciliation **3/4**, active pacing writers **3/3**. Literal historical types/readers retain their meaning; readers precede new writers and regenerate explicitly. No new automatic contextual family qualifies.
- **Confirm uses `previewPairId`; audio uses `previewId`.** V2 listening authority binds exact original/proposed pair, source/candidate, actor/note/revision and retained model uncertainty. No fabricated scores/endpoints/anchors. Human judgment may replace only declared missing model proof while native/source guards pass; positive speech/crop/ambiguity/source failures cannot be confirmed.
- Retain strict full-gap PCM, automatic .5/.85 confidence, 100/180 ms crops, .001 all-channel amplitude, 40 ms quiet/crop limits, 750 ms movement, 500 ms outgoing tail, 100 ms incoming distance, 25 ms model/source/ownership guards and 1e-7 tolerance. Single-source quiet at a join retains the other source's original endpoint. Original recognition/audio remains immutable.
- Preview limits: 12 s original / 30 s proposed / 4 MiB response / 256 MiB source / 4,096 RIFF chunks / 128 quiet runs. Native PCM16 mono/stereo at 8–96 kHz, equal format across a join; no resampling/downmix/truncation. Existing explicit provider deadline is 180,000 ms with cancellation/cleanup.
- Production inspection stays **60,000 ms**, discovery at most **5,000 ms / remaining budget**, admission held through actual cleanup. Preserve combined one-inspection Render/Outputs, narrow package refresh, exact saved-action ownership, stale-script → audio and old numeric timing → timing recovery, optional pronunciation labels and frozen package immutability.
- **4.5** owns automatic → current reviewed → unchanged-audio omitted-pause resolution. Omission adds zero frames, preserves original samples/gaps, binds original endpoints/reason and grants no quiet/cut/review authority. It cannot swallow hard source/reference/runtime/semantic/order/coverage/storage failures. Ordered visual-only switches use the original mapped clock, without a fictitious silence lead-in.
- Original looks. → Schrödinger safe insertion/listening acceptance remains **inconclusive**. The 489 ms run is diagnostic. The real default-model smoke returned ready with **zero candidates** on synthetic PCM; the separate successful lifecycle uses controlled external model output and explicitly simulated confirmation. Neither proves human listening, difficult-case safety, a reviewed successor or actual render; those remain 6.3.

## Required context

- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md), [approved recovery revision](../recovery-policy-revision.md), both complete change specs [timeline](../specs/production-timeline/spec.md) / [shell](../specs/local-frontend-backend-shell/spec.md), and complete canonical [timeline](../../../specs/production-timeline/spec.md) / [shell](../../../specs/local-frontend-backend-shell/spec.md). These define 4.4 scope and the deliberate review/omission exceptions.
- Complete [Recovery-V2 contracts](../evidence/recovery-contracts-v2.md), [native preview contract](../evidence/boundary-preview-contract.md), [approved persistence plan](../evidence/boundary-review-persistence-plan.md), plus historical [recovery contracts](../evidence/recovery-contracts.md) sections **History and storage authority** / **Portable validation boundary** and [Phase 1 public audit](../evidence/phase-1-public-contract-audit.md), interpreted through approved V2 supersessions. Do not restore the old human-listening ban.
- Public source/readiness/generation surfaces named above and all current `tests/35_improve-acoustic-boundary-recovery/` TypeScript files, especially `boundary-review-reader.test.ts`, `boundary-review-runtime.test.ts`, `boundary-review-source.test.ts`, `boundary-review.test.ts` and `recovery-v2-contract.test.ts`.
- [Change ledger](../integration-ledger.md), [project index](../../../../planning/integration-ledger.md), relevant PIL-45–49; archive only as the index requires at [project archive](../../../../planning/integration-ledger-closed.md). Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
- For any actual-audio claim, read original [v1 policy](../evidence/contextual-policy.md), [policy data](../evidence/contextual-policy.json), [feasibility report](../evidence/feasibility-report.md) and [primary measurements](../evidence/task-35-primary-measurements.json); preserve their provenance and limits.

## Supporting evidence

- [4.3 completion and scenario map](../evidence/phase-2.md#task-43-completion): runtime boundaries, full regression/build, remaining owners and task/ledger reconciliation.
- [4.3 approved test budget and default probes](../evidence/phase-2.md#task-43-approved-aggregate-test-budget--2026-11-09): explicit allowance approval, elapsed measurements, real pinned-model versus controlled lifecycle distinction and cleanup.
- [4.3 source/service/reader implementation and regression diagnosis](../evidence/phase-2.md#task-43-default-service-and-saved-reader-subsection--2026-11-09), [bounded source subsection](../evidence/phase-2.md#task-43-bounded-source-adapter-subsection): public RED, exact source and transport contracts, resolved failure history.
- [4.2 completion](../evidence/phase-2.md#task-42-completion): atomic history/CAS/recovery semantics relied on by 4.4.
- Durable runnable probes: [real pinned-model/default read](../evidence/task-43-default-review-smoke.mts), [default lifecycle and socket cancellation](../evidence/task-43-default-review-lifecycle.mts). They require existing pinned assets; use `NODE_ENV=test` to suppress the startup module's import-time default server. Full exact commands/results are in the proof sections, not dependent on `/tmp` logs.
- [Handoff audit and user choice](../evidence/phase-2.md#handoff-after-task-43); the predecessor is preserved as [historical handoff](../evidence/phase-2.md#superseded-handoff-before-task-44--2026-11-09). Do not load the predecessor as resume authority.

## Integration state and remaining owners

Project active/archive: `planning/integration-ledger.md` / `planning/integration-ledger-closed.md`: **64 IDs / 56 Closed / 3 Deferred / 5 In progress / 0 Open**. Change-local: **5 In progress / 1 Open**. Five reciprocal links/statuses match; no new status transition, formal blocking change or external setup dependency.

- **ICL-1 / PIL-45 In progress:** versioned/native boundary authority is implemented; current reviewed/omitted consumers remain 4.4–4.5, original/listening acceptance 6.3.
- **ICL-2 / PIL-46 In progress:** default review runtime and independent saved-reader construction are verified. Actual reviewed generation/readiness/launch consumers remain 4.4, omission/mixed native consumers 4.5, final acceptance 6.2–6.4.
- **ICL-3 / PIL-47 In progress:** installed default provider/setup failure and native/storage/source/cancellation proof verified; fresh/offline/permissions/setup documentation and acceptance remain 6.1.
- **ICL-4 / PIL-48 In progress:** optional review/omission UI, exact saved-action ownership and recovery remain 5.1–5.4 / 6.2–6.4.
- **ICL-5 / PIL-49 In progress:** current original/corrected/numeric identities are bound by preview/source readers; actual reviewed/omitted successor/package consumers remain 4.4–4.5 / 6.2.
- **ICL-6 Open:** actual canonical merge, target exception and full visual/sample coverage audit remain 6.4.
- Unrelated Deferred PIL-6/36/37 retain their named handoff/video/screenshot triggers; not consumed or changed. No whole runtime path is falsely closed.

**Resume:** Clear context, then `$openspec-apply-change improve-acoustic-boundary-recovery`. Cross-check this incomplete-phase handoff, its required context and supporting claims against code/ledgers; rerun the focused command, reuse unchanged approvals, then start **4.4**. A phase gate and whole-change completion remain pending.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->


## Superseded usage handoff during task 4.4

Historical handoff preserved at the 4.4 checkpoint. Original SHA-256 `4432060f924dacb41781f90073ca7c797ee4a5e0aa1f07f4f6042dc43ed8c2e1`. Relative links and the marker were rebased.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
### Phase 2 task-4.4 handoff — INCOMPLETE
> User-selected usage handoff during task 4.4. This is not task, section, phase or whole-change completion.

**Change/schema/branch:** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery-2
**User choice:** User reported about 4% weekly usage remaining, then explicitly said **“ok, do the handoff”**. Stop after publishing this file.
**Progress:** **15/25 overall · Phase 2 9/11**; phase allocation 6/11/8.
**Scope:** Phase 2 Sections 3–4. Section 3 and 4.0–4.3 complete; **4.4 in progress**, **4.5 unstarted**. Phase 3 Sections 5–6 remains later work.
**Last completed task:** 4.3. **Next task:** finish 4.4; do not start 4.5 or treat the draft as complete.
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.
**Build check:** `npm run build`, unchanged from [approved selection](phase-1.md#approved-scope-and-interfaces). Current handoff build passes.
**Worktree:** Base commit `53c01b0` (`Task 4.3 done`), substantial **uncommitted** source/test/artifact changes plus untracked new modules/tests/probe. Preserve all of them. No operator project or frozen operator package was edited.
**Boundary assessment:** Main generation/currentness code is written in draft and several public proofs pass, but reviewed package/launch integration and a current broad/full regression remain unresolved. Testing may require code fixes. User chose conserving usage over attempting closure now. Decisions, runnable probes, failures and ownership are durable below.

## Authorization and settled decisions

- Continue on the current **`-2` branch**, explicitly authorized by the user. Reuse [Phase 2 interface approval](phase-2.md#approved-scope-and-interfaces), [recovery revision](../recovery-policy-revision.md) and [persistence approval](boundary-review-persistence-plan.md). No batching or delegation.
- **Editorial accounting fix approved and implemented:** natural silence plus validated preserved editorial intervals plus policy top-up count toward the target. Persisted fields/versions retain their meaning. [Approved plan](task-44-editorial-accounting-plan.md).
- **Require current timing**, approved after discussing future projects and compatibility cost. Do **not** add an absent-reconciliation binding variant or fabricate versions. Older inputs get explicit cached-caption-refresh, subtitle-export and timeline-generation guidance. Normal current timing generation already creates reconciliation. [Decision](task-44-strict-compatibility-plan.md#approved-decision--2026-11-10). The absence-variant proposal later in that file is historical and rejected.
- Maintain the user's continue-or-handoff checkpoint after every completed task and on new unexpected issues/material decisions. The existing several-minute aggregate test allowance and persisted-workflow **180,000 ms** are retained; production inspection remains **60,000 ms**, discovery **≤5,000 ms**. Do not reopen the old persisted-workflow timeout question or quietly weaken assertions.
- Once 4.4 is verified, ask the task checkpoint before 4.5. Stop at the Phase 2 gate after 4.5; do not begin Phase 3 in that run.

## Current verified boundary

Exact scenario maps, commands, durations and limits: [current handoff evidence](phase-2.md#task-44-usage-handoff--2026-11-10). Re-run this focused command before further edits:

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts tests/29_add-natural-scene-pauses/pacing-shell.test.tsx tests/29_add-natural-scene-pauses/pacing-coverage.test.ts tests/29_add-natural-scene-pauses/acoustic-startup.test.ts tests/34_render-readiness-timeout/preparation-reuse.test.ts tests/34_render-readiness-timeout/launch-freshness.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts --maxWorkers=2`

→ **23 files / 389 tests pass**, 38.17 s. `npm run build` → exit 0.

The already-running isolated `pacing-package-inputs.test.ts` command also settled:
**4 tests pass**, 76.10 s, with normal child-process escalation. Final two cases are
28.791 / 28.694 s against retained 30-second limits, explaining load sensitivity.
This is all-automatic package compatibility, not reviewed package/launch closure.

Focused proof includes explicit missing-provenance recovery; 13 editorial-accounting
cases; 2 real native one/two-source reviewed planning/materialization/caption cases;
3 saved-reader freshness/reuse/barrier cases; mounted startup/current source coverage,
numeric compatibility and generic launch regressions. No model inference occurs in
the new read-only validation tests. Source and review bytes stay unchanged on reads.

The pre-expansion default-runtime probe passed **one operator-reviewed / ten automatic**
boundaries, ready timeline and pause retuning with **6 worker calls total**, none added
by readiness or retuning. External model output/listening are controlled/simulated.
No actual human listening, difficult-case safety or actual render is proved here.

## Draft code to retain and cross-check

- `scene-pacing-plan.ts` / `review-aware-pacing-contract.ts`: `ScenePacingPlan` is legacy 1–3 or recovery V5; literal historical types remain. Root exports include `LegacyScenePacingPlan` and `productionScenePacingPolicy`. The latter centralizes production 5/5; legacy pure-planner defaults remain 3/3. Startup, runtime and worker graphs use the production helper.
- `recovery-pacing.ts` / `scene-silence-planner.ts` / `scene-pacing-planner.ts`: per-boundary automatic-first verification, then a current eligible saved confirmation; distinct V4/5 evidence inside V5 recovery outcomes. Native/model/source/order guards remain. No omitted-pause runtime behavior yet: 4.5 owns it.
- `boundary-preview-reader.ts`: extracted `prepareBoundarySourceBinding` shared by writers/readers; pure preparation uses detached actual inputs. `boundary-contract-validation.ts` includes approved editorial accounting and strict midpoint file-edge ties with contiguous quiet on both adjacent sources.
- `pacing-derived-timing.ts` / `pacing-validation.ts`: source-bound V5 endpoints and internal common-clock view reuse full range/caption/coverage checks. The clock view is never persisted as automatic proof. Portable shape compatibility is **not** native or saved-review authority; structural `stale-review` handling requires the independent runtime read.
- `paced-timeline-generation.ts`: actual document reads, explicit generation-local measurement reuse, fresh source/document publication guards, independent read-only native verification, same-pass read sharing and final inspection barriers.
- `production-timeline-runtime.ts`: default saved reader and production source reader are injected; saved V5 crops can be replayed for pause-only generation **only after comparing the complete independently current binding**. Never rebind stale observations. Source/review mismatches require explicit regeneration.
- `recovery-pacing-reader.ts`: validates current saved authority and native eligibility by replaying recorded crops without inference. `production-inspection-readers.ts` injects the same worker-safe saved-reader seam. `production-timeline-service.ts` refuses V5 readiness without native/review runtime readers and distinguishes stale authority from invalid output.
- `read-inspection-operation.ts`: `withReadPreparation` shares only detached pure preparation inside ordinary operations; actual authority/read sharing remains owned by renderer passes. No completed or cross-request readiness cache. Ordinary production source size policy is separate from 12/30-second / 4 MiB previews and 256 MiB preview-source limits.

## Exact next work — 4.4 still incomplete

1. Diagnose and finish the expanded durable probe:
   `NODE_ENV=test node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-44-reviewed-runtime-smoke.mts`.
   Latest run exits 1 in child `node scripts/render-package-visuals.mjs ... --operation inspect`, request `agent-handoff/tasks/source-7/request.json`, with **empty stdout/stderr**. Resume with normal escalation for required child/process access. Sandbox constraints are suspected, not established; do not suppress real producer failures. Its earlier source-capture fixture prerequisite was corrected by selecting generated graphics before approval.
2. Prove its remaining reviewed package import/approval, actual worker domain reads, stale worker-delivery enqueue rejection, changed review during command building/pre-command rejection, combined/narrow currentness and frozen member preservation. These expanded assertions are not yet reached/proven. Render-tool checks in the probe are controlled, and no render command should execute; actual render/listening acceptance remains Section 6.
3. Close remaining generation/plan adversarial, source/review publication-race and public-surface verification gaps. Generic `launch-freshness.test.ts` passes but does not replace new review-document launch proof. The 3 new read-only tests use an injected publication boundary; actual default publication is a separate proof.
4. Obtain a current affected/full regression and integration audit before checking 4.4. Last broad unrestricted run: **1,541 passed / 5 failed in 3 files**, before later fixes. Current focused and isolated package runs pass, but there is **no current broad/full green**. Do not inherit the completed-4.3 full-suite result as proof for this draft.

No implementation, regression broadening or Phase 3 work should continue during
this usage-limited handoff turn. Resume explicitly in a fresh session. The old
`task-44-reviewed-integration-experiment.patch` is historical and **must not be
reapplied over current working edits**.

## Required context and supporting evidence

- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md), [approved recovery revision](../recovery-policy-revision.md), both complete change specs [timeline](../specs/production-timeline/spec.md) / [shell](../specs/local-frontend-backend-shell/spec.md), and canonical [timeline](../../../specs/production-timeline/spec.md) / [shell](../../../specs/local-frontend-backend-shell/spec.md).
- Complete [V2 contracts](recovery-contracts-v2.md), [preview contract](boundary-preview-contract.md), [persistence plan](boundary-review-persistence-plan.md), historical [contracts](recovery-contracts.md) sections History and storage authority / Portable validation boundary, and [public contract audit](phase-1-public-contract-audit.md), interpreted through approved V2/current-timing decisions.
- [Latest proof/failures/audit](phase-2.md#task-44-usage-handoff--2026-11-10), [continuation and public RED](phase-2.md#task-44-current-timing-continuation--2026-11-10), [4.3 completion](phase-2.md#task-43-completion), [4.2 storage proof](phase-2.md#task-42-completion), and the new source/test/probe files listed above. Do not bulk-load superseded handoffs.
- [Change ledger](../integration-ledger.md), [project index](../../../../planning/integration-ledger.md), relevant PIL-45–49; archive only if the index requires [closed records](../../../../planning/integration-ledger-closed.md). Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
- For any real-audio claim, read the original [policy](contextual-policy.md), [policy data](contextual-policy.json), [feasibility report](feasibility-report.md) and [measurements](task-35-primary-measurements.json). The original looks. → Schrödinger result remains inconclusive; the 489 ms run remains diagnostic.

## Still-binding safety and integration state

Decision evidence **4/5**, pacing **5/5**, review history **2**, policy
`boundary-recovery-v2`; worker measurements **2/3**, current reconciliation **3/4**
with literal supported history. No new automatic contextual family qualifies.
`previewPairId` authorizes confirmation; `previewId` selects audio. Saving activates
no successor. Keep .5/.85 automatic confidence, 100/180 ms crops, .001 all-channel
amplitude, 40 ms quiet/crop limits, 750 ms movement, 500 ms outgoing tail, 100 ms
incoming distance, 25 ms ownership/model guards and 1e-7 tolerance. Preview/native
format/resource, source immutability, exact sample coverage, atomic publication,
60-second read budgets/five-second discovery and cleanup/admission remain binding.

Project active/archive: `planning/integration-ledger.md` /
`planning/integration-ledger-closed.md`: **64 IDs / 56 Closed / 3 Deferred /
5 In progress / 0 Open**. Local: **5 In progress / 1 Open**; five reciprocal links
and statuses agree. No status transition or new dependency/configuration.

- ICL-1/PIL-45, ICL-2/PIL-46, ICL-5/PIL-49: generation/native/source/caption/currentness/launch work remains 4.4–4.5, end-to-end acceptance 6.2–6.4.
- ICL-3/PIL-47: setup/fresh/offline/permissions documentation and acceptance 6.1.
- ICL-4/PIL-48: optional review/omission UI and saved-action ownership 5.1–5.4.
- ICL-6 Open: canonical compatibility/delta audit 6.4. Unrelated Deferred PIL-6/36/37 retain their existing triggers and are not consumed.

**Resume:** Fresh context → `$openspec-apply-change improve-acoustic-boundary-recovery` on the current `-2` branch. Read this handoff, cross-check the required context/proofs, rerun focused checks, then finish **4.4** under the settled decisions.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

## Superseded Phase 2 regression checkpoint

Historical checkpoint before the passing full-suite rerun.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 checkpoint with the regression gate open

The user approved the explicit editorial placement rule and longer test budgets. Task 4.5 passed its runtime checks, and all three reproduced baseline failures passed their [targeted rerun](../evidence/phase-2.md#targeted-rerun-with-longer-test-limits). Phase 2 still needs a whole-suite run with the revised limits.

- **Change/schema/branch** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery-2
- **Scope and progress** Phase 2, Sections 3–4, **11/11 tasks**. Overall **17/25**.
- **Last completed task** 4.5, unchanged-audio pause omission and approved explicit editorial interval placement. [Runtime proof](../evidence/phase-2.md#task-45-runtime-verification).
- **Next step** Rerun the [Phase 2 regression gate](../evidence/phase-2.md#phase-2-gate-investigation) with the revised test limits. Phase 3 follows the completed Phase 2 gate in a separate run.
- **Test directory** `tests/35_improve-acoustic-boundary-recovery/`
- **Build check** `npm run build`, carried from the [approved selection](../evidence/phase-1.md#approved-scope-and-interfaces).

## Verified boundary

- [Task 4.4 completion](../evidence/phase-2.md#task-44-completion) maps the public behavior to its RED, focused and runtime evidence. Full regression `npm test -- --maxWorkers=2` with local subprocess/socket access exited 0 with **3,705 passed and 8 existing skips**. Build and strict OpenSpec validation passed.
- Focused resumption check: `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/reviewed-readiness.test.ts tests/35_improve-acoustic-boundary-recovery/recovery-v2-contract.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts --maxWorkers=2`. The current three files passed in the full run, 106 tests total. The default mixed omission probe passed through package import/approval and worker readiness after restart, with exact samples retained and byte-identical active timeline after an explicit placement failure. The full suite had six failures before targeted investigation and correction. Strict OpenSpec validation and build pass.
- [Default runtime probe](../evidence/task-44-reviewed-runtime-smoke.mts) verified one reviewed and ten automatic boundaries, pause tuning with six model-double calls total, two publication rollbacks, approved package/worker readiness, independent blocking at enqueue and pre-command, zero render commands and 17 immutable frozen members. Listening and render tools were controlled. Actual listening/render proof remains 6.2–6.3.
- Aggregate producer/package fixture budgets are user-approved and independent of the 60-second inspection and five-second discovery budgets. Use normal escalation for real local socket/subprocess fixtures and run the runtime probe separately from the full suite. [Execution evidence](../evidence/phase-2.md#task-44-resume-verification--2026-11-22).

## Carried decisions and public seams

- Phase 2 uses its [approved interfaces](../evidence/phase-2.md#approved-scope-and-interfaces), [recovery revision](../recovery-policy-revision.md) and [persistence approval](../evidence/boundary-review-persistence-plan.md). No batching or delegation. Maintain the user's continuation checkpoint after every task.
- Runtime pacing is **5/5** via `productionScenePacingPolicy`, decision evidence **4/5**, review history **2**, policy `boundary-recovery-v2`, worker measurements **2/3**, and current reconciliation **3/4** with literal supported history. Legacy pure planners remain 3/3 by default. Current timing is required with explicit cached-caption refresh, export and timeline regeneration guidance. [Approved timing decision](../evidence/task-44-strict-compatibility-plan.md#approved-decision--2026-11-10).
- Verified/reviewed total silence counts natural silence, verified editorial intervals and only the policy shortfall. Persisted fields retain their literal meanings. [Accounting decision](../evidence/task-44-editorial-accounting-plan.md).
- `recovery-pacing.ts`, `recovery-pacing-reader.ts`, `scene-silence-planner.ts`, `scene-pacing-planner.ts` and `review-aware-pacing-contract.ts` own automatic-first, current reviewed outcomes, independent native replay and source-bound omission. An omitted row carries original endpoints, zero inserted frames and a typed reason. An explicit interval without a safe placement returns `invalid-span-order` with the exact `spanId` and both boundary scene IDs and preserves existing readiness. [Public surface audit](../evidence/phase-2.md#phase-2-public-surface-and-integration-audit).
- `paced-timeline-generation.ts` and the backend/worker runtime graphs validate actual saved review bytes and sources, retain two fresh passes/final authority barriers and independently gate enqueue/launch. They share detached preparation and same-pass work only. No inference or recovery writes occur during inspection. Saving a review alone activates no successor.
- Human listening can replace only missing speech-edge model proof for already eligible cuts. `previewPairId` authorizes confirmation and `previewId` selects audio. Retain all strict/PCM/crop/ownership/sample limits in the original and revised policy. The original “looks.” → “Schrödinger” feasibility result and 489 ms run remain inconclusive. [Feasibility evidence](../evidence/feasibility-report.md).

## Required context and supporting evidence

- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md), [approved recovery revision](../recovery-policy-revision.md), both complete change specs [timeline](../specs/production-timeline/spec.md) and [shell](../specs/local-frontend-backend-shell/spec.md), and canonical [timeline](../../../specs/production-timeline/spec.md) and [shell](../../../specs/local-frontend-backend-shell/spec.md).
- Complete [V2 contracts](../evidence/recovery-contracts-v2.md), [preview contract](../evidence/boundary-preview-contract.md), [persistence plan](../evidence/boundary-review-persistence-plan.md), historical [contracts](../evidence/recovery-contracts.md) sections History and storage authority and Portable validation boundary, and the [public contract audit](../evidence/phase-1-public-contract-audit.md), interpreted through the approved V2/current-timing decisions.
- [4.4 completion](../evidence/phase-2.md#task-44-completion), [4.3 runtime](../evidence/phase-2.md#task-43-completion) and [4.2 storage](../evidence/phase-2.md#task-42-completion). For real-audio claims also read the [original policy](../evidence/contextual-policy.md), [policy data](../evidence/contextual-policy.json), [feasibility report](../evidence/feasibility-report.md) and [original measures](../evidence/task-35-primary-measurements.json).

## Integration state

[Project index](../../../../planning/integration-ledger.md) and [archive](../../../../planning/integration-ledger-closed.md) have 64 IDs, 56 Closed, 3 Deferred and 5 In progress. The [local ledger](../integration-ledger.md) has 5 In progress and 1 Open. PIL-45–49 links and statuses agree. ICL-1/2/5 retain Section 6 acceptance. ICL-3 owns 6.1 setup, ICL-4 owns 5.1–5.4 mounted UI, and ICL-6 owns 6.4 canonical audit. No declared blocking change or new configuration.

**Resume:** `$openspec-apply-change improve-acoustic-boundary-recovery` on the approved `-2` branch.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->


## Superseded handoff after Phase 2 task 4.5

Historical Phase 2 completion handoff after task 4.5. The user-selected Phase 3 handoff after task 5.1 supersedes its resume instructions.

<!-- HISTORICAL-PHASE-HANDOFF:2 -->
# Phase 2 handoff after task 4.5

- **Change/schema/branch** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery-2
- **Scope and progress** Phase 2 complete, Sections 3–4, **11/11**. Overall **17/25**.
- **Gate** Full suite passed on the user's manual rerun. Build and strict OpenSpec validation passed. [Executed gate](phase-2.md#phase-2-gate).
- **Build check** `npm run build`, carried from the [approved selection](phase-1.md#approved-scope-and-interfaces).
- **Test directory** `tests/35_improve-acoustic-boundary-recovery/`
- **Next phase** Phase 3, Sections 5–6. Begin with task 5.1, mounted optional transition review, after the Phase 3 interface checkpoint.

## Carried decisions and public seams

- [Approved Phase 2 interfaces](phase-2.md#approved-scope-and-interfaces) and the [Phase 1 public contract audit](phase-1-public-contract-audit.md) retain their relevance under the approved recovery and timing decisions.

- Runtime pacing is **5/5** via `productionScenePacingPolicy`, decision evidence **4/5**, review history **2**, policy `boundary-recovery-v2`, worker measurements **2/3**, and current reconciliation **3/4** with literal supported history. Legacy pure planners remain 3/3 by default. Current timing is required with explicit cached-caption refresh, export and timeline regeneration guidance. [Approved timing decision](task-44-strict-compatibility-plan.md#approved-decision--2026-11-10).
- Automatic verification takes precedence. Only a current eligible confirmed candidate supplies reviewed authority. A source-valid omitted pause preserves narration, adds zero frames and switches visuals at the midpoint of original mapped word edges. `pacing.boundaries[].recovery` supplies exact outcome, target, binding and omitted reason. Subtract preserved approved editorial duration and verified natural silence from the policy target when computing the remaining verified/reviewed top-up. Explicit editorial placement without safe authority returns `invalid-span-order` with the requested `spanId` and both scene IDs and retains the previous ready timeline. [Approved accounting](task-44-editorial-accounting-plan.md). [Approved placement rule and executed proof](phase-2.md#task-45-runtime-verification).
- Human listening can replace only missing speech-edge model proof for an eligible cut. `previewPairId` authorizes confirmation and `previewId` selects audio. Saving acknowledges current binding/revision and activates no successor. Retain strict/native/crop/ownership/sample limits. The original “looks.” → “Schrödinger” feasibility result and 489 ms quiet run remain inconclusive. [Feasibility evidence](feasibility-report.md).
- Mapped caption and visual clocks are separate from audio ranges. One uncut source range can cover multiple scene links. Actual source bytes and consumed saved-review authority remain freshness inputs, with two fresh passes, final barriers, and independent enqueue/launch validation. Readiness performs no inference, review writes or recovery. Existing inspection/discovery timing remains 60/5 seconds.
- The approved recovery revision and editorial accounting/placement clarifications are reflected in the current spec and implementation. [Complete value sets, routes, conventions and integration audit](phase-2.md#phase-2-public-surface-and-integration-audit).

## Required context and supporting evidence

- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md), [approved recovery revision](../recovery-policy-revision.md), both complete change specs [timeline](../specs/production-timeline/spec.md) and [shell](../specs/local-frontend-backend-shell/spec.md), and canonical [timeline](../../../specs/production-timeline/spec.md) and [shell](../../../specs/local-frontend-backend-shell/spec.md).
- Complete [Phase 2 public-surface audit](phase-2.md#phase-2-public-surface-and-integration-audit), [V2 contracts](recovery-contracts-v2.md), [preview contract](boundary-preview-contract.md), [persistence plan](boundary-review-persistence-plan.md), and historical [contracts](recovery-contracts.md) sections History and storage authority and Portable validation boundary, interpreted through current approved V2 and timing decisions.
- [4.5 runtime](phase-2.md#task-45-runtime-verification), [4.4 reviewed currentness](phase-2.md#task-44-completion), [4.3 public runtime and independent reader](phase-2.md#task-43-completion) and [4.2 storage](phase-2.md#task-42-completion). For actual-audio claims read the [original policy](contextual-policy.md), [policy data](contextual-policy.json), [feasibility report](feasibility-report.md) and [measures](task-35-primary-measurements.json).

## Focused check for resumption

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/reviewed-readiness.test.ts tests/35_improve-acoustic-boundary-recovery/recovery-v2-contract.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts --maxWorkers=2`

## Integration state

[Project index](../../../../planning/integration-ledger.md) and [archive](../../../../planning/integration-ledger-closed.md) have 64 IDs, 56 Closed, 3 Deferred and 5 In progress. The [local ledger](../integration-ledger.md) has 5 In progress and 1 Open. PIL-45–49 links and statuses agree. ICL-3/PIL-47 owns 6.1 setup. ICL-4/PIL-48 owns 5.1–5.4 mounted review. ICL-1/2/5 and PIL-45/46/49 retain 6.2–6.4 acceptance, and ICL-6 owns 6.4 canonical closure. Neither the controlled mixed omission smoke nor the previously simulated saved review constitute actual listening or render evidence. The project deferrals concern unrelated handoff/screenshot/video scope. No declared blocking change or new configuration. Reuse the user's checkpoint after each completed task.

**Resume:** Clear context, then run `$openspec-apply-change improve-acoustic-boundary-recovery` on the approved `-2` branch.
<!-- END-HISTORICAL-PHASE-HANDOFF:2 -->
