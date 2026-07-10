## Why

Imported research/script/storyboard artifact sets are validly persisted as `active.json`, but the local shell does not translate the loaded artifact set into the `artifacts[]` read model that the frontend renders. Operators therefore cannot review or approve Research Brief, Script, or Storyboard content from the browser workflow, and normal blocked narration preview states are surfaced as alarming HTTP failures instead of in-tab guidance.

## What Changes

- Convert the active artifact-set route into a local-shell artifact review read model containing Research Brief, Script, and Storyboard stage summaries.
- Expose editable fields for research summaries, script sections, storyboard scene text fields, and review flag resolution controls using paths already accepted by the artifact edit service.
- Include approval and handoff summaries in artifact stage reads so approval/regeneration controls work from refreshed stage state.
- Treat narration preview `blocked` state as a normal route payload for read operations, while preserving blocking HTTP behavior for mutating narration operations.
- Add backend and frontend smoke coverage proving imported artifacts become visible and missing narration audio renders as workflow guidance.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `local-frontend-backend-shell`: Artifact review stage reads and narration preview blocked-state handling become explicit local shell behavior.

## Impact

- Affected code: `src/backend/server.ts`, `src/backend/workflow-summaries.ts` or a new shell read-model adapter, `src/shared/shell-contracts.ts`, `src/frontend/App.tsx`, and local shell tests.
- Affected APIs: `GET /api/projects/:projectId/artifacts/active` response shape changes from the raw artifact service load result to the shell artifact review read model expected by the frontend; `GET /api/projects/:projectId/narration/preview` returns blocked preview payloads with HTTP 200 for readable workflow states.
- No new external services, credentials, environment variables, ports, binaries, or provider settings are introduced.
