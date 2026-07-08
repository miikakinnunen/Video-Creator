# Architecture: fix-source-workflow-local-runtime

## What This Slice Built

The local shell can now run the source workflow instead of stopping at a `501` in the Sources tab. Local startup creates the source service with real Brave Search discovery, page fetch, and readable-text extraction adapters, the backend exposes route-backed source actions, and the frontend can discover, add, capture, review, and approve sources while showing provider configuration problems as workflow issues.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/sources/runtime-adapters.ts` | Owns the local runtime adapters for Brave Search discovery, HTTP page fetching, and conservative readable-text extraction. It does not choose providers, persist source records, or register artifacts. |
| `src/backend/start.ts` | Builds the local shell dependency graph and injects `SourceDiscoveryCaptureService` with workspace, provider configuration, Brave discovery, runtime fetch, and readable extraction. It does not define routes or add screenshot capture by default. |
| `src/backend/server.ts` | Exposes the source workflow read model and source operation routes. It delegates source work to the source service and maps persisted source records into shell DTOs. |
| `src/shared/shell-contracts.ts` | Defines the shared request, response, source row, readiness, approval, and unavailable DTO shapes used by backend routes and frontend code. It does not read project files or call services. |
| `src/frontend/api-client.ts` | Adds typed browser client methods for source discovery, manual URL intake, capture, and readiness approval. It only sends route requests and parses transport failures. |
| `src/frontend/App.tsx` | Renders the Sources tab from the workflow read model, including readiness counts, source rows, operation controls, recovery actions, and inline provider or validation issues. |
| `.env.example` | Documents that `BRAVE_SEARCH_API_KEY` may be blank and that the UI should then show a provider configuration issue. |
| `REAMDE.md` | Documents local setup for `BRAVE_SEARCH_API_KEY` and the expected missing-key behavior. |
| `tests/11_fix-source-workflow-local-runtime/` | Focused tests for runtime adapters and local startup source-service wiring. |
| `tests/08_local-frontend-backend-shell/server.test.ts` | Shell route coverage for source workflow availability, operation delegation, provider-invalid results, and unavailable fallbacks. |
| `tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx` | Frontend coverage for the route-backed Sources tab controls, rows, approval state, and inline source operation issues. |

## How It Fits Together

    Sources tab -> api-client.ts
              -> /api/projects/:projectId/sources/*
              -> server.ts source route
              -> SourceDiscoveryCaptureService
              -> Brave discovery / runtime fetch / readable extractor
              -> source collection + readiness
              -> ShellSourceWorkflowReadModelDto back to the UI

On the happy path, each source operation returns `{ result, workflow }`, where `result` is the domain service outcome and `workflow` is a freshly read source workflow state. If the source dependency is missing, the backend returns HTTP `501` with `{ status: "unavailable", code: "source-workflow-unavailable" }`. If `BRAVE_SEARCH_API_KEY` is missing or invalid, discovery returns a structured `provider-invalid` result that the frontend renders inline instead of treating it as a route crash.

## Entry Points

- `src/backend/start.ts :: createLocalShellServerDependencies` - start here to see how the local runtime constructs and injects the source workflow service.
- `src/backend/server.ts :: readSourceWorkflow` - start here to understand how persisted source state becomes the shell read model.
- `src/frontend/App.tsx :: SourcesTab` - start here for the operator workflow and UI handling of source operations.

## Key Decisions in Plain Language

- **What:** Runtime adapters implement the existing source service interfaces. **Why:** The domain service stays the single owner of source orchestration and persistence.
- **What:** Brave Search is the only automatic discovery adapter in this slice. **Why:** It matches the current default provider and the existing `BRAVE_SEARCH_API_KEY` validation contract.
- **What:** Page fetching uses Node `fetch`, followed by a conservative local extractor. **Why:** The first local runtime path stays dependency-light while keeping extraction replaceable later.
- **What:** The read route returns a full source workflow DTO, not an issues-only shape. **Why:** The Sources tab needs counts, approval state, origins, artifacts, statuses, and row actions from one refresh path.
- **What:** Missing discovery credentials are workflow state, not transport failure. **Why:** Operators need actionable guidance in the Sources tab, and the route should still prove the source workflow is reachable.

## What This Slice Does NOT Own

- Does not implement OpenRouter Perplexity/Sonar discovery; only Brave Search is wired for automatic local discovery.
- Does not require or configure Playwright/Chrome screenshot capture during default local source capture.
- Does not automatically discover or capture sources during project creation; the Sources tab remains operator-driven.
- Does not redesign downstream research brief, script, storyboard, narration, render, or output generation.
- Does not replace the existing source domain service; it makes that service reachable from the local shell runtime.

## How to Verify

    npm test -- tests/11_fix-source-workflow-local-runtime tests/08_local-frontend-backend-shell
    npm run build
    npm test
