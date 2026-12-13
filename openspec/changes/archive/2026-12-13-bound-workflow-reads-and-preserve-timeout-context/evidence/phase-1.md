# Phase 1 evidence

## Approved phase and interfaces

The operator approved the recorded two-phase plan and Phase 1 interface in the apply conversation. Phase 1 covers tasks 1.1–1.3. Test directory: `tests/42_bound-workflow-reads-and-preserve-timeout-context/`.

- Extend `readWithDeadline` with delayed feedback and a typed browser-deadline error. Preserve the lifetime signal's abort reason and settle even when the transport ignores abort.
- Delay feedback by 750 ms. Allow 30 s for light stage reads and 315 s for dashboard, fallback readiness, and Render/Review & Publish. The latter allowance covers the default 300 s inspection scope in `src/shared/render-read-budgets.ts` with 15 s of margin. The dashboard projection and production workflow routes can consume that scope.
- Preserve HTTP status and parsed structured details in `ShellApiError`. Distinguish network failures from invalid successful responses and preserve cancellation while reading the body.
- Forward the owned signal through default stage reads. Bound independent Storyboard resources under a common budget and retain available siblings.
- Phase 2 owns shell feedback and read-only retry. ICL-1/PIL-81 and ICL-2/PIL-82 remain in progress until their mounted paths are verified.

## Task 1.1

Behavior, boundary implementation. Phase 2 tasks 2.1, 2.2, and 3.1 own shell integration.

- Public RED: `npm test -- tests/42_bound-workflow-reads-and-preserve-timeout-context/read-with-deadline.test.ts --maxWorkers=2` failed the delayed notification and typed browser deadline assertions (2 failed, 2 passed).
- Green: `npm test -- tests/42_bound-workflow-reads-and-preserve-timeout-context/read-with-deadline.test.ts tests/39_recover-render-tracking-across-tabs tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=2` passed (9 files, 188 tests). The deadline suite covers delayed success, expiry with noncooperative transport, cancellation with the lifetime reason, and timer cleanup after success, failure, expiry, and cancellation. The existing observer and package refresh suites cover the three-argument call.
- Public surface: `src/frontend/read-with-deadline.ts` exports `readWithDeadline` (optional fourth argument with `delayMs` and `onDelayed`), `ReadDeadlineError`, and the approved workflow read timing constants.
- Ledger: ICL-1/PIL-81 and ICL-2/PIL-82 are In progress. Stage adapter transport and runtime feedback remain assigned to tasks 1.2–3.3.

## Task 1.2

Behavior, boundary implementation. Tasks 2.1, 2.2, 3.1–3.3 own visible ordinary-read feedback and regression checks.

- Public RED: `npm test -- tests/42_bound-workflow-reads-and-preserve-timeout-context/shell-api-errors.test.ts --maxWorkers=2` failed five assertions (HTML 504 status, malformed success, network failure, cancellation during a successful and a failed body decode). The existing structured JSON handling passed.
- Green: `npm test -- tests/42_bound-workflow-reads-and-preserve-timeout-context/shell-api-errors.test.ts tests/08_local-frontend-backend-shell tests/41_acknowledge-editorial-and-source-saves tests/39_recover-render-tracking-across-tabs/attempt-observation-client.test.ts --maxWorkers=2` passed (12 files, 94 tests). Status is available with or without a JSON error body. Network and invalid-response errors are distinct, and the signal reason wins if the body decoder completes or fails after cancellation. Existing mutation/readback and render-observation client behavior passed.
- Public surface: `src/frontend/api-client.ts` exports `ShellApiError` with its existing `route`, `statusCode`, and `payload` fields, plus `ShellNetworkError` and `ShellInvalidResponseError` with `route` and the underlying `cause`.
- Ledger: ICL-2/PIL-82 remains In progress for runtime feedback; no new dependencies.

## Task 1.3

Behavior, boundary implementation. Phase 2 tasks 2.1, 2.2, and 3.1 own shell read scopes, delayed feedback, and retry.

- Public RED: `npm test -- tests/42_bound-workflow-reads-and-preserve-timeout-context/workflow-read-signals.test.ts --maxWorkers=2` failed all three initial assertions. The Sources, editorial, generated-result, generated-confirmation, and readiness client methods omitted the caller signal. Stalled Storyboard visuals and confirmation kept the read pending.
- Green: `npm test -- tests/42_bound-workflow-reads-and-preserve-timeout-context tests/08_local-frontend-backend-shell tests/19_fix-render-package-handoff-selection tests/27_scene-image-intake/image-client-state.test.ts tests/36_import-generated-storyboard-images/generated-review-ui.test.tsx --maxWorkers=2` passed (16 files, 108 tests). The fixtures verify the initial dashboard and all client methods, six single-route stage dispatches (including both Render and Review & Publish), the Storyboard aggregate, cancellation propagation, partial success after stalled visuals, and a delayed generated result whose confirmation is constrained by the original deadline.
- Public surfaces: `ShellApiClient` accepts optional `{ signal }` for readiness, Sources, active artifacts, generated results, and generated confirmation, alongside previously abortable dashboard and stage methods. `loadStageData(client, projectId, stageId, packageTaskId?, signal?)` dispatches the current stage to these methods. `loadStoryboardImageResources(client, projectId, lifetime?)` returns the existing aggregate resource shape. Its child requests share one 30 s time limit. If the lifetime is cancelled, the aggregate rejects with the lifetime reason.
- Ledger: ICL-1/PIL-81 stays In progress. The adapter can accept the scope now, but project and stage ownership, delayed feedback, and retry remain in Phase 2. No new dependencies.

## Phase gate checkpoint

Resolved by the operator's passing report. The following fingerprint identifies the tested inputs.

- Change/branch: `bound-workflow-reads-and-preserve-timeout-context`
- Working directory: `/home/miika/GitHub/video_creator`
- Workspace HEAD: `963c41d2658992bec7ff70f2b079b7ff3bef1121`. Test-affecting working-tree files and SHA-256 digests are recorded below.
- Operator verification: run `npm test -- --maxWorkers=2`, then `npm run build` after the suite passes. Node 22 or newer and the repository's installed dependencies are required. No additional environment settings are required for these checks.

```text
7ef1de17da954b4f57d926ccfbaec4f9d5645c8724f13ed4a0d7d1491646b93b  src/frontend/App.tsx
5897069606b761abaf7b12f3c3e7458f6d36d14deaacaa8da7c143953ef729ba  src/frontend/api-client.ts
640cbff6b51b9dcd080c7c71996380407269c2094de4f51b114f2d3e6c54c5ba  src/frontend/read-with-deadline.ts
69ac7ea06cdd7002ff46ef389b2892e3c738b7965f6463b45c41367a19fbb1e7  src/frontend/scene-image-state.ts
b2afb6f29c902bf0c1d7e7f3809d75755b551c744c57bab9cf44cf6aba08a8e6  src/frontend/workflow-stage-read.ts
3ed61d58f9eb247969529eeca7542901235a35672423413afd847fb4fba2e66f  tests/42_bound-workflow-reads-and-preserve-timeout-context/read-with-deadline.test.ts
5a94a55e2342f90f7baefbbf97d4a14decdf759dbd1bd75cef2b4a5de1a72011  tests/42_bound-workflow-reads-and-preserve-timeout-context/shell-api-errors.test.ts
4732c891c0071f72d45938932cdb8d3e9e897954406ff110c4a76d600f45405e  tests/42_bound-workflow-reads-and-preserve-timeout-context/workflow-read-signals.test.ts
```

## Phase gate

- Operator-run `npm test -- --maxWorkers=2` and `npm run build` both reported passed. Full-suite counts were not supplied. The branch, HEAD, and all eight test-affecting file digests matched the [checkpoint](#phase-gate-checkpoint); no additional working-tree source, test, or configuration changes were present.
- Agent-run `openspec validate bound-workflow-reads-and-preserve-timeout-context --strict` and `git diff --check` passed. OpenSpec reports 3/8 tasks complete; Phase 1 tasks 1.1–1.3 are complete.

### Public surface sweep

- `src/frontend/main.tsx` mounts `App` with `createShellApiClient()`. `src/frontend/App.tsx` calls the extracted `loadStageData` for stage entry, refresh, and reconciliation. The adapter dispatches Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Review & Publish through the real client. Render and Review & Publish retain `includeRender: true`, the selected `packageTaskId`, and the aggregate `productionWorkflow` field. The readiness fallback and dashboard projection still consume canonical backend state. `src/backend/server.ts`, `src/backend/start.ts`, and `vite.config.ts` retain the existing registrations, startup dependency graph, and frontend route proxy.
- `src/frontend/read-with-deadline.ts` exports `readWithDeadline(read, lifetime, budgetMs, feedback?)`. Feedback is `{ delayMs, onDelayed }`. Deadline rejection uses `ReadDeadlineError`; lifetime cancellation preserves the lifetime reason. Shell callers must guard delayed messages, outcomes, and pending-state cleanup by current ownership. Published time values are `workflowReadDelayMs = 750`, `lightWorkflowReadBudgetMs = 30_000`, and `inspectionWorkflowReadBudgetMs = renderInspectionBudgetMs + 15_000` (315 s at the shipped server default). Use the inspection-scale budget for dashboard, readiness fallback, and Render/Review & Publish; use the light budget for other ordinary stage reads.
- `src/frontend/api-client.ts` preserves `ShellApiError.route`, `statusCode`, and `payload` (undefined when decoding failed). The transport failure classes are `ShellApiError` (HTTP), `ShellNetworkError` (before an HTTP response), and `ShellInvalidResponseError` (undecodable successful body). Browser expiry and scope cancellation originate at the observation boundary. Presentation can use structured payload fields and HTTP status; cancellations follow the current scope guard. The stage dispatch and client option signatures are recorded in [task 1.3](#task-13).
- `src/frontend/scene-image-state.ts` gives Storyboard resources a common 30 s time limit. Its aggregate contains `editorialResource`, `sceneVisuals`, and `generatedReview` alongside available editorial fields. Each resource has `state: "available"` with `value`, or `state: "unavailable"` with `message`. An available generated review has `result`, optional `confirmation`, and optional `confirmationIssue`. A stalled confirmation can leave the result available. A Phase 2 outer deadline that settles before this aggregate could lose completed siblings. Preserve the aggregate's deadline ownership when wiring its delay and retry.
- Design divergence within Phase 1: none. Existing specialized observers remain on their established paths. Operator-facing timeout classification and reachability proof remain Phase 2 obligations.

### Integration audit

- Proposal and change metadata declare no blocking change. Existing canonical projection, typed inspection, Storyboard evidence, and read-back capabilities are used through their shipped interfaces. No consumed capability needs a deferral.
- The configuration resweep found no new tool, endpoint, credential, port, setting, or startup prerequisite. The README documents Node 22+ and `npm ci`. Phase 1 uses the existing local shell startup and the same browser abort facilities as the existing render reads.
- Project index and reciprocal change links agree: 77 Closed, 3 unrelated Deferred, 2 In progress, 0 Open. The change-local ledger has 2 In progress. Reviewed relevant shipped closure records for lightweight discovery (PIL-61), package readiness (PIL-63), render tracking and terminal refresh (PIL-75/76), and acknowledged source/editorial actions (PIL-79/80). Existing regressions and the phase gate support continuing to consume those contracts. No record was closed, deferred, or reopened by this gate.
- Tasks 1.1–1.3 are verified boundary implementations. ICL-1/PIL-81 carries runtime ownership to tasks 2.1, 2.2, 3.1, and 3.3. ICL-2/PIL-82 carries feedback and verification to tasks 2.1, 2.2, and 3.1–3.3. Their new shell behavior remains unverified until the named tasks complete.

## Superseded handoff from Phase 1

Historical Phase 1 completion boundary. Implementation resumed at task 2.1.

<!-- HISTORICAL-PHASE-HANDOFF:1 -->
### Phase 1 Handoff — Section 1 complete

**Change/schema/branch:** `bound-workflow-reads-and-preserve-timeout-context` / `spec-driven` / `bound-workflow-reads-and-preserve-timeout-context`

**Progress:** 3/8 overall · 3/3 in Phase 1

**Gate:** Operator-reported full suite and build passed. [Phase gate evidence](phase-1.md#phase-gate)

**Build check:** `npm run build`

**Test directory:** `tests/42_bound-workflow-reads-and-preserve-timeout-context/`

**Decisions carried forward**

- The browser read policy uses a 750 ms feedback delay, a 30 s light read budget, and a 315 s inspection-scale budget at the default server setting. Dashboard, readiness fallback, and Render/Review & Publish use the inspection-scale budget.
- Let Storyboard settle its own resource deadlines so independent evidence survives. Preserve typed HTTP details and cancellation. Keep delayed status, results, freshness, and cleanup bound to each read's owning selection.
- Keep existing render tracking, readiness, and exact-output observer contracts. The [public surface sweep](phase-1.md#public-surface-sweep) records the approved signatures, error classes, and Storyboard result shapes.

**Design divergence:** None within Section 1.

**Next phase covers:** Sections 2–3, Project opening and stage recovery, then Reconciliation and verification. Next is task 2.1, bounded dashboard reads for project opening and post-creation opening.

**Focused checks for the next phase**

- `npm test -- tests/42_bound-workflow-reads-and-preserve-timeout-context tests/08_local-frontend-backend-shell --maxWorkers=2` exercises the boundary contracts and mounted shell.
- `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/41_acknowledge-editorial-and-source-saves --maxWorkers=2` exercises canonical projection and action reconciliation.

**Required context**

- [Task plan](../tasks.md) and [design decisions](../design.md#decisions) define the phase scope and recovery rules.
- [Complete delta spec](../specs/local-frontend-backend-shell/spec.md) defines all affected shell scenarios.
- [Approved Phase 1 interfaces](phase-1.md#approved-phase-and-interfaces) and [public surface sweep](phase-1.md#public-surface-sweep) define the carried contracts.
- [Change-local integration ledger](../integration-ledger.md) and [project index](../../../../../planning/integration-ledger.md#record-index) track the remaining runtime wiring and proof.

**Supporting evidence:** [Deadline boundary](phase-1.md#task-11), [transport boundary](phase-1.md#task-12), [stage dispatcher and Storyboard resources](phase-1.md#task-13), and [integration audit](phase-1.md#integration-audit).

**Integration closure status:** Project index has 77 Closed, 3 unrelated Deferred, and 2 In progress. The two local records remain In progress. [ICL-1 / PIL-81](../integration-ledger.md#icl-1) is owned by tasks 2.1, 2.2, 3.1, and 3.3. [ICL-2 / PIL-82](../integration-ledger.md#icl-2) is owned by tasks 2.1, 2.2, and 3.1–3.3.

**Resume:** Start a fresh context and run `/opsx:apply bound-workflow-reads-and-preserve-timeout-context`.
<!-- HISTORICAL-END-PHASE-HANDOFF:1 -->
