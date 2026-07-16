## Context

The renderer domain already validates a canonical production timeline, checks an approved `video-render-package.v1`, and executes the package's frozen HyperFrames entrypoint through injected boundaries. The render-package manifest already binds ordered narration tracks, caption artifacts, render settings, visual materialization, assets, and upstream hashes. Current tests supply fake package readers, tool checks, command execution, media inspection, workspaces, and output promotion.

The normal local dependency graph stops after constructing the production timeline. It does not construct the render-package lifecycle or renderer, so renderer routes return typed `renderer-unavailable` responses. Inside `createStoryboardRendererService`, attempts, logs, issues, and output summaries are process-local maps, and Start render performs the full command synchronously. The frontend also loads preflight, status, and logs as one `Promise.all`, which turns any one failed read into a total Render-tab failure.

This change is the runtime consumer of the already-settled package boundary. Creative authoring remains in the repo-versioned `video-render-package` skill, the production timeline remains the only clock, package members remain immutable, and external file paths must not leak through public service or shell contracts.

## Goals / Non-Goals

**Goals:**

- Construct the complete production package/renderer dependency graph under default local startup.
- Execute only the exact current approved package with the repository-pinned HyperFrames runtime.
- Make render start asynchronous, stateful, and safe against duplicate concurrent attempts.
- Persist attempt state, package evidence, issues, warnings, logs, and successful-output references across backend restarts.
- Detect interrupted attempts and provide safe exact-package retry without overwriting earlier successful output.
- Require real temporary output to contain video and audio streams and match the package/timeline duration before promotion.
- Expose actionable tool metadata and a partial-state-safe Render/Outputs read model.

**Non-Goals:**

- Author, repair, or mutate a render package during Start render.
- Reintroduce the legacy `planComposition`/composition-workspace path as a production fallback.
- Add package request/import/rerun, preview, or explicit package-approval UI.
- Define publish-candidate quality levels, perceptual checks, visual regression, or distribution.
- Resume an encoder process across backend death; interrupted attempts become durable failures that can be retried from the same approved package.

## Decisions

### 1. A production runtime factory composes existing deep modules

Add a render-runtime construction module called by `createLocalShellServerDependencies`. It resolves a project through `WorkspaceService`, composes the existing render-package persistence, member validator, upstream reader, readiness and approval boundaries, then injects those boundaries into `createStoryboardRendererService` together with production tool, attempt, execution, inspection, and promotion adapters.

The startup function remains the composition root, but filesystem/process details stay in renderer- or package-owned adapters rather than accumulating inline in `src/backend/start.ts`. Options for clock, IDs, executor, tool resolution, and background scheduling remain injectable so startup integration tests do not require a real render.

Alternative considered: construct only a renderer and read package files directly inside it. Rejected because it would bypass package containment, hash, upstream-currentness, approval, and execution-input contracts already proven by the render-package lifecycle.

### 2. Production execution uses the immutable package in place

Preflight resolves the exact current approved execution input and revalidates it immediately before command launch. The renderer invokes the project-local HyperFrames binary against the declared package entrypoint and settings, with the immutable package root as the working context and the temporary video path under the attempt directory. It does not copy, generate, or rewrite composition source, narration, captions, or media.

The HyperFrames executable is resolved from this repository's installed dependency rather than an unrelated global `PATH` binary. Tool checks report resolved path, detected version, and recovery guidance for HyperFrames, Chrome/browser support, FFmpeg, FFprobe, and disk space. Command construction uses argument arrays rather than shell interpolation.

Alternative considered: copy the package into each attempt. Rejected because it duplicates potentially large frozen media, creates another identity seam, and is unnecessary when package readiness rechecks immutable project-local bytes before execution.

### 3. Durable attempt storage replaces service-owned maps

Introduce an injected render-attempt repository with a private project-local layout beneath `artifacts/render/attempts/`. Each attempt has immutable identity/package evidence, atomically replaced state metadata, chronological append-only logs, issues/warnings, temporary-output metadata, and promoted-output references. A small renderer-owned index identifies the latest attempt; successful videos remain authoritative through workspace artifact registration and discoverable history rather than an in-memory output array.

Public reads continue returning layout-free `RenderAttemptSummary`, `RenderStatusResult`, `RenderLogsResult`, and `RenderOutputDiscoveryResult`. Repository validation treats malformed state as a typed recovery issue and never discards a previously registered successful output.

Alternative considered: reconstruct all state from process logs and workspace registrations. Rejected because registrations do not capture queued/running/failure stages, package evidence, chronological diagnostics, or interrupted attempts.

### 4. Start render enqueues one durable attempt and returns promptly

After successful preflight and execution-input revalidation, Start render creates a `queued` attempt and returns its summary. An injected in-process scheduler claims it and drives monotonic states through `preparing`, `rendering`, `inspecting`, `promoting`, and a terminal `succeeded`, `failed`, or `cancelled` state. Status polling remains the baseline progress transport; SSE is not required by this change.

Only one non-terminal attempt may exist per project. A concurrent Start request returns the existing active-attempt state rather than launching a second encoder. Retry always creates a new attempt ID, but it may reuse the exact package version/hash only while that package remains current and approved.

Alternative considered: keep the HTTP request open until HyperFrames and inspection complete. Rejected because long renders need independently readable progress and failure state and cannot depend on one request connection remaining alive.

### 5. Restart reconciliation preserves evidence and fails interrupted work safely

Each claimed attempt records a runtime lease/owner identity. During startup or first project read, a non-terminal attempt without a live local owner is atomically transitioned to `failed` with its last stage, an interruption issue, and exact-package retry guidance. Existing logs and temporary files remain available for diagnosis; they are never promoted automatically after an uncertain interruption.

The runtime does not attempt to attach to an orphaned Chrome/FFmpeg process. New work can start only after reconciliation, and package readiness/approval is checked again before retry.

Alternative considered: automatically resume from the last stage. Rejected because encoder and browser side effects are not checkpointed, so replaying a stage could promote incomplete or mismatched output.

### 6. Output inspection proves the minimum production media contract

The FFprobe-backed inspector requires a nonempty readable file, at least one video stream, at least one audio stream, and duration within the renderer's configured tolerance of the approved package/canonical timeline duration. The inspection result records stream metadata and measured duration as attempt evidence. Only a passing temporary output can be promoted and registered; failure preserves the temporary output, diagnostics, and previous successful video.

Caption correctness is established structurally by exact package execution and the manifest's current caption bindings. Perceptual caption readability, loudness policy enforcement beyond declared package behavior, black/frozen-frame detection, and visual regression remain Issue 14 quality gates.

Alternative considered: accept any nonempty MP4. Rejected because it would allow the silent output identified by Issue 12 to become the current successful render.

### 7. The shell reads one partial-state-safe render model

Add a backend render-stage read model that independently obtains preflight, current/latest attempt, logs, and discovered outputs and represents per-resource unavailable/error state without discarding successful siblings. Existing focused renderer routes remain available for scriptable and compatibility callers; Start render remains a separate mutation route.

The frontend renders typed blocking issues, tool remediation, current stage/progress, failure guidance, expandable raw logs, and previous successful output from this model. It does not display serialized `ShellApiError` payloads. Package request/import/preview/approval actions are deliberately absent until `surface-production-workflow-and-quality`.

Alternative considered: retain frontend `Promise.all` and customize only its error string. Rejected because it still makes partial backend availability unrepresentable.

## Risks / Trade-offs

- **[Risk] Backend restart leaves an encoder child alive while the attempt is marked interrupted** → Track spawned process ownership, terminate owned child trees during normal shutdown, use a lease identity, and never promote uncertain output automatically.
- **[Risk] State and logs disagree after a crash between writes** → Make state writes atomic, keep logs append-only, treat the state record as lifecycle authority, and reconcile trailing logs without advancing state.
- **[Risk] Package bytes change after preflight** → Resolve and revalidate execution input at the launch seam and fail the attempt before invoking HyperFrames when identities differ.
- **[Risk] Asynchronous tests become timing-sensitive** → Inject a deterministic scheduler/executor and expose repository-backed state transitions so tests can drive jobs without sleeps.
- **[Risk] Project-local HyperFrames resolution differs by platform/package manager** → Resolve from the installed package/bin metadata, record the actual path/version, and return setup diagnostics rather than falling back silently to a global binary.
- **[Trade-off] Polling is less immediate than SSE** → Polling reuses existing status routes and is sufficient for one local operator; the durable repository permits SSE to be added later without changing attempt semantics.

## Migration Plan

1. Add the attempt repository, state machine, scheduler boundary, and production adapters behind injected interfaces while retaining current fake-driven tests.
2. Move renderer reads/writes from maps to the repository and change Start render to return after durable enqueue; add crash/restart, duplicate-start, retry, and previous-success tests.
3. Add project-local tool/process adapters and FFprobe stream/duration inspection, then prove exact-package execution with deterministic fake executors and an opt-in real local smoke.
4. Construct render-package and renderer services in default local startup and add a backend integration test proving preflight and Start render no longer return 503.
5. Add the aggregate render-stage model and update Render/Outputs UI state handling.
6. Document clean-machine renderer setup and run focused, full-suite, build, and OpenSpec validation gates.

Rollback can stop constructing the renderer in default startup and restore the typed unavailable response while leaving durable attempt/package files inert and inspectable. Existing immutable render packages and upstream artifacts require no format migration. Legacy projects with no attempts read as `no-render-attempt`; existing registered successful outputs remain discoverable.

## Open Questions

None required for proposal. Poll interval and exact disk-space threshold remain configuration constants selected during implementation and covered by deterministic tests.
