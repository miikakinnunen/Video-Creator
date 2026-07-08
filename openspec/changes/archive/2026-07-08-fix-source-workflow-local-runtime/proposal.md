## Why

The local frontend currently reaches the Sources tab but the backend returns `501` for source readiness because local startup does not construct or inject the source service. This blocks the intended operator workflow at runtime: discover sources from the project topic, add manual URLs, capture pending pages, recover failed captures, and approve the source set before downstream artifact work.

## What Changes

- Wire a real `SourceDiscoveryCaptureService` into local backend startup using the existing workspace and provider configuration services.
- Add local runtime adapters for Brave Search discovery, HTTP page fetching, and conservative readable text extraction; leave browser screenshot capture optional until the browser dependency is explicitly available.
- Expose missing source workflow routes through the local shell backend:
  - `POST /api/projects/:projectId/sources/discover`
  - `POST /api/projects/:projectId/sources/manual-url`
  - `POST /api/projects/:projectId/sources/capture`
  - `POST /api/projects/:projectId/sources/approve-readiness`
- Preserve existing recovery routes and make the existing source read route return the broader readiness/source collection view the frontend needs, not a contradictory empty/issues-only state.
- Extend the browser API client and Sources tab with controls for discovery, manual URL intake, capture, approval, readiness counts, source rows, and provider/configuration failure states.
- Add backend route, adapter, frontend workflow, and local smoke coverage so the Sources tab no longer returns `501` under `start.sh`.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `source-discovery-capture`: Clarify that the source operations must be reachable from local runtime adapters and return operator-usable provider/configuration issues when discovery cannot run.
- `local-frontend-backend-shell`: Extend the local shell source route and UI contract from issue recovery only to the complete source workflow used by the Sources tab.
- `provider-configuration`: Clarify that local startup must turn missing discovery provider credentials, especially `BRAVE_SEARCH_API_KEY`, into structured operator-facing source workflow issues instead of route failures.

## Impact

- Affected backend files include `src/backend/start.ts`, `src/backend/server.ts`, shared shell contracts, and new source adapter modules under `src/sources/` or a backend-local adapter folder.
- Affected frontend files include `src/frontend/api-client.ts`, `src/frontend/App.tsx`, and source tab styling/tests.
- Affected tests include local shell backend route tests, frontend shell tests, adapter parsing/extraction tests, and a headed or equivalent runtime smoke check against the local app.
- External dependency impact is limited to the existing Brave Search provider credential (`BRAVE_SEARCH_API_KEY`) and the Node runtime `fetch`; no new paid provider is required for the default path.
