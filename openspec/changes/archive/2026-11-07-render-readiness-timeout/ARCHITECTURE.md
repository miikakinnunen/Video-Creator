# Architecture: Render Readiness Timeout

## What This Slice Built

Render readiness now finishes with either current validation evidence or a named failure within a 60-second inspection budget. Expensive validation runs in a read-only worker, repeated work is shared within that inspection, and overlapping requests cannot start duplicate checks for the same project. The frontend immediately acknowledges a successful package import or approval, checks readiness separately, and offers a read-only retry if checking fails. Existing package, approval and source validation remains mandatory before readiness and again before rendering.

## Module Map

Paths below are relative to the repository root. The map covers the runtime files, supporting readers and operator documentation changed by this slice.

| File | Responsibility |
|------|----------------|
| `src/render/storyboard-renderer-service.ts` | Owns inspection admission, two-pass package preflight, and fresh enqueue and command-launch validation; saved preflight never authorizes a later launch. |
| `src/render/render-inspection.ts` | Owns the shared `60_000` ms default, named failures, cancellation, partial evidence, and separate response/cleanup promises. |
| `src/render/node-inspection-executor.ts` | Starts the worker, relays progress and parent tool requests, and confirms worker exit. |
| `src/render/production-inspection-executor.ts` | Supplies the production worker module and trusted serializable startup configuration; HTTP callers cannot choose filesystem roots. |
| `src/render/production-inspection-worker.ts` | Runs read-only domain inspection and reports recovery blockers; requests tools from the parent. |
| `src/render/production-inspection-readers.ts` | Builds the worker's package, approval, timeline and narration readers without backend initialization or providers. |
| `src/render/production-render-runtime.ts` | Installs production inspection and discovery adapters and combines inspection shutdown with render shutdown. |
| `src/render/node-tool-discovery.ts` | Runs discovery commands for at most five seconds or the remaining inspection time, killing children and awaiting close on cancellation. |
| `src/render/production-render-tool-adapters.ts` | Converts HyperFrames, browser, FFmpeg, FFprobe and disk checks into actionable tool evidence; rendering and output probing keep their own policies. |
| `src/render/index.ts` | Defines render issue codes and retry/check/timing metadata exposed to callers. |
| `src/diagnostics/read-inspection.ts` | Records optional timing spans, outstanding work and worker diagnostics without exposing source content or absolute paths publicly. |
| `src/diagnostics/read-inspection-operation.ts` | Shares identical service reads within a pass, reuses pure preparation only for equal actual inputs, and retains fresh activation checks across passes. |
| `src/render-package/render-package-service.ts` | Shares complete readiness validation within one pass and captures activation checks; standalone package operations remain independent. |
| `src/render-package/render-package-input-reader.ts` | Reads upstream and member evidence and traces validation stages; retains member and composition checks. |
| `src/render-package/production-upstream-reader.ts` | Connects current upstream inputs to the shared timeline reader and diagnostic spans. |
| `src/render-package/production-reference-inspector.ts` | Provides the same composition-reference parser to ordinary startup and isolated inspection. |
| `src/approvals/approval-workflow-service.ts` | Supports read-only approval inspection and traces current approval metadata; inspection does not initialize approval storage. |
| `src/timeline/production-timeline-service.ts` | Shares current timeline validation within a pass and avoids duplicate input reconstruction. |
| `src/timeline/timeline-input-reader.ts` | Traces current editorial, narration, timing, caption and numeric input reads. |
| `src/narration/production-speech-timing-service.ts` | Traces raw/persisted timing, audio hashes and numeric context while preserving independent validation. |
| `src/narration/numeric-speech-service.ts` | Exposes nested numeric-read costs to inspection diagnostics without changing numeric acceptance. |
| `src/narration/narration-activation.ts` | Refuses recovery writes during inspection, checks activation changes, and reuses terminal-journal parsing only after fresh byte equality. |
| `src/timeline/numeric-acoustic-references.ts` | Reuses detached numeric resolver preparation and group hashes for exact matching inputs; each caller still resolves its own authority. |
| `src/timeline/speech-edge-contexts.ts` | Builds prepared context lookups for repeated boundary checks against the same evidence. |
| `src/timeline/scene-acoustic-boundaries.ts` | Prepares scene validation once per caller while preserving checks on every boundary. |
| `src/timeline/pacing-validation.ts` | Uses prepared scene validation during coverage checks; owns its own acceptance result. |
| `src/timeline/pacing-derived-timing.ts` | Uses prepared scene validation during derived timing checks; does not borrow coverage approval. |
| `src/production-workflow/production-workflow-service.ts` | Provides narrow package readiness and partial full-workflow resources, sharing package/render inspection when requested. |
| `src/production-workflow/bounded-workflow-reads.ts` | Bounds a workflow request's reads and holds resource/task admission until actual settlement. |
| `src/production-workflow/node-workflow-resource.ts` | Runs auxiliary workflow reads in workers and owns cancellation and confirmed cleanup. |
| `src/production-workflow/production-workflow-read-worker.ts` | Reads package-request and quality resources without initialization, recovery, provider execution or assessment writes. |
| `src/backend/start.ts` | Wires trusted worker configuration, shared production readers, workflow auxiliaries and shutdown. |
| `src/backend/server.ts` | Exposes direct/aggregate/narrow reads, propagates disconnect cancellation, and drains inspections during server close. |
| `src/backend/workflow-projection.ts` | Preserves canonical dashboard guidance, including known missing-package blockers during temporary inspection failure. |
| `src/shared/shell-contracts.ts` | Publishes narrow-read DTOs and partial render-resource failure metadata. |
| `src/frontend/api-client.ts` | Calls the narrow route and forwards abort signals for readiness/render reads. |
| `src/frontend/use-package-action.ts` | Owns saved-action feedback, separate readiness/dashboard refreshes, read-only retry, and rejection of obsolete completions. |
| `src/frontend/App.tsx` | Wires mutation acknowledgment, shared workflow loading, task selection and current-ready Start render gating. |
| `src/frontend/app-state.ts` | Applies authoritative readiness resources without reopening the project or replacing newer state. |
| `src/frontend/package-evidence-panel.tsx` | Displays retained preview/package/approval evidence with freshness labels; retained evidence cannot enable rendering. |
| `src/frontend/production-workflow-presentation.ts` | Distinguishes checking/unavailable readiness from actual authoring recovery. |
| `src/frontend/styles.css` | Styles saved-action, checking, failure and retained-evidence feedback. |
| `src/narration/narration-stage.ts` | Keeps stale script approval blocking and recommends audio regeneration before downstream timing/package work. |
| `src/frontend/numeric-speech-panel.tsx` | Distinguishes optional pronunciation overrides from expression-specific review and general recovery issues. |
| `README.md` | Points operators to readiness timing, setup and retry guidance. |
| `docs/render-package.md` | Documents deadlines, prerequisites, failure handling and representative measurement limits. |
| `docs/numeric-speech.md` | Explains optional pronunciation overrides, required review and successor subtitle timing after narration changes. |

Focused integration, authority, worker/process cleanup, preparation and mounted UI coverage lives in `tests/34_render-readiness-timeout/`. Measurement harnesses, profiles and historical handoffs live in this change's `evidence/` directory.

## How It Fits Together

Import or approval returns its domain result. The UI shows saved success immediately, then calls `GET /api/projects/:projectId/production-workflow/package-readiness` with optional `packageTaskId`; dashboard reconciliation runs independently. The route gathers durable package/task/output resources and one renderer inspection. The parent admits one expensive inspection per project and starts a read-only worker. Package readiness, approval and execution consumers share validation within each of two fresh passes; parent tool checks run once. Matching final package evidence and activation checks permit ready publication. Start render independently revalidates before enqueue and immediately before command execution.

Missing, stale or changed members/upstream inputs/approval return typed blockers; pending narration recovery returns a named `activation-recovery` failure without repairing files. Timeout, cancellation, competing inspection and unexpected check errors return `inspection-timeout`, `inspection-cancelled`, `inspection-busy` or `inspection-check-failed`, with check/timing metadata and `retry-readiness-check`; sibling logs/outputs remain readable. Late results cannot restore readiness, and admission remains held until worker exit and outstanding reads settle.

## Entry Points

- `src/render/storyboard-renderer-service.ts :: createStoryboardRendererService / readPackagePreflight` — start here for admission, two-pass validation and launch freshness.
- `src/production-workflow/production-workflow-service.ts :: createProductionWorkflowService` — start here for narrow and aggregate resource assembly.
- `src/frontend/use-package-action.ts :: usePackageAction` — start here for saved success, refresh ownership and retry behavior.

## Key Decisions in Plain Language

- **What:** Isolate expensive domain reads in a terminable, strictly read-only worker; keep tools in the parent. **Why:** CPU-heavy validation must not prevent deadline dispatch, and termination must not interrupt recovery writes.
- **What:** Share complete service reads only within a validation pass, with two fresh passes and independent launch checks. **Why:** Removing duplicate work must preserve detection of changed package bytes, sources, approval and activation state.
- **What:** Reuse pure numeric/scene preparation and terminal-journal parsing only for equal fresh inputs, within one active inspection. **Why:** Profiling identified repeated hashing, context construction and journal validation as substantial costs; completed readiness is never cached.
- **What:** Treat response completion and cleanup as separate events, retaining admission until cleanup is confirmed. **Why:** A timeout must not allow retries to pile more work onto an abandoned operation.
- **What:** Use the existing blocked/partial result shapes plus a narrow refresh route, and acknowledge saved mutations separately. **Why:** This documented design divergence preserves callers and readable evidence; the later approved 60-second policy supersedes the original 15-/30-second limits and under-ten-second target, while discovery remains five seconds.

## What This Slice Does NOT Own

- Package authoring, regeneration, approval policy or persisted package/approval format changes remain with their existing owners.
- Narration transaction repair stays with ordinary narration operations; inspection only reports required recovery.
- Acoustic boundary policy and the unfinished `improve-acoustic-boundary-recovery` change remain separately owned.
- General project-open acceleration, persistent validation caches and journal compaction are outside scope.
- The readiness deadline does not limit acoustic generation, render execution or output inspection. This slice's acceptance did not run a live final render.
- Historical performance evidence does not establish live mounted-storage latency: six fresh real-tool HTTP reads took roughly 14.7–15.3 seconds on a warm ext4 copy under the earlier 30-second policy. The 60-second follow-up verifies contracts, not a new representative performance measurement; see [policy evidence](evidence/policy-60s.md).

## How to Verify

Run the focused public-contract and integration suite, then type-check:

```sh
npm test -- tests/34_render-readiness-timeout --maxWorkers=2
npm run build
```

The suite needs local HTTP, worker and child-process capabilities. It covers current deadline behavior, partial HTTP/client resources, authority changes, launch freshness, actual cleanup, and mounted mutation/failure/retry flows. The recorded 60-second follow-up passed 362 tests across 15 files and the build; the earlier full-repository gate passed 3,392 tests with eight opt-in skips. These are recorded results, not checks rerun while writing this document. Real-project timing and preservation procedures are recorded in [Phase 2 evidence](evidence/phase-2.md#task-64-current-policy-runtime-acceptance).
