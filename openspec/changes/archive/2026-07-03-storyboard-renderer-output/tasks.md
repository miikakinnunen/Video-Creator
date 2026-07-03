<!-- PHASE-PLAN sections=7 tasks=34 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Renderer Contracts and Preflight (Sections 1–3 · heavy · 16 tasks)
  · Section 1: Renderer Module Foundation (5 tasks, medium)
  · Section 2: Timeline Validation and Composition Planning (5 tasks, heavy)
  · Section 3: Render Preflight Integration (6 tasks, heavy)

Phase 2 — Render Attempts and Output Persistence (Sections 4–5 · heavy · 10 tasks)
  · Section 4: Local Render Execution and Attempt Preservation (6 tasks, heavy)
  · Section 5: Output Registration and Discovery (4 tasks, medium)

Phase 3 — Shell Integration and Verification (Sections 6–7 · medium · 8 tasks)
  · Section 6: Backend and Frontend Shell Integration (6 tasks, medium)
  · Section 7: End-to-End Verification and Documentation (2 tasks, light)

Boundary reasoning:
- Phase 1 -> Phase 2: Moderate cohesion; Phase 2 consumes the validated timeline and preflight contracts, and a handoff can capture the exact DTOs, generated composition workspace shape, and CLI executor boundary before implementing attempt mutation and file promotion.
- Phase 2 -> Phase 3: Weak cohesion; the shell only needs stable renderer service methods and can be integrated after render persistence and discovery are working.

Why not an even split:
- Splitting by equal task count would separate timeline validation from preflight even though they form the renderer's public contract, and would mix output persistence with UI work before the service behavior is stable.
<!-- END-PHASE-PLAN -->

## 1. Renderer Module Foundation

- [x] 1.1 Add `src/render` module structure with public exports, render model types, service skeleton, and injectable clock/filesystem/tool dependencies.
- [x] 1.2 Add renderer test fixtures and helpers under `tests/10_storyboard-renderer-output` for approved storyboard, assets, narration/subtitle readiness, approvals, fake HyperFrames CLI execution, fake browser/Chrome checks, fake FFmpeg/FFprobe checks, and temp projects.
- [x] 1.3 Add failing public-export and service-foundation tests for the renderer entrypoint, service constructor, and no-render-attempt read state.
- [x] 1.4 Implement renderer service construction and no-op read methods that return typed empty status, empty logs, and no-outputs-yet discovery.
- [x] 1.5 Add `src/entrypoint/render-command.ts` with scriptable operations for validate, preflight, start, status, logs, and outputs, plus command tests for argument/result wiring.

## 2. Timeline Validation and Composition Planning

- [x] 2.1 Add failing tests for accepting valid storyboard timelines and rejecting malformed scenes, missing timing, overlapping timing, unsupported visuals, and missing required media references.
- [x] 2.2 Implement storyboard timeline validation against the current active storyboard artifact shape without exposing artifact file paths to callers.
- [x] 2.3 Add failing tests that stale, missing, invalidated, or mismatched storyboard approvals block render preparation.
- [x] 2.4 Implement storyboard approval freshness checks through the approval/artifact service boundary and return structured blocking issues.
- [x] 2.5 Add and implement composition-plan tests for intro card, segment cards, media layers, generated visual requests, lower-third source labels, burned-in subtitle cue placement, and outro card ordering.

## 3. Render Preflight Integration

- [x] 3.1 Add failing preflight tests for ready state with timeline summary, required asset IDs, subtitle references, and HyperFrames CLI, browser/Chrome, plus FFmpeg/FFprobe availability metadata.
- [x] 3.2 Add failing preflight tests for missing required assets, invalid asset references, and scene-linked blocking issue reporting.
- [x] 3.3 Add failing preflight tests for rights-unclear, rights-sensitive, and unapproved assets producing non-blocking warnings without legal-judgment language.
- [x] 3.4 Add failing preflight tests for missing, stale, or failed narration audio, subtitle cues, `.srt`, and `.vtt` outputs blocking render start.
- [x] 3.5 Add failing preflight tests for HyperFrames CLI unavailable, `hyperframes doctor` failure, browser/Chrome unavailable, FFmpeg unavailable, FFprobe unavailable, and insufficient disk space environment failures.
- [x] 3.6 Implement preflight aggregation across timeline validation, asset usage checks, asset warnings, narration render readiness, disk checks, and tool availability.
<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–3 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 242 tests passing · build clean · branch: 10-storyboard-renderer-output
**Build check:** npm run build
**Test directory:** tests/10_storyboard-renderer-output/

**Decisions carried forward:**
- src/render/index.ts:12: Capability key is `storyboard-renderer-output`.
- src/render/index.ts:18: `RenderAttemptStatus` values are `none`, `preparing`, `rendering`, `succeeded`, `failed`, `blocked`.
- src/render/index.ts:21: `RenderStageName` values are `preflight`, `composition`, `hyperframes`, `ffmpeg`, `promotion`.
- src/render/index.ts:24: `RenderIssueSeverity` values are `blocking`, `warning`.
- src/render/index.ts:27: `RenderIssueCode` values are `malformed-storyboard`, `missing-timing`, `overlapping-timing`, `unsupported-visual`, `missing-media-reference`, `missing-storyboard-approval`, `stale-storyboard-approval`, `invalid-storyboard-approval`, `superseded-storyboard-approval`, `missing-asset`, `invalid-asset-reference`, `rights-warning`, `missing-narration`, `missing-subtitle`, `tool-unavailable`, `browser-unavailable`, `ffmpeg-unavailable`, `ffprobe-unavailable`, `insufficient-disk-space`.
- src/render/index.ts:50: `RenderToolAvailabilityStatus` values are `available`, `unavailable`, `unknown`.
- src/render/index.ts:53: `RenderOutputDiscoveryStatus` values are `available`, `no-outputs-yet`.
- src/render/index.ts:257: `RenderPlanItemKind` values are `intro`, `segment`, `media`, `generated-visual`, `subtitle`, `outro`.
- src/render/index.ts:288: `RenderCompositionPlanResult.status` values are `planned`, `blocked`.
- src/render/index.ts:305: `RenderPreflightResult.status` values are `ready`, `blocked`.
- src/render/index.ts:382: `RenderLogsResult.status` values are `no-render-attempt`, `available`.
- src/render/storyboard-renderer-service.ts:136: Public service method `validateTimeline(input)` validates current storyboard timing and media references.
- src/render/storyboard-renderer-service.ts:143: Public service method `planComposition(input)` returns deterministic plan items Phase 2 should materialize.
- src/render/storyboard-renderer-service.ts:150: Public service method `readPreflight(input)` aggregates timeline, approval, asset, narration, disk, and tool readiness.
- src/entrypoint/render-command.ts:30: Scriptable renderer command values are `validate`, `preflight`, `start`, `status`, `logs`, `outputs`.
- src/index.ts:16: Package barrel exports `runRenderCommand`.
- src/index.ts:68: Package barrel exports `createStoryboardRendererService`.
- src/index.ts:87: Package barrel exports renderer constants from `./render/index.js`.
- src/index.ts:350: Package barrel exports renderer DTO and service types from `./render/index.js` and `./render/storyboard-renderer-service.js`.

**Patterns established:**
- Renderer service dependencies are injected through `StoryboardRendererServiceDependencies`; Phase 2 should add executor/filesystem/attempt-store seams there rather than constructing tools inside the service.
- Public methods return structured result objects with discriminated `status` fields and never expose internal render attempt file paths.
- `readPreflight` uses `blockingIssues` for render-start blockers and `warnings` for advisory rights/review concerns; rights warnings normalize to `rights-warning` without legal-judgment wording.
- Composition planning currently derives media items from storyboard `sourceRefs[].evidenceRef` values beginning with `asset-`, generated visuals from `generated:` evidence refs, and source labels from `sourceRefs[].sourceId`.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 4–5 — Local Render Execution and Attempt Preservation; Output Registration and Discovery
**Resume:** Clear context → `/opsx:apply storyboard-renderer-output`
<!-- END-PHASE-HANDOFF:1 -->

## 4. Local Render Execution and Attempt Preservation

- [x] 4.1 Add failing render-start tests that block when preflight has blocking issues and allow start when only non-critical warnings are present.
- [x] 4.2 Implement render attempt creation with unique attempt IDs, isolated temporary directories, attempt metadata, and in-progress stage status updates.
- [x] 4.3 Add workspace-generation and executor-boundary tests for writing deterministic HyperFrames project files and invoking `hyperframes render --output <tmp-video>` with fake command execution.
- [x] 4.4 Implement HyperFrames composition workspace generation, HyperFrames CLI execution, FFmpeg/FFprobe output checks, and captured stdout/stderr log events.
- [x] 4.5 Add failing tests for successful render promotion only after non-empty output and integrity checks pass.
- [x] 4.6 Add failing tests and implementation for failed composition generation, failed HyperFrames CLI render, failed FFmpeg-backed encoding, and failed integrity checks preserving logs and leaving previous successful outputs untouched.

## 5. Output Registration and Discovery

- [x] 5.1 Add failing tests that successful renders register video, `.srt`, and `.vtt` artifacts in the project manifest with render metadata and source storyboard version/hash.
- [x] 5.2 Implement successful output promotion, manifest artifact registration, subtitle artifact registration, and render stage completion.
- [x] 5.3 Add failing tests that output discovery returns current successful output, previous successful output after failed retry, and no-outputs-yet state.
- [x] 5.4 Implement output discovery and render status reads that hide internal file layout while returning stable output, attempt, warning, and log summaries.
<!-- PHASE-HANDOFF:2 -->
### ↳ Phase 2 Handoff — Sections 4–5 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 256 tests passing · build clean · branch: 10-storyboard-renderer-output
**Build check:** npm run build
**Test directory:** tests/10_storyboard-renderer-output/

**Decisions carried forward:**
- src/render/index.ts:15: Render workflow stage key is `render`.
- src/render/index.ts:18: Output artifact workflow stage key is `outputs`.
- src/render/index.ts:21: Current video artifact ID is `render-video-current`.
- src/render/index.ts:24: SRT subtitle artifact ID is `render-subtitles-srt`.
- src/render/index.ts:27: VTT subtitle artifact ID is `render-subtitles-vtt`.
- src/render/index.ts:33: `RenderAttemptStatus` values are `none`, `preparing`, `rendering`, `succeeded`, `failed`, `blocked`.
- src/render/index.ts:36: `RenderStageName` values are `preflight`, `composition`, `hyperframes`, `ffmpeg`, `promotion`.
- src/render/index.ts:39: `RenderIssueSeverity` values are `blocking`, `warning`.
- src/render/index.ts:42: `RenderIssueCode` values are `malformed-storyboard`, `missing-timing`, `overlapping-timing`, `unsupported-visual`, `missing-media-reference`, `missing-storyboard-approval`, `stale-storyboard-approval`, `invalid-storyboard-approval`, `superseded-storyboard-approval`, `missing-asset`, `invalid-asset-reference`, `rights-warning`, `missing-narration`, `missing-subtitle`, `tool-unavailable`, `browser-unavailable`, `ffmpeg-unavailable`, `ffprobe-unavailable`, `insufficient-disk-space`, `composition-failed`, `hyperframes-render-failed`, `output-integrity-failed`.
- src/render/index.ts:71: `RenderOutputDiscoveryStatus` values are `available`, `no-outputs-yet`.
- src/render/storyboard-renderer-service.ts:121: Attempt workspace creation uses `RenderAttemptWorkspaceManager.createAttemptWorkspace({ projectId, attemptId })`.
- src/render/storyboard-renderer-service.ts:124: Attempt workspace fields are `attemptDirectory`, `compositionDirectory`, and `temporaryVideoPath`.
- src/render/storyboard-renderer-service.ts:152: Composition materialization uses `RenderCompositionWorkspaceWriter.writeCompositionWorkspace(input)`.
- src/render/storyboard-renderer-service.ts:183: Local command execution uses `RenderCommandExecutor.run(input)`.
- src/render/storyboard-renderer-service.ts:197: `RenderOutputInspectionResult.status` values are `passed`, `failed`.
- src/render/storyboard-renderer-service.ts:221: Temporary video inspection uses `RenderOutputInspector.inspect(input)`.
- src/render/storyboard-renderer-service.ts:246: Output promotion uses `RenderOutputPromoter.promote(input)`.
- src/render/storyboard-renderer-service.ts:499: HyperFrames is invoked as command `hyperframes` with args `render`, `--output`, and the attempt `temporaryVideoPath`; cwd is `compositionDirectory`.
- src/render/storyboard-renderer-service.ts:724: Successful video artifacts register with type `render-video`.
- src/render/storyboard-renderer-service.ts:751: `.srt` subtitle artifacts register with type `subtitle-srt`.
- src/render/storyboard-renderer-service.ts:754: `.vtt` subtitle artifacts register with type `subtitle-vtt`.
- src/entrypoint/render-command.ts:30: Scriptable renderer command values remain `validate`, `preflight`, `start`, `status`, `logs`, `outputs`.
- src/index.ts:87: Package barrel exports renderer constants from `./render/index.js`.
- src/index.ts:384: Package barrel exports renderer dependency boundary types from `./render/storyboard-renderer-service.js`.

**Patterns established:**
- `startRender` returns `status: "blocked"` only for preflight or composition-planning blockers before execution; after an attempt starts, execution failures return `status: "started"` with `attempt.status: "failed"`.
- Attempt internals stay behind injected boundaries; backend/UI callers should consume `attempt`, `blockingIssues`, `warnings`, `outputs`, and `logs` rather than attempt workspace paths.
- Failed retries must preserve `latestOutputs`; `discoverOutputs` returns previous successful outputs and includes `latestAttempt` only when relevant retry history is failed or in progress.
- Successful renders register artifacts under stage `outputs`, then mark stage `render` as `completed`.
- Render logs are chronological `RenderLogEntry` objects keyed by public stages; stdout is `info`, successful stderr is `warning`, and failed stderr/error conditions are `error`.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 6–7 — Backend and Frontend Shell Integration; End-to-End Verification and Documentation
**Resume:** Clear context → `/opsx:apply storyboard-renderer-output`
<!-- END-PHASE-HANDOFF:2 -->

## 6. Backend and Frontend Shell Integration

- [x] 6.1 Extend shared shell contracts with render preflight, render status, render log, output discovery DTOs, request bodies, stage-data union updates, and unavailable responses.
- [x] 6.2 Add backend route tests for render preflight, render start, render status, render logs, output discovery, and missing renderer dependency responses.
- [x] 6.3 Wire renderer dependency into `LocalShellServerDependencies` and implement route handlers that delegate to the renderer service.
- [x] 6.4 Extend the frontend API client and app state reducer to load Render and Outputs stage data from the new backend routes.
- [x] 6.5 Add frontend workflow tests for Render tab preflight issues, warnings, start/status/log display, and disabled states during recovery or blocking preflight.
- [x] 6.6 Add frontend workflow tests and implementation for Outputs tab successful output display, subtitle artifact display, retry history status, and no-outputs-yet state.

## 7. End-to-End Verification and Documentation

- [x] 7.1 Run focused renderer, shell, and command tests plus `npm run build`; fix failures within the slice scope.
- [x] 7.2 Run `npm test` and `openspec status --change storyboard-renderer-output`; record any residual environment-only render tool limitations in the implementation handoff.

Implementation handoff: `npm test` passed with fake renderer/tool boundaries, and `openspec status --change storyboard-renderer-output` reported all planning artifacts complete. No residual environment-only render tool limitations were observed in this slice; actual HyperFrames/FFmpeg availability remains a runtime preflight concern rather than a test-suite requirement.
