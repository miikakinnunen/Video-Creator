## Why

The application has an approved-package renderer contract, backend routes, and fake-driven execution tests, but normal local startup does not construct the package or renderer dependencies and render state is lost on restart. The remaining runtime gap prevents the product from executing a frozen package with real narration and captions, proving the resulting media, or recovering a long-running or failed attempt through the supported local shell.

## What Changes

- Construct production render-package, approval, timeline, asset, tool-check, attempt-workspace, execution, inspection, promotion, and artifact-registration adapters and wire them into default local startup.
- Execute the exact approved `video-render-package.v1` entrypoint with the pinned project-local HyperFrames toolchain; do not synthesize or rewrite creative composition inputs at Start render time.
- Inspect temporary output for required video and audio streams and canonical-timeline duration tolerance before promoting it.
- Replace process-local render attempt, log, issue, and output tracking with project-local durable records that survive backend restart and preserve earlier successful outputs.
- Give attempts explicit asynchronous progress and terminal states, safe exact-package retry semantics, chronological logs, and restart recovery for interrupted work.
- Make the Render and Outputs shell surfaces load and present usable partial state, typed failures, progress, recovery guidance, and prior successful output without exposing raw transport payloads.
- Keep render-package request/import/rerun authoring workflow, package preview and approval UI, publish-candidate classification, representative quality gates, and visual regression in the later `surface-production-workflow-and-quality` change.

## Capabilities

### New Capabilities

None. This change completes production implementations and strengthens behavior already owned by the renderer and local-shell capabilities.

### Modified Capabilities

- `storyboard-renderer-output`: Require durable asynchronous attempts and logs, restart recovery, exact approved-package retry, and audio/video/duration integrity before output promotion.
- `local-frontend-backend-shell`: Require default local startup to construct the production renderer and require render surfaces to preserve partial state and show typed progress, failures, and recovery.

## Impact

- Affects `src/render/`, `src/render-package/`, `src/backend/start.ts`, workspace/asset/approval adapters, renderer entrypoints, shared shell contracts, and Render/Outputs frontend state loading.
- Adds project-local render-attempt persistence and production process/tool/media-inspection boundaries while preserving existing immutable render-package storage.
- Requires a project-local HyperFrames CLI/runtime, browser/Chrome support, FFmpeg, FFprobe, and sufficient disk space; missing prerequisites remain blocked with actionable path/version/setup diagnostics.
- Changes Start render from a request-lifetime operation to durable background execution with polling-compatible status reads; it does not add network services, credentials, publishing, or AI invocation.
