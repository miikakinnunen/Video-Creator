# Phase 2 — visible package outcomes and integrated acceptance

## Approved scope and interfaces

User approved the Phase 2 interface checkpoint with “it does” on 2026-11-05.
Scope: Sections 4–5, nine tasks, starting at 4.1; overall 14/23 complete.
After every completed task, ask whether to continue or create a mid-phase
handoff; do not begin the next task before that choice.

Reuse `tests/34_render-readiness-timeout/`. Build check: `npm run build`.
Phase/final repository check remains `npm test -- --maxWorkers=1`.

Approved seams:
- Bind package mutation feedback and refresh ownership to project, selected
  task, exact known package identity and navigation/request generation.
- Acknowledge domain-successful import/approval immediately. Consume existing
  `readProductionPackageReadiness(projectId, packageTaskId?, {signal?}?)`
  independently of full `openProject` dashboard reconciliation.
- Refresh returns explicit success, failed or superseded outcomes. Retain
  canonical dashboard projection and independently guard its publication.
- Preserve labeled prior evidence and real domain blockers. Read-only retry
  performs no import, approval, request creation, authoring or render start.
- Start requires latest matching authoritative ready preflight, no active
  attempt and existing recovery guards. Saved approval alone is insufficient.
- If necessary, minimal typed mutation identity metadata must derive from the
  authoritative result, without another readiness read or browser inference.

Resume cross-check: branch `render-readiness-timeout`, clean HEAD `812f872`
(“Phase 1 Complete”). Compared with handoff baseline `76f8e2c`: no production
source differences; intervening commit contains Phase 1 tests, fixture corrections,
evidence, task/ledger and handoff publication already described by that handoff.
Backend route/client/service/worker/shutdown contracts and frontend's still-serial
dashboard refresh match the carried contracts. Complete Phase 1 gate and public
surface sweep were read, alongside approved DTO/worker policy and authority/launch
proof. No Phase 1 gate was rerun or newly claimed.

Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project index `planning/integration-ledger.md`: 64 IDs, 53 Closed / 3 Deferred /
5 In progress / 3 Open at startup. Archive: `planning/integration-ledger-closed.md`;
relevant historical PIL-15/17/60/61 retain their original scope and status.
Local `integration-ledger.md`: 2 In progress / 1 Open at startup. Reciprocal
PIL-62–64 links/statuses agree. No formal blocked-by change. ICL-1/PIL-62 carries
performance/preservation to 5.1/5.3–5.4; ICL-2/PIL-63 owns frontend 4.1–4.5/5.3–5.4;
ICL-3/PIL-64 carries docs/setup to 5.2–5.4. Other acoustic/Deferred owners remain
unchanged. No new external configuration. Existing tool/storage audit remains
ICL-3; no closure or deferral is claimed.

## Task 4.1

Classification: exploratory/design — mounted public-App reproductions only,
before tasks 4.2–4.4 implement the new state/refresh/presentation/gating behavior.
Completion level: not runtime-facing. As in task 2.1, explicit current-behavior
assertions characterize gaps; no skipped or expected-failure tests, runtime
implementation or behavior RED–GREEN claim. Subsequent behavior tasks must
replace gap assertions with desired public behavior and prove meaningful RED.

Skipped-RED risk: public mounted DOM, exact API arguments/call counts, deferred
promise settlement, existing domain-recovery/conflict/selection regressions and
TypeScript build detect unintended runtime effects; source diff must contain no
production edits. No wall-clock latency assertions or live project access.

Integration delta: ICL-2/PIL-63 → In progress for reproduction work. UI acceptance
remains 4.2–4.5/5.3–5.4; no new obligation or dependency, no closure/deferral.
Executed acceptance-to-proof map:
- `frontend-package-refresh-characterization.test.tsx`: **16 mounted App cases**.
  Two actions × three deferred boundaries (dashboard/workflow/preflight) prove
  mutation completion lacks saved acknowledgment and readiness-specific progress;
  dashboard delay prevents either relevant existing read from starting, and the
  narrow client is never called. Releasing the promise finishes the refresh but
  still supplies no saved acknowledgment. Two actions × three rejected boundaries
  preserve readable package identity but display only a generic route error, with
  no saved outcome or read-only retry. Two actions × workflow/preflight busy
  responses display the named check message without saved acknowledgment/retry.
- Each case asserts exact import output paths or submitted approval version/hash,
  one mutation, zero other mutation/request/rerun/render calls, exact selected task
  on workflow reads, retained URL/selector and explicitly selected Render tab.
  Fixtures inject the public API client boundary, mount the real App/presentation/
  reducer and use deferred promises/work counts, without elapsed-time assertions.
- Pending and rejected reimport refresh preserves executable **old ready preflight**;
  workflow-only busy likewise leaves Start enabled despite unavailable domain
  readiness/approval. Preflight busy blocks Start. Initial approval fixtures begin
  with missing approval and blocked preflight, so pending/error retains disabled
  Start; neither case is confused with saved approval proving ready state.
  Workflow busy after task import also falsely recommends Recover render package
  authoring / Generate rerun instructions, solely from unavailable checks.
- Existing selected-task recovery suite: **3 cases** retain HTTP-success invalid/
  recovery-required member/upstream diagnostics and exact-task rerun, prior package
  evidence, successful same-task retry and no replacement request.
- Existing package controls: **4 cases** retain exact version/hash approval,
  readable preview during mutation, and typed replacement conflict. Existing
  selector/navigation: **11 cases** retain explicit selection, partial discovery,
  not-found recovery, URL restoration and ignored old-task mutation/status results.

Verification (final test/source tree):
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-mutation-recovery.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx --maxWorkers=1`
  → **exit 0, 5 files / 34 tests passed**, no skips, 5.49 s. Supplemental log:
  `/tmp/readiness-task41-focused.log`. No React act warnings on the final run.
- `npm run build` → **exit 0**, `tsc --noEmit`, after final test edits.
  Supplemental `/tmp/readiness-task41-build.log`.
- `openspec validate render-readiness-timeout --strict` and `git diff --check`
  → exit 0. `git diff --name-only -- src` → empty: production source untouched.
- Post-checkbox `openspec instructions apply --change render-readiness-timeout
  --json` confirms 15 complete / eight remaining. Targeted Python audit passes
  PIL-62–64 index/full-record/local status agreement, both new task-proof links,
  new-file whitespace and exact CLI progress; final strict validation/diff pass.

Investigation/corrections: the first fixture accidentally applied workflow busy
before the mutation, preventing approval from being reachable; limited it to
post-mutation reads. Wrapped async mutation completion in `act` to flush updates.
The initial assumption that pending reimport disables Start was disproved by
three mounted assertions; source confirms Start only consumes the prior preflight
and recovery guard, not parent pending state. Characterization now records that
existing gap. These are fixture/expectation corrections, not implementation RED
or repaired product behavior. No production code, test timeout or acceptance
requirement was weakened. Subsequent implementation must change these assertions.

Public surfaces changed: none. No backend/default route/client/browser runtime,
successful-ready performance, live project or captured-snapshot proof is claimed.
All clients are controlled test boundaries. No local server, encoder, tool,
provider, download or project storage mutation was used; no smoke artifacts need
cleanup. ICL-1/PIL-62 and ICL-3/PIL-64 remain In progress with their exact later
owners. ICL-2/PIL-63 now In progress for verified reproductions, **not** runtime
acceptance. Project counts: **53 Closed / 3 Deferred / 6 In progress / 2 Open**;
local: **3 In progress**. No new dependency or unexposed capability.

Task 4.1 complete as characterization: **15/23 overall, Phase 2 1/9**. Next task
4.2 owns immediate identity-bound acknowledgment, explicit refresh outcomes and
independent narrow/dashboard reads; 4.3 owns retry/freshness labels and pending-only
recovery qualification; 4.4 owns latest matching preflight gating/race acceptance;
4.5 owns default runtime/browser integration; 5.3–5.4 retain final audits. Stop
after this task for the user's continue-or-mid-phase-handoff choice. No new
handoff is published unless selected; the existing Phase 1 handoff remains the
historical resume checkpoint until replaced under the state/evidence protocol.

## Task 4.2

User selected **continue** after 4.1 and reiterated “try to continue” during work.
Phase 2 interface approval and per-task continuation choice remain binding.
Classification: **behavior** — changes saved-action acknowledgment, read scheduling,
typed refresh outcomes and owned publication through the mounted App.
Completion level: **boundary implementation**; default HTTP/client/projection and
browser acceptance remains **4.5**, with final regression/audit **5.3–5.4**.
Tests: `tests/34_render-readiness-timeout/`; build: `npm run build`.

Scenarios: shell “Successful import precedes delayed refresh”, “Successful approval
precedes delayed refresh”, “Slow dashboard does not hide saved package action”,
“Refresh failure differs from navigation supersession” and “HTTP success is not
domain success”. This task implements the state/refresh part of “Refresh failure
offers inspection retry”; the actual read-only retry UI and readable-evidence
freshness labels remain 4.3. Latest matching Start authority and comprehensive
project/task/package/request/navigation race acceptance remain 4.4.

Coherent family: domain-successful import/approval retains its exact known saved
identity and result, immediately exposes checking, starts the existing narrow
read without waiting for canonical dashboard reconciliation, distinguishes read
failure/success/supersession, and publishes only into the owning context. Saved
outcome survives unavailable identity evidence without treating it as authority.

Public RED before production changes:
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
  → **16/16 failed**, missing saved acknowledgment after resolved import/approval.
  Converted task 4.1 gap assertions to desired behavior and supplied the existing
  narrow client fixture. No correct production code was removed to manufacture RED.
  Supplemental `/tmp/readiness-task42-red.log`.
- Additional public domain check:
  `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx -t 'structured domain failure|activated successor' --maxWorkers=1`
  → approval domain-failure case failed because its resolved issues disappeared;
  import domain-failure case already passed. Successor-identity test initially
  replaced the mutation stub without marking the fixture mutated, so its narrow
  gate never entered: fixture correction, not product RED. Retained approved-result
  identity assertion; production now preserves structured approval issues as well.
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx -t 'identity is unavailable' --maxWorkers=1`
  → **2/2 failed** (23 unselected): unavailable refreshed preview/readiness hid the
  saved acknowledgment. Own-context absence now preserves saved feedback; explicit
  incompatible readable identity still supersedes it. Absence is never authority.

Delivered interfaces and ownership:
- New `src/frontend/use-package-action.ts`: `usePackageAction` receives the typed
  API client, current project/task/stage/navigation/package context, narrow-resource
  and dashboard publication callbacks, and the existing safe-error formatter.
  `run(kind, mutation, reviewedIdentity?)` returns `saved | domain-failed |
  superseded`. `PackageActionState.phase` is `mutating | checking | refreshed |
  refresh-failed`, retaining generation, scope, mutation result and exact known
  identity. `PackageRefreshOutcome<T>` is `success/value | failed/failures/value? |
  superseded`; failures name check/code/message, with original partial DTO fields
  retained on value for check budget/recovery details. Narrow and dashboard outcomes
  have independent state; a domain blocker is a completed read, not a failed save.
- Import identity is read from existing `result.renderPackage.identity`; approval
  reads existing `approval.artifactVersion/artifactHash` with the submitted reviewed
  package identity. No backend DTO/schema or extra identity-fetching read is needed.
  A successful untyped legacy import lacking metadata never invents an identity
  from the old preview. Success labels describe the completed action, not current
  validity. Actual default result shape was cross-checked in handoff and approval
  public service types and import publication code.
- Hook owns its generation and AbortController. New package mutation or context
  disposal aborts its previous narrow read. Project/task/stage/navigation and known
  displayed package identity gate publication; old completion is superseded and
  cannot display another context's error or reclaim a tab. Uncancellable dashboard
  work is ignored after supersession; no frontend claim of backend cleanup is made.
- App wires the hook through `StageContentProps`/`RenderTab` into package controls.
  Successful import/approval bypasses full `refreshWorkflow`; neither waits for
  `openProject`. Other actions and existing domain-recovery refreshes retain their
  prior contracts. Explicit `domain-failed` approval results preserve issues.
- Reducer `package-readiness-result` merges only narrow package/render fields,
  keeping existing request/quality resources; `package-dashboard-result` applies
  service-owned canonical dashboard/project/recovery without changing stage data,
  tab, selected task, pending work or route error. Project/task checks also apply
  at reducer publication. Dashboard publication advances the existing project
  revision sequence to protect against older discovery metadata.
- Mounted saved-action panel shows import/approval saved + checking/refreshed/
  refresh-failed, exact known saved package metadata and independent dashboard
  failure. Successful package controls remain disabled during checking to prevent
  repeat clicks. Backend check messages already displayed by partial resources
  are not duplicated in the acknowledgment panel.

Acceptance map and remaining scope:
- Six delayed-boundary cases: both actions, dashboard/workflow/preflight delay;
  dashboard remains pending while narrow succeeds, other delays show immediate
  acknowledgment/checking; relevant read starts once, no full-read fan-out.
- Six rejection cases: saved outcome remains, narrow failure differs from dashboard
  failure, successful readiness survives dashboard failure, no duplicate mutation.
- Four busy cases: typed workflow/preflight busy retains saved outcome and explicit
  refresh-failed status; check message remains visible. Existing obsolete authoring
  guidance and missing retry assertions are still **4.3 gap characterizations**;
  workflow-only busy's old ready Start eligibility remains **4.4**, not acceptance.
- Four navigation cases: late readiness rejection is ignored after Sources selection,
  and delayed dashboard success cannot reclaim Render. Broader mutation/retry/
  request-generation races remain **4.4**; this is not their final closure.
- Two domain-failure cases: resolved invalid import/approval retains exact issue,
  prior package and selected task; no success acknowledgment or narrow read. Import
  retains same-task rerun while approval does not generate instructions.
- Two no-readable-identity cases: saved result survives unavailable preview plus
  unavailable readiness/approval, with failed inspection and no automatic render.
- One successor case: import acknowledgment uses activated successor version/hash
  before the old displayed preview refreshes. It cannot infer success identity
  from that preview. Final matching readiness/Start acceptance remains 4.4.
- Existing selected-task recovery, replacement conflict and selection/navigation
  suites remain passing. No runtime/setup dependency, credential, model, provider,
  binary, port, env variable, persistence schema or unexposed capability is added.
  React/client/route are existing dependencies; strict default backend narrow
  registration remains Phase 1, consumed here at the injected UI/client boundary.

Final verification:
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
  → **exit 0, 1 file / 25 tests passed**, 2.40 s; final focused source after the
  unavailable-identity correction. Supplemental `/tmp/readiness-task42-green.log`.
- `npm test -- tests/*/*.test.tsx --maxWorkers=1`
  → **exit 0, 44 files / 245 tests passed**, no skips, **91.09 s**, final source
  and all 25 new package cases included. This covers existing package/selected-task,
  quality tracking/review, editorial progression, image, caption/numeric, discovery,
  project navigation, reducer and shell presentation consumers. Supplemental
  `/tmp/readiness-task42-frontend-final.log`. The earlier 44-file / 243-test pass
  preceded the last two identity-unavailability cases/correction and is historical.
- `npm run build` → **exit 0**, `tsc --noEmit`, final source/test tree;
  supplemental `/tmp/readiness-task42-build.log`.
- `openspec validate render-readiness-timeout --strict`, `git diff --check` and
  new-file whitespace checks pass. Final regression emits nine React act warnings
  confined to the existing discovery-browser tests; the new package suite emits
  none. Repository-wide/phase/final gate and real browser/runtime tests are not
  claimed.
- Post-checkbox `openspec instructions apply --change render-readiness-timeout
  --json` confirms 16 complete / seven remaining. Targeted Python status/link/
  whitespace/progress audit passes PIL-62–64 index/full-record/local agreement,
  both task-4.1/task-4.2 proof links in local/PIL-63 records and new-file whitespace.

Implementation corrections: the first GREEN candidate duplicated partial-resource
busy messages in the saved-action panel; display those details once in existing
resource presentation and retain panel details for transport failures. Final
25-case focus and 245-case regression include this correction. No acceptance,
domain validation, timeout or legacy recovery assertion was relaxed.

ICL-2/PIL-63 stays **In progress**, now with saved acknowledgment/independent read
boundary proof; **4.3** owns retry/evidence presentation, **4.4** owns final Start/
race guards, **4.5** owns default route/client/projection/browser acceptance and
**5.3–5.4** own final audit. ICL-1/PIL-62 and ICL-3/PIL-64 unchanged. Project:
**53 Closed / 3 Deferred / 6 In progress / 2 Open**; local: **3 In progress**.
No closure/deferral, new external dependency, live/captured project action,
provider/tool execution, real render or generated server/browser artifacts.

Task **4.2 complete**: **16/23 overall, Phase 2 2/9**. Task 4.3 is still pending.
Pause for the user's continue-or-mid-phase-handoff choice; do not start task 4.3.

## Task 4.3

User selected **continue** after discussing scope/usage for 4.3. Reuse the approved
Phase 2 interfaces and `tests/34_render-readiness-timeout/`. Classification:
**behavior** — changes readable-evidence freshness, recovery guidance and read-only
retry. Completion level: **boundary implementation**, with default HTTP/client/
projection/browser proof owned by **4.5**, comprehensive Start/identity/race guards
by **4.4** and final audit by **5.3–5.4**. Build remains `npm run build`.

Spec scenarios: shell “Successful import precedes delayed refresh”, “Successful
approval precedes delayed refresh”, “Refresh failure offers inspection retry”,
“HTTP success is not domain success” and partial-state preservation. Coherent
family: retain saved action and display-only readable evidence during pending or
failed inspection; qualify authoring guidance caused only by uncertainty, keep
actual domain recovery, and retry only the existing narrow read with explicit
checking/failure/refreshed outcomes and no mutation or render side effect.

Ledger delta: ICL-2/PIL-63 remains In progress with new evidence; no new obligation,
status transition or closure/deferral. Existing React, typed client, narrow backend
route, per-project admission and 15-second inspection remain dependencies; no new
configuration, credential, provider/model, binary, port, package or env variable.
The external setup/doc audit remains ICL-3/PIL-64, tasks 5.2–5.4.

Public RED before implementation:
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
  → **18 failed / 17 passed**: missing read-only retry, freshness labels/current
  checking guidance, retained partial preview/approval evidence and exact current
  blocker subjects. Converted 4.3 gap assertions rather than disabling them.
  Supplemental `/tmp/readiness-task43-red.log`.
- Additional recovery refinement:
  `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx -t 'qualifies prior|explicitly inspected' --maxWorkers=1`
  → **one failed / two passed / 35 unselected**. A task's old recovery-required
  status remained primary after successful import while its new check was pending.
  Added post-save inspected-task provenance; preserved actual later recovery and
  its survival across transport failure.
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx -t 'definitive missing approval' --maxWorkers=1`
  → **two failed / 38 unselected**. Prior approval was labeled unavailable even
  when the latest completed check definitively reported missing approval. Added
  a distinct prior-evidence label without turning a domain blocker into failed
  inspection.
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx -t 'identity visible' --maxWorkers=1`
  → **one failed / 40 unselected**. Readable readiness identity disappeared when
  preview alone was unavailable. Metadata now renders independently of preview
  availability. No correct production behavior was removed to manufacture RED.

Delivered interfaces and authority separation:
- `PackageReadableEvidence` is a display-only snapshot of readable preview,
  readiness and approval records. `usePackageAction` captures it at mutation start,
  retains only last readable per-resource evidence across unavailable reads, and
  includes the returned saved approval record without claiming current approval.
  It remains scoped to the existing owning action/project/task/context. These
  values are **never merged into current route resources**, used to approve, or
  used as render authority. No backend/completed readiness cache was introduced.
- `usePackageAction.retry()` requires an owned failed inspection and starts one
  `readProductionPackageReadiness(projectId, taskId, {signal})`. Read status locks
  duplicate clicks synchronously; a separate read generation and AbortController
  guard publication. Saved mutation identity/result and independent dashboard
  outcome persist. Retry invokes no `openProject`, full workflow/render-stage read,
  import, approval, request creation, rerun/authoring instruction, provider or render.
- `PackageRefreshFailure` retains optional elapsed/budget fields from typed
  partial-resource/preflight diagnostics. The saved-action panel offers enabled
  **Retry readiness check** on failure and disables it during retry; details name
  check/outcome/effective budget/elapsed without duplicating backend messages.
  Successful retry removes prior check failure/details and returns to refreshed.
- New `PackageEvidencePanel` displays package/version/hash, manifest-declared
  preview references and render settings, readiness/approval history, warnings and
  attribution references. Per-resource freshness is `current | checking |
  unavailable | prior`: pending/failed checks explicitly label last-read evidence;
  definitive current absence preserves history with a separate prior label.
  Partial readiness identity is visible even without a readable preview. Display
  is text only; it does not fetch browser files or infer valid media/currentness.
- `presentPackageLifecycle` accepts optional readiness-inspection state and a
  known domain-recovery flag. Pending/unavailable-only evidence changes the step
  to checking/unavailable, removes primary rerun guidance and gives approval a
  wait/retry prerequisite. Imported authoring history alone cannot prove failure.
  Actual member/upstream/task/structured mutation issues still require recovery.
  Successful import qualifies its earlier task failure, while the hook's
  `inspectedTaskStatus` retains explicit task recovery read after save, including
  across a subsequent failed retry. Approval does not undo authoring recovery.
- App wires retry through existing stage/package props, passes only real raw
  resources to action eligibility, renders snapshot evidence separately, and shows
  exact member/upstream subjects from current domain blockers. Prior empty messages
  are qualified while checking; actual settled blockers remain visible. No Start
  gating behavior is claimed here: full matching preflight/race work remains 4.4.

Acceptance-to-proof map — **41** mounted package cases in the updated public App
suite, including prior 4.1/4.2 cases:
- Six import/approval × busy/timeout/transport cycles: saved acknowledgment survives
  first pending read and failure; preview path, dimensions/FPS/duration, rights
  warning and approval ID remain readable with last-read labels; typed checks
  retain 15,000 ms budget. Read-only retry sends exact project/task once with a new
  signal, stays pending without duplicate clicks, then displays current evidence
  and clears failed-check details on success. Mutation count remains one; other
  mutations/rerun/request/render remain zero; initial/full/dashboard counts do not
  increase on retry. Explicit Render tab, selected handoff and URL persist.
- Four changed-member/upstream cases retain message, exact member/input subject
  and authoring recovery beside an independently failed check; retry remains
  available without automatic mutation.
- Two explicit-task-recovery cases retain genuinely inspected failure when a
  later read-only retry rejects; one prior-task-recovery case confirms successful
  import qualifies obsolete failure during its first pending check.
- Two definitive missing-approval cases distinguish domain absence from inspection
  failure, preserve prior approval as history, retain ordinary approval recovery,
  and offer no meaningless inspection retry. One preview-unavailable case retains
  independently readable readiness/package identity without mutation.
- Earlier immediate acknowledgment, busy/check failures, domain-invalid imports/
  approvals, selected-task recovery, basic navigation supersession and successor
  identity cases stay passing. Assertions about old ready Start eligibility remain
  explicitly owned by 4.4; they are not whole-workflow acceptance.

Verification/corrections so far:
- Initial implementation: focused new package + existing presentation command
  passed **2 files / 50 tests** plus build.
- Expanded focused suite initially found two old package-control fixtures lacked
  the now-consumed narrow API method. They correctly reached unavailable inspection
  and could no longer approve from prior evidence. Updated only test API fixtures
  to expose the narrow package/render read and empty handoff collection, and wait
  for inspection before secondary actions/approval. Exact submitted package identity,
  warnings/attribution, prior evidence and HTTP 409 conflict assertions remain.
  No production bypass or acceptance relaxation was added.
- A test-only TypeScript error arose from spreading a value-carrying approval
  resource into an empty fixture; use an actual empty resource (`value:undefined`).
  Production types did not change for that correction.
- Final focused selection before final regression:
  `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts tests/19_fix-render-package-handoff-selection/frontend-package-mutation-recovery.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx --maxWorkers=1`
  → **exit 0, 6 files / 74 tests passed**, 8.06 s; supplemental
  `/tmp/readiness-task43-focused.log`. Two final test refinements then made
  member/upstream subjects representative and the legacy secondary-action wait
  explicit; final regression below includes those changes.

Final verification (final source/test tree):
- `npm test -- tests/*/*.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts --maxWorkers=1`
  → **exit 0, 45 files / 276 tests passed**, no skips, **98.60 s**, including all
  **41** package refresh/retry cases. Supplemental
  `/tmp/readiness-task43-frontend-final.log`. Nine React act warnings remain confined
  to the existing discovery-browser tests; package refresh/retry emits none.
- `npm run build` → **exit 0**, `tsc --noEmit`, final source/test tree;
  supplemental `/tmp/readiness-task43-build.log`.
- `openspec validate render-readiness-timeout --strict` and `git diff --check`
  pass. No repository-wide, phase/final, real browser or default HTTP gate is claimed.
- Post-checkbox CLI apply reports **17 complete / six remaining**. Targeted Python
  audit passes reciprocal PIL-62–64 status/index agreement, all three task-4.1–4.3
  evidence links in local/PIL-63 records, new-file whitespace and exact CLI counts.

Integration state: ICL-2/PIL-63 stays **In progress** for **4.4** Start/identity/race
guards, **4.5** default route/client/projection/browser proof, and **5.3–5.4** final
audit. ICL-1/PIL-62 and ICL-3/PIL-64 remain In progress with their unchanged Section
5 owners. Project counts unchanged: **53 Closed / 3 Deferred / 6 In progress /
2 Open**; local: **3 In progress**. No closure/deferral or new dependency.

Task **4.3 complete**: **17/23 overall, Phase 2 3/9**. Task **4.4** remains pending.
Stop for the user's continue-or-mid-phase-handoff choice before starting it.
No live/captured project was read or mutated, no runtime server/encoder/model was
started and no generated smoke artifacts need cleanup. All new proof is through
mounted App with controlled client boundaries, not default HTTP/browser acceptance.

## Task boundary handoff after 4.3

User explicitly chose “Ok do the handoffs” after the completed-task checkpoint.
This is a **user-selected task boundary**, not a completed section or phase:
Section 4 has 4.1–4.3 complete, 4.4–4.5 pending; Section 5 has four tasks pending.
Overall **17/23**, Phase 2 **3/9**. No task 4.4 test or implementation was started.

Boundary assessment:
- Session load: user reported **302K context used**, and estimated approximately
  **100K reorientation** for another agent. These are user-provided figures, not
  measured platform telemetry. Loaded state spans backend/worker authority,
  package mutation/refresh/presentation, 41 mounted cases and integration evidence.
- Next workload: 4.4 is substantial behavior/race work across Start eligibility,
  raw package/approval/preflight identity, mutation/retry/dashboard ownership,
  navigation and late results. It remains one task and must begin meaningful public
  RED; no batch or further implementation was approved by the handoff choice.
- Recoverability: code, exact commands and evidence are durable; Phase 2 interfaces
  are approved, next task is exact, and current obligations have named in-change
  owners. A targeted handoff can retain invariants without bulk-loading all Phase 1
  execution history. Recommend fresh context to avoid interruption during the race
  matrix, accepting the user's stated reorientation cost; user chose that path.

Handoff verification:
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts tests/19_fix-render-package-handoff-selection/frontend-package-mutation-recovery.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx --maxWorkers=1`
  → **exit 0, 6 files / 74 tests passed**, no skips, **6.99 s**. Supplemental
  `/tmp/readiness-task43-handoff-focused.log`. This is the exact focused resume
  command; it includes final test-fixture/subject refinements and all 41 package cases.
- Last complete frontend/presentation check and build remain the final task-4.3
  **45 files / 276 tests** and `npm run build` results. No code changed since those
  checks; handoff work modifies documentation only. This is not a Phase 2 gate.
- Existing completed Phase 1 handoff is preserved in its originating evidence file
  under [historical checkpoint](phase-1.md#superseded-phase-1-completed-handoff).
  Historical markers and relative links were transformed for the evidence base;
  reversing those transformations compared byte-for-byte equal before replacement.
  Current handoff is replaced only after the new sibling file and links are audited.

Specific 4.4 audit targets (not additional acceptance or proof):
- **Proven remaining gap:** `RenderTab.canStart` still uses normalized ready status,
  active-attempt and recovery guards. Pending/failed inspection can leave an old
  ready preflight executable; workflow-only busy is explicitly characterized in
  the current mounted suite. Convert that gap assertion to desired public RED.
- `readRenderStageData` currently omits raw `preflight.renderPackage` identity in
  its normalized view. The real preflight `renderPackage` extends
  `RenderPackageExecutionInput` and contains exact project/package/version/hash and
  `approvalId`. Available workflow approval is an **ApprovalRecord itself** with
  approvalId/artifactVersion/artifactHash, not a required nested `approval` wrapper.
  Some old UI fixtures are intentionally underspecified/wrapped; strengthen them
  to the real public contract when testing authority rather than weakening gating.
- Hook `owns` accepts origin or saved package identity and absent current identity
  to preserve truthful saved feedback. That feedback condition is not sufficient
  to authorize Start. Retained `PackageReadableEvidence` never supplies authority.
- Unproven race targets: independent hook generations versus generic
  `stageReadSequence`, polling and `refreshWorkflow` publication; narrower reducer
  actions currently validate project/task but carry no unified read generation.
  Check that old successes/errors cannot clear newer checking/busy/error ownership.
- Import's local callback still uses `displayedIdentityRef` for project/task before
  writing recovery feedback; test mutation completion after navigation/unmount/
  package replacement, not only late narrow-read responses. These are source-audit
  targets to reproduce, not claims of executed failures or required new designs.

Integration counts and ownership remain those in [task 4.3](#task-43): project
53 Closed / 3 Deferred / 6 In progress / 2 Open; local 3 In progress. No archive
record transition or new runtime dependency. No live/captured project operation,
provider/tool execution, render, local server or generated smoke artifact.

Publication checks: `python3 /tmp/readiness-task43-handoff-audit.py handoff.md.next`
passes all 64 unique project index IDs/counts, reciprocal PIL-62–64/local status,
17/23 task and Phase 2 3/9 counts, next task 4.4, matching branch/build field,
**102 scoped file/anchor links**, historical predecessor reverse-transform/SHA-256,
single active marker in the new handoff and new-file whitespace. New handoff was
published by same-directory replacement after this pass. Post-publication
`python3 /tmp/readiness-task43-handoff-audit.py handoff.md` also passes with the
same counts and 102 links; strict OpenSpec validation and `git diff --check` pass
on the published state. The audit summary and focused proof
are durable here; temporary script/log paths are supplemental.
