# Architecture: Agent Skill Handoff

## What This Slice Built

This slice adds a project-local handoff layer for asking Codex or Claude to produce bounded work, then importing the resulting files safely. Callers can now create a task request, read task status and result state, import declared JSON and Markdown outputs, generate rerun instructions, and record recovery choices without knowing any skill runner's private folders or relying on conversation state.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/agent-handoff/index.ts` | Owns the public handoff data contract: task kinds, target skills, statuses, output types, validation issues, recovery choices, and persisted request/status/result shapes. It does not read files or invoke skills. |
| `src/agent-handoff/agent-handoff-artifact.ts` | Owns deterministic JSON serialization, hashing, and runtime validation for handoff artifacts. It does not persist artifacts or validate full task-family schemas. |
| `src/agent-handoff/agent-skill-handoff-service.ts` | Owns the handoff service behavior: creating task files, reading status/results, importing outputs, preserving previous valid results, generating rerun instructions, recording recovery choices, and registering artifacts through injected workspace dependencies. It does not construct workspace services or call AI tools. |
| `src/entrypoint/agent-handoff-command.ts` | Owns the minimal scriptable command wrapper for handoff operations. It delegates to the service and does not parse process argv or know the file layout itself. |
| `src/index.ts` | Re-exports the public handoff command, service, helpers, constants, and types from the package root. |
| `tests/05_agent-skill-handoff/` | Covers the public contract, persistence behavior, imports, preservation, recovery, command entrypoint, and package exports without browser, network, or external AI services. |

## How It Fits Together

    caller -> createAgentSkillHandoffService(deps)
             -> createTaskRequest(projectId, request)
             -> agent-handoff/tasks/<taskId>/{request,status,result}.json
             -> importTaskOutput(outputRefs)
             -> active result.json + results/<version>/result.json + manifest entries

The service loads the project through the injected workspace dependency, derives the stable task paths, and writes deterministic JSON files under `agent-handoff/tasks/<taskId>/`. Imports must match the request's declared outputs; successful imports update the active result, version history, task status, hashes, and manifest registrations.

If the project or task files are missing, callers get structured `not-found` results. Bad request/status/result JSON or invalid recovery records return `invalid` with machine-readable issues. Missing outputs, invalid JSON, unsupported output refs, mismatched output IDs, companion misses, and schema validation failures return `invalid`; failed imports are recorded under `attempts/<version>/result.json` and do not replace the previous valid active result.

## Entry Points

- `src/agent-handoff/agent-skill-handoff-service.ts :: createAgentSkillHandoffService` — start here for the main service surface and lifecycle behavior.
- `src/entrypoint/agent-handoff-command.ts :: runAgentHandoffCommand` — start here for scriptable create/read/import/rerun/recovery operations.
- `src/agent-handoff/agent-handoff-artifact.ts :: validateAgentHandoffRequest` — start here for runtime artifact validation patterns.

## Key Decisions in Plain Language

- **What:** Handoff data lives in its own `src/agent-handoff` module. **Why:** AI task handoff has a separate lifecycle from sources, assets, providers, and workspace manifests.
- **What:** Each task uses a stable project-local tree under `agent-handoff/tasks/<taskId>/`. **Why:** Callers and future skill runners can inspect or recover one task without loading unrelated handoffs.
- **What:** Public operations return structured result objects instead of throwing for workspace, manifest, file-reference, and validation boundary failures. **Why:** UI, backend, tests, and automation need predictable states to render and recover from.
- **What:** Output import is transactional. **Why:** A bad reimport must not destroy the last valid structured JSON or Markdown companion set.
- **What:** Schema validation is shallow and injectable. **Why:** This slice owns the handoff contract, while later task-specific slices own full research brief, script, storyboard, and source-claims-map schemas.

## What This Slice Does NOT Own

- Does not implement Codex or Claude skills, invoke AI tools, or manage subscription/API access.
- Does not define full research brief, script, storyboard, or source-claims-map schemas.
- Does not build UI for inline editing, approvals, narration, rendering, or final review.
- Does not scan arbitrary skill directories; imports only use explicit output references supplied to the service.
- Does not require live network, browser automation, or external AI services in tests.

## How to Verify

    npm test -- tests/05_agent-skill-handoff/
    npm run build
