# Architecture: Local Frontend Backend Shell

## What This Slice Built

This slice added a local operator shell for the news-to-video workflow: a Fastify backend that exposes existing workspace, provider, source, asset, artifact, approval, and recovery services through typed local routes, plus a Vite/React frontend that lets an operator browse projects, open a stage dashboard, review issues, edit/import artifacts, approve work, request regeneration, and see future media stages as explicit placeholders.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/shared/shell-contracts.ts` | Owns the shared route DTOs, request bodies, stage IDs, placeholder statuses, and recovery choice types used by backend routes, frontend code, and smoke tests; it does not read project files or call services. |
| `src/shared/index.ts` | Re-exports the shared shell contracts as the public shared module boundary. |
| `src/backend/server.ts` | Owns the Fastify server factory, route registration, dependency injection shape, and local HTTP translation into existing services; it does not construct domain services or own persistence. |
| `src/backend/workflow-summaries.ts` | Converts existing service outputs into shell dashboard summaries, last-valid-stage resume targets, approval/handoff summaries, and media placeholder states; it does not mutate workflow state. |
| `src/backend/start.ts` | Wires the local backend startup command with default workspace/provider services and `VIDEO_CREATOR_*` environment overrides; it does not define routes. |
| `src/backend/index.ts` | Re-exports the backend server and summary adapters as the public backend module boundary. |
| `src/frontend/api-client.ts` | Owns the typed browser API client and route literals consumed by the React app; it does not read project files or make workflow decisions. |
| `src/frontend/app-state.ts` | Owns reducer state for project discovery, dashboard selection, selected stage data, recovery banners, route errors, and disabled action slots. |
| `src/frontend/App.tsx` | Owns the visible operator shell: project browser, dashboard frame, stage tabs, source issue actions, artifact controls, approval/regeneration controls, recovery choices, and guarded stage payload rendering. |
| `src/frontend/main.tsx` | Mounts the React app into `#root` and wires the production API client. |
| `src/frontend/index.ts` | Re-exports the frontend app, state model, and API client as the public frontend module boundary. |
| `src/frontend/index.html` | Provides the Vite HTML shell and root mount element. |
| `src/frontend/styles.css` | Owns responsive and accessible styling for the local shell UI. |
| `package.json` | Adds Fastify, React, Vite, jsdom/testing dependencies, and `dev:backend`, `dev:frontend`, `build:shell`, and `test:shell` scripts. |
| `vite.config.ts` | Configures the React frontend root at `src/frontend`, dev server on `127.0.0.1:5173`, and build output at `dist/frontend`. |
| `vitest.config.ts` | Keeps normal service tests in the node project and routes `*.frontend.test.ts(x)` shell tests through jsdom. |
| `tsconfig.json` | Adds DOM/React JSX compilation support while keeping the repo on strict no-emit TypeScript checks. |
| `tests/08_local-frontend-backend-shell/server.test.ts` | Smoke-tests backend route groups through Fastify injection. |
| `tests/08_local-frontend-backend-shell/workflow-summaries.test.ts` | Smoke-tests the backend summary adapters and media placeholder summaries. |
| `tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx` | Smoke-tests the React workflow through an injected `ShellApiClient` and visible UI roles/labels. |

## How It Fits Together

```
operator opens frontend
  -> App state loads projects through ShellApiClient
  -> Fastify route in createLocalShellServer
  -> injected domain service performs the read or mutation
  -> route returns shell DTO or typed recovery payload
  -> App refreshes the selected stage and shows badges, issues, controls, or placeholders
```

The backend returns typed recovery-style payloads for missing dependencies, missing projects, validation failures, corrupted metadata, external changes, and stale-stage states instead of letting raw errors leak into the UI. The frontend catches `ShellApiError`, surfaces its message or recovery choices, and keeps route payloads narrowed through local guards before rendering. Stage-note editing is intentionally shell-only state for now, because the artifact service does not yet have durable note persistence.

## Entry Points

- `src/backend/server.ts :: createLocalShellServer` - start here to understand every backend route and which service dependency handles it.
- `src/frontend/App.tsx :: App` - start here to understand the project browser, dashboard tabs, recovery display, and stage action flow.
- `src/shared/shell-contracts.ts` - start here when changing a route body, dashboard DTO, stage ID, placeholder state, or recovery choice.

## Key Decisions in Plain Language

- **What:** The backend is a local orchestration layer with injected services. **Why:** Existing services remain the owners of project files, validation, and durable workflow behavior.
- **What:** The frontend and backend share route contracts from `src/shared`. **Why:** Route shapes stay stable across server handlers, browser calls, and smoke tests without adding OpenAPI tooling yet.
- **What:** The UI is organized around the seven workflow stages: Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs. **Why:** This matches the operator's normal path and supports resume to the deepest valid stage.
- **What:** Narration/Subtitles, Render, and Outputs are explicit readiness placeholders. **Why:** The shell can reserve the future workflow surface without pretending media generation exists in this slice.
- **What:** Some stage payloads are still accepted as `unknown` and narrowed inside `App.tsx`. **Why:** The current backend route surface mixes shell DTOs with existing service payloads, so guarded rendering is safer until the DTOs are tightened.

## What This Slice Does NOT Own

- Does not implement real TTS generation, subtitle timing/export, rendering, FFmpeg execution, output publishing, thumbnails, analytics, or timeline editing.
- Does not replace existing workspace, source, asset, artifact, approval, provider, or handoff services as persistence owners.
- Does not add multi-user auth, remote deployment, or public APIs; the server is local-only.
- Does not make stage notes durable through the artifact service yet; `/api/projects/:projectId/artifacts/stage-note` returns a typed shell response only.
- Does not guarantee final DTO purity for every stage payload yet; the frontend still guards some mixed service responses locally.

## How to Verify

    npm run build
    npm run test:shell
