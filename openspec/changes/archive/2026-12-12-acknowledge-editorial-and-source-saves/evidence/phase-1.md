# Phase 1 — Action results and refresh ownership

## Scope and interface approval

On the matching branch, the operator approved the proposed two-phase plan and
the interface checkpoint in the apply session. They requested an explicit
continuation checkpoint between sections. Phase 1 covers Sections 1–2 and uses
`tests/41_acknowledge-editorial-and-source-saves/`.

- The frontend classifies its existing mutation responses against submitted
  project and target identities. Keep the existing generated approval client
  validation and carry confirmation/attachment outcomes alongside the approval.
- The capture route retains `{ result, workflow }` and projects canonical
  readiness from the returned persisted collection on success.
- The shell owns pending and unknown actions by project and stage and reuses
  request and navigation guards for independent dashboard and stage outcomes.
  Refresh status issues reads only. Unknown approval readback checks the
  originating artifact even after a recommendation change.
- No blocking change or new runtime configuration is declared. Phase 2 owns
  normal operator wiring in tasks 3.1–3.3 and integration verification in Section 4.

## Task 1.1

Behavior, boundary implementation. `runWorkflowMutation`,
`WorkflowMutationTarget`, and `WorkflowMutationOutcome` in
`src/frontend/workflow-mutation.ts` are the public frontend boundary.
Operator reachability is assigned to tasks 3.1–3.3. ICL-2 and PIL-80 are In progress.

- RED: `./node_modules/.bin/vitest run tests/41_acknowledge-editorial-and-source-saves/workflow-mutation.test.ts`
  exited 1 with 17 failures. Calls through the real browser API client passed
  through raw valid/malformed outcomes and propagated response failures.
- GREEN: `./node_modules/.bin/vitest run tests/41_acknowledge-editorial-and-source-saves/workflow-mutation.test.ts tests/36_import-generated-storyboard-images/generated-review-ui.test.tsx --reporter=dot`
  exited 0 with 24 passing tests in two files. The first green attempt exposed
  an invalid generated-result fixture ID. The corrected fixture uses the
  existing 64-hex-character identities.
- `npm run build` exited 0.
- Acceptance map: the new suite checks confirmed Script no-op, reviewed
  approval, Storyboard approval with an independent confirmation issue, and
  issue-bearing/empty capture results. It preserves structured edit rejection
  details at HTTP 200 and 409. It classifies lost/undecodable responses,
  mismatched submitted identities, malformed payloads, and uncertain backend
  failures as unknown. The existing generated-review suite also covers
  generated identity guards, confirmation, and attachment handling.

## Task 1.2

Behavior, runtime capability for the capture route. The default backend
dependency factory and registered route booted successfully against a
disposable workspace. The test substitutes only outbound source responses
and faults the independent source workflow readers. The real source service
captures and persists records using the normal startup adapters.

- RED: `./node_modules/.bin/vitest run tests/41_acknowledge-editorial-and-source-saves/source-capture-route.test.ts --reporter=dot`
  exited 1. The capture POST returned 500 under the independent read fault.
- GREEN: `./node_modules/.bin/vitest run tests/41_acknowledge-editorial-and-source-saves tests/11_fix-source-workflow-local-runtime tests/22_repair-workflow-progression-and-source-curation/source-curation-routes.test.ts --reporter=dot`
  exited 0 with 36 passing tests in five files. The same POST returned HTTP 200
  with `result.status: captured` and a compatible workflow snapshot for a
  mixed batch and a subsequent empty batch. The failed source kept its retry
  and paste recovery actions. The POSTs made zero independent source reads.
  The faulted normal GET returned HTTP 500. The recovered GET returned HTTP
  200 and matched the capture workflow snapshot. Both the server and
  temporary workspace were cleaned up.
- Initial green attempts corrected the test's assumptions about HTTP 403
  source classification and source iteration order. Exact readback comparison
  exposed missing titles represented as persisted null values. The shared DTO
  mapper omits a missing title, consistent with the optional string field.
- `npm run build` exited 0.
- Public surfaces: the existing POST response envelope and the exported
  `calculateSourceReadiness` in
  `src/sources/source-discovery-capture-service.ts`. Normal reads and the capture
  snapshot share the readiness calculation and workflow DTO mapping.
- ICL-1 and PIL-79 are In progress. Task 3.3 owns mounted Sources recovery and
  task 4.1 owns integrated request-count proof.

## Task 2.1

Behavior, boundary implementation. `useWorkflowAction` in
`src/frontend/use-workflow-action.ts` owns the session write state. It holds a
synchronous per-project/per-stage submission guard and surfaces the action
under its navigation generation. Pending and unknown states can be revisited
at their originating project and stage. Task 2.2 owns the read lifecycle and
tasks 3.1–3.3 own normal operator reachability.

- RED: `./node_modules/.bin/vitest run tests/41_acknowledge-editorial-and-source-saves/workflow-action.frontend.test.tsx --reporter=dot`
  exited 1. Two tests failed because one event admitted two writes and the
  shell boundary did not retain an unknown target through navigation.
- GREEN: the same command exited 0 with three tests passing. The mounted
  boundary shows named progress, dispatches one write, and retains exact
  unknown target identity through tab changes and a project switch. A
  confirmed response that settles after explicit navigation remains hidden
  under the newer navigation generation.
- ICL-2 and PIL-80 remain In progress. Task 2.2 owns read failure/retry and
  task 2.3 owns readback.

## Task 2.2

Behavior, boundary implementation. `observeWorkflowRead` models a read as
current, failed, or superseded. `useWorkflowAction` publishes write feedback
before observing dashboard/stage reads, and `WorkflowActionFeedback` exposes
read failure and a read-only retry. The shell adapter joins the existing
dashboard and stage generations and applies independently successful results.
Tasks 3.1–3.3 own event wiring to this boundary.

- RED: `./node_modules/.bin/vitest run tests/41_acknowledge-editorial-and-source-saves/workflow-action-refresh.frontend.test.tsx --reporter=dot`
  exited 1 with four failures. The boundary did not refresh after save, and
  an obsolete value was reported as current.
- GREEN: `./node_modules/.bin/vitest run tests/41_acknowledge-editorial-and-source-saves tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx --reporter=dot`
  exited 0 with 48 passing tests in five files. The mounted boundary retains
  acknowledgment during a slow dashboard read and successful sibling updates
  during each failed-read case. Failed reads leave the previous evidence
  readable and offer Refresh status. Retry only performs the failed read and
  the write count stays one. Superseded success/failure publishes no stale
  evidence or error. Existing generic shell refresh scenarios also passed.
- `npm run build` exited 0.
- ICL-2 and PIL-80 remain In progress. Task 2.3 owns exact unknown readback and
  preserving acknowledgment through automatic advancement.

## Task 2.3

Behavior, boundary implementation. `reconcileWorkflowAction` in
`src/frontend/workflow-reconciliation.ts` performs independent current
observations and resolves next-stage reads under shell navigation guards.
`readWorkflowTarget` observes the submitted Script field and value, editorial
approval identity, or individual pending source IDs. The shell checks the
origin before automatic advancement and keeps observed-state feedback
distinct from confirmed-write acknowledgment.

- RED: `./node_modules/.bin/vitest run tests/41_acknowledge-editorial-and-source-saves/workflow-action-readback.frontend.test.tsx --reporter=dot`
  exited 1 with five failures. The boundary did not offer unknown-result
  readback or advance a confirmed approval.
- GREEN: `./node_modules/.bin/vitest run tests/41_acknowledge-editorial-and-source-saves tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx tests/22_repair-workflow-progression-and-source-curation/persisted-workflow-integration.test.ts --reporter=dot`
  exited 0 with 57 tests passing in seven files. The persisted runtime
  regression confirmed the approval summary reports the version and hash on
  each current approval after restart. The two subsequent changes to explicit
  tab claiming and obsolete next-stage outcomes were covered by
  `./node_modules/.bin/vitest run tests/41_acknowledge-editorial-and-source-saves tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx --reporter=dot`,
  which exited 0 with 56 tests passing in six files.
- The new mounted cases cover matched versus different approval identity,
  unavailable Script evidence and exact-field readback, partially observable
  source IDs, acknowledgments across approval advancement, explicit selection
  during delayed reads, superseded unknown readback, and next-stage failure
  with a read-only retry. Coverage at this boundary does not exercise the
  actual operator mutation controls.
- `npm run build` and `git diff --check` exited 0.
- The existing active editorial read exposes optional `artifactVersion` and
  `artifactHash` on current approval summaries from the approval record
  itself. This additive contract avoids combining a stage badge or a
  separately read active artifact with an approval whose identity may differ.
- ICL-2 and PIL-80 remain In progress. Tasks 3.1–3.3 own normal operator
  reachability and Section 4 owns mounted verification.

## Phase gate

Status: Passed

- Change and branch: `acknowledge-editorial-and-source-saves`. All five
  Phase 1 tasks are checked. No Phase 2 task has started.
- Workspace: `/home/miika/GitHub/video_creator`. HEAD:
  `8ee2f773272c27527aba666c11f3db20242d628c`.
- Working-tree test input fingerprint:
  `0e5bc036703760d681be4b1ecf58e234205b8f291216caf741bb82270788a3b1`
  from `git ls-files --modified --others --exclude-standard -- src tests package.json package-lock.json tsconfig.json vitest.config.ts | sort | xargs sha256sum | sha256sum`.
- The operator reported the full suite (`npm test -- --maxWorkers=2`) and
  subsequent build (`npm run build`) passed. Counts were not supplied.
  The branch, HEAD, and test-input fingerprint matched the pending check.
- `git diff --check` exited 0.

## Phase 1 integration audit

- The project index contains 75 Closed, 3 Deferred, and 2 In progress
  records. The two change-local records and reciprocal project links agree
  in ID, title, and status. PIL-79/ICL-1 and PIL-80/ICL-2 remain In progress.
  No archive transition was performed. Existing source route, artifact read,
  canonical projection, generated image approval, and blocker navigation
  records were reviewed where relevant (PIL-2, PIL-4, PIL-24, PIL-25,
  PIL-65, PIL-66, PIL-77, PIL-78).
- Task 1.2 proved capture runtime capability through the default backend
  factory and registered route. Tasks 1.1 and 2.1–2.3 proved reusable
  boundaries. Tasks 3.1–3.3 own event wiring to those boundaries. Task 3.3
  owns mounted capture results and recovery. Task 4.1 owns integrated
  request counts. Task 4.2 owns whole-change verification and closure.
- The proposal, design, tasks, change metadata, and Issue 6 declare no
  blocking change. The phase consumes existing source capture/readiness,
  artifact edit/review, current approval, and dashboard/stage reads.
  Generated image confirmation and attachment remain on the existing
  guarded route, with operator wiring assigned to task 3.2. No relevant
  consumed dependency surface lacks an owner.
- The startup and dependency audit found no introduced environment variable,
  credential, binary, port, feature flag, remote service, provider selection,
  storage setting, or migration. The existing factory and registration in
  [backend startup](../../../../../src/backend/start.ts) supply the same source
  service, fetcher, and extractor. Existing automatic discovery configuration
  remains optional for manual sources and capture, as exercised by task 1.2
  using an empty environment. The original source-setup path is in the
  [README](../../../../../README.md).

## Phase 1 public contracts

- [Mutation boundary](../../../../../src/frontend/workflow-mutation.ts#L6).
  `WorkflowMutationTarget.kind` is `edit`, `approval`, or `capture`. Each
  carries `projectId`. Edit carries the submitted `path` and `value` for a
  `script_section_text` edit. Approval carries `stage` (`research_brief`,
  `script`, or `storyboard`), `artifactVersion`, `artifactHash`, and optional
  `generatedSelection` (`resultId`, `candidateIds`, optional `approvalId`).
  Capture carries the submitted `sourceIds`; send those same IDs in the
  existing capture request. Affirmative response discriminants are `edited`,
  `approved`, and `result.status: captured`. `WorkflowMutationOutcome.status`
  is `confirmed`, `rejected`, or `unknown`. Preserve the validated raw result
  for confirmed and rejected writes, including direct generated-image issues
  in approval results. A structured rejection carries its actionable message.
  Treat malformed outcomes, lost responses, storage or registration
  ambiguity, and uncertain server failures as unknown. Use
  `approveGeneratedStoryboard` for the generated branch so its candidate,
  result, approval, confirmation, and attachment checks run.
- [Shell action boundary](../../../../../src/frontend/use-workflow-action.ts#L37).
  `run(target, write)` takes the exact submitted target and a callback for
  one POST. It returns a settled action or `undefined` when admission fails.
  The shell action status set adds `pending` to the three mutation statuses.
  Use the synchronous guard for writes and the exposed `blocked` state for
  controls. The guard scopes pending and unresolved unknown state by project
  and originating stage. Keep unrelated draft edits available, and preserve
  submitted draft values when a result is rejected or unknown.
- [Shell reconciliation](../../../../../src/frontend/workflow-reconciliation.ts#L5).
  Read kinds are `dashboard`, `stage`, and `destination`. Read results are
  `current`, `failed`, and `superseded`. The app uses shared request
  generations for independent publication and explicit selection takes
  precedence over canonical advancement. `retry()` is read-only. Retain
  acknowledgment during refresh, and retain prior readable evidence for a
  failed read. The `workflow-action-dashboard-result` and
  `workflow-action-advance` reducer events guard project identity and
  projection or stage ownership. The default frontend root mounts this app
  through the [existing API client](../../../../../src/frontend/main.tsx#L20).
- [Readback](../../../../../src/frontend/workflow-readback.ts#L5) statuses are
  `matched`, `different`, `partial`, and `unavailable`. Report observations
  of the originating Script field, reviewed approval, or submitted source
  IDs without attributing them to the original POST. A usable observation
  requires both current dashboard and origin-stage results. Approval
  identity is based on the `artifactVersion` and `artifactHash` in the
  current [approval summary](../../../../../src/shared/shell-contracts.ts#L427)
  returned by `GET /api/projects/:projectId/artifacts/active`. The fields are
  optional and reflect the approval record itself.
- [Capture route](../../../../../src/backend/server.ts#L327).
  `POST /api/projects/:projectId/sources/capture` retains `{ result, workflow }`.
  On `captured`, project workflow from `result.collection` through
  [calculateSourceReadiness](../../../../../src/sources/source-discovery-capture-service.ts#L1040)
  and the shared DTO mapper. Existing write paths remain
  `POST /api/projects/:projectId/artifacts/edit` and
  `POST /api/projects/:projectId/approvals`. Existing follow-up reads remain
  `GET /api/projects/:projectId` and the selected stage's read route.
- Design details surfaced in implementation. The active editorial read
  adds optional current approval identity fields for exact readback. The
  shared source DTO mapper omits null titles so the capture response and
  subsequent GET agree with the optional string title contract. No changed
  request envelope or migration is required.

## Superseded handoff after Phase 1

Historical Phase 1 completion handoff for Sections 1–2. The final gate in Phase 2 supersedes its resume instructions and historical ledger counts.

<!-- HISTORICAL-PHASE-HANDOFF:1 -->
# ↳ Phase 1 Handoff — Sections 1–2 complete

**Change/schema/branch:** acknowledge-editorial-and-source-saves · spec-driven · acknowledge-editorial-and-source-saves

**Progress:** 5/10 · Phase 1: 5/5

**Gate:** Full suite and build passed, operator-reported. [Exact commands and workspace](#phase-gate)

**Build check:** `npm run build`

**Test directory:** `tests/41_acknowledge-editorial-and-source-saves/`

**Decisions carried forward**

- `useWorkflowAction` in [the shell action module](../../../../../src/frontend/use-workflow-action.ts#L37) owns write admission and session feedback. Route Phase 2's covered controls through its `run(target, write)` using the exact submitted target.
- `refreshActionWorkflow` in [App](../../../../../src/frontend/App.tsx#L513) owns current dashboard and stage observations. The `Refresh status` control uses only reads. Keep generic refresh and package action paths for their existing callers.
- [The capture route](../../../../../src/backend/server.ts#L327) returns the existing `{ result, workflow }` shape from persisted capture state and canonical readiness.

**Patterns established**

- Publish a confirmed outcome before dependent reads. Keep uncertainty until exact current readback is available and preserve explicit tab selection.
- Preserve Script drafts on rejection. Keep generated confirmation and attachment recovery alongside the independent approval acknowledgment.
- Pause for the operator's decision between sections, as approved.

**Approved contract sketches**

- [Exact Phase 1 public contracts](#phase-1-public-contracts) includes the mutation targets, action/read/readback status sets, observed approval identity, capture envelope, and guard ownership.

**Design details**

- The active editorial read adds optional approval version and hash on current approval summaries. The source DTO mapper omits missing titles consistently in capture and ordinary reads. [Public contract and compatibility details](#phase-1-public-contracts)

**Next phase covers**

- Sections 3–4, operator controls and integration verification. Task 3.1 connects inline Script field saves to shell action state, preserves submitted drafts on rejection, checks the exact field and value after unknown results, and extends mounted refresh-failure and request-count coverage.

**Focused checks for next phase**

- `npm test -- tests/41_acknowledge-editorial-and-source-saves tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx tests/36_import-generated-storyboard-images/generated-review-ui.test.tsx` checks the current contracts, shell reconciliation, and generated review.

**Required context**

- [Task and phase plan](../tasks.md) and [design decisions](../design.md#decisions) define which controls take the action path and the exact recovery behavior.
- [Complete capability delta spec](../specs/local-frontend-backend-shell/spec.md) defines acceptance.
- [Phase 1 public contracts](#phase-1-public-contracts) defines the surfaces Phase 2 wires.
- [Change integration ledger](../integration-ledger.md) and [Phase 1 integration audit](#phase-1-integration-audit) establish the carried ownership.

**Supporting evidence**

- [Capture route](#task-12) verified a persisted capture response while independent readers fail.
- [Shell read outcomes](#task-22) and [target readback](#task-23) verify downstream read recovery at the boundary, with normal controls assigned to Phase 2.
- [Phase gate](#phase-gate) records the passing operator checks on the matching workspace.

**Integration closure status:** Project index has 75 Closed, 3 Deferred, and 2 In progress. The two change-local records are In progress. [PIL-79/ICL-1](../integration-ledger.md#icl-1) carries mounted capture feedback and recovery to tasks 3.3 and 4.1. [PIL-80/ICL-2](../integration-ledger.md#icl-2) carries operator wiring to tasks 3.1–3.3 and final verification to Section 4.

**Resume:** Clear context, then run `/opsx:apply acknowledge-editorial-and-source-saves`.
<!-- END-HISTORICAL-PHASE-HANDOFF:1 -->
