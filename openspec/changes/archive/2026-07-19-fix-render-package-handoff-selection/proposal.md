## Why

Render-package handoffs are durable on disk, but the local shell treats the selected task as temporary React state: action refreshes and browser reloads lose the task identity, structured import failures disappear, and operators are pushed toward unnecessary replacement requests. The default restart-local task ID allocator can also reuse an existing `local-shell-N` identity and overwrite durable handoff files, so selection cannot be made reliable without making task creation collision-safe.

## What Changes

- Add project-scoped handoff discovery that returns stable summaries for existing `render-package` tasks without requiring callers to inspect task directories.
- Make handoff request creation reserve a unique task identity and refuse to overwrite any existing request, status, or result files, including after backend restart.
- Expose discovered render-package handoffs through the production workflow read model and local API.
- Let operators explicitly select an existing render-package handoff and preserve that selection across stage actions, project navigation, and browser reload through a stable URL identity.
- Keep import, status, rerun, and recovery actions bound to the selected task and display structured successful or failed mutation outcomes before refreshing that same task.
- Prefer an existing unfinished handoff when no explicit selection is present, while keeping new request creation an explicit operator action.
- Add service, route, client, reducer, and frontend coverage for restart collisions, task discovery, selection restoration, failed imports, and readable prior package evidence.
- Leave one-off repair of the current Path of Exile package metadata and canonical package-upstream snapshot authoring outside this change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `agent-skill-handoff`: Add collision-safe task creation and project-scoped task discovery with stable summaries.
- `local-frontend-backend-shell`: Add render-package handoff listing, explicit durable selection, selected-task refresh, and visible structured import outcomes.

## Impact

- Agent handoff service and command contracts, task workspace persistence, default local runtime ID allocation, and public exports.
- Production workflow aggregate resources, shared shell DTOs, Fastify routes, and the frontend API client.
- React application state, URL synchronization, Render-tab task controls, and mutation feedback.
- Focused handoff, production workflow, route, frontend, restart/reload, and regression tests.
- No new external services, environment variables, credentials, databases, or package dependencies.
