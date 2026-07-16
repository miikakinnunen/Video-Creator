# Architecture: Complete Local Render Runtime

## What This Slice Built

The local application can now take the exact current approved render package, queue a background render, survive backend restarts without losing attempt history, verify the resulting video, and expose progress, logs, failures, and earlier successful output through both the backend and operator shell. The runtime uses the repository-installed HyperFrames toolchain and keeps package authoring and publish-quality review outside the render operation.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/render/index.ts` | Defines the public attempt states, issues, inspection evidence, status, log, and output result shapes; it does not persist or execute anything. |
| `src/render/render-attempt-repository.ts` | Defines the single durable attempt mutation boundary and the background scheduler seam. |
| `src/render/project-local-render-attempt-repository.ts` | Stores attempt state and chronological logs under the project with atomic metadata writes; it does not expose storage paths publicly. |
| `src/render/durable-render-output-discovery.ts` | Reconstructs successful outputs from both workspace registrations and durable success evidence, so a failed retry cannot erase the previous success. |
| `src/render/storyboard-renderer-service.ts` | Coordinates preflight, enqueueing, worker state transitions, launch-time package revalidation, inspection, promotion, registration, recovery, and public reads. |
| `src/render/production-render-runtime.ts` | Composes all production package, attempt, tool, process, inspection, promotion, discovery, and renderer adapters into one local runtime. |
| `src/render/production-render-tool-adapters.ts` | Locates the repository-pinned HyperFrames CLI and browser plus FFmpeg, FFprobe, and disk capacity, and builds a shell-free render argument list. |
| `src/render/node-render-execution-adapters.ts` | Creates isolated attempt workspaces, runs owned child processes without a shell, captures ordered output, and cleans up process groups on shutdown. |
| `src/render/ffprobe-render-output-inspector.ts` | Rejects missing, empty, silent, video-less, or duration-drifted temporary output and records technical stream and duration evidence. |
| `src/render/production-render-output-promoter.ts` | Atomically copies an inspected temporary video to its attempt-specific successful-output location; active workspace registration remains service-owned. |
| `src/render/production-renderer-package-adapters.ts` | Adapts package readiness, approval, and execution input to renderer-facing contracts while keeping resolved package paths internal. |
| `src/render-package/production-upstream-reader.ts` | Reads the current storyboard, timeline, narration, captions, visual materialization, and assets that together identify one package input. |
| `src/render-package/production-render-package-adapters.ts` | Builds production package persistence, validation, approval, registration, and service dependencies over a real project workspace. |
| `src/render-package/render-package-service.ts` | Carries the package-bound storyboard identity into approved execution input used later for output registration. |
| `src/render-package/index.ts` | Exposes the extended approved execution-input contract, including optional storyboard identity for compatible older callers. |
| `src/backend/start.ts` | Constructs the production render runtime during normal local startup; an explicit `renderer: null` still supports the typed unavailable path. |
| `src/backend/server.ts` | Exposes Start and focused renderer routes plus an aggregate render read whose four subreads fail independently. |
| `src/shared/shell-contracts.ts` | Defines the aggregate preflight, attempt, logs, and outputs DTO with available, blocked, empty, and unavailable resource states. |
| `src/frontend/api-client.ts` | Calls the aggregate render read and the separate Start mutation using typed shell contracts. |
| `src/frontend/App.tsx` | Polls active attempts and presents typed progress, recovery, diagnostics, and previous successful technical renders without exposing raw transport payloads. |
| `src/index.ts` | Root-exports the durable renderer contracts and production factories for scriptable callers. |
| `docs/render-package.md` | Documents local prerequisites, tool discovery, disk configuration, the optional real smoke, and interrupted-attempt recovery. |
| `package.json` | Provides the opt-in `test:render-smoke` command for a real local technical render. |

## How It Fits Together

    local startup → createProductionRenderRuntime(dependencies)
                         ↓
    Start → preflight exact current approved package
          → create durable queued attempt → schedule worker → return promptly
                         ↓
    worker → claim → prepare → render → FFprobe inspect → promote → register
                         ↓
    aggregate read → preflight + latest attempt + logs + successful outputs
                         ↓
                 Render and Outputs tabs

Only one active attempt is allowed per project; another Start returns that attempt instead of launching a second encoder. Package identity and approval are checked again immediately before launch, and a mismatch fails the attempt before HyperFrames runs. A non-terminal attempt owned by a dead or different runtime becomes a durable failed attempt with exact-package retry guidance, while malformed records return typed recovery and previously registered success remains readable.

## Entry Points

- `src/render/production-render-runtime.ts :: createProductionRenderRuntime` — start here to see the complete production dependency graph.
- `src/render/storyboard-renderer-service.ts :: createStoryboardRendererService` — start here for the render lifecycle, recovery, and failure behavior.
- `src/backend/server.ts :: createLocalShellServer` — start here to follow renderer state into the HTTP and operator-facing surface.

## Key Decisions in Plain Language

- **What:** Start writes a queued attempt and returns before rendering begins. **Why:** Long renders remain observable and are not tied to one HTTP connection.
- **What:** Attempts, logs, package evidence, and successful-output evidence are stored inside the project. **Why:** Status and recovery must survive backend restarts without leaking private paths.
- **What:** The worker runs the immutable approved package in place and rechecks its identity at launch. **Why:** Rendering must never silently author, copy, or substitute creative inputs after approval.
- **What:** Promotion requires a readable file with video, audio, and an acceptable duration, and the active video registration is written last. **Why:** A broken retry must not replace a known-good technical render.
- **What:** The operator shell reads preflight, attempt, logs, and outputs independently. **Why:** One failed read should not hide useful state from the other three.

## What This Slice Does NOT Own

- Does not create, import, rerun, preview, repair, mutate, or explicitly approve render packages in the UI — that belongs to `surface-production-workflow-and-quality`.
- Does not define perceptual review, representative frames, caption safe-area/readability, loudness, attribution, visual regression, distribution, or publish-candidate thresholds — those remain Issue 14 work.
- Does not resume or attach to an encoder after backend death; it records the interruption and allows a new attempt against the still-current approved package.
- Does not fall back to the legacy composition-workspace path or a globally installed HyperFrames executable.
- Does not add SSE or another push transport; status polling is the supported progress mechanism.

## How to Verify

    npm test -- tests/17_complete-local-render-runtime/
    npm run build

For a real one-second render when HyperFrames, Chrome, FFmpeg, and FFprobe are available:

    npm run test:render-smoke
