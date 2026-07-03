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

- [ ] 1.1 Add `src/render` module structure with public exports, render model types, service skeleton, and injectable clock/filesystem/tool dependencies.
- [ ] 1.2 Add renderer test fixtures and helpers under `tests/10_storyboard-renderer-output` for approved storyboard, assets, narration/subtitle readiness, approvals, fake HyperFrames CLI execution, fake browser/Chrome checks, fake FFmpeg/FFprobe checks, and temp projects.
- [ ] 1.3 Add failing public-export and service-foundation tests for the renderer entrypoint, service constructor, and no-render-attempt read state.
- [ ] 1.4 Implement renderer service construction and no-op read methods that return typed empty status, empty logs, and no-outputs-yet discovery.
- [ ] 1.5 Add `src/entrypoint/render-command.ts` with scriptable operations for validate, preflight, start, status, logs, and outputs, plus command tests for argument/result wiring.

## 2. Timeline Validation and Composition Planning

- [ ] 2.1 Add failing tests for accepting valid storyboard timelines and rejecting malformed scenes, missing timing, overlapping timing, unsupported visuals, and missing required media references.
- [ ] 2.2 Implement storyboard timeline validation against the current active storyboard artifact shape without exposing artifact file paths to callers.
- [ ] 2.3 Add failing tests that stale, missing, invalidated, or mismatched storyboard approvals block render preparation.
- [ ] 2.4 Implement storyboard approval freshness checks through the approval/artifact service boundary and return structured blocking issues.
- [ ] 2.5 Add and implement composition-plan tests for intro card, segment cards, media layers, generated visual requests, lower-third source labels, burned-in subtitle cue placement, and outro card ordering.

## 3. Render Preflight Integration

- [ ] 3.1 Add failing preflight tests for ready state with timeline summary, required asset IDs, subtitle references, and HyperFrames CLI, browser/Chrome, plus FFmpeg/FFprobe availability metadata.
- [ ] 3.2 Add failing preflight tests for missing required assets, invalid asset references, and scene-linked blocking issue reporting.
- [ ] 3.3 Add failing preflight tests for rights-unclear, rights-sensitive, and unapproved assets producing non-blocking warnings without legal-judgment language.
- [ ] 3.4 Add failing preflight tests for missing, stale, or failed narration audio, subtitle cues, `.srt`, and `.vtt` outputs blocking render start.
- [ ] 3.5 Add failing preflight tests for HyperFrames CLI unavailable, `hyperframes doctor` failure, browser/Chrome unavailable, FFmpeg unavailable, FFprobe unavailable, and insufficient disk space environment failures.
- [ ] 3.6 Implement preflight aggregation across timeline validation, asset usage checks, asset warnings, narration render readiness, disk checks, and tool availability.

## 4. Local Render Execution and Attempt Preservation

- [ ] 4.1 Add failing render-start tests that block when preflight has blocking issues and allow start when only non-critical warnings are present.
- [ ] 4.2 Implement render attempt creation with unique attempt IDs, isolated temporary directories, attempt metadata, and in-progress stage status updates.
- [ ] 4.3 Add workspace-generation and executor-boundary tests for writing deterministic HyperFrames project files and invoking `hyperframes render --output <tmp-video>` with fake command execution.
- [ ] 4.4 Implement HyperFrames composition workspace generation, HyperFrames CLI execution, FFmpeg/FFprobe output checks, and captured stdout/stderr log events.
- [ ] 4.5 Add failing tests for successful render promotion only after non-empty output and integrity checks pass.
- [ ] 4.6 Add failing tests and implementation for failed composition generation, failed HyperFrames CLI render, failed FFmpeg-backed encoding, and failed integrity checks preserving logs and leaving previous successful outputs untouched.

## 5. Output Registration and Discovery

- [ ] 5.1 Add failing tests that successful renders register video, `.srt`, and `.vtt` artifacts in the project manifest with render metadata and source storyboard version/hash.
- [ ] 5.2 Implement successful output promotion, manifest artifact registration, subtitle artifact registration, and render stage completion.
- [ ] 5.3 Add failing tests that output discovery returns current successful output, previous successful output after failed retry, and no-outputs-yet state.
- [ ] 5.4 Implement output discovery and render status reads that hide internal file layout while returning stable output, attempt, warning, and log summaries.

## 6. Backend and Frontend Shell Integration

- [ ] 6.1 Extend shared shell contracts with render preflight, render status, render log, output discovery DTOs, request bodies, stage-data union updates, and unavailable responses.
- [ ] 6.2 Add backend route tests for render preflight, render start, render status, render logs, output discovery, and missing renderer dependency responses.
- [ ] 6.3 Wire renderer dependency into `LocalShellServerDependencies` and implement route handlers that delegate to the renderer service.
- [ ] 6.4 Extend the frontend API client and app state reducer to load Render and Outputs stage data from the new backend routes.
- [ ] 6.5 Add frontend workflow tests for Render tab preflight issues, warnings, start/status/log display, and disabled states during recovery or blocking preflight.
- [ ] 6.6 Add frontend workflow tests and implementation for Outputs tab successful output display, subtitle artifact display, retry history status, and no-outputs-yet state.

## 7. End-to-End Verification and Documentation

- [ ] 7.1 Run focused renderer, shell, and command tests plus `npm run build`; fix failures within the slice scope.
- [ ] 7.2 Run `npm test` and `openspec status --change storyboard-renderer-output`; record any residual environment-only render tool limitations in the implementation handoff.
