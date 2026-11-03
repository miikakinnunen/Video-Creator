# Render readiness timeout and unclear approval feedback

Date: 2026-11-03 (Europe/Helsinki)

Scope: Investigate why the approved Story of Jesus package cannot progress to rendering through the frontend. This handoff records findings and proposed fixes; neither issue below has been fixed. Creating this document made no application, package, approval, or configuration changes.

## Current project state and preserved work

- Repository: `/home/miika/GitHub/video_creator`.
- Project: `/mnt/e/Video_Projects/story-of-jesus`.
- Project ID: `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`.
- Existing task: `local-shell-70a778d9-0f35-4638-8185-f7ef36c70762`.
- Request: `agent-handoff/tasks/local-shell-70a778d9-0f35-4638-8185-f7ef36c70762/request.json`, relative to the project.
- Package: `story-of-jesus-devotional`, version 1.
- Package hash: `sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`.
- Candidate outputs: `render-package/manifest.json` and `render-package/report.md`.
- Package contains 13 fulfilled graphic requirements, 119 verified members, 18 narration tracks, two subtitle exports, and 38 preview artifacts. Duration is 320943 ms. The graphics ledger reached version 14.
- The frontend import **succeeded**. Task status and result both say `imported`, with valid validation and no issues. Import time: `2026-11-03T09:00:11.761Z`.
- The application activated that exact package in `artifacts/render-packages/active.json`; its immutable manifest is `artifacts/render-packages/versions/v1/manifest.json`.
- A subsequent live workflow read returned `packageReadiness.state: available`, `packageReadiness.value.status: ready`, and no successful technical render. At that point approval was still absent.
- The user then clicked **Approve current render package**. Approval was saved for the exact package hash/version in `approvals/approval-workflow/state.json` under `activeApprovals.render_package`:
  - Approval ID: `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f`.
  - Artifact: `render-package-manifest`, version 1.
  - Approved at: `2026-11-03T09:06:50.907Z`.
  - Approver: `local-operator`.
- The workspace manifest also contains this approval; its registration timestamp is slightly later. That timestamp difference is not evidence of a defect.
- No final video render was started by the agent. Recheck current state before acting, since the user may have continued after this snapshot.

Do not regenerate narration, captions, graphics, or the package merely because the UI appears stuck. Do not repeat import/approval unless a fresh authoritative read demonstrates that those operations are needed. Import, approval, activation, and final rendering remain application-owned operations.

### Existing timing fix: preserve it

Earlier in this session, package authoring hit a separate, now-fixed validator mismatch: canonical clips end at 320.94320833333336 seconds, while the package duration rounds to 320.943 seconds. The fix permits the exact canonical tail at the outer package boundary when it rounds to the declared duration; individual clip timings, nested containment, and root duration checks remain strict.

Existing uncommitted changes:

- `src/render-package/pacing-package-placement.ts`.
- `tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts`.

Validation already completed: 32 focused placement tests, the import/approved-history integration test in `tests/29_add-natural-scene-pauses/pacing-package-placement.test.ts`, and `npm run build` passed. The real staged project placement probe subsequently reported no issues, and application import succeeded. Do not revert this fix or attribute the current timeout to it without new evidence. Unrelated dev-server logs/PID files and an untracked `profile/` directory also existed; leave unrelated work intact.

### Review the current OpenSpec change first

The user clarified that repeated validation costs were already intended to be addressed by the current change, **`narration-timeline-fix-and-loading-performance`**. Start with its [proposal](../../openspec/changes/narration-timeline-fix-and-loading-performance/proposal.md), [design](../../openspec/changes/narration-timeline-fix-and-loading-performance/design.md), [tasks](../../openspec/changes/narration-timeline-fix-and-loading-performance/tasks.md), associated specs, implementation, and recorded profiling evidence.

The planning artifacts were inspected when adding this clarification:

- Tasks 3.1–3.6 are marked complete and cover operation-scoped binding preparation, history/index/support-check reuse, compact current-authority reads, race/tamper protection, and before/after profiling.
- Task 3.5 explicitly calls for reporting residual hashing, indexing, I/O, journal, and overlapping-caller costs without adding a longer-lived cache. Design Decisions 2 and 4 preserve freshness and activation barriers; the risks acknowledge residual CPU cost.
- The change also implements lightweight initial project discovery. Its proposal/design do **not** promise complete render readiness, event-loop isolation, or an agreed latency SLA for every authoritative workflow read.
- These facts establish intended scope and recorded completion, not the cause of the new timeout. Implementation coverage, the running backend's code revision, and regression causality have not been audited in this handoff.

Treat the November 1 issue file as historical motivation for that change, not proof its fixes are still missing. Compare the observed render-readiness call graph against what the change actually implemented and measured. Determine from evidence whether this is an uncovered consumer/integration gap, a regression, acknowledged residual cost that is unacceptable in this workflow, or an unrelated slow dependency. Do not duplicate or revert existing optimizations, or claim they caused the timeout, without establishing that connection.

## Issue 1: Approved package render preflight does not return within five minutes

Status: Unsolved

Description:
After successful import and saved approval, the user reported that Start render remained disabled. A direct read-only request to the backend render preflight endpoint received no response bytes within a five-minute client deadline. We did not identify which dependency was responsible. This confirms an excessive delay from the caller's perspective, not a proven deadlock, a particular missing tool, or a frontend transport bug.

Impact:
The user cannot obtain render readiness through the UI and cannot confidently proceed to rendering. Reloading or repeating actions can start more expensive reads without addressing the cause. Similar repeated checks also made graphics recording and workflow refreshes take several minutes during this session, but a shared root cause has not been established.

Evidence:
- The direct command was:

  ```bash
  curl -sS --max-time 300 \
    'http://127.0.0.1:5174/api/projects/5d7f64e1-bea1-4a01-8c25-4e99a5111e9a/render/preflight' \
    -o /tmp/jesus-approved-render-preflight.json
  ```

- Result: exit code 28, `curl: (28) Operation timed out after 300000 milliseconds with 0 bytes received`. No preflight response JSON was available to inspect. The 300-second deadline was supplied by this diagnostic client; it is not evidence of a configured server timeout. Client timeout does not establish that server work was cancelled.
- Local backend health had responded successfully at `GET /api/health`. Backend default address: `http://127.0.0.1:5174`.
- The pre-approval workflow read at `GET /api/projects/:projectId/production-workflow?packageTaskId=...` eventually returned package readiness `ready` and handoff status `imported`. Diagnostic snapshot: `/tmp/jesus-workflow-after-import.json`, if still available. This is an earlier snapshot and does not prove post-approval render preflight is ready.
- Persistent task result/status and approval files listed above establish that import and approval were not the failed steps.
- `src/backend/server.ts`: `GET /api/projects/:projectId/render/preflight` delegates to `renderer.readPreflight`; the render-stage route also reads preflight together with attempt/log/output state.
- `src/render/storyboard-renderer-service.ts`, `readPackagePreflight`: awaits a `Promise.all` of package readiness, approval, execution-input resolution, timeline reading, HyperFrames, browser, FFmpeg, FFprobe, and disk checks. One unresolved/slow dependency prevents the aggregate response.
- `src/render-package/render-package-service.ts`: `resolveExecutionInput` calls `checkReadiness` again. This is a concrete possible duplication in preflight, not yet a measured bottleneck.
- Relevant wiring and lower-level readers: `src/render/production-render-runtime.ts`, `src/render/production-render-tool-adapters.ts`, `src/timeline/production-timeline-runtime.ts`, and `src/narration/production-speech-timing-service.ts`.
- Historical motivation: [Project loading performance and narration timeline blockers](2026-11-01-project-list-loading-blocked-by-repeated-numeric-validation.md). The current OpenSpec change above addresses that report; its numeric optimization tasks are marked complete. Existing `tests/33_narration-timeline-fix-and-loading-performance/` includes profiling and validation-performance coverage. Review the implemented changes and evidence before attributing this timeout to repeated numeric validation; that causal link is unproven.

Solution proposal:
1. First review `openspec/changes/narration-timeline-fix-and-loading-performance/`, its implementation and profiling evidence, and the code revision loaded by the running backend. Recheck the persisted package/approval identities, then reproduce with one controlled preflight request. Record wall-clock time for each dependency and expensive nested read, tagged with project/package identity and request ID. Check whether abandoned requests remain running and whether concurrent page reads amplify the cost. Do not start a render as part of this read-only diagnosis.
2. Identify the measured bottleneck and compare it with that change's scope before choosing a fix. Inspect package/timeline/narration validation, file checks, and subprocess/tool discovery; determine whether existing operation-scoped reuse and compact reads are reached on this path. Distinguish missing consumer integration, regression, documented residual cost, and unrelated work. Prefer eliminating measured redundant work within one consistent read, or safely sharing an in-flight read, if appropriate. Do not reimplement existing optimizations, add a broad long-lived cache, or skip source/member verification to make the button green.
3. Preserve current-byte validation, upstream/approval identity checks, immutable package execution, and revalidation at render launch. If sharing reads, explicitly define scope, invalidation, concurrency, and how changes between preflight and launch are rejected.
4. Bound genuinely external/tool operations and return a typed, actionable unavailable/blocked result naming the failed check. Do not report readiness when validation times out. Consider cancellation/cleanup where supported; a `Promise.race` alone does not cancel underlying work or interrupt synchronous CPU work.
5. Establish and measure an interactive latency budget. A proposed target is under ten seconds for a typical local preflight, with a clear bounded failure path when checks cannot finish. Confirm a realistic budget on this actual project rather than relying only on small fixtures.
6. Extend the existing renderer preflight/package-start/tool adapter tests with a delayed or non-resolving dependency, concurrent reads, and invalidation after preflight. Relevant files include `tests/10_storyboard-renderer-output/renderer-preflight.test.ts`, `renderer-approval-preflight.test.ts`, `tests/15_render-package-handoff-lifecycle/renderer-package-start.test.ts`, and `tests/17_complete-local-render-runtime/production-render-tool-adapters.test.ts`. Use deterministic instrumentation/fake timers where appropriate; do not add flaky timing assertions to ordinary unit tests.

Acceptance:
- On the real project, the approved package returns `ready` promptly, or a specific bounded failure identifies the check requiring recovery.
- No unexplained five-minute wait with zero response; validation and changed-member/stale-approval rejection remain enforced.
- Record measured before/after timings and test outcomes. The actual final render is a separate application action.

## Issue 2: Import and approval success are obscured by slow refresh and stale recovery guidance

Status: Unsolved

Description:
The user saw recovery/rerun guidance after import had succeeded, and then perceived approval as doing nothing while Start render stayed grey. Code inspection shows that package mutation completion is followed by a heavyweight refresh chain, while the local operation label is cleared before that refresh finishes. The exact browser request sequence and displayed state were not captured with a browser trace; reproduce that interaction with delayed responses before finalizing a UI fix.

Impact:
Successful operations appear to have failed. The user is encouraged to repeat import/approval, regenerate Codex instructions, or reload the page, rather than understanding that readiness is still being checked. Repeated actions may add more backend work and do not repair the timeout in Issue 1.

Evidence:
- User reports: import still showed recovery; approval seemed to do nothing; Start render remained grey. Persistent application records confirm both mutations succeeded.
- `src/frontend/App.tsx`, `ProductionPackageWorkflow.runPackageOperation`: after awaiting the mutation, it calls `setOperation(undefined)` and invokes `onActionComplete()` without awaiting it. This allows the mutation-specific pending label to disappear while the refresh is still pending.
- `refreshWorkflow` first awaits `apiClient.openProject(projectId)`, then awaits `loadStageData(...)`, and publishes the combined state afterward. For Render, `loadStageData` awaits both `readRenderStage` and `readProductionWorkflow` in parallel. The overall chain can therefore retain old screen state behind multiple expensive reads.
- `RenderTab` enables Start render only when `data.preflight.status === "ready"`, no attempt is active, and actions are not disabled by recovery. Keeping render disabled without verified readiness is intentional and must remain enforced.
- `src/frontend/production-workflow-presentation.ts` chooses rerun guidance for an `imported` task when package readiness is not presented as ready. `src/backend/workflow-projection.ts` also projects generic recovery wording from blocked resources. Investigate whether loading/unavailable/stale data is being presented as an actual authoring failure; that exact path was not proven in the browser.
- Existing frontend coverage tests pending mutations, conflict feedback, task selection, and navigation: `tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx`, `tests/19_fix-render-package-handoff-selection/frontend-package-mutation-recovery.test.tsx`, and `frontend-package-selection-navigation.test.tsx`. The inspected pending test defers import itself; that does not establish coverage of a successful mutation followed by an indefinitely delayed refresh.

Solution proposal:
1. Add a focused frontend reproduction where import/approval succeeds immediately but dashboard, workflow, or preflight refresh remains pending. Assert distinct states for mutation success, readiness checking, readiness failure, and readiness success.
2. Acknowledge the successful mutation promptly, bound to the exact project/task/package identity: for example, “Approval saved. Checking render readiness…”. Keep readable package evidence visible while dependent state refreshes. Clear or qualify obsolete recovery/rerun guidance when it is merely awaiting current readiness.
3. Make the refresh lifecycle explicit. Inspect the `onActionComplete` contract and `refreshWorkflow` error handling; simply awaiting the callback is insufficient if errors are swallowed into an undefined result. Show a specific retryable refresh/preflight error, with a read-only retry action that does not repeat the mutation.
4. Avoid making unrelated full-project reads a prerequisite for acknowledging a completed package mutation if narrower authoritative reads can safely update the relevant UI. Coordinate with Issue 1 rather than masking its latency with a spinner alone.
5. Retain request-generation/navigation guards so late responses cannot switch projects/tasks, reclaim another tab, approve a replacement package, or enable render from stale data. Do not enable Start render based solely on saved approval.
6. Extend the existing frontend tests with delayed post-success refresh, timeout/error and retry, successful ready-state button enablement, and project/task changes during refresh. Preserve existing selected-task recovery and package identity-conflict tests. Relevant projection coverage also lives in `tests/22_repair-workflow-progression-and-source-curation/workflow-projection.test.ts`.

Acceptance:
- The user can immediately tell that import or approval succeeded even while readiness checks continue.
- The UI clearly explains why rendering is disabled and identifies an actionable error when a check cannot finish.
- A valid approved package enables Start render after authoritative preflight succeeds; old/stale/failed readiness never enables it.
- Retrying a read does not re-import, re-approve, create a new authoring task, or start rendering.

## Investigation boundaries and next-session procedure

1. Read this handoff and the current `narration-timeline-fix-and-loading-performance` OpenSpec change, including its implementation and profiling evidence. Inspect current worktree changes and the running backend revision, and verify the live project identities before reproducing. Persistent state may have changed since the observations above.
2. Profile Issue 1 against the change's intended and implemented scope, then address Issue 2 feedback using the measured lifecycle. Do not assume the historical repeated-validation issue remains unfixed, that the completed fixes caused a regression, or that all downstream readiness latency was within the change's acceptance scope. Do not declare a deadlock, transport defect, or numeric-validation bottleneck without evidence.
3. Prefer one controlled request over repeated page reloads while profiling. Request timeout is diagnostic evidence, not proof that the server stopped processing it.
4. Preserve the approved package and the existing timing fix. No new render-package request is needed solely to diagnose these issues while its pinned inputs remain unchanged.
5. Session side effects already present: original graphics recorded through the authorized production boundary; package candidate sealed; import and approval performed by the user through the application. Read-only diagnostics wrote temporary JSON under `/tmp`; none started a render. The earlier blocked report was retained under the task's producer-work backup. Do not edit application-owned task/status/approval files to force readiness.
6. This document adds no implementation fix. No source changes, new runtime requests, imports, approvals, or renders were performed while creating this handoff, and no tests were rerun for this documentation-only change.
