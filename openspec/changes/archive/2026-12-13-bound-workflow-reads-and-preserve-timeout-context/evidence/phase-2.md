# Phase 2 evidence

## Approved phase and interfaces

The operator approved the interface checkpoint for Phase 2 (Sections 2–3), retaining the carried Phase 1 budgets, transport errors, and specialized observer contracts. The shell owns request scopes, current-selection feedback, and read-only retry. Dashboard and stage outcomes publish independently under their existing identities. Storyboard resource deadlines retain independently available siblings. The test directory remains `tests/42_bound-workflow-reads-and-preserve-timeout-context/`. The carried build check is `npm run build`.

## Task 2.1

Behavior, boundary implementation. The mounted project cards and default client's injectable transport exercise the wiring. Task 3.3 owns real startup, route and browser reachability proof.

- RED: `npm test -- tests/42_bound-workflow-reads-and-preserve-timeout-context/project-opening.frontend.test.tsx --maxWorkers=2` failed all five assertions for missing delayed card status, missing created-card failure feedback, and missing cancellation on project switch, return to browser, and unmount.
- Green: `npm test -- tests/42_bound-workflow-reads-and-preserve-timeout-context tests/08_local-frontend-backend-shell tests/33_narration-timeline-fix-and-loading-performance/discovery-browser.frontend.test.tsx tests/21_redesign-guided-frontend-workflow --maxWorkers=2` passed (17 files, 105 tests). The scenarios cover delayed feedback and browser expiry on the affected card, an available sibling, read-only retry and late-result suppression, confirmed creation and HTML 504 recovery with one create, and abort on project switch, return and unmount. Existing discovery/navigation races passed.
- `npm run build` passed. The initial type check caught an ES2024 test convenience in an ES2023 project. The fixture now uses a standard promise constructor.
- Public surfaces: the mounted `App` and both project card variants publish per-card delay and failure. The default `ShellApiClient.openProject` receives its optional signal on both opening paths. Confirmed creation releases form pending state before its dashboard observation and leaves a retryable card.
- Ledger: ICL-1/PIL-81 and ICL-2/PIL-82 remain In progress. Tasks 2.2, 3.1–3.3 own stage/reconciliation wiring, typed inspection regressions, and runtime verification.

## Task 2.2

Behavior, boundary implementation. Task 3.3 owns real startup, route and browser reachability proof.

- RED: `npm test -- tests/42_bound-workflow-reads-and-preserve-timeout-context/stage-observation.frontend.test.tsx --maxWorkers=2` failed the original five mounted scenarios. The shell lacked delayed stage feedback, independent dashboard publication, gateway recovery, and cancellation for superseded package selections.
- Green: `npm test -- tests/42_bound-workflow-reads-and-preserve-timeout-context tests/08_local-frontend-backend-shell tests/19_fix-render-package-handoff-selection tests/33_narration-timeline-fix-and-loading-performance/discovery-browser.frontend.test.tsx --maxWorkers=2` passed (17 files, 115 tests). Nine stage scenarios map slow entry recovery, dashboard success with stalled stage and retained evidence, HTTP 504 with targeted dashboard retry, dashboard completion across tab navigation, network versus invalid response with stage retry, Storyboard sibling preservation, and late success/failure plus old/new deadlines across package-task changes.
- Adjacent regression: `npm test -- tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx tests/24_repair-quality-assessment-tracking/assessment-tracking.frontend.test.tsx tests/24_repair-quality-assessment-tracking/decision-eligibility.frontend.test.tsx tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx tests/39_recover-render-tracking-across-tabs/terminal-reconciliation.frontend.test.tsx tests/39_recover-render-tracking-across-tabs/render-recovery.frontend.test.tsx tests/41_acknowledge-editorial-and-source-saves/workflow-action-refresh.frontend.test.tsx --maxWorkers=2` passed (7 files, 211 tests). `npm run build` passed. The wider sandbox run encountered localhost and child-process restrictions. During that run, two Storyboard tests also expected the old deadline wording and an existing shell test caught a changed alert summary. The focused run passes with the new source-specific Storyboard copy and the restored stage alert summary.
- Public surfaces: `observeStageData(apiClient, projectId, stageId, packageTaskId, lifetime, onDelayed)` bounds stage reads and lets Storyboard resources settle independently. `workflowReadErrorMessage` preserves structured feedback and describes browser and gateway deadlines separately. The mounted stage keeps the dashboard and stage outcomes under separate ownership and exposes a per-read retry without changing selection.
- Ledger: ICL-1/PIL-81 and ICL-2/PIL-82 remain In progress. Task 3.1 owns ordinary post-action reads, task 3.2 owns typed inspection and specialist regressions, and task 3.3 owns live reachability and closure evidence. No new runtime configuration.

### Task 2.2 regression correction

An authorized rerun of `npm test -- tests/42_bound-workflow-reads-and-preserve-timeout-context tests/08_local-frontend-backend-shell tests/19_fix-render-package-handoff-selection tests/21_redesign-guided-frontend-workflow tests/22_repair-workflow-progression-and-source-curation tests/24_repair-quality-assessment-tracking tests/34_render-readiness-timeout tests/36_import-generated-storyboard-images tests/39_recover-render-tracking-across-tabs tests/40_show-workflow-blocker-owners tests/41_acknowledge-editorial-and-source-saves --maxWorkers=2` passed 749 tests with one failure. Localhost and process cleanup passed outside the sandbox. The feedback-layering regression expected the former generic recovery sentence. It now verifies the required stale-evidence message, retained source evidence, and collapsed technical detail. `npm test -- tests/21_redesign-guided-frontend-workflow tests/42_bound-workflow-reads-and-preserve-timeout-context --maxWorkers=2` passed (14 files, 61 tests) after that correction.

## Section 2 checkpoint

Tasks 2.1–2.2 are complete (5/8 overall). The operator chose to continue Phase 2 with Section 3 in the same context. The next task is 3.1, ordinary post-action reconciliation. The working context has the current shell ownership paths and both completed task proofs, and Section 3 uses those paths. The current proof, carried build command, exact next task and ledger owners make a fresh handoff recoverable. Continuing in this session was recommended.

## Task 3.1

Behavior, boundary implementation. Task 3.3 owns real startup, route and browser reachability.

- RED: `npm test -- tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx tests/41_acknowledge-editorial-and-source-saves/source-capture.frontend.test.tsx --maxWorkers=2` failed the four targeted scenarios (26 passed). Missing behavior included delayed dashboard feedback, destination and ordinary dashboard expiry, and gateway-specific capture reconciliation feedback.
- Green: `npm test -- tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx tests/41_acknowledge-editorial-and-source-saves --maxWorkers=2` passed (8 files, 70 tests). Saved Script feedback survives until dashboard-only retry, a stalled approval destination retries only the destination, ordinary source removal recovers with a dashboard-only retry, and capture retains its saved source snapshot across HTML 504. Existing unknown-result readback, capture identity, navigation, and independent read tests passed.
- Regression: `npm test -- tests/08_local-frontend-backend-shell tests/19_fix-render-package-handoff-selection tests/21_redesign-guided-frontend-workflow tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx tests/24_repair-quality-assessment-tracking tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx tests/36_import-generated-storyboard-images/generated-review-ui.test.tsx tests/39_recover-render-tracking-across-tabs/terminal-reconciliation.frontend.test.tsx tests/40_show-workflow-blocker-owners/workflow-recovery.frontend.test.tsx tests/41_acknowledge-editorial-and-source-saves tests/42_bound-workflow-reads-and-preserve-timeout-context --maxWorkers=2` passed (41 files, 388 tests). `npm run build` passed.
- Public surfaces: `WorkflowActionReconciler` accepts a read-leg delay reporter. Its action state carries delayed dashboard, stage, or destination independently of mutation results. The mounted ordinary action paths reuse project and selection scopes. Exact assessment publication retains its separate deadline and forwards its own signal.
- Ledger: ICL-1/PIL-81 and ICL-2/PIL-82 remain In progress for tasks 3.2 and 3.3. No new runtime configuration.

## Task 3.2

Verification of existing runtime feedback and authority. Existing integration suites and the browser observation protect behavior, so a separate failing test or implementation change would add no signal for this task.

- `npm test -- tests/34_render-readiness-timeout tests/39_recover-render-tracking-across-tabs tests/24_repair-quality-assessment-tracking tests/20_improve-render-outputs-workflow tests/22_repair-workflow-progression-and-source-curation tests/41_acknowledge-editorial-and-source-saves --maxWorkers=2` passed (50 files, 627 tests) with localhost access. Coverage includes default inspection admission/deadline/cleanup, package readiness and launch authority, cross-tab attempts and terminal reconciliation, exact assessment report and output review eligibility, editorial decisions, and source recovery.
- `node /tmp/42-shell-verification.mjs inspection` passed in installed Chrome through the default backend and Vite entry point. The proxied health endpoint returned HTTP 200. A fresh project returned the real `missing-production-timeline` prerequisite, visible in Render. For both Render and Review & Publish the browser received controlled `inspection-busy` and `inspection-timeout` resource replies built from HTTP 200 production workflow responses. The panels displayed the affected check's recovery message, Render retained prior output metadata, and Review & Publish returned to “No outputs yet” on a real read. Chrome issued zero writes. The timeout/busy response manipulation verifies presentation, while the default inspection-wiring suite verifies production of the typed outcomes. Browser and servers stopped and the temporary project workspace was removed.
- Ledger: ICL-2/PIL-82 gains typed inspection and specialist regression proof. Task 3.3 owns remaining end-to-end recovery proof and closure. No new runtime setup.

## Task 3.3

Verification, runtime capability. Focused shell, browser startup and exact request observations protect runtime reachability. The live smoke exposed a presentation gap, which was corrected as a behavior cycle before verification completed.

- The first `node /tmp/42-shell-verification.mjs recovery` run reached browser expiry but failed its visibility assertion because the cause was inside collapsed technical details. Public RED with `npm test -- tests/42_bound-workflow-reads-and-preserve-timeout-context/stage-observation.frontend.test.tsx --maxWorkers=2` confirmed four failures (browser deadline, HTML gateway, network, invalid response). Recognized observation failures now show the cause before technical details, which still contain raw diagnostics for generic errors.
- Corrected `node /tmp/42-shell-verification.mjs recovery` passed. Chrome ran the default Vite entry point and real client through the proxy to the default local backend (health HTTP 200). Real discovery returned HTTP 200 and one project create returned HTTP 201. The created project card distinguished an injected HTML 504 from a held dashboard GET, showed delayed status, and aborted the timed-out request. Retry resumed the same project through HTTP 200. Explicit Sources refresh kept evidence, showed a delayed read and visible deadline, aborted the held stage GET, and retried the stage alone through HTTP 200. One real capture POST returned HTTP 200. Its acknowledgment survived an injected HTML 504 on the Sources read. **Refresh status** issued just the Sources GET and recovered through HTTP 200. The browser issued five dashboard reads, five Sources reads, one create, and one capture. Browser clock acceleration exercised the shipped 315 s dashboard and 30 s source deadlines after the 750 ms delay. No encoder or latency benchmark was part of this verification. Chrome and local servers stopped and the temporary project workspace was removed.
- `npm test -- tests/42_bound-workflow-reads-and-preserve-timeout-context tests/08_local-frontend-backend-shell tests/19_fix-render-package-handoff-selection tests/21_redesign-guided-frontend-workflow tests/41_acknowledge-editorial-and-source-saves --maxWorkers=2` passed (32 files, 174 tests) on the corrected code. `npm run build` passed. The [specialist verification](#task-32) establishes typed inspection and retained render, package and quality authority.
- Startup and registration: `src/frontend/main.tsx` mounts `App` and the default `createShellApiClient`; `vite.config.ts` forwards `/api` to the local backend. `src/backend/start.ts` assembles the default dependencies and `src/backend/server.ts` registers discovery, dashboard, Sources, production workflow and capture routes. The observed GET and POST results prove the browser paths were reachable.

### Integration closure checklist

- ICL-1/PIL-81 — project and stage ownership, cancellation, retained evidence, finite observation, and read-only retry are wired and reached by the live controls. The mounted [project](#task-21), [stage](#task-22), and [reconciliation](#task-31) scenarios cover canceled and late results, package-task selection and targeted destination retry beyond the live capture path.
- ICL-2/PIL-82 — the corrected UI shows browser deadlines and HTML 504 with distinct copy. Mounted checks cover connection and invalid response as separate cases. The default inspection and browser checks in [task 3.2](#task-32) cover typed timeout, busy and prerequisite handling with readable sibling evidence. Specialized render, readiness and exact quality suites preserve their authority.
- The change uses existing browser facilities, backend routes, and startup configuration. The README documents Node and dependency installation. No new credentials, setting, binary, port or runtime dependency was introduced. Existing dependencies on canonical projection, source/edit acknowledgment, render tracking and readiness have applicable proof and require no deferral. No blocking change was declared.
- The local records and archived project blocks share the subject-specific evidence above. Both records are Closed. The project index has 79 Closed and three unrelated Deferred records. The whole-change gate remains separate.

## Superseded full-suite checkpoint

Status: failed and superseded
Change: `bound-workflow-reads-and-preserve-timeout-context`
Branch: `bound-workflow-reads-and-preserve-timeout-context`
Working directory: `/home/miika/GitHub/video_creator`
Workspace HEAD: `e047c94f151965ba58a2fa03b81d44c4cac7b6c5`
Scope: final whole-change gate, all 8 tasks checked. The project index is 79 Closed and three unrelated Deferred. Both local records are Closed.
Required operator commands: run `npm test -- --maxWorkers=2` and, after success, `npm run build` on this workspace. The repository needs Node 22+ and installed dependencies. The suite uses normal localhost binding and child processes. No additional application environment variables are required.
Resume: validate the reported outcomes and workspace fingerprint, then perform the whole-change public surface and integration closure audits and retire the previous handoff as prescribed. Focused proof and the passing build under task 3.3 do not replace this whole-repository check.

Test-affecting working-tree files and SHA-256 digests:

```text
f16bb15ce8602905924d0f4f9acef6d91628ffefacfb4e3b80237654ac71ba20  src/frontend/App.tsx
bd8bd9dcb4cc9ef4ef70d5bda155d49826312307802959170ad99d15204ab440  src/frontend/app-state.ts
c8872125bcf46bf3f4fd1b2d1e515737bd7f5bb1a573787bd8855dee50f05021  src/frontend/presentation-components.tsx
858981e97d4bcc56ab0d5cf9174fe6a511d2d0a3f1543f75bf35c4a71b4bc121  src/frontend/scene-image-state.ts
a5ced65310e51759b4bc424358877c10fb7407c5931e213b8479d9e5eab09ed4  src/frontend/use-workflow-action.ts
277105c9f81251a05534959236959b0447b1e3379e6843c0263af503045e07e8  src/frontend/workflow-action-feedback.tsx
052a6f70852163961703a4cdab5faddb03f13c92e696185bd0de2c59a9138a92  src/frontend/workflow-read-error.ts
fdd618fa50eed7ac38ad5f7056df3ee8db14292501e23f55fe47bab51b7c6263  src/frontend/workflow-stage-read.ts
71fb1420f5b43c11f159ed90827f028f1f3b1a5ddcc26c0843d654d4595bd472  tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx
558d32d0c1e57f9e4da6af081c1c9d5e3351c91dce80fd1e47da3b573e2bf853  tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx
fc08abf6db3eaed80401ee3e753a8944fde2d99d7dbeed828877cf06abe0c4b9  tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx
f927e6858695cf9f6bd709d67ded4b436261f5a199e59c7bea209e58ad78cdd3  tests/21_redesign-guided-frontend-workflow/feedback-layering.test.tsx
7ebfa73f5fce5e02cde06d0a0de7da945d224f3da0f0dccf8fbca6c6a35672ae  tests/21_redesign-guided-frontend-workflow/project-browser.test.tsx
d429e8d692f619197939f6459bcb039e12f1e5b30c2a6df2c1b17742be0ab2ea  tests/21_redesign-guided-frontend-workflow/workflow-navigator.test.tsx
2dbb1b64a8125b59fb228515b1c643ec955addd274b3d60d96d2547331f07b3b  tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx
9408a2b4597b5969b9371b0568769ca94ad6fcc331d441792c1044032b412aec  tests/33_narration-timeline-fix-and-loading-performance/discovery-browser.frontend.test.tsx
ce65ad190e2fbf1fd2150a14d7126cd915be4be004d7c0da27615c420a9c9ea0  tests/41_acknowledge-editorial-and-source-saves/source-capture.frontend.test.tsx
9f3717703842bdd412b2b2456a9884fd7a173be83130867b576432354096f8c5  tests/42_bound-workflow-reads-and-preserve-timeout-context/project-opening.frontend.test.tsx
ee448cb61dafbf8aac9f8e26c729df972ae4da7cc21a3d6082b2304e86525a53  tests/42_bound-workflow-reads-and-preserve-timeout-context/stage-observation.frontend.test.tsx
6f842c9fdba2f3866bc74e7dfaffd6368ae96074e8a0b23e2277bc9a9e3d0060  tests/42_bound-workflow-reads-and-preserve-timeout-context/workflow-read-signals.test.ts
```

## Full-suite regression correction

The operator reported failure in narration progression and scene-image refresh. The build was pending for that attempt. Both failures reproduced with `npm test -- tests/35_improve-acoustic-boundary-recovery/narration-progression.test.tsx tests/27_scene-image-intake/image-workflow-refresh.test.tsx --maxWorkers=2`.

- The narration test still observed exactly one Render and one Review & Publish call. Its expected arguments now include the owned abort signals.
- Image mutation callers treat the refresh return value as confirmation that dashboard and stage are both current. The ordinary refresh still publishes independently successful stage evidence, but only returns it to action callers when the requested dashboard read also succeeded. A saved image change therefore keeps its incomplete-refresh notice when the dashboard fails.
- `npm test -- tests/35_improve-acoustic-boundary-recovery/narration-progression.test.tsx tests/27_scene-image-intake/image-workflow-refresh.test.tsx tests/36_import-generated-storyboard-images/generated-review-ui.test.tsx tests/42_bound-workflow-reads-and-preserve-timeout-context tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx --maxWorkers=2` passed (9 files, 70 tests). `npm run build` passed. Gate reissued because the test inputs changed.

## Full-suite checkpoint

Status: resolved. The operator reported both commands passed on this workspace. See the [final gate](#final-gate).
Change: `bound-workflow-reads-and-preserve-timeout-context`
Branch: `bound-workflow-reads-and-preserve-timeout-context`
Working directory: `/home/miika/GitHub/video_creator`
Workspace HEAD: `e047c94f151965ba58a2fa03b81d44c4cac7b6c5`
Scope: final whole-change gate, all 8 tasks checked. The project index is 79 Closed and three unrelated Deferred. Both local records are Closed.
Required operator commands: run `npm test -- --maxWorkers=2` and, after success, `npm run build` on this workspace. The repository needs Node 22+ and installed dependencies. The suite uses normal localhost binding and child processes. No additional application environment variables are required.
Resume: validate the reported outcomes and workspace fingerprint, then perform the whole-change public surface and integration closure audits and retire the previous handoff as prescribed. Focused proof and the passing build under task 3.3 do not replace this whole-repository check.

Test-affecting working-tree files and SHA-256 digests:

```text
607b936fe100a648461cb8b01a1ab357ffe97a9709b9c1cc1edd7b7a294f7c2d  src/frontend/App.tsx
bd8bd9dcb4cc9ef4ef70d5bda155d49826312307802959170ad99d15204ab440  src/frontend/app-state.ts
c8872125bcf46bf3f4fd1b2d1e515737bd7f5bb1a573787bd8855dee50f05021  src/frontend/presentation-components.tsx
858981e97d4bcc56ab0d5cf9174fe6a511d2d0a3f1543f75bf35c4a71b4bc121  src/frontend/scene-image-state.ts
a5ced65310e51759b4bc424358877c10fb7407c5931e213b8479d9e5eab09ed4  src/frontend/use-workflow-action.ts
277105c9f81251a05534959236959b0447b1e3379e6843c0263af503045e07e8  src/frontend/workflow-action-feedback.tsx
052a6f70852163961703a4cdab5faddb03f13c92e696185bd0de2c59a9138a92  src/frontend/workflow-read-error.ts
fdd618fa50eed7ac38ad5f7056df3ee8db14292501e23f55fe47bab51b7c6263  src/frontend/workflow-stage-read.ts
71fb1420f5b43c11f159ed90827f028f1f3b1a5ddcc26c0843d654d4595bd472  tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx
558d32d0c1e57f9e4da6af081c1c9d5e3351c91dce80fd1e47da3b573e2bf853  tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx
fc08abf6db3eaed80401ee3e753a8944fde2d99d7dbeed828877cf06abe0c4b9  tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx
f927e6858695cf9f6bd709d67ded4b436261f5a199e59c7bea209e58ad78cdd3  tests/21_redesign-guided-frontend-workflow/feedback-layering.test.tsx
7ebfa73f5fce5e02cde06d0a0de7da945d224f3da0f0dccf8fbca6c6a35672ae  tests/21_redesign-guided-frontend-workflow/project-browser.test.tsx
d429e8d692f619197939f6459bcb039e12f1e5b30c2a6df2c1b17742be0ab2ea  tests/21_redesign-guided-frontend-workflow/workflow-navigator.test.tsx
2dbb1b64a8125b59fb228515b1c643ec955addd274b3d60d96d2547331f07b3b  tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx
9408a2b4597b5969b9371b0568769ca94ad6fcc331d441792c1044032b412aec  tests/33_narration-timeline-fix-and-loading-performance/discovery-browser.frontend.test.tsx
75e50d481023178702bfc41c1cd281dabf128f5cf159800c06a32ba1fea0b807  tests/35_improve-acoustic-boundary-recovery/narration-progression.test.tsx
ce65ad190e2fbf1fd2150a14d7126cd915be4be004d7c0da27615c420a9c9ea0  tests/41_acknowledge-editorial-and-source-saves/source-capture.frontend.test.tsx
9f3717703842bdd412b2b2456a9884fd7a173be83130867b576432354096f8c5  tests/42_bound-workflow-reads-and-preserve-timeout-context/project-opening.frontend.test.tsx
ee448cb61dafbf8aac9f8e26c729df972ae4da7cc21a3d6082b2304e86525a53  tests/42_bound-workflow-reads-and-preserve-timeout-context/stage-observation.frontend.test.tsx
6f842c9fdba2f3866bc74e7dfaffd6368ae96074e8a0b23e2277bc9a9e3d0060  tests/42_bound-workflow-reads-and-preserve-timeout-context/workflow-read-signals.test.ts
```

## Final gate

- Operator-reported `npm test -- --maxWorkers=2` and `npm run build` passed. No test counts were supplied. Branch, HEAD, the complete set of 21 changed test-input paths and their SHA-256 digests matched the [full-suite checkpoint](#full-suite-checkpoint). This is the rerun after the [two reported failures were corrected](#full-suite-regression-correction).
- Agent-run `openspec validate bound-workflow-reads-and-preserve-timeout-context --strict` and `git diff --check` passed. OpenSpec reports eight completed tasks and `all_done`.

### Whole-change public surface sweep

- `src/frontend/main.tsx#L20` mounts the default client with `App`. `vite.config.ts#L20` proxies `/api` to the registered default server. `src/backend/start.ts#L628` constructs that server. `src/backend/server.ts` registers discovery, dashboard, Sources issue and capture, editorial, Narration and production workflow reads. The [live shell recovery](#task-33) traces those entry points through the actual Vite app, local HTTP routes and browser controls.
- `src/frontend/read-with-deadline.ts` retains `readWithDeadline(read, lifetime, budgetMs, feedback?)`, where feedback contains `delayMs` and `onDelayed`. Current browser deadlines use `ReadDeadlineError` and scope cancellation preserves the lifetime reason. The constants are 750 ms for delayed feedback, 30,000 ms for light reads, and `renderInspectionBudgetMs + 15_000` for inspection-scale reads, 315,000 ms at the shipped server setting. Dashboard, Render, Review & Publish and fallback readiness use the inspection-scale budget. See the [Phase 1 contract](phase-1.md#public-surface-sweep).
- `ShellApiError` keeps `route`, `statusCode`, and `payload`. `ShellNetworkError` and `ShellInvalidResponseError` carry the route and cause. Cancellation during response decoding keeps its original reason. Storyboard resource discriminants are `available` and `unavailable`. An available generated review can contain a result and a separate confirmation issue. Its individual resources share the light observation budget, and completed siblings survive. See the [transport](phase-1.md#task-12) and [stage-dispatch](phase-1.md#task-13) evidence.
- `observeStageData` wraps ordinary stage dispatch with the caller's lifetime and delayed callback. Render and Review & Publish keep the exact `packageTaskId`, `includeRender: true`, and the aggregate `productionWorkflow` field. Selection-scoped reads track project, stage, package task and request generation. Explicit stage refresh tracks `dashboard` and `stage` independently. Stage evidence can publish even when a dashboard fails. Callers that require a complete workflow refresh receive confirmation only after both requested reads succeed. See [stage proof](#task-22) and [regression correction](#full-suite-regression-correction).
- `WorkflowActionReconciler` reports delays for `dashboard`, `stage`, and `destination`. Each outcome is `current`, `failed`, or `superseded`. Saved and unknown-result feedback remains attached to the original mutation target, with exact-target readback and retries limited to the required reads. The terminal render, package-readiness and quality assessment observers keep their own scopes and exact authority. See the [reconciliation](#task-31) and [specialist verification](#task-32).
- Design divergence: none found. The full-suite corrections retain the prescribed independent publication and the existing action caller's complete-refresh contract.

### Integration closure

- Rechecked default startup, browser injection, API transport and stage adapter, reducer publication guards and all retry controls. The mounted and actual-browser proof covers the obligations for [ICL-1 and ICL-2](../integration-ledger.md). The [subject-specific closure checklist](#integration-closure-checklist) remains current. The operator's final suite covers the subsequent correction.
- No blocking change is declared. The dependency sweep covers existing canonical projection and lightweight discovery, Storyboard evidence, source and editorial reconciliation, render tracking and readiness, and exact-output review. Current mounted, service and browser proof preserves those shipped contracts. The relevant archived records remain indexed as Closed. No obligation was opened or deferred.
- The configuration sweep found no introduced dependency, credential, port, or setting. The default local startup and existing Node 22+ and `npm ci` instructions cover the change. Browser smoke used a disposable project workspace and finished with Chrome and both servers stopped.
- The project index reconciles to 79 Closed and three unrelated Deferred records. The two local records and their archived PIL-81/PIL-82 blocks are Closed, with verified reciprocal links and subject-specific evidence. The three unrelated deferred records retain graceful behavior verification and ownership in the [project index](../../../../../planning/integration-ledger.md#record-index).
