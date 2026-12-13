# Workflow feedback issues

Audit date — 2026-12-11 (Europe/Helsinki)

Scope covers project opening and the seven workflow tabs from Sources through Review & Publish. Evidence comes from tracing the frontend, API client and backend routes and exercising the mounted application with injected API responses. Two temporary checks reproduced the narration and render polling behaviors in Issues 2 and 3. The other findings were verified in source. Real provider jobs, render jobs and production project data were outside this audit.

The descriptions and evidence record the original audit findings. Statuses and resolution notes track follow-up work.

## Recommended implementation order

1. **Collapse optional pronunciation overrides.** This is a localized presentation change. Start here to reduce scrolling and verify that required reviews stay visible.
2. **Show which narration action is running and prevent duplicate submissions.** This extends the same tab’s feedback and can be verified with a deferred request and a repeated click.
3. **Make render polling failures recoverable.** Establish how tracking shows the last observed status, pauses after a failed read, and resumes safely.
4. **Keep render tracking visible across tabs.** Reuse the recovery behavior from Issue 3 before expanding tracking to other tabs and refreshing finished outputs.
5. **Show which tab owns a blocker.** Map each supported blocker to a reliable destination and verify how the sidebar presents it alongside active work.
6. **Acknowledge saved changes before refreshing the view.** Give mutation results and follow-up reads distinct feedback so operators know whether to refresh status or revisit the original action.
7. **Add deadlines and clearer errors for ordinary workflow reads.** Apply these last because the dashboard and stage read paths serve several tabs, and verify that legitimately slow reads can still recover.

The [existing render-readiness handoff](2026-11-03-render-readiness-timeout.md) describes the separate package import and approval checks. Preserve their saved-result feedback and read-only retry, along with exact-output assessment tracking and publication checks.

## Issue 1 — Optional pronunciation controls take up too much space in Narration

**Status** — Solved

**Description**  
Narration & Subtitles → Numeric pronunciation displays a full form for every detected expression, including resolved readings labeled “Optional pronunciation override.” Even an ordinary phrase such as “One cat and two boxes” opens two optional forms between the narration actions and the segment audio cards. Longer scripts can put many optional forms ahead of the few occurrences that require review.

**Impact**  
Operators have to scan and scroll through optional controls to find a blocker or reach the narration segments. A resolved reading can already proceed to timing without a manual save.

**Evidence**

- [NumericSpeechPanel](../../src/frontend/numeric-speech-panel.tsx#L128) renders every expression in order and also shows the full saved-decision controls. Pronunciation history already uses a collapsed disclosure. [NarrationTab](../../src/frontend/App.tsx#L1874) places the panel ahead of the segment cards.
- Required status is determined inside the [numeric choice form](../../src/frontend/numeric-speech-panel.tsx#L234) from occurrence-specific diagnostics, stale decisions and reading resolution. [Reviewed wording](../../src/frontend/numeric-speech-panel.tsx#L158) also considers whether a current saved choice exists.
- [Mounted pronunciation tests](../../tests/32_resolve-numeric-acoustic-references/numeric-controls.test.tsx#L61) confirm that the optional forms appear immediately, timing works without saving them, and a recording blocker can apply to one exact occurrence even with a resolved synthesis plan.

**Solution proposal**  
Put optional forms in a keyboard-accessible disclosure labeled “Optional pronunciation overrides (N),” collapsed by default. Keep required forms and general pronunciation diagnostics visible above it, including when a previously optional occurrence becomes blocked after a refresh. Move the existing classification to a shared presentation helper so grouping and card labels agree, preserving expression identity, exact-occurrence diagnostics and the reviewed-wording rules. Keep the existing “Review numeric speech” destination usable. Preserve in-progress drafts when toggling and verify that collapsing does not leave hidden audio playing. Consider a separate collapsed disclosure for saved-decision management if it remains a large part of the panel.

Extend the pronunciation frontend tests with a long list of optional readings and one required occurrence. Verify that only the required form is visible initially, optional forms can be shown and hidden, and generation or timing can still proceed when only optional readings remain. Cover a recording blocker and a reviewed wording that becomes required after a refresh.

**Resolution**  
Resolved readings are grouped under a keyboard-accessible “Optional pronunciation overrides (N)” button, collapsed by default. A shared review classifier keeps required forms and occurrence-specific blockers visible. General diagnostics remain above the forms, and “Review numeric speech” leads to the panel. Collapsing pauses the recording preview and preserves the current draft and listening confirmation. [Pronunciation panel implementation](../../src/frontend/numeric-speech-panel.tsx)

**Verification**  
The build and focused tests passed. The tests cover keyboard toggling with 20 optional entries and one required entry, timing without a saved override, exact-occurrence recording blockers, saved wording that becomes required on refresh, and draft and playback behavior when toggling. [Pronunciation tests](../../tests/32_resolve-numeric-acoustic-references/numeric-controls.test.tsx) · [Reviewed wording tests](../../tests/37_resolve-narration-pronunciation-blockers/reviewed-controls.test.tsx)

## Issue 2 — Narration shows generic loading and accepts duplicate submissions

**Status** — Solved

**Description**  
Generate narration, subtitle timing, caption refresh, export and timeline generation share the shell message “Loading Narration & Subtitles.” A mounted test held Generate narration open and clicked it again. The button stayed enabled and the frontend invoked the API twice.

**Impact**  
An operator cannot tell whether the app is generating media or checking readiness. Repeated clicks can submit overlapping requests.

**Evidence**

- [Narration action wiring](../../src/frontend/App.tsx#L1829) disables generation controls for recovery and a specific boundary review check. The [shared runner](../../src/frontend/App.tsx#L1942) uses a sequence guard after awaiting the request. The guard discards superseded responses after submission.
- [Shell pending feedback](../../src/frontend/App.tsx#L448) uses the generic loading label. [Narration routes](../../src/backend/server.ts#L663) await generation before responding, so those responses provide no intermediate progress.

**Solution proposal**  
Give each action a pending label, including segment identity for regeneration, and show it next to the controls. Guard repeat submissions before issuing the request and disable incompatible narration mutations while it is outstanding. After acknowledgment, show readiness refresh as a distinct phase. Keep progress indeterminate for routes that expose only a final result. Extend the [shell narration tests](../../tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx#L392) with deferred generation, a rapid second click, and a delayed refresh after a successful response.

**Resolution**  
Narration actions display action-specific pending messages beside the controls, including the segment for regeneration. The project-scoped guard acquires the lock before the API call, disables conflicting controls and survives tab changes. The UI shows readiness refresh as a separate phase and releases the lock when the operation settles. [Narration action guard](../../src/frontend/App.tsx#L384) · [Action runner](../../src/frontend/App.tsx#L1977)

**Verification**  
The build and focused tests passed. A mounted test holds generation and readiness refresh open separately, verifies that rapid and conflicting clicks send only the original request, and checks that the lock survives leaving and returning to Narration. [Shell regression test](../../tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx#L395)

## Issue 3 — Render tracking stops after a failed poll and leaves a running label

**Status** — Implemented and archived in [`recover-render-tracking-across-tabs`](../../openspec/changes/archive/2026-12-12-recover-render-tracking-across-tabs/ARCHITECTURE.md)

**Description**  
With a render in progress, a simulated failed status response produced “Render could not be updated” alongside “Status: Render in progress.” Automatic reads stopped. A response that stays pending has no frontend deadline in this polling path.

**Impact**  
An operator cannot tell that the displayed render state is the last successful observation, or whether the app will check again.

**Evidence**

- The [render polling effect](../../src/frontend/App.tsx#L245) schedules one read. A success replaces `stageData` and arms the effect again. A rejection sets `routeError` without changing the poll dependencies.
- The [render panel](../../src/frontend/App.tsx#L2462) continues to render the retained status. The [stage loader](../../src/frontend/App.tsx#L4302) polls the aggregate production workflow with `includeRender: true`, and the [transport](../../src/frontend/api-client.ts#L527) supplies no default deadline.
- The [assessment tracker](../../src/frontend/assessment-tracker.ts#L77) already preserves last-known status and offers read-only resumption after an observation error or deadline.

**Solution proposal**  
Track render observation by project and attempt. On a read error or deadline, preserve the last successful status and timestamp, label it as last checked, and expose a “Resume render tracking” action. Use bounded read retries with backoff and an explicit paused state. Evaluate the existing [renderer status endpoint](../../src/backend/server.ts#L807) for progress checks, then refresh output and package evidence separately when the attempt becomes terminal. Keep Start render gated by current package authority and active-attempt evidence. Extend the [aggregate poll test](../../tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx#L1648) with rejected and stalled reads, then recover to success and failure without issuing another start.

## Issue 4 — Leaving Render hides active work and can leave Review & Publish stale

**Status** — Implemented and archived in [`recover-render-tracking-across-tabs`](../../openspec/changes/archive/2026-12-12-recover-render-tracking-across-tabs/ARCHITECTURE.md)

**Description**  
Opening another tab stops automatic render observation. Review & Publish reads its own snapshot on entry and can keep saying “No outputs yet” if the render finishes afterward. The sidebar also uses “In progress” for the recommended step, including when there is no active job.

**Impact**  
An operator reviewing other stages cannot see that an encoder is active or that a new output has become available.

**Evidence**

- [App polling](../../src/frontend/App.tsx#L245) requires the selected tab to be Render. The [output panel](../../src/frontend/App.tsx#L3911) reads from the supplied stage snapshot. A successful Render poll updates stage data without replacing the sidebar dashboard.
- [Workflow presentation](../../src/frontend/workflow-presentation.ts#L111) maps backend `in-progress` and the recommended stage to the same display state. The [sidebar label](../../src/frontend/presentation-components.tsx#L17) calls both “In progress.”

**Solution proposal**  
Let the project shell own observation of a known active attempt across tab switches, sharing the reader from Issue 3. Surface the observed attempt status on Render’s sidebar row and distinguish it from the recommended stage label. When the same attempt becomes terminal, refresh the dashboard summary and any visible output evidence without navigating away or changing a user-selected historical output. Extend the [output presentation tests](../../tests/20_improve-render-outputs-workflow/outputs-presentation.frontend.test.tsx) with a move to Review & Publish during rendering, followed by completion. Include a switch to another project to verify the old attempt cannot update it.

## Issue 5 — The sidebar obscures which tab owns a blocker

**Status** — Solved by [`show-workflow-blocker-owners`](../../openspec/changes/archive/2026-12-12-show-workflow-blocker-owners/ARCHITECTURE.md)

**Description**  
Script can report a blocking review flag while Research Brief and Storyboard also show Blocked because approvals depend on the bundle. When inspecting another tab, the sidebar shows the same label for the tab with work to do and the tabs waiting on that work. The collapsed workflow selector shows only the selected tab’s name.

**Impact**  
An operator can see that progress is blocked and still have to open several tabs to find the required action.

**Evidence**

- [Backend workflow projection](../../src/backend/workflow-projection.ts#L100) emits `unresolved-review-flag` for the owning artifact and `blocked-artifact-readiness` for dependent approvals. [Stage readiness](../../src/shared/shell-contracts.ts#L454) has no structured recovery destination.
- [Workflow presentation](../../src/frontend/workflow-presentation.ts#L111) maps both blocked and unavailable to Blocked. [Sidebar rows](../../src/frontend/presentation-components.tsx#L127) display the status label, while the [workflow selector and project health](../../src/frontend/App.tsx#L395) expose the selected tab and an aggregate count.
- [Narration guidance](../../src/frontend/App.tsx#L777) already links to Script and Storyboard for some approval issues. [Review & Publish](../../src/frontend/App.tsx#L3911) already routes to the relevant Render quality section.

**Solution proposal**  
Carry a structured owner stage and optional target section on supported readiness blockers. Start with editorial flags, stale source approval and narration approval prerequisites. Show a text indicator such as “Review required” on the owner tab, “Waiting for Script” on dependents and an attention cue on the collapsed selector. Use existing target navigation for links from the blocked panel. Preserve the operator’s current selection until they choose a destination. Extend [workflow reconciliation tests](../../tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx#L64) with a Script flag discovered while viewing Storyboard, then verify the indicator clears after resolution. Check keyboard navigation and the narrow layout.

## Issue 6 — Editorial saves and downstream refresh failures share one error path

**Status** — Solved by [`acknowledge-editorial-and-source-saves`](../../openspec/changes/archive/2026-12-12-acknowledge-editorial-and-source-saves/ARCHITECTURE.md)

**Description**  
When a Script edit is rejected, the workspace can headline the error “Script could not be updated.” The same headline can appear after the edit succeeded if the dashboard or evidence refresh fails. Sources similarly shows “Updating sources” across the source action and its follow-up refresh.

**Impact**  
An operator may repeat an already-saved edit, approval or source action because the UI never acknowledged the first result.

**Evidence**

- [Editor mutations](../../src/frontend/App.tsx#L1455) await the edit and then call the same workflow refresh used by other actions. Mutation errors and refresh errors reach the [shared shell feedback](../../src/frontend/App.tsx#L433).
- [Source actions](../../src/frontend/App.tsx#L1052) hold one pending flag through the action and refresh. [Existing refresh-failure tests](../../tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx#L118) check that visible evidence survives a failed follow-up read.
- [Package actions](../../src/frontend/use-package-action.ts#L46) already distinguish mutation and readiness phases.

**Solution proposal**  
Start with Script edits, editorial approvals and source capture. Show the action name while it runs, acknowledge success once the typed mutation response confirms it, then report any failed follow-up read beside a “Refresh status” action. When a write response is lost, show that the result is unknown and reconcile with current state before inviting another submission. Preserve draft input on rejection and current identity guards on project or tab changes. Extend the existing refresh-failure tests to assert the saved acknowledgment and that a read-only retry issues no second mutation.

## Issue 7 — Workflow reads can wait indefinitely and lose timeout context

**Status** — Implemented and archived in [`bound-workflow-reads-and-preserve-timeout-context`](../../openspec/changes/archive/2026-12-13-bound-workflow-reads-and-preserve-timeout-context/ARCHITECTURE.md)

**Description**  
Opening a project and ordinary stage loads or refreshes display pending feedback. If the request never settles, the pending action remains active. A failed stage request gets the same backend-availability message for different failures. A non-JSON gateway error can surface as a JSON parsing error because the transport parses the response before checking its HTTP status.

**Impact**  
An operator cannot distinguish slow checks from an unavailable service or tell when a read can be retried. The stage refresh button remains disabled while the shell still considers the request pending.

**Evidence**

- [Project open and stage reads](../../src/frontend/App.tsx#L191) rely on request ownership guards. The [refresh path](../../src/frontend/App.tsx#L343) awaits the dashboard and the stage evidence in sequence. The [stage error and refresh controls](../../src/frontend/App.tsx#L433) share generic feedback.
- [The API transport](../../src/frontend/api-client.ts#L527) passes through optional abort signals and calls `response.json()` before checking `response.ok`. [Bounded package reads](../../src/production-workflow/bounded-workflow-reads.ts#L19) already emit typed inspection timeouts and busy states.

**Solution proposal**  
Add explicit observation deadlines and abort propagation for ordinary dashboard and stage reads, with a delayed-check message before expiry. Provide a read-only retry that preserves visible evidence, and retain HTTP status when the server returns a non-JSON error. Keep backend inspection timeouts, browser deadlines and domain prerequisites distinguishable in the UI. Reuse existing request generations to ignore superseded reads. Add deferred and 504 non-JSON responses to the [shell](../../tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx) and [workflow reconciliation tests](../../tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx#L118).
