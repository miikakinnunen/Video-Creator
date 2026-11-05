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

## Task 4.4

### Resume and scope

Resumed incomplete Phase 2 on `render-readiness-timeout`, schema `spec-driven`,
17/23 overall and Phase 2 3/9. User confirmed **“Use 45ee884 and resume 4.4”**:
the previous handoff's uncommitted/HEAD `812f872` description was superseded by
clean commit `45ee884` (“Task 4.3 Done”). Task/source/contracts and ledger claims
otherwise reconciled. Reused [approved interfaces](#approved-scope-and-interfaces),
`tests/34_render-readiness-timeout/`, and build `npm run build`. The exact handoff
resume command (six named package/presentation/selection files) passed **74/74
across six files**, 7.88 s before edits. CLI instruction remained “Read context
files, work through pending tasks, mark complete as you go. Pause if you hit
blockers or need clarification.” No batch or next task was started.

Read proposal/design, task plan, complete change capability specs, shipped shell/
package/renderer contracts, required Phase 1 public sweep/approved worker DTO
and Phase 2 approval/4.2/4.3/handoff proof; inspected current hook, reducer, package
evidence/presentation, App reads/controls and actual preflight/approval shapes.
Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project index/active `planning/integration-ledger.md`, archive
`planning/integration-ledger-closed.md`; relevant historical PIL-15/17/60/61 retain
historical reachability/authority scope. No formal blocked-by change. Verified 64
unique index IDs and reciprocal PIL-62–64/local links/statuses: **53 Closed / 3
Deferred / 6 In progress / 2 Open**, local **3 In progress**.

Classification: **behavior** — observable Start eligibility, mutation/read response
ownership and recovery side effects. Completion level: **boundary implementation**
through the mounted App/typed-client boundary; **4.5** owns default HTTP/client/
projection/browser acceptance, **5.3–5.4** own final regression and audit. This task
consumes/progresses ICL-2/PIL-63; no new obligation or status transition. Existing
React/client/backend read contracts are consumed; no new dependency, env setting,
credential, provider/model, port, persisted schema or configuration is introduced.
Existing tool/storage setup documentation remains ICL-3/PIL-64, tasks 5.2–5.4.

### Public RED and corrections

Coherent family: latest exact current ready evidence grants Start, and every
mutation/read completion respects its project/task/package/navigation/read owner.
Shell scenarios: “Successful approval precedes delayed refresh”, “Ready retry
enables only current package”, “Late refresh cannot change another context”,
“Refresh failure differs from navigation supersession”, “Slow dashboard does not
hide saved package action” and “HTTP success is not domain success”; renderer
ready-package/exact-approval and missing/stale approval requirements also apply.

- Initial public RED, before production edits:
  `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
  → **22 failed / 38 passed**. Failures observe pending/busy Start, mismatched or
  missing package/approval/attempt/task authority, refresh failure expiry and old
  narrow/dashboard publication. Existing active-attempt guarding already passed.
  Replaced explicit unsafe gap assertions; preserved correct implementation.
- Expanded mutation/navigation family: **one failed / 77 passed**; obsolete
  domain-invalid import continued generating rerun feedback after leaving and
  returning to Render. Mutation callback now receives its ownership predicate,
  checked before rerun invocation and before feedback publication.
- Generic refresh overlapping a newer action: **two failed / 108 passed**;
  superseded generic loading remained owned after narrow readiness. A narrow
  start releases only unowned superseded stage loading, retaining an assessment
  action token. Generic read generation now begins before dashboard await.
- Mutation/request cases exposed old transport errors (**two failures**) and
  superseded local operation release (**six failures**). Mutation rejection and
  local cleanup now respect the exact owner/operation sequence.
- Reads completed while a mutation is still pending exposed **six failures** in
  the request-change matrix. Per-project pending mutation counts and the read
  generation at settlement veto Start until a later read begins. This prevents
  pre-settlement readiness becoming authority after obsolete feedback is ignored.
- Complete ready preflight without an authoring-task selection initially failed
  **one selected test**; a current approved package does not require a selected
  task. Explicit task selection still requires matching readable handoff evidence.
- Activated-successor negative initially failed **one selected test**: old ready
  evidence consistent with the origin package cannot unlock the saved successor.
  Saved identity is only an additional veto; complete current evidence remains
  required. A separate matching-successor positive passes.
- Build corrections were TypeScript union narrowing in the new guard and test
  fixtures. No compiler error or product assertion was relabeled as infrastructure.
  The first broader frontend run found two legacy ready fixtures without real
  package/approval contracts. Strengthened those fixtures and retained exact
  legacy-versus-production Start delegation, output and polling assertions.

Supplemental RED logs are `/tmp/readiness-task44-red.log`,
`/tmp/readiness-task44-races-red.log`, `/tmp/readiness-task44-races2-red.log`,
`/tmp/readiness-task44-mutation-red.log`, `/tmp/readiness-task44-release-red.log`,
`/tmp/readiness-task44-inflight-red.log`, `/tmp/readiness-task44-no-task-red.log`
and `/tmp/readiness-task44-successor-red.log`. Durable outcomes and causes above
are authoritative; temporary logs are not required to recover them.

### Delivered contracts and acceptance map

- `App.tsx` checks raw **available ready** preflight with no blocking issues,
  complete project/package/version/hash/approval identity and readable terminal/no
  attempt state. When workflow resources are present, current preview/readiness
  and the flat current **ApprovalRecord** must match that exact identity and
  approval ID. Explicit task selection also requires current matching handoff
  evidence and no domain/task recovery. Existing global recovery and mutation
  failure guards remain. Missing workflow in an explicitly injected renderer-only
  shell can use its complete approved preflight when no task is selected.
  Retained display evidence never grants authority; a known saved identity can
  only veto a different ready package.
- Pending mutation/check, busy/timeout/check failure, unknown attempt, generic
  refresh pending/error and stale identity all revoke Start. A dashboard-only
  delay/failure does not revoke independently successful current readiness.
  A later matching readiness retry or generic read restores eligibility without
  another mutation. No new frontend wall-clock TTL was invented.
- `usePackageAction` joins App's existing stage/read and dashboard generations
  through injected `beginReadiness`, `beginDashboard` ownership predicates and
  `readinessGeneration`. These are frontend orchestration seams, not HTTP or
  persisted schemas. Generic refresh and polling respect the same stage read
  sequence; generic refresh reserves it before awaiting dashboard. Saved feedback
  remains separate from authority and older narrow/dashboard success or failure
  cannot publish over a newer read/context.
- The hook tracks pending mutations per project and the read generation when
  each settles. Newer feedback/navigation can supersede acknowledgment, but
  cannot convert a read started before mutation settlement into current render
  authority. The hook's `authorityBlocked` is a veto wired only to Start, with
  visible Refresh Render guidance. It is not a completed readiness cache.
- Mutation runners provide an `isCurrent` callback. Import's existing selected
  rerun recovery consults it before invoking rerun and before feedback publication;
  stale transport/domain results cannot affect the new context. An operation
  sequence releases only the superseded local operation, leaving newer controls
  and busy/error ownership intact.
- Reducer `package-readiness-start` clears obsolete unowned stage loading/error
  at initiation, preserving an assessment-owned stage token. Result publication
  retains current project/task validation and canonical dashboard projection.
  Saved dashboard callbacks retain separate generation ownership.

Final mounted package suite: **134 cases**, comprising the prior 41 and 93 new
cases/expanded acceptance. Mapping:
- Both actions × delayed dashboard/workflow/preflight, failure and busy cases:
  immediate acknowledgment, pending/failed Start disabled, successful narrow
  readiness remains usable while dashboard is pending/failed; read-only retry
  and duplicate-call/selection assertions retained.
- Fourteen authority negatives: preflight project/package/version/hash, approval
  ID/version/hash, divergent preview, missing preflight identity/approval,
  unknown/active attempt, wrong selected task, task recovery. Current ready
  positives include no selected authoring task and the saved successor.
- Generic refresh expiry/failure → fresh ready; old narrow ready/failure versus
  newer busy; old dashboard success/failure versus newer error; old generic
  success/failure versus newer saved action/readiness.
- **30 mutation cases**: both actions × success/domain failure/transport failure
  × navigation-return/project-reopen/task/package/request changes. Obsolete
  acknowledgment/error/rerun is absent, Start respects settlement, controls are
  released, and only a subsequent fresh read restores eligibility.
- **24 retry cases**: both actions × late success/failure × project/task/
  navigation/package/newer busy/newer error. No old publication, mutation/render
  side effect, new-context error or loss of newer busy/error state.
- **16 dashboard cases**: both actions × late success/failure × project/task/
  navigation-return/package replacement. New package recovery survives; old
  feedback/error/navigation does not return. Current recovery also blocks Start.
- Existing structured domain failure, exact replacement-conflict, selected-task
  recovery, canonical projection, independent outputs and polling/delegation
  assertions remain covered by the frontend regression and focused legacy suites.

### Final verification and state

- `npm test -- tests/*/*.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts --maxWorkers=1`
  → **exit 0, 45 files / 353 tests passed**, no skips, **95.42 s** on final
  production behavior. This run contains the 118-case version of the package
  suite. The 16 additional dashboard matrix cases were added during that run;
  all other test files and behavior code remained unchanged. Supplemental
  `/tmp/readiness-task44-frontend-final.log`.
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
  → **exit 0, 1 file / 134 tests passed**, no skips, **8.67 s**, including all
  16 added dashboard cases. Supplemental `/tmp/readiness-task44-focus-final.log`.
  No production behavior changed after these passing checks; only the guard's
  explanatory comment and evidence/ledger/checklist documentation changed.
- `npm run build` → **exit 0**, final production and expanded test tree,
  `tsc --noEmit`; supplemental `/tmp/readiness-task44-build-final.log`.
- Nine existing act warnings remain confined to discovery-browser tests; the
  package suite emits none. This is not a full repository/Phase 2/final gate.
  Required final commands remain `npm test -- --maxWorkers=1` and `npm run build`.

No live/captured project operation, provider/tool execution, real render, new
local server/browser process or generated smoke artifact was created. Only
frontend source/tests and this change's task/evidence/ledger documents changed.
Backend fresh launch/member/upstream/approval checks and all Phase 1 deadline/
cleanup/read-only worker invariants remain unchanged. Representative ready
performance is still unproven and owned by 5.1; no performance closure is claimed.

ICL-2/PIL-63 remains **In progress**, now with task-4.4 boundary proof. **4.5** owns
default route/client/projection/browser integration; **5.3–5.4** own final
regressions and audit. ICL-1/PIL-62 and ICL-3/PIL-64 remain unchanged. No Closed or
Deferred transition. Task **4.4 complete**, **18/23 overall · Phase 2 4/9**.
Stop for the user's continue-or-mid-phase-handoff decision before task 4.5.
The previous handoff is still the historical task-4.3 resume checkpoint; this
entry records the current completed-task boundary pending that decision.

Post-checkbox audit: `openspec validate render-readiness-timeout --strict` and
`git diff --check` pass. `openspec instructions apply --change
render-readiness-timeout --json` confirms **18 complete / five remaining**.
Targeted status/progress/link audit confirms Phase 2 4/9, PIL-62–64/local status
agreement and both task-4.4 evidence anchors. No next-task implementation or
handoff replacement was performed before the user's boundary choice.

## Task 4.5 — in progress

User selected **continue** after task 4.4. Same Phase 2 scope, approved interfaces,
`tests/34_render-readiness-timeout/`, and build `npm run build`. Task remains
**unchecked**: default browser acceptance has not completed. No Section 5 work
has begun and no section/phase/final gate or integration closure is claimed.

Initially classified **verification**, completion target **runtime capability**:
run existing default-startup/route/client/projection and mounted suites plus a
controlled disposable browser smoke. RED initially skipped because no new
behavior was planned; the concrete checks would expose absent registration,
wrong DTO consumption, stale authority, duplicate mutations and lost selection.
ICL-2/PIL-63 is progressed, still In progress; final ownership remains 5.3–5.4.
No new configuration, runtime dependency, provider/model or credential.

### Executed integration and behavior correction

- `npm test -- tests/34_render-readiness-timeout tests/19_fix-render-package-handoff-selection tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-startup.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-backend-lifecycle.test.ts tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx --maxWorkers=1`
  initially ran inside the sandbox: **six failed / 367 passed**. Four failures
  were explicit localhost `listen EPERM`; two discovery process assertions also
  failed (missing child output and timeout instead of output-limit error).
  Rerunning the exact command with the necessary sandbox escalation passed
  **23 files / 373 tests**, no skips. Do not count the first result as a passing
  gate or erase its genuine assertion failures. All six failed scenarios pass
  in the unrestricted rerun. Supplemental logs:
  `/tmp/readiness-task45-integration.log` and
  `/tmp/readiness-task45-integration-unrestricted.log`.
- Integration contract inspection found a task-4.4 guard error: actual flat
  `ApprovalRecord` has **no projectId**. Its enclosing project-scoped workflow
  response and route provide project scope. Reclassified the correction as
  **behavior**, retained owned package/preflight project checks, and replaced
  the package fixture's fabricated approval fields with `currentApproval
  satisfies ApprovalRecord` (stage/artifactId/version/hash/approvalId/actor/time).
- Public RED before the correction:
  `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx -t 'without an authoring-task|saved successor' --maxWorkers=1`
  → **two failed / 132 unselected**, ready Start disabled for real-shaped flat
  approval. Removed only the nonexistent approval.projectId requirement;
  exact enclosing workflow/preflight/package project, approval ID, artifact
  version/hash and all other freshness/ownership guards remain.
  Supplemental `/tmp/readiness-task45-approval-red.log`.
- GREEN:
  `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
  → **134/134 passed**, 7.82 s, supplemental
  `/tmp/readiness-task45-approval-green.log`.
- Final production/test tree frontend regression:
  `npm test -- tests/*/*.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts --maxWorkers=1`
  → **45 files / 369 tests passed**, no skips, **91.58 s**. Nine pre-existing
  act warnings remain in discovery-browser cases; no package-suite warning.
  Supplemental `/tmp/readiness-task45-frontend.log`.
- `npm run build` → **exit 0**, `tsc --noEmit`, supplemental
  `/tmp/readiness-task45-build.log`. `node --check
  openspec/changes/render-readiness-timeout/evidence/task-45-runtime-smoke.mjs`
  and `git diff --check` pass. No behavior changed after those checks.

### Browser verification harness and exact pause

Inspectable manual smoke (not a new test suite):
[`task-45-runtime-smoke.mjs`](task-45-runtime-smoke.mjs), invoked from repository
root with `node --import tsx
openspec/changes/render-readiness-timeout/evidence/task-45-runtime-smoke.mjs`.
Requires sandbox escalation for disposable loopback servers/Chromium.

Planned proof uses existing `defaultProject`/persisted-package helpers to make a
new `/tmp/video-creator-workspace-*` project with deterministic search/PCM speech/
alignment. All package/task/upstream/member/approval services, startup/worker,
HTTP routes, typed client, canonical projection, Vite and Chromium remain real.
Only tool availability is deterministic, with controlled disk pending/rejection.
Synthetic prior-success metadata is seeded through public attempt persistence
and workspace registration to verify display preservation; it is not encoder,
playable-media or representative performance evidence. No Start-render call is
made. No live/captured approved project is used or modified.

The intended browser sequence is HTTP-200 invalid member import with exact-task
recovery → restored member, valid import → saved/checking → named disk inspection
failure → one narrow GET retry (still unapproved) → exact approval → saved/checking
→ failure → one narrow GET retry → matching ready, plus late-dashboard tab/task
preservation, prior-output evidence and narrow viewport inspection. **These
acceptance claims remain unproven until the smoke completes.**

Executed launcher corrections/failure:
1. The first launcher imported backend startup before setting NODE_ENV=test;
   import attempted auto-start on 127.0.0.1:5174 and was denied `EPERM` inside
   the sandbox. Moved the test environment assignment ahead of all dynamic
   startup imports. No app mutation or render occurred; worktree inventory
   showed only intended tracked edits and the new evidence harness.
2. The first unrestricted disposable setup created/sealed the package but the
   harness incorrectly expected finalizer status `finalized`; actual existing
   status is `created`. Corrected the harness to its public finalizer contract.
   Temporary project was cleaned up. Evidence root
   `/tmp/readiness-task45-browser-R2T7MT` retains failure report.
3. The next run sealed the disposable package and reached real browser default
   GET routes (discovery, project projection, render, production workflow all
   HTTP 200). It then checked Render-tab visibility before navigation completed,
   attempted the hidden desktop `.vc-workflow-disclosure > summary`, and timed
   out after 20 seconds. Screenshot/page text show Render actually loaded, the
   exact selected task and seeded prior output remained visible; **no browser
   import/approval or readiness-retry acceptance was reached**. Cleanup awaited
   browser, Vite, Fastify and fixture workspace shutdown/removal. Failure report,
   screenshot and synthetic page text:
   `/tmp/readiness-task45-browser-uyV1im/{report.json,failure.png,failure-page.txt}`.

Diagnosed correction: await attachment of the production tablist and target tab
before its visibility/disclosure decision. The manual harness has **not yet been
edited or rerun** for that correction. Apply's execution-safety reference says
invocation mistakes may “rerun at most twice”; that correction limit was reached.
An asynchronous user question requests explicit permission to fix synchronization
and resume the smoke, or write an incomplete handoff. Dependent browser work is
paused awaiting that answer; unaffected frontend/build checks above completed.

Progress remains **18/23**, Phase 2 **4/9**. Task 4.5 is In progress, Section 4 and
Phase 2 incomplete. ICL-2/PIL-63 remains In progress with this contract correction
and partial verification; runtime/browser acceptance is still owned by 4.5.
No Closed/Deferred transition. ICL-1/PIL-62 performance/preservation and
ICL-3/PIL-64 setup/docs remain with Section 5. The current active handoff still
represents the old 4.3 checkpoint; task-4.4 proof and this in-progress section are
required current context before resuming. No handoff replacement is claimed.

## Task 4.5 — verified acceptance

This section supersedes the **pause/current-state instructions** in
[4.5 in progress](#task-45--in-progress), preserving its unique contract RED,
integration results and initial smoke history as historical evidence. The user
explicitly authorized “yea fix it and continue” after the harness retry-limit
pause. Task 4.5 is now complete; Section 4 is complete, Phase 2 remains incomplete.

Classification ultimately **behavior**, completion level **runtime capability**
for the default shell's import/approval/readiness/retry path. It began as
verification; real contract and browser failures required scoped behavior fixes.
No batch or Section 5 task was started. Existing Phase 2 interface approval,
`tests/34_render-readiness-timeout/` and `npm run build` remain binding.

### Integration findings, RED and implementation

1. **Real approval shape:** the earlier public RED (two selected failures) and
   134-case GREEN prove the correction to flat `ApprovalRecord`, which carries
   approval ID/artifact version/hash but no projectId. Scope remains bound by
   the route/workflow and package/preflight identities; no guard was weakened
   against another project/package/version/hash/approval. See the preceding
   [executed correction](#executed-integration-and-behavior-correction).
2. **Initial/reopened busy has no saved action:** the real browser successfully
   proved both saved-action flows and ready Start, then returned to Render.
   Direct preflight could be ready while the independent full workflow returned
   the legitimate inspection-busy resource. Start correctly stayed disabled,
   but the UI exposed no narrow retry outside saved-action feedback. This is a
   product reachability gap, not a failed harness invocation. Public runtime
   RED: `/tmp/readiness-task45-browser-diIxhr/report.json`, with selected task,
   readable preview/output and ready preflight beside busy workflow authority.
3. Added three public mounted RED cases before the initial-retry implementation:
   `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx -t 'without a saved action' --maxWorkers=1`
   → **three failed / 134 unselected**, missing Retry readiness check for initial
   workflow busy/timeout or direct-preflight busy. Supplemental
   `/tmp/readiness-task45-initial-retry-red.log`.
4. `PackageActionState.kind` now additionally permits **inspect**. The hook's
   existing `retry()` can create an inspection-only owner in the current context
   when no failed saved action owns it. It performs one existing narrow GET,
   reuses the same context/read-generation/cancellation/evidence guards and
   publishes no mutation or dashboard work. Existing failed saved-action retry
   retains its original acknowledgment. Inspection-only feedback is labeled
   **Render readiness check**, never Package imported/Approval saved, and has
   no saved identity or result that could confer authority. Duplicate clicks are
   suppressed synchronously by the existing owner/read-status mechanism.
5. The package UI exposes initial retry for unavailable package evidence or
   unavailable/inspection-failed preflight, including reopened busy resources.
   Genuine domain recovery remains visible; the new retry does not clear it or
   rerun import/approval/authoring/render. Readable partial readiness stays
   labeled current when only preview is unavailable. An initial GREEN candidate
   incorrectly changed that label; restored it and retained the original test.
   Type narrowing for failure details was corrected before final build.
6. Added passing inspection-only transport-failure→retry and late-success/failure
   after navigation cases. Their first invocation waited for DOM inside an act
   callback that held the navigation update; moved the DOM wait before act.
   This was test synchronization, not application RED. Final package suite is
   **140 cases**: all previous 134 plus six initial/inspection-only recovery cases.
7. The browser's functional assertions then passed, but its 390px check exposed
   long canonical paths/hashes overflowing the package panel. Public visual RED:
   `/tmp/readiness-task45-browser-YCajP3/failure.png` and its failed document-width
   assertion. Scoped `.workflow-panel` styles use a shrinkable grid column and
   text wrapping, with a constrained handoff select. No new low-signal CSS unit
   test was added; the exact browser width assertion and screenshot verify it.

These are frontend wiring/presentation changes to the approved read-only retry
contract. There is no new backend endpoint/query, public persisted schema,
credential, provider/model, port, runtime dependency, cache or launch policy.
The additive frontend action discriminant and initial ownership branch are the
new consumer contracts to carry into the final public-surface audit.

### Smoke synchronization and cleanup

The two-line tab attachment wait corrected the user-approved navigation issue.
Subsequent actual inspection-busy responses identified distinct response versus
cleanup and dashboard-read ownership; the admission policy was retained.
The harness now observes existing **inspection-cleanup settled** diagnostics
before fresh retries, keeps dashboard delivery independent, awaits the exact
released dashboard response, and waits for reopened task resources before
examining controls. Controlled disk entry has a bounded wait.

An intermediate unbounded disk gate waited after approval's narrow read had
already returned busy. A read-only preflight request to the specifically
identified disposable backend released that gate so the harness's finally block
could run. `/tmp/readiness-task45-browser-QQXHY1/report.json` records awaited
browser/Vite/Fastify/workspace cleanup. No mutation or render was used for that
recovery. All completed failed harness runs retained failed status; none is
substituted for the final passing run.

### Executed default-runtime browser acceptance

Exact command, run outside the sandbox for disposable loopback/Chromium access:

```bash
node --import tsx openspec/changes/render-readiness-timeout/evidence/task-45-runtime-smoke.mjs
```

**Exit 0: 11 checks passed.** Inspectable
[harness](task-45-runtime-smoke.mjs) and durable
[full result/request report](task-45-runtime-smoke-report.json). Supplemental log
`/tmp/readiness-task45-browser-pass.log`; screenshots under
`/tmp/readiness-task45-browser-CMFwXE/`. The final narrow screenshot was visually
inspected. The durable JSON/assertions/results below carry the proof; temporary
screenshots/logs are supplemental.

Actual startup and reachability:
- Existing disposable production fixture prepares current sources/editorial,
  PCM audio/alignment, pacing/timeline, registered graphics and a sealed package
  through public services/helpers in a fresh `/tmp` workspace. Startup rebuilds
  a fresh default graph, default read-only inspection workers, Fastify routes and
  canonical projection. Vite serves the real App; Chromium uses its real typed
  client over HTTP, with no fabricated route DTOs.
- Search, speech/alignment and tool availability are existing deterministic
  external boundaries. Controlled disk waiting/rejection creates actual named
  inspection failures through the default worker/parent integration. Prior
  output metadata is seeded through public attempt persistence and workspace
  registration; this is readable-history proof, not playable-media/encoder proof.
- Browser traffic records **21 HTTP 200 responses**. A successful transport can
  carry domain-invalid import or blocked/busy/check-failed readiness; those
  outcomes are inspected and never treated as successful mutation/ready authority.

Acceptance-to-proof map:
- **HTTP success is not domain success:** change a sealed candidate member, then
  import the exact selected task. HTTP 200 / `invalid` retains its exact member
  path/task recovery and seeded prior output, shows no saved action and disables
  Start. Restore the fixture bytes before the deliberate successful import.
- **Immediate import acknowledgment:** HTTP 200 / imported is visible while both
  the disk check and separate dashboard delivery are held. Prior output remains
  inspectable and Start stays disabled. A thrown disk check becomes blocked
  preflight with **inspection-check-failed / check=disk**, saved acknowledgment
  survives, and the read-only retry remains enabled.
- **Fresh import retry:** after actual cleanup, one GET to package-readiness with
  the exact selected task and no other browser request refreshes current package
  evidence. Start remains disabled because real package approval is missing.
- **Immediate exact approval acknowledgment:** one approval submits sealed version
  and hash, returns approved, and shows Approval saved/checking before the held
  check/dashboard. The same real disk-failure path preserves saved approval and
  disabled Start. After actual cleanup, one narrow GET returns current ready
  preflight, exact matching package/flat approval IDs and enables Start.
- **Late dashboard and selection:** navigate explicitly to Sources before releasing
  approval's dashboard response. Sources and task URL remain selected; stale
  saved feedback does not return. Reopen Render, retain the exact handoff and
  prior output, and use the newly available inspection-only retry if a normal
  concurrent read reports busy. That retry is exactly one narrow GET, enables
  Start only after current matching readiness and never invents a saved action.
- **No duplicate side effects:** browser totals are **two imports** (one intentional
  invalid, one valid), **one approval**, **one genuine invalid-import rerun
  instruction**, **zero package-request creations**, **zero render starts** and
  zero browser page errors. Five narrow GETs comprise two post-save checks and
  three explicit retries; each retry's isolated request delta is exactly one GET.
  Fixture setup created its task before browser counting, not as an implicit UI
  replacement request. Canonical before/after open projections both select Render.
- **Narrow inspection:** at **390 × 844**, exact-package Start remains enabled and
  document scroll width does not exceed client width. Paths/hashes wrap and
  readable package/approval/preview/output evidence remains visible.
- **Preservation/cleanup:** candidate entrypoint bytes equal the original after
  the temporary tamper/restore cycle. Awaited browser, Vite, backend and fixture
  workspace cleanup all completed; the durable report records all four true.
  No generated server/PID files remain in the repository. No live/captured
  approved project, provider execution or render was used.

### Final task checks

- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
  → **exit 0, 140/140**, 7.80 s; final scoped proof before the CSS-only correction.
  Supplemental `/tmp/readiness-task45-focus-final2.log`.
- `npm test -- tests/*/*.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts --maxWorkers=1`
  → **exit 0, 45 files / 375 tests**, no skips, **96.03 s**, on final source/test
  tree including the CSS correction and all 140 package cases. Supplemental
  `/tmp/readiness-task45-frontend-final.log`. Existing nine discovery act warnings
  remain; the package suite emits none.
- `npm run build` → **exit 0**, final `tsc --noEmit`; supplemental
  `/tmp/readiness-task45-build-final2.log`.
- The earlier **23-file / 373-test** integration run remains subject-specific
  backend/default route/worker/typed-client proof on unchanged backend code;
  it is not presented as a new post-UI-correction suite. The actual final browser
  run above reaches those unchanged default services with the new frontend.
- `node --check openspec/changes/render-readiness-timeout/evidence/task-45-runtime-smoke.mjs`
  and `git diff --check` pass. Strict OpenSpec, task/status/link audit follow the
  checkbox update below; no further source behavior change is planned.

ICL-2/PIL-63 remains **In progress**, now with default shell runtime acceptance;
**5.3–5.4** still own repository-wide regressions and final integration audit.
ICL-1/PIL-62 retains **5.1/5.3–5.4** representative performance/preservation;
ICL-3/PIL-64 retains **5.2–5.4** setup/docs/configuration. This synthetic workload
with deterministic tool availability is **not representative under-ten-second
successful-ready proof**. No Closed/Deferred transition or whole-change gate.
Task **4.5 complete**: **19/23 overall · Phase 2 5/9 · Section 4 all five done**.
Stop before Section 5 for the user's continuation/handoff decision.

## Section 4 continuation assessment

Recommendation: **write a mid-phase handoff and continue in a fresh session**.
- Current load: substantial UI authority, race ownership, real default runtime,
  browser synchronization and verification evidence is loaded. No platform
  context meter is available; no numerical remaining-token claim is made.
  The UI findings are resolved and recorded rather than left as tacit state.
- Next workload: Section 5 has four tasks covering the same-workload actual/
  captured successful-ready measurements, budget/tool/setup documentation,
  repository-wide regression/build/preservation checks, and final public-surface/
  dependency/configuration/ledger closure. Representative performance remains
  genuinely unproven and may require a material follow-up decision. That backend
  measurement and final-audit scope benefits from focused fresh context.
- Recoverability: task/ledger state, exact commands, 4.4/4.5 scenario evidence,
  actual flat ApprovalRecord contract, inspection-only action type, read ownership
  and durable browser report are inspectable. Next task is unambiguously 5.1;
  build remains `npm run build`, final suite `npm test -- --maxWorkers=1`.
  A new handoff can point at these exact sections and Phase 1's workload baseline
  without loading superseded browser failures. The current handoff still records
  the older 4.3 checkpoint until the user chooses its replacement.

No Section 5 classification, measurement, documentation change or final gate has
started. No new handoff is claimed before the user's choice.

Post-checkbox task-4.5 audit: strict OpenSpec validation, diff whitespace and smoke
syntax checks pass. CLI confirms **19/23 complete, four remaining, next 5.1**.
Targeted audit verifies all current task-4.2–4.5 ledger evidence anchors,
reciprocal PIL-62–64/local In-progress statuses, Phase 2 5/9 and the durable
11-check passing report/cleanup. Project counts remain 53 Closed / 3 Deferred /
6 In progress / 2 Open; local 3 In progress. No source changed after final
passing browser/frontend/build checks. No section handoff replacement or
Section 5 work occurred before the user's boundary decision.

## Superseded task-4.3 handoff after Section 4

Historical Phase 2 task-boundary checkpoint at 17/23 after 4.3. It is superseded
by the completed Section 4 handoff at 19/23. Its worktree metadata and unfinished
4.4/4.5 instructions describe that earlier boundary, not current state. Relative
links are rebased for this evidence directory; active markers are historical.
Reversing only those transformations reproduces the complete prior handoff
byte-for-byte (SHA-256 83f862b4dff9d352eb1948eaa5eb64bee2e26fe59c68d7a2a9dae526e3b2b2bb).

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 Task Handoff — INCOMPLETE

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**User choice:** “Ok do the handoffs” after task 4.3; stop for fresh context.
**Boundary:** User-selected task boundary; Section 4 and Phase 2 remain incomplete.
**Progress:** **17/23 overall · Phase 2 3/9**. Sections 1–3 complete; Section 4:
4.1–4.3 complete, 4.4–4.5 pending; Section 5: all four tasks pending.
**Last completed task:** 4.3 — readable evidence, qualified recovery, read-only retry.
**Next task:** **4.4** — latest matching ready preflight, no active attempt/current
recovery guards, and project/task/package/navigation/request-generation races.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` (`tsc --noEmit`), passed on final source; unchanged
[approved decision](phase-2.md#approved-scope-and-interfaces).
**Worktree:** HEAD `812f872` (“Phase 1 Complete”); all Phase 2 changes are uncommitted.
Preserve tracked edits and **untracked** hook/panel/test/evidence files. No commit
or task-4.4 implementation was created in this session.

## Resume decisions

- Resume **incomplete Phase 2 at 4.4**. Reuse approved scope/interfaces after
  handoff/code/ledger cross-check and focused rerun; no repeated Phase 2 approval
  unless an interface or contract materially changes.
- Ask **after every completed task** whether to continue or create a mid-phase
  handoff. Do not batch tasks or start the next task without that choice.
- User reported 302K context used and ~100K reorientation cost. Fresh context was
  selected for substantial race work; [assessment and audit targets](phase-2.md#task-boundary-handoff-after-43).
  Read exact required sections below, not whole historical evidence files by default.
- Behavior tasks require public RED–GREEN–REFACTOR. 4.1 was test-only
  characterization; its old gap assertions were deliberately replaced in 4.2/4.3.
  Some **Start eligibility gaps remain** in the 41-case mounted suite for 4.4 to
  replace with meaningful failing acceptance. Do not preserve unsafe Start behavior.

## Verified current state

- Import/approval acknowledges authoritative **domain success** immediately for
  the initiating project/task and known exact saved package. Existing import
  `result.renderPackage.identity` and approval `artifactVersion/artifactHash`
  suffice; no backend response/schema change was added.
- `usePackageAction` starts narrow readiness and canonical `openProject` dashboard
  reconciliation independently. Mutation outcomes: `saved | domain-failed |
  superseded`; read outcomes: `success | failed | superseded`. State phase:
  `mutating | checking | refreshed | refresh-failed`. Failed reads do not undo save.
- Retry performs **only** `readProductionPackageReadiness(projectId, taskId,
  {signal})`, preserving saved result/identity and dashboard outcome. Per-read
  generation/status and cancellation suppress duplicate retry clicks. No repeat
  import/approval/request/rerun/authoring/render or dashboard/full-stage fan-out.
- `PackageReadableEvidence` is display-only history. `PackageEvidencePanel`
  freshness: `current | checking | unavailable | prior`; preserved preview refs,
  settings, identity, warnings and approval records are not current authority.
  Actual member/upstream/task/HTTP-success domain failures remain visible. Post-save
  `inspectedTaskStatus` distinguishes prior failed authoring from newly read recovery.
- Narrow reducer merge replaces current package/render resources, keeps other
  request/quality evidence; dashboard reducer applies canonical projection without
  reclaiming tab/stage data or clearing unrelated pending/error state. Basic late
  read/navigation cases pass. **Full authority/generation/race acceptance is 4.4.**
- Existing package-control test client now implements the narrow API boundary;
  exact approval identity and HTTP 409 replacement-conflict assertions are retained.

## Next-task risks and exact seams

**Observed unfinished behavior:** `RenderTab.canStart` in
[`App.tsx`](../../../../src/frontend/App.tsx) still accepts old normalized ready status
plus no active attempt/recovery. It does not yet revoke Start on pending/error or
compare exact current package/approval/preflight identities. `readRenderStageData`
also drops raw preflight package evidence in its normalized view.

**Do not confuse feedback ownership with authority:** hook `owns()` allows origin
or saved identity, and absent readable identity, to retain truthful acknowledgment.
Retained evidence and saved approval must never unlock Start.

Actual `ShellRenderPreflightDto` aliases `RenderPreflightResult`; its optional
`renderPackage: RenderPackagePreflightSummary` extends execution input and carries
project/package/version/hash and **approvalId**. Available workflow approval is the
**ApprovalRecord itself**, with approvalId/artifactVersion/artifactHash. Some existing
UI fixtures use underspecified ready preflight or nested approval wrappers. Expand
fixtures to real authority contracts; do not let their omissions weaken new guards.

Source-audit targets, **not executed failure claims**: hook/read generations versus
generic `refreshWorkflow`/stage loading/polling; reducer publication currently has
project/task checks without a unified request generation; local import recovery
feedback uses project/task ref checks before hook completion. Exercise mutation,
retry and dashboard late success/failure after project/task/package/navigation or
newer request changes, including newer busy/error ownership. Precise targets are
in the linked [handoff assessment](phase-2.md#task-boundary-handoff-after-43).

## Focused verification to rerun on resume

```bash
npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts tests/19_fix-render-package-handoff-selection/frontend-package-mutation-recovery.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx --maxWorkers=1
```

Handoff rerun: **6 files / 74 tests passed**, 6.99 s. Last complete frontend check:
`npm test -- tests/*/*.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts --maxWorkers=1`
→ **45 files / 276 tests passed**, 98.60 s; `npm run build` passed. No source changed
after those final checks. Nine act warnings are confined to existing discovery
tests; package tests emit none. [Exact task proof](phase-2.md#task-43),
[handoff proof](phase-2.md#task-boundary-handoff-after-43).
This is **not** a Phase 2/full-repository/final gate. Retain
`npm test -- --maxWorkers=1` and `npm run build` for the required final gate.

## Required context

- Complete [tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md)
  and change specs: [shell](../specs/local-frontend-backend-shell/spec.md),
  [renderer](../specs/storyboard-renderer-output/spec.md),
  [package](../specs/render-package-lifecycle/spec.md).
- Complete shipped [shell](../../../specs/local-frontend-backend-shell/spec.md),
  [renderer](../../../specs/storyboard-renderer-output/spec.md),
  [package](../../../specs/render-package-lifecycle/spec.md) for 4.4; shipped
  [numeric](../../../specs/numeric-speech-normalization/spec.md) before dependent numeric
  or representative-backend work, preserving Phase 1 authority semantics.
- [Phase 2 interface approval](phase-2.md#approved-scope-and-interfaces),
  [4.2 interfaces/ownership](phase-2.md#task-42),
  [4.3 interfaces/scenario map](phase-2.md#task-43),
  [current boundary/audit targets](phase-2.md#task-boundary-handoff-after-43).
- [Phase 1 public contract sweep](phase-1.md#phase-1-public-surface-sweep)
  and [approved backend DTO/worker contract](phase-1.md#task-32-interface-checkpoint--approved).
  Reuse their read-only worker, deadline/cleanup and launch invariants below.
  Do not bulk-load superseded handoffs or repeated historical test logs.
- Current [`use-package-action.ts`](../../../../src/frontend/use-package-action.ts),
  [`app-state.ts`](../../../../src/frontend/app-state.ts),
  [`package-evidence-panel.tsx`](../../../../src/frontend/package-evidence-panel.tsx),
  [`production-workflow-presentation.ts`](../../../../src/frontend/production-workflow-presentation.ts),
  and App context/generic refresh, RenderTab, package controls and render-data parser.
  Cross-check typed API/DTO and actual render-package/approval shapes as consumed;
  [new mounted cases](../../../../tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx)
  plus the focused legacy selection/conflict/reconciliation tests anchor behavior.
- [Local ledger](../integration-ledger.md); [project index/active](../../../../planning/integration-ledger.md)
  PIL-62–64; [archive](../../../../planning/integration-ledger-closed.md) PIL-15/17/60/61
  only for relied-on historical contracts. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Backend and preservation invariants

- **15,000 ms** inspection/workflow budget; discovery **min(5,000 ms, remaining)**;
  render/output policies unchanged. Response deadline is not actual cleanup.
  Renderer admission stays per project through worker exit/root/uncancellable I/O
  settlement; workflow admission is per project/resource/task. No completed cache.
- Preserve both fresh domain passes, actual member/source/document rereads,
  compact numeric authority with independent raw/envelope checks, activation
  barriers, exact approval binding, and fresh enqueue/immediate pre-command checks.
- Workers remain strictly read-only/provider-free. Pending narration recovery
  blocks before writes; ordinary narration owns repair. Auxiliary reads cannot
  initialize/reconcile/execute providers/tools/assessments/download or import startup.
  Full workflow preflight is domain-only/forced blocked; narrow/direct/Start run
  full checks. Optional domain-evidence absence is not a missing-package verdict.
- `GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`
  returns projectId, packageHandoffs, packageHandoff, packagePreview, packageReadiness,
  packageApproval, render. Workflow resources use **state/value**, nested render
  resources **state/data**, both `available | blocked | empty | unavailable`.
  Named inspection busy/timeout/cancel/check failure is read-only retry, not authoring
  failure. Existing domain blocked/empty results retain their genuine recovery.
- Shutdown permanently stops service instances; create fresh graphs for restarted
  fixtures. Preserve canonical dashboard projection and known missing-package versus
  transient unavailable/stale precedence. No new config/dependency/persisted schema.
- **Do not mutate/import/approve/regenerate or render** live
  `/mnt/e/Video_Projects/story-of-jesus`. Preserve captured roots
  `/tmp/render-readiness-captured/workspace/story-of-jesus` and
  `/tmp/readiness-baseline-2/workspace/story-of-jesus`; consult
  [preservation baseline](preservation-baseline.json) before recapture.
  No live/captured work, render or new download was performed in 4.1–4.3.

## Integration status and remaining owners

Project **53 Closed / 3 Deferred / 6 In progress / 2 Open** (64 IDs); local
**3 In progress**. No Closed/Deferred transition. No formal blocking change;
other Deferred/acoustic owners unchanged.
- **ICL-1/PIL-62:** 5.1 successful-ready measurement/performance follow-up;
  5.3–5.4 final regression/preservation/authority audit. Original copied graph
  ~185 s, overlap ~365 s; controlled package passes reduced four to two, timeline
  calls to two. **Representative successful-ready under ten seconds is unproven**;
  bounded timeout is not performance acceptance. Actual backend was inaccessible
  in baseline; parent I/O can outlive response and retain admission.
- **ICL-2/PIL-63:** 4.1–4.3 are verified UI boundaries; **4.4** matching Start/
  complete race guards, **4.5** default HTTP/client/projection/browser acceptance,
  **5.3–5.4** final audit remain. No whole frontend/runtime closure claimed.
- **ICL-3/PIL-64:** **5.2** effective budgets/busy/check failure/retry/diagnostic
  docs and existing tool/storage first-use setup; **5.3–5.4** final configuration
  audit. Existing tool/worker cleanup proof remains Phase 1; no new env/key/model.
  Eight opt-in render/browser/creative tests from the Phase 1 gate remain unrun.

**History:** prior completed Phase 1 handoff is safely
[archived](phase-1.md#superseded-phase-1-completed-handoff).
**Resume:** clear context → `$openspec-apply-change render-readiness-timeout`.
Resume **4.4** after incomplete-phase cross-check/focused rerun; stop after that
completed task for the user's continue-or-handoff decision.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

## Section 4 handoff verification

User explicitly selected **“create the handoffs”** after the completed Section 4
checkpoint. This is a user-selected incomplete-Phase-2 section handoff, not a
Phase 2/final gate: **19/23 overall, Phase 2 5/9**, Section 4 all five tasks done,
Section 5 all four pending, exact next task **5.1**. No Section 5 work was started.
Recommendation and context/workload/recoverability factors are recorded in
[the assessment](#section-4-continuation-assessment).

Focused handoff command:
`npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
→ **exit 0, 1 file / 140 tests passed**, no skips, **7.64 s**; supplemental
`/tmp/readiness-section4-handoff-focus.log`. No production/test source changed
since task 4.5's final **45 files / 375 frontend tests**, final `npm run build`,
and **11-check default browser smoke**. Handoff edits are documentation only;
final task proof and browser report remain authoritative. Final repository check
`npm test -- --maxWorkers=1` and build remain required at 5.3/final gate.

Current branch `render-readiness-timeout`, publication-time HEAD `45ee884`.
Preserve all uncommitted 4.4/4.5 changes, plus untracked manual browser harness
and durable JSON report. No commit or new browser/backend/project operation was
created for this handoff. Existing live/captured workload was not measured or
changed. Baseline metadata was inspected for accurate resume pointers only.

Project index still has **64 unique IDs: 53 Closed / 3 Deferred / 6 In progress /
2 Open**; local **3 In progress**. PIL-62–64/ICL-1–3 reciprocal statuses and proof
links are reconciled. No closure/deferral/archive transition. Final configuration
and performance owners remain the exact Section 5 tasks named in the current
handoff and ledgers; other acoustic and Deferred owners remain unchanged.

The previous complete 4.3 handoff is preserved under
[historical checkpoint](#superseded-task-43-handoff-after-section-4), with historical
markers and relative links rebased. Reversing only those transformations compares
byte-for-byte with the old handoff (13,190 bytes); its SHA-256 is recorded with the
archive copy. A temporary original recovery copy is supplemental at
`/tmp/readiness-section4-prior-handoff.md`.

The new `handoff.md.next` is published only after auditing progress/next task,
branch/build continuity, code contracts, all scoped file/anchor links, reciprocal
ledgers, browser report, predecessor preservation and the single active marker.

Publication checks passed on both `handoff.md.next` and the atomically replaced
`handoff.md`: 19/23 and Phase 2 5/9 counts, next 5.1, 64 unique project index IDs,
reciprocal PIL-62–64/ICL statuses, **123 scoped file/anchor links**, actual source
contracts/build continuity, the passing 11-check runtime report, one active
mid-phase marker and complete prior-handoff reverse-transform SHA-256 equality.
`openspec validate render-readiness-timeout --strict` and `git diff --check` pass;
CLI confirms 19 complete / four remaining / next 5.1. The temporary sibling no
longer exists. New handoff is the single authoritative incomplete-phase resume
source. No source/test changes or Section 5 work occurred during publication.
