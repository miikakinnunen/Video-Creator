# Phase 2 — Reuse pronunciation preparation and verify readiness

## Approved phase and interfaces

The operator approved the Phase 2 interface checkpoint. Phase 2 covers sections 2–3, tasks 2.1–3.2, with tests under `tests/47_improve-render-readiness-verification/` and the carried build check `npm run build`.

- Characterize existing recovery verification and capture separate blocked and approved-ready default-runtime baselines on disposable copies. Count complete resolutions only under the recovery verification span.
- Prepare the complete reference from the current input snapshot and reuse it privately through recovery source validation and native replay. Both workers and each fresh pass independently derive preparation. Keep the existing saved evidence and public interfaces, exact identities, typed outcomes and boundary-specific native checks.
- Retain independent final review/source reads and activation barriers, and fresh member, upstream and approval authority at enqueue and before command invocation. Use existing runtime injection points for short expiry and cancellation checks.

## Task 2.1

Behavior for opt-in diagnostics. Characterization and timing use the unchanged pacing algorithm. Runtime proof comes from the existing verification and default HTTP boundaries.

Public RED: `npm test -- tests/47_improve-render-readiness-verification/pacing-verification.test.ts` failed one test. Recovery verification returned its existing successful result but emitted no pacing scope in which to distinguish reference resolutions.

ICL-4/PIL-91 moved to In progress for characterization. Tasks 2.2–2.3 own prepared verification and both worker paths. Tasks 3.1–3.2 own measurement and the final audit.

The diagnostic names are `pacing.recovery.verify` for one native recovery verification and `pacing.reference.resolve` for one invocation of the complete reference resolver. The pass count includes only resolver spans parented by that pass. Independent initial and final reads retain their own spans. Diagnostics emit names, spans and timing through the existing observer. The pacing algorithm and saved formats used for this baseline are unchanged.

### Deterministic characterization

| Acceptance | Before-change proof |
|---|---|
| Current snapshot with several refined boundaries | The native verification succeeded with two and four independently refined boundaries. The verification span contained 17 and 33 complete reference resolutions respectively. |
| Exact envelope and binding identities | The characterization snapshots record a digest over each ordered set of saved binding/evidence and reconstructed binding/evidence identities. |
| Changed source, saved boundary order and native media | Changed editorial authority and reversed saved boundaries yield `invalid-pacing-plan`. Changing native media bytes yields `pacing-regeneration-required`. |
| Typed historical and review authority | The existing recovery-v2 contract, reviewed pacing and reviewed readiness checks passed, including absence of inference, actual review bytes, malformed storage and independent fresh reads/final barriers. |

`npm test -- tests/47_improve-render-readiness-verification/pacing-verification.test.ts tests/35_improve-acoustic-boundary-recovery/{reviewed-pacing,recovery-v2-contract,reviewed-readiness}.test.ts tests/34_render-readiness-timeout/{inspection-diagnostics,scene-preparation,preparation-reuse}.test.ts --maxWorkers=2` passed 124 tests across seven files. `npm run build && openspec validate improve-render-readiness-verification --strict && git diff --check` passed. The baseline fixture initially omitted original/intersected support from synthetic measurements. The verifier refused to replay those crops and accepted the corrected fixture with measured support explicitly recorded.

The handoff regression `npm test -- tests/47_improve-render-readiness-verification/backend-deadlines.test.ts tests/34_render-readiness-timeout/{inspection-worker,workflow-readiness,default-inspection-wiring}.test.ts --maxWorkers=2` passed 38 tests across four files with real loopback and child-process execution.

### Approved-ready baseline

The default production graph served a real HTTP GET to `/api/projects/:projectId/render/preflight` for the disposable Moon Landing copy. It returned HTTP 200 / `ready` after 85,635 ms. The current approved package was `moon-landing-was-faked-hyperframes` version 1 with hash `sha256:60fb76c79d4a4d21e0e8386f80e42311f80c30804930f13fd546887bcb791662` and approval `local-shell-56edb90d-9809-46c5-8389-3d73cb128e60`. The two passes performed 60 and 29 complete resolutions and took 25,824 ms and 14,483 ms within recovery verification. The worker trace settled two package readiness reads, two member validations and the final activation barrier. Inspection cleanup settled after 102 ms and the server closed after 85,734 ms.

The ready copy and its live source matched after the read. The inventory includes 323 regular files, 337,952,257 bytes, no symlinks, and inventory SHA-256 `2088cc2d3ce0a4fde9c24c350d61b240a24dc33b095d4781a671fc61981069cc`.

Two other copied packages with saved approvals were tried first. History of String Theory returned blocked after 3,595 ms and String Theory History returned blocked after 1,857 ms. Both reported malformed production timeline, stale package upstream and stale package approval. They are excluded from ready latency.

### Baseline conditions

- Baseline code is `303c0e6` plus the diagnostic spans described above. The copied benchmark source added a local diagnostic observer in the package-request worker to print the same spans during the aggregate read. It used the real worker and default domain graph without a deadline or tool override.
- The measurement command is `NODE_ENV=test node --import tsx "$capture/before/measure.mts" "$capture/workspace" "$PWD" moon-landing-was-faked preflight` from the repository root with loopback available. `capture` is the disposable capture directory `/tmp/render-readiness-phase2-YECnVZ`. The blocked case replaces the final arguments with `book-of-enoch workflow`, which uses the combined Render GET. The client uses Node HTTP with a 1,920,000 ms observation limit. Server inspection and tool discovery retain the default 1,800,000 ms and 5,000 ms limits.
- The source of Moon Landing was the project drive. Book of Enoch used the retained disposable snapshot from the earlier isolated diagnostic. Both measurement copies use Linux ext4 under `/tmp`. Node 22.19.0, HyperFrames 0.7.26, FFmpeg and FFprobe 4.4.2, and Google Chrome 150.0.7871.46 were available. Each workload used one client request at a time. The combined Render GET uses concurrent renderer and package-request workers. Local development checks also ran during the capture. These are instrumented wall-clock observations with no controlled host-load or storage comparison.

### Book of Enoch blocked baseline

The default combined Render GET returned HTTP 200 after 590,349 ms. Package readiness was blocked with `package-not-ready` and import recovery. Approval and preview were empty. The package request reported `stale-storyboard` and `stale-storyboard-approval` with their rematerialize and approval recovery actions. Handoff discovery remained available.

Each worker ran one pacing pass with 128 complete reference resolutions inside that pass and 10 outside it. The initial count of 132 included four resolutions in earlier source reads. Recovery verification took 483,302 ms in the renderer worker and 485,525 ms in the package-request worker. The renderer cleanup span settled after 181 ms. Server close was observed by 590,350 ms and the measurement process exited successfully after both worker paths settled.

The replay copy and retained input snapshot matched after the GET. The inventory includes 164 files, 660,319,977 bytes, no symlinks, and inventory SHA-256 `8193cc7c5ce02ed98c45f4b5722217dea7a8af75aafdb385d6c342ca03611a30`. Both disposable copies remain for the paired after measurements in task 3.1.

## Task 2.2

Behavior, boundary implementation. Task 2.3 owns runtime reachability across both workers and assertion of stale authority at the launch boundaries.

- Public RED: `npm test -- tests/47_improve-render-readiness-verification/pacing-verification.test.ts` failed two cases. The public verification reported pass counts of `[10, 4]` for two refined boundaries and `[18, 8]` for four under a real fresh inspection scope. Both expected `[1, 1]`.
- GREEN: `npm test -- tests/47_improve-render-readiness-verification/pacing-verification.test.ts tests/35_improve-acoustic-boundary-recovery/{reviewed-pacing,recovery-v2-contract,reviewed-readiness,boundary-preview}.test.ts tests/34_render-readiness-timeout/{scene-preparation,preparation-reuse}.test.ts --maxWorkers=2` passed 156 tests across seven files. `npm run build && git diff --check` passed.
- Both passes now resolve the reference once at both boundary counts. The pre-change identity snapshots still pass. Changed source authority, out-of-order saved boundaries and changed native audio preserve their typed blocking results. The reviewed fixtures continue to reject changed or missing current authority and prove per-boundary PCM, individual crop/ownership and combined-order validation without inference. Standalone preview and evidence checks, including unsupported and historical outcomes, pass separately.
- The internal preparation owns a detached source snapshot. It accepts only that exact object, is created within each recovery verification and is threaded into source binding, measurement reconstruction and native replay. Independent final review/source reads and activation barriers remain outside its lifetime. There are no public entrypoint signatures, persisted schemas or dependencies added by this task.
- ICL-4/PIL-91 remains In progress for both real worker paths and the final measurements. ICL-1/PIL-62 still owns the fresh launch and workload obligations.

## Task 2.3

Verification, runtime capability. The approved task tests the existing authority and cleanup contracts. Changed behavior would fail the default HTTP smoke, the exact pass-count assertions, or the focused stale-authority, cancellation and launch tests. No new behavior cycle was needed.

`npm test -- tests/47_improve-render-readiness-verification tests/34_render-readiness-timeout/{inspection-authority-characterization,launch-freshness,inspection-admission,inspection-worker,workflow-readiness,preparation-source-freshness,default-inspection-wiring}.test.ts tests/35_improve-acoustic-boundary-recovery/{reviewed-readiness,reviewed-pacing,boundary-review-runtime}.test.ts tests/33_narration-timeline-fix-and-loading-performance/original-evidence-runtime.test.ts --maxWorkers=2` passed 124 tests across 14 files after exact-input source-validation reuse was restored.

| Acceptance | Verification |
|---|---|
| Current review, numeric timing and native audio | Reviewed pacing and readiness crossed independent fresh reads and final barriers and rejected changed actual review, upstream and audio evidence. Numeric production tests independently reread the saved document and original measured source and rejected changed saved pronunciation, raw timing and envelope bytes. |
| Active approval and manifest members | Production package tests rejected actual member byte changes within a ready inspection and on subsequent reads. They separately rejected replaced package, withdrawn/replaced approval, activation and upstream changes and accepted restored current content. |
| Independent fresh enqueue and command invocation | The 30-case launch matrix exercised current member, upstream, missing/replaced approval and replaced package checks at Start, worker delivery, workspace, prepared copy and command construction. Rejected cases left the encoder uncalled and preserved the historical package/approval/output bytes. |
| Obsolete work on deadline and cancellation | Default startup, real CPU-worker shutdown/disconnect, workflow auxiliary worker termination, and admission tests verified typed non-ready results, discarded late authority and retained ownership through actual exit. Read-only retries checked current evidence. |

### Coverage preparation regression and correction

The first worker smoke verified one reference inside each Book of Enoch pacing pass, but post-verification coverage repeated full resolution because the prepared path no longer populated the exact-input source-validation entry. That smoke is superseded for the timing comparison. The native verification spans already showed one reference each, while the subsequent coverage trace kept resolving the reference. The focused RED reproduced the extra work with six and ten extra resolutions for two and four boundaries. With the existing full plan and source equality check restored for pure validation, coverage reused that result without retaining the prepared reference. The same 156-test command and build recorded in [task 2.2](#task-22) passed again. Fresh native verification, actual review/source reads and launch boundaries remain independent.

### Default HTTP authority races

Executed `NODE_ENV=test node --import tsx "$capture/corrected/race.mts" "$capture/race-$scenario" "$PWD" "$scenario"` on separate disposable Moon Landing copies. The named observer inserts the byte change or client abort at the selected worker span. The default production worker, readers and registration perform validation.

| Race | Observed outcome |
|---|---|
| Append a newline to a valid empty review document after initial native pacing | HTTP 200 blocked with stale production timeline and stale package upstream/approval. |
| Withdraw approval on the start of the second package validation pass | HTTP 200 blocked with missing render package approval and stale render package. |
| Change a declared subtitle member without changing its size on the start of the second package validation pass | HTTP 200 blocked with changed render package member, stale approval and stale render package. |
| Abort the HTTP client at entry into native recovery verification | Socket abort after about 17 seconds. Inspection cleanup and server shutdown completed. |
| Inject a 1,200 ms operation budget through startup | HTTP 200 blocked naming the unfinished tool and domain checks with `inspection-timeout`, the injected budget, and read-only retry. Inspection cleanup and server shutdown completed. |

Each delivered result withheld executable package authority. All five inspection cleanup spans and HTTP server closes completed. After restoring the introduced race changes, all 323 files in each copy matched the captured sample inventory. The five race workspaces were removed.

### Both default workers

The corrected runtime uses the same client command and observation conditions as the baseline with `"$capture/corrected/measure.mts"` in place of `"$capture/before/measure.mts"`. The production source diff SHA-256 captured for the run is `c3e0b76e7de160c5de33a08d1927c254e2022684e646ce71b3087130e0890c82`.

- The renderer worker gave the approved Moon Landing package and approval a successful ready response in 65,120 ms. Both fresh passes completed with one reference resolution each. Recovery verification took 9,755 ms and 6,765 ms. Final activation barriers and inspection cleanup settled, and the HTTP server closed at 65,196 ms. The package hash, approval ID and full original file inventory matched the baseline.
- Both Book of Enoch workers ran one recovery verification and resolved the complete reference once each. The renderer pass took 64,019 ms and the package-request pass took 64,090 ms. The combined Render GET returned HTTP 200 after 172,295 ms. The original missing-package, stale-storyboard and stale-storyboard-approval blockers and readable handoff discovery were preserved. Worker cleanup was observed, the server closed by 172,592 ms, and the process exited successfully. The copy still matched the 164-file baseline inventory.

The corrected runtime evidence covers reachable startup, both actual worker paths, fresh validation, typed blocked and ready responses, cleanup, and the authority races above. ICL-1/PIL-62 and ICL-4/PIL-91 remain In progress for the recorded workload comparison, temporary-copy cleanup and final integration audit in tasks 3.1–3.2.

## Section 2 checkpoint

Section 2 is verified at 6 of 8 total tasks, with 3 of 5 Phase 2 tasks complete. The remaining section has two verification tasks. Current context contains both runtime trace sets, exact workload conditions and the ownership audit. The executable capture, source revisions and preservation inventories are recoverable from the task evidence and the disposable capture directory. The working recommendation is to continue into Section 3 in the same session.

The operator chose to continue in the same session.

## Task 3.1

Verification, runtime capability. The comparison uses the [baseline](#baseline-conditions) and [corrected HTTP observations](#both-default-workers). A behavior RED would repeat an existing criterion. The trace comparison checks that HTTP and resource outcomes agree, that the ready package ID, version, hash and approval agree, and that each corrected pacing pass counted one complete resolution.

| Workload and outcome | Before | After | Elapsed reduction | Pass-scoped reference resolutions |
|---|---:|---:|---:|---|
| Book of Enoch combined workflow, HTTP 200 with typed blockers | 590,349 ms | 172,295 ms | 70.8% | Renderer 128 → 1. Package-request 128 → 1. |
| Approved Moon Landing preflight, HTTP 200 ready | 85,635 ms | 65,120 ms | 24.0% | First pass 60 → 1. Second pass 29 → 1. |

Each row is one matched before/after pair using the same project bytes, Linux ext4 storage, real default tool adapters, a 30-minute server deadline and a 32-minute HTTP client. Both Book of Enoch workers ran concurrently as part of the one Render request. Local development checks overlapped some runs, so the elapsed reductions are observations under their recorded conditions. The ready outcome and its authority are reported independently of the blocked outcome. This capture has one sample per condition.

`python3 "$capture/inventory.py" "$source" "$capture/workspace/$slug"` matched the full inventories for the two measured copies and the two candidate copies. Moon Landing matched the original 323-file inventory, and Book of Enoch matched its retained 164-file snapshot. The candidates matched 200 and 215 files respectively. All observed worker cleanup and server shutdown completed. The four temporary project copies and the five separate race copies were removed. The client, observer code, logs and final inventory records remain under the capture directory alongside the exact source diff identities. The earlier Book of Enoch snapshot is still present.

ICL-1/PIL-62 and ICL-4/PIL-91 carry this proof to task 3.2 and the final full-suite gate. The measurements add no setup or configuration obligation.

## Task 3.2

Verification of runtime reachability, configuration and source preservation. A behavior RED would repeat contracts already exercised by the focused suite and real HTTP scenarios. A regression would fail the worker and workflow acceptance tests, the pass-scoped identity/count assertions, the shell deadline tests, the launch freshness matrix or the workspace inventory comparison.

### Public and startup surface audit

| Surface | Verified contract and wiring |
|---|---|
| Startup and worker lifetimes | `src/backend/start.ts` registers the production renderer and workflow auxiliary from the same trusted inspection configuration. `production-render-runtime.ts` installs the renderer executor; `production-inspection-worker.ts` receives its effective `budgetMs`. The aggregate path uses `createProductionWorkflowAuxiliary` and `runWorkflowRead`. The parent owns subprocess discovery and renderer admission through cleanup. Both shutdown paths are awaited by the server's `preClose` hook. |
| Public HTTP and client | `src/backend/server.ts` and `src/frontend/api-client.ts` register the preflight GET, combined workflow GET, narrow package-readiness GET, project GET and existing Start mutations. `includeRender=true` selects inspection-bearing workflow reads and `packageTaskId` remains optional. Request cancellation follows the abandoned socket. Responses preserve partial typed readiness and independent outputs. |
| Budget and mounted ownership | `src/shared/render-read-budgets.ts`, `render-inspection.ts` and `bounded-workflow-reads.ts` carry the shared 1,800,000 ms budget. Discovery caps each subprocess at 5,000 ms and remaining time. `read-with-deadline.ts`, `workflow-stage-read.ts`, `App.tsx`, `use-package-action.ts` and `use-render-refresh.ts` use 1,815,000 ms for inspection-bearing observation and 1,920,000 ms for dashboard observation and its retry. Independent Narration, light entry/stage and output-only reads use 315,000 ms, 30,000 ms and 5,000 ms. Project and task scope owns publication and the narrow package retry repeats only its GET. |
| Outcomes and schema | The trusted worker input adds `budgetMs`. Existing inspection issue codes are `inspection-timeout`, `inspection-busy`, `inspection-cancelled` and `inspection-check-failed`, with `retry-readiness-check`. Stage resource states are `available`, `blocked`, `empty` and `unavailable`. Browser expiry remains `ReadDeadlineError` with local `browser-deadline` feedback. No new public DTO fields, persisted formats or enum values were introduced. |
| Pacing and currentness | Both workers use `createProductionInspectionReaders` and its real timeline runtime and boundary review reader. `paced-timeline-generation.ts` calls `verifyRecoveryPacingPlan` within each read pass. The recovery reader passes its detached source through binding and native verification. Coverage shares pure validation only after exact plan and input equality. The source and review reread and retained activation barriers still run independently. The standalone package, timeline, preview and acoustic APIs retain their signatures and perform independent verification. |
| Launch | `storyboard-renderer-service.ts` independently resolves execution input before durable enqueue, while preparing the execution view and immediately before invoking the command. Each comparison retains the exact package/member, upstream and approval authority. The distinct fresh preflight passes use `freshInspectionPass` and the final `activation-barriers` check before ready. |

### Dependency and configuration audit

No artifact declares a blocking change. Existing workflow/package, current caption and pronunciation, native audio, exact review storage and render-tool capabilities are reached by their intended callers. The remaining project deferrals PIL-6, PIL-36 and PIL-37 own separate authoring and media-intake work and are outside the consumed readiness surface.

No environment variable, credential, port, migration, storage binding, binary dependency, provider or model was added. README and [render setup](../../../../docs/render-package.md#local-render-runtime-setup) describe the pinned Node/HyperFrames setup and the existing Chrome/Chromium, FFmpeg/FFprobe and project storage prerequisites. [Phase 1 setup and runtime proof](phase-1.md#task-13) verifies named missing/unusable setup results and actual subprocess cleanup. Existing acoustic and review dependencies retain their supported local setup and typed failures. Read-only worker verification replays validated saved evidence without invoking model inference.

The public and startup wiring matches the design: one preparation per verification pass, independent worker ownership, full source/review and launch barriers, and separate ready and blocked timing. There is no design divergence.

### Subject-specific closure audit

| Checklist | ICL-1 / PIL-62 | ICL-4 / PIL-91 |
|---|---|---|
| Implemented | Shared bounds, partial outcomes, package gating and fresh launch reads | Explicit pass-local source preparation through source validation and native replay |
| Reachable | Default renderer, package inspection worker, aggregate and narrow routes, mounted client | Renderer preflight and package-request worker both reach the same recovery reader independently |
| Verified | [Worker, HTTP race and launch proof](#task-23) and [matched workload comparison](#task-31) | [Deterministic count and identity proof](#task-22) and [actual per-worker count](#both-default-workers) |
| Configuration-safe | Existing documented dependencies and actionable unavailable/retry states | Existing read-only timeline and native source dependencies, with typed stale and unsupported outcomes |
| Dependency-complete | All consumed readiness and current-authority operations reachable | Saved review, numeric source, native evidence, approval and package-member checks retained |
| Current proof | Fresh 30-minute default observations and 30-case launch matrix | Both real workload outcomes, same exact evidence snapshots and unchanged preserved project files |

ICL-2/PIL-64 and ICL-3/PIL-90 still agree with their archived records and [Phase 1 closure](phase-1.md#task-13-subject-specific-closure). The current check cross-links all four local records to the project ledger.

`npm test -- tests/29_add-natural-scene-pauses tests/32_resolve-numeric-acoustic-references tests/34_render-readiness-timeout tests/35_improve-acoustic-boundary-recovery tests/39_recover-render-tracking-across-tabs/terminal-reconciliation.frontend.test.tsx tests/42_bound-workflow-reads-and-preserve-timeout-context tests/46_open-project-before-readiness-checks tests/47_improve-render-readiness-verification --maxWorkers=2` passed 2,058 tests across 96 files in 204 seconds with loopback and child-process execution available. `npm run build && openspec validate improve-render-readiness-verification --strict && git diff --check` passed.

The checklist above supports closing ICL-1/PIL-62 and ICL-4/PIL-91. The whole-change result is recorded in the [final gate](#final-gate).

## Pending full-suite check

State: resolved. The operator reported that both the full suite and the build passed. See the [final gate](#final-gate).

- Change and branch: `improve-render-readiness-verification`. Schema: `spec-driven`. All 8 tasks are checked. The resume point is the whole-change final gate after the suite and build report.
- Run from `/home/miika/GitHub/video_creator` with Node 22 or newer and local loopback and child-process execution available. No environment overrides or opt-in test switches are required.
- Run `npm test -- --maxWorkers=2`. After it passes, run the carried build check `npm run build`. Report each pass/fail result and any available counts, with relevant output for any failure.
- HEAD: `303c0e668aea32590e224186239747dc2c033abd`.
- Tracked test-affecting diff SHA-256: `c3e0b76e7de160c5de33a08d1927c254e2022684e646ce71b3087130e0890c82` from `git diff --binary HEAD -- src tests package.json package-lock.json tsconfig.json vite.config.ts vitest.config.ts .nvmrc scripts | sha256sum`.
- Untracked test SHA-256 in `tests/47_improve-render-readiness-verification/`:
  - `__snapshots__/pacing-verification.test.ts.snap`: `907861e4455fbc22b8fa8b659111f413919dee118f39dc17b5c4ccdeb894673f`
  - `fixtures/refined-recovery.ts`: `873a38e763ecd1b9d9d447f0be4e9b15c620a21adc59a047db75c00b0d65bc48`
  - `pacing-verification.test.ts`: `56094c67123ab3b9afa46940c544e236a82a39b1af37ffac761e97900e729530`

The focused type check preceded this request. The final gate uses the separately reported build after the full suite.

## Final gate

The operator confirmed that `npm test -- --maxWorkers=2` and the subsequent `npm run build` passed. The report gave pass status without counts. The branch, HEAD, tracked test-affecting diff and three untracked test digests matched the [recorded inputs](#pending-full-suite-check). OpenSpec reported `all_done` with 8 of 8 tasks checked. Agent-run `openspec validate improve-render-readiness-verification --strict` and `git diff --check` passed.

- Rechecked the whole-change source diff, default startup, renderer and package-request worker registration, server routes, mounted read deadlines, tool discovery and independent launch checks. The [Phase 1 contract audit](phase-1.md#public-surfaces-and-integration-audit) and [Phase 2 public-surface audit](#public-and-startup-surface-audit) agree with the verified checkout. The detached preparation and exact-source validation remain internal, and the final review/source and activation checks are still independent.
- Rechecked the [dependency and configuration audit](#dependency-and-configuration-audit) against current startup, routes and setup. There are no declared blocking changes or new setup obligations. The named tool, storage and inspection recovery paths have focused tests and runtime proof. The project-wide deferrals PIL-6, PIL-36 and PIL-37 retain their existing graceful behavior and owners or triggers. This change consumes none of them.
- Matched ICL-1 through ICL-4 to archived PIL-62, PIL-64, PIL-90 and PIL-91. Their statuses and reciprocal links agree. The [Phase 1 checklist](phase-1.md#task-13-subject-specific-closure) and [Phase 2 checklist](#subject-specific-closure-audit) record scenario-level closure for each. The project index contains 88 Closed and 3 Deferred records. The change has 4 Closed records and no unresolved integration obligations.
- Rechecked all nine disposable-copy inventory reports. The timing and race workspaces were removed after verification. Preserved evidence includes the [ready and blocked comparison](#task-31), the [authority and cancellation races](#default-http-authority-races), and the [Phase 1 handoff history](phase-1.md#superseded-handoff-phase-1).
