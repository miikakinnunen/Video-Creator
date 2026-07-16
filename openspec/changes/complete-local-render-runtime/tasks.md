<!-- PHASE-PLAN sections=7 tasks=32 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Durable attempt model (Sections 1–2 · heavy · 10 tasks)
  · Section 1: Durable Attempt Contracts and Repository (5 tasks, heavy)
  · Section 2: Asynchronous Renderer Lifecycle and Recovery (5 tasks, heavy)

Phase 2 — Production package execution (Sections 3–4 · heavy · 10 tasks)
  · Section 3: Production Render-Package and Upstream Adapters (5 tasks, heavy)
  · Section 4: Local Tool Execution and Output Integrity (5 tasks, heavy)

Phase 3 — Startup and operator reachability (Sections 5–7 · heavy · 12 tasks)
  · Section 5: Runtime Composition Root and Backend Reachability (4 tasks, heavy)
  · Section 6: Render and Outputs Operator State (4 tasks, medium)
  · Section 7: Runtime Setup, Integration Proof, and Closure (4 tasks, medium)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion; the repository-backed renderer lifecycle is a complete injectable contract before production package, tool, and media adapters are introduced.
- Phase 2 → Phase 3: Moderate cohesion; fully tested production adapters form a stable handoff before default startup, HTTP/UI reachability, optional real smoke, and closure work consume them.

Why not an even split:
- Sections 1–2 and 3–4 each form strongly cohesive behavior families, while startup and operator integration must follow both; splitting by task count would separate contracts from their direct implementations or wire partially proven adapters.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Track this change's runtime wiring, external dependencies, configuration
> obligations, and links to project-level PIL records.

#### ICL-1: Production package and renderer construction must reach default local startup

Status: Open
Project row: PIL-15
Source: Issues 11–13, proposal runtime scope, and reopened render-package lifecycle deferral
Needed by: —
Required closure:
- Construct all package, approval, upstream, attempt, scheduler, execution, inspection, promotion, registration, and renderer adapters through a production runtime factory.
- Inject the resulting renderer from `createLocalShellServerDependencies` and prove default backend routes no longer return `renderer-unavailable`.
- Preserve explicitly injected missing-renderer behavior for focused tests and alternate shells.
Verification:
- Tasks 3.1–5.3 startup/package adapter suites and disposable-workspace backend preflight/Start/status/log integration.
- Phase 2 boundary evidence: the four production tool/execution/inspection/promotion suites passed 4 files / 19 tests; full `npm test` passed 187 files / 602 tests and `npm run build` passed. Task 5.1 remains the exact runtime-composition owner.

#### ICL-2: Local render tools and configuration must fail actionably and be discoverable

Status: In progress
Project row: PIL-15
Source: External dependency and configuration audit
Needed by: —
Required closure:
- Resolve the repository-installed HyperFrames CLI and detect its path/version without a silent global fallback.
- Detect Chrome/browser support, FFmpeg, FFprobe, and disk capacity at preflight/first use with typed remediation.
- Document clean-machine setup, configuration constants or overrides, opt-in smoke use, and recovery in README or a linked renderer-runtime guide.
Verification:
- Tasks 4.1–4.4 adapter tests, Task 5.4 opt-in smoke evidence when prerequisites exist, and Task 7.1 documentation inspection.
- Phase 2 adapter evidence: repository-only HyperFrames resolution, rejected binary/disk probes, Chrome/FFmpeg/FFprobe diagnostics, isolated no-shell execution, process-tree cleanup, and FFprobe integrity checks passed in the 4-file / 19-test adapter gate. Discoverable setup and real-tool smoke remain Tasks 7.1 and 5.4, so this record remains `In progress`.

#### ICL-3: Unconsumed render-package operator operations remain explicitly future-owned

Status: Open
Project row: PIL-17
Source: Dependency-surface audit of render-package lifecycle and agent-handoff public operations
Needed by: `surface-production-workflow-and-quality` from Issue 14
Required closure:
- Consume package readiness, current approval, and approved execution input in this runtime while leaving request creation, import/rerun recovery, preview, and explicit package approval UI outside it.
- Keep the existing scriptable package/handoff entrypoints documented and reachable and keep missing operator UI explicit.
- Convert PIL-17 and this record to `Deferred` during apply only after graceful absence and named ownership are verified.
Verification:
- Task 6.4 frontend boundary tests, existing package/handoff command tests, and Task 7.3 dependency/public-surface audit.

#### ICL-4: Runtime integrity must not overstate publish-candidate quality

Status: Open
Project row: PIL-18
Source: Issue 12 integrity acceptance, Issue 14 boundary, and dependency-surface scope audit
Needed by: `surface-production-workflow-and-quality` from Issue 14
Required closure:
- Require video stream, audio stream, and duration integrity before promotion while labeling the result as a technical/successful render.
- Keep perceptual checks, representative review frames, caption readability/safe-area policy, loudness limits, attribution report, and publish-candidate thresholds explicitly future-owned.
- Convert PIL-18 and this record to `Deferred` during apply only after UI/documentation labeling and the optional smoke boundary are verified.
Verification:
- Tasks 4.4–4.5 integrity tests, Task 5.4 smoke boundary, Task 6.4 UI tests, and Task 7.1 documentation inspection.
- Phase 2 minimum-integrity evidence: FFprobe and promotion suites passed 2 files / 12 tests, proving video/audio/duration gating, durable inspection evidence, active-pointer-last registration, and previous-success preservation. Honest UI/documentation labeling and optional smoke remain Phase 3 owners.

#### ICL-5: Durable renderer operations must remain reachable through public boundaries

Status: In progress
Project row: none
Source: Modified storyboard-renderer-output scriptability requirement and public-surface audit
Needed by: —
Required closure:
- Root-export durable attempt contracts and expose asynchronous Start, status, logs, output discovery, and interrupted-attempt recovery through the established renderer command/service boundary.
- Verify callers can exercise the state machine and repository without private persistence paths or a browser.
Verification:
- Tasks 1.2, 2.5, and 7.3 public-export, renderer-command, and layout-hiding tests plus TypeScript build.
- Phase 1 service/command evidence: `npm test -- tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle/renderer-package-start.test.ts tests/15_render-package-handoff-lifecycle/render-package-representative-lifecycle.test.ts tests/17_complete-local-render-runtime` passed 18 files / 56 tests; `npm run build` passed. Durable service and command boundaries are verified, while default-startup reachability remains owned by Tasks 5.1–5.3 and the final public-surface audit remains Task 7.3.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Durable Attempt Contracts and Repository

- [x] 1.1 Add TDD fixtures for queued-through-terminal attempt states, package evidence, chronological logs, malformed records, previous successful outputs, and interrupted-attempt restart state.
- [x] 1.2 Extend the public renderer contracts with the durable lifecycle states, last-stage and recovery evidence, stream/duration inspection metadata, active-attempt conflict result, repository boundary, and scheduler boundary while preserving layout-free callers.
- [x] 1.3 Implement project-local attempt persistence with isolated attempt directories, atomic state/index writes, append-only chronological logs, and current-first attempt reads.
- [x] 1.4 Implement durable successful-output discovery from workspace registrations and attempt evidence so failed retries and backend restarts retain the previous successful video and subtitle references.
- [x] 1.5 Add corruption, partial-write, and ordering tests proving invalid attempt state returns typed recovery, prior successful output remains readable, and internal paths do not escape public results.

<!-- MID-PHASE-HANDOFF:1 -->
### ↳ Phase 1 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Trigger:** Section 1 completed · recommendation: handoff because the current context is approximately 200K/250K after one compaction and Section 2 is the heavier concurrency/service-integration section · user chose: handoff
**Boundary assessment:** The current session loaded the full change artifacts, ledger protocols, renderer contracts, filesystem adapters, and five task cycles; Section 2 has five heavy behavior tasks spanning scheduling, monotonic state, leases, launch-seam revalidation, restart recovery, retries, and command compatibility; handoff loss is low because contracts, public surfaces, exact checks, ledger dispositions, and next task are durable and unambiguous.
**Progress:** 5/32 overall · Phase 1: 5/10
**Completed section:** Section 1 — Durable Attempt Contracts and Repository
**Next section:** Section 2 — Asynchronous Renderer Lifecycle and Recovery
**Last completed task:** 1.5 Add corruption, partial-write, and ordering tests proving typed recovery, previous-success preservation, and layout hiding.
**Next task:** 2.1 Add service-level RED tests for prompt queued Start responses, monotonic preparing/rendering/inspecting/promoting transitions, one active attempt per project, terminal failure, and separate exact-package retries.
**Test directory:** tests/17_complete-local-render-runtime/

**Focused verification:**
- `npm test -- tests/17_complete-local-render-runtime tests/10_storyboard-renderer-output/renderer-public-exports.test.ts tests/10_storyboard-renderer-output/renderer-output-discovery.test.ts` → passed 6 files / 17 tests.
- `npm run build` → TypeScript build passed.
- `git diff --check` → passed with no whitespace errors.

**RED/GREEN evidence since previous handoff:**
- 1.1: Mechanical fixture task; focused fixture specification passed 1 file / 3 tests and build passed.
- 1.2: Contract task; root-export/fixture verification passed 2 files / 4 tests and build passed.
- 1.3: RED public factory was absent (`createProjectLocalRenderAttemptRepository is not a function`); GREEN repository suite passed 1 file / 3 tests and build passed.
- 1.4: RED public discovery boundary was absent (`createDurableRenderOutputDiscovery is not a function`); GREEN discovery suite passed 1 file / 2 tests and build passed.
- 1.5: RED partial state returned `none` and `resolvedProjectPath` leaked; GREEN consolidated recovery/repository/discovery/layout suite passed 5 files / 16 tests, then the section check passed 6 files / 17 tests.

**Changed public surfaces and carried decisions:**
- `src/render/index.ts`: schema v1 durable lifecycle includes queued/preparing/rendering/inspecting/promoting and terminal succeeded/failed/cancelled states while retaining legacy-compatible states; attempt summaries carry queued/last-stage, owner, recovery, inspection, and successful-output evidence.
- `src/render/render-attempt-repository.ts`: deep repository and deterministic scheduler seams own attempt creation, current-first reads, claims, guarded transitions, logs, and scheduled attempt identity.
- `src/render/project-local-render-attempt-repository.ts`: project-local adapter owns atomic state/index replacement, append-only attempt logs, typed corrupt/partial recovery, active-attempt conflict, and path sanitization.
- `src/render/durable-render-output-discovery.ts`: output discovery requires both workspace registration and durable success evidence; failed retries cannot erase prior registered success.
- `src/render/storyboard-renderer-service.ts`: package member evidence strips private resolved paths before reaching public attempt results.
- `src/index.ts`: all durable attempt, repository, scheduler, adapter, and discovery contracts/factories are root-exported.
- Carried interface decision: Section 2 injects `RenderAttemptRepository` and `RenderAttemptScheduler`; Start returns a durable queued attempt promptly, duplicate Start returns `active-attempt`, and workers alone advance execution states.

**Required artifacts and evidence:**
- `openspec/changes/complete-local-render-runtime/proposal.md`, `design.md`, and both complete capability specs: authoritative lifecycle, restart, exact-package, and scriptability requirements.
- `openspec/changes/complete-local-render-runtime/tasks.md`: phase plan, this handoff, and ICL-1 through ICL-5.
- `src/render/index.ts`, `src/render/render-attempt-repository.ts`, `src/render/project-local-render-attempt-repository.ts`, and `src/render/durable-render-output-discovery.ts`: approved contracts and completed Section 1 behavior.
- `src/render/storyboard-renderer-service.ts`: Section 2 refactor target; it still owns process-local maps and synchronous execution.
- `tests/17_complete-local-render-runtime/` and `tests/10_storyboard-renderer-output/fixtures/render-fixtures.ts`: stable phase test directory and existing service dependency fixtures.

**Integration ledger state:** Project index: 3 Open, 1 Deferred, 14 Closed; change-local: 4 Open, 1 In progress. PIL-15/ICL-1 remains Open for Phase 3 production construction; PIL-17/ICL-3 and PIL-18/ICL-4 remain Open until Phase 3 proves graceful named deferral; ICL-2 remains Open for Phase 2/3 tool/configuration closure; ICL-5 is In progress with verified durable boundaries and is carried to Tasks 2.2, 2.5, and 7.3.
**Unresolved obligations:**
- Replace `createStoryboardRendererService` process-local maps and synchronous Start path with the injected repository/scheduler in Task 2.2.
- Prove worker claim/lease, launch-seam exact-package revalidation, and failure-before-command in Task 2.3.
- Prove ownerless non-terminal reconciliation and exact-package retry guidance in Task 2.4.
- Prove duplicate Start, restart, failed retry after success, command reachability, and no legacy composition fallback in Task 2.5.
- Runtime startup construction, external tools/configuration, operator-boundary deferrals, and publish-quality labeling remain owned by later phases as recorded above.

**Resume:** Clear context → `/opsx:apply complete-local-render-runtime`
<!-- END-MID-PHASE-HANDOFF:1 -->

## 2. Asynchronous Renderer Lifecycle and Recovery

- [x] 2.1 Add service-level RED tests for prompt queued Start responses, monotonic preparing/rendering/inspecting/promoting transitions, one active attempt per project, terminal failure, and separate exact-package retries.
- [x] 2.2 Refactor `createStoryboardRendererService` to use the injected attempt repository instead of process-local maps and to enqueue durable work through an injected deterministic scheduler.
- [x] 2.3 Implement worker claim/lease semantics, execution-input revalidation at the launch seam, exact approved-package invocation, and failure-before-command behavior for stale package, approval, or member identity.
- [x] 2.4 Implement startup/first-read reconciliation that marks ownerless non-terminal attempts failed at their last stage, preserves logs and temporary evidence, and returns exact-package retry guidance without promotion.
- [x] 2.5 Add duplicate-start, restart, failed-retry-after-success, and no-legacy-composition-fallback tests through the public renderer and command entrypoints.

<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–2 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 579 tests passing · build clean · branch: complete-local-render-runtime
**Build check:** `npm run build`
**Test directory:** tests/17_complete-local-render-runtime/

**Decisions carried forward:**
- `src/render/index.ts`: persisted schema remains `renderSchemaVersion = 1`; active states are exactly `queued`, `preparing`, `rendering`, `inspecting`, and `promoting`, with `succeeded`, `failed`, and `cancelled` terminal states. Durable attempt summaries own package, runtime-owner, last-stage, issue/warning, recovery, inspection, and successful-output evidence.
- `src/render/render-attempt-repository.ts`: `RenderAttemptRepository` is the only attempt/status/log mutation boundary; `RenderAttemptScheduler.schedule` accepts durable project/attempt identity and a background worker callback.
- `src/render/project-local-render-attempt-repository.ts`: private persistence remains under the exact `artifacts/render/attempts` root with `state.json`, `logs.jsonl`, and `index.json`; create and claim mutations are serialized per project and public reads sanitize resolved member paths.
- `src/render/storyboard-renderer-service.ts`: `StoryboardRendererServiceDependencies` requires `attemptRepository`, `attemptScheduler`, and stable `runtimeOwner`; production may inject workspace-aware `outputDiscovery`. Start returns a durable queued attempt, workers alone claim and advance it, and launch revalidates package root, package/approval identity, render settings, entrypoint, and every member identity.

**Patterns established:**
- Keep Start request work limited to preflight, durable create, and schedule; worker stages use guarded repository transitions and append-only logs, while tests drain an injected scheduler without sleeps.
- Treat an ownerless or foreign-owned active attempt as interrupted on the first project read/start, preserve its prior logs, and fail it with `retry-exact-package` guidance rather than promoting or resuming it.
- Execute the approved package entrypoint directly; `compositionWorkspace` remains compatibility-only and must not become a production fallback.

**Approved contract sketches used by later phases:**
- `RenderAttemptRepository` + `RenderAttemptScheduler` + `RenderRuntimeOwnerEvidence` form the persistence/worker seam that Phase 2 production adapters implement and Phase 3 runtime composition injects.
- `StartRenderResult` distinguishes `started` queued attempts, `active-attempt`, and pre-mutation `blocked`; status/log/output reads reconstruct state from durable repositories without exposing renderer paths.
- `RenderAttemptSummary.blockingIssues`, `.warnings`, `.lastStage`, `.recovery`, and `.successfulOutputs` are persisted caller-facing evidence consumed by later backend/UI phases.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 3–4 — Production Render-Package and Upstream Adapters; Local Tool Execution and Output Integrity
**Focused checks for next phase:**
- `npm test -- tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime` — verifies the immutable package lifecycle, durable renderer contract, restart behavior, and new production adapter integration efficiently.
**Integration closure status:** Project index: 3 Open, 1 Deferred, 14 Closed; change-local: 4 Open, 1 In progress. PIL-15/ICL-1 remains Open for Phase 2 adapter construction and Phase 3 startup reachability; ICL-2 remains Open for Phase 2 tool/configuration adapters and Phase 3 documentation/smoke; PIL-17/ICL-3 and PIL-18/ICL-4 remain Open until Phase 3 verifies graceful future-owned boundaries; ICL-5 remains In progress with Phase 1 durable service/command evidence and exact closure owners in Tasks 5.1–5.3 and 7.3.
**Resume:** Clear context → `/opsx:apply complete-local-render-runtime`
<!-- END-PHASE-HANDOFF:1 -->

## 3. Production Render-Package and Upstream Adapters

- [x] 3.1 Add startup-focused tests for production render-package persistence, project location, member inspection, upstream-currentness, approval reads, and approved execution-input resolution over a disposable workspace.
- [x] 3.2 Implement production current-upstream readers for storyboard approval, canonical production timeline, narration/audio, captions, visual materialization, asset registry, and their exact version/hash identities by composing existing public services.
- [x] 3.3 Construct the node member inspector/validator, render-package input reader, persistence, workspace registration, approval adapter, and `RenderPackageService` without exposing private package paths.
- [x] 3.4 Implement renderer-facing package readiness, package approval, and execution-input adapters that preserve member-specific and upstream-specific recovery evidence.
- [x] 3.5 Add current, stale-upstream, changed-member, missing-approval, and successor-package integration tests proving production adapters agree on one executable package identity.

<!-- MID-PHASE-HANDOFF:2 -->
### ↳ Phase 2 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Trigger:** Section 3 completed · recommendation: handoff because the session loaded the complete change artifacts, ledger protocols, Phase 1 evidence, production package/service surfaces, and five task cycles before the heavier external-tool/process/media section · user chose: handoff
**Boundary assessment:** No platform context meter was available; current load includes the full proposal/design/specs, resume cross-check, integration schema/audits, production workspace/approval/timeline/narration/materialization/asset/package contracts, and corrected command evidence. Section 4 has five heavy behavior tasks spanning repository-local tool resolution, external binary/version/disk diagnostics, spawned-process ownership and shutdown cleanup, FFprobe stream/duration integrity, and failure-safe promotion/registration. Handoff recoverability is high because the approved interfaces, exact public factories, focused commands, test directory, ledger owners, and next task are durable; reorientation loss is lower than carrying the current load into new process/media seams.
**Progress:** 15/32 overall · Phase 2: 5/10
**Completed section:** Section 3 — Production Render-Package and Upstream Adapters
**Next section:** Section 4 — Local Tool Execution and Output Integrity
**Last completed task:** 3.5 Add current, stale-upstream, changed-member, missing-approval, and successor-package integration tests proving one executable package identity.
**Next task:** 4.1 Add adapter contract tests for repository-local HyperFrames resolution, browser/Chrome discovery, FFmpeg/FFprobe version checks, disk thresholds, missing-tool remediation, and command argument safety.
**Test directory:** tests/17_complete-local-render-runtime/

**Focused verification:**
- `npm test -- tests/17_complete-local-render-runtime/production-render-package-adapters.test.ts tests/17_complete-local-render-runtime/production-render-package-upstream-reader.test.ts tests/17_complete-local-render-runtime/production-renderer-package-adapters.test.ts` → passed 3 files / 5 tests.
- `npm run build` → TypeScript build passed.
- `git diff --check` → passed with no whitespace errors.
- Section integration evidence: `npm test -- tests/17_complete-local-render-runtime/production-render-package-adapters.test.ts tests/17_complete-local-render-runtime/production-render-package-upstream-reader.test.ts tests/17_complete-local-render-runtime/production-renderer-package-adapters.test.ts tests/15_render-package-handoff-lifecycle` → passed 25 files / 100 tests.

**RED/GREEN evidence since previous handoff:**
- 3.1: RED public startup suite failed because `createProductionRenderPackageAdapters` did not exist; the durable specification covers disposable-workspace persistence, project location, member inspection, currentness, approval, execution input, and path hiding.
- 3.2: RED upstream-reader suite failed 2/2 because `createProductionRenderPackageUpstreamReader` did not exist; GREEN passed 1 file / 2 tests plus build after exact current identity and typed missing-upstream mapping were implemented.
- 3.3: The Task 3.1 factory RED became GREEN; the package factory/upstream suites passed 2 files / 3 tests plus build, with real workspace registration and self-cleaning `/tmp` workspaces.
- 3.4: RED renderer-adapter suite failed 2/2 because `createProductionRendererPackageAdapters` did not exist; GREEN Section 3 focused suites passed 3 files / 5 tests plus build.
- 3.5: Follow-on acceptance scenarios already passed through the completed coherent behavior cycle after correcting the assertion to the established `upstream` issue field; the section integration check passed 25 files / 100 tests plus build.

**Changed public surfaces and carried decisions:**
- `src/render-package/production-upstream-reader.ts`: `createProductionRenderPackageUpstreamReader` composes current public workspace, canonical-timeline, visual-materialization, and asset-registry reads into the exact six-part package identity; workspace registrations supply artifact ID/version/hash while public services prove currentness.
- `src/render-package/production-render-package-adapters.ts`: `createProductionRenderPackageAdapters` owns production project location, node member validation, immutable package persistence, active workspace registration/restore, package-approval adaptation, and `RenderPackageService`; deterministic upstream override is test-only.
- `src/render/production-renderer-package-adapters.ts`: `createProductionRendererPackageAdapters` delegates readiness/approval, preserves package-specific recovery evidence, and resolves the internal worker's absolute immutable package root plus package-root-relative entrypoint.
- `src/index.ts`: all three production factories are root-exported.
- Carried interface decision: Section 4 adds deep tool/process/inspection/promotion adapters with injected executable/environment/process/disk/clock/shutdown seams; command execution uses argument arrays, inspection returns the existing durable stream/duration evidence, and promotion publishes the active registration last.

**Required artifacts and evidence:**
- `openspec/changes/complete-local-render-runtime/proposal.md`, `design.md`, and both complete capability specs: authoritative exact-package, tool diagnostics, output integrity, previous-success preservation, and startup requirements.
- `openspec/changes/complete-local-render-runtime/tasks.md`: phase plan, ICL-1 through ICL-5, Phase 1 handoff, and this Section 3 handoff.
- `src/render/storyboard-renderer-service.ts`, `src/render/index.ts`, and `src/render/render-attempt-repository.ts`: Section 4 adapter contracts, durable inspection schema, worker stages, logs, and ownership seam.
- `src/render-package/production-render-package-adapters.ts`, `src/render-package/production-upstream-reader.ts`, and `src/render/production-renderer-package-adapters.ts`: verified production package inputs Section 4 execution must consume without rewriting.
- `tests/17_complete-local-render-runtime/`: stable phase test directory; the three production adapter suites are the Section 3 regression surface.

**Integration ledger state:** Project index: 3 Open, 1 Deferred, 14 Closed; change-local: 4 Open, 1 In progress. PIL-15/ICL-1 remains Open with verified production package boundaries but unfinished local execution and Phase 3 startup reachability. ICL-2 remains Open and is the primary Section 4 owner for HyperFrames/browser/FFmpeg/FFprobe/disk diagnostics and graceful configuration failure. PIL-17/ICL-3 and PIL-18/ICL-4 remain Open for Phase 3 operator-boundary and honest quality-label proof. ICL-5 remains In progress with durable command/package boundaries verified and startup/final public-surface closure still owned by Tasks 5.1–5.3 and 7.3.
**Unresolved obligations:**
- Prove repository-local HyperFrames, browser/Chrome, FFmpeg, FFprobe, disk threshold, remediation, and argument-safety contracts in Task 4.1, then implement them in Task 4.2.
- Implement isolated attempt workspaces, non-shell process execution, chronological output, runtime ownership metadata, and normal-shutdown cleanup in Task 4.3.
- Implement FFprobe-backed nonempty/video/audio/duration inspection and persist complete stream/duration evidence in Task 4.4.
- Implement failure-safe promotion, workspace registration, active-pointer-last publication, subtitle association, and previous-success preservation in Task 4.5.
- Run the Phase 2 external dependency/configuration resweep and phase gate only after Section 4 is complete; default startup remains Phase 3.

**Resume:** Clear context → `/opsx:apply complete-local-render-runtime`
<!-- END-MID-PHASE-HANDOFF:2 -->

## 4. Local Tool Execution and Output Integrity

- [x] 4.1 Add adapter contract tests for repository-local HyperFrames resolution, browser/Chrome discovery, FFmpeg/FFprobe version checks, disk thresholds, missing-tool remediation, and command argument safety.
- [x] 4.2 Implement actionable tool checkers that report resolved path/version/availability and resolve HyperFrames from the repository-installed package without silently falling back to a global binary.
- [x] 4.3 Implement isolated attempt workspace creation, non-shell-interpolated process execution with captured chronological output, runtime ownership metadata, and normal-shutdown child cleanup.
- [x] 4.4 Implement FFprobe-backed temporary-output inspection that records streams and measured duration and blocks unreadable, empty, silent, video-less, or duration-drifted output.
- [x] 4.5 Implement successful output promotion and workspace registration with active-pointer-last behavior, subtitle association, failure preservation, and tests proving previous success survives execution, inspection, registration, or promotion failure.

<!-- PHASE-HANDOFF:2 -->
### ↳ Phase 2 Handoff — Sections 3–4 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 602 tests passing · build clean · branch: complete-local-render-runtime
**Build check:** `npm run build`
**Test directory:** tests/17_complete-local-render-runtime/

**Decisions carried forward:**
- `src/render/production-render-tool-adapters.ts`: `createProductionRenderToolAdapters` resolves HyperFrames only from `<repositoryRoot>/node_modules/hyperframes` package/bin metadata; Chrome/browser, FFmpeg, FFprobe, and disk checks return typed path/version/capacity evidence or actionable unavailable issues, and `createHyperframesRenderCommand` owns the non-interpolated render argument vector.
- `src/render/node-render-execution-adapters.ts`: `createNodeRenderExecutionAdapters` owns absolute project-local attempt paths under `artifacts/render/attempts/<attemptId>/`, detached `shell: false` process execution, chronological stdout/stderr chunks, runtime/child ownership, and normal-shutdown process-group cleanup.
- `src/render/ffprobe-render-output-inspector.ts`: `createFfprobeRenderOutputInspector` requires a contained readable nonempty file, video and audio streams, and duration within the supplied tolerance; passing evidence uses `RenderOutputInspectionMetadata` and is persisted before promotion.
- `src/render/production-render-output-promoter.ts` and `src/render/storyboard-renderer-service.ts`: successful video bytes are copy/rename promoted to `artifacts/render/outputs/<attemptId>.mp4`; SRT/VTT registrations precede the stable `render-video-current` active pointer, and rejected registration fails the attempt without replacing previous success.
- `src/render-package/index.ts`: production execution inputs carry optional `storyboardIdentity`; the production package service supplies it so promoted outputs retain the exact package-bound storyboard version/hash while compatibility fixtures may fall back to the current storyboard reader.

**Patterns established:**
- Keep filesystem/process/media mechanics behind injected deep adapters; production startup composes them, while deterministic tests inject version runners, project lookup, spawn, disk, clock, and shutdown boundaries.
- Treat technical media integrity as video+audio+duration evidence only; do not label it publish-candidate quality.
- Publish supporting registrations before the stable active-video pointer and treat every non-`registered` workspace result as a failed attempt.

**Approved contract sketches used by later phases:**
- Phase 3 composes `createProductionRenderPackageAdapters`, `createProductionRendererPackageAdapters`, `createProjectLocalRenderAttemptRepository`, `createProductionRenderToolAdapters`, `createNodeRenderExecutionAdapters`, `createFfprobeRenderOutputInspector`, `createProductionRenderOutputPromoter`, and `createDurableRenderOutputDiscovery` into one production renderer factory.
- The production command path must use the HyperFrames `resolvedPath` from the repository tool adapter with `createHyperframesRenderCommand`; it must not restore the service's compatibility-only global `hyperframes` command behavior.
- `RenderAttemptWorkspace` paths are resolved internal paths; public status/log/output contracts remain layout-free.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 5–7 — Runtime Composition Root and Backend Reachability; Render and Outputs Operator State; Runtime Setup, Integration Proof, and Closure
**Focused checks for next phase:**
- `npm test -- tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime tests/08_local-frontend-backend-shell/server.test.ts` — verifies package identity, production adapters, durable execution, and backend renderer reachability efficiently.
**Integration closure status:** Project index: 3 Open, 1 Deferred, 14 Closed; change-local: 3 Open, 2 In progress. PIL-15/ICL-1 remains Open for Tasks 5.1–5.3 default-startup composition; ICL-2 remains In progress for Tasks 5.4/7.1 real smoke and discoverable setup; PIL-17/ICL-3 and PIL-18/ICL-4 remain Open for Phase 3 graceful future-owned boundary proof; ICL-5 remains In progress for startup and final public-surface closure.
**Resume:** Clear context → `/opsx:apply complete-local-render-runtime`
<!-- END-PHASE-HANDOFF:2 -->

## 5. Runtime Composition Root and Backend Reachability

- [ ] 5.1 Introduce a production render-runtime factory that composes package, approval, timeline, asset, repository, scheduler, tool, execution, inspection, promotion, and renderer dependencies with deterministic overrides for tests.
- [ ] 5.2 Wire the runtime factory into `createLocalShellServerDependencies` so default startup returns a real renderer while explicitly injected renderer absence retains typed unavailable behavior.
- [ ] 5.3 Add backend integration tests proving default local startup serves real preflight, enqueues an approved package through Start render, exposes polled durable state/logs, and reports missing tools as actionable blocked state instead of HTTP 503.
- [ ] 5.4 Add an opt-in real local smoke command or test that executes a short approved package with the pinned HyperFrames/browser/FFmpeg toolchain and verifies audio/video streams and duration without becoming a publish-candidate quality gate.

## 6. Render and Outputs Operator State

- [ ] 6.1 Add shared-contract and backend route tests for an aggregate render-stage read model whose preflight, attempt, logs, and outputs independently represent available, blocked, empty, and unavailable states.
- [ ] 6.2 Implement the aggregate backend read route using independent subreads while retaining the focused renderer routes and separate Start mutation for scriptable compatibility.
- [ ] 6.3 Update the frontend client and Render tab to consume partial state, poll non-terminal attempts, display typed stage/progress/failure/retry guidance, keep raw diagnostics in expandable logs, and never render raw `ShellApiError` JSON.
- [ ] 6.4 Update Outputs and Render workflow tests to prove a failed subread preserves sibling data, a failed retry retains previous success, polling reaches terminal state, and package request/import/preview/approval controls remain outside this change.

## 7. Runtime Setup, Integration Proof, and Closure

- [ ] 7.1 Document clean-machine renderer prerequisites, repository-pinned HyperFrames resolution, Chrome/browser and FFmpeg/FFprobe diagnostics, disk configuration, optional smoke invocation, and interrupted-attempt recovery.
- [ ] 7.2 Run focused package/renderer/backend/frontend tests and a disposable-workspace restart-recovery integration flow, then run the full test suite, TypeScript build, strict OpenSpec validation, and diff hygiene checks.
- [ ] 7.3 Re-run dependency-surface, public-entrypoint, and external dependency/configuration audits; close or explicitly defer every project and change-local integration obligation with verification evidence.
- [ ] 7.4 After verified implementation, update Issues 11–13 status and resolution evidence without claiming Issue 14 operator workflow or publish-candidate quality work.
