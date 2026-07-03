# Architecture: storyboard-renderer-output

## What This Slice Built

This slice adds a local storyboard renderer boundary that can validate an approved storyboard, check whether all render inputs and local tools are ready, start a HyperFrames render attempt, preserve logs and failed attempts, and expose the latest successful video plus subtitle artifacts to the shell. The rest of the system can now ask for render readiness, start/status/log data, and output discovery without knowing where temporary render files live.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/render/index.ts` | Owns the public renderer DTOs, constants, issue codes, attempt states, stage names, and output summary shapes. It does not validate artifacts, execute tools, or mutate manifests. |
| `src/render/storyboard-renderer-service.ts` | Owns the renderer service boundary and orchestration across injected storyboard, approval, asset, narration, tool, workspace, command, inspection, and promotion dependencies. It keeps attempt file layout private. |
| `src/entrypoint/render-command.ts` | Provides a scriptable command wrapper for validate, preflight, start, status, logs, and outputs operations. It does not parse process argv or construct real dependencies. |
| `src/index.ts` | Re-exports renderer commands, constants, DTOs, service types, and dependency boundary types from the package barrel. |
| `src/shared/shell-contracts.ts` | Adds shell DTOs for render preflight, render start/status/logs, output discovery, and renderer-unavailable responses. It does not call renderer services. |
| `src/backend/server.ts` | Adds local shell routes for `/render/preflight`, `/render/start`, `/render/status`, `/render/logs`, and `/outputs`, returning a typed 503 payload when the renderer is not configured. |
| `src/frontend/api-client.ts` | Adds typed client methods for the new render and output routes. |
| `src/frontend/app-state.ts` | Keeps selected-stage payloads and pending action state generic enough for render and output tab loading. |
| `src/frontend/App.tsx` | Renders the route-backed Render and Outputs tabs, starts render attempts, and loads render preflight/status/logs plus output discovery. It does not inspect project files. |
| `tests/10_storyboard-renderer-output/` | Focused renderer tests, fixtures, and helpers for timeline validation, preflight, command wiring, execution, failure preservation, output registration, and discovery. |
| `tests/08_local-frontend-backend-shell/server.test.ts` | Shell route coverage for render/output backend wiring and missing-renderer responses. |
| `tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx` | Frontend workflow coverage for Render and Outputs tab behavior. |

## How It Fits Together

    shell/API/command caller
          -> createStoryboardRendererService(deps)
          -> readPreflight(projectId)
          -> startRender(projectId)
          -> create attempt workspace
          -> plan composition
          -> write HyperFrames workspace
          -> run `hyperframes render --output <temporaryVideoPath>`
          -> inspect temporary video
          -> promote output + register video/SRT/VTT artifacts
          -> discoverOutputs(projectId)

Preflight failures return `status: "blocked"` with `blockingIssues` and do not start an attempt. Rights and review concerns are returned as warnings and do not block by themselves. Once an attempt starts, command, composition, or integrity failures are preserved as failed attempt status and logs; previous successful outputs stay discoverable.

## Entry Points

- `src/render/storyboard-renderer-service.ts :: createStoryboardRendererService` — start here for renderer behavior and dependency boundaries.
- `src/render/index.ts` — start here for the public DTOs and stable literal values shared by command, backend, and UI callers.
- `src/frontend/App.tsx :: loadStageData` — start here for how the shell loads Render and Outputs tab data.

## Key Decisions in Plain Language

- **What:** Renderer callers receive typed results with discriminated `status` fields. **Why:** Backend, command, and UI code can branch on stable states instead of parsing messages.
- **What:** Render preflight separates blocking issues from warnings. **Why:** missing inputs and tools must stop rendering, while rights-sensitive or unclear asset state should be surfaced without pretending to make a legal judgment.
- **What:** Each render attempt uses an isolated workspace and temporary video path before promotion. **Why:** failed retries must keep their logs and must not overwrite the last successful output.
- **What:** HyperFrames is invoked through `RenderCommandExecutor.run` as `hyperframes render --output <temporaryVideoPath>` with `cwd` set to the attempt composition directory. **Why:** production can run the real CLI while tests use deterministic fake execution.
- **What:** Successful renders register stable artifact IDs under the `outputs` workflow stage and mark the `render` stage completed. **Why:** the shell can discover the publish-candidate video and subtitles without exposing renderer internals.

## What This Slice Does NOT Own

- Does not upload to YouTube, generate thumbnails, publish publicly, or collect analytics.
- Does not implement a full video editor or advanced timeline editing UI.
- Does not make legal or copyright judgments beyond non-blocking rights warnings.
- Does not provide paid provider integration, cloud rendering, or agent-skill-driven creative rewriting at render time.
- Does not require real HyperFrames, Chrome, FFmpeg, or FFprobe during tests; real availability is reported by runtime preflight.

## How to Verify

    npm test -- tests/10_storyboard-renderer-output/
    npm test -- tests/08_local-frontend-backend-shell/server.test.ts tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx
    npm run build
    npm test
    openspec status --change storyboard-renderer-output
