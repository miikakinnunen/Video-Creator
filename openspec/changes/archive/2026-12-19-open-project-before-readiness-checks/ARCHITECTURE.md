# Architecture · Open project before readiness checks

## What This Slice Built

Opening a project now shows its workspace and seven-stage navigator as soon as the backend validates its manifest. The dashboard checks workflow readiness in the background. Operators can inspect stages during the wait, and actions that depend on readiness become available when the required evidence arrives.

## Module Map

| File | Responsibility |
|---|---|
| `src/shared/shell-contracts.ts` | Defines `ShellProjectWorkspaceDto` with the project ID, title, update time, and `workflowStatus: "pending"`. |
| `src/backend/server.ts` | Registers the manifest-only workspace GET and returns guided recovery when the manifest is missing or invalid. |
| `src/frontend/api-client.ts` | Exposes the abortable `readProjectWorkspace` call alongside the canonical dashboard read. |
| `src/frontend/App.tsx` | Opens the workspace, starts and retries the dashboard read, and loads selected stages using the mounted project ID. |
| `src/frontend/app-state.ts` | Stores workspace metadata separately from dashboard evidence and applies results for the current project and request. |
| `src/frontend/workflow-presentation.ts` | Builds the pending stage list and guidance while readiness is being checked. |
| `src/frontend/presentation-components.tsx` | Renders workflow tabs with separate keyboard focus and selection states. |
| `src/frontend/read-with-deadline.ts` | Supplies the 30-second project entry deadline and the separate background dashboard deadline. |
| `tests/46_open-project-before-readiness-checks/project-entry.test.ts` | Verifies the typed client and default backend routes, including manifest freshness and recovery. |
| `tests/46_open-project-before-readiness-checks/workspace-opening.frontend.test.tsx` | Verifies pending navigation, deadline and retry behavior, creation, and stale responses. |
| `tests/33_narration-timeline-fix-and-loading-performance/discovery-browser.frontend.test.tsx` | Exercises discovery and Open through separate entry and dashboard reads. |
| `tests/42_bound-workflow-reads-and-preserve-timeout-context/project-opening.frontend.test.tsx` | Verifies bounded opening and card-level recovery. |

## How It Fits Together

Open calls `GET /api/projects/:projectId/workspace`. The backend loads the current manifest, and the shell uses the response to mount the header and navigator with workflow guidance pending. Selecting a stage immediately starts that stage's reads. After the workspace mounts, the shell starts one `GET /api/projects/:projectId` for the canonical dashboard. The first accepted dashboard supplies the recommended stage if the operator has yet to select one. An explicit stage selection and any selected package task carry forward when the dashboard updates. Confirmed creation can mount directly from the project metadata in its response.

A missing or invalid manifest returns HTTP 404 with `kind: "not-found"` and a `reload-project` choice, and entry failures appear on the affected project card. A dashboard timeout, HTTP error, or network error shows **Retry workflow readiness** in the mounted workspace and keeps readable stage content visible. Retry starts a fresh dashboard GET using the mounted project ID.

## Entry Points

- `src/frontend/App.tsx` · `handleOpenProject` starts project entry and assigns the request to the current navigation.
- `src/backend/server.ts` · `GET /api/projects/:projectId/workspace` shows how manifest validation becomes an entry response or guided recovery.
- `src/frontend/App.tsx` · `readRefreshDashboard` handles background readiness, retries, and checks whether the response still applies.

## Key Decisions in Plain Language

- Open rereads the manifest because the title or project folder may have changed since discovery.
- The shell stores project identity and dashboard evidence separately so it can load a selected stage without guessing which actions are available.
- The background dashboard read has its own browser deadline, renewed on each retry. The completed slice used 20 minutes. The Book of Enoch follow-up in `planning/issues/2026-12-19-book-of-enoch-render-readiness-timeout.md` records the working-tree change to 12 minutes.
- The shell checks the project ID, navigation, and request sequence before applying a dashboard result or error so late responses cannot overwrite a newer project view or refresh.
- Injected clients without `readProjectWorkspace` keep their dashboard-based entry path. The default browser client uses the workspace route.

## Ownership Boundaries

- Domain readiness services own validation, inspection limits, and performance.
- The canonical dashboard owns workflow guidance. Stage-specific routes supply the evidence required for their actions, and the renderer enforces launch prerequisites.
- Existing project creation and mutation endpoints own writes and acknowledgements. Workspace readiness retry is a read of the confirmed project.

## How to Verify

```sh
npm test -- tests/46_open-project-before-readiness-checks/project-entry.test.ts tests/46_open-project-before-readiness-checks/workspace-opening.frontend.test.tsx --maxWorkers=2
```

The phase evidence records the default Chrome run through Vite and Fastify, including keyboard navigation during deferred readiness, dashboard-only retry, and opening another project while the earlier read was pending. [Default browser proof](evidence/phase-1.md#task-31)
