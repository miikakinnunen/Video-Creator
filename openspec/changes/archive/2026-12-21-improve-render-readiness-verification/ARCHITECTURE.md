# Render Readiness Verification Architecture

## What This Slice Built

The Render and Review & Publish tabs can keep waiting long enough to show the result of a slow readiness check. The result tells the operator whether the current package is ready or which checks need attention. When readiness verifies saved scene timing, each worker builds the pronunciation reference once per verification pass and uses it to check every affected scene transition against the original audio.

## Module Map

| File | Responsibility |
|---|---|
| `src/shared/render-read-budgets.ts` | Defines the default 30-minute server readiness limit. |
| `src/render/render-inspection.ts` | Applies the operation deadline, passes the effective limit to the worker, returns partial results, and signals when cleanup has finished. |
| `src/render/production-inspection-worker.ts` | Runs package and timeline checks with the supplied limit and asks the parent process to check tools. |
| `src/frontend/read-with-deadline.ts` | Defines browser wait times and handles delayed checking feedback, cancellation, and browser expiry. |
| `src/frontend/App.tsx` | Coordinates project opening, dashboard reads, and refreshes after a render attempt finishes. Applies results to the current view. |
| `src/frontend/workflow-stage-read.ts` | Chooses the wait time for each workflow stage and requests its evidence. |
| `src/frontend/use-package-action.ts` | Refreshes readiness after import or approval and retries the narrow readiness GET when needed. |
| `src/frontend/use-render-refresh.ts` | Applies the wait time and active-view scope supplied by the shell to a render refresh. |
| `src/timeline/recovery-pacing-reader.ts` | Creates the preparation for one verification pass and checks saved scene transitions against current evidence and native audio. |
| `src/timeline/numeric-reference-authority.ts` | Builds the pronunciation reference from a detached copy of the current inputs and binds it to that copy. |
| `src/timeline/recovery-pacing.ts` | Checks saved boundaries against current sources and reconstructs the recorded acoustic measurements for replay. |
| `src/timeline/boundary-preview-reader.ts` | Binds each transition to its source words and audio and checks whether a reviewed cut is still eligible. |
| `src/timeline/scene-speech-boundaries.ts` | Matches storyboard transitions to the current spoken words and their timing. |
| `src/timeline/scene-silence-planner.ts` | Checks the original audio for silence and determines which pauses are safe. |
| `src/timeline/speech-edge-contexts.ts` | Builds the word groups and audio ranges needed to check each transition. |
| `src/timeline/scene-acoustic-boundaries.ts` | Checks the reconstructed evidence and verifies cut placement and speech order. |
| `src/diagnostics/read-inspection.ts` | Records timing for synchronous reference resolution within the enclosing inspection. |
| `README.md` | Gives operators the readiness limits, retry guidance, and setup links. |
| `docs/render-package.md` | Documents tool setup, inspection limits, cleanup, and how to diagnose slow or blocked reads. |

The dedicated regressions live under `tests/47_improve-render-readiness-verification/`.

| File in that directory | Responsibility |
|---|---|
| `backend-deadlines.test.ts` | Tests the former cutoff, the shared server limit, and the limit supplied to a real worker. |
| `browser-deadlines.frontend.test.tsx` | Tests mounted readiness observations and the timing of their retry and feedback. |
| `pacing-verification.test.ts` | Checks one resolution per pass, saved identities, and changed-source outcomes. |
| `fixtures/refined-recovery.ts` | Builds deterministic audio and saved evidence for several scene transitions. |
| `__snapshots__/pacing-verification.test.ts.snap` | Records the expected identities of saved and reconstructed evidence. |

## How It Fits Together

The shell sends `GET /api/projects/:projectId/production-workflow?includeRender=true` for the Render view. The default backend starts the renderer inspection and package-request workers. Both reach timeline readiness through the usual production readers. Inside each pacing pass, the verifier uses one prepared pronunciation reference to check source bindings, reconstruct saved measurements, and check individual cuts against native audio. The timeline service then rereads the source and saved review independently. When direct preflight can return ready, the renderer runs a second fresh validation pass and checks that package, approval, and upstream evidence stayed current. Enqueue and command invocation each resolve current execution inputs again.

A stale package, changed source, or unavailable tool produces structured blockers with recovery guidance. Busy or timed-out inspection returns typed retry information and leaves independently available results readable. A browser deadline has its own recovery message, and read-only retry starts a fresh observation. The server keeps an earlier inspection registered until its worker and outstanding work have finished.

## Entry Points

- `src/backend/start.ts` → `createLocalShellServerDependencies` wires both default workers and the workflow service.
- `src/frontend/workflow-stage-read.ts` → `observeStageData` shows how the shell chooses the request and its wait time.
- `src/timeline/recovery-pacing-reader.ts` → `verifyRecoveryPacingPlan` shows where preparation begins and how it reaches source and audio checks.

## Key Decisions in Plain Language

- **Give the server and browser separate time limits.** The server defaults to 30 minutes. Inspection-bearing views wait 30 minutes 15 seconds, and a full dashboard read or retry waits 32 minutes, giving the browser time to receive a typed server result.
- **Keep faster reads on shorter limits.** Tool discovery stays capped at 5 seconds per subprocess or the remaining inspection time, whichever is shorter. Light project and stage reads use 30 seconds, ordinary Narration uses 5 minutes 15 seconds, and output-only refresh uses 5 seconds.
- **Reuse the reference within one pass.** Source binding, measurement replay, and cut checks all use the same validated inputs. Each fresh pass and each worker builds its own reference so changed inputs are evaluated afresh.
- **Check current evidence before launch.** A ready result describes the package at inspection time. Fresh checks before enqueue and command invocation protect against changes to approval, upstream evidence, and package files.

## Related Responsibilities

- The existing journal readers own journal scanning and activation recovery.
- The handoff workflow owns recovery for a selected package-authoring task.
- Render execution and output inspection keep their own time limits. Existing timeline storage continues to read the same saved evidence formats.

## How to Verify

From the repository root, use Node 22 or newer with local loopback and child-process execution available.

```bash
npm test -- tests/47_improve-render-readiness-verification tests/34_render-readiness-timeout/default-inspection-wiring.test.ts --maxWorkers=2
```

The slice tests cover both fresh passes, exact evidence identities, browser checking and retry, and the worker deadline. The default startup suite exercises the HTTP routes, cancellation, and actual worker cleanup. The disposable workload measurements and final suite results are recorded in the [verification evidence](evidence/phase-2.md#final-gate).
