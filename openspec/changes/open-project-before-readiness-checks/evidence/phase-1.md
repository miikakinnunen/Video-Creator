# Phase 1 evidence

## Approved scope and interfaces

The user approved the proposed one-phase plan for all three sections and all seven tasks, and approved the interface checkpoint. Tests belong in `tests/46_open-project-before-readiness-checks/`.

- Entry uses `GET /api/projects/:projectId/workspace` and an abortable typed client read. The response carries the validated project ID, title, update time and pending workflow status. Missing or invalid manifests use the shell's existing reload recovery. The default router reuses the injected workspace manifest loader.
- A mounted project ID owns independent stage reads. Current route-backed prerequisite evidence controls actions. The canonical dashboard remains the source of authoritative readiness and its recommended stage.
- Initial background readiness and each retry use a dedicated 20-minute browser deadline. Navigation and request ownership guard publication. Explicit stage selection and package-task context survive later dashboard results.
- ICL-1/PIL-89 and ICL-2/PIL-90 remain active through default-browser verification and the regression checks in Section 3. No blocking change or new runtime configuration is declared.

## Task 1.1

Behavior, boundary implementation. The registered default route and typed client are verified with real workspace metadata. Task 1.2 owns mounting via the Open action, and 3.1 owns route-to-browser proof.

- RED: `npm test -- tests/46_open-project-before-readiness-checks/project-entry.test.ts --maxWorkers=2` failed all three cases. The client method was absent and the two invalid entry requests returned router errors without recovery.
- GREEN: `npm test -- tests/46_open-project-before-readiness-checks/project-entry.test.ts tests/33_narration-timeline-fix-and-loading-performance/project-discovery.test.ts --maxWorkers=2` passed two files and six tests. The client forwards the signal and reads metadata changed since discovery. Route checks see zero workflow and provider calls on entry, canonical evidence and provider calls on dashboard read, and scoped missing/invalid recovery with the sibling still accessible.
- `npm run build` passed. Public surfaces: `ShellProjectWorkspaceDto`, `ShellApiClient.readProjectWorkspace`, and default `GET /api/projects/:projectId/workspace` registration.
- ICL-1/PIL-89 moved to In progress with frontend and browser wiring still owned by tasks 1.2 and 3.1.

## Task 1.2

Behavior, boundary implementation. Mounted tests use the real typed client against controlled HTTP responses. The canonical background observation is owned by task 2.1, and task 3.1 owns the default browser route-to-stage proof.

- RED: `npm test -- tests/46_open-project-before-readiness-checks/workspace-opening.frontend.test.tsx --maxWorkers=2` failed both original cases. Open called the dashboard endpoint during entry, and the workspace heading was absent while that request was pending.
- GREEN: `npm test -- tests/46_open-project-before-readiness-checks tests/08_local-frontend-backend-shell tests/21_redesign-guided-frontend-workflow --maxWorkers=2` passed 14 files and 72 tests. The mounted cases prove card-local delayed status and recovery, unaffected sibling Open, the 30-second entry abort and read-only retry, and rejection of an expired response. The workspace uses the current title, presents a keyboard-focusable seven-stage navigator with pending guidance, and loads Sources by mounted ID after selection. The readable source stays visible and its mutation control is disabled while dashboard authority is absent.
- `npm run build`, `openspec validate open-project-before-readiness-checks --strict`, and `git diff --check` passed.
- Public surfaces: the mounted workspace and explicit stage selection in the shell reducer, and pending presentation through `presentPendingWorkflow` and `WorkflowStep`. Existing injected clients without the workspace read use their dashboard open path. Normal Open uses the workspace read.
- ICL-1/PIL-89 remains In progress for 3.1. ICL-2/PIL-90 remains Open for the canonical observation, recovery and ownership in tasks 2.1–2.3 and runtime verification in 3.1–3.2.

## Task 2.1

Behavior, boundary implementation. The user chose to continue from Section 1. The mounted shell starts a single canonical dashboard read after mounting and uses the existing dashboard observation slot and workflow generation. Task 3.1 owns default route-to-browser proof.

- RED: `npm test -- tests/46_open-project-before-readiness-checks/workspace-opening.frontend.test.tsx --maxWorkers=2` failed the two new cases after replacing an incomplete Render fixture with a controlled pending response. No dashboard request started, so automatic stage selection and authoritative guidance were absent.
- GREEN: `npm test -- tests/46_open-project-before-readiness-checks tests/39_recover-render-tracking-across-tabs tests/19_fix-render-package-handoff-selection tests/08_local-frontend-backend-shell --maxWorkers=2` passed 20 files and 119 tests. The mounted project is visible when the only canonical request starts. The request remains live beyond 315 seconds and selects the reported stage on success. Explicit Render selection and the URL package task survive publication without another Render stage read. Existing terminal render and package mutation reconciliation suites pass.
- `npm run build` passed. Public surfaces: the dedicated `backgroundDashboardReadBudgetMs` and shell reducer transition for background publication.
- ICL-2/PIL-90 moved to In progress. Task 2.2 owns failure feedback and retry. Task 2.3 verifies obsolete publication paths.

## Task 2.2

Behavior, boundary implementation. Failure and retry are reachable through the mounted shell and the typed client. Task 3.1 owns default route-to-browser proof.

- RED: `npm test -- tests/46_open-project-before-readiness-checks/workspace-opening.frontend.test.tsx --maxWorkers=2` failed four new scenarios. Timeout, gateway and network failures produced no in-workspace alert, and a failed post-creation dashboard read kept the confirmed project in the browser.
- GREEN: `npm test -- tests/46_open-project-before-readiness-checks tests/08_local-frontend-backend-shell tests/42_bound-workflow-reads-and-preserve-timeout-context/read-with-deadline.test.ts tests/42_bound-workflow-reads-and-preserve-timeout-context/shell-api-errors.test.ts --maxWorkers=2` passed seven files and 61 tests. A controlled clock shows success beyond 315 seconds and abort at exactly 20 minutes for both the first read and a retry started one minute later. Recovery retains visible Sources evidence and explicit selection, and issues only the dashboard GET. Gateway and network errors are visible in the workspace. Confirmed creation mounts from its response and retries with one create POST and no redundant entry read.
- `npm run build` passed. Public surfaces: workspace readiness alert and retry control, plus the guarded background failure reducer transition.
- ICL-2/PIL-90 remains In progress for ownership verification in 2.3 and runtime proof in 3.1–3.2.

## Task 2.3

Behavior, boundary implementation. The mounted shell and typed client prove ownership and cancellation. The default browser test remains task 3.1.

- RED: `npm test -- tests/46_open-project-before-readiness-checks/workspace-opening.frontend.test.tsx --maxWorkers=2` had two failures and 13 passes. A newer terminal render dashboard was correctly visible, but the older background request was still live for both late-success and late-failure cases.
- GREEN: `npm test -- tests/46_open-project-before-readiness-checks tests/33_narration-timeline-fix-and-loading-performance/discovery-browser.frontend.test.tsx tests/39_recover-render-tracking-across-tabs/terminal-reconciliation.frontend.test.tsx tests/41_acknowledge-editorial-and-source-saves tests/42_bound-workflow-reads-and-preserve-timeout-context --maxWorkers=2` passed 16 files and 121 tests. Entry races cover project switch, return and obsolete failures while the newer card is still opening. Background races cover return, sibling switch, response settlement during and after retries, and a newer terminal render refresh. A newer successful terminal refresh aborts the obsolete background observation while leaving the selected Render tab and its new projection intact. Late creation still updates its card without reclaiming navigation. Source and Script mutation reconciliation tests exercise the new entry transport.
- The broader focused command `npm test -- tests/46_open-project-before-readiness-checks tests/08_local-frontend-backend-shell tests/19_fix-render-package-handoff-selection tests/21_redesign-guided-frontend-workflow tests/22_repair-workflow-progression-and-source-curation tests/33_narration-timeline-fix-and-loading-performance tests/39_recover-render-tracking-across-tabs tests/41_acknowledge-editorial-and-source-saves tests/42_bound-workflow-reads-and-preserve-timeout-context --maxWorkers=2` passed 353 tests and hit one loopback permission failure. The permitted follow-up `npm test -- tests/39_recover-render-tracking-across-tabs/attempt-observation.test.ts --maxWorkers=2` passed all four tests in that file. `npm run build && git diff --check` passed.
- ICL-1/PIL-89 and ICL-2/PIL-90 remain In progress until Section 3 verifies default browser reachability and closes the ledgers. The reducer now checks navigation ownership when applying the package task carried by entry. No runtime configuration was introduced.

## Task 3.1

Verification, runtime capability. The user chose to continue from Section 2. A behavior RED would repeat the mounted coverage. If this classification were wrong, the real Chrome scenario would fail on the default route, client, proxy, focus or request-ownership assertions. ICL-1/PIL-89 and ICL-2/PIL-90 gain browser proof here, with final focused verification and closure owned by task 3.2.

- `env NODE_ENV=test ./node_modules/.bin/tsx /tmp/open-project-before-readiness-browser.mts` passed with local listener permission. Chrome 150 opened the default Vite entry on loopback with the real typed client and proxy to the default Fastify routes and services. The verification used two projects and one manually registered source in a disposable workspace. Health and manifest discovery returned HTTP 200.
- A's workspace GET returned 200 with its current manifest ID, title, update time and `workflowStatus: "pending"`. While A's canonical GET was held at the HTTP boundary, the heading and checking status were visible, seven tabs were keyboard-accessible with no recommendation selected, and arrow/Home/Enter reached Sources. The real Sources GET returned 200 and displayed the seeded source while Capture remained disabled.
- Releasing the first observation with a controlled HTTP 503 exposed the in-workspace feedback. Retry issued exactly one GET to A's canonical dashboard, returned 200, cleared the checking status and retained Sources. The browser issued no mutations.
- After reopening A, its next canonical request reached a barrier inside the default source readiness reader. B's workspace and canonical dashboard each returned 200 while that barrier remained held. The browser reported `net::ERR_ABORTED` for the older A dashboard. Releasing A's old server read left B selected without stale feedback.
- The initial sandbox run could not create the local IPC socket. In the first browser attempt, the empty fixture had no readiness summary. After seeding an operator source, the next attempt also confirmed that seeding updated the stored manifest timestamp. The passing smoke compares against that current manifest and asserts concrete Sources response and content. Chrome and local servers stopped and the temporary workspace was removed. This deterministic smoke supplies flow and request evidence. It does not measure Book of Enoch's readiness latency.

## Task 3.2

Verification, not runtime-facing. The task runs existing checks and closes the runtime records using subject-specific evidence. If behavior had changed, default route, mounted mutation, and render reconciliation scenarios would fail. No new behavior RED was needed.

- `npm test -- tests/46_open-project-before-readiness-checks tests/08_local-frontend-backend-shell tests/19_fix-render-package-handoff-selection tests/21_redesign-guided-frontend-workflow tests/22_repair-workflow-progression-and-source-curation tests/33_narration-timeline-fix-and-loading-performance tests/39_recover-render-tracking-across-tabs tests/41_acknowledge-editorial-and-source-saves tests/42_bound-workflow-reads-and-preserve-timeout-context --maxWorkers=2` passed 58 files and 354 tests with loopback permission. `npm run build`, `openspec validate open-project-before-readiness-checks --strict`, and `git diff --check` passed.
- ICL-1/PIL-89 implemented and reachable via the default backend registration, typed client, normal Open, and selection-driven stage read. [Real route and client evidence](#task-11) proves current metadata, scoped missing/invalid recovery, zero readiness calls and authoritative canonical routes. [Chrome](#task-31) reaches the default entry and reads Sources during deferred readiness.
- ICL-2/PIL-90 implemented and reachable through the mounted-project dashboard observer, scoped retry and project/request-generation checks. [Mounted tests](#task-22) verify the dedicated deadline, prerequisite gating and read-only retry, and [ownership scenarios](#task-23) cover newer projection and navigation races. [Chrome](#task-31) reaches the canonical retry and independently opens B while A's default workflow reader is held.
- Configuration and dependency closure for both records: the normal startup uses the existing workspace root and service injection, the frontend client uses the existing proxy, and the change adds no external dependency, configuration, migration or provider requirement. The smoke used the default dependency factory with a temporary workspace and empty explicit environment. Missing or invalid manifests return guided reload recovery. No formal blocking change or consumed surface requiring deferral was found.
- Both records meet implementation, reachability, verification, configuration, dependency and evidence-link closure. The project blocks move to the archive and the local records link their proof. The separate whole-change full-suite gate remains pending.

## Full-suite regression correction

The operator reported five generated Storyboard review failures and one same-stage selection failure. `npm test -- tests/36_import-generated-storyboard-images/generated-review-ui.test.tsx tests/27_scene-image-intake/image-intent-ui.test.tsx --maxWorkers=2` reproduced all six on the previous final-gate workspace.

- The generated-review HTTP fixture now implements the workspace entry endpoint so its tests reach Storyboard through normal Open. Existing import, approval, rights, cross-project preview and retry assertions remain in place.
- The reducer records the first explicit tab selection while workspace readiness is pending. Re-selecting a stage already under inspection keeps the same reducer state and its current review evidence.
- `npm test -- tests/27_scene-image-intake/image-intent-ui.test.tsx tests/36_import-generated-storyboard-images tests/46_open-project-before-readiness-checks tests/21_redesign-guided-frontend-workflow tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx --maxWorkers=2` passed 17 files and 122 tests. `npm run build && openspec validate open-project-before-readiness-checks --strict && git diff --check` passed.
- `env NODE_ENV=test ./node_modules/.bin/tsx /tmp/open-project-before-readiness-browser.mts` passed again with Chrome and loopback access. The first pending Sources selection and its keyboard navigation, independent read, dashboard-only retry and sibling navigation all remained reachable. The earlier failed full-suite result is historical and cannot satisfy the gate on the corrected workspace.

## Final gate inputs

State: resolved. The operator reported that the full suite and post-suite build passed on the corrected workspace. The branch, HEAD, tracked digest, and both untracked test digests matched on resume. The operator reported pass status without counts.

- Change and branch: `open-project-before-readiness-checks`, schema `spec-driven`. All 7 tasks checked. HEAD `4835ae2323474d0d3e39a7bd300c565457350d92`.
- Working directory: `/home/miika/GitHub/video_creator`. Run with Node 22 or newer and local loopback listeners permitted. No environment overrides or opt-in render/sample switches are required.
- Run `npm test -- --maxWorkers=2`, then `npm run build` after the suite passes. Retain both exit statuses and available test counts.
- Tracked source and test workspace digest from `git diff --binary HEAD -- src tests | sha256sum`: `be1fbd8aa6bab1fb51d3de190f7a9d20f5c4d33d024bf2a83cfbfb7722c8dbf0`.
- Untracked test digests: `tests/46_open-project-before-readiness-checks/project-entry.test.ts` → `8d4e54901e1504cead9fc5fc2abd7992528f335b328e94c6993fafa3df052596`; `tests/46_open-project-before-readiness-checks/workspace-opening.frontend.test.tsx` → `0e6db987e74561b914b2a957c0d090bcf0eb90ba9d48e91541392d82409d28b2`.

## Final public-surface and integration audit

- Startup and registration: [backend startup](../../../../src/backend/start.ts#L627) constructs the default dependency graph with the existing workspace root and host/port settings. The [route registry](../../../../src/backend/server.ts#L270) exposes canonical `GET /api/projects/:projectId` and manifest-only `GET /api/projects/:projectId/workspace`. The [frontend entry](../../../../src/frontend/main.tsx#L18) injects the default [typed client](../../../../src/frontend/api-client.ts#L162), and the [Vite proxy](../../../../vite.config.ts#L19) forwards `/api` to loopback port 5174. [Default browser proof](#task-31) reaches those paths.
- Discriminants and fields: [`ShellProjectWorkspaceDto`](../../../../src/shared/shell-contracts.ts#L207) contains `projectId`, `title`, `updatedAt`, and the singleton `workflowStatus: "pending"`. The scoped entry recovery is HTTP 404 with `kind: "not-found"` and `choices: ["reload-project"]`. The [workflow display union](../../../../src/frontend/workflow-presentation.ts#L14) is `complete | current | needs-attention | blocked | stale | pending | upcoming`; the [presentation status union](../../../../src/frontend/presentation-components.tsx#L15) additionally includes `empty | loading | recovery | partial-data`. The [reducer additions](../../../../src/frontend/app-state.ts#L74) are `open-workspace-success`, `background-dashboard-result`, and `background-dashboard-error`. The workflow-start `background` flag and operator-stage flag each accept true, false or absence. The request owner fields use the mounted project ID and numeric request generations.
- Ownership and availability: the workspace metadata carries identity while canonical dashboard and stage routes supply authority. [Pending presentation](../../../../src/frontend/workflow-presentation.ts#L81) keeps the first tab focusable without making it selected or recommended. [The shell](../../../../src/frontend/App.tsx#L355) uses the [20-minute background deadline](../../../../src/frontend/read-with-deadline.ts#L5) for initial observation and retry, preserves explicit stage and package context, and publishes only current results. Keep this dedicated deadline scoped to background readiness. Same-stage selection after authority is a reducer no-op, as verified in the [full-suite regression correction](#full-suite-regression-correction).
- Design review: the default implementation follows the design route, identity, deadline and canonical-projection decisions. Confirmed creation mounts from its existing returned project metadata. The compatibility branch for injected clients without the new method retains their dashboard-based entry. The default client supplies the method. Pending stage views use the same mounted navigator and expose independently readable stage content while mutation controls depend on current prerequisite evidence.
- Dependencies and configuration: no declared blockers. Current workspace validation and discovery, canonical projection, bounded browser reads, render tracking and mutation reconciliation are fully handled by the shipped default app. No phase consumes a deferred capability. No new environment variable, credential, tool, provider, feature flag, port, migration, storage or deployment setting. The existing setup remains discoverable in [the environment example](../../../../.env.example). Missing or invalid manifests and unavailable, timed-out or obsolete background reads have verified outcomes.
- Ledger closure: [ICL-1 and ICL-2](../integration-ledger.md) and PIL-89/PIL-90 agree with the project index and archive and point to current [subject-specific closure evidence](#task-32). PIL-24, PIL-61, PIL-75/PIL-76 and PIL-80 through PIL-82 retain current regression coverage for their consumed interfaces. The project index has 87 Closed records and 3 unrelated Deferred records. PIL-6 retains a manual workflow and empty handoff list pending `wire-agent-handoff-local-shell`. PIL-36 rejects video with still-image guidance pending operator video intake. PIL-37 exposes metadata-only screenshot recording pending actual screenshot-byte intake. Their verified graceful behavior and owners remain recorded in the [ledger](../../../../planning/integration-ledger.md). There are no Open or In progress records.
- Completion levels: tasks 1.1–2.3 supplied verified boundaries. Task 3.1 reached the default runtime, task 3.2 closed the two wiring obligations, and the [full-suite regression correction](#full-suite-regression-correction) reverified the corrected browser path. `openspec validate open-project-before-readiness-checks --strict` and `git diff --check` passed again.

## Book of Enoch browser timing

`env NODE_ENV=test ./node_modules/.bin/tsx /tmp/open-project-book-of-enoch-browser.mts` passed with temporary loopback listeners. Chrome used the default frontend, typed client, Vite proxy and backend route registration. The backend read a disposable copy of the existing Book of Enoch project with an empty explicit provider environment. Health returned HTTP 200.

- From the browser's Open action, the manifest entry response arrived in 47 ms and the workspace heading was visible at 66 ms. The production navigator and checking status were visible with the canonical request still pending.
- The canonical dashboard returned HTTP 200 in 643,768 ms from its own request start. Checking cleared and the backend-reported Render tab became selected. This one isolated measurement includes the current stored project's readiness evidence and default local services.
- Chrome and local servers stopped, and the disposable copy was removed.

## Final gate

Passed. The operator confirmed `npm test -- --maxWorkers=2` and the subsequent `npm run build` on the [matched workspace](#final-gate-inputs). Agent-run strict OpenSpec validation and whitespace checks passed. The [public-surface and integration audit](#final-public-surface-and-integration-audit) and [Book of Enoch browser timing](#book-of-enoch-browser-timing) are complete. All seven tasks are checked. ICL-1/PIL-89 and ICL-2/PIL-90 are Closed.
