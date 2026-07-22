# Render and Outputs Workflow Issues - 2026-07-21

Resolution: Solved by the archived `improve-render-outputs-workflow` change on
2026-07-22. Its component, service, route, and Playwright verification covers
all eight issues recorded below. The original descriptions and proposals are
retained as investigation history.

This handoff captures issues found while exercising the local frontend at `http://localhost:5173` with Playwright MCP. The inspected project was `Path of Exile 2 - Return of the Ancients content` (`6c366483-1251-446e-be40-80c7788c9978`), with particular attention to the Render and Outputs tabs.

Investigation side effects:

- Clicking `Assess technical render` created a new current quality report, `quality-report-local-shell-12`.
- The existing successful render `local-shell-9` was not rerun.
- No render package, representative-frame baseline, or publish candidate was approved, rejected, or otherwise signed off.
- The selected handoff was restored to `local-shell-3`, and the browser was left on Outputs.
- No application source files were changed during the browser investigation.

## Issue 1: Render-Package Instructions Remain Stale After Handoff Selection Changes

Status: Solved

Description:
After loading external-authoring instructions for `local-shell-3 — recovery-required`, selecting `local-shell-2 — imported` changed the URL and selected task but left the `local-shell-3` recovery instruction visible. The text continued to say `Run codex for render-package task local-shell-3` while the selector and adjacent task status showed `local-shell-2` and `imported`.

The `ProductionPackageWorkflow` component stores `instruction` and `taskStatus` as local state. It updates aggregate task status when the handoff changes, but does not clear instruction or operation feedback when `displayedTaskId` changes.

Impact:
An operator can copy or execute instructions for the wrong handoff. In a recovery workflow, this can cause the wrong request file to be authored, imported, or diagnosed.

Evidence:

- Reproduced by selecting `local-shell-3`, clicking `Get external authoring instructions`, and then selecting `local-shell-2`.
- The browser URL changed to `?packageTaskId=local-shell-2`, but the displayed instruction still referenced `local-shell-3` and its stale-upstream recovery details.
- Relevant component: `ProductionPackageWorkflow` in `src/frontend/App.tsx`.
- Relevant state: `taskStatus`, `instruction`, `displayedTaskId`, and `displayedInstruction`.

Solution proposal:
Reset task-scoped local state whenever `displayedTaskId` changes. Clear `instruction`, operation issues, and any task-specific status override before or as the selected handoff read model loads. Prefer storing feedback keyed by task ID rather than as unscoped component state. Add a frontend regression test that loads instructions for task A, selects task B, and asserts that no task-A instruction or status remains visible while task B loads.

## Issue 2: Completed Quality Assessment Is Not Reflected Until Manual Refresh

Status: Solved

Description:
Clicking `Assess technical render` successfully posted a new assessment and created `quality-report-local-shell-12`, but the Render page continued to display `Stale assessment` and the prior `quality-assessment-local-shell-7` evidence. A separate manual click on `Refresh Render` was required before the classification changed to `Technical render` and the new current report became visible.

`startAssessment` calls `onActionComplete`, which triggers another stage refresh, but the observed UI refresh did not pick up the completed report even though the assessment POST returned `200` and a subsequent workflow read contained the new report.

Impact:
Users may repeatedly run an assessment, assume the action failed, or review and act on obsolete quality evidence.

Evidence:

- `POST /api/projects/6c366483-1251-446e-be40-80c7788c9978/production-workflow/quality/assessments` returned `200 OK`.
- A direct workflow read then returned report ID `quality-report-local-shell-12`.
- The visible page still showed `Stale assessment` until `Refresh Render` was clicked.
- `startAssessment` in `ProductionQualityWorkflow`, `src/frontend/App.tsx`, calls `setAssessmentPending(false)` twice before `onActionComplete()`.

Solution proposal:
Make assessment completion return or await the authoritative updated workflow/report, then update stage data from that response or poll the exact assessment until it reaches a terminal state before clearing the pending state. Remove the duplicate `setAssessmentPending(false)` call. Add a frontend integration test in which the assessment endpoint succeeds and the next workflow response contains a new report; assert that the new report appears without a manual refresh. Also test delayed persistence so the frontend does not race the backend read model.

## Issue 3: Successful Render Displays `promoting` as if It Were the Current Stage

Status: Solved

Description:
The Render status region displayed three bare values: `succeeded`, `local-shell-9`, and `promoting`. The render had already completed successfully at `2026-07-21T07:03:04.889Z`, and its MP4 was available, so `promoting` was the last internal processing stage rather than a current in-progress state.

`RenderTab` renders `data.status.stage` whenever it exists, without interpreting it according to the terminal attempt status or labeling it as a last-completed stage.

Impact:
The user cannot tell whether the render is finished or still being promoted. This can discourage starting the next quality-review step or cause unnecessary refreshes and retries.

Evidence:

- Visible status: `succeeded / local-shell-9 / promoting`.
- Render API data reported `status: succeeded`, `stage: promoting`, `lastStage: promoting`, and a populated `completedAt` value.
- `artifacts/render/outputs/local-shell-9.mp4` was listed as a successful output.
- Relevant rendering logic: the Render status region in `RenderTab`, `src/frontend/App.tsx`.

Solution proposal:
Derive a user-facing status model instead of rendering raw backend fields. For a terminal success, show `Render complete`, completion time, and output location; omit the internal stage or label it `Final step completed: promoting`. Reserve a live stage indicator for queued/running attempts. Add tests for queued, rendering, promoting, succeeded, failed, and recovered attempts so terminal statuses cannot look active.

## Issue 4: Publish Decisions Have Hidden and Over-Restrictive Prerequisites

Status: Solved

Description:
Checking all five `Human publish checklist` boxes did not enable `Accept publish candidate`, `Reject publish candidate`, or `Request publish changes`. The hidden remaining prerequisite was accepting the representative-frame baseline. `canSubmitReview` also requires every checklist value and every warning disposition for all three decision types.

The interface does not explain why the buttons are disabled. Requiring an accepted visual baseline and a fully positive checklist may be appropriate for acceptance, but it is counterintuitive for rejection or requesting changes: negative review outcomes should normally be possible precisely because evidence or checklist items are unacceptable.

Impact:
Users cannot understand how to complete review and may be unable to record a rejection or change request without first asserting approvals that conflict with that decision.

Evidence:

- All five checkboxes were checked in Playwright; all three decision buttons remained disabled.
- `canSubmitReview()` in `ProductionQualityWorkflow`, `src/frontend/App.tsx`, applies the same prerequisites to accepted, rejected, and request-changes decisions.
- The required `baselineId` is only populated after `Accept representative frame baseline` or from an existing classification.
- No inline unmet-requirements summary is rendered next to the disabled buttons.

Solution proposal:
Define decision-specific eligibility. Acceptance can require a current report, accepted baseline, completed positive checklist, and dispositions for all warnings. Rejection and change requests should require current evidence plus an explicit reason/notes, but should not require a positive checklist or accepted baseline unless the domain contract strictly requires it. Render a visible prerequisites list such as `Accept baseline`, `Complete checklist`, and `Resolve 3 warnings`, with links or focus actions to the relevant controls. Add frontend and service tests for each decision type and each missing prerequisite.

## Issue 5: Outputs Does Not Provide Access to the Rendered Video

Status: Solved

Description:
The Outputs tab lists the successful technical render only as plain paragraph text: artifact path, timestamp, source storyboard version, and caption artifact path. There is no video player, open action, download link, reveal-in-folder action, or copy-path control. The value `4` is displayed without identifying it as a storyboard version.

The tab also repeats the full quality-and-publish workflow from Render, so the part specifically named Outputs is a small metadata dump rather than an output-consumption surface.

Impact:
After rendering, the user still cannot watch or retrieve the result through the application and must manually locate a project-relative filesystem path. The distinction between Render and Outputs remains unclear.

Evidence:

- Outputs showed `artifacts/render/outputs/local-shell-9.mp4`, `2026-07-21T07:03:04.889Z`, `4`, and `render-package/captions/en.vtt` as plain text.
- The accessibility snapshot contained no link, video element, download button, open button, or copy control for the output.
- `OutputsTab` in `src/frontend/App.tsx` renders each field in an unlabeled `<p>`.
- `ProductionQualityWorkflow` is rendered in both `RenderTab` and `OutputsTab`.

Solution proposal:
Give Outputs a distinct deliverable-oriented design. Add a backend endpoint that securely streams or serves project output artifacts, then render an HTML video player with caption tracks where possible. Provide explicit `Download`, `Copy path`, and optionally `Reveal in folder` actions with platform-safe handling. Label metadata including duration, size, render time, attempt ID, storyboard version, and quality/publish status. Keep render setup and assessment actions in Render; make Outputs primarily the history and retrieval surface. Add browser tests that play or at least load metadata for a served MP4 and validate the download response.

## Issue 6: Representative Frames Are Fetched Repeatedly During Refresh and Rerender

Status: Solved

Description:
The same 12 representative-frame endpoints were requested repeatedly in multiple batches while loading, refreshing, switching handoffs, and moving between Render and Outputs. The initial Render refresh took roughly 20 seconds during the investigation.

The frame-loading effect depends on `frameSources`. Each completed frame updates that object, reruns the effect, and starts requests for frames that are not yet in state, including requests already in flight. There is no in-flight request set or batch-level deduplication.

Impact:
Render and Outputs feel slow, produce unnecessary backend and browser work, and can become increasingly expensive for reports with many frames. Repeated state updates also amplify console noise and render churn.

Evidence:

- Network history showed repeated GET batches for all frame IDs under `/production-workflow/quality/frames/quality-assessment-local-shell-7/...`.
- All repeated requests returned `200`, so this was frontend refetching rather than retrying failed requests.
- The `useEffect` in `ProductionQualityWorkflow`, `src/frontend/App.tsx`, lists `frameSources` as a dependency and calls `setFrameSources` separately for every response.

Solution proposal:
Key frame loading by assessment ID and frame content identity. Track requested/in-flight frame IDs in a ref or request all missing frames once with `Promise.all`, then commit one batched state update. Reset the cache only when the assessment/report changes. Abort obsolete requests on unmount or report change. Add a frontend test asserting that each unique frame endpoint is called once per assessment even when responses resolve at different times and the component rerenders.

## Issue 7: Duplicate Render-Log Keys Produce React Errors

Status: Solved

Description:
The browser console repeatedly reported React's duplicate-key error for render log rows:

```text
Encountered two children with the same key ... Keys should be unique so that components maintain their identity across updates.
```

Observed duplicate keys included timestamp/stage/message combinations such as `2026-07-21T07:01:14.865Z-rendering-` and `2026-07-21T07:01:22.260Z-rendering-[initSession:beginframe] page.goto complete (505ms)`.

`RenderTab` constructs each log key from `${entry.timestamp}-${entry.stage}-${entry.message}`. The backend can legitimately produce duplicate entries with those same values.

Impact:
React may duplicate, omit, or reuse the wrong log row. The console becomes dominated by repeated errors, making real frontend failures harder to notice.

Evidence:

- Duplicate-key errors appeared immediately after opening the project and accumulated on refresh and tab changes.
- The console contained no corresponding API failure for the render or workflow reads.
- Relevant map: render-log entries in `RenderTab`, `src/frontend/App.tsx`.

Solution proposal:
Expose a stable unique log-entry ID from the backend if logs have durable identity. Otherwise include the array index as a final disambiguator after timestamp/stage/message, since the log list is append-ordered and diagnostic-only. Consider deduplicating truly identical logs in the read model if duplicates have no meaning. Add a component test with two identical log entries and assert that both render without console errors.

## Issue 8: Render and Outputs Expose Ambiguous, Redundant, and Poorly Gated Controls

Status: Solved

Description:
The Render tab combines external package authoring, technical rendering, quality assessment, and publish review without a visible step sequence. `Get external authoring instructions` and `Rerun external authoring` invoke the same `loadInstructions("instructions")` operation. The application correctly says that it does not run or supervise Codex, but the `Rerun` label suggests an execution that does not occur.

Package actions are enabled mainly from the existence of a task ID and prepared request, not from the selected task's lifecycle status. For example, `Import render package` remains available for an already imported task, and request/import/approve controls appear together rather than as the next valid action. Raw values such as `ready`, `available`, task IDs, artifact paths, and policy tool names are presented without sufficient labels.

Impact:
Operators cannot reliably identify the next action, distinguish instructions from execution, or understand which controls are valid for pending, recovery-required, imported, approved, rendering, and completed states.

Evidence:

- Both external-authoring buttons call the same handler in `ProductionPackageWorkflow`, `src/frontend/App.tsx`.
- `Import render package` gating checks for a selected task and prepared request but not an appropriate task status.
- The Render accessibility snapshot exposed all package actions at once for `local-shell-3 — recovery-required`.
- The same `ProductionQualityWorkflow` appears on both Render and Outputs.
- Numerous values are rendered as bare paragraphs rather than labeled status fields.

Solution proposal:
Model the workflow as explicit steps with one primary next action: prepare request, copy/run external instruction, refresh/import package, approve package, render, assess, review, and retrieve output. Rename `Rerun external authoring` to `Generate rerun instructions` if the app cannot execute Codex, or remove the duplicate control and vary the generated instruction based on task state. Gate actions from lifecycle status and explain why unavailable actions are disabled. Use labeled status components and progressive disclosure for raw diagnostics, paths, hashes, and policy measurements. Add table-driven frontend tests for each handoff/render/review lifecycle state and its expected visible and enabled actions.
