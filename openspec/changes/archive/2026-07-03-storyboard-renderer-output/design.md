## Context

The project already has local-first services for workspace manifests, asset rights metadata, storyboard artifacts, approvals, shell routes, and narration/subtitle readiness. Render and Outputs exist in the shell as explicit future stages, but there is no service that converts an approved storyboard plus approved narration/subtitles and render-ready assets into a local publish-candidate video.

This change adds the `Storyboard Timeline & HyperFrames Renderer` as a new domain boundary. It must consume upstream services through stable public contracts, report preflight issues before doing expensive work, generate a deterministic HyperFrames CLI composition workspace, and preserve evidence from failed renders while protecting the last successful output.

## Goals / Non-Goals

**Goals:**

- Validate storyboard/timeline JSON and timing before render attempts.
- Compute render preflight from storyboard approval freshness, asset availability, rights warnings, narration/subtitle readiness, disk space, local tool availability, and HyperFrames browser/Chrome availability.
- Generate deterministic HyperFrames project files from approved storyboard scenes, approved media assets, generated simple visuals, lower-third source labels, burned-in subtitles, intro cards, segment cards, and an outro card.
- Execute HyperFrames CLI renders into temporary attempt directories, then promote only successful outputs after FFmpeg-backed output checks pass.
- Preserve logs, failed attempt metadata, and previous successful renders across retries.
- Register successful video, `.srt`, and `.vtt` artifacts in the project manifest and expose discovery to backend and frontend callers.

**Non-Goals:**

- Direct YouTube upload, thumbnail generation, analytics, or public publishing automation.
- Advanced timeline editing or a full video editor UI.
- Legal or copyright judgments beyond surfacing rights-sensitive and rights-unclear warnings.
- Paid provider integration, cloud render execution, or agent-skill-driven creative rewriting during render.

## Decisions

1. Add a `src/render` domain service with a scriptable command entrypoint.

   The renderer should follow existing service patterns: a public model module, a service module, an index export, and an entrypoint command for tests and local automation. This keeps render behavior testable without the browser and avoids coupling FFmpeg execution directly to Fastify routes.

   Alternatives considered: putting render logic inside the backend route layer would be faster to wire, but it would make temporary-output handling and retry preservation harder to test. Extending the narration service would blur ownership because narration readiness is only one render preflight input.

2. Treat render preflight as a structured issue report with blocking and warning severities.

   Missing required assets, invalid timing, missing or stale narration/subtitle inputs, stale storyboard approval, unavailable FFmpeg/FFprobe, unavailable HyperFrames CLI, unavailable browser/Chrome support, and insufficient disk space block rendering. Rights-unclear, rights-sensitive, or unapproved media are warnings that can be surfaced with a continue-with-warning decision where upstream policy allows it.

   Alternatives considered: a boolean ready flag would be simpler, but the frontend and tests need exact issue causes and remediation paths. Blocking rights warnings would overstate what the system can decide legally.

3. Write each render attempt to an isolated temporary directory and promote successful outputs atomically.

   Each attempt should have attempt metadata, logs, and temporary video/subtitle outputs. The service should only update the current successful output reference after FFmpeg exits successfully and output integrity checks pass. Failed attempts remain inspectable and never overwrite the previous successful render.

   Alternatives considered: rendering directly to the final output path risks destroying a previous successful candidate on failed retries. Keeping only the latest attempt would lose useful debugging logs.

4. Generate a deterministic HyperFrames CLI workspace and invoke the CLI through an executor boundary.

   The service should build an internal timeline plan, materialize project-local HyperFrames files such as `meta.json`, `index.html`, composition fragments, and asset references in an isolated attempt workspace, then invoke `hyperframes render --output <tmp-video>` through a command executor. Tests can use deterministic fakes for workspace generation and CLI execution while production code checks `hyperframes doctor`, browser/Chrome availability, FFmpeg/FFprobe availability, and captured stdout/stderr logs.

   Alternatives considered: using HyperFrames agent skills as the product runtime could produce more creative first drafts, but it would be harder to make deterministic, testable, and approval-bound. Hand-building FFmpeg filter graphs would avoid a composition dependency, but it conflicts with the slice requirement to use HyperFrames for video composition and would make rich cards, labels, subtitles, and generated visuals harder to evolve.

5. Extend shell contracts for render and output stages instead of keeping placeholder DTOs.

   Render routes should expose preflight, start/status, and logs. Output routes should expose discovered successful renders and registered subtitle artifacts. The React tabs can render backend state without needing project file paths.

   Alternatives considered: returning placeholder readiness until later implementation would leave the acceptance criteria unmet. Exposing raw paths only would leak file layout and weaken recovery behavior.

## Risks / Trade-offs

- HyperFrames CLI behavior or project-file conventions may change -> pin the CLI as a project dependency when implementation begins, keep generated composition files simple, and make preflight report the detected CLI/doctor result.
- FFmpeg may be absent on developer machines or CI -> preflight must detect availability, and tests should use fake executors except for optional smoke coverage.
- Disk-space checks can vary by platform -> keep the checker injectable and assert issue classification rather than relying on host-specific free-space values.
- Render output integrity checks can become expensive -> start with existence, non-empty size, duration metadata when available, and manifest registration checks.
- Frontend render controls can accidentally expose destructive retries -> backend start responses should preserve previous successes by construction, and UI should display warnings/logs instead of allowing direct file mutation.

## Migration Plan

1. Introduce renderer types, service foundation, HyperFrames workspace generation, CLI executor boundaries, and exports behind tests.
2. Add timeline validation and preflight integration with artifact, approval, asset, narration, and workspace services.
3. Add temporary-attempt rendering, log capture, output promotion, manifest registration, and discovery.
4. Add backend contracts/routes and frontend Render/Outputs tab behavior.
5. Run focused slice tests, shell tests, TypeScript build, and the full test suite before archiving.

Rollback is local: remove the renderer routes from the server dependency wiring and revert Render/Outputs tabs to placeholder DTOs while preserving any existing project output files on disk.
