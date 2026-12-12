# Phase 1 evidence

## Scope and interface approval

The operator approved Phase 1 (Sections 1–2, Tasks 1.1–2.3) and requested a continue-or-handoff decision after Section 1. They selected restart option 1, preserving existing durable restart repair as the only write exception to steady-state read-only observation. The [design](../design.md#use-a-narrow-current-attempt-route) and [renderer spec](../specs/storyboard-renderer-output/spec.md) record the exception.

- Use the mounted App, public renderer service and HTTP route to characterize current behavior. Use `tests/39_recover-render-tracking-across-tabs/` for this change.
- Register a project-scoped `GET /api/projects/:projectId/render/attempt-observation` on the default shell. The renderer reuses the injected attempt repository, runtime owner and clock. The response distinguishes available attempt evidence, absence, blocked repository recovery and unavailable renderer. The existing status, output and log routes retain their contracts.
- The shell client forwards `AbortSignal`. The project/attempt-owned observer accepts the reader and clock, publishes live, retrying, paused and terminal state, and exposes read-only resume. Phase 1 covers Render. Phase 2 owns navigator presentation and terminal reconciliation.
- ICL-1/PIL-75 stays active through route, client and mounted observer proof. Task 4.2 owns final browser verification. ICL-2/PIL-76 is owned by Phase 2 Tasks 3.1–4.2. There are no declared blocking changes and no new configuration inputs.

## Task 1.1

Exploratory design, characterization only. A failing behavioral assertion would specify the replacement before establishing the baseline. The targeted assertions catch changes to the aggregate call, stale running label, stopped polling, combined output discovery dependency, and route/service outcomes.

- Mounted Render makes a second aggregate workflow read with `includeRender: true`, shows the route error after rejection, leaves the in-progress label visible, and schedules no further read over five poll intervals. Task 2.1 will replace this characterization with the new expectation.
- The combined status service calls output discovery for a durable attempt, no attempt, and blocked repository recovery. The existing HTTP route preserves those results and returns typed 503 when no renderer is configured.
- `npm test -- tests/39_recover-render-tracking-across-tabs --maxWorkers=2` passed 2 files and 8 tests. The initial test setup required the package-root factory import and the complete rendered status label.
- No production public surfaces changed. ICL-1/PIL-75 moves to In progress. Tasks 1.2–2.3 own the remaining route, client and observer proof, and Task 4.2 owns the browser check.

## Task 1.2

Behavior, backend runtime capability. Given a selected project, its narrow GET exposes exact current attempt lifecycle evidence or a distinct absent, blocked or renderer-unavailable result. A foreign-owned active attempt is reconciled to the existing durable interruption outcome.

- RED `npm test -- tests/39_recover-render-tracking-across-tabs/attempt-observation.test.ts --maxWorkers=2` failed all 4 tests with HTTP 404 before route registration.
- GREEN `npm test -- tests/39_recover-render-tracking-across-tabs tests/17_complete-local-render-runtime --maxWorkers=2` passed 19 files and 70 tests, with 1 opt-in real-render file/test skipped.
- Default runtime construction, registered loopback HTTP and real project-local storage verified 200 responses for absent, live and succeeded states, exact attempt/timestamp fields and omission of runtime-owner and output fields. Registered route tests verified 200 blocked recovery, 503 renderer unavailable, and 200 restart repair followed by durable interrupted evidence and diagnostic log. Existing combined status, failed retry/previous output, logs, output discovery and preflight regressions passed.
- Public surfaces are `StoryboardRendererService.readAttemptObservation`, the exported `RenderAttemptObservation` and `RenderAttemptObservationResult` types, shared `ShellRenderAttemptObservationDto`, and the default backend GET. Reuses existing project storage and runtime setup. ICL-1/PIL-75 remains In progress for the client and observer in Tasks 1.3–2.3 and the browser proof in Task 4.2.

## Task 1.3

Behavior, client boundary implementation. Tasks 2.1–2.3 own mounted observer use and Task 4.2 owns end-to-end browser proof. Given a caller observing a known project, the client uses only the dedicated GET and forwards cancellation. A missing renderer retains its typed unavailable response.

- RED `npm test -- tests/39_recover-render-tracking-across-tabs/attempt-observation-client.test.ts --maxWorkers=2` failed all 3 tests because the public client method was missing.
- GREEN `npm test -- tests/39_recover-render-tracking-across-tabs tests/08_local-frontend-backend-shell tests/10_storyboard-renderer-output tests/17_complete-local-render-runtime --maxWorkers=2` passed 34 files and 147 tests, with 1 opt-in real-render file/test skipped.
- The client and registered route prove an encoded project ID, exact response identity, one GET, typed missing-renderer evidence and in-flight abort propagation to the transport. Steady-state observation calls none of the instrumented readiness, discovery, log, quality, scheduling or durable write boundaries. Repeating the observation after restart repair returns the same terminal result and leaves one diagnostic log entry.
- `npm run build`, `openspec validate recover-render-tracking-across-tabs --strict` and `git diff --check` passed. An earlier build found the test fixture's `never` return type could not be spread. Passing the render override through the existing fixture input corrected the typing error.
- The new public client method is `readRenderAttemptObservation(projectId, { signal })`. It returns typed renderer-unavailable evidence for the matching HTTP 503 and propagates transport errors. ICL-1/PIL-75 remains In progress for mounted recovery and browser proof.

## Section 1 checkpoint

Tasks 1.1–1.3 are complete. Phase 1 is 3/6 and the change is 3/11. Project ledger counts are 1 Open, 1 In progress, 3 Deferred and 71 Closed. Local counts are 1 Open and 1 In progress. ICL-1/PIL-75 carries to Tasks 2.1–2.3 and 4.2. ICL-2/PIL-76 remains owned by Phase 2.

- The session has the approved contract, default backend and client checks, and mounted characterization in context. No outstanding Section 1 investigation needs to be carried.
- Section 2 has three tasks. It replaces the aggregate progress poll, adds retry and resume UI with guarded Start eligibility, and exercises timing, cancellation and ownership in mounted tests.
- This evidence and the approved [design](../design.md) make a handoff recoverable. Continuing here is preferable because Task 2.1 directly replaces the mounted aggregate behavior just characterized. If the operator chooses a fresh session, preserve the same scope and the `npm run build` command.

## Task 2.1

The operator chose to continue in the same session. Behavior, boundary implementation with process/browser proof assigned to Task 4.2. Given exact active evidence from Start, existing active or a Render read, use one attempt-only observer and preserve project/attempt ownership.

- RED `npm test -- tests/39_recover-render-tracking-across-tabs/render-observer.frontend.test.tsx --maxWorkers=2` failed all 5 mounted scenarios. The aggregate loop made zero narrow reads, ignored Start evidence and did not publish the replacement attempt.
- GREEN `npm test -- tests/39_recover-render-tracking-across-tabs tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-smoke.frontend.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.frontend.test.tsx --maxWorkers=2` passed 7 files and 48 tests. The shell regression needed a project-tagged complete workflow fixture to express authoritative aggregate evidence.
- The mounted scenarios prove an aggregate seed, normal cadence, single in-flight read, exact terminal overlay, Start and existing-active seeding before the aggregate refresh settles, mismatch rejection, replacement observer, abort of superseded work and rejection of its late response.
- The App integrates `useRenderObservation`; Phase 2 owns continuing across tabs and reconciliation. ICL-1/PIL-75 remains In progress for recoverability and browser proof.

## Task 2.2

Behavior, mounted recovery boundary with browser proof assigned to Task 4.2. Given a rejected or stalled observation, retain the previous check time and evidence, retry twice, pause, and resume through reads. Given a newly terminal observation, Start still requires matching terminal and current package evidence.

- RED `npm test -- tests/39_recover-render-tracking-across-tabs/render-recovery.frontend.test.tsx --maxWorkers=2` failed all 3 mounted scenarios. The live state was missing, the stalled request was not aborted, and terminal observation allowed Start from stale absence.
- GREEN `npm test -- tests/39_recover-render-tracking-across-tabs tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-smoke.frontend.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.frontend.test.tsx --maxWorkers=2` passed 8 files and 51 tests. `npm run build && git diff --check` passed.
- Mounted proof covers the last-observed label and unchanged check time, five-second abort, finite pause, read-only resume to failure, and relaunch only after exact terminal evidence and valid package authority. The observer publishes `live`, `retrying`, `paused`, and `terminal` with `checkedAt` and exposes `resume()`.
- ICL-1/PIL-75 remains In progress for the deterministic timing and invalid-evidence matrix in Task 2.3 and browser proof in Task 4.2.

## Task 2.3

Behavior at the mounted boundary. The timing matrix exposed acceptance of malformed terminal evidence, so the task hardens validation and preserves the existing cancellation and retry behavior. Browser proof remains assigned to Task 4.2.

- RED `npm test -- tests/39_recover-render-tracking-across-tabs/render-recovery.frontend.test.tsx --maxWorkers=2` had 1 failure and 10 passes. A malformed terminal timestamp was shown as successful completion instead of retaining the last observation and entering recovery.
- GREEN `npm test -- tests/39_recover-render-tracking-across-tabs tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-smoke.frontend.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.frontend.test.tsx tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=2` passed 9 files and 199 tests with loopback access. One sandboxed attempt failed the real HTTP fixture with `listen EPERM`.
- The matrix covers one- and two-second backoff, reset after a successful check, the five-second deadline and abort, ignored late completion, typed unavailable, blocked, absent, missing, mismatched and malformed observations, and a paused observer resuming with a fresh budget. Prior checks cover resume to failure and terminal interruption. Resume performs zero Start calls.
- `npm run build && openspec validate recover-render-tracking-across-tabs --strict && git diff --check` passed. The hook rejects invalid status, attempt identity, stage, timestamp, issue and recovery fields before publishing usable evidence.
- ICL-1/PIL-75 stays In progress for the normal local browser and cross-tab recovery proof in Task 4.2. ICL-2/PIL-76 remains Open for the Phase 2 reconciliation work.

### Authoritative manual refresh

- RED `npm test -- tests/39_recover-render-tracking-across-tabs/render-recovery.frontend.test.tsx -t 'replaces a previous terminal observation' --maxWorkers=2` failed the selected test because the old terminal overlay hid a newer attempt from a successful Render refresh.
- Repeating the Task 2.3 GREEN command with loopback access passed 9 files and 201 tests. A fresh same-project Render read can replace a stale terminal overlay with the newer attempt, or confirm termination of the tracked attempt and cancel its older in-flight request. Older results still cannot overwrite the new evidence.
- The final `npm run build && openspec validate recover-render-tracking-across-tabs --strict && git diff --check` passed.

## Readiness regression baseline

Phase implementation is 6/6 and overall progress is 6/11 on `recover-render-tracking-across-tabs`. The branch head for the checks was `8c0f942beb47f0ca607991d56d0aca6fa650c609`. The wider readiness check ran `npm test -- tests/39_recover-render-tracking-across-tabs tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-smoke.frontend.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.frontend.test.tsx tests/34_render-readiness-timeout --maxWorkers=2`. Sandboxed worker-server checks encountered `listen EPERM`, then the unrestricted retry still reported readiness deadline failures. Both runners were stopped after the baseline comparison confirmed the inherited failures and further 30-second test timeout cycles were still pending.

The clean HEAD was exported into a disposable tree and checked with `npm test -- tests/34_render-readiness-timeout/default-inspection-wiring.test.ts tests/34_render-readiness-timeout/workflow-readiness.test.ts tests/34_render-readiness-timeout/discovery-cleanup.test.ts --maxWorkers=2` with local worker-server access. It reproduced the same eight failed tests (30 passed) from those three files. Several of the assertions and fake-timer fixtures still use 60 seconds. Commit `8514087f9c0f4f1cfdef5e2074dde190985609ce` changed the shared runtime readiness budget from 60,000 to 300,000 ms without changing those tests. The readiness policy and its fixtures were outside Sections 1–2 and were left unchanged.

The operator approved updating the readiness tests to the existing 300-second budget. Seven test files now use the shared readiness budget for deadline arithmetic or typed fixtures. The default HTTP scenario explicitly asserts a 300,000 ms budget and proves the request is still pending one millisecond before it expires. The service acceptance case proves a readiness read can finish after the former 60-second threshold. Browser observation and individual tool discovery still have their separate five-second deadlines.

- `npm test -- tests/34_render-readiness-timeout tests/39_recover-render-tracking-across-tabs --maxWorkers=2` with local loopback access passed 390 of 394 tests. Four assertions in the mounted package-refresh file still expected the old display label.
- After correcting that label to use the same budget as its fixture, `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=2` passed all 140 tests. All 394 focused cases have passing evidence across the two runs. The second edit affected only the rerun file.
- `npm run build && openspec validate recover-render-tracking-across-tabs --strict && git diff --check` passed on the corrected workspace.

## Operator-reported caption regression

The operator reported a 409 failure from `tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx` during the full-suite gate. The isolated test reproduced it. The first click deliberately triggers a cache-miss 409. The test clicked Generate subtitle timing when the error appeared, before the narration action released its submission guard, and then awaited the first request again.

The test now waits for Generate subtitle timing to become enabled and tracks the three requests separately. It still requires the 409 recovery, successful fresh timing, successful cached refresh and zero speech-model calls during cached refresh. This is a test-only sequencing correction.

- `npm test -- tests/30_improve-caption-boundary-reconciliation --maxWorkers=2` passed 9 files and 58 tests after the sequencing correction.
- `npm test -- tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx --maxWorkers=2` passed again after allowing up to five seconds for the narration action to release its guard.
- `npm run build && git diff --check` and strict OpenSpec validation passed.

## Phase gate

- Status: passed. The operator asked the implementation agent to run the full suite and build for the Phase 1 completed-phase gate. Phase 1 tasks are 6/6 and overall progress is 6/11.
- Change and branch: `recover-render-tracking-across-tabs`. HEAD: `8c0f942beb47f0ca607991d56d0aca6fa650c609`.
- Working tree: 24 test-affecting tracked/added paths under `src` and `tests`. SHA-256 `c13ee78c1d337e7a500718821a9dcf70481df3b5bf90db1fc42ba5e96cf11540`, calculated from sorted changed/untracked source and test paths plus the SHA-256 of each file's contents. This supersedes the earlier snapshot used for the operator's reported failure.
- `npm test -- --maxWorkers=2` from the repository root with loopback access passed 467 files and 3,930 tests. Six files and eight tests were skipped by existing opt-in render, package or browser environment flags. The reported caption-refresh case passed in this run.
- `npm run build`, `openspec validate recover-render-tracking-across-tabs --strict` and `git diff --check` passed after the suite.

### Integration audit

The project index has 71 Closed, 3 Deferred, 1 In progress and 1 Open record. Local ICL-1 and ICL-2 resolve to PIL-75 and PIL-76 in both directions. The relevant historical records PIL-21, PIL-22, PIL-24, PIL-62 and PIL-63 remain Closed in the project archive. No declared blocking change or newly consumed external tool, credential, port, configuration key, feature flag or storage schema was found. The typed 503 covers a shell intentionally constructed without a renderer. Default runtime and mounted recovery proof are in Tasks 1.2 and 2.3.

- ICL-1/PIL-75 remains In progress. Task 3.1 owns extending the mounted observer across tabs. Task 4.2 owns the real browser check through ordinary local startup.
- ICL-2/PIL-76 remains Open. Tasks 3.2–3.3 own dashboard, selected stage/output and quality reconciliation, and Task 4.2 owns browser proof.
- The archived readiness record describes its historical 60-second baseline. Current source `src/render/render-inspection.ts:19` uses 300,000 ms, and the final suite verified the aligned default worker and HTTP tests. Phase 2 must honor this current allowance. Discovery and browser attempt observation each use their own five-second limit.

### Public surface sweep

- Default DI is `src/backend/start.ts:474` through the renderer dependency at line 578. `src/backend/server.ts:816` registers `GET /api/projects/:projectId/render/attempt-observation` and delegates to `StoryboardRendererService.readAttemptObservation({ projectId })`. `src/frontend/main.tsx:20` injects the real client into App. `src/frontend/api-client.ts:213` exposes `readRenderAttemptObservation(projectId, { signal })`.
- `src/render/index.ts:638` exports `RenderAttemptObservation` and `RenderAttemptObservationResult` via the package root. `src/shared/shell-contracts.ts:745` exports `ShellRenderAttemptObservationDto`. Result discriminants are `available` (attempt), `none`, `blocked` (issue, optional attemptId), and `unavailable` (HTTP 503, `renderer-unavailable`). Every result is project-scoped. The client preserves typed unavailability for the matching response and propagates transport errors.
- Attempt fields are `attemptId`, `status`, optional `stage`, `lastStage`, `queuedAt`, `startedAt`, `completedAt`, `recovery`, `blockingIssues` and `warnings`. The existing status type also includes `none` and `blocked`, which the observer rejects as lifecycle evidence. It accepts active `queued`, `preparing`, `rendering`, `inspecting`, `promoting` and terminal `succeeded`, `failed`, `cancelled`. Existing restart interruption is durable `failed` with issue `render-attempt-interrupted`. Stages are `preflight`, `preparing`, `composition`, `rendering`, `hyperframes`, `inspecting`, `ffmpeg`, `promoting` and `promotion`. Recovery actions are `retry-exact-package` and `inspect-attempt-logs`.
- `src/frontend/use-render-observation.ts:43` owns the observation and exposes `observation`, `seed`, `version`, `resume` and `clear`. Published phases are `live`, `retrying`, `paused` and `terminal`, with `checkedAt` in epoch milliseconds. Qualifying Start outcomes are `started` and `active-attempt`. A qualifying manual current Render read is project- and version-checked. A terminal attempt may supersede old evidence without conferring launch authority. Keep one current read, a one-second healthy cadence, a five-second per-read deadline and one- and two-second retry delays. Abort or identity invalidation protects against late responses.
- The approved restart-repair write is the only exception to steady-state read-only observation. Phase 1 activates the mounted observer in Render, and Phase 2 owns cross-tab continuation and terminal reconciliation. These are planned phase boundaries. The legacy status, logs, output and preflight surfaces remain available. No persisted shape or additional runtime configuration was introduced.

## Superseded handoff after final verification

This historical copy records the completed Phase 1 boundary before Phase 2 began.

<!-- HISTORICAL-PHASE-HANDOFF:1 -->
# Phase 1 handoff

**Change, schema and branch** `recover-render-tracking-across-tabs`, `spec-driven`, `recover-render-tracking-across-tabs`

**Progress** 6/11 overall, 6/6 in Phase 1. Sections 1–2 are complete.

**Gate** 467 passing files, 3,930 passing tests and eight opt-in tests skipped. Build, strict OpenSpec validation and diff check passed. [Phase gate and public surface sweep](phase-1.md#phase-gate)

**Build check** `npm run build`

**Test directory** `tests/39_recover-render-tracking-across-tabs/`

## Carried decisions

- The default backend provides `GET /api/projects/:projectId/render/attempt-observation` and the client calls it via `readRenderAttemptObservation(projectId, { signal })`. Routine polls are read-only. The first read may perform existing durable restart repair and record its diagnostic entry.
- The App integrates `useRenderObservation` at the selected project's scope and currently activates it in Render. Preserve project, attempt and generation guards, one in-flight request, a five-second deadline, one- and two-second retry delays and immediate read-only resume. Keep terminal observation independent of launch authority and resource refresh.
- Public result and lifecycle discriminants, exact fields and registration points are in the [public surface sweep](phase-1.md#public-surface-sweep). The runtime readiness allowance is 300 seconds. Discovery and browser observation use separate five-second deadlines.
- Phase 1 activates tracking in Render. Phase 2 owns keeping it active across tabs and independently refreshing terminal resources. [Design](../design.md)

## Phase 2 scope

Sections 3–4 cover cross-tab tracking, terminal reconciliation and integration verification. Task 3.1 starts with retaining the same selected-project observer across tabs and exposing its recovery in the Render navigator at wide and narrow widths. [Task plan](../tasks.md)

Focused checks for the next phase include `npm test -- tests/39_recover-render-tracking-across-tabs tests/08_local-frontend-backend-shell tests/20_improve-render-outputs-workflow --maxWorkers=2`. Run with local loopback access for the default backend test.

## Required context

- [Local frontend/backend shell spec](../specs/local-frontend-backend-shell/spec.md) and [renderer output spec](../specs/storyboard-renderer-output/spec.md) for all acceptance scenarios.
- [Design](../design.md) for ownership, retry, independent terminal reconciliation, and launch and quality authority.
- [Scope and interface approval](phase-1.md#scope-and-interface-approval) and [public surface sweep](phase-1.md#public-surface-sweep) for exact interfaces, response values and runtime registrations.

## Supporting evidence

- [Default backend and client checks](phase-1.md#task-12) and [steady-state isolation](phase-1.md#task-13)
- [Mounted observer](phase-1.md#task-21), [recovery and launch authority](phase-1.md#task-22) and [timing and invalid-evidence tests](phase-1.md#task-23)
- [Integration audit](phase-1.md#integration-audit) and [change ledger](../integration-ledger.md)

The project index has 71 Closed, 3 Deferred, 1 In progress and 1 Open record. ICL-1/PIL-75 remains In progress for Task 3.1 cross-tab wiring and Task 4.2 browser proof. ICL-2/PIL-76 remains Open for Tasks 3.2–3.3 and 4.2. The three project Deferred records are outside this change.

Resume in a fresh context with `/opsx:apply recover-render-tracking-across-tabs`.
<!-- END-HISTORICAL-PHASE-HANDOFF:1 -->
