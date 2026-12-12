# Architecture: Recover Render Tracking Across Tabs

## What This Slice Built

The project shell keeps tracking a known render attempt while the operator moves between workflow tabs. Render and the workflow navigator show the last verified status and check time, and the operator can resume tracking after repeated read failures. When the attempt finishes, the shell shows the result immediately and refreshes the dashboard and relevant tab data so Review & Publish can show the new output on the current tab.

## Module Map

| File | Responsibility |
| --- | --- |
| `src/backend/server.ts` | Registers the attempt-observation GET and returns a typed HTTP 503 when the renderer is unavailable. |
| `src/render/storyboard-renderer-service.ts` | Reads the persisted current attempt and runs existing restart repair when needed. |
| `src/render/index.ts` | Defines the attempt fields and the `available`, `none`, and `blocked` results. |
| `src/index.ts` | Exports the renderer observation types from the package root. |
| `src/shared/shell-contracts.ts` | Defines the HTTP response, including the project-scoped `unavailable` result. |
| `src/frontend/api-client.ts` | Calls the attempt route and forwards cancellation on observation, dashboard, and discovery reads. |
| `src/frontend/use-render-observation.ts` | Validates attempt evidence and manages polling, retries, and read-only resume for the selected project. |
| `src/frontend/use-render-refresh.ts` | Runs one terminal refresh at a time for each resource and exposes its checking state and retry. |
| `src/frontend/read-with-deadline.ts` | Enforces browser read deadlines and forwards cancellation for polling and refreshes. |
| `src/frontend/App.tsx` | Connects Start and Render reads to the observer, coordinates terminal refreshes, and matches output selection and quality evidence. |
| `src/frontend/app-state.ts` | Applies current dashboard and tab updates while preserving readable evidence when an individual resource is unavailable. |
| `src/frontend/presentation-components.tsx` | Renders navigator status, a separate recommendation label, and the tracking details and controls. |
| `src/frontend/styles.css` | Lays out the navigator tracking details and recovery controls. |
| `src/shared/render-read-budgets.ts` | Defines the shared 300-second render readiness allowance. |
| `src/render/render-inspection.ts` | Uses and re-exports the shared readiness allowance for backend inspection. |

## How It Fits Together

The default browser app in `src/frontend/main.tsx` uses the shell client, and the default backend in `src/backend/start.ts` supplies the renderer. Start, including an already-active response, or a Render read can give `App` the identity of an active attempt. The observer calls `GET /api/projects/:projectId/render/attempt-observation` and shares verified status with Render and the navigator. Tab changes keep the same observer. Project exit or switch cancels it, and a newer attempt supersedes it. A verified terminal status stops polling and triggers independent reads for the dashboard, visible Render or Review & Publish evidence, and output discovery when Review & Publish is selected. Discovery can show a new output while other reads are pending and keeps a still-discoverable explicit historical selection.

The route returns `none` when there is no attempt, `blocked` with recovery information when the repository cannot establish the current attempt, and HTTP 503 with `unavailable` when the renderer is missing. For a tracked attempt, unusable evidence or a failed read follows the retry policy and can pause tracking with the last verified status and **Resume render tracking** still available. Failed terminal refreshes preserve readable evidence and expose a retry for the affected read, while Start requires current package and attempt evidence.

## Entry Points

- `src/frontend/App.tsx` → `App` connects the project, workflow navigator, and terminal refreshes.
- `src/frontend/use-render-observation.ts` → `useRenderObservation` controls attempt validation, polling, and resume.
- `src/render/storyboard-renderer-service.ts` → `readAttemptObservation` shows how the HTTP route gets attempt evidence from storage.

## Key Decisions in Plain Language

- Poll the attempt-only route so frequent checks can skip readiness, logs, output discovery, and quality work. Existing restart repair can record an abandoned attempt as failed with `render-attempt-interrupted` and append a diagnostic entry. Routine polls only read.
- Keep one poll in flight per selected project, normally one second apart. A read has five seconds to finish, failures retry after one and two seconds, and a valid response or manual resume resets the retry budget. This keeps the last verified status visible when reads stall.
- Show terminal status before its follow-up reads finish so the result and any newly discovered output can appear promptly. Dashboard and selected-tab evidence have 305 seconds to allow for the server’s 300-second readiness budget, and independent discovery has five seconds.
- Keep an explicit output choice by attempt ID and output hash, with artifact ID and path as the legacy fallback, so a newer render cannot take over a still-available historical selection. Quality guidance requires matching project, attempt, and output hash.
- Require matching current attempt evidence and current package approval and readiness before enabling Start, so a terminal status alone cannot authorize a launch.

## Ownership Boundaries

- The existing renderer owns execution deadlines, restart handling, and output promotion. The deadlines here govern browser reads.
- Tracking belongs to the currently selected project. Opening a project again can establish a fresh observer from current attempt evidence.
- The existing package, quality assessment, and publication workflows own their approval and validation rules. The shell refreshes their evidence and checks that it matches the current package or output.

## How to Verify

Run the focused route, client, and mounted-shell suite from the repository root with local loopback access for the default-backend HTTP tests.

```sh
npm test -- tests/39_recover-render-tracking-across-tabs --maxWorkers=2
```

The completed integration check also exercised the default backend and Chrome at wide and narrow widths, including keyboard resume and playback of a newly discovered output. [Phase 2 browser evidence](evidence/phase-2.md#task-42)
