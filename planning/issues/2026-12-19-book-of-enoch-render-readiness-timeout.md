# Book of Enoch Render readiness handoff

Date 2026-12-19, Europe/Helsinki

Project `/mnt/e/Video_Projects/book-of-enoch` (`8a8988f5-500f-4d99-9b1c-13212550eed8`). The original observations and diagnostic proposal for Issue 1 are retained below. Issue 2 remains open.

## Issue 1: Timeline pacing verification delays project readiness and exceeds the Render budget

**Status** Solved by [`improve-render-readiness-verification`](../../openspec/changes/improve-render-readiness-verification/handoff.md)

### Resolution

The change aligned the backend and worker inspection budgets at 30 minutes, extended the corresponding browser deadlines, and reused complete pronunciation reference preparation within each pacing verification pass. On a disposable Book of Enoch snapshot on Linux ext4, a paired replay using the new budget took 9m 50s before the pacing optimization and 2m 52s after it. Each worker went from 128 complete reference resolutions per pass to one. The Render read returned package readiness and package-request blockers with recovery actions. [Replay results](../../openspec/changes/improve-render-readiness-verification/evidence/phase-2.md#task-31)

The earlier [`open-project-before-readiness-checks`](../../openspec/changes/archive/2026-12-19-open-project-before-readiness-checks/proposal.md) change let the workspace open while readiness checks ran in the background. The subsequent readiness change resolved the Render timeout.

### Description

The workspace opens from its manifest while the full dashboard checks readiness. On Book of Enoch, the dashboard returned after 11m 04s, just inside the 12-minute browser deadline. The Render tab then made a separate evidence request. It returned partial results after about 5m with `package-inspection: inspection deadline exceeded` and `package-request: inspection deadline exceeded`.

The dashboard's Narration timeline check spent 9m 43s in `timeline.pacingGeneration.verify`. The Render package inspection worker was also inside that verification when it was cancelled. The package-request worker timed out in parallel. Its inner operation is still unknown because its worker protocol sends only results and failures.

### Impact

The dashboard eventually marks completed stages, but Render cannot confirm current package readiness or provide the prepared request information. It can still show the saved package, handoff, and render attempt lookup results. Reopening Render can repeat expensive validation.

### Evidence

- The live dashboard request `e88b6c2a-d73a-48ef-8d40-d81862d47610` started at 09:36:49 local time. Package inspection and package-request preparation timed out after about 317s. Subtitle readiness finished after 381s, pacing verification settled after 583s of its own elapsed time, and the dashboard finished after 664s. [Dashboard start](../../.dev-server/backend.log#L5) · [Early package timeout](../../.dev-server/backend.log#L157) · [Pacing and dashboard settlement](../../.dev-server/backend.log#L227)
- Render request `2f9d97cf-6c88-4c8d-8264-87b294c5e3ec` started at 09:47:53. At 300s, the package inspection was cancelled while `timeline.pacingGeneration.verify` was outstanding, and both package reads reported `inspection-timeout`. The aggregate request settled with partial results. The log lives under `.dev-server/` and can be replaced when the app is restarted. Use the request IDs and timings above to identify preserved copies. [Render start](../../.dev-server/backend.log#L234) · [Render timeout and settlement](../../.dev-server/backend.log#L298)
- An isolated replay used a disposable copy under `/tmp` and showed the slowdown on the Linux filesystem too. About four minutes in, the main Node thread was using nearly a full CPU core and Narration and production checks were still outstanding. The probe was stopped and its project copy removed. There is no paired filesystem benchmark or completed longer-budget Render run.
- This session added opt-in tracing through `VIDEO_CREATOR_TRACE_WORKFLOW_READS=1` and changed the background dashboard deadline from 20 to 12 minutes. It verified the type check, 417 related tests, and a real HTTP disconnect with late settlement. The changes were in the working tree at handoff. The normal backend inspection budget is 300s, and the ordinary Render tab browser deadline is 315s. [Trace setup](../../README.md#setup-and-launch) · [Read deadlines](../../src/frontend/read-with-deadline.ts#L3)

### Solution proposal

1. Copy the current Book of Enoch project to a disposable workspace. Use the default backend service graph and a single read-only `GET /api/projects/:projectId/production-workflow?includeRender=true` to reproduce the Render tab request without a concurrent dashboard read. Capture the request ID, elapsed times, individual resource outcomes, last outstanding checks, and worker cleanup. Keep the live project and its saved approvals, media, handoffs, and outputs out of the replay.
2. Set a finite, diagnostic-only ceiling longer than the observed pacing pass, for example 15 minutes, with a client deadline long enough to record the result. Check all nested limits before running. The production workflow has a bounded-read policy, the renderer has a parent inspection deadline, and the render worker starts its own inspection with a default deadline. An outer override alone can leave the worker at 300s. Keep these overrides in the diagnostic harness and verify that outstanding workers settle or terminate at the end. [Runtime wiring](../../src/backend/start.ts#L528) · [Bounded reads](../../src/production-workflow/bounded-workflow-reads.ts#L15) · [Worker inspection](../../src/render/production-inspection-worker.ts#L25)
3. Break down [pacing verification](../../src/timeline/paced-timeline-generation.ts#L75) into publication inspection, review and source reads, recovery-plan verification, and the final currentness recheck. Capture elapsed time and invocation counts. If elapsed spans are insufficient, profile the actual Render and package-request workers as well as the backend process. Check [the package-request worker](../../src/production-workflow/node-workflow-resource.ts#L16) separately so the analysis can establish whether it shares the same bottleneck. Use the existing [render readiness profiling evidence](../../openspec/changes/archive/2026-11-07-render-readiness-timeout/ARCHITECTURE.md) as a starting point.
4. Record whether each package check returned usable evidence, returned a domain blocker, or reached the diagnostic cutoff. Attribute the largest measured costs and distinguish a slow individual pass from repeated validation within preflight or across independent requests. If needed, compare with a separate dashboard read using the same snapshot and configuration.
5. Propose the smallest evidenced production change through OpenSpec. Existing reuse is scoped to one inspection pass, and the renderer performs fresh reads before publishing launch authority. Preserve review, approval, package identity, current-byte checks, and worker cleanup. Verify successful and blocked outcomes, stale evidence after a relevant input change, and timeout/retry behavior. [Read reuse scope](../../src/diagnostics/read-inspection-operation.ts#L66) · [Authority tests](../../tests/34_render-readiness-timeout/inspection-authority-characterization.test.ts) · [Timeout and cleanup tests](../../tests/34_render-readiness-timeout/workflow-readiness.test.ts)

## Issue 2: Render shows a selected handoff ID that is missing from the project list

**Status** Unsolved

The two changes cover project entry and readiness verification. The missing selected handoff and its primary action remain open. [Readiness change scope](../../openspec/changes/improve-render-readiness-verification/proposal.md#impact)

### Description

The operator saw handoff `local-shell-2070384d-0e2c-4a8c-b748-13c99d4a065a` alongside “The selected render-package handoff task was not found” and “Primary next action: Get external authoring instructions.” The missing-task message comes from comparing the selected ID with returned handoff data. It is separate from the inspection and request timeouts. The source of this selection in the live session remains unverified.

### Impact

The displayed next step can imply that an authoring task is ready even though the selected handoff cannot be resolved.

### Evidence

- The backend checks an explicit task ID against the project's handoff list. The frontend can read `packageTaskId` from the URL when opening a project. Existing tests deliberately preserve explicit selection and cover a missing task. [Backend lookup](../../src/production-workflow/production-workflow-service.ts#L321) · [Project open](../../src/frontend/App.tsx#L549) · [Missing-task UI test](../../tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx#L79)

### Solution proposal

1. After the Render diagnostic, inspect the live selection's `packageTaskId` and compare it with the current project's handoff list. Use a valid existing task if one is available. If there is no valid handoff, verify package-request preparation before asking the operator to create a fresh request.
2. If the UI still offers authoring instructions for a missing task, reproduce with a missing explicit ID and a readable collection. Trace how the Render tab chooses its primary action and propose a recovery message and action that let the operator select an existing task or clear the missing selection. Preserve valid deep links, older handoffs, and saved outputs. [Render action presentation](../../src/frontend/App.tsx#L3280)
