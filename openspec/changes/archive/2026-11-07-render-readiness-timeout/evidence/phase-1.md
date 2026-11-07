# Phase 1 — measured and bounded readiness

## Phase gate

**PASS — Phase 1 Sections 1–3, all 14 tasks complete; 14/23 overall.**
Task 3.4 verification is complete after the two test-only corrections documented
below. User authorization to proceed retained; no next-phase work was started.
Final source/test tree: accepted HEAD `76f8e2c` plus task-3.3 public contract
tests and task-3.4 fixture/assertion corrections. All source/test edits preceded
the final full run; later edits are evidence, ledger, task state and handoff only.

Executed gate, Node **v22.19.0**, Linux x64, one worker:
- `npm test -- --maxWorkers=1` → **exit 0, 426 files / 3,215 tests passed**,
  six opt-in files / eight tests skipped (432 files / 3,223 cases), **791.91 s**.
  Outside sandbox for the documented loopback/process-output constraints.
  Supplemental log `/tmp/readiness-phase1-final.log`.
- `npm run build` → **exit 0**, `tsc --noEmit`, on this same final test/source
  tree, after both test corrections. Supplemental `/tmp/readiness-phase1-build.log`.
- Both older assumptions are corrected without production edits: the default
  request-runtime file passes all four cases with a fresh service graph after
  shutdown; the handoff-selection file passes all six cases while retaining
  typed not-found rejection and checking the independently started exact-scope
  status read. Earlier failed/interrupted runs below remain historical failures.

Task/scenario closure map:
- 1.1–1.4: baseline identities/preservation, correlated nested measurements and
  measured worker/narrow-route selection remain in their original proof sections.
  Measured baseline graph ~184,970 ms; overlap ~365,414/365,340 ms; four package /
  five timeline / 30 compact numeric validations per graph; tools ~1.1 s maximum.
  CPU samples identify numeric binding hashing (~67 s), GC (~22 s) and retained
  activation/journal/read overhead. Actual backend was unreachable; copied ext4
  workload is not live 9p performance. No baseline caller-visible ready result
  was obtained from the deliberately abandoned response.
- 2.1–2.2: final full run includes all **16** authority cases, actual-byte/source/
  approval/package/activation rejection, independent calls and two complete
  member validations per successful controlled inspection rather than four.
  Production upstream/renderer fixture uses two timeline validations total.
  Real-workload numeric counts and current successful-ready latency remain 5.1.
- 2.3–2.5: **23** deadline/settlement, **seven** worker, **12** discovery and
  **ten** admission cases pass, proving dispatched deadlines during worker CPU,
  strict read-only pending-recovery handling, real Linux child kill/reap,
  cancellation, project isolation, cleanup ownership, fresh retry and no cache.
  Windows process-tree behavior is not proved by these Linux fixtures.
- 2.6: **30** launch freshness cases pass with actual-file authority, independent
  enqueue and immediate pre-command validation, no command on stale inputs and
  historical fixture byte preservation. Default runtime/package-start suites
  retain startup/queue/command reachability with disposable execution boundaries.
- 3.1–3.3: **11** default startup/HTTP/client/signal cleanup cases, **13** workflow
  cases and **56** partial-route/client cases pass; all **182** change-local tests
  pass. The narrow route is registered and typed, full workflow has independently
  bounded resources, read-only auxiliaries and domain-only inspection, and all
  sibling/task/authority/cancellation cases retain their documented scope.
- Canonical/quality projection, persisted restart, compact numeric/history/raw-
  envelope/activation regressions and all **32** canonical-tail placement cases
  pass in the full gate. Required existing producer, speech/pacing and mounted
  frontend regressions pass. No watchdog or authority assertion was relaxed.

Integration/configuration/public-surface audit: the complete
[mandatory sweep](#phase-1-public-surface-sweep) is required next-phase context.
It records every introduced/consumed discriminant, exact registration/signature,
design elaboration, public/startup/config surface, configuration recovery/setup
owner and honest completion level. The enum audit confirms all 45 render issue
codes, ten attempt statuses and five inspection tools are recorded. No formal
blocked-by change; no newly unexposed consumed interface, operator dependency,
credential, provider/model/port/env setting, migration or deployment change.

Current obligations remain project **53 Closed / 3 Deferred / 5 In progress /
3 Open** (64 IDs), local **2 In progress / 1 Open**. No Closed/Deferred transition:
ICL-1/PIL-62 carries representative successful-ready target/performance follow-up
to **5.1**, regression/preservation/final audit to **5.3–5.4**; ICL-2/PIL-63 carries
UI acknowledgment/read-only retry/race/gating acceptance to **4.1–4.5/5.3–5.4**;
ICL-3/PIL-64 carries effective-budget/setup/diagnostic docs to **5.2**, final
configuration/preservation audit to **5.3–5.4**. No completed backend task retains
an unwired runtime owner. Other active/Deferred owners are unchanged.

Residual acceptance: the 15,000 ms bounded-failure and 5,000 ms discovery policies
are verified; they are not proof of under-ten-second successful readiness on the
approved workload. Parent uncancellable I/O can outlive a response and retains
admission until settlement. No broader pure numeric reuse or completed cache was
added. Full project opening remains outside this optimization's scope. The final
persisted workflow integration took 17,559 ms under its existing 20,000 ms limit;
that fixture timing is not representative successful-ready evidence.

No live/captured approved workload was accessed or mutated during tasks 3.1–3.4,
and no live render was started. All new runtime proof uses disposable roots and
owned process fixtures. Full gate's eight opt-in tests remain explicitly unrun;
no real-render, real-model or whole-change acceptance is inferred. No application
server/PID/log artifact was created outside those tests. Changes remain uncommitted.

Artifact/publication checks: `openspec validate render-readiness-timeout --strict`
and `git diff --check` pass after removing two trailing blank EOF lines from the
compacted ledgers. `python3 /tmp/audit-render-readiness-phase1.py 14
openspec/changes/render-readiness-timeout/handoff.md.next` passes: all 64 unique
project records match index title/status/location, all three reciprocal ICL/PIL
records agree, **59** scoped ledger/handoff file/anchor links resolve, and task
counts agree at 14/23. The separate enum audit verifies all 45 issue codes,
ten attempt statuses and five inspection tools are represented. New-file
whitespace, single active phase marker and unchanged build command are checked.
CLI apply reports **14 complete / nine remaining**, state `ready`, next **4.1**.

The previous handoff is preserved once under
[historical task-3.2 checkpoint](#superseded-handoff-during-task-32--phase-1-gate).
Its link/marker transformation was reversed and compared equal to the original
before replacement. The checked sibling handoff replaces `handoff.md` atomically,
then the same ledger/link/count audit is rerun against the published file.
Required context includes the full sweep, exact backend contracts, worker safety,
complete specs, remaining ownership and live/captured-workload preservation.
No Phase 2 task is started; the completed-phase protocol requires context clear
before resuming task 4.1. This is a Phase 1 handoff, not whole-change completion.

## Task 3.4

User selected **continue** after task 3.3. Classification: **verification** —
runs the required backend/repository gates and records the Phase 1 handoff;
completion level **not runtime-facing**. No RED or new test: this task changes
no runtime behavior. If misclassified, the full repository suite, build and
public/startup/configuration sweep would expose regressions or missing wiring.
No new integration obligation; existing records retain exact Phase 2 owners.

The required full suite `npm test -- --maxWorkers=1` ran outside the sandbox
under the recorded loopback/child-output constraints. It exposed a reproducible
assertion regression in
`tests/23_repair-render-package-input-preparation/default-request-runtime.test.ts:94`,
“returns actionable missing preparation dependencies through the actual
route/client without allocating a task”. Expected the initial available
`packageHandoffs` collection; received `unavailable`, `inspection-cancelled`,
check `package-handoffs`, budget 15,000 ms, read-only retry. This is not a
sandbox failure or a successful gate. The full run was deliberately interrupted
with SIGINT to its identified Vitest PID **36598**, and returned **exit 130**;
no complete suite count is claimed. Supplemental log `/tmp/readiness-phase1-full.log`.

Focused diagnosis:
`npm test -- tests/23_repair-render-package-input-preparation/default-request-runtime.test.ts -t 'returns actionable missing preparation dependencies' --maxWorkers=1`
→ **exit 1, one failed / three unselected**, 4.70 s, outside sandbox.
The exact cancellation failure reproduces independently of full-suite load.
Supplemental log `/tmp/readiness-phase1-gate-diagnosis.log`.

Source diagnosis: `helpers/default-project.ts`'s `serveWorkflow` closes its
current server, then constructs another server with the old runtime and a copy
of the old production-workflow methods. New Fastify `preClose` correctly invokes
`shutdownReads()` and renderer shutdown. Those closures cannot restart, so the
replacement server's reused workflow returns cancellation. This is a fixture
lifecycle mismatch against intentional permanent shutdown, not evidence that
production shutdown should be weakened. Proposed correction: reconstruct the
fixture runtime/workflow after closing the server, then apply its missing-
preparation mutation override to that fresh graph. Preserve the existing
exact handoff/preservation assertions and all watchdogs. At the initial pause,
no correction had been applied; the completed-phase protocol required that pause.

`npm run build` passed (exit 0, `tsc --noEmit`;
`/tmp/readiness-phase1-build.log`). **Task 3.4 remains unchecked, 13/23 overall
and Phase 1 13/14; no completed-phase handoff or phase gate is published.**
No implementation/test edits were made during task 3.4. Audit findings below
are retained for resumption, not a claim of closure. Task 3.3's 416-test affected
suite remains its subject-specific proof; it does not cover this test-23 case.
ICL-1/PIL-62 and ICL-3/PIL-64 remain In progress with this exact 3.4 gate owner;
ICL-2/PIL-63 stays Open for Phase 2. No status/ownership transition or new record.
The prior handoff remains historical; resume **3.4's fixture correction and gate**,
not its stale 3.2 instruction. Phase 2 is unstarted. The skill's
`references/phase-handoff.md` says: “A product/implementation failure → pause,
do not write a handoff note.”

### Task 3.4 fixture correction and rerun

After the diagnosis was explained, user authorized the recommended correction
(“Ok, do as you see best”). The small correction is **mechanical test-fixture
lifecycle work**: `serveWorkflow` closes the old server, constructs fresh default
dependencies, then merges only the supplied mutation overrides into the fresh
workflow. Its sole caller now supplies `createPackageRequest` rather than copying
the old workflow's stopped methods. No production behavior or public contract
changed; no assertion or timeout was weakened. Skipped-RED risk is protected
by the already-reproduced failing public route/client case and the complete
existing four-case file; no new test is needed for this fixture correction.

`npm test -- tests/23_repair-render-package-input-preparation/default-request-runtime.test.ts --maxWorkers=1`
→ **exit 0, one file / four tests passed**, 19.20 s, outside sandbox. The failing
case now passes while preserving exact handoff equality, no-task allocation and
project-tree preservation. Supplemental log `/tmp/readiness-phase1-fixture-fix.log`.
`npm run build` → **exit 0**, `tsc --noEmit`, after the fixture correction.
The replacement full gate uses the unchanged command
`npm test -- --maxWorkers=1`, supplemental log
`/tmp/readiness-phase1-full-fixed.log`. It supersedes the interrupted run only
when completed successfully. No completed phase is claimed while it is pending.

### Task 3.4 selection contract alignment and final rerun

The first complete rerun finished **exit 1**, **425 files / 3,214 tests passed,
one file/test failed**, six opt-in files / eight tests skipped (432 files /
3,223 cases), 785.10 s. The sole failure was the old
`production-workflow-handoff-selection.test.ts:114` expectation that status is
never read for an explicitly missing selected task. Its authoritative collection
and typed `package-handoff-task-not-found` result assertions **passed**; the
read count failed because task 3.2 deliberately starts explicit selected-task
status independently of collection discovery. This is the already-approved
independent-resource contract, not a newly discovered product-design choice.
The prior fixture correction's complete four-case file passed inside this run.

Using the user's discretion to make the appropriate test correction, aligned
the old implementation-order assertion with the approved contract: require
exactly one project/task-scoped read, while retaining all collection-selection
and blocked/not-found response assertions unchanged. No caller can obtain the
invalid selection's returned status from this response. No production source,
timeout or domain validity rule changed. Classification: **contract test
alignment**; no artificial behavior RED or additional interface approval needed.
The existing failed assertion is recorded as a real gate failure, not infrastructure.

`npm test -- tests/19_fix-render-package-handoff-selection/production-workflow-handoff-selection.test.ts tests/34_render-readiness-timeout/workflow-readiness.test.ts --maxWorkers=1`
→ **exit 0, two files / 19 tests passed**, 2.60 s, including independent selected
status when discovery stalls and authoritative rejection when discovery succeeds.
Supplemental log `/tmp/readiness-phase1-selection-fix.log`.
`npm run build` → **exit 0**, `tsc --noEmit`, after both test-only corrections.
Final full gate uses `npm test -- --maxWorkers=1`, supplemental log
`/tmp/readiness-phase1-final.log`; do not claim a passed gate until it completes.

## Phase 1 public-surface sweep

Task 3.4 audit, source at accepted HEAD `76f8e2c` plus the task-3.3 regression
tests. Scope was reconstructed from `git diff 01ba539..HEAD --name-only -- src`,
current worktree, proposal/design/specs and all task proofs; it is not limited
to this session's test edits. Later phases must retain the contracts below.
The sweep excludes helper implementation details enforced by existing tests or
the build, while retaining lifecycle/authority conventions a future extension
could silently violate. No next-phase UI implementation was begun.

### Complete discriminants and exact consumer contracts

- `src/production-workflow/production-workflow-service.ts:51`:
  `ProductionWorkflowResource<T>.state` is exactly `available | blocked | empty |
  unavailable`. Available has `value:T`; blocked has `issues` and optional
  `value`; empty has `message`; unavailable has `code:string`, `message`, optional
  `check`, `elapsedMs`, `budgetMs`, `recovery:"retry-readiness-check"`. Code is an
  **open string**, not an exhaustive inspection-only enum. Never treat blocked
  prior evidence or unavailable evidence as current authority.
- `src/shared/shell-contracts.ts:720`: nested render resources instead use
  `state: available | blocked | empty | unavailable` and **`data`**, not `value`,
  on the first three branches. Unavailable has code/message and the same optional
  inspection metadata. `ShellRenderSubreadUnavailableCode` has the complete set
  `renderer-unavailable | render-subread-failed | inspection-timeout |
  inspection-busy | inspection-cancelled | inspection-check-failed`.
- `src/render/render-inspection.ts:8`: `RenderPackageInspectionResult` always has
  `preflight`, with optional `packageReadiness` and `packageApproval`. Absence
  means no separately authoritative domain evidence; it does not mean package or
  approval is missing. Public direct `readPreflight` strips internal
  `packageInspection`. Preflight `status` remains exactly `ready | blocked`.
  Timeouts/busy/cancellation/errors are blocked domain results, often HTTP 200.
- `src/render/index.ts:99`: the full `renderIssueCodes` value set is
  `inspection-timeout`, `inspection-check-failed`, `inspection-cancelled`,
  `inspection-busy`, `malformed-storyboard`, `missing-timing`, `overlapping-timing`,
  `missing-production-timeline`, `stale-production-timeline`,
  `malformed-production-timeline`, `missing-visual-materialization`,
  `stale-visual-materialization`, `invalid-visual-materialization`,
  `unsupported-visual`, `missing-media-reference`, `missing-storyboard-approval`,
  `stale-storyboard-approval`, `invalid-storyboard-approval`,
  `superseded-storyboard-approval`, `missing-render-package`, `stale-render-package`,
  `invalid-render-package`, `missing-render-package-member`,
  `changed-render-package-member`, `unsafe-render-package-member`,
  `stale-render-package-upstream`, `missing-render-package-approval`,
  `stale-render-package-approval`, `invalidated-render-package-approval`,
  `superseded-render-package-approval`, `missing-asset`, `invalid-asset-reference`,
  `rights-warning`, `missing-narration`, `missing-subtitle`, `tool-unavailable`,
  `browser-unavailable`, `ffmpeg-unavailable`, `ffprobe-unavailable`,
  `insufficient-disk-space`, `composition-failed`, `hyperframes-render-failed`,
  `output-integrity-failed`, `corrupt-render-attempt`, `render-attempt-interrupted`.
  Severity is `blocking | warning`. New inspection fields on `RenderIssue`
  (`src/render/index.ts:289`) are optional check/budgetMs/elapsedMs and the only
  inspection recovery literal `retry-readiness-check`; preserve domain recovery.
- `ProductionPackageHandoffSelection` (`production-workflow-service.ts:63`) is
  `none | explicit | recommended`; the latter two carry `taskId`. Collection
  has tasks/issues/selection. `RenderPackageReadinessResult` remains `ready |
  stale | blocked`, with required/optional evidence differing by branch
  (`src/render-package/index.ts:599`). `RenderPackageStateResult` is `missing |
  active | failed`; approval read statuses remain `current | missing | stale |
  invalidated | superseded`; `ReadApprovalResult` additionally has `not-found |
  dependency-missing | dependency-failed`
  (`src/approvals/approval-workflow-service.ts:187`). Preserve those domain
  unions rather than mapping inspection failure to authoring failure.
- `WorkflowReadFailure` (`src/production-workflow/bounded-workflow-reads.ts:4`)
  has state `unavailable`, exactly `inspection-timeout | inspection-busy |
  inspection-cancelled | inspection-check-failed`, and recovery
  `retry-readiness-check`. Tool runner failure reason is `timeout | cancelled`
  (`src/render/node-tool-discovery.ts:10`). Diagnostic event is `started |
  settled`, optional outcome `fulfilled | rejected`
  (`src/diagnostics/read-inspection.ts:9`). These are independent axes.
- `inspectionTools` (`src/render/render-inspection.ts:36`) is exactly
  `hyperframes | browser | ffmpeg | ffprobe | disk`; browser availability metadata
  uses `hyperframes-browser`. Tool availability remains `available | unavailable |
  unknown`. Attempt statuses remain `none | queued | preparing | rendering |
  inspecting | promoting | succeeded | failed | cancelled | blocked`; active
  states are `queued | preparing | rendering | inspecting | promoting`.

### Registration, signatures and cross-phase conventions

- `src/backend/server.ts:160`: additive
  `GET /api/projects/:projectId/production-workflow/package-readiness`, optional
  `packageTaskId` query. DTO alias `ShellProductionPackageReadinessDto`
  (`src/shared/shell-contracts.ts:1012`) resolves to
  `ProductionPackageReadinessReadModel` (`production-workflow-service.ts:93`):
  `projectId`, `packageHandoffs`, `packageHandoff`, `packagePreview`,
  `packageReadiness`, `packageApproval`, `render`. Render nests the existing
  `preflight`, `attempt`, `logs`, `outputs` model. No request/quality/dashboard
  work is required on the narrow route.
- `src/frontend/api-client.ts:208,387`:
  `readProductionPackageReadiness(projectId, packageTaskId?, {signal?}?)` returns
  that DTO and encodes both identities. `readRenderPreflight(projectId,
  {signal?}?)` and `readRenderStage(projectId,{signal?}?)` preserve old calls.
  Existing full `readProductionWorkflow(projectId,packageTaskId?)` remains.
  Phase 2 must use the narrow read without awaiting `openProject`, keep full
  dashboard reconciliation independently owned, and never repeat mutations
  because a read returned busy/timeout/error. Frontend state changes remain 4.1–4.5.
- `src/render/storyboard-renderer-service.ts:401` exposes
  `shutdownInspections()` and `readPackageInspection({projectId,signal?},
  {domainOnly?}?)`; `ProductionWorkflowService` exposes `shutdownReads()` and
  `readPackageReadiness({projectId,packageTaskId?,signal?})` at lines 151–152.
  Default startup configuration is trusted composition data, never HTTP input.
  Full workflow alone requests domain-only inspection; direct/narrow/Start
  require environment checks. Domain-only results cannot enable Start.
- Default worker installation: `src/backend/start.ts:454,467,529`,
  `src/render/production-render-runtime.ts:156`; `inspectionExecutor:null` is an
  explicit injected-graph opt-out, not an operator flag. Default paths use
  terminable workers. Fastify `preClose` (`server.ts:138`) drains workflow and
  renderer reads; application SIGTERM/SIGINT (`start.ts:609`) uses server close.
  Socket signals propagate on both workflow and direct/aggregate render routes.
- Policy constants: `renderInspectionBudgetMs = 15_000`
  (`src/render/render-inspection.ts:18`); `toolDiscoveryBudgetMs = 5_000`
  (`src/render/node-tool-discovery.ts:5`). Discovery receives
  `min(5_000, remainingMs)` and AbortSignal. Shared workflow budget starts before
  nested renderer inspection: its timeout may name `package-inspection`, while
  direct/aggregate preflight names nested checks. Setup failures retain their
  domain/tool guidance; expiry/busy is inspection retry, not regeneration.
- Response publication is separate from actual settlement. Renderer admission
  remains occupied through worker stop/exit, root result and uncancellable parent
  reads. Workflow admission is per project/resource/selected task through actual
  read settlement. Unconfirmed cleanup retains occupancy; shutdown must not claim
  clean exit. No completed cache, cross-request authority or preflight context
  may authorize enqueue or immediate command launch.
- Preserve two fresh authority passes, actual member/source/document reads,
  activation transaction stamps, independent raw/persisted timing acceptance and
  exact approval binding. Internally owned private service keys reuse only
  equivalent work within a pass. These conventions are not permission for a
  broader cache. No public package/numeric operation is removed or bypassed.
- Terminable workers are strictly read-only/provider-free. Pending narration
  recovery blocks before write leases; ordinary domain operations retain repair
  ownership. Auxiliaries inspect registry and durable outputs rather than
  initialize/reconcile them, never construct backend/provider execution, execute
  assessments/tools, or download assets. Quality resources remain one bounded
  group; individual report/frames/review independence within that group is not
  claimed. Canonical missing-package versus transient unavailable precedence
  preserves explicit stale-package priority (`src/backend/workflow-projection.ts:176`).

### Design divergence and dependency/configuration audit

The measured design's worker and additive-route selections were implemented.
Concrete elaborations beyond the initial prose: retain existing blocked preflight
instead of a new top-level unavailable status; add separate optional domain
evidence internally for unapproved packages; use a shared workflow budget and
read-only auxiliary workers; add domain-only full-workflow inspection to avoid
new tool fan-out on dashboard reads; preserve known missing-package projection
without suppressing explicit stale evidence. The exact DTO/worker extension was
[approved](#task-32-interface-checkpoint--approved); these elaborations preserve
its scope. No persisted schema migration or new operator setting was introduced.
Synchronous isolation proves timer dispatch/cleanup, not faster successful reads.

No declared blocked-by change. Consumed shipped package readiness/state/metadata/
execution, approval, timeline/numeric, renderer attempt/log/output and shell
route/projection interfaces remain independently callable; no relevant consumed
capability is newly unexposed or ownerless. Internal operation/worker helpers
are not added to `src/index.ts`. Existing command registrations remain unchanged.
No new provider registry, migration, deployment, credential, flag or env schema.

Dependency/configuration resweep:
- Existing Node >=22, installed tsx and trusted repository/workspace roots:
  README setup and `.nvmrc`/package manifest cover installation; loader/worker
  startup failures return sanitized inspection failure. Real worker/startup
  and empty/missing-project checks pass in the executed suites.
- Repository-pinned HyperFrames, managed/configured Chrome (`CHROME_PATH`,
  `CHROME_BIN`), FFmpeg/FFprobe on PATH, readable/writable project storage and
  1,073,741,824-byte default disk threshold: existing actionable missing-tool,
  browser and disk tests pass. Findable setup is README Setup and launch →
  `docs/render-package.md#local-render-runtime-setup`. No required download or
  new key/provider/model/port was introduced. Render execution/output probing
  keep their independent policies. Real encoder smoke remains opt-in/unexecuted.
- Existing speech-edge paths/pacing/environment are serialized from startup;
  executable function overrides stay in parent. Inspection does not execute a
  model or manufacture valid acoustic evidence. Existing narration/acoustic
  setup and graceful recovery owners remain unchanged; no acoustic obligation
  PIL-45–49 is claimed closed by this change.
- Effective-budget/check/busy/read-only retry and diagnostic docs are explicitly
  still owned by **5.2**, final first-use/config/preservation resweep by **5.3–5.4**
  under ICL-3/PIL-64. Representative successful-ready target and residual cost
  measurement remain **5.1** under ICL-1/PIL-62. UI consumption is explicitly
  **4.1–4.5** under ICL-2/PIL-63. Those unresolved obligations do not contradict
  the completed backend runtime capability; no whole-change closure is claimed.

### Completion levels and carried obligations

- Tasks 1.1/1.3/1.4 are orientation/measurement/design, not runtime capabilities.
  Task 1.2's diagnostic boundary is installed through default startup and real
  worker/HTTP correlation in task 3.1; telemetry cannot alter validation results.
- Task 2.1's characterization evidence is now backed by task 2.2's passing
  authority contract. Tasks 2.2–2.6 originally claimed boundary implementation:
  operation-local current evidence, deadline scheduling, discovery cleanup,
  admission and fresh launch validation. Default factories/routes/lifecycle in
  3.1–3.2 consume those boundaries, and task 3.3 reruns authority/launch/tool
  matrices through public interfaces. Existing default backend runtime and
  package-start tests retain queue/launch reachability using disposable command
  boundaries; a real encoder or live render is not asserted or required here.
- Tasks 3.1/3.2 claim runtime capability only for default bounded backend reads,
  partial resources, typed HTTP/client and shutdown/disconnect reachability.
  Task 3.3 extends those public contracts. They do not claim frontend lifecycle,
  representative ready latency, or whole-change configuration closure. Task 3.4
  is verification with a mechanical fixture-lifetime correction, not new runtime
  behavior. Its full gate remains the final prerequisite for phase handoff.
- ICL-1/PIL-62 stays In progress for same-workload successful-ready measurements
  and any required performance follow-up (5.1), final preservation and current
  regression/authority audit (5.3–5.4). ICL-2/PIL-63 stays Open for 4.1–4.5 and
  5.3–5.4. ICL-3/PIL-64 stays In progress for budget/setup/diagnostic docs (5.2)
  and final first-use/configuration/preservation audit (5.3–5.4). All remaining
  work has an exact in-change owner; no boundary-only task is left unwired.
- Relevant historical PIL-15/17/60/61 remain indexed Closed for their shipped
  runtime/lifecycle/numeric/discovery scope, not a new latency SLA. Their relevant
  regression surfaces are included in the required full run. Existing Deferred
  PIL-6/36/37 and active acoustic PIL-45–49 retain their original owners; this
  change does not consume their missing functionality or alter their statuses.
  No Closed/Deferred transition is proposed, so no archive move is warranted.

## Task 3.3

User selected **continue** after task 3.2. Same approved Phase 1/Section 3,
interfaces, test directory and `npm run build` decision. Classification:
**contract** — extends executable public route/client and authority regression
contracts without changing runtime behavior. Completion level: **runtime
capability**, limited to the already-wired backend contracts under test; UI and
representative ready latency remain Phase 2. No implementation or new interface
was added. RED was not manufactured by deleting correct code: these families
were implemented and publicly RED-tested in tasks 2.2–3.2. Skipped-RED risk:
if this classification were wrong, the new typed HTTP/client timeout/error,
isolation or real-byte tests would expose the missing behavior and require
reclassification before a source fix. This run required no source fix.

Added **58** public acceptance cases:
- `partial-client-failures.test.ts`: **54** combinations, direct preflight,
  aggregate render and narrow readiness × package readiness/approval/execution/
  timeline/five tools × non-resolving or unexpected failure. Uses deferred
  promises and 14,999/15,000 fake-ms boundary checks, not elapsed speed assertions.
  Real Fastify route plus typed client preserves HTTP 200 domain failure,
  blocked/non-executable result, sanitized named failure and read-only retry.
  Aggregate/narrow paths retain prior output and readable logs; each failing
  dependency is invoked once and all outstanding work is released for cleanup.
- Same file: **two** full/narrow workflow route/client admission cases. One
  project's stalled preview cannot block another project; a same-project busy
  response invokes no duplicate read. Expiry reports package-preview timeout,
  exact 15,000 ms budget/elapsed and retry. Admission remains busy until the
  original read settles; late data cannot modify the expired result, and two
  subsequent retries each execute fresh reads (four actual reads for six HTTP
  requests). All six responses are HTTP 200 with typed resource outcomes.
- `inspection-authority-characterization.test.ts`: **two** narrow HTTP/client
  actual-content cases through the real package service/persistence/member
  validator. Same-length VTT change under unchanged manifest identity, either
  during the last tool wait or after ready publication, yields the exact
  `changed-render-package-member` path with no executable package or ready
  readiness resource. Restoring the original bytes permits a fresh ready read,
  demonstrating that neither success nor failure was cached across requests.

Acceptance retained and rerun rather than duplicated:
- `inspection-deadline.test.ts` retains all nine pending/error boundaries,
  cancellation and partial domain/tool evidence. `workflow-readiness.test.ts`
  retains shared admission/late-ready rejection, unapproved package evidence,
  auxiliary worker CPU cancellation/exit and read-only preservation.
- `inspection-admission.test.ts` retains project isolation, no completed cache,
  cleanup ownership, duplicate Start and blocked Start retry behavior.
- `launch-freshness.test.ts` retains **30** fresh enqueue/pre-command scenarios;
  the authority suite now has **16** cases including actual bytes, replacements,
  approvals, upstream and completed activation. Existing package approval/start
  and member validation suites also pass.
- `discovery-cleanup.test.ts` retains **12** tool budget/cancellation/kill/reap,
  output and missing-binary cases; all **32** canonical-tail placement cases pass.
  Default worker, HTTP abort, startup signal and parent settlement cases pass.

Initial new-test corrections (no production change or old assertion weakened):
- First 54-case run: **45 passed / 9 failed** because narrow timeouts were
  incorrectly expected to name the nested dependency. The approved shared
  request deadline starts before renderer inspection and correctly names its
  unfinished `package-inspection` resource; direct/aggregate preflight keep the
  nested name. Corrected this new expectation only; named retry, non-ready and
  sibling evidence assertions remain. Subsequent 54 cases passed.
- Two admission cases initially counted seven HTTP requests but issued six;
  all behavioral/work-count assertions passed. Corrected the response-array
  count to six. Final affected run below includes that correction.

Final verification, Node **v22.19.0**, one worker:
- `npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime tests/18_surface-production-workflow-and-quality/production-workflow-facade.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-startup.test.ts tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts --maxWorkers=1`
  → **exit 0, 63 files / 416 tests passed**, one opt-in real-render file/test
  skipped (64 files / 417 cases), 31.74 s. Includes all **182** change-local
  tests. Outside sandbox for the recorded loopback/process-output restrictions;
  supplemental log `/tmp/readiness-task33-affected.log`.
- `npm run build` → **exit 0**, `tsc --noEmit`, final tests; supplemental log
  `/tmp/readiness-task33-build.log`. No source/test edit follows these passes.

Ledger delta: existing ICL-1/PIL-62 and ICL-3/PIL-64 remain **In progress** with
subject-specific expanded backend proof. Exact remaining owners: Phase 1 backend
gate/handoff **3.4**; frontend **4.1–4.5**; representative successful-ready
latency **5.1**; setup docs **5.2**; final regression/preservation/audit **5.3–5.4**.
ICL-2/PIL-63 remains Open. No new integration obligation, dependency, credential,
provider, model, environment variable, port, download or runtime configuration:
tests use existing injection/route/client boundaries and disposable `/tmp` roots.
No live or captured approved workload access/mutation/render; fixture hooks close
servers, drain reads and remove their roots. No completed-result cache added.

Boundary: **13/23 overall, Phase 1 13/14** after evidence/ledger/checkbox updates.
Task 3.4 is not started; this is not the Phase 1 gate. User's per-task choice
is pending; the existing handoff remains historical until replacement is chosen.

Final artifact audit: `openspec validate render-readiness-timeout --strict` and
`git diff --check` → **exit 0**. Inline `python3` index/ledger/task audit →
**exit 0**: all 64 unique project records agree with index title/status/location,
all three reciprocal local/project records agree and their file/anchor links
resolve. Counts remain project **53 Closed / 3 Deferred / 5 In progress / 3 Open**,
local **2 In progress / 1 Open**. CLI apply reports state `ready`, **13 complete /
10 remaining**. Changes remain uncommitted; no new handoff was created.

## Task 3.2

Resume on 2026-11-04: user explicitly accepted clean HEAD `76f8e2c`
(“Task 3.2 is partly done”), resolving the prior handoff's historical
`29fa0e3`/uncommitted-work description. User reaffirmed a blocking
continue-or-mid-phase-handoff choice after **every completed task**. Reused
the [approved contract](#task-32-interface-checkpoint--approved), Phase 1
Sections 1–3 scope, test directory `tests/34_render-readiness-timeout/` and
build command `npm run build`. No additional implementation approval required.

Classification: **behavior**; completion level: **runtime capability**, scoped
to bounded full-workflow resources and the additive narrow readiness route.
The [earlier public RED and implementation](#task-32-partial-implementation-and-requested-handoff)
belong to this same unfinished task and remain the RED evidence; correct code
was retained. This session reviewed and verified that implementation without
source or test edits. Behavior work retains public RED–GREEN–REFACTOR; this
resume does not manufacture another failing test for already implemented cases.

Contract/code review:
- Default startup installs the auxiliary worker from trusted serializable
  configuration. The narrow GET route and `readProductionPackageReadiness`
  client preserve selected task, optional cancellation and the approved DTO.
  Workflow `state/value` resources and nested render `state/data` resources
  retain their existing discriminants. No request, quality or dashboard fan-out
  occurs on this route; its inspection includes all five environment checks.
- Full workflow uses the same admitted domain inspection without environment
  discovery. Both fresh domain passes and final identity/activation barriers
  remain; domain-only preflight is forcibly blocked, with executable package
  evidence removed. Direct preflight, narrow inspection and Start still perform
  full checks; enqueue/immediate command launch do not consume old authority.
- One monotonic 15,000 ms request budget covers independently started resources.
  Explicit selected-task status starts before discovery completes; valid discovery
  still rejects an invalid explicit selection. Output discovery starts quality
  independently of package/request work. Quality's report/frames/review/assessment/
  comparison group is bounded as one auxiliary read; this does not assert that
  each member of that group can survive another member's stall.
- Resource/project/task admission tracks actual work settlement. Deadline or
  disconnect returns sanitized named failures, aborts supported work, and cannot
  publish late ready authority. Auxiliary cancellation awaits termination/exit;
  unconfirmed exit retains admission and rejects shutdown. Server `preClose`
  drains workflow reads alongside renderer shutdown. No completed-result cache.
- Auxiliary workers construct the provider-free read graph, use strict narration
  no-recovery policy, inspect rather than initialize the registry, and discover
  durable outputs without renderer reconciliation. No new read-side write or
  material contract change was found. Existing live/captured workloads were not
  accessed; all runtime proof uses disposable fixture roots and cleanup hooks.
- Canonical projection keeps a known missing-package blocker over transient
  inspection unavailability while explicit stale package evidence wins. Existing
  canonical route equality and persisted-restart assertions remain unchanged.

Acceptance map, all executed on this source:
- Shell **Workflow resource stalls after package success**: the 13 cases in
  `workflow-readiness.test.ts` prove the common deadline, independent durable
  resources, stalled discovery with available selected status, unrelated request
  stall with readable quality, per-resource admission/project isolation/fresh
  retry, and auxiliary CPU cancellation/actual exit. No package mutation occurs.
- **Preflight deadline preserves prior output**: `default-inspection-wiring.test.ts`
  plus the narrow workflow deadline case preserve independent route/client
  evidence and withhold package readiness/approval after timeout. Shared
  direct/narrow renderer admission starts one executor; late authority is ignored.
- **Readiness consumers share one validated inspection**: unapproved valid package
  exposes domain readiness from one graph, direct DTO stays unchanged; full route
  calls zero tools, subsequent narrow route calls each tool exactly once. Existing
  authority suite retains actual-byte, replacement/approval/activation rejection
  and fresh independent calls; launch suite retains all 30 freshness cases.
- Default startup/route/client case returns HTTP **200**, the distinct DTO,
  explicit task query encoding and the caller's AbortSignal; no request/quality
  fields are returned. Real default auxiliary reads preserve the disposable
  project's directory inventory and manifest bytes. Task 3.1's actual HTTP abort
  and application-signal cleanup cases also pass in the resume/affected runs.
- Canonical route/projection, persisted restart and quality projection regressions
  pass, along with all **32** canonical-tail placement cases. No watchdog or
  assertion was relaxed. Persisted integration took 18,294 ms under its existing
  20,000 ms limit: this remains close to its watchdog and proves no workload SLA.

Verification (Node **v22.19.0**, one worker):
- Required resume command:
  `npm test -- tests/34_render-readiness-timeout tests/18_surface-production-workflow-and-quality/production-workflow-facade.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-startup.test.ts tests/22_repair-workflow-progression-and-source-curation/workflow-projection.test.ts tests/25_surface-actionable-quality-review/quality-projection.test.ts --maxWorkers=1`
  → **exit 0, 14 files / 172 tests passed**, 16.34 s outside sandbox.
  The first sandboxed run had **6 failed / 166 passed**: loopback `listen EPERM`,
  child-output capture and output-cap timeout, consistent with recorded process
  restrictions. The unchanged escalated rerun passed. No product assertion,
  budget or code was changed to obtain the pass. Supplemental logs:
  `/tmp/readiness-resume32-focused.log`,
  `/tmp/readiness-resume32-focused-unrestricted.log`.
- Final affected command:
  `npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime tests/18_surface-production-workflow-and-quality tests/08_local-frontend-backend-shell tests/22_repair-workflow-progression-and-source-curation tests/25_surface-actionable-quality-review/quality-projection.test.ts tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts --maxWorkers=1`
  → **exit 0, 105 files / 595 tests passed**, two opt-in real-render/sample
  files/tests skipped (107 files / 597 cases), 91.59 s, outside sandbox.
  Supplemental log `/tmp/readiness-task32-affected.log`.
- `npm run build` → **exit 0**, `tsc --noEmit`; supplemental log
  `/tmp/readiness-task32-build.log`. No source/test change follows these checks.

Public surfaces reviewed: `ProductionWorkflowService.readPackageReadiness` and
`shutdownReads`; additive `ShellProductionPackageReadinessDto`, GET route and
typed client; additive failure metadata; renderer `readPackageInspection`;
default auxiliary/startup and server lifecycle wiring. Internal worker
`domainOnly` and auxiliary messages remain trusted implementation seams, with
no persisted schema, HTTP-supplied configuration or new operator option.

Dependency/ledger audit: no formal blocked-by change; no newly unexposed consumed
capability. Existing Node/tsx/workspace/tool prerequisites only; no new provider,
model, credential, env setting, port, download or dependency. Setup/budget docs
remain task 5.2. Project index/file/status audit covers all **64** IDs and agrees
with **53 Closed / 3 Deferred / 5 In progress / 3 Open**; local reciprocal records
agree at **2 In progress / 1 Open**. Relevant archive records PIL-15/17/60/61
were inspected without reopening historical closures. Old numeric-change links
resolve through `archive/2026-11-03-narration-timeline-fix-and-loading-performance/`.
ICL-1/PIL-62 and ICL-3/PIL-64 retain In progress with this subject-specific proof;
broader delayed/error/race coverage and backend gate remain 3.3–3.4, representative
successful-ready latency/setup/preservation/final audit remain 5.1–5.4.
ICL-2/PIL-63 stays Open for 4.1–4.5/5.3–5.4. No Closed/Deferred transition.

Task boundary after durable evidence/ledger/checkbox updates: **12/23 overall,
Phase 1 12/14**. Task 3.3 is not started. This is neither a phase nor final gate.
The prior handoff is retained as the old resume checkpoint until the user selects
a replacement; this section supersedes its partial-task/worktree claims.

Final artifact checks: `openspec validate render-readiness-timeout --strict`
and `git diff --check` → **exit 0**. Inline `python3` audit → **exit 0**:
64 unique index IDs match full-record title/status/location, all three scoped
reciprocal ICL/PIL links/statuses agree, and every Markdown file/anchor link in
those six records resolves (including exact archived-change fallback). Task
counts are 12 checked / 11 pending, with 3.3 and 3.4 still pending.
`openspec instructions apply --change render-readiness-timeout --json` confirms
**12 complete / 11 remaining**, state `ready`. This run leaves only evidence,
ledger and task-state edits uncommitted; no new handoff or commit was created.

## Task 3.2 partial implementation and requested handoff

**INCOMPLETE.** User requested a mid-phase handoff immediately because less than
10% of the five-hour usage window remains. This is a user-selected mid-task stop,
not Section 3 completion, a phase gate, or a completed task 3.2. After that request,
source work stopped except one narrow stale-projection precedence correction
required by the focused handoff check; its proof is recorded below. Task 3.1 remains the last completed task;
progress **11/23 overall, Phase 1 11/14**. Task 3.2 remains unchecked. Its
[interface approval](#task-32-interface-checkpoint--approved) remains valid on
resume; do not repeat the Phase 1/interface approval without a material change.

Public RED/scenario map, all in `tests/34_render-readiness-timeout/workflow-readiness.test.ts`:
- Initial **3/3 failed**: default narrow route 404, full aggregate remained pending
  after 15,000 fake ms, and renderer lacked `readPackageInspection`.
- Selected status versus stalled discovery **1 failed**: selection status waited
  behind discovery. Explicit status now starts independently; a completed valid
  collection still rejects an explicit non-package/missing task as before.
- Unconfirmed auxiliary cleanup **1 failed**: retry restarted work after rejected
  cleanup. `WorkflowCleanupUnconfirmed` now retains resource admission and makes
  shutdown report unconfirmed cleanup instead of claiming exit.
- Contradictory execution/timeline **2 failed**: new separate readiness fields
  still claimed ready. Domain-conflicted results now omit authoritative separate
  readiness/approval fields while preserving the preflight blocker.
- Unrelated stalled authoring request **1 failed**: quality started after waiting
  for package/request resources. It now starts as soon as technical-output
  discovery settles, independently of unrelated reads.
- Full aggregate discovery-work regression **1 failed**: full workflow introduced
  all five tool checks on dashboard reads. Added explicit internal domain-only
  inspection; full workflow invokes zero tools, narrow refresh checks each once.
  Domain-only results never expose ready preflight/executable package evidence.
- Passing family now has **13 cases**: above plus per-resource/project admission,
  fresh retry/no completed cache, late raw authority withheld after timeout,
  shared direct/narrow renderer admission, real auxiliary CPU-worker cancellation
  and awaited termination, default read-only auxiliary project preservation,
  default narrow route/typed client selection+signal forwarding, one shared
  15-second full-workflow budget, and unapproved valid package readiness without
  another package graph or a changed public direct-preflight DTO.

Current implementation/contracts to cross-check:
- `src/render/render-inspection.ts`: internal `RenderInspectionOutcome` optionally
  carries separate package readiness/approval; timeout/cancel/error drops them.
  `RenderInspectionExecutor.start` forwards trusted optional `domainOnly`.
- `storyboard-renderer-service.ts`: common `inspectPackage` owns the existing
  admission/result/settled path; public `readPreflight` strips internal evidence;
  `readPackageInspection` returns `{preflight, packageReadiness?, packageApproval?}`.
  Raw pass results with domain conflicts or final-pass/barrier failures cannot
  publish authoritative fields. Existing independent enqueue/launch guards remain.
- `readPackagePreflight(..., domainOnly)` preserves two fresh domain passes when
  initially ready and final activation/identity checks. Domain-only skips all
  tools, then forcibly returns blocked preflight with `environment-not-inspected`
  and no executable `renderPackage`. This mode is only requested by full workflow;
  direct preflight/Start/narrow refresh still require all environment checks.
- `bounded-workflow-reads.ts`: one 15,000 ms monotonic request budget, independent
  resource responses, resource/project/task admission retained through actual
  uncancellable reads or worker cleanup; no completed cache. Typed unavailable
  timeout/busy/cancel/check metadata and read-only retry. Unconfirmed worker exit
  retains admission; ordinary cancelled reads release only after settlement.
- Workflow service: additive `readPackageReadiness`, `shutdownReads`, optional
  policy and auxiliary boundaries. Durable preview/discovery/status start
  independently; one renderer inspection supplies readiness/approval/preflight.
  Full route preserves its previous shape and uses domain-only inspection;
  narrow route returns only project/handoff/preview/readiness/approval plus nested
  existing render-stage resources. Full request/quality resources are bounded
  and isolated, and do not delay each other's start after their own prerequisites.
- `node-workflow-resource.ts` / `production-workflow-read-worker.ts`: trusted tsx
  worker for full-workflow request/quality inspection; result/cancellation rejects
  only after termination/exit. Provider-free read graph, strict narration
  no-recovery policy, read-only registry inspection instead of ensure, durable
  output discovery instead of renderer reconciliation. No assessment execution,
  tool execution, initialization/preparation writes or backend startup in worker.
  `production-inspection-readers.ts` exposes the existing graph components to it.
- `backend/start.ts` reuses serializable inspection configuration and installs
  auxiliaries plus the existing render policy. Server `preClose` also drains
  workflow reads. Both workflow routes propagate socket cancellation. Shared DTO
  `ShellProductionPackageReadinessDto` and typed client method are additive;
  optional failure metadata and inspection failure codes preserve discriminants.
- Canonical projection: when preview authoritatively says no package, keep the
  known render blocker rather than replacing progression with a transient busy
  inspection's unavailable state. Existing route equality assertions are intact.

Verification history and current limitations:
- Initial affected command over tests 34/10/15/17/18, shell server/app and placement
  passed **93 files / 511 tests**, two opt-in real-render/sample files/tests skipped
  (95/513 total), 47.04 s. Historical: before later authority/projection/domain-only
  fixes; do not claim this as final-source regression proof.
- Broader addition of tests 22 and quality projection initially gave **5 failed /
  585 passed / 2 skipped** (106 files), 96.75 s. Five canonical projection equality
  failures alternated blocked/unavailable while no package existed; fixed known
  package-absence precedence without relaxing tests.
- Next focused run gave **2 failed / 20 passed**: persisted workflow exceeded its
  existing **20,000 ms** limit and ordered route workflow exceeded **30,000 ms**.
  Diagnosed new tool-discovery fan-out on full dashboard reads; corrected with
  domain-only inspection rather than increasing test timeouts.
- Final current-source correction command:
  `npm test -- tests/34_render-readiness-timeout/workflow-readiness.test.ts tests/22_repair-workflow-progression-and-source-curation/project-workflow-routes.test.ts tests/22_repair-workflow-progression-and-source-curation/persisted-workflow-integration.test.ts --maxWorkers=1`
  → **exit 0, three files / 23 tests passed**, 43.00 s; unchanged per-test limits.
  Persisted integration 17,848 ms remains close to its 20-second watchdog; this is
  not representative approved-project ready latency. Supplemental
  `/tmp/render-readiness-task32-projection-final.log`.
- Current-source `npm run build` → **exit 0**, `tsc --noEmit`, after domain-only
  input/result typing corrections. Earlier test optional-evidence accesses and
  generic callback inference errors were corrected; no budget/assertion relaxed.
- Final user-requested handoff focused run is recorded under
  [task 3.2 handoff verification](#task-32-handoff-verification). Broad affected
  and full repository/phase verification still remain; **do not check 3.2 yet**.

Remaining 3.2 work: inspect/reconcile this implementation with approved contracts,
especially internal domain-only mode, partial quality grouping and default
route/client/lifecycle behavior; run final affected regressions (including tests
22/25 projection, 34, 10/15/17/18 and shell), build and artifact/ledger audit on
the final source; complete task/scenario evidence before checking 3.2. Task 3.3
still owns its broader delayed/error/race suite work, 3.4 the Phase 1 gate/full
suite/handoff. No 3.3 tests or source work intentionally started.

No new external dependency, credential, env setting, provider/model, port or
download; only existing Node/tsx and trusted workspace/runtime configuration.
All worker/server/CPU/projection/route fixtures are disposable `/tmp` projects.
No live/captured approved workload read/mutation, no repeated live package action,
no live render and no commit. Task 3.1 and partial 3.2 changes are uncommitted
on accepted HEAD `29fa0e3b455210448c106c00a8648b2204fdce6a`; preserve them all.

## Task 3.2 handoff verification

User-selected early mid-task stop; **task 3.2 is unchecked**. Last source correction
preserves explicit stale package evidence even when preview is empty. The first
handoff check found that `workflow-projection.test.ts` expected stale/non-actionable
but received blocked/actionable (**1 failed / 171 passed**); removed only the
overbroad preview-absence guard from the explicit stale-value branch. Known
absence still overrides transient readiness unavailability. Existing test
assertions were retained, not relaxed.

Final focused command:
`npm test -- tests/34_render-readiness-timeout tests/18_surface-production-workflow-and-quality/production-workflow-facade.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-startup.test.ts tests/22_repair-workflow-progression-and-source-curation/workflow-projection.test.ts tests/25_surface-actionable-quality-review/quality-projection.test.ts --maxWorkers=1`
→ **exit 0, 14 files / 172 tests passed**, 17.11 s, outside sandbox for the
recorded process/loopback constraints. Includes all 124 task-local cases (the
prior 111 plus 13 new task-3.2 cases), default startup/route/client, authority,
worker/child cleanup, facade and canonical/quality projection checks. Supplemental
`/tmp/render-readiness-task32-handoff-final.log` is not the sole evidence.

Final `npm run build` → **exit 0** (`tsc --noEmit`) on the same source. No source
changes follow these passing checks. No whole-repository or phase gate is claimed.
The earlier three-file/23-test persisted integration pass precedes the final
one-line stale-value correction; rerun the complete affected set in the next
session before checking 3.2. The 511-test broad pass is historical only.

Project index/local statuses remain **53 Closed / 3 Deferred / 5 In progress /
3 Open**, 64 project IDs; local **2 In progress / 1 Open**. ICL-1/PIL-62 and
ICL-3/PIL-64 retain partial 3.2 plus 3.3–3.4/5.1–5.4 ownership; ICL-2/PIL-63 stays
Open for Phase 2. No status transition or unrelated owner change.

The complete predecessor is preserved under
[Superseded handoff after Section 2 — task 3.2 user stop](#superseded-handoff-after-section-2--task-32-user-stop).
Its content was verified reversible after only relative-link and historical-marker
transforms. The new `handoff.md.next` carries the current approval/progress/build,
worker/domain-only contracts, exact pending 3.2 verification, all preservation
constraints and the user request. Publish only after file/anchor, reciprocal
ledger/task/branch, strict OpenSpec and diff checks; record publication below.

## Task 3.2 interface checkpoint — approved

User approved the following sketch (“sure”), then asked whether the earlier
Phase 1 plan already covered subsequent tasks. Clarified: that plan covers the
route, deadline, cleanup and partial-resource approach; this checkpoint resolves
the exact DTO/combined inspection result explicitly left open by the design and
handoff. Reuse that approval for the work below; no repeated phase-plan approval.

User selected **continue** after task 3.1. Phase 1 scope/build and task-directory
decisions are unchanged; progress remains **11/23 overall, Phase 1 11/14**.
Classification: **behavior**, planned completion level **runtime capability**.
Spec scenarios: shell “Workflow resource stalls after package success” and
“Preflight deadline preserves prior output”; existing handoff selection,
read-only inspection and canonical dashboard projection remain binding.

Artifact readiness: the design's selected narrow-refresh route leaves the exact
DTO open and requires checking current shared types. Inspection found:
- `ProductionWorkflowResource<T>` uses `state/value`, while render-stage resources
  use `state/data`; preserve both by nesting the existing render-stage model.
- Current preflight returns execution evidence only after package+approval gating;
  it cannot supply separate package readiness/approval state for an unapproved
  package. Reading those independently would rebuild the expensive domain graph.
- Existing full workflow performs technical output and handoff reads serially
  before its other resources. Request preparation and quality currentness can
  themselves enter timeline/package/numeric validation. Bounding only the new
  route, or racing these CPU reads against a main-thread timer, is insufficient.

Approved contract (implementation/proof is recorded separately):
- `GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`
  returns a distinct `ShellProductionPackageReadinessDto` with `projectId`,
  `packageHandoffs`, `packageHandoff`, `packagePreview`, `packageReadiness`,
  `packageApproval`, and `render: ShellRenderStageDataDto`. The five package
  fields retain their existing resource/value types; handoff collection embeds
  explicit/recommended/none selection. The client method accepts project ID,
  optional selected task ID and optional AbortSignal. No request-preparation,
  quality or dashboard fields on this route.
- Extend the internal inspection result with separately validated readiness and
  approval evidence from the same worker pass. Direct preflight keeps its current
  public DTO. Unfinished, timed-out, busy, cancelled or inconsistent inspection
  results cannot expose authoritative ready package/approval evidence. Durable
  preview and task evidence remain separately inspectable; Start/launch still
  revalidate independently.
- Parent owns a shared 15,000 ms read deadline, cancellation and admission through
  actual worker/parent-read settlement. No completed cache. Resource failures keep
  existing `available/blocked/empty/unavailable` discriminants and carry named
  timeout/busy/check/cancellation, elapsed/budget and read-only retry metadata.
  One stalled resource must not discard siblings that settled in budget.
- Preserve the existing full workflow endpoint and canonical projection. Apply
  the same independent bounds to its resources and keep CPU-heavy default reads
  in strictly read-only worker execution, including request/quality inspection
  when reached. No recover/init/preparation writes, provider/model execution,
  automatic downloads or mutation/render starts in these workers. Any newly
  discovered read-side write or unresolved authority contract pauses for a
  further material decision rather than being silently moved into a worker.
- Default startup registers the worker/service/route/client path and lifecycle.
  Existing ICL-1/PIL-62 and ICL-3/PIL-64 remain In progress; no new dependency or
  status transition. Frontend consumption remains Phase 2, and representative
  ready latency remains 5.1. Public RED will cover the narrow default route/client,
  absent preflight approval with readable package evidence, stalled resource
  preservation and no duplicate graph/no completed cache before implementation.

The material DTO/worker-result checkpoint follows the skill's
`references/interface-readiness.md`: “If the artifacts ... leave choices to
implementation, list the materially open decisions at the interface checkpoint
so the user can approve them together.” Approval precedes task 3.2 tests/source
edits; it does not complete the task, create a handoff or waive later checks.

## Task 3.1

Resume on 2026-11-04: user accepted clean HEAD
`29fa0e3b455210448c106c00a8648b2204fdce6a` (“Section 2 Done”) as the baseline.
It commits the Section 2 work that the prior handoff described as uncommitted
at `16c9853`; this is an explicitly resolved historical worktree discrepancy.
Required resume command `npm test -- tests/34_render-readiness-timeout --maxWorkers=1`
passed **7 files / 100 tests**, exit 0, 11.37 s, before edits. Reused the
[approved Phase 1 scope/interfaces](#approved-scope-and-interfaces) and
[strict read-only worker policy](#task-23-worker-read-side-recovery-safety-finding).
Build check remains `npm run build`. No phase scope or material policy changed.

Classification: **behavior** — changes default startup, HTTP/client cancellation,
inspection lifecycle and diagnostic outcomes. Completion level: **runtime
capability**, scoped to default bounded preflight and direct/aggregate render
resources. Full production-workflow/narrow refresh, UI, representative-ready
latency and final acceptance remain 3.2–3.4/4.1–5.4. No claim that the full
workflow aggregate is bounded yet. Test directory stays
`tests/34_render-readiness-timeout/`.

Coherent behavior family: connect the existing bounded, strictly read-only worker
to trusted default startup; propagate disconnect and runtime shutdown; preserve
independent render resources and typed client results; correlate real nested
worker/tool diagnostics through actual settlement without late ready publication.

Public RED before production edits:
- `npm test -- tests/34_render-readiness-timeout/default-inspection-wiring.test.ts --maxWorkers=1`
  → **6/6 failed**. Default preflight created approval/editorial directories and
  approval state; server close returned with inspection still running; neither
  route supplied a cancellation signal; neither client method forwarded one.
- Additional lifecycle RED, same family:
  `npm test -- tests/34_render-readiness-timeout/default-inspection-wiring.test.ts -t SIGTERM --maxWorkers=1`
  → **1 failed / 9 unselected**. The default application exited by SIGTERM and
  its controlled detached discovery child remained alive. The fixture explicitly
  killed that child on RED. Added orderly default SIGTERM/SIGINT server shutdown.
- Diagnostic refinements: both `-t 'abort terminates'` cases failed first on
  `cancelled:false`, then on missing outstanding parent-disk evidence. The
  `-t 'default worker deadline'` case also failed on false cancellation. These
  were observability defects, not permission to weaken cleanup assertions.
  Every correction retains the existing runtime cancellation/admission contract.

Delivered contracts:
- Default backend supplies trusted serializable workspace/repository/environment,
  effective pacing, speech-edge paths/options and disk policy to the production
  render runtime. The runtime installs `createProductionInspectionExecutor`;
  the worker still uses provider-free read-only readers, both authority passes
  and activation-recovery blocking. No HTTP-supplied path/configuration or
  provider construction. Speech-edge executor functions stay in the parent.
- Independently injected runtime graphs may omit `inspectionConfiguration`.
  Explicit `inspectionExecutor:null` selects their existing in-process boundary;
  one virtual-path startup fixture now states this deliberately. Default startup
  always supplies configuration and selects the worker unless explicitly overridden.
- `StoryboardRendererService.shutdownInspections()` aborts inspections, prevents
  fresh inspection work after shutdown, and waits for actual `settled` promises.
  Production runtime shutdown also stops execution adapters. Default dependency
  `shutdown` is registered with Fastify `preClose`, before waiting for active
  requests; application SIGTERM/SIGINT call server close and remove handlers on
  close. Admission remains held through worker exit and uncancellable reads;
  failed cleanup is not falsely released.
- Direct `/render/preflight` and aggregate `/render` bind a signal to abandoned
  request/response sockets, distinguish normal response completion, and remove
  listeners. `readRenderPreflight` and `readRenderStage` accept optional caller
  signals. Existing domain/partial-resource discriminants and issue/retry metadata
  survive HTTP/client serialization; no shared DTO schema change was necessary.
- Optional worker diagnostic messages rebase span/parent IDs and invocation counts
  into the owning request/project. Worker spans clear only after confirmed exit;
  parent tool spans and cleanup remain outstanding until settlement. Actual
  cancellation is retained in the owning diagnostic closure, including injected
  clock callbacks. No diagnostic sink means no full worker-event IPC. Events
  contain constant check names and validated identities, never exception text,
  source content or absolute paths.

Acceptance-to-proof map — `default-inspection-wiring.test.ts`, **11 cases**:
- **Default startup reaches bounded read-only inspection / dependency timing:**
  real production worker inspects an existing disposable project without creating
  approval/editorial state or changing project-manifest bytes. Nested workspace
  and package events have one request/project identity, unique local spans,
  resolvable parent spans and no workspace path.
- **Dependency never resolves / deadline preserves prior output / busy:** real
  default worker plus deferred parent disk, fake clock: still pending at 14,999 ms;
  at 15,000 ms typed blocked timeout names disk, elapsed/effective budget and
  read-only retry. Aggregate/client retains logs and prior output; a second
  aggregate and subsequent direct read report busy with one disk invocation.
  Deadline cancellation is observable. This is failure-bound proof, not ready
  performance proof.
- **Abandoned inspection cannot publish readiness:** real loopback HTTP, typed
  client AbortController, both direct and aggregate routes, actual CPU-bound Node
  worker. Health remains responsive while the worker is running. Abort ends the
  client wait, stop awaits real worker exit, diagnostics retain the outstanding
  parent disk, and the next route read remains busy with one executor start.
  Parent release plus runtime shutdown settles cleanup and leaves no outstanding
  diagnostic spans. Existing admission suite retains late-result/ready rejection.
- **Default application shutdown owns discovery:** subprocess calls actual
  `startLocalShellServer`, using an empty disposable workspace and controlled
  FFmpeg discovery executable that ignores SIGTERM. Both SIGTERM and SIGINT
  cause orderly exit `(0, null)` and the tool PID is ESRCH before parent exit
  is accepted. No render command or real project is used.
- **Server/runtime lifecycle:** deferred executor result/exit and parent disk
  prove server close publishes cancelled non-ready response, invokes stop once,
  and stays pending through cleanup. After settlement, a new read stays cancelled.
- **Route/client compatibility:** both route handlers receive non-aborted
  AbortSignals on normal completion; both typed client methods forward the exact
  caller signal. Existing route regressions preserve available/blocked/empty/
  unavailable resources and actionable missing-tool behavior.

Corrections: initial signal smoke exposed Fastify's prohibition on registering an
`onClose` hook after listen; moved registration before listen. Adding cleanup
telemetry to in-process graphs delayed admission release and broke three fresh-read
cases plus two exact diagnostic checks; restricted the extra cleanup span to
worker execution, preserving all original assertions. Deadline telemetry initially
looked up async-local state at fake-clock dispatch; capturing the owning state
corrected the failed assertion without changing clocks/budgets. Final proof below
supersedes earlier passing runs. No assertion or discovery budget was relaxed.

Final verification, Node **v22.19.0**, one worker, outside sandbox for the
recorded child-output/loopback constraints:
- `npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime tests/18_surface-production-workflow-and-quality/production-workflow-startup.test.ts tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts --maxWorkers=1`
  → **exit 0, 59 files / 333 tests passed**, one opt-in real-render file/test
  skipped (60 files / 334 cases), 29.26 s. Includes all 111 change-local cases
  and all 32 canonical placement cases. Supplemental log
  `/tmp/render-readiness-task31-final.log`; no acceptance relies only on it.
- `npm test -- tests/08_local-frontend-backend-shell/server.test.ts tests/08_local-frontend-backend-shell/api-client.test.ts tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx --maxWorkers=1`
  → **exit 0, two files / 35 tests passed**, 2.60 s. Selected server (ten) and
  mounted app (25) tests; no separate `api-client.test.ts` exists. Client signal/
  DTO behavior is exercised in the eleven new integration cases, not claimed
  from that unmatched selector. Supplemental `/tmp/render-readiness-task31-shell.log`.
- `npm run build` → **exit 0**, `tsc --noEmit`, final source. After these runs,
  only a trailing blank source EOF line and planning/evidence text were changed.
  No whole-repository or Phase 1 gate is claimed; required full suite/build
  remain task 3.4 under the unchanged build decision.

Public surfaces: trusted `ProductionRenderRuntimeDependencies.inspectionConfiguration`,
explicit-null executor injection, renderer `shutdownInspections()`, backend
dependency shutdown/preClose/application signal wiring, direct and aggregate
render request cancellation, optional typed-client signals. Worker diagnostic
protocol/relay and read-only configuration remain internal; no new index export,
DTO discriminant, persisted schema, approval format or operator setting.

Dependency/configuration audit: existing Node worker_threads/child_process, tsx,
workspace/repository paths, current pacing/speech-edge/disk policy and existing
HyperFrames/Chrome/FFmpeg/FFprobe/storage requirements only. Installed Node/tsx
success and worker loader failure behavior have executed proof; tool/disk
remediation remains in the affected production-tool and startup regressions.
Setup is discoverable at `docs/render-package.md#local-render-runtime-setup`;
effective-budget/read-only-retry/first-use expansion remains 5.2. No new binary,
credential, environment variable, provider/model, download or port configuration.
No formal blocking change or unexposed consumed dependency capability was found;
acoustic PIL-45–49 and unrelated Deferred ownership stay unchanged.

Ledger delta: added subject-specific default wiring and cleanup proof to
ICL-1/PIL-62 and ICL-3/PIL-64, both **In progress**. Remaining owners: production
workflow bounds/narrow endpoint **3.2**, broader regressions/backend phase gate
**3.3–3.4**, UI **4.1–4.5**, representative successful-ready timing **5.1**,
setup documentation **5.2**, preservation/final audit **5.3–5.4**. ICL-2/PIL-63
remains Open. No Closed/Deferred transition. Project index
`planning/integration-ledger.md`, archive `planning/integration-ledger-closed.md`:
**53 Closed / 3 Deferred / 5 In progress / 3 Open**, 64 IDs; change-local
**2 In progress / 1 Open**. Current reciprocal links/statuses/counts agree.

All actual workers, servers, generated executables, PID files and test project
data are test-owned disposable `/tmp` fixtures, cleaned by their hooks. No
approved live/captured workload was accessed/mutated, no package action repeated,
no live render or creative generation started, and no commit was created.
Historical section handoff remains unchanged pending the user's next boundary
choice. Mark task 3.1 after proof/ledger audit: **11/23 overall, Phase 1 11/14**;
task **3.2 has not started**. The user's continue-or-mid-phase-handoff checkpoint
applies before any next task. No phase or whole-change closure is implied.

Task artifact audit passed: `git diff --check` and
`openspec validate render-readiness-timeout --strict` exit 0. Scoped script verifies
64 unique index IDs, counts, all three reciprocal current ICL/PIL statuses and
39 relevant Markdown file/anchor links, including new task/default-wiring proof.
Task 3.1 checkbox is checked only after these executed proofs and ledger updates.

## Section 2 handoff verification

User explicitly selected **“create the handoff”** after Section 2/task 2.6.
This replaces the task-2.3 checkpoint with an incomplete Phase 1 section-boundary
handoff. Scope remains the same approved Phase 1; next task is **3.1**. No Section
3 code, tests or classification began. Boundary assessment is recorded under
[Section 2 continuation assessment](#section-2-continuation-assessment).

Fresh check: `npm test -- tests/34_render-readiness-timeout --maxWorkers=1`
→ **exit 0, seven files / 100 tests passed**, 11.31 s, outside sandbox for the
recorded process-output constraints. Cases: 23 deadline/settlement, seven worker,
14 authority, four diagnostics, 12 discovery, ten admission, 30 launch freshness.
Supplemental log `/tmp/render-readiness-section2-handoff.log`. No source changed
after task 2.6's affected 320-test pass/final focused preservation run/build;
handoff preparation changes artifacts only. Build check remains **`npm run build`**
from [scope approval](#approved-scope-and-interfaces), passed on final source as
recorded under [task 2.6](#task-26). No new full-suite/build gate is implied.

Task/source reconciliation: ten checked / thirteen pending tasks, Phase 1 10/14;
Sections 1–2 complete, Section 3 tasks 3.1–3.4 pending. Branch
`render-readiness-timeout`, HEAD `16c9853809d5ecce5368903306dc797e69637e49`.
Despite its commit subject “2.4 Done”, HEAD contains task 2.3; tasks 2.4–2.6
and this handoff remain uncommitted. No commit, app server or live render was
created. Approved live/captured project was not accessed/mutated in these tasks.

Source contracts cross-checked for handoff: 15,000 ms operation clock and distinct
result/settled; worker read-only recovery policy; parent-owned discovery capped
at 5,000/remaining ms and close/reap; service-local admission through fulfilled
settlement; in-flight-only duplicate Start compatibility; independent fresh
execution authority before enqueue and immediately before command launch.
Default installation, route disconnect/shutdown/diagnostics/partial typed client
resources and representative successful-ready acceptance remain explicitly open.

Scoped project/local ledger reconciliation remains **53 Closed / 3 Deferred /
5 In progress / 3 Open**, 64 project IDs; local **2 In progress / 1 Open**.
ICL-1↔PIL-62 and ICL-3↔PIL-64 In progress, ICL-2↔PIL-63 Open. No Closed/Deferred
transition, blocker declaration or unrelated acoustic/Deferred ownership change.

Previous complete task-2.3 handoff is preserved under
[Superseded handoff after task 2.3](#superseded-handoff-after-task-23), with historical
markers and links rebased into this evidence directory. The replacement is
prepared at `handoff.md.next`; publication follows file/anchor, original-content,
task/branch/build and strict OpenSpec/diff audits. The final outcome is recorded
below after those checks, before replacing the authoritative checkpoint.

### Section 2 handoff publication

Publication audit passed: complete rebased predecessor equals the old current
handoff (only link bases/historical markers transformed); **92** new/predecessor
file-and-anchor links resolve. Current replacement has one incomplete Phase 1
marker pair, ten checked / thirteen pending tasks, next task 3.1, unchanged build
command/provenance and correct branch/HEAD. Project/local counts and reciprocal
statuses match those above. `openspec validate render-readiness-timeout --strict`
and `git diff --check` pass after removing one archive-induced blank EOF line.
The audited sibling replaces the prior handoff atomically; no implementation,
status transition, next-section work or phase-complete claim accompanies it.

## Task 2.6

User selected **continue** after task 2.5. Started as **verification** of existing
enqueue/command freshness, boundary implementation; no initial behavior RED was
needed to run the requested existing checks. Skipped-RED risk check was the public
package-start/durable launch suite plus launch-seam audit. Initial command:
`npm test -- tests/15_render-package-handoff-lifecycle/renderer-package-start.test.ts tests/17_complete-local-render-runtime/renderer-durable-lifecycle.test.ts --maxWorkers=1`
→ **2 files / 8 tests passed**.

Audit found two gaps: enqueue consumed returned preflight evidence without an
independent current execution-input read, and asynchronous command construction
(including default tool discovery) happened after the final validation. Reclassified
to **behavior before implementation**, using the already-specified fresh enqueue/
immediate pre-command contract. No new major interface or policy decision.
Completion level remains **boundary implementation**; full default startup,
worker/routes/client, representative workload and final preservation acceptance
remain 3.1–3.4/5.1–5.4.

Public RED before guard edits:
`npm test -- tests/34_render-readiness-timeout/launch-freshness.test.ts --maxWorkers=1`
→ **10 failed / 15 passed**. All five changes after worker completion but before
delivery still created queued attempts; all five changes during command building
still invoked the command stub. Existing workspace/prepared-view checks and fresh
Start cases already worked. No correct code was removed to manufacture RED.

Coherent behavior family: independent current execution validation at enqueue
and immediately before command invocation, including actual member bytes,
upstream identity, missing/replaced approval and replacement package. Existing
workspace and prepared-view barriers remain, and old ready evidence cannot
authorize a new attempt or command.

Delivered public acceptance map — `launch-freshness.test.ts`, **30 cases**:
- Six timing seams × five changes: before a new Start, completed-worker result
  delivery, workspace preparation, execution-view preparation, asynchronous
  command building with a view, and command building without a view; changes
  are same-length actual member-byte tampering under unchanged claimed identity,
  upstream change, missing approval, replacement approval and replacement package.
- Real package persistence, member byte/containment/hash inspection, input reader
  and package service are used. Approval/upstream boundaries reread actual
  disposable JSON files. The worker transport and command executor are injected
  boundaries; no actual encoder or live worker authority is fabricated. Worker
  delivery intentionally supplies a genuinely earlier validated result after a
  real source change, modeling the completion/message-delivery window.
- Enqueue independently calls `resolveExecutionInput` outside the inspection
  operation; blocked/changed evidence returns blocked before any attempt is
  created. Tests assert the attempt repository stays empty for these cases.
- Worker/workspace and prepared-view guards still reject changes before command
  execution. A new final input read after command construction rejects both
  view/direct-command changes; no command stub is invoked on these failures,
  and prepared view cleanup is verified exactly once.
- Current replacement approval or newly imported/approved successor **before**
  a fresh Start is allowed and executes once from freshly validated evidence.
  The same replacements inside the operation are rejected against its original
  requested identity. The test does not incorrectly treat every successor as stale.
- SHA-256 inventory of every project file immediately after intentional fixture
  change remains equal after render handling. Additionally, original persisted
  v1 manifest, approval-history fixture and prior-output fixture hashes match
  their pre-change hashes even when a successor is imported. Prior-output bytes
  are a preservation sentinel, not a playable-video or quality claim. All roots
  are disposable `/tmp` fixtures with cleanup hooks; no approved live/snapshot
  workload, source media or render was read/mutated/started.

Implementation: independent fresh input/comparison in `enqueueApprovedPackageRender`
and after command construction in `runScheduledAttempt`. Existing launch/read
adapters and current member/upstream/approval validators are preserved. Existing
issue codes and failed-attempt/cleanup semantics are used; no public API/schema,
worker protocol, provider, env var, binary, port or new dependency.
[Current contract](../design.md#launch-authority-implementation--task-26).

Verification and corrections:
- First 25-case GREEN passed after guard edits. Extended to the direct-command
  path (five more cases); **30/30 passed**. Finally strengthened empty-attempt
  and original-history/output preservation assertions; the same 30 cases pass.
- Build found readonly assignments in the test's `Partial` override object;
  corrected it to a mutable mapped test type, preserving contextual parameter
  types. Production guard types were unchanged. Final `npm run build` passed.
- Existing launch tests initially failed three execution-read count assertions
  after adding required guards. Updated counts only: normal non-view execution
  is two preflight passes + enqueue + workspace + final launch = **5**; rejected
  workspace input stops after **4**. All old no-command/preservation assertions
  remain unchanged. This was not a launch-behavior regression or weakened test.
- `npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts --maxWorkers=1`
  → **exit 0, 57 files / 320 tests passed**, one opt-in real-render file/test
  skipped (58 files / 321 cases), 24.58 s; outside sandbox under the recorded
  process-test constraints. Supplemental `/tmp/render-readiness-task26-affected.log`.
  This is the final production source; afterward only the new preservation/
  empty-attempt assertions were strengthened and verified by the focused run.
- Final `npm test -- tests/34_render-readiness-timeout/launch-freshness.test.ts --maxWorkers=1`
  → **30 passed**; final `npm run build` → **exit 0** (`tsc --noEmit`).
  All 32 canonical placement cases remain green in the affected suite. No whole
  repository/Phase 1/final gate is claimed at this section boundary.

Ledger delta: ICL-1/PIL-62 remains **In progress**, now with executed independent
enqueue/launch and preservation proof. Remaining current owner is 3.1–3.4 for
default worker/runtime/routes/client/shutdown and 5.1/5.3/5.4 for representative
ready latency/preservation/final audit. Start/launch fresh reads may be expensive;
the fixture matrix does not prove real-workload latency. ICL-3/PIL-64 remains In
progress (default lifecycle/setup owner 3.1/5.2–5.4); ICL-2/PIL-63 remains Open
(4.1–4.5). No Closed/Deferred transition, no configuration change. Counts unchanged:
project **53 Closed / 3 Deferred / 5 In progress / 3 Open**, local **2 In progress /
1 Open**. Check task only after proof and ledger delta are durable.

## Section 2 continuation assessment

Final task-2.6/section artifact audit: `git diff --check` and
`openspec validate render-readiness-timeout --strict` pass. CLI apply state is
ready, 10 checked / 13 pending. Scripted project-index counts, scoped reciprocal
ICL/PIL links/statuses and new task/design anchors pass. No phase closure or
handoff replacement is implied by this artifact audit.

Task 2.6 completes Section 2: **10/23 overall; Phase 1 10/14**. Section 1 and
Section 2 are complete; Section 3 remains four tasks. User's per-task checkpoint
and the skill's section-continuation checkpoint now coincide.

- Session load: three behavior tasks since the previous handoff, discovery child
  policy and real reaping, admission/settlement and duplicate Start compatibility,
  fresh enqueue/command authority, public RED/GREEN and broad regression/evidence.
  No platform context meter/percentage is available or invented.
- Next workload: Section 3 has default worker/runtime lifecycle, request disconnect,
  diagnostic correlation and partial route/client wiring; bounded workflow/narrow
  readiness resources; backend race/regression expansion; a phase gate/build.
  This crosses startup, shared DTO, server and client seams and has materially
  higher integration load than the completed boundary tests.
- Recoverability: current source, task-2.4/2.5/2.6 evidence, design contracts and
  reciprocal ledgers now retain budgets, process ownership, held-slot semantics,
  duplicate Start compatibility and independent launch validation. Required test
  directory and build command remain unchanged. No decision depends solely on
  temporary logs; Section 3's exact next task is 3.1. Current handoff is still the
  prior task-2.3 checkpoint until user selects replacement.

Recommendation: **write a mid-phase handoff for a fresh session** before Section
3. Its integration workload outweighs reorientation cost now that the decisions
and proof are durable. Wait for user choice; do not read/classify/implement 3.1.
Build check remains `npm run build` from the approved plan, verified above.

## Task 2.5

User selected **continue** after task 2.4. Same approved Phase 1/Section 2;
classification **behavior**, completion level **boundary implementation**.
Changes public concurrent-read outcomes and unfinished-work ownership; default
route/disconnect/worker/shutdown acceptance remains 3.1–3.4. No new material
interface choice or external configuration. Uses the approved per-runtime,
per-project busy policy and separate `result`/`settled` ownership from task 2.3.

Coherent behavior family: reject competing preflights without another dependency
graph; isolate projects; retain admission through actual cleanup after ready,
timeout, disconnect or error; ignore late readiness; validate anew after release.

Public RED before production edits:
`npm test -- tests/34_render-readiness-timeout/inspection-admission.test.ts --maxWorkers=1`
→ **4 failed / 1 passed**. Competing reads remained pending with duplicate work,
and retries returned ready while successful/expired/disconnected earlier work
still owned cleanup. First invocation had two over-specific deadline issue-array
assertions; changed those to arrayContaining (startup plus tool checks are both
valid), then reran before implementation: the same four cases failed for the
actual missing admission behavior. Already-cancelled competitor isolation was
already correct and retained. No correct production code removed for RED.

Delivered contracts/scenario map (all in the public admission suite):
- `createStoryboardRendererService` owns a runtime-local project-keyed map of
  occupancy start/effective budget, not readiness results. Same-project competing
  `readPreflight` returns blocked `inspection-busy`, check `inspection-admission`,
  elapsed/budget metadata and `retry-readiness-check`, with no executable package
  evidence. A competitor's cancellation cannot cancel the admitted operation.
- **Concurrent inspection does not multiply expensive work:** deferred real
  renderer tool boundary proves one disk check and one initial domain pass while
  busy. A Start competing with an ordinary inspection is blocked, invokes no
  command and does not create another inspection. Retry after settlement executes
  a fresh disk check and both fresh domain passes (four readiness reads total).
- **Project isolation and successful cleanup:** a worker-boundary fixture lets
  another project return ready while the first remains active. After the first
  returns ready its held worker-stop promise still prevents new work; release
  permits a new start, with no completed readiness cache.
- **Abandoned inspection cannot publish readiness:** deterministic timeout and
  disconnect cases independently hold worker exit, root result and an uncancellable
  parent disk read. Every intermediate retry stays busy with exactly one worker
  and one tool invocation. A late ready result cannot change the original failed
  response or add executable evidence. Only final parent settlement releases the
  slot, then a new worker runs. Fake clocks/deferred promises and event-loop turns
  are used, not wall-clock speed assertions.
- **Dependency failure/cleanup rejection:** a named package failure retains
  admission while its outstanding tool settles, then a fresh retry revalidates.
  Rejected cleanup leaves admission held (no false claim of confirmed exit),
  without unhandled rejection or cross-project interference. Invalid startup
  policy before work begins releases the slot so a corrected policy can retry.
- **Concurrent Start remains compatible:** a dedicated public regression proves
  two Start calls produce one graph, one schedule and one attempt; the duplicate
  reports `active-attempt`. It awaits the in-flight mutation result only, never
  shares a preflight context with enqueue/launch, and does not enqueue again.
  Another test proves a blocked in-flight Start result is removed and a later
  retry performs fresh checks and may enqueue. Expanded launch identity matrix
  remains task 2.6.

Integration regression and correction:
- Initial affected run (`/tmp/render-readiness-task25-affected.log`) → **287
  passed / 1 failed / 1 opt-in skipped**. Existing durable lifecycle concurrent
  Start test expected the original queued attempt but received busy. Preserved
  that shipped contract; no old assertion was relaxed. Additional public RED:
  `npm test -- tests/34_render-readiness-timeout/inspection-admission.test.ts -t 'duplicate Start' --maxWorkers=1`
  → **1 failed / 8 unselected**, same blocked-versus-active-attempt mismatch.
- Added an in-flight-only Start map, mapping a duplicate successful Start to its
  existing attempt and removing the entry on resolution/rejection. Build caught
  widened literal inference in the new async wrapper; explicitly annotated its
  `Promise<StartRenderResult>` return and retained the original method body.
  Focused admission/durable tests and build then passed. No launch validation,
  persisted schema, runtime budget or independent read behavior was weakened.

Final verification:
- `npm test -- tests/34_render-readiness-timeout/inspection-admission.test.ts --maxWorkers=1`
  → **10 tests passed**. All admission scenarios above mapped; task 2.4's 12
  discovery cases and the prior 48 cases remain in the affected run.
- `npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts --maxWorkers=1`
  → **exit 0, 56 files / 290 tests passed**, one opt-in real-render file/test
  skipped (57 files / 291 cases), 23.11 s. Outside sandbox, following the verified
  process/output constraints from task 2.4. Supplemental log:
  `/tmp/render-readiness-task25-final.log`. Includes concurrent durable Start,
  worker/child cleanup, authority freshness and all 32 canonical placement cases.
- `npm run build` → **exit 0**, `tsc --noEmit`, final source including all ten
  admission tests. No full repository/phase/final gate is claimed at this task.

Public surfaces: additive `inspection-busy` render issue code; renderer preflight
busy result and runtime-local admission; preserved Start duplicate semantics.
Internal executor/worker protocol and persisted schemas remain unchanged.
[Current design contract](../design.md#admission-implementation--task-25).

Dependency audit: only existing runtime maps, promises and injected monotonic
policy; no new tool, env, credential, provider, model, port or prerequisite.
Task 2.4's discovery cleanup/setup boundary remains verified; documentation is
still owned by 5.2 and default runtime/disconnect/shutdown acceptance by 3.1–3.4.
If cleanup cannot be confirmed, admission intentionally cannot restart work;
runtime lifecycle and diagnostics handling remain with that default-runtime owner.

Ledger delta: ICL-1/PIL-62 and ICL-3/PIL-64 remain **In progress**, adding this
admission/settlement proof. Remaining: expanded independent launch proof 2.6,
default runtime/routes/client/shutdown 3.1–3.4 and measurement/setup/preservation
acceptance 5.1–5.4. ICL-2/PIL-63 remains Open. No closure or deferral. Project
counts: **53 Closed / 3 Deferred / 5 In progress / 3 Open**; local **2 In progress /
1 Open**. Evidence and ledger delta precede checking the task.

Task boundary: **9/23 overall, Phase 1 9/14**, task 2.5 complete; 2.6 not
started. No live/captured approved workload was read or mutated, no app server
or live render started. All execution is disposable test fixtures. Changes stay
uncommitted. User's per-task continue-or-handoff checkpoint remains binding;
the prior handoff is not replaced until a replacement is selected.

Final artifact audit: `git diff --check` and
`openspec validate render-readiness-timeout --strict` pass. CLI apply progress
is 9 complete / 14 pending; scripted index counts, scoped reciprocal statuses,
task-2.5 evidence links and the current design anchor all pass. This is task
completion only; Section 2 and Phase 1 remain incomplete.

## Task 2.4

Classification: **behavior** — changes discovery command deadlines, cancellation,
cleanup and named unavailable outcomes. Completion level: **boundary implementation**;
default runtime selects this runner, but default HTTP disconnect/worker installation
and runtime shutdown acceptance remain task 3.1. Reuses the approved Phase 1
discovery contract and task 2.3 parent-owned cancellation/settlement contract.
No materially new interface decision or phase scope change.

Resume audit: branch `render-readiness-timeout`, clean worktree at `16c9853`.
That commit's subject says “2.4 Done” but its actual task/code/evidence state is
task 2.3 complete; task 2.4 was pending and had no implementation. The prior
handoff's uncommitted-work description is historical. Fresh required check
`npm test -- tests/34_render-readiness-timeout --maxWorkers=1` passed, four files /
48 tests. No formal blocked-by change. Shared schema is
`/home/miika/project-skills/.claude/shared/ledger-schema.md`.

Coherent behavior family: discovery commands receive at most 5,000 ms or the
remaining inspection budget, stop on timeout/disconnect, remain tracked through
child reaping, and retain named retry/setup failures without changing render or
output-probe policy.

Public RED before production edits:
`npm test -- tests/34_render-readiness-timeout/discovery-cleanup.test.ts --maxWorkers=1`
→ **4/4 failed**. Public tool checks received no five-second or remaining-budget
options, an expired inspection still spawned a command, and cancellation tried a
second browser. No correct behavior was disabled to manufacture RED.

Delivered contracts and acceptance map:
- `ProductionRenderToolAdaptersDependencies.run(command, {timeoutMs, signal?})`
  receives discovery controls. Existing one-argument injected functions remain
  structurally compatible. Every version/managed-browser command uses this seam;
  the real `currentInspection()` supplies cancellation and remaining time. Expired
  or aborted operations launch no further discovery command/candidate.
- Internal `runToolDiscovery` owns shell-free Node spawn, a detached POSIX group,
  stdout/stderr capture, immediate SIGKILL on deadline/cancellation and rejection
  only after `close`. Error events retain ownership until close; timers/listeners
  are removed then. Windows uses direct-child termination; actual process proof
  here is Linux/Node v22.19.0, not Windows process-tree acceptance. The previous
  execFile 1 MiB per-stream output bound is preserved, with UTF-8 decoding.
- **Discovery subprocess outlives its budget:** real controlled children ignore
  SIGTERM, publish a PID to a disposable file, and stay alive at 4,999/1,199 fake
  milliseconds. Advancing the final millisecond returns timeout with effective
  budget/elapsed metadata only after reaping; `kill(pid, 0)` yields ESRCH and
  timers are cleared. Both 5,000 and 1,200 ms cases pass without speed assertions.
- **Abandoned inspection cannot publish readiness:** public inspection/adapter
  cancellation returns blocked, then `settled` waits for the actual parent child
  command; the cleanup flag is true and PID reaped before settlement completes.
  Already-aborted direct discovery never creates its PID file. Browser fallback
  cannot launch another candidate after cancellation.
- **Named actionable failures:** expired commands and managed-browser timeouts
  return `inspection-timeout` with tool/check and `retry-readiness-check` recovery;
  cancellation uses `inspection-cancelled`. Real runner timeout/cancellation adds
  effective command budget and elapsed metadata. A real missing executable maps
  to FFprobe installation/PATH guidance without copying private child error text.
  Existing four production-tool tests retain pinned HyperFrames npm-install,
  Chrome/browser, FFmpeg/FFprobe and disk/path/space remediation.
- **Existing command behavior:** real child stdout/stderr and nonzero exit code
  are preserved; an output-heavy child is killed/closed at the prior output bound.
- **Discovery-only policy:** `createDefaultTools` selects `runToolDiscovery`.
  Render execution remains in `node-render-execution-adapters.ts`; output FFprobe
  retains the unchanged runtime `runFile`, not the discovery runner. Existing
  execution/output/runtime suites and all 32 canonical placement cases pass.

Executed final-source verification:
- `npm test -- tests/34_render-readiness-timeout/discovery-cleanup.test.ts tests/17_complete-local-render-runtime/production-render-tool-adapters.test.ts --maxWorkers=1`
  → **2 files / 16 tests passed** (12 new discovery cases plus four existing).
- `npm run build` → **exit 0**, `tsc --noEmit`. Initial build exposed a too-wide
  helper return union and a Vitest cleanup hook returning `VitestUtils`; narrowed
  the unavailable helper's return type and made the cleanup return void.
- `npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts --maxWorkers=1`
  → **exit 0, 55 files / 280 tests passed**, one opt-in real-render file/test
  skipped (56 files / 281 cases), 22.34 s, outside the sandbox. Final raw log:
  `/tmp/render-readiness-task24-unsandboxed.log` (supplemental only).
- Before the external run, the same final-source command twice failed two child
  output assertions under sandboxed redirected output: empty successful-child
  stdout/stderr and output-heavy child timing out instead of reaching its output
  cap. The redirected isolated file reproduced both failures; the isolated
  unredirected file passed and 40 standalone runner probes preserved output.
  The unchanged full affected command passed outside the sandbox, consistent
  with recorded process-test constraints. This is an environment-sensitive
  output limitation; no deeper root cause is asserted and no assertion, budget
  or production behavior was relaxed. Logs: `/tmp/render-readiness-task24-final.log`,
  `/tmp/render-readiness-task24-diagnosis.log`,
  `/tmp/render-readiness-task24-output-check.log`.
- An earlier affected run before the last two output cases/metadata/UTF-8 changes
  passed 278 cases; it is historical, not the final-source proof above.

Dependency/configuration audit: consumes existing Node child_process plus the
already-required pinned HyperFrames, Chrome, FFmpeg/FFprobe and storage checks.
No new binary, credential, environment variable, port, provider or model.
Existing setup remains discoverable in README and
`docs/render-package.md#local-render-runtime-setup`; effective-budget/retry and
first-use documentation expansion remains task 5.2, default-startup missing
tool/disk/disconnect acceptance remains 3.1–3.4/5.3–5.4.

Ledger delta: ICL-1/PIL-62 and ICL-3/PIL-64 remain **In progress**, with this
subject-specific discovery/cleanup proof added. Admission through settlement
remains 2.5, expanded launch authority 2.6, default worker/route/client/shutdown
wiring 3.1–3.4, measurements/setup/final acceptance Section 5. ICL-2/PIL-63 stays
Open for Phase 2. Project counts remain **53 Closed / 3 Deferred / 5 In progress /
3 Open** (64 IDs); local **2 In progress / 1 Open**. No closure/deferral.

No server/live render or approved workload reads/mutations occurred. Controlled
children and test roots are cleaned by fixture hooks. Changes are uncommitted.
Task 2.4 is checked after verification and ledger updates: **8/23 overall,
8/14 Phase 1**. Task 2.5 is not started. The user's saved continue-or-handoff
checkpoint after every completed task remains binding; the existing handoff is
the prior resume checkpoint until the user selects replacement.

Final artifact checks: `git diff --check` and
`openspec validate render-readiness-timeout --strict` pass. CLI apply state is
ready with 8 complete / 15 pending. Index-derived counts, scoped reciprocal
ICL/PIL statuses/links and all newly written task-2.4 evidence anchors pass the
scripted audit. This is a task boundary, not a Phase 1 or whole-change gate.

## Task 2.3 interface approval

On resume, user approved the concrete worker contract (“it does”): parent owns
the 15-second deadline, cancellation and actual cleanup; a terminable worker
constructs production inspection readers from serializable configuration and
retains both current-authority passes. Internal messages carry named progress,
results and sanitized failure; tool checks remain parent-owned. Timeout/error
results are non-ready with check names and retry guidance. No late result may
publish readiness. Task 2.4 owns discovery child policy; 2.5 owns admission;
3.1–3.4 own default route/client registration and integrated backend acceptance.
Public preflight RED–GREEN and a real synchronous-CPU worker fixture will prove
task 2.3 as boundary implementation. Existing Phase 1 scope/build approval stays.

Resume check: `npm test -- tests/34_render-readiness-timeout --maxWorkers=2`
passed, 2 files / 18 tests. HEAD is now `18ab74c` (tasks 2.1–2.2 committed),
worktree clean before this approval record; prior handoff's uncommitted-work
description is historical. No live project or captured workload accessed.

## Task 2.3

Classification: **behavior** — changes preflight deadline/error/cancellation
outcomes and worker scheduling. Completion level: **boundary implementation**;
default runtime/HTTP/client installation remains 3.1–3.4. User approved the
concrete worker protocol in [interface approval](#task-23-interface-approval).
Boundary implementation is verified; see [final verification](#task-23-final-verification).

### Task 2.3 worker read-side recovery safety finding

After the first production-graph smoke, source audit found the full startup
read graph is not strictly read-only: editorial/approval reads default to
initializing directories/state, and `narrationActivationStamp` calls
`recoverNarrationActivation`, which can acquire a lease and restore transaction
documents. Terminating this graph while recovery writes are in flight is unsafe.
The empty-workspace smoke only proves absence of writes for a missing project;
it does not prove recovery safety for a prepared/interrupted project.

User checkpoint requested before changing the recovery contract, then user
explicitly approved “Approve read-only worker inspection (Recommended)”. Approved
artifact decision: use existing read-only editorial/approval/source readers in
worker inspection and prevent read-side activation recovery writes, returning
the existing typed recovery blocker for unfinished transactions. Normal domain
recovery remains the repair owner. Alternative: explicit parent-owned recovery
before worker admission, with its own settlement/deadline semantics. Task 2.3
was left unchecked at that checkpoint; ICL-1/PIL-62 and ICL-3/PIL-64 remained In progress. No actual live
or captured workload was touched. Full serial regression was already launched
on the initial implementation and cannot by itself close this safety finding.

Follow-up public RED:
`npm test -- tests/34_render-readiness-timeout/inspection-worker.test.ts -t 'implicit initialization' --maxWorkers=1`
→ **2/2 failed**: existing project reads created approval state and editorial
directories; the interrupted-transaction case also changed its journal and
removed staging. These were real disposable-project mutations, not hypothetical
risks or changes to the live/captured workload.

Implemented correction: worker now composes existing provider-free/read-only
editorial, source and approval readers with the shared production speech-timing,
raw/envelope, numeric, timeline, visual, package and reference validators. It
does not import backend/start.ts. `inspectNarrationWithoutRecovery` is an internal
async-local policy: existing journal/lock checks remain mandatory, but pending
recovery returns a blocker before a write lease can be acquired. An initial
activation guard returns named `activation-recovery` failure with the original
recovery guidance. Normal callers still recover, proven after the worker leaves
the valid pending journal/staging/project tree byte-identical. Startup's reference
parser was extracted unchanged so worker/default composition use the same parser.
The intermediate startup main-thread guard was removed with the startup import.

Final affected verification after this correction:
`npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts --maxWorkers=1`
→ exit 0, **54 files / 268 tests passed**, one real-render opt-in file/test
skipped (55 files / 269 cases). Focused task inventory is **48 cases**:
23 deadline/settlement, seven worker, 14 authority and four diagnostics.
`npm run build`, strict OpenSpec validation and `git diff --check` pass.

The obsolete full run was stopped with SIGINT on its positively identified own
process group 186541; execution session returned exit 130. It began before the
approved correction, so it is not final-source regression proof. A new serial
whole-repository run uses `/tmp/render-readiness-task23-final-full.log`; its final
result must be recorded before checking task 2.3.

Public RED:
- `npm test -- tests/34_render-readiness-timeout/inspection-deadline.test.ts --maxWorkers=1`
  → 20/20 failed: nine pending boundaries had no result at 15,000 fake ms,
  nine unexpected exceptions escaped, cancellation did not stop readiness.
- `npm test -- tests/34_render-readiness-timeout/inspection-worker.test.ts -t 'keeps tool' --maxWorkers=1`
  → one failed (one unselected): public preflight returned no tool evidence or
  parent invocation with the unimplemented executor. Implemented the worker
  transport after this failure; CPU scheduling and cancellation cases are part
  of the same worker lifecycle family.
- `npm test -- tests/34_render-readiness-timeout/inspection-deadline.test.ts -t 'retains a settled' --maxWorkers=1`
  → one failed: completed approval blocker lost on timeout, while tool failure
  remained. Added durable partial domain evidence.
- `npm test -- tests/34_render-readiness-timeout/inspection-deadline.test.ts -t 'compatibility path' --maxWorkers=1`
  → one failed: missing-adapter compatibility preflight was still unbounded.
  Applied the same controller and named stage checks to that path.

Executed GREEN before final resweep:
- `npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts --maxWorkers=1`
  → exit 0, **54 files / 265 tests passed**, one real-render opt-in file/test
  skipped (55 files / 266 cases). Real worker CPU/deadline, disconnect/exit,
  sanitized startup/failure, production graph/tool-parent smoke, all previous
  authority cases and all 32 placement cases pass.
- `npm run build` → exit 0 after correcting worker tool-map typing and the
  test's partial renderer method, then its zero-argument tool closure call.
  These were implementation typing errors, not behavioral RED or environment
  failures. An earlier diagnostics assertion expected an aggregate rejection;
  updated it to the new typed failure while retaining late-settlement/redaction
  checks. One malformed multi-file patch was rejected atomically before writes;
  corrected the patch, without source loss.

Configuration/dependency audit: consumes existing Node worker_threads and
installed tsx (already used by repository startup), existing workspace/repository
configuration and current reader/tool graph. No new binary, env var, model,
provider or credential. Worker module/configuration comes only from trusted
composition code; no HTTP-supplied module or filesystem root. Serializable
production configuration excludes the process-executor function. Missing worker
module/loader failure returns sanitized `inspection-check-failed`; general
first-use setup/discovery documentation remains 2.4/5.2–5.4 under ICL-3/PIL-64.

Ledger delta: ICL-1/PIL-62 remains In progress; ICL-3/PIL-64 becomes In progress
for verified deadline/cancellation/worker boundaries. Discovery child kill/reap,
admission and default route registration remain 2.4/2.5/3.1–3.4; documentation
and representative successful-ready acceptance remain Section 5. ICL-2/PIL-63
remains Open for Phase 2. No closure or deferral.

### Task 2.3 delivered contracts and acceptance map

- `src/render/render-inspection.ts` owns the **15,000 ms** default, injected
  monotonic policy, cancellation controller, pending named checks, partial safe
  domain/tool evidence and distinct `result`/`settled` promises. No admission or
  completed cache. `settled` waits for real worker exit, work rejection/settlement
  and uncancellable parent reads; it is the future admission-release boundary.
- Public `readPreflight({projectId, signal?})` now returns the existing blocked
  envelope on inspection failure, with new `inspection-timeout`,
  `inspection-check-failed`, `inspection-cancelled` issue codes and `check`,
  `elapsedMs`, `budgetMs`, read-only `retry-readiness-check` recovery metadata.
  Failed/cancelled/expired responses omit executable package evidence. Keeping
  the blocked discriminant preserves existing `startRender` rejection guards.
- The internal executor protocol is `start(project, {progress, partial,
  checkTool}) -> {result, stop}`. Node executor loads only a trusted module URL
  and serializable configuration, observes worker failure/exit, forwards tool
  requests to parent and terminates/awaits exit on stop. It never starts tool
  processes inside the worker. Bootstrap uses the already-installed tsx loader.
- Production configuration is rooted in the existing workspace/repository and
  carries current policy/environment choices. The worker's provider-free reader
  graph uses the same private package service/timeline tokens and the same
  two-pass `readPackagePreflight` implementation. Neither the worker nor its
  operation context is passed to enqueue or pre-command validation.
- Named trace boundaries now also perform cancellation checks independently of
  telemetry. Per-pass sharing and final activation guard check cancellation;
  existing diagnostic signal remains observational. Normal public package,
  numeric and narration operations outside an inspection retain their behavior.

Acceptance-to-proof map:
- **A dependency never resolves:** public `inspection-deadline.test.ts` covers
  readiness, approval, execution, timeline and all five tools at 14,999/15,000
  fake ms with exact check/recovery/budget/elapsed fields. The compatibility
  preflight without package adapters is bounded too.
- **Unexpected dependency failure:** the same nine-boundary matrix returns named
  sanitized failures, rather than rejecting an aggregate or copying exceptions.
  Worker startup and unexpected worker exceptions have separate public coverage.
- **Abandoned inspection cannot publish readiness:** public disconnect and
  already-aborted cases stop new work, propagate adapter cancellation, return
  blocked without executable evidence and prevent a second domain pass. Real
  CPU-loop worker disconnect terminates and awaits actual exit. The low-level
  settlement test independently holds fake worker exit and a parent disk read;
  neither can release `settled` early, and a late ready message stays ignored.
- **Synchronous work cannot block deadline dispatch:** real worker emits entry
  into unbounded hashing/serialization-like synchronous work; parent services an
  unrelated event-loop turn, dispatches its injected 5,000 ms watchdog and
  returns named timeout, then stop awaits the Node worker's exit event. Ordinary
  deadline tests use fake clocks; no wall-clock speed assertion is substituted
  for representative ready-performance proof.
- **Settled partial evidence survives:** a missing approval and unavailable
  FFmpeg remain alongside the disk deadline failure. All prior authority/race
  cases and exact canonical-tail cases remain green in the affected suites.
- **Worker inspection is read-only:** real existing-project tree snapshots
  (directory inventory plus every file SHA-256) remain equal with missing
  setup and with a valid pending transaction/staging. The latter returns named
  recovery failure and ordinary recovery subsequently rolls it back. Empty-root
  production-mode worker smoke starts no server and invokes each parent tool
  exactly once without creating project data.

Public/startup surfaces touched: renderer issue enum/interface, readPreflight
signature, service dependency bundle and production runtime override bundle.
Backend startup imports the extracted identical reference parser. New executor,
read-only narrator policy, raw preflight helper and worker/read factories remain
internal (not added to `src/index.ts`). No DTO/persistence schema version,
route, client, provider, document, approval or creative content was changed.

Limitations/remaining owners: this is explicit executor/production reader-graph
boundary proof, not automatic default installation or ready-workload acceptance.
Task 3.1 installs the executor and request-disconnect wiring through default
runtime/routes, including shutdown and diagnostic correlation; 3.2–3.4 own
partial workflow/client/backend closure. Until that installation, the default
inline path has cancellation checkpoints and an elapsed-time guard, but its
same-thread CPU cannot promise prompt timer dispatch. Task 2.4 owns actual
discovery child kill/reap; 2.5 owns admission through `settled`; 2.6 owns expanded
enqueue/launch races; 5.1 owns same-workload successful-ready measurements and
5.2–5.4 own setup docs/preservation/final audit. No live render was started.

### Task 2.3 final verification

Final source, Node **v22.19.0**:
- `npm test -- --maxWorkers=1` (output redirected to
  `/tmp/render-readiness-task23-final-full.log`) → **exit 0**, **420 files /
  3,081 tests passed**; six opt-in files / eight tests skipped (426 files /
  3,089 total), 732.58 s. Ran outside the network sandbox for disposable
  loopback fixtures, serially to respect the recorded process constraints.
  This final run started after all implementation and test edits; later edits
  only record evidence/ledger/task state.
- `npm run build` → exit 0 (`tsc --noEmit`) on the same final source.
- `openspec validate render-readiness-timeout --strict` → valid;
  `git diff --check` → exit 0. Scoped reciprocal/status and file/anchor audit
  resolves ICL-1↔PIL-62, ICL-2↔PIL-63, ICL-3↔PIL-64.
- Final affected subset: **54 files / 268 tests passed**, one real-render
  file/test skipped; all **48** task-local cases and **32** canonical placement
  cases pass, as mapped above. No acceptance depends solely on a `/tmp` log.

Task 2.3 is checked as **boundary implementation**, with exact runtime owners
in the acceptance map. Progress: **7/23 overall, 7/14 Phase 1**. No phase or
section gate is claimed. ICL-1/PIL-62 and ICL-3/PIL-64 remain In progress;
ICL-2/PIL-63 remains Open. Project index: **53 Closed / 3 Deferred / 5 In progress /
3 Open**, 64 unique IDs; local: **2 In progress / 1 Open**. No Closed/Deferred
transition. Source changes and task artifacts remain uncommitted.

Test-owned worker/process fixtures settle and temporary worker-smoke projects
are removed by their cleanup hooks. No application server or live render was
started, and no live/captured approved project was read or mutated for this task.
At task completion the handoff was still the task-2.2 checkpoint, awaiting the
user's replacement choice. The user then selected “create the handoff”; the new
task-2.3 checkpoint and predecessor preservation are documented below. Next task
**2.4** is not started.

### Task 2.3 handoff assessment

User explicitly selected “create the handoff” after task 2.3. This authorizes a
task-boundary mid-phase checkpoint inside Section 2, rather than claiming that
Section 2 or Phase 1 is complete. Continue-or-handoff after every finished task
remains binding on resume.

Session load: full resume orientation, worker protocol/cleanup ownership,
deadline/error/cancellation RED–GREEN, the public reproduction of read-side
mutations, approved read-only correction, broad regressions/build, ledger and
preservation reasoning have accumulated. No platform context percentage is
available or invented. A fresh context is recommended for process lifecycle work.

Next workload: task 2.4 is behavior work at the production discovery boundary,
with five-second/remaining-budget limits, real child kill/reap/disconnect proof
and setup error preservation. It must preserve render/output-inspection budgets
despite today's shared `runFile`. Task 2.5 then consumes actual `settled` for
admission; 2.6 owns launch races. Section 3 installs the worker into default
runtime/routes/client and closes backend acceptance. No task 2.4 tests/code began.

Recoverability: exact public issue/input contracts, worker protocol, current
cancellation/settlement APIs, read-only recovery policy, approval provenance,
task/scenario proof, uncommitted files, next task, test directory and build command
are durable in code/design/task evidence. No tacit decision must be reconstructed
from temporary logs. Existing live/captured workload constraints remain unchanged.

### Task 2.3 handoff verification

No implementation/test source changed after task 2.3's final repository run/build.
Fresh check: `npm test -- tests/34_render-readiness-timeout --maxWorkers=1`
→ **exit 0, four files / 48 tests passed**, 8.69 s. This includes 23
deadline/settlement, seven real-worker/preservation, 14 authority and four
diagnostics cases. Preserve `npm run build` from the approved plan and final task
proof; no phase gate or repeat full suite is inferred from this handoff.

Strict OpenSpec validation and diff checks pass. Project index counts are
53 Closed / 3 Deferred / 5 In progress / 3 Open (64 unique IDs); local counts
are 2 In progress / 1 Open. ICL-1↔PIL-62 and ICL-3↔PIL-64 are In progress,
ICL-2↔PIL-63 Open. Scoped reciprocal statuses and file/anchor links resolve.
Current remaining-acceptance summaries distinguish verified task 2.3 boundaries
from pending discovery/admission/default-runtime work. No closure/deferral.

Handoff publication verifies seven checked / sixteen pending tasks, Phase 1
7/14, exact next task 2.4, branch/HEAD, the unchanged build command and all new
Required-context/supporting-evidence links. Its predecessor is preserved under
[Superseded handoff after task 2.2](#superseded-handoff-after-task-22), with
relative links rebased and historical markers. The new handoff is staged as a
sibling file and replaces the old checkpoint only after these audits pass.

## Approved scope and interfaces

User approved the Phase 1 plan and interface checkpoint in this conversation
(2026-11-03, “i approve”). Scope: Sections 1–3, fourteen tasks; Phase 2 remains
Sections 4–5, nine tasks. Tests: `tests/34_render-readiness-timeout/`.
Build check: `npm run build` (existing project TypeScript check).

Approved seams: injectable request/operation diagnostics; internally constructed
inspection context carrying current validated authority; 15-second inspection
deadline, discovery capped at five seconds/remaining budget; per-project admission
held through settlement; typed named timeout/busy/check failures through default
runtime/routes/client with independent partial resources. No completed cache;
enqueue and command launch independently revalidate. CPU scheduling and narrow
refresh strategy must follow Section 1 measurements before implementation.
ICL-1/PIL-62 and ICL-3/PIL-64 are Phase 1 obligations with final measurement/setup
acceptance in Section 5. ICL-2/PIL-63 stays Open for Phase 2 frontend delivery.

Startup context: complete current proposal/design/tasks and all three change specs,
local ledger; project index and PIL-62–64; shared schema at
`/home/miika/project-skills/.claude/shared/ledger-schema.md`. No formal blocked-by
metadata. Related acoustic PIL-45–49 retain their independent owner. Project
index: 53 Closed, 3 Deferred, 3 In progress, 5 Open; local: 3 Open.

## Task 1.1

Classification: exploratory/design; completion: not runtime-facing.
Proof is inspection and a verified byte snapshot, so a failing behavior test
would not observe new behavior. If classification is wrong, the snapshot hash
comparison and later default preflight measurement expose identity/preservation
errors. Ledger delta: none; consumes existing ICL-1 without changing its planned
runtime obligation. No external dependency introduced.

Worktree initially clean, branch `render-readiness-timeout`, HEAD
`01ba5399aee7c3cf8a4ec0cf86ed3ca6ab6fe1c9`. Archived performance proposal/design,
delta specs, completion notice, Phase 2 task 5.2/final-gate evidence and profiling
README reviewed. Shipped numeric, package and renderer specs reviewed. Historical
numeric 14.817→2.477 s and authoritative open 131.869→23.649 s measurements concern
a different six-segment captured workload, not this package. Existing compact
reader, actual-document equality, raw/envelope checks and activation barriers
remain required. No historical proof promises a preflight deadline.

Read-only persisted identity inspection confirms:
- Project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a` at
  `/mnt/e/Video_Projects/story-of-jesus`.
- Task `local-shell-70a778d9-0f35-4638-8185-f7ef36c70762` remains imported.
- Active package `story-of-jesus-devotional`, version 1,
  `sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`.
- Approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f`, exact version/hash,
  saved `2026-11-03T09:06:50.907Z`.
- 119 members, 18 audio tracks, two captions, 38 previews; 1920×1080, 30 FPS,
  320943 ms. Source storage: 9p Windows E: mount; captured storage: local ext4.

`curl --max-time 3 -sS http://127.0.0.1:5174/api/health` returned connection
refused (exit 7); no backend process/PID was visible in the sandbox. Running
backend revision is **unverified/unavailable**, rather than inferred from HEAD.
No preflight or render request has been made at this step. Controlled measurement
must use an explicitly revision-identified disposable runtime; actual application
reachability is a recorded limitation if it remains unavailable.

Python 3 read-only full-tree SHA-256 capture and `shutil.copytree` completed
successfully: **404 files, 169192064 bytes**, every copied file hash verified.
Baseline: [relative filenames, byte lengths and hashes](preservation-baseline.json).
Disposable snapshot: `/tmp/render-readiness-captured/workspace/story-of-jesus`;
retain this unchanged as the source for before/after measurement copies.
No application-owned import/approval/task/media/package mutation was invoked.

Canonical-tail rounding fix is already committed in
`src/render-package/pacing-package-placement.ts`; its inspector suite retains
rounded-down/up positive and retimed/nested/root negatives. It has not been
reverted or attributed as the timeout cause. No public surface changed in 1.1.

## Task 1.2

Classification: behavior; completion: boundary implementation (controlled default
runtime measurement owner: task 1.3; disconnect/deadline propagation: 2.3/3.1).
Scenario: default-runtime preflight diagnostics correlate request/project/package,
all nine dependency spans and nested invocation counts without source content.
Coherent family: timing/settlement, correlation, nested work, safe diagnostics,
outstanding work and observed cancellation. No changes to authority decisions.

Public RED: `npm test -- tests/34_render-readiness-timeout/inspection-diagnostics.test.ts --maxWorkers=2`
failed 3/3 assertions: no emitted dependency events, no outstanding-work event,
zero request IDs. GREEN: same command passed all four final scenarios, including
real package input-reader nesting and cancellation observation. Completion proof:
- ready public preflight: nine dependencies plus root, elapsed timing, same request
  ID and validated package identity, invocation counts, empty final outstanding;
- rejecting dependency: safe rejected outcome, disk work remains tracked until
  actual settlement, raw exception path/content absent;
- overlapping projects: independent request IDs/counts, failing sink cannot affect
  results;
- real input-reader nesting: upstream/member spans have owning parent, cancellation
  is observed without changing domain read results or exposing source paths.

`npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output/renderer-preflight.test.ts tests/15_render-package-handoff-lifecycle tests/33_narration-timeline-fix-and-loading-performance --maxWorkers=2`
passed 31 files / 140 tests (before adding the fourth nested-diagnostics test).
Final `npm test -- tests/34_render-readiness-timeout --maxWorkers=2` passed 4/4.
`npm run build` passed after correcting callback narrowing/async wrapper errors;
no runtime policy or validation check was removed to fix the build.

Surfaces: optional `StoryboardRendererServiceDependencies.inspectionDiagnostics`
and `ProductionRenderRuntimeOverrides.inspectionDiagnostics`; internal opt-in
`inspectRead`/`traceInspection` sink uses AsyncLocalStorage, injectable monotonic
clock and optional observed AbortSignal. Default startup already forwards runtime
overrides. Named nested instrumentation covers package state/input/approval reads,
package upstream/member/pacing, approval metadata/workspace, timeline inputs and
persisted verification, compact numeric source/document barriers, production
speech timing and narration activation/recovery. No telemetry is automatically
sent over HTTP, persisted or enabled without a sink; exception text and returned
objects are excluded. Tracking survives aggregate rejection for late settlement.

Ledger delta: ICL-1/PIL-62 → In progress; all deadline/admission/authority/runtime
acceptance remains owned by 2.1–3.4 and final 5.1/5.3/5.4. No new external
configuration/dependency (uses Node built-ins and existing runtime overrides).

## Task 1.3

Classification: exploratory/design; completion: not runtime-facing (measurement).
No behavior RED: executes the existing public HTTP boundary without policy
changes. If misclassified, default HTTP completion, exact invocation counts,
CPU evidence and 404-file preservation checks expose a changed runtime effect.
Ledger delta: none; ICL-1 remains In progress for measured optimization/deadline
and final representative successful-ready proof. ICL-3 remains Open for policy,
child cleanup and setup. No production mutation, inference or render was run.

Exact successful command (outside sandbox for disposable localhost binding):
`NODE_ENV=test node --import tsx openspec/changes/render-readiness-timeout/evidence/profile-readiness.mts /tmp/readiness-baseline-2`
→ exit **0** after baseline, settlement, one two-request overlap, settlement and
server close. Initial sandbox invocation failed at localhost bind with EPERM,
before any request; its owned `/tmp/readiness-baseline-1` copy was removed.
A separate outside-sandbox actual-backend health check also returned connection
refused, exit 7. Therefore no actual-project HTTP preflight could be measured;
starting a default backend on live storage would introduce read-side recovery
writes and was not substituted for a preserved-live read.

Method: default `createLocalShellServerDependencies` and `createLocalShellServer`,
real localhost HTTP preflight, existing tools and current captured approved
project; fresh ext4 runtime copy, warm OS caches. Code identity: HEAD
`01ba5399aee7c3cf8a4ec0cf86ed3ca6ab6fe1c9` plus instrumentation source diff
SHA-256 `2cf8a2682affe724bb30ce6ae44b8b78bddf969ddef7f57216084089b1e2dd9b`.
Node v22.19.0, Linux x64, installed HyperFrames 0.7.26; FFmpeg/FFprobe and Chrome
binaries at existing system locations. No model/provider/key was introduced.
Snapshot has 12 activation journals, 11 numeric history events and a 2,722,860-byte
numeric document. Task 1.1 records package/member/storage counts.

Results (one sample per condition, instrumentation overhead applies):
- [Baseline spans, counts, response and health](profiles/before-baseline.json):
  caller abort at **90,745.113 ms**, no preflight JSON; graph root fulfilled after
  **184,970.328 ms**, outstanding work finally empty. Work survived disconnect
  for roughly 94 seconds. Root fulfillment is not a recorded ready result: the
  deliberately abandoned HTTP response cannot establish its terminal domain
  status. No successful-ready performance acceptance is claimed.
- Four package state/input/member validations, five timeline validations, ten
  timeline input-reader passes, **30 compact numeric reads**, 60 numeric source
  reconstructions, 60 numeric document reads, 780 activation recoveries,
  23,400 activation path-containment calls and 12,870 activation file reads.
  Main package readiness/approval spans ~148 s, execution input ~185 s; direct
  timeline ~90.7 s. Inclusive/concurrent spans **must not be added as wall time**.
- Discovery settled: HyperFrames 359 ms, browser 1098 ms, FFmpeg 72 ms, FFprobe
  69 ms, disk 9 ms. Fulfilled checks do not alone establish tool availability;
  their timings rule out an unresolved tool process in this sample.
- [V8 CPU profile](profiles/before-baseline.cpuprofile),
  [leaf summary](profiles/before-cpu-summary.json): hashing dominates sampled
  CPU, with ~67 s of samples in numeric group-binding `hashText` stacks;
  canonical serialization, GC (~22 s), activation recovery and string decoding
  also substantial. These are sampled diagnostic costs, not per-stage exclusive
  timings. First 90 s process CPU usage: 63.4 s user / 44.2 s system (includes
  process threads). Filesystem awaits include scheduling/contention, not pure
  device latency. Distinguish the observed high filesystem work volume from
  exclusive physical I/O duration, which this experiment does not isolate.
- [Controlled overlap](profiles/before-overlap.json), launched **only after all
  baseline spans settled**: both callers abort at ~90,004 ms; roots settle at
  **365,414 / 365,340 ms**, each with four package validations, five timeline
  validations and 30 numeric reads. Two full graphs, no admission/coalescing;
  both have zero outstanding spans at final observation. No page reload fan-out.
- Baseline max HTTP health round-trip 1069 ms; overlap max **56,609 ms**. Probes
  are in the same process, every 250 ms after completion; they miss delays before
  a probe starts and are not independent-load latency guarantees. The large
  actual round-trip still demonstrates loss of HTTP responsiveness during
  overlap. The 25.5 ms startup log field originally named processToReadyMs is
  only listen/onReady time, excluding process/import/copy/dependency construction;
  the runner field is corrected to listenToReadyMs for subsequent runs.

Final preservation checks passed for **all 404 hashes and no additional files**
in actual project, unchanged captured snapshot and measured runtime copy:
[preservation proof](profiles/preservation-after-baseline.json). Profiler process
exited 0, disposable HTTP listener closed (subsequent health connection refused),
no render child was started. Keep the original captured snapshot and measured
copy under `/tmp` for same-workload after comparison. Raw temporary log:
`/tmp/readiness-baseline-2.log`; durable results above carry the proof if it is lost.

Limitations: actual application backend stopped/unreachable; ext4 copied storage
is not live 9p storage; no machine-cold or production-load claim; intentionally
abandoned responses are not ready-performance proof; current cancellation state
is observational, with actual deadline/disconnect ownership still to implement.

## Task 1.4

Classification: exploratory/design; completion: not runtime-facing. No behavior
RED because this task selects and documents an approach without implementation.
If misclassified, the unchanged runtime source diff, measured-count/profile map
and strict artifact validation expose a runtime change or unsupported conclusion.
Ledger delta: none; ICL-1/PIL-62 In progress, ICL-2/PIL-63 and ICL-3/PIL-64 Open.

Recorded the [measured implementation selection](../design.md#measured-implementation-selection--task-14):
upper graph integration gap + acknowledged residual hashing/journals, no evidenced
regression or hung tool in this sample; consolidate operation-local package and
timeline reads with actual validated authority; preserve independent acceptance
barriers and launch validation. Select terminable domain-inspection worker with
parent deadline/admission/discovery ownership, supported by 56.6 s overlap health
latency. Select an additive narrow package/readiness endpoint (typed partial
resources, same selected-task binding) because the existing full workflow always
includes unrelated request/quality work. Preserve independent canonical dashboard
reconciliation. Whole-graph reuse first; any further pure preparation reuse must
be measured and retain actual-content/policy equality and independent raw/envelope
checks. Ready performance is explicitly unresolved; bounded failure is not its proof.

No Section 2 test or implementation has been started. Worker/DTO implementation
must honor the approved phase seams and the concrete ownership sketch in design;
any materially different contract still requires a checkpoint.

Task 1.4 verification: `openspec validate render-readiness-timeout --strict`
passed; `git diff --check` passed. Planning-only selection, no new source/test
behavior after task 1.2 verification. Task 1.3's executed profiler is the public
runtime proof for the measurement claims; the 15-second policy is not implemented.

## Section 1 continuation assessment

Section 1 is complete: 4/23 overall tasks, 4/14 in Phase 1. Phase 1 remains
incomplete. Last completed task 1.4; next task 2.1, inside Section 2's six tasks.
Build check carried unchanged: `npm run build`, passed after diagnostic changes.

Current session load: complete apply protocols, current and archived change
artifacts, cross-module diagnostics, test failures/corrections, long CPU/HTTP
measurements and ledger reasoning have accumulated. No context percentage is
available or asserted. Continuing into six substantial authority/deadline/cleanup/
concurrency tasks increases reasoning and verification risk.

Next-section workload: authority-race reproductions, operation context reuse,
worker scheduling/termination, parent subprocess cleanup, admission through actual
settlement and independent enqueue/launch freshness; broad package/timeline/
numeric/default-runtime impact and process-fixture proof. The selected approach
is documented, but its runtime acceptance remains unimplemented. No next-section
tests or code have been started.

Recoverability: tasks/checks/approval/public diagnostic interfaces are durable;
exact baseline, overlap, CPU profile and preservation results are checked in this
evidence directory. Design records measured selection and ownership; ledgers map
each remaining obligation to exact tasks. Same captured snapshot remains under
`/tmp/render-readiness-captured/workspace/story-of-jesus` for after measurement;
if lost, recapture only after matching every baseline file hash. Exact next task
and stable test directory are known. Reorientation cost is lower than carrying
all current investigation context into the next six heavy tasks.

Recommendation: **write a mid-phase handoff and continue in a fresh session**.
Await user choice before writing the authoritative handoff or starting Section 2.
No phase gate/completion or runtime-readiness claim is made.

## Section 1 handoff verification

User selected the recommended mid-phase handoff: “ok, create the handoff notes”.
Phase 1 is incomplete at 4/14 tasks (4/23 overall); next task 2.1. Initial phase
scope/interfaces remain approved; no Section 2 work started. Context assessment
is above; canonical `handoff.md` carries exact contracts and remaining owners.

Fresh checks before publishing handoff:
- `npm test -- tests/34_render-readiness-timeout --maxWorkers=2` passed: 1 file,
  4 tests, including nested cancellation observation, root/nine-dependency
  correlation, late settlement/redaction and overlap/failing sink isolation.
- `openspec validate render-readiness-timeout --strict` passed.
- Python index/local/reciprocal/task audit passed: 64 unique project index IDs;
  ICL-1/PIL-62 In progress, ICL-2/PIL-63 Open, ICL-3/PIL-64 Open; 4 checked and
  19 pending task boxes. Project: 53 Closed, 3 Deferred, 4 In progress, 4 Open;
  local: 1 In progress, 2 Open. No unrelated statuses changed.
- Build decision retained: `npm run build`, passed after diagnostic code; no
  application source changes since that task verification. No phase/full-suite
  gate is implied by this documentation handoff.

Current ledger wording was corrected to remove the stale claim that baseline
measurement task 1.3 remains pending. No obligation was closed or deferred.
Handoff publication uses a temporary sibling, verifies file/anchor links, task
progress, branch and evidence before replacement. No previous active handoff
existed, so no historical handoff needed retirement.

Final publication audit: all 28 handoff file/anchor links resolve; exactly one
MID-PHASE-HANDOFF:1 block; 4/23 and 4/14 progress and next task 2.1 match tasks.
`git diff --check` and strict OpenSpec validation passed after publication.

## Task 2.1

Classification: exploratory/design — characterize existing public renderer/package
work and authority races before task 2.2 changes behavior. Completion level: not
runtime-facing. This task adds reproduction tests only; no production code changes.
No behavior RED/GREEN claimed: asserting desired rejection now would fail, but
implementing it belongs to 2.2. Explicit current-behavior assertions document the
unsafe result rather than skipping tests or marking expected failures. **Task 2.2
must replace stale-ready assertions with typed non-ready expectations and prove
public RED before implementing the operation barrier.** The four-read baseline
is characterization, not a permanent requirement for optimized inspection.

Skipped-RED risk: if this classification is wrong, public preflight status,
returned package/approval identity, actual member hashing, work-count assertions,
existing activation/approval regressions and the TypeScript build expose changed
runtime effects. Source diff contains no production changes. Integration delta:
ICL-1/PIL-62 remains In progress; add subject-specific proof without changing
status. Operation reuse/authority implementation remains 2.2, launch freshness
2.6, runtime route wiring 3.1–3.3, final measurement 5.1. ICL-2/PIL-63 and
ICL-3/PIL-64 remain Open. No new external configuration or dependency.

Resume audit: matching branch, current HEAD `31fd622` (Section 1 Done) now includes
prior diagnostic implementation/evidence. The old handoff's uncommitted-work note
is historical; diagnostic contracts and focused 4/4 resume tests match code.
Reuse approved interfaces and test directory; build remains `npm run build`.
Project index 64 IDs: 53 Closed / 3 Deferred / 4 In progress / 4 Open. Local
1 In progress / 2 Open; PIL-62–64 reciprocal statuses/links match. No declared
blocking change. Archived PIL-60 references recovered under
`openspec/changes/archive/2026-11-03-narration-timeline-fix-and-loading-performance/`;
reviewed task 3.4 freshness/transaction proof and profiling methodology/residuals.
No historical closure is reopened or treated as proof of bounded preflight.

Acceptance-to-proof map:
- **Readiness consumers share one validated inspection:** new
  `tests/34_render-readiness-timeout/inspection-authority-characterization.test.ts`
  calls real package service, filesystem persistence, input reader and current-byte
  member validator through public renderer preflight. Approval boundary reproduces
  production metadata rereads; diagnostics observe four complete member validations
  per preflight and eight after a second independent request. This is a focused
  reproduction of Section 1's production measurement, not default-runtime closure.
- **Package/approval changes during inspection:** five deferred-check cases hold
  disk pending until all four domain reads settle, then change same-size actual
  caption bytes, activate package v2 through real public import, invalidate approval,
  replace approval ID, or change current narration upstream identity. Existing
  preflight incorrectly returns v1/old approval ready. A fresh call blocks the first,
  second, third and fifth cases; approval replacement returns ready with the new ID.
  No wall-clock assertion or delay is used. These characterize the operation-wide
  barrier gap; they do not prove task 2.2 acceptance.
- **Claimed identity cannot conceal changed bytes:** unchanged manifest/hash plus
  same-length `frozen` → `BROKEN` caption edit is rejected as `changed-member-hash`
  on fresh package readiness. Full member-validation suite retains containment,
  missing/undeclared/external members and exact size/hash checks.
- **Activation protections remain enforced:** existing `narration-activation.test.ts`
  runs all 23 cases, including blocked in-flight production consumers and rejection
  of a production snapshot spanning a complete real narration transaction. The
  new upstream-change case is an injected current-identity change, not a real
  narration transaction; the existing real transaction regression supplies that proof.
- **Stale approval/member and numeric history protections:** existing renderer
  preflight (14), approval lifecycle (5), service (3), member validation (9) and
  prepared-reference (2) suites pass. The latter preserves independent rejection of
  recomputed historical listening/reference/meaning/support/revision/chain corruption.
- **Canonical-tail placement:** existing placement inspector passes all 32
  canonical/nested/rounded-up/rounded-down and retimed/overrun/root negative cases.

Verification:
- Resume: `npm test -- tests/34_render-readiness-timeout --maxWorkers=2` →
  1 file / 4 tests passed before edits.
- Final focused command:
  `npm test -- tests/34_render-readiness-timeout tests/15_render-package-handoff-lifecycle/renderer-package-preflight.test.ts tests/15_render-package-handoff-lifecycle/render-package-service.test.ts tests/15_render-package-handoff-lifecycle/render-package-approval-lifecycle.test.ts tests/15_render-package-handoff-lifecycle/render-package-member-validation.test.ts tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts tests/32_resolve-numeric-acoustic-references/narration-activation.test.ts tests/33_narration-timeline-fix-and-loading-performance/prepared-reference.test.ts --maxWorkers=2`
  → **9 files / 98 tests passed**, including six new characterization cases.
- `npm run build` → passed (`tsc --noEmit`, includes tests).
- Initial reproduction fixture failed before reaching preflight: importing a manifest
  with the renderer fixture's noncanonical short hash was correctly rejected. Fixed
  the test arrangement by retaining valid package hashes and supplying matching
  timeline identity at the injected timeline boundary. No production code changed;
  this fixture failure is not public behavior RED.

Public surface changes: none. All fixture mutations/imports occur in disposable
`/tmp/video-creator-render-package-*` trees with cleanup in finally. No live project,
retained workload snapshot, approval, media or source changed; no render started.
Ready latency, worker/deadline cleanup and runtime integration remain unproven.
Next task: 2.2. User requested a continue-or-mid-phase-handoff choice after every
completed task; no subsequent task starts until that choice.

Task 2.1 artifact checks: `openspec validate render-readiness-timeout --strict`
passed; `git diff --check` passed. Task state committed to checklist: 5/23 overall,
5/14 Phase 1; task 2.2 remains pending. No phase gate or new handoff published.

## Task 2.2

Classification: behavior — changes preflight work sharing and rejection of mixed
or changed package authority. Completion level: **boundary implementation**.
User chose “continue” after task 2.1. Reuse existing Phase 1 interface approval;
implementation details in [design](../design.md#operation-authority-implementation--task-22)
retain internally constructed read authority, existing result types and exact
launch invariants. Worker/deadline/admission delivery remains 2.3–2.5; full default
route/client and backend gate remain 3.1–3.4. No runtime completion or latency claim.
Ledger delta: ICL-1/PIL-62 remains In progress with new subject-specific proof;
ICL-2/PIL-63 and ICL-3/PIL-64 remain Open. No new external configuration.

Coherent behavior family: equivalent current reads share one pass; fresh final
barriers reject changed member/package/upstream/approval/activation evidence;
public operations and later requests retain independent current validation.

Public RED, before production edits:
`npm test -- tests/34_render-readiness-timeout/inspection-authority-characterization.test.ts --maxWorkers=2`
→ **7/7 failed**: four validations instead of two, plus six unsafe-ready results
for same-size actual member-byte edit, package replacement, approval invalidation,
approval replacement, upstream identity change and completed real narration
transaction during a deferred disk check. No correct code removed to create RED.
After implementing package scope and freshness passes, those seven passed.
An additional production upstream/runtime adapter scenario then failed with four
timeline calls instead of two; wiring both consumers to the same service token
made it pass. Later cases in this same family were already green: five mixed
package ID/version/hash/approval-ID/member-hash negatives and fresh independent
public reads while the original preflight remains active.

Delivered internal contracts:
- `src/diagnostics/read-inspection-operation.ts`: internally owned AsyncLocalStorage
  project scope, per-pass private-key promise reuse, fresh pass replacement,
  before/after guard retention and disabled reuse after settlement. No caller
  context, global completed cache, document/hash-keyed authorization or mutation
  cache. Deadline/cancellation/surviving-work ownership is still task 2.3 onward.
- Package service's existing private readiness function shares complete validated
  package/input/member work within a pass. Metadata and execution use it, retaining
  fresh actual approval reads and exact approval version/hash gating. Real narration
  activation stamps protect the whole inspection; public calls outside this scope
  still execute the original current reads independently.
- Renderer performs package-first domain reads (so the initial activation barrier
  precedes any shared timeline evidence) with concurrent environment checks. Ready
  publication requires a second fresh domain pass, matching executable evidence,
  and final activation guard. Mixed evidence gets existing `stale-render-package`;
  actual member failure retains `changed-render-package-member` and the exact path.
  A stale inspection never returns executable package evidence.
- Default runtime's timeline reader and production package upstream adapter share
  validated timeline readiness only inside the inspection/pass. Lower numeric,
  production timing, source/document and raw/envelope validation are unchanged.
  Controlled adapter test uses real package service/persistence/member inspector
  and production upstream/renderer adapters, with injected workspace/approval/
  timeline/tool boundaries. This is boundary proof, not a full actual-project HTTP
  or successful-ready performance measurement.

Scenario map (all in the new public authority suite):
- **Readiness consumers share one validated inspection:** two complete member
  validations per ready call, four after the next request; one complete validated
  timeline per pass through production upstream/runtime adapters. Separate readiness,
  metadata and execution operations still read again (including execution's own
  approval metadata check). No completed-result cache.
- **Package or approval changes during inspection:** deferred disk matrix rejects
  all six changes and withholds executable package; subsequent retry observes the
  new approval or completed transaction as current, while real member/package/
  upstream failures remain blocked. Five static mixed-authority negatives reject
  every dependency claiming ready from inconsistent identities.
- **Claimed identity cannot conceal changed bytes:** same-size VTT edit under an
  unchanged manifest/hash blocks both final inspection and fresh independent public
  package reads, including operations made while the earlier preflight is pending.
- **Existing numeric/timing protections:** unchanged compact/source/document paths;
  executed existing numeric public-service race smoke verifies UI and compact
  readers reject changed actual document bytes with unchanged claimed hash/revision,
  script/media/raw identity changes, complete activation and absent→document/
  activation races. Stable snapshots remain ready, with exactly two source reads
  and preserved decision bytes/absence in every case (16 total).
- **Launch freshness preserved:** existing frozen-start and durable lifecycle tests
  still fail the attempt before command execution on changed launch inputs. Fixtures
  now mutate at `createAttemptWorkspace` instead of treating “second read” as launch;
  two preflight passes plus fresh worker validation are three reads. No launch
  implementation changed here; expanded enqueue/pre-command proof remains 2.6.
- **Canonical tail:** placement inspector retains all 32 canonical/nested/rounded
  positives and retiming/root/overrun negatives.

Executed verification so far:
- Initial affected run:
  `npm test -- tests/10_storyboard-renderer-output tests/13_production-narration-timeline tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime tests/29_add-natural-scene-pauses tests/32_resolve-numeric-acoustic-references tests/33_narration-timeline-fix-and-loading-performance tests/34_render-readiness-timeout --maxWorkers=2`
  → 1552 passed / 9 failed / 1 opt-in skipped across 137 files. Three assertions
  were launch fixtures whose call-count trigger now fired in the final preflight
  pass; corrected those to the actual preparation seam (production checks retained).
  Remaining failures: loopback `listen EPERM` in sandbox, one child-output fixture
  returning timed-out at its 2-second bound, four producer calls with empty stdout.
  The latter process failures were observed, not silently classified as setup errors.
- Targeted rerun:
  `npm test -- tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts tests/29_add-natural-scene-pauses/pacing-package-placement.test.ts tests/29_add-natural-scene-pauses/acoustic-process.test.ts tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts --maxWorkers=1`
  → **4 files / 13 tests passed**, outside sandbox for disposable loopback binding.
  No test timeout, process-output policy or producer implementation changed. A
  separate single-case producer rerun also passed in the sandbox. Concurrent child
  instability is recorded; no stronger root-cause claim or broad clean pass inferred.
- Final focused run after package-first barrier ordering:
  `npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output/renderer-preflight.test.ts tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime/production-render-runtime.test.ts tests/17_complete-local-render-runtime/renderer-durable-lifecycle.test.ts tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts --maxWorkers=2`
  → **28 files / 158 tests passed**, including 14 new authority cases and four
  diagnostic cases. Diagnostics now report two domain passes and one tool pass.
- `npm run build` passed after final code changes (includes all test TypeScript).
- Numeric acceptance smoke: copied archived
  `openspec/changes/archive/2026-11-03-narration-timeline-fix-and-loading-performance/evidence/verify-numeric-read-races.mts`
  to `/tmp/render-readiness-task-22-numeric-races.mts`, replacing only its
  `../../../../src/` and `../../../../tests/` import prefixes with absolute current
  repo paths (archive relocation otherwise breaks imports). Executed
  `NODE_ENV=test node --import tsx /tmp/render-readiness-task-22-numeric-races.mts`
  → exit 0, **16 public race/absence checks passed**, disposable projects removed.
- Adding the exact member diagnostic assertion initially placed it before the
  `stale` result declaration in a test; corrected its location. Final focused
  run and build above include the correction; this test-edit mistake is not RED.

Public API/DTO/persistence changes: none. Existing renderer readPreflight,
production runtime construction, package readiness/metadata/execution paths and
upstream adapter behavior now consume the internal seam. No new route, worker,
15-second policy, discovery cleanup or admission is claimed. All mutations/imports
in tests use disposable roots; no live project or retained measured snapshot is
changed, no live render starts. Final suite and artifact proof appears below. Task state is updated only after
that proof and its subject-specific ledger update.


### Task 2.2 final verification

`npm test -- --maxWorkers=1` → **exit 0, 418 files / 3051 tests passed**;
6 opt-in files / 8 tests skipped (424 files / 3059 cases discovered), 724.78 s.
Executed outside the network sandbox so disposable loopback tests could bind;
all producer, process, package, timeline, numeric, frontend and route regressions
passed in this serial repository run. Real render/browser/creative acceptance
gates stayed opt-in and skipped. Initial concurrent-run failures remain documented
above; this is the clean final repository result on unchanged final source.
Final build command: `npm run build` → exit 0 (`tsc --noEmit`).

No application server, PID/log changes or unrelated generated worktree files
remain. Test-owned temporary roots are removed by their cleanup hooks. Retained
`/tmp/render-readiness-task-22-*.log` and rebased numeric acceptance script are
supplemental diagnostics; exact commands/counts/limitations are durable here.
All same captured/live project performance, byte-preservation resweep, worker exit,
subprocess cleanup, 15-second deadline and admission proof remain with their exact
later tasks (2.3–2.6, 3.1–3.4 and 5.1/5.3/5.4). No live render was started.

Checklist boundary: **6/23 overall, 6/14 Phase 1**; task 2.2 complete, next task
2.3. ICL-1/PIL-62 In progress, ICL-2/PIL-63 Open, ICL-3/PIL-64 Open; project index
counts remain 53 Closed / 3 Deferred / 4 In progress / 4 Open. No obligation was
closed/deferred and no phase gate or authoritative handoff was published. User's
per-task continue-or-handoff decision is required before task 2.3 begins.

Task 2.2 final artifact checks: `openspec validate render-readiness-timeout --strict`
and `git diff --check` passed. Reciprocal/index/task audit passed: 64 unique PIL
IDs, all three scoped links/statuses match, 6 checked / 17 pending task boxes.


## Task 2.2 handoff assessment

User requested checkpoints after every completed task to judge remaining usage,
then selected “create the handoffs” after task 2.2. This explicitly authorizes a
**task-boundary mid-phase handoff inside Section 2**. It does not mean Section 2
or Phase 1 is complete. No task 2.3 code/tests have begun.

Current session load: orientation, diagnostic/profile evidence, two tasks' public
reproductions/RED/GREEN, operation authority/barrier reasoning, production adapter
wiring, launch fixture corrections, numeric smoke, repository suite and ledgers
are accumulated. No platform context/usage percentage is available or invented.

Next workload: task 2.3 introduces typed named timeout/error results, 15-second
parent deadline, cancellation and terminable worker scheduling for measured CPU.
Task 2.4 then owns five-second discovery kill/reap; 2.5 admission held through real
settlement; 2.6 independent launch validation; Section 3 default route/client and
partial resources. Known worker ownership is approved in design, but any materially
new protocol/contract choice still needs the normal interface checkpoint. Work
requires deterministic fake-clock/deferred tests and real controlled-worker proof.

Recoverability: current code, exact scope lifetime/ordering, proof commands,
failures/corrections and remaining owners are recorded in task 2.2 and design.
Stable test directory, build command and exact next task are known. Preserve
uncommitted changes on HEAD 31fd622; no commit was created in this session. Resume
from the new authoritative handoff and its required context; do not replay the
expensive baseline or twelve-minute full suite solely to reorient.

Recommendation and user choice: write a mid-phase handoff and start a fresh
session. The user overrides the default section-only checkpoint granularity;
remaining Section 2 tasks stay in Phase 1. Their per-task continue/handoff preference
also remains binding on resume.

## Task 2.2 handoff verification

Application code/tests have not changed since task 2.2's final build and clean
repository suite. Fresh handoff check:
`npm test -- tests/34_render-readiness-timeout --maxWorkers=2` → **2 files /
18 tests passed** (14 authority, four diagnostics). Carry `npm run build` from
approved scope and final task proof; no phase gate is inferred. Strict OpenSpec,
diff, reciprocal ledger/task and link checks accompany handoff publication below.
Project counts remain 53 Closed / 3 Deferred / 4 In progress / 4 Open; local
1 In progress / 2 Open. All three scoped reciprocal statuses match. Ledger wording
now separates executed task 2.2 authority/launch regressions from remaining worker,
deadline/admission/default-route and representative-performance acceptance; no
status or ownership transition. Work remains 6/23 overall and 6/14 Phase 1.

## Superseded handoff after Section 1

Historical Phase 1 section-boundary handoff after task 1.4 (4/23 overall),
superseded by the user-selected task-boundary handoff after task 2.2. Its original
uncommitted-work note and next-task instruction describe that earlier boundary.
Relative links below are rebased from the change root to this evidence directory;
markers are explicitly historical. All predecessor content is retained.
Original handoff SHA-256: `eafa90bed5a8de6a00188f33dde90f046252f5c56fc565e62181157dfa3743da`.

<!-- HISTORICAL-MID-PHASE-HANDOFF:1 -->
# Phase 1 Section Handoff — INCOMPLETE

> User-selected section-boundary handoff. Resume Phase 1; this is not phase completion.

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**Trigger:** Section 1 complete; user chose “ok, create the handoff notes”. Recommendation: fresh session for Section 2's six substantial tasks.
**Boundary assessment:** Extensive artifact, cross-module diagnostic and profiling context accumulated; next work spans authority, workers, subprocess cleanup and concurrency. Exact decisions/results are durable and recoverable; see [assessment](../evidence/phase-1.md#section-1-continuation-assessment).
**Progress:** 4/23 overall; Phase 1: 4/14. Phase 1 covers Sections 1–3; Phase 2 covers Sections 4–5 (9 tasks). Phase plan and initial interfaces approved in this conversation (“i approve”).
**Completed section:** 1 — Establish the production bottleneck.
**Next section:** 2 — Implement consistent bounded inspection.
**Last completed task:** 1.4 — classify measured costs and select implementation strategy.
**Next task:** 2.1 — focused public renderer/package repeated-read and authority-race reproductions, retaining stale-member/approval and canonical-tail coverage. No Section 2 tests or code started.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` — passed after diagnostic implementation; retained for the phase gate. [Decision/proof](../evidence/phase-1.md#approved-scope-and-interfaces).

## Focused verification

- `npm test -- tests/34_render-readiness-timeout --maxWorkers=2` → fresh handoff check: 1 file / 4 tests passed.
- `openspec validate render-readiness-timeout --strict` → passed.
- `git diff --check` → passed.
- Relevant index/local status, reciprocal links and task count audit → 64 unique project records; three scoped reciprocal statuses match; 4 checked / 19 pending.
- Earlier affected run: `npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output/renderer-preflight.test.ts tests/15_render-package-handoff-lifecycle tests/33_narration-timeline-fix-and-loading-performance --maxWorkers=2` → 31 files / 140 tests passed before adding the fourth diagnostics test. This is focused proof, not a phase/full-suite gate.

## RED/GREEN evidence and delivered surfaces

[Task 1.2](../evidence/phase-1.md#task-12) records public RED (3 failed missing-diagnostic assertions), GREEN and final four scenarios. Only diagnostics are implemented; deadlines, cancellation, admission, reuse, workers, narrow endpoint and UI fixes remain unimplemented.

- `src/diagnostics/read-inspection.ts`: opt-in AsyncLocalStorage request scope; safe package identity, parent spans, elapsed times, invocation counts, outstanding work and observed cancellation. Late work remains tracked after aggregate rejection; failing sinks cannot change outcomes. No result cache or cancellation behavior.
- `StoryboardRendererServiceDependencies.inspectionDiagnostics` and `ProductionRenderRuntimeOverrides.inspectionDiagnostics`: optional injectable sink/clock/observed signal, forwarded through default runtime overrides. All nine package-preflight dependencies instrumented.
- Nested instrumentation in package service/input/upstream, approval workflow, timeline service/input, numeric service, production speech timing and narration activation. No source contents, raw errors or absolute paths copied into diagnostic events; no automatic HTTP telemetry publication.
- Worktree changes are uncommitted on the matching branch; preserve them. No commits were created. Source baseline HEAD: `01ba5399aee7c3cf8a4ec0cf86ed3ca6ab6fe1c9`.

## Measured findings and carried decisions

[Complete selected approach](../design.md#measured-implementation-selection--task-14) is required context.

- One copied-workload graph settled in **184,970 ms**; caller aborted at **90,745 ms**, leaving ~94 seconds of server work. Two overlapping graphs settled in **365,414 / 365,340 ms**, after both callers aborted at ~90 seconds.
- Each preflight ran four package validations, five timeline validations and **30 compact numeric reads**. Tool checks settled within ~1.1 seconds. CPU samples show repeated numeric-binding hashing, serialization, GC and activation work; overlap health round-trip peaked at **56.6 seconds**. Inclusive spans overlap and must not be summed as wall time.
- Classification: upper package/readiness integration duplication plus acknowledged residual hashing/journal costs; no evidenced regression or hung tool in this sample. Existing shipped compact numeric implementation is reached and must be preserved.
- Consolidate equivalent work within one internally constructed inspection using real current evidence. Preserve full member bytes/containment, actual source/document equality/rereads, activation barriers, independent raw/envelope validation and exact approval identity. No completed cross-request cache; independent enqueue/pre-command validation cannot reuse preflight authority.
- Selected scheduling: terminable worker for expensive default domain inspection; parent owns 15-second deadline/admission/response and separate discovery children capped at five seconds/remaining budget. Keep admission until actual worker exit and child/uncancellable-work cleanup. A Promise.race alone is insufficient. Prove scheduling/cleanup through default runtime, not just injected mocks.
- Selected narrow read: additive `GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`, with existing typed partial-resource semantics for handoff/preview/readiness/approval and render-stage evidence under one inspection. Excludes dashboard projection, request preparation and quality work. Exact DTO must be checked against shared types before implementation. Preserve existing endpoints and independently bound required full-workflow resources. Phase 2 reconciles the canonical dashboard independently with navigation/request ownership.
- Under-ten-second successful-ready target remains **unproven**. Abandoned responses/root fulfillment are not ready proof. Bounded failure never substitutes for that acceptance. Any materially different interface/approach requires the skill's checkpoint before implementation.

## Preserved workload and execution constraints

Project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`, task `local-shell-70a778d9-0f35-4638-8185-f7ef36c70762` remains imported/valid. Package `story-of-jesus-devotional` v1, hash `sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`; exact approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f` remains saved.

- Live root `/mnt/e/Video_Projects/story-of-jesus` (9p); baseline 404 files / 169,192,064 bytes; 119 members, 18 audio tracks, 12 activation journals, 11 numeric history events. **Do not regenerate, import, approve, change live project state or start a live render.** Retain canonical-tail rounding fix and regression coverage already committed.
- Preserved unchanged snapshot: `/tmp/render-readiness-captured/workspace/story-of-jesus`; measured runtime copy: `/tmp/readiness-baseline-2/workspace/story-of-jesus` (ext4). Keep for after comparisons. If absent, recapture only after verifying every [baseline hash](../evidence/preservation-baseline.json); changed live data cannot silently become the same-workload baseline.
- All 404 hashes and absence of extra files verified in live/snapshot/measured copy after measurements. Actual backend refused health connections both inside/outside sandbox; actual running revision and actual-project HTTP performance remain unavailable.
- Profiler exited 0 and its disposable HTTP listener closed. No render launched; no repo smoke PID/log changes. Failed `/tmp/readiness-baseline-1` copy removed; retained `/tmp` snapshots/results are intentional comparison artifacts.
- Local HTTP profiling requires execution outside the network sandbox (initial bind returned EPERM). Node v22.19.0, existing npm dependencies, HyperFrames 0.7.26, FFmpeg/FFprobe/Chrome present. No new provider/model/key or env var. Ordinary tests should use fake clocks/deferred promises/work counts; real discovery cleanup uses controlled children. See task 1.3 for exact command and limits.

## Required context

- [Tasks](../tasks.md) completely: approved phase plan, next task and remaining scope.
- [Proposal](../proposal.md), [design](../design.md) completely: goals, invariants and measured implementation selection.
- Complete change specs: [renderer](../specs/storyboard-renderer-output/spec.md), [package lifecycle](../specs/render-package-lifecycle/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md).
- Complete shipped [numeric speech](../../../../specs/numeric-speech-normalization/spec.md), [package lifecycle](../../../../specs/render-package-lifecycle/spec.md), [renderer](../../../../specs/storyboard-renderer-output/spec.md): preserve public validation and launch contracts; read complete shipped shell spec before using its full route/UI contracts.
- [Local ledger](../integration-ledger.md); project [index](../../../../../planning/integration-ledger.md), scoped PIL-62–64. Resolve relevant archived numeric evidence through the skill's archive fallback rather than treating stale active paths as missing implementation.

## Supporting evidence

- [Approved scope/interfaces](../evidence/phase-1.md#approved-scope-and-interfaces), [identity/preservation baseline](../evidence/phase-1.md#task-11), [diagnostic contracts/tests](../evidence/phase-1.md#task-12).
- [Measurement methodology, exact command and limitations](../evidence/phase-1.md#task-13), [selection proof](../evidence/phase-1.md#task-14), [handoff verification](../evidence/phase-1.md#section-1-handoff-verification).
- [Baseline counts/spans](../evidence/profiles/before-baseline.json), [CPU profile](../evidence/profiles/before-baseline.cpuprofile), [CPU leaf summary](../evidence/profiles/before-cpu-summary.json), [overlap](../evidence/profiles/before-overlap.json), [post-measurement preservation](../evidence/profiles/preservation-after-baseline.json).
- Archived performance [methodology/residual costs](../../2026-11-03-narration-timeline-fix-and-loading-performance/evidence/profiles/README.md), especially Representative application comparison; do not rerun the expensive baseline just to resume.

## Integration state and unfinished owners

Project index: **53 Closed / 3 Deferred / 4 In progress / 4 Open**. Local: **1 In progress / 2 Open**. All three scoped reciprocal links/statuses match.

- ICL-1 ↔ PIL-62 **In progress**: diagnostics/baseline verified; reuse, authority races, workers/deadlines/admission/default routes remain 2.1–3.4; final successful-ready/preservation acceptance 5.1/5.3/5.4.
- ICL-2 ↔ PIL-63 **Open**: identity-bound mutation acknowledgment, refresh/retry/navigation and UI/default workflow acceptance remain Phase 2 tasks 4.1–4.5/5.3/5.4.
- ICL-3 ↔ PIL-64 **Open**: discovery deadline/kill/reap and actionable setup remain 2.3–2.5/3.1 and 5.2–5.4. Current measurements are not cleanup-policy implementation proof.
- No declared blocking change. Acoustic PIL-45–49 remain independently owned by `improve-acoustic-boundary-recovery`; Deferred PIL-6/36/37 are unrelated and unchanged. No closure/deferral transition claimed.

**Resume:** Clear context → `/opsx:apply render-readiness-timeout` (or `$openspec-apply-change render-readiness-timeout`). Read/cross-check this handoff and linked proof; rerun focused checks, then resume the approved Phase 1 from task 2.1. Apply the next section checkpoint after Section 2.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:1 -->


### Task 2.2 handoff publication

Published the single `handoff.md` from a temporary sibling after audit: **40 new
handoff file/anchor links resolve**, every rebased predecessor link resolves,
and undoing only link-base/marker changes reconstructs the complete original
handoff byte-for-byte. Old handoff is historical under
`Superseded handoff after Section 1`; only the new handoff selects resumption.
Task counts 6 checked / 17 pending, 6/14 Phase 1 and next task 2.3 match; matching
branch/HEAD and internal symbols/ordering checked. Project index has 64 unique
records, scoped PIL-62–64 reciprocal statuses/links match, local counts unchanged.
No code/test changes after the fresh 18-test handoff check; build decision retained.
The user explicitly selected task-boundary handoff, so no task 2.3 work begins.

After publication: `openspec validate render-readiness-timeout --strict` passed;
`git diff --check` passed. No temporary handoff sibling remains.


## Superseded handoff after task 2.2

Historical **incomplete Phase 1 task-2.2 checkpoint**, superseded by the task-2.3 handoff. Not resume authority. Original SHA-256: `17f37eeab12620a9bbdb20c838024cf791e690939877b56e9b7fd11d4275c6cd`. Prose preserved; relative Markdown links rebased from the change root to this evidence directory, active markers relabeled historical. Inline source paths retain their original project/change base.

<!-- HISTORICAL-MID-PHASE-HANDOFF:1 -->
# Phase 1 Task Handoff — INCOMPLETE

> User-selected task-boundary handoff inside Section 2. Resume Phase 1 at task 2.3.
> Section 2 and Phase 1 remain incomplete.

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**Trigger/user choice:** After task 2.2, user chose “create the handoffs”. The user explicitly requested a continue-or-mid-phase-handoff choice after **every completed task** for this session; carry that preference on resume. This overrides default section-only checkpoint granularity.
**Boundary assessment:** Two tasks, authority/barrier design, cross-module wiring and full regression evidence accumulated. Next work introduces worker/deadline/cancellation ownership. Recommend a fresh session; decisions are recoverable from code and exact proof. [Assessment](phase-1.md#task-22-handoff-assessment).
**Progress:** **6/23 overall; Phase 1: 6/14**. Phase 1 covers Sections 1–3; Phase 2 covers Sections 4–5 (nine tasks). Original phase scope/interfaces remain approved (“i approve”); task 2.2 continuation was explicitly authorized.
**Completed section:** Section 1 only. Section 2 tasks 2.1–2.2 are complete; 2.3–2.6 remain pending.
**Current/next section:** 2 — Implement consistent bounded inspection; Section 3 follows its continuation checkpoint.
**Last completed task:** 2.2 — internal inspection reuse with fresh authority barriers.
**Next task:** **2.3 — 15-second inspection deadline, named typed timeout/error outcomes, cancellation and terminable worker scheduling.** No task 2.3 tests/code have started.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` — passed after final task 2.2 code; retain at phase/final gates. [Original approval](phase-1.md#approved-scope-and-interfaces), [current proof](phase-1.md#task-22-final-verification).
**Worktree:** HEAD `31fd6223e594ced1c6460e43f9a9f418ca9b9302` (`Section 1 Done`), with task 2.1–2.2 implementation/tests/artifacts **uncommitted**. Preserve them. No commit created this session.

## Verification to retain and rerun

- Fresh handoff check: `npm test -- tests/34_render-readiness-timeout --maxWorkers=2` → **2 files / 18 tests passed** (14 authority + four diagnostics). Rerun this focused check before resuming.
- Task 2.2 final focused command: `npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output/renderer-preflight.test.ts tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime/production-render-runtime.test.ts tests/17_complete-local-render-runtime/renderer-durable-lifecycle.test.ts tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts --maxWorkers=2` → **28 files / 158 tests passed**.
- Task 2.2 repository run: `npm test -- --maxWorkers=1` → **418 files / 3,051 tests passed**, six opt-in files / eight tests skipped (424 / 3,059 total), 724.78 s; outside sandbox for disposable socket tests. Build passed. This is executed regression evidence, not Phase 1 completion or readiness-performance acceptance.
- Task 2.2 numeric smoke → **16 public race/absence checks passed**; exact source/import rebasing command and preservation proof are in task evidence. Do not depend solely on its `/tmp` script/log.
- `openspec validate render-readiness-timeout --strict`, `git diff --check`, reciprocal ledger/task/file-anchor audits: see [handoff verification](phase-1.md#task-22-handoff-verification).
- Initial concurrent run had fixture call-count failures, sandbox socket denial and child-output instability. Fixtures now mutate at actual preparation; affected process tests and final serial repository suite pass. Do not silently treat the original failed run as green. [Failure/correction history](phase-1.md#task-22).

## RED/GREEN and current implementation

[Task 2.1](phase-1.md#task-21) characterized four member validations and unsafe stale-ready races. [Task 2.2](phase-1.md#task-22) changed those into public acceptance: initial **7/7 RED**, then GREEN; production timeline sharing separately failed four-versus-two before wiring, then passed. The authority suite's current assertions require rejection; do not restore task 2.1's historical unsafe-ready assertions.

- `src/diagnostics/read-inspection-operation.ts` owns an internal AsyncLocalStorage project operation: `runReadInspection`, `shareInspectionRead`, `freshInspectionPass`, `retainInspectionBarrier`, `verifyInspectionBarriers`. Private service tokens share validated read promises only within a pass. Root settlement disables reuse even for descendants. No caller-supplied context/hash authority, completed cache, numeric/document cache or mutation authority; not exported by `src/index.ts`.
- `createRenderPackageService` shares its complete private readiness read across readiness, approval metadata and execution consumers in a pass. It captures real narration activation identity before upstream reads and checks it at final publication. Standalone public operations remain fresh, including while another request is pending.
- `readPackagePreflight` constructs the operation. Each pass reads package readiness first so its activation barrier precedes any shared timeline evidence; then approval/execution/direct timeline consumers reuse equivalent package/timeline validation. Tools run concurrently with the first domain pass and execute once.
- Ready publication requires a **second fresh domain pass**, matching package/execution/approval evidence and final activation guard. Package ID/version/hash, member and exact approval mismatches block with existing typed issues. Final changed-member failures preserve their exact member diagnostics. Stale results withhold executable `renderPackage` evidence. Keep this ordering when introducing workers.
- `createProductionRenderRuntime`'s default timeline reader and `createProductionRenderPackageUpstreamReader` use the same timeline-service token. Controlled proof: **two member validations and two timeline validations per ready inspection**, one per pass; later requests/public operations validate afresh. This does not prove representative actual-workload numeric counts or latency.
- Existing source/document rereads, actual-content equality, compact numeric authority, raw/envelope checks, complete member-byte/containment checks and independent launch validation remain intact. No public DTO, route or persisted schema changed in 2.2.
- Launch fixture regressions now inject changes at `createAttemptWorkspace`, rather than a second-read count. Existing fresh worker rejection remains proven; expanded enqueue/pre-command authority matrix is still task 2.6. Diagnostic tests expect two domain passes and one tool pass.
- Original diagnostic seam remains: opt-in `StoryboardRendererServiceDependencies.inspectionDiagnostics` / `ProductionRenderRuntimeOverrides.inspectionDiagnostics`, safe identity/correlation/counts/elapsed/outstanding events in `src/diagnostics/read-inspection.ts`; nested package/approval/timeline/numeric/activation instrumentation. The diagnostics signal is still observational, not cancellation ownership.

## Carried strategy and unfinished acceptance

Read [measured selection](../design.md#measured-implementation-selection--task-14) and [implemented authority details](../design.md#operation-authority-implementation--task-22).

- Selected scheduling remains a **terminable worker** for expensive default domain inspection. Parent owns the **15-second** deadline, response/admission and discovery children; worker must not orphan tools. Discovery has **five seconds or remaining operation budget** and kill/reap ownership in 2.4. Preserve render/output-inspection budgets.
- A Promise.race alone is insufficient: demonstrate deadline dispatch under synchronous CPU and actual worker termination/default-runtime behavior. Keep admission until actual worker exit, child cleanup and uncancellable work settle. No worker/deadline/cancellation/admission implementation is delivered yet (2.3–2.5).
- Do not let preflight evidence authorize enqueue or command execution; retain independent current validation. Task 2.6 owns expanded member/upstream/approval race and preservation proof.
- Selected narrow read remains additive `GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`, with typed partial resources for selected handoffs, package preview/readiness/approval and render attempt/log/output evidence under one inspection. No dashboard/request-preparation/quality dependency. Exact DTO still requires checking against current shared types; 3.1–3.3 own default route/client wiring, independent full-workflow bounds and partial failures. Phase 2 owns immediate identity-bound mutation acknowledgment and separate canonical dashboard reconciliation.
- Reuse recorded interface approval when unchanged; checkpoint any materially new worker protocol, union/DTO or ownership contract before implementing it. Use deferred promises/fake clocks/work counts for ordinary tests, plus real controlled worker/child fixtures for lifecycle proof.
- **Under-ten-second successful-ready target remains unproven.** Two-pass work-count tests, timeout responses and abandoned roots are not representative successful-ready acceptance. Task 5.1 must measure the same captured workload and accessible actual project; preserve an Open acceptance if readiness misses the target.

## Preserved workload and execution constraints

Section 1's last verified identity: project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`, task `local-shell-70a778d9-0f35-4638-8185-f7ef36c70762`, package `story-of-jesus-devotional` v1, hash `sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`, approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f`. Task 2.1–2.2 did not access/mutate this workload; no fresh live identity/hash audit is claimed.

- Live root `/mnt/e/Video_Projects/story-of-jesus` (9p); baseline **404 files / 169,192,064 bytes**, 119 members, 18 audio tracks, 12 activation journals, 11 numeric history events. **Do not regenerate/import/approve, alter live state or start a live render.** Preserve committed canonical-tail rounding fix and its 32-case placement suite.
- Retain unchanged snapshot `/tmp/render-readiness-captured/workspace/story-of-jesus` and measured copy `/tmp/readiness-baseline-2/workspace/story-of-jesus` (ext4). If lost, recapture only after matching every [baseline hash](preservation-baseline.json); changed live data cannot become the same-workload baseline.
- Historical baseline: graph settled **184,970 ms**, caller aborted **90,745 ms**; overlap **365,414 / 365,340 ms**; four package / five timeline / 30 compact numeric reads per preflight. Tools settled within ~1.1 s; CPU hashing/serialization/GC and activation work dominate, with overlap health round-trip **56.6 s**. Inclusive spans overlap; do not sum them as wall time. This is copied-workload evidence, not ready-performance proof.
- Actual backend was unreachable inside/outside sandbox during Section 1; actual running revision/project HTTP latency remains unverified. Do not start a live backend to substitute for preserved-live read evidence (read-side recovery may write).
- Node v22.19.0 and installed repository dependencies/HyperFrames 0.7.26, FFmpeg/FFprobe/Chrome were available during prior checks. Existing requirements only; no new provider/key/model/env var. Socket tests/profiling need execution outside network sandbox. Prefer one worker for broad process-heavy tests: concurrent child-output instability was observed, while the final serial suite passed.
- Tests mutate only disposable roots. No application server/PID/log changes or unrelated generated worktree files remain. Preserve comparison snapshots; `/tmp` task-22 logs and rebased smoke script are supplemental, not sole durable proof.

## Required context

- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md), including measured selection and task 2.2 authority implementation: approved scope, worker/narrow-route decisions and exact remaining tasks.
- Complete change specs: [renderer](../specs/storyboard-renderer-output/spec.md), [package lifecycle](../specs/render-package-lifecycle/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md).
- Complete shipped [numeric speech](../../../../specs/numeric-speech-normalization/spec.md), [package lifecycle](../../../../specs/render-package-lifecycle/spec.md), [renderer](../../../../specs/storyboard-renderer-output/spec.md); complete shipped shell spec before using its route/UI contracts.
- [Approved interfaces](phase-1.md#approved-scope-and-interfaces), [task 2.2](phase-1.md#task-22) completely: still-binding internal scope/pass/activation ordering, scenario proof, failures and limitations.
- Read/cross-check `src/diagnostics/read-inspection-operation.ts`, `src/render/storyboard-renderer-service.ts` (inspection and enqueue/worker validation), `src/render-package/render-package-service.ts`, `src/render-package/production-upstream-reader.ts`, `src/render/production-render-runtime.ts`, and `tests/34_render-readiness-timeout/` before modifying worker orchestration. Inspect existing tool adapters/command execution boundaries for 2.3/2.4; do not change their render-execution budgets.
- [Local ledger](../integration-ledger.md), project [index](../../../../../planning/integration-ledger.md) and PIL-62–64. Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`; use archive fallback for stale prior-change paths.

## Supporting evidence

- [Baseline identities/preservation](phase-1.md#task-11), [diagnostics](phase-1.md#task-12), [measurement/limitations](phase-1.md#task-13), [selection](phase-1.md#task-14).
- [Initial reproductions](phase-1.md#task-21), [implementation/RED-GREEN/scenarios](phase-1.md#task-22), [final suite/build](phase-1.md#task-22-final-verification), [fresh handoff proof](phase-1.md#task-22-handoff-verification).
- [Baseline spans/counts](profiles/before-baseline.json), [CPU leaf summary](profiles/before-cpu-summary.json), [overlap](profiles/before-overlap.json), [post-baseline preservation](profiles/preservation-after-baseline.json). Original CPU profile retained beside those files; do not rerun baseline merely to resume.
- Archived performance [methodology/residuals](../../2026-11-03-narration-timeline-fix-and-loading-performance/evidence/profiles/README.md), Representative application comparison section; relevant archived numeric race proof resolved in task 2.2.
- [Superseded Section 1 handoff](phase-1.md#superseded-handoff-after-section-1) is historical only; it cannot select the next task.

## Integration state and exact remaining owners

Project active/index: [planning/integration-ledger.md](../../../../../planning/integration-ledger.md); archive: [planning/integration-ledger-closed.md](../../../../../planning/integration-ledger-closed.md). **53 Closed / 3 Deferred / 4 In progress / 4 Open**, 64 unique records. Local [ledger](../integration-ledger.md): **1 In progress / 2 Open**. Scoped reciprocal links/statuses match; none closed/deferred this session.

- ICL-1 ↔ PIL-62 **In progress**: diagnostics, measurements and task 2.2 authority/reuse boundary verified. Worker/deadline/admission and expanded launch proof: **2.3–2.6**; default routes/client/partial resources/backend gate: **3.1–3.4**; representative successful-ready/preservation/final audit: **5.1/5.3/5.4**.
- ICL-2 ↔ PIL-63 **Open**: identity-bound mutation acknowledgment, refresh/retry/navigation/default UI acceptance: **4.1–4.5/5.3/5.4**.
- ICL-3 ↔ PIL-64 **Open**: deadline/discovery kill/reap/setup behavior: **2.3–2.5/3.1**; actionable documentation/final setup audit: **5.2–5.4**. Existing test passes are not the new cleanup-policy proof.
- No declared blocking change. Acoustic PIL-45–49 remain independently owned by `improve-acoustic-boundary-recovery`; unrelated Deferred PIL-6/36/37 unchanged.

**Resume:** Clear context and run `$openspec-apply-change render-readiness-timeout` (or `/opsx:apply render-readiness-timeout`). Cross-check this handoff, required context, current code/ledgers and focused checks, then resume **task 2.3 in the same approved Phase 1**. After each completed task ask whether to continue or write a mid-phase handoff; apply the normal section checkpoint after Section 2. Do not start Phase 2 before the Phase 1 gate/handoff.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:1 -->


### Task 2.3 handoff publication

Published the single authoritative task-2.3 checkpoint in `handoff.md` after
verifying 141 file/anchor links, all 64 unique project index IDs/counts, the three
scoped reciprocal ledger records, 7/23 overall and 7/14 Phase 1, next task 2.4,
branch/HEAD and `npm run build` continuity. The predecessor prose/contract was
verified recoverable by reversing its link/marker transformation before
replacement. No temporary sibling remains. Strict OpenSpec validation and diff
checks passed after publication. No task 2.4 source/test edits, new commit,
phase-completion claim or live-project action occurred. Stop for fresh-context
resume under the published handoff.


## Superseded handoff after task 2.3

Historical Phase 1 task-boundary checkpoint after task 2.3, superseded by the
user-selected Section 2 handoff. Its old progress, worktree and remaining-work
claims are historical only. Full content retained; relative links rebased from
the change root to this evidence directory and active markers made historical.

<!-- HISTORICAL-MID-PHASE-HANDOFF:1 -->
# Phase 1 Task Handoff — INCOMPLETE

> User-selected task-boundary handoff inside Section 2. Resume Phase 1 at task 2.4.
> Section 2 and Phase 1 remain incomplete.

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**Trigger/user choice:** After task 2.3 the user said “create the handoff”. Ask whether to continue or create a mid-phase handoff after **every completed task** on resume; this explicit preference overrides section-only checkpoint granularity.
**Boundary assessment:** Orientation, deadline/worker ownership, the approved recovery-policy correction, public RED/GREEN, two regression runs and integration evidence accumulated. Next work introduces discovery subprocess kill/reap. A fresh session is appropriate; exact decisions are recoverable from code and linked proof. [Assessment](../evidence/phase-1.md#task-23-handoff-assessment).
**Progress:** **7/23 overall; Phase 1: 7/14**. Approved Phase 1 covers Sections 1–3; Phase 2 covers Sections 4–5 (nine tasks).
**Completed section:** Section 1 only. Section 2 tasks 2.1–2.3 complete; 2.4–2.6 pending.
**Current/next section:** 2 — Implement consistent bounded inspection; Section 3 follows its continuation checkpoint.
**Last completed task:** 2.3 — deadline, named failures, cancellation and read-only terminable worker boundary.
**Next task:** **2.4 — five-second/remaining-budget discovery commands, timeout/disconnect kill/reap and actionable tool/disk failures.** No 2.4 tests or implementation started.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` — passed on final task 2.3 source; retain at phase/final gates. [Original approval](../evidence/phase-1.md#approved-scope-and-interfaces), [final proof](../evidence/phase-1.md#task-23-final-verification).
**Worktree:** HEAD `18ab74cb691e79f1e6607ccbbee72f5ca0ab97ae` (`Tasks 2.1 and 2.2 Done`). Task 2.3 code/tests/artifacts and this handoff are **uncommitted**; preserve them. No commit created this session.

## Verification to retain and rerun

- Fresh handoff check: `npm test -- tests/34_render-readiness-timeout --maxWorkers=1` → **4 files / 48 tests passed** (23 deadline/settlement, seven worker, 14 authority, four diagnostics). Rerun before editing on resume.
- Final affected command: `npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts --maxWorkers=1` → **54 files / 268 tests passed**, one opt-in real-render file/test skipped. Includes all 32 canonical placement cases.
- Final repository command: `npm test -- --maxWorkers=1` → **420 files / 3,081 tests passed**, six opt-in files / eight tests skipped (426 / 3,089 total), 732.58 s; outside sandbox for disposable loopback fixtures. `npm run build` passed. This proves regression, not Phase 1 completion or representative ready performance.
- Strict OpenSpec, diff, reciprocal ledger/count/file-anchor checks: [handoff verification](../evidence/phase-1.md#task-23-handoff-verification).
- The earlier full run was interrupted (exit 130) after the approved read-only correction made it obsolete. The final run above started after all source edits and passed. Earlier TypeScript errors and the changed diagnostics assertion were corrected; [task proof/history](../evidence/phase-1.md#task-23).

## Approved contracts and current implementation

Read [task 2.3 contracts/scenarios](../evidence/phase-1.md#task-23-delivered-contracts-and-acceptance-map) and [read-only policy](../design.md#approved-worker-recovery-policy--task-23). User approved the worker contract (“it does”), then explicitly chose strict read-only worker inspection after public tests demonstrated implicit initialization/recovery writes. These approvals remain binding.

- `src/render/render-inspection.ts`: `beginRenderInspection` returns separate **`result` and `settled`** promises. Default budget is **15,000 ms**, with injectable budget/monotonic clock. Deadline/abort/error gives a non-ready response; actual settlement waits for worker exit, root work and uncancellable parent reads. **Task 2.5 must hold admission through `settled`, not merely `result`.** No admission or completed cache exists yet.
- `currentInspection()` supplies the operation's real **`signal` and remaining milliseconds** to parent adapters. Named trace stages and operation-sharing/final-barrier helpers check cancellation. The older `inspectionDiagnostics.signal` remains observational; do not treat it as cancellation ownership.
- Public `readPreflight({projectId, signal?})` uses the existing `blocked` envelope for failure, with issue codes **`inspection-timeout`**, **`inspection-check-failed`**, **`inspection-cancelled`**, constant `check`, `elapsedMs`, `budgetMs`, and recovery **`retry-readiness-check`**. Failure omits executable package evidence, preserves settled domain/tool blockers and cannot later publish ready. Existing start guards still reject `blocked`. No persisted schema changed.
- Internal executor contract: **`start({projectId}, {progress, partial, checkTool}) -> {result, stop}`**. `stop()` must await real worker exit. `createNodeInspectionExecutor` uses trusted module/configuration, the installed tsx loader, worker progress/partial results and parent tool RPC. Worker startup/failure text is sanitized. No HTTP caller supplies module paths or authority.
- `createProductionInspectionExecutor` requires a serializable workspace root and optional repository/environment/pacing/speech-edge/minimum-disk choices. Function-valued process executors are excluded. `production-inspection-worker.ts` composes `production-inspection-readers.ts` from existing read-only editorial/source/approval factories and shared speech-timing (including raw/envelope), numeric, timeline, visual, package and reference validators. It does **not** import backend startup or instantiate narration providers.
- **No recovery writes in a terminable worker.** `inspectNarrationWithoutRecovery` scopes existing narration journal/lock validation; pending recovery/staging cleanup blocks before a write lease. Initial worker guard returns named **`activation-recovery`** check failure with existing guidance. Normal domain recovery remains the repair owner and still works. Project tree/journal/staging preservation is verified. Do not replace this with automatic worker rollback/initialization.
- All tool requests stay in the parent. Discovery subprocess deadlines/kill/reap are **not delivered yet**. Real CPU-loop worker tests demonstrate parent responsiveness and actual termination on timeout/disconnect; the deterministic settlement test proves worker exit alone cannot release outstanding parent reads.
- **Boundary only:** production runtime accepts `inspectionExecutor`/`inspectionPolicy` overrides; automatic default installation, route disconnect wiring, runtime shutdown and diagnostic correlation remain **3.1–3.4**. Until that installation, inline default CPU can still delay its timer despite cancellation checkpoints/elapsed guard. The under-ten-second representative-ready target remains unproven.

## Authority invariants carried from task 2.2

- Internal `runReadInspection` constructs fresh project authority. Private service tokens share complete equivalent reads **only within a pass**; no caller-provided revision/hash context, persistent numeric/document cache or completed-result cache.
- Package readiness begins each pass and captures its activation guard before shared upstream/timeline work. First pass runs parent tools once; ready publication requires a **second fresh domain pass**, equal package/execution/approval identities and final activation verification. Keep actual source/document rereads, raw/envelope independence, member byte/containment checks and exact approval binding.
- Controlled proof remains two complete member and timeline validations per ready operation, one per pass; later requests/independent public operations validate afresh. Fourteen authority cases reject changed bytes, mixed package/approval/upstream identity and whole completed activation races.
- Preflight context never authorizes enqueue or command launch. Existing fresh launch validation remains; **2.6** owns the expanded launch matrix. Fixtures mutate at actual `createAttemptWorkspace`, not a fragile read-call count.
- `src/render-package/production-reference-inspector.ts` is the unchanged reference parser extracted from startup; both compositions use it. Internal worker/operation/read-only helpers are not added to `src/index.ts`.

## Exact next work and later owners

- **2.4:** Use parent `currentInspection()` signal/remaining budget for discovery, capped at **5,000 ms**. Own child termination and reap on deadline/disconnect; prove cleanup with a real controlled child plus deterministic timing. Preserve missing-tool/browser/disk remediation. Keep discovery policy separate from rendering and FFprobe output inspection: the existing shared `runFile` is used by both discovery and output inspection, so do not globally shorten it. Inspect `production-render-runtime.ts`, `production-render-tool-adapters.ts`, `node-render-execution-adapters.ts`, `ffprobe-render-output-inspector.ts` before edits.
- **2.5:** Per-project admission, retryable busy/checking, project isolation, no duplicate graph/cache, retained until actual worker/parent-child/read settlement.
- **2.6:** Fresh enqueue/pre-command member/upstream/approval authority, disposable launch fixtures, history/byte preservation.
- **3.1–3.4:** Default worker/runtime/route/client installation and shutdown/diagnostics; bounded independent resources; backend gate/handoff. Selected narrow route remains additive `GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`, without dashboard/request-preparation/quality fan-out. Exact DTO still requires checking shared types. Preserve canonical dashboard separately.
- **4.1–4.5:** Immediate identity-bound mutation acknowledgment, explicit refresh/retry/supersession, readable evidence and latest matching ready gating/navigation ownership.
- **5.1–5.4:** Same-workload successful-ready measurements, setup docs, preservation and final audit. Bounded timeout is not successful-ready proof. No live final render is authorized.

## Preserved workload and execution constraints

Section 1's last verified identity: project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`, task `local-shell-70a778d9-0f35-4638-8185-f7ef36c70762`, package `story-of-jesus-devotional` v1, hash `sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`, approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f`. Tasks 2.1–2.3 did not access/mutate that workload; no fresh live preservation audit is claimed.

- Live root `/mnt/e/Video_Projects/story-of-jesus` (9p); baseline **404 files / 169,192,064 bytes**, 119 members, 18 tracks, 12 activation journals, 11 numeric history events. **Do not regenerate/import/approve, alter live state or start a live render.** Preserve the committed canonical-tail fix.
- Retain snapshot `/tmp/render-readiness-captured/workspace/story-of-jesus` and measured copy `/tmp/readiness-baseline-2/workspace/story-of-jesus`. If lost, recapture only after matching [baseline hashes](../evidence/preservation-baseline.json); changed data cannot become the same-workload baseline.
- Historical single graph **184,970 ms**, caller abort **90,745 ms**; overlap **365,414 / 365,340 ms**. Four package / five timeline / 30 compact numeric reads per preflight. Tools ~1.1 s; CPU hashing/serialization/GC and activation dominate. Health round-trip under overlap was 56.6 s. Inclusive spans overlap; do not sum. These are copied-workload baseline timings, not current ready-performance evidence.
- Actual backend was unreachable during Section 1; actual running revision/HTTP latency remains unverified. Do not start a live backend as a substitute (ordinary read-side recovery may write).
- Current tested Node **v22.19.0**; existing installed tsx/HyperFrames/tools only, no new dependency/credential/env/model/provider. Use one worker for broad process-heavy suites. Socket fixtures require execution outside the sandbox. All task 2.3 smoke mutations used disposable roots; no manual app server/live render started. Logs under `/tmp/render-readiness-task23-*` supplement durable proof.

## Required context

- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md), including measured selection, authority implementation and approved recovery policy.
- Complete change specs: [renderer](../specs/storyboard-renderer-output/spec.md), [package lifecycle](../specs/render-package-lifecycle/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md).
- Complete shipped [renderer](../../../../specs/storyboard-renderer-output/spec.md), [package lifecycle](../../../../specs/render-package-lifecycle/spec.md), [numeric speech](../../../../specs/numeric-speech-normalization/spec.md). Load shipped shell spec before using route/UI contracts.
- [Phase approval](../evidence/phase-1.md#approved-scope-and-interfaces), [worker approval](../evidence/phase-1.md#task-23-interface-approval), complete [task 2.3](../evidence/phase-1.md#task-23) and [task 2.2](../evidence/phase-1.md#task-22): exact ownership/protocol, recovery decision, public proof, authority ordering and limitations.
- Read/cross-check `src/render/render-inspection.ts`, `node-inspection-executor.ts`, `production-inspection-executor.ts`, `production-inspection-worker.ts`, `production-inspection-readers.ts`, `production-render-runtime.ts`, `production-render-tool-adapters.ts`, `storyboard-renderer-service.ts`; `src/diagnostics/read-inspection*.ts`, `src/narration/narration-activation.ts`, package service/upstream/reference helpers, and all `tests/34_render-readiness-timeout/` before dependent edits.
- [Local ledger](../integration-ledger.md), [project index](../../../../../planning/integration-ledger.md) and PIL-62–64. Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`; apply archive fallback for old change references.

## Supporting evidence

- [Task 2.3 contracts/scenario map](../evidence/phase-1.md#task-23-delivered-contracts-and-acceptance-map), [recovery correction and public mutation RED](../evidence/phase-1.md#task-23-worker-read-side-recovery-safety-finding), [final regression/build](../evidence/phase-1.md#task-23-final-verification), [handoff check](../evidence/phase-1.md#task-23-handoff-verification).
- [Task 2.2 authority implementation](../evidence/phase-1.md#task-22), [its final suite/build](../evidence/phase-1.md#task-22-final-verification), [baseline/preservation](../evidence/phase-1.md#task-11), [diagnostics](../evidence/phase-1.md#task-12), [measurements](../evidence/phase-1.md#task-13), [selection](../evidence/phase-1.md#task-14).
- [Baseline spans](../evidence/profiles/before-baseline.json), [CPU summary](../evidence/profiles/before-cpu-summary.json), [overlap](../evidence/profiles/before-overlap.json), [post-baseline preservation](../evidence/profiles/preservation-after-baseline.json). Do not rerun the expensive baseline merely to resume.
- [Archived performance methodology](../../2026-11-03-narration-timeline-fix-and-loading-performance/evidence/profiles/README.md).
- [Predecessor handoff after task 2.2](../evidence/phase-1.md#superseded-handoff-after-task-22) is historical only; it cannot choose the next task.

## Integration state

Project [active/index](../../../../../planning/integration-ledger.md), [archive](../../../../../planning/integration-ledger-closed.md): **53 Closed / 3 Deferred / 5 In progress / 3 Open**, 64 unique IDs. [Local ledger](../integration-ledger.md): **2 In progress / 1 Open**. Scoped reciprocal statuses/links match; none closed/deferred this session.

- **ICL-1 ↔ PIL-62 In progress:** operation/authority/deadline/worker boundaries verified. Remaining 2.4–2.6, default runtime/routes/client/backend gate 3.1–3.4, measurements/preservation/final audit 5.1/5.3/5.4.
- **ICL-2 ↔ PIL-63 Open:** mutation/refresh/retry/navigation/default UI 4.1–4.5/5.3/5.4.
- **ICL-3 ↔ PIL-64 In progress:** worker/cancellation/settlement/read-only proof verified. Discovery kill/reap/admission/default cancellation 2.4–2.5/3.1; documentation/setup/final audit 5.2–5.4.
- No formal blocker. Acoustic PIL-45–49 remain independently owned by `improve-acoustic-boundary-recovery`; unrelated Deferred PIL-6/36/37 unchanged.

**Resume:** Clear context → `$openspec-apply-change render-readiness-timeout` (or `/opsx:apply render-readiness-timeout`). Cross-check this handoff, required context, evidence/code/ledger and rerun the focused check; resume **2.4 in the same approved Phase 1**. Reuse unchanged approvals; checkpoint material new contracts. After every completed task ask continue-or-handoff. Do not enter Phase 2 before the Phase 1 gate/handoff.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:1 -->

## Superseded handoff after Section 2 — task 3.2 user stop

Historical complete predecessor; superseded at the user-requested mid-task 3.2 stop. Relative links are rebased from the change root to this evidence directory. Content equivalence was verified after reversing only link-base and historical-marker transforms.

<!-- HISTORICAL-MID-PHASE-HANDOFF:1 -->
# Phase 1 Section Handoff — INCOMPLETE

> User-selected Section 2 boundary. Resume Phase 1 at task 3.1.
> Phase 1 remains incomplete; this is not a phase gate or implementation completion.

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**Trigger/user choice:** User said “create the handoff” after task 2.6 completed Section 2. Continue-or-handoff after **every completed task** remains the user's explicit preference; section and phase gates still apply.
**Boundary assessment:** Three behavior tasks accumulated discovery process ownership, admission/duplicate Start compatibility and launch authority reasoning. Section 3 adds default lifecycle and server/client seams; durable code/design/proof makes a fresh session preferable. [Assessment](../evidence/phase-1.md#section-2-continuation-assessment).
**Progress:** **10/23 overall; Phase 1 10/14**. Approved Phase 1 is Sections 1–3 (14 tasks); Phase 2 is Sections 4–5 (nine tasks).
**Completed sections:** 1 — Establish the production bottleneck; 2 — Implement consistent bounded inspection.
**Next section:** 3 — Wire typed partial resources and backend verification (four pending tasks).
**Last completed task:** 2.6 — independent current enqueue/pre-command validation and disposable preservation matrix.
**Next task:** **3.1 — wire bounded inspection through default runtime/adapters, direct preflight and aggregate render-stage routes; shared typed outcomes/client handling; preserve independent attempt/log/output resources and safe diagnostics.** No 3.1 tests or implementation started.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` — passed on final task 2.6 source. Carry unchanged to phase/final gates. [Original approval](../evidence/phase-1.md#approved-scope-and-interfaces), [current proof](../evidence/phase-1.md#task-26).
**Worktree:** HEAD `16c9853809d5ecce5368903306dc797e69637e49`, subject “2.4 Done” actually contains task 2.3. Tasks 2.4–2.6 source/tests/artifacts and this handoff are **uncommitted**; preserve them. No commit created this session.

## Verification to rerun and retain

- Fresh handoff check: `npm test -- tests/34_render-readiness-timeout --maxWorkers=1` → **7 files / 100 tests passed**, outside sandbox, 11.31 s. Rerun before dependent edits. Cases: 23 deadline/settlement, seven worker, 14 authority, four diagnostics, 12 discovery, ten admission, 30 launch freshness. [Handoff verification](../evidence/phase-1.md#section-2-handoff-verification).
- Affected regression: `npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts --maxWorkers=1` → **57 files / 320 tests passed**, one opt-in real-render file/test skipped. All 32 canonical placement cases pass. Final preservation assertions then passed in the focused launch run and current handoff run. [Task 2.6 proof](../evidence/phase-1.md#task-26).
- `npm run build` passed after final source/tests; strict OpenSpec/diff and scoped ledger/anchor checks pass. This is section-boundary evidence, not a Phase 1 gate.
- Last whole-repository run was **task 2.3**, before current changes: 420 files / 3,081 tests passed, six opt-in files / eight tests skipped. Historical only. Section 3.4/phase gate must run required current suites/build; retain `npm test -- --maxWorkers=1` and `npm run build` under the skill's gate protocol. [Historical full run](../evidence/phase-1.md#task-23-final-verification).
- Use Node **v22.19.0** and one worker for process-heavy suites. Outside-sandbox execution is required for reliable child-output/loopback fixtures: redirected sandbox runs reproducibly lost Node child stdout/stderr, while unchanged outside runs passed. Do not relax assertions or discovery budgets. [Exact limitation](../evidence/phase-1.md#task-24).

## Carried inspection and worker contracts

- `beginRenderInspection` returns distinct **`result` / `settled`** promises; default inspection budget **15,000 ms** and injectable monotonic policy. Publication can finish before worker/root/uncancellable parent reads. `settled` owns actual cleanup, not detached response waiters.
- `currentInspection()` supplies the real **signal and remaining budget** to parent adapters. Trace checkpoints check cancellation; `inspectionDiagnostics.signal` remains observational.
- `readPreflight({projectId, signal?})` retains `blocked` for non-ready, with **`inspection-timeout`**, **`inspection-check-failed`**, **`inspection-cancelled`**, **`inspection-busy`**, named `check`, elapsed/effective budget and **`retry-readiness-check`**. Failed/obsolete evidence cannot publish ready or executable package input. Preserve settled domain blockers and tool evidence.
- Internal executor: **`start({projectId}, {progress, partial, checkTool}) -> {result, stop}`**; `stop()` must await actual worker exit. Trusted module/configuration only; no HTTP-supplied paths or authority. Worker uses existing tsx, sends named progress/partial/result messages, and calls parent-owned tools via RPC.
- `createProductionInspectionExecutor` consumes serializable workspace/repository/environment/pacing/speech-edge/minimum-disk choices; function process executors are excluded. Worker composes provider-free, read-only source/editorial/approval readers plus existing package/timeline/numeric/speech/visual validators. It does not import backend startup or instantiate narration providers.
- **Approved strict read-only worker policy remains binding.** `inspectNarrationWithoutRecovery` validates activation journals/locks but blocks pending recovery/staging cleanup before any write lease. Named `activation-recovery` returns existing guidance. Ordinary narration recovery remains the repair owner; do not introduce automatic worker initialization/rollback. [Approval and mutation RED/correction](../evidence/phase-1.md#task-23-worker-read-side-recovery-safety-finding).
- **Boundary only:** automatic default worker installation, request disconnect propagation, runtime shutdown, diagnostic correlation and route/client reachability remain **3.1–3.4**. Until default installation, inline CPU can delay the timer despite checkpoints. The representative under-ten-second ready target remains unproven.

## Delivered discovery, admission and launch contracts

- **Discovery (2.4):** `ProductionRenderToolAdaptersDependencies.run(command, {timeoutMs, signal?})` receives **min(5,000 ms, remaining inspection budget)**. Independent discovery still caps at 5,000 ms. `node-tool-discovery.ts` owns shell-free spawn, POSIX process group SIGKILL and rejection only after `close`/reaping; Windows direct-child branch is not Windows tree acceptance. Preserve UTF-8 output, nonzero exits and previous 1 MiB per-stream bound. Timeout/cancellation names the tool/check with retry guidance; missing HyperFrames/Chrome/FFmpeg/FFprobe/disk retain setup remediation. No further browser candidate after timeout/cancellation. Real controlled-child cleanup is verified. Default tools select this runner; rendering and output FFprobe retain separate unchanged policies/`runFile`.
- **Admission (2.5):** each renderer service/runtime has a project-keyed occupancy map; a competing preflight returns `inspection-busy`, check `inspection-admission`, with no graph/tool/worker start or executable evidence. Other projects remain independent. Release only when **`settled` fulfills**, including after ready; unconfirmed/failed cleanup keeps admission held. No completed readiness result/cache/context is retained.
- **Concurrent Start compatibility:** a separate in-flight-only Start map lets duplicate Start calls await the same mutation outcome and report its new attempt as `active-attempt`, without a second graph/encoder/enqueue. Delete the entry on success/rejection. A Start competing with an ordinary read inspection gets busy. This is not shared preflight authority or a completed-result cache.
- **Launch (2.6):** `enqueueApprovedPackageRender` resolves actual execution input outside completed preflight before creating an attempt, rejects stale package/member/upstream/approval evidence and compares exact identities. Preserve worker/workspace and prepared-view barriers. `runScheduledAttempt` independently resolves input **after asynchronous command construction and immediately before `commandExecutor.run`**, with or without a prepared view. Block/fail and clean the view on change. No old preflight context authorizes enqueue/launch.
- A current newly approved successor or replacement approval before a new Start may run; changes inside that Start reject against its original requested identity. Matrix uses real package persistence/member bytes and JSON authority boundaries; SHA-256 histories/prior-output preservation is proven on disposable roots. No live render. Extra Start/launch authority reads are separate from preflight and have no representative cost measurement yet.
- Test launch read counts now include the independent checks: normal non-view success is **5** (two preflight passes, enqueue, workspace, final launch); workspace failure stops at **4**. Do not restore fragile call-count mutation triggers; use actual workspace/view/command boundaries.

## Authority invariants retained from task 2.2

- Private service tokens share complete equivalent validation **only within one pass** of an internally constructed operation. No caller revision/hash context, global numeric/document cache, or completed-result cache.
- Each package pass captures its activation guard before shared upstream/timeline work. Tools run once; ready requires a **second fresh domain pass**, equal package/execution/approval identities and final activation barrier. Preserve actual source/document rereads, raw/envelope independence, member byte/containment/hash checks and exact approval binding.
- Fourteen authority cases and numeric race proof reject mixed/changed evidence and completed activation transactions. Controlled ready preflight remains two complete member/timeline validations, one per pass; later public calls validate again.
- Shared reference parser is `src/render-package/production-reference-inspector.ts`; both production reader graphs use it. Worker/operation/read-only helpers are internal, not added to `src/index.ts`.

## Exact remaining ownership

- **3.1:** default worker/runtime wiring, direct and aggregate preflight routes, disconnect cancellation, lifecycle/shutdown/diagnostic correlation, safe typed outcomes, independent attempt/log/output resources. Preserve admission through parent child/read settlement and strict worker read-only policy.
- **3.2:** independently bounded workflow reads and selected additive narrow route **`GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`**. No dashboard/request-preparation/quality fan-out. Use current typed partial-resource discriminants; exact DTO still requires checking shared types, with checkpoint for materially new contracts. Preserve canonical dashboard reconciliation and existing endpoints separately.
- **3.3–3.4:** delayed/error/race/default-client backend coverage and required regressions/build/Phase 1 gate; handoff to Phase 2 only after that gate. Phase 2 is not authorized by this checkpoint.
- **4.1–4.5:** immediate identity-bound mutation acknowledgment, independent guarded refresh/retry/dashboard, readable evidence, latest matching ready gating/navigation ownership.
- **5.1–5.4:** same-workload successful-ready measurements, docs/setup, preservation/final audit. A bounded timeout is not successful-ready latency acceptance. No live final render is authorized.

## Preserved workload and execution constraints

Section 1's last verified identity (not a fresh live audit): project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`, task `local-shell-70a778d9-0f35-4638-8185-f7ef36c70762`, package `story-of-jesus-devotional` v1, hash `sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`, approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f`.

- Live root `/mnt/e/Video_Projects/story-of-jesus` (9p); baseline **404 files / 169,192,064 bytes**, 119 members, 18 tracks, 12 activation journals, 11 numeric history events. **Do not regenerate/import/approve, alter live state or start a live render.** Preserve the canonical-tail fix.
- Retain `/tmp/render-readiness-captured/workspace/story-of-jesus` and `/tmp/readiness-baseline-2/workspace/story-of-jesus`; if lost, recapture only after matching [baseline hashes](../evidence/preservation-baseline.json). Do not silently substitute changed data as the same workload.
- Historical copied graph **184,970 ms**, caller abort **90,745 ms**; overlap **365,414 / 365,340 ms**. Four package / five timeline / 30 compact numeric reads per old preflight; tools ~1.1 s. Hashing/serialization/GC and activation dominated; health round-trip under overlap 56.6 s. Inclusive spans overlap; do not sum. Current ready latency is unmeasured.
- Actual backend was unreachable during Section 1; actual running revision/HTTP latency remains unknown. Do not start a live backend to substitute: ordinary read-side recovery may write. Tasks 2.1–2.6 did not access/mutate the approved live/captured workload.
- No new dependency, credential, env, provider, model or binary; existing installed Node/tsx/HyperFrames/local tools only. Real child tests and all mutation/launch work used disposable fixtures; no manual app server started.

## Required context

- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md), especially measured reuse/scheduling, strict read-only worker policy, narrow route strategy and admission/launch implementation contracts.
- Complete change specs: [renderer](../specs/storyboard-renderer-output/spec.md), [package lifecycle](../specs/render-package-lifecycle/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md).
- Complete shipped [renderer](../../../../specs/storyboard-renderer-output/spec.md), [package lifecycle](../../../../specs/render-package-lifecycle/spec.md), [numeric speech](../../../../specs/numeric-speech-normalization/spec.md), [shell](../../../../specs/local-frontend-backend-shell/spec.md) before route/client work.
- [Phase scope/interfaces](../evidence/phase-1.md#approved-scope-and-interfaces), [worker approval](../evidence/phase-1.md#task-23-interface-approval), complete [task 2.3](../evidence/phase-1.md#task-23), [task 2.2](../evidence/phase-1.md#task-22), [task 2.4](../evidence/phase-1.md#task-24), [task 2.5](../evidence/phase-1.md#task-25), [task 2.6](../evidence/phase-1.md#task-26): relied-on contracts, scenario maps and limitations.
- Read/cross-check repo-root files: `src/render/render-inspection.ts`, `node-inspection-executor.ts`, `production-inspection-executor.ts`, `production-inspection-worker.ts`, `production-inspection-readers.ts`, `production-render-runtime.ts`, `production-render-tool-adapters.ts`, `node-tool-discovery.ts`, `storyboard-renderer-service.ts`, `index.ts`; `src/diagnostics/read-inspection*.ts`, `src/narration/narration-activation.ts`, package service/upstream/reference helpers, all `tests/34_render-readiness-timeout/`. Follow default registration into backend/shared/client before dependent edits.
- [Local ledger](../integration-ledger.md), [project index](../../../../../planning/integration-ledger.md) and relevant PIL-62–64 blocks. Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`; apply archive fallback for old references.

## Supporting evidence

- [Section 2 handoff verification](../evidence/phase-1.md#section-2-handoff-verification), [section assessment](../evidence/phase-1.md#section-2-continuation-assessment), [discovery](../evidence/phase-1.md#task-24), [admission](../evidence/phase-1.md#task-25), [launch matrix](../evidence/phase-1.md#task-26).
- [Worker contracts/map](../evidence/phase-1.md#task-23-delivered-contracts-and-acceptance-map), [read-side recovery correction](../evidence/phase-1.md#task-23-worker-read-side-recovery-safety-finding), [historical worker suite/build](../evidence/phase-1.md#task-23-final-verification), [authority proof](../evidence/phase-1.md#task-22).
- [Baseline/preservation](../evidence/phase-1.md#task-11), [diagnostics](../evidence/phase-1.md#task-12), [measurements](../evidence/phase-1.md#task-13), [selection](../evidence/phase-1.md#task-14), [spans](../evidence/profiles/before-baseline.json), [CPU](../evidence/profiles/before-cpu-summary.json), [overlap](../evidence/profiles/before-overlap.json), [post-baseline preservation](../evidence/profiles/preservation-after-baseline.json). Do not repeat expensive profiling just to resume.
- [Archived methodology](../../2026-11-03-narration-timeline-fix-and-loading-performance/evidence/profiles/README.md), [superseded task-2.3 checkpoint](../evidence/phase-1.md#superseded-handoff-after-task-23) (historical only).

## Integration state

Project [active/index](../../../../../planning/integration-ledger.md), [archive](../../../../../planning/integration-ledger-closed.md): **53 Closed / 3 Deferred / 5 In progress / 3 Open**, 64 IDs. [Local](../integration-ledger.md): **2 In progress / 1 Open**. Reciprocal statuses/links match; no closure/deferral this session.

- **ICL-1 ↔ PIL-62 In progress:** operation authority, bounded worker/read-only policy, discovery/admission and launch boundaries verified. Remaining default runtime/routes/client/lifecycle gate **3.1–3.4**, real ready performance/preservation/final audit **5.1/5.3/5.4**.
- **ICL-2 ↔ PIL-63 Open:** mutation acknowledgment/refresh/retry/navigation/default UI **4.1–4.5/5.3/5.4**.
- **ICL-3 ↔ PIL-64 In progress:** deadline/worker/child cleanup and admission boundaries verified; default overlap/disconnect/shutdown/setup smoke **3.1–3.4**, documentation/setup/final audit **5.2–5.4**.
- No formal blocking change. Acoustic PIL-45–49 retain independent `improve-acoustic-boundary-recovery` ownership; unrelated Deferred PIL-6/36/37 unchanged.

**Resume:** Clear context → `$openspec-apply-change render-readiness-timeout` (or `/opsx:apply render-readiness-timeout`). Cross-check required code/evidence/ledger and rerun the focused check before **3.1 in the same approved Phase 1**. Reuse unchanged approvals; checkpoint materially new contracts. Ask continue-or-handoff after each completed task. Do not begin Phase 2 before the Phase 1 gate/handoff.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:1 -->

### Task 3.2 handoff publication

Final audit passed: **121** scoped current/predecessor/evidence/ledger file-and-anchor links; 64 unique index IDs and counts; three reciprocal ICL/PIL statuses; eleven checked tasks with 3.2 pending; correct branch/accepted HEAD and unchanged build command. Strict OpenSpec and diff checks pass. The verified sibling replaces the current handoff atomically. Task 3.2 remains incomplete; no further implementation, phase gate, next task or commit.

## Superseded handoff during task 3.2 — Phase 1 gate

Historical incomplete checkpoint, superseded by the verified Phase 1 gate.
Original base directory was the change root; links are rebased for evidence.

<!-- HISTORICAL-MID-PHASE-HANDOFF:1 -->
# Phase 1 Mid-Task Handoff — INCOMPLETE

> User requested an immediate handoff during task 3.2 because less than 10% of
> the five-hour usage window remains. Resume **3.2**, not 3.3. This is not task,
> section, phase or full-change completion.

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**Progress:** **11/23 overall; Phase 1 11/14**. Approved Phase 1: Sections 1–3;
Phase 2: Sections 4–5, nine tasks. Sections 1–2 complete; Section 3 incomplete.
**Last completed task:** 3.1 — default bounded worker/runtime, direct/aggregate
render routes, client cancellation and cleanup/diagnostics.
**Next task:** **3.2 — finish review and verification of the partially implemented
bounded workflow/narrow readiness route, then record proof before checking it.**
3.2 remains unchecked; 3.3–3.4 and Phase 2 are unstarted.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` — unchanged [approved decision](phase-1.md#approved-scope-and-interfaces);
current-source result in [handoff verification](phase-1.md#task-32-handoff-verification).
**Worktree:** accepted HEAD `29fa0e3b455210448c106c00a8648b2204fdce6a`
(“Section 2 Done”). All task 3.1 and partial 3.2 changes are **uncommitted**, with
new untracked worker/test files. Preserve all of them. No commit this session.

## Decisions and approvals to reuse

- User accepted the current committed baseline. Reuse the existing Phase 1 and
  strict read-only worker approvals; [3.1 evidence](phase-1.md#task-31).
- User approved the exact 3.2 DTO/worker sketch (“sure”), then asked whether the
  earlier plan covered subsequent tasks. It did cover route/deadline/cleanup;
  the checkpoint resolved the DTO expressly left open. **Do not ask for these
  approvals again** unless an approach materially changes.
  [Approved contract](phase-1.md#task-32-interface-checkpoint--approved).
- Continue-or-mid-phase-handoff after **every completed task** remains the user's
  session preference. This stop was explicitly requested before 3.2 completion.
- 15,000 ms inspection budget; discovery min(5,000 ms, remaining budget).
  `result` publication is separate from actual `settled` cleanup; hold admission
  through worker exit, children and uncancellable parent reads. Never cache
  completed readiness or use earlier preflight as enqueue/launch authority.
- Preserve both fresh domain passes, actual member/source/document reads,
  numeric raw/envelope checks, activation barriers and exact approval binding.
  Independent enqueue and immediate pre-command validation remain mandatory.
- Workers use provider-free **strict read-only** graphs. Pending narration
  recovery blocks before write leases; ordinary recovery remains the repair
  owner. Quality workers use registry inspection and durable output discovery,
  not registry initialization or renderer reconciliation. No provider/model/tool
  execution or backend startup in auxiliary workers.

## Current implementation to inspect

- `readPackageInspection` returns preflight plus optional domain readiness and
  approval from one admitted worker operation; direct `readPreflight` strips the
  internal outcome. Expired/cancelled/inconsistent results drop authority.
- Narrow `GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`
  and typed `readProductionPackageReadiness` return project, package handoff
  collection/status, preview/readiness/approval and nested existing render-stage
  resources. No request-preparation, quality or dashboard fan-out on this route.
- Full workflow keeps its existing DTO, independent bounded resources and shared
  15-second request budget. Default request/quality reads use auxiliary workers;
  quality starts after output discovery without awaiting unrelated package work.
- Full workflow selects internal **domain-only** renderer inspection: zero tool
  calls, retained domain/freshness checks, forced non-ready preflight and no
  executable package. Direct/Start/narrow preflight still checks all tools.
  This preserves the full workflow's previous workload and shared admission.
- Canonical projection retains a known missing-package blocker over transient
  inspection unavailability, while **explicit stale package evidence still wins**.
  The latter precedence was the last source correction during handoff preparation.
- Per-resource/project/task workflow admission tracks actual settlement, supports
  shutdown and retains occupancy if auxiliary termination cannot be confirmed.
  Full/narrow routes propagate socket cancellation; server preClose drains reads.
  Existing resource discriminants remain; new failure metadata is additive.

## Verification and exact remaining work

- [Current focused handoff results](phase-1.md#task-32-handoff-verification)
  are the default resume rerun. Build command remains above.
- Current domain-only/projection correction run: **3 files / 23 tests passed**,
  including all 13 task-3.2 cases, canonical route consistency and persisted
  restart workflow, with unchanged 20/30-second watchdogs. Persisted case took
  17,848 ms against 20,000 ms; don't increase timeouts to hide added work.
- Historical affected run: **511 passed / 2 opt-in skipped** before the final
  corrections. Broader run later had five projection mismatches; next focused
  run exposed two elapsed watchdog failures from newly added tool fan-out.
  Domain-only inspection fixed those; final handoff additionally fixed stale
  evidence precedence. **A final broad pass has not been run on the latest source.**
- Resume 3.2 by reviewing the approved contract against code and rerunning focused
  checks. Then run affected regressions across tests 34, 10/15/17/18, shell,
  tests 22/25 projection and canonical placement, build and artifact/ledger checks.
  Evidence records exact prior commands and failure corrections. Check 3.2 only
  after its final verification/ledger/scenario map; then ask continue-or-handoff.
- 3.3 retains broader delayed/error/race/route coverage; 3.4 owns full repository
  tests/build and Phase 1 gate. UI/mutation acknowledgment remains Phase 2.
  Representative successful-ready latency remains **unproven**, owned by 5.1.

## Required context

- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md).
- Complete change specs: [renderer](../specs/storyboard-renderer-output/spec.md),
  [package](../specs/render-package-lifecycle/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md).
  Complete shipped [renderer](../../../../specs/storyboard-renderer-output/spec.md),
  [package](../../../../specs/render-package-lifecycle/spec.md),
  [numeric](../../../../specs/numeric-speech-normalization/spec.md),
  [shell](../../../../specs/local-frontend-backend-shell/spec.md) before dependent work.
- [Partial task 3.2, contracts, RED/GREEN, failures and remaining proof](phase-1.md#task-32-partial-implementation-and-requested-handoff),
  [approved 3.2 interface](phase-1.md#task-32-interface-checkpoint--approved),
  [completed 3.1](phase-1.md#task-31),
  [handoff verification](phase-1.md#task-32-handoff-verification).
- Retain [2.2 authority](phase-1.md#task-22),
  [2.3 strict worker policy](phase-1.md#task-23-worker-read-side-recovery-safety-finding),
  [2.4 discovery](phase-1.md#task-24), [2.5 admission](phase-1.md#task-25),
  [2.6 launch](phase-1.md#task-26) contracts when reviewing changed paths.
- Read/cross-check `src/production-workflow/{bounded-workflow-reads,node-workflow-resource,production-workflow-read-worker,production-workflow-service}.ts`;
  `src/render/{render-inspection,storyboard-renderer-service,production-inspection-worker,production-inspection-readers,node-inspection-executor,production-render-runtime}.ts`;
  backend `start.ts`, `server.ts`, `workflow-projection.ts`; shared contracts;
  frontend `api-client.ts`; all tests 34 and changed route fixtures.
- [Local ledger](../integration-ledger.md), [project active/index](../../../../../planning/integration-ledger.md),
  [archive](../../../../../planning/integration-ledger-closed.md), relevant PIL-62–64.
  Schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Integration and preservation

Project: **53 Closed / 3 Deferred / 5 In progress / 3 Open**, 64 IDs;
local: **2 In progress / 1 Open**. No Closed/Deferred transition.
ICL-1/PIL-62 and ICL-3/PIL-64 stay In progress for remaining 3.2–3.4 and
5.1–5.4 acceptance; ICL-2/PIL-63 stays Open for 4.1–4.5/5.3–5.4.
No formal blocking change; unrelated acoustic/Deferred owners remain unchanged.

**Do not mutate/import/approve/regenerate or render the live project**
`/mnt/e/Video_Projects/story-of-jesus`. Retain `/tmp/render-readiness-captured/workspace/story-of-jesus`
and `/tmp/readiness-baseline-2/workspace/story-of-jesus`; recapture only after
matching [preservation baseline](preservation-baseline.json). No approved
live/captured workload was accessed in tasks 3.1–partial 3.2. All current proof
uses disposable fixtures; no live render is authorized. No new dependency,
credential, provider/model, env setting or download.

**Resume:** Clear context → `$openspec-apply-change render-readiness-timeout`.
Resume incomplete **3.2**, reuse approvals, preserve uncommitted changes.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:1 -->

## Superseded Phase 1 completed handoff

Historical completed-Phase-1 checkpoint (14/23), superseded by the user-selected
Phase 2 task-boundary handoff after 4.3. It is not a resume instruction. Only
relative links and marker names were transformed; reversing that transformation
was compared byte-for-byte with the original before replacement. Original SHA-256: `897d96ce3663a579b2039138c24769a374d12734455d57eccca2f315ba06a171`.

<!-- HISTORICAL-PHASE-HANDOFF:1 -->
# Phase 1 Handoff — Sections 1–3 complete

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**Progress:** **14/23 overall; Phase 1 14/14**. Phase 2: Sections 4–5, nine tasks.
**Gate:** **3,215 tests / 426 files passed**, eight opt-in tests / six files skipped;
[exact commands, scenario map and limitations](phase-1.md#phase-gate).
**Build check:** `npm run build` (`tsc --noEmit`), passed; unchanged
[approved decision](phase-1.md#approved-scope-and-interfaces).
**Test directory:** `tests/34_render-readiness-timeout/`.
**Worktree:** accepted HEAD `76f8e2c` (“Task 3.2 is partly done”). Phase 1 source
is in that baseline; preserve all uncommitted test/evidence/ledger/task/handoff
edits, including new `partial-client-failures.test.ts` and the test-19/test-23
contract/fixture corrections. No commit was created this session.

## Decisions carried forward

- Policy: **15,000 ms** inspection/workflow request budget; discovery receives
  **min(5,000 ms, remaining budget)**. Render execution and output probing retain
  their own policies. A bounded failure is not successful-ready performance proof.
- Response publication and actual settlement differ. Renderer admission is per
  project through worker exit, root settlement and uncancellable parent reads;
  workflow admission is per project/resource/selected task. Unconfirmed cleanup
  retains occupancy. No completed-result cache or old preflight launch authority.
- Preserve both fresh domain passes, actual member/source/document rereads,
  numeric raw/envelope acceptance, activation transaction barriers, exact approval
  binding and independent enqueue/immediate pre-command validation.
- Default workers construct provider-free **strict read-only** graphs. Pending
  recovery blocks before write leases; ordinary narration operations own repair.
  Auxiliary request/quality reads cannot initialize registry, reconcile renderer,
  execute providers/models/tools/assessments, download assets or import backend
  startup. Quality uses registry inspection and durable output discovery.
- Full workflow uses domain-only renderer inspection: zero environment tool calls,
  no executable package and forced blocked preflight. Narrow/direct/Start perform
  full checks. Direct preflight strips internal domain evidence.
- Narrow route and typed client are implemented; frontend consumption is not.
  Preserve canonical dashboard projection and selected-task identity. Known missing
  package remains a domain blocker during transient unavailability; explicit stale
  evidence still wins. Explicit selected-task status starts independently, but a
  successful collection must still reject an invalid explicit selection.
- Server close permanently stops its services. Fresh application/fixture startup
  must construct fresh runtime dependencies. Existing read methods are not restartable.
- User wants a **continue-or-mid-phase-handoff choice after every completed task**
  to judge usage quota. Phase 2 needs its normal phase-start interface checkpoint;
  do not repeat approved Phase 1/worker/DTO decisions unless materially changed.

## Patterns and approved contracts

Required: the [complete public-surface sweep](phase-1.md#phase-1-public-surface-sweep)
contains all enum/status values, exact source locations, lifecycle conventions,
design elaborations, configuration/setup ownership and completion-level audit.
The [approved DTO/worker sketch](phase-1.md#task-32-interface-checkpoint--approved)
remains binding.

`GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`
and `readProductionPackageReadiness(projectId, packageTaskId?, {signal?}?)` return
`ShellProductionPackageReadinessDto`: `projectId`, `packageHandoffs`,
`packageHandoff`, `packagePreview`, `packageReadiness`, `packageApproval`, `render`.
Workflow resources use `state/value`; nested render resources use `state/data`.
Both preserve `available | blocked | empty | unavailable`. Inspection outcomes
are timeout/busy/cancelled/check-failed plus named check/budget/elapsed and
`retry-readiness-check`; transport success alone is not domain success. Optional
domain readiness/approval absence is not proof of missing package or approval.
The shared request deadline may name `package-inspection` before the nested
renderer deadline; direct preflight names nested checks. No request-preparation,
quality or dashboard fan-out is required on the narrow read.

**Design divergence:** existing blocked preflight replaces a new top-level failure
status; optional internal domain evidence supports unapproved packages; shared
workflow budgets/read-only auxiliaries and domain-only full reads preserve existing
workload. These are recorded approved-contract elaborations, detailed in the sweep.
No persisted schema, new operator configuration or broad validation cache.

## Measurement and exact remaining acceptance

Original copied workload: ~185 s graph settlement; overlapping graphs ~365 s each;
four package / five timeline / 30 compact numeric validations per graph. Hashing,
serialization, GC and retained activation/journal reads dominate; tools settle in
~1.1 s. Actual backend was unreachable, and abandoned baseline responses did not
establish ready state. Current controlled authority tests reduce complete package
validation to two fresh passes and timeline validation to two calls. Current
representative numeric counts and **under-ten-second successful-ready latency
remain unproven**; parent I/O can outlive a bounded response. Full project opening
is outside scope. See [measurement](phase-1.md#task-13),
[selection](phase-1.md#task-14) and [gate limits](phase-1.md#phase-gate).

**Next phase covers:** Sections 4–5 — mutation acknowledgment, identity-owned
narrow readiness refresh/read-only retry, race-safe Start gating, default route/
client/projection/mounted/browser acceptance, same-workload performance, docs and
final regression/preservation/configuration audit.
**Next task:** **4.1** — add mounted frontend reproductions for immediately
successful import/approval followed by deferred/failed/busy refresh; retain
HTTP-success domain failure and exact selected-task conflict/recovery coverage.
No Phase 2 implementation or tests have started.

**Focused checks for next phase:**
- `npm test -- tests/34_render-readiness-timeout tests/19_fix-render-package-handoff-selection/production-workflow-handoff-selection.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-facade.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/22_repair-workflow-progression-and-source-curation/workflow-projection.test.ts --maxWorkers=1` — public backend/selection/partial contracts. Use recorded outside-sandbox process/loopback requirements.
- Retain `npm test -- --maxWorkers=1` and `npm run build` at the next required gate.

## Required context

- Complete [tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md).
- Complete change specs: [shell](../specs/local-frontend-backend-shell/spec.md),
  [renderer](../specs/storyboard-renderer-output/spec.md),
  [package](../specs/render-package-lifecycle/spec.md).
- Complete shipped [shell](../../../../specs/local-frontend-backend-shell/spec.md),
  [renderer](../../../../specs/storyboard-renderer-output/spec.md),
  [package](../../../../specs/render-package-lifecycle/spec.md),
  [numeric](../../../../specs/numeric-speech-normalization/spec.md) before dependent work.
- [Public-surface sweep](phase-1.md#phase-1-public-surface-sweep),
  [approved interface](phase-1.md#task-32-interface-checkpoint--approved),
  [strict worker policy](phase-1.md#task-23-worker-read-side-recovery-safety-finding),
  [authority](phase-1.md#task-22), [launch](phase-1.md#task-26).
- Cross-check backend `start.ts`, `server.ts`, `workflow-projection.ts`;
  `src/shared/shell-contracts.ts`; `src/frontend/api-client.ts`;
  `src/production-workflow/{production-workflow-service,bounded-workflow-reads,node-workflow-resource,production-workflow-read-worker}.ts`;
  `src/render/{storyboard-renderer-service,render-inspection,production-inspection-readers,production-inspection-worker,production-render-runtime}.ts`.
- [Local ledger](../integration-ledger.md), [project index/active](../../../../../planning/integration-ledger.md),
  relevant PIL-62–64; [archive](../../../../../planning/integration-ledger-closed.md)
  PIL-15/17/60/61 for relied-on historical contracts. Schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence and integration status

[Final phase gate](phase-1.md#phase-gate),
[default wiring](phase-1.md#task-31),
[workflow integration](phase-1.md#task-32),
[expanded contract coverage](phase-1.md#task-33),
[gate fixture/assertion corrections](phase-1.md#task-34).
The old incomplete checkpoint is [preserved](phase-1.md#superseded-handoff-during-task-32--phase-1-gate).

Project: **53 Closed / 3 Deferred / 5 In progress / 3 Open**, 64 IDs.
Local: **2 In progress / 1 Open**. No Closed/Deferred transition.
ICL-1/PIL-62 stays In progress for **5.1/5.3–5.4** successful-ready performance,
regression/preservation/authority acceptance. ICL-2/PIL-63 stays Open for
**4.1–4.5/5.3–5.4** frontend acceptance. ICL-3/PIL-64 stays In progress for
**5.2–5.4** effective budgets/setup/diagnostics and final configuration audit.
No unwired backend runtime path is carried from Phase 1. Other Deferred/acoustic
owners remain unchanged; no formal blocking change.

## Preservation

Do not mutate/import/approve/regenerate or render the live project
`/mnt/e/Video_Projects/story-of-jesus`. Preserve
`/tmp/render-readiness-captured/workspace/story-of-jesus` and
`/tmp/readiness-baseline-2/workspace/story-of-jesus`; recapture only after checking
[preservation baseline](preservation-baseline.json). Tasks 3.1–3.4 used
disposable fixtures only; no live/captured workload action or live render occurred.
Eight opt-in render/browser/creative smoke tests remain unrun. Phase 2 must
report inaccessible environment/ready-target misses honestly, without treating
bounded failure as successful-ready proof. No new credential/provider/model/env
setting/download or live final render is authorized.

**Resume:** Clear context → `$openspec-apply-change render-readiness-timeout`.
Resume at Phase 2 task **4.1**, cross-check this handoff, preserve uncommitted work.
<!-- END-HISTORICAL-PHASE-HANDOFF:1 -->
