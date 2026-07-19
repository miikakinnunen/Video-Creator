# Architecture: Fix Render Package Handoff Selection

## What This Slice Built

The local shell can now find render-package handoffs that already exist on disk, recommend or explicitly reopen one, and keep that choice through refreshes, project navigation, and browser reloads. Creating a handoff cannot overwrite an existing task, and failed imports keep their structured validation evidence and rerun guidance visible while the operator continues working with the same task and any previously readable package state.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/agent-handoff/agent-skill-handoff-service.ts` | Reserves new task identities without overwriting existing data and discovers validated task summaries without exposing the private file layout. |
| `src/entrypoint/agent-handoff-command.ts` | Exposes durable task discovery as the scriptable `list-tasks` operation; it does not inspect storage itself. |
| `src/production-workflow/production-workflow-service.ts` | Adds the render-package handoff collection, chooses an explicit or recommended task, and reads the selected task while keeping sibling workflow resources independent. |
| `src/shared/shell-contracts.ts` | Publishes the collection and selection DTO aliases shared by the backend and frontend. |
| `src/index.ts` | Re-exports the new handoff discovery, collision, and production selection contracts from the package root. |
| `src/backend/start.ts` | Connects the handoff service to the production workflow in the default local runtime while retaining restart-local `local-shell-N` ID candidates. |
| `src/backend/server.ts` | Accepts `packageTaskId` on the production-workflow read route and delegates exact-task status, import, and rerun operations. |
| `src/frontend/api-client.ts` | Carries the optional selected task ID in aggregate reads and exposes the existing exact-task mutation routes. |
| `src/frontend/app-state.ts` | Owns project-scoped task selection and structured mutation feedback across aggregate refreshes. |
| `src/frontend/App.tsx` | Synchronizes selection with the URL, renders the handoff selector, forwards the task to Render/Outputs reads, and preserves failed-import evidence and rerun guidance. |
| `tests/19_fix-render-package-handoff-selection/` | Covers collision preservation, restart discovery, aggregate selection, URL restoration, selector behavior, and selected-task mutation recovery. |

## How It Fits Together

    local shell startup
        → AgentSkillHandoffService.listTasks(project, "render-package")
        → ProductionWorkflowService.read(project, packageTaskId?)
        → packageHandoffs collection + explicit/recommended selection
        → Fastify route → API client → URL-backed React selection
        → exact selected-task status/import/rerun calls

Without an explicit ID, the facade recommends the newest valid task without an imported result, then falls back to the newest valid task. A missing explicit task returns a `package-handoff-task-not-found` issue and does not create a replacement. Damaged task metadata produces partial discovery issues while readable siblings remain available; collision exhaustion and storage failures return typed results, and invalid or recovery-required imports remain visible with same-task rerun guidance.

## Entry Points

- `src/agent-handoff/agent-skill-handoff-service.ts :: createAgentSkillHandoffService` — start here for task reservation, discovery, and the handoff contracts.
- `src/production-workflow/production-workflow-service.ts :: createProductionWorkflowService` — start here for collection composition and selection rules.
- `src/frontend/App.tsx :: App` — start here for URL synchronization, the selector, and mutation recovery behavior.

## Key Decisions in Plain Language

- **What:** New task directories are reserved with exclusive creation and collisions retry up to 100 candidates by default. **Why:** Restart-local or concurrent ID reuse must never alter existing request, status, result, attempt, or version bytes.
- **What:** The handoff domain lists and validates its own task files, returning readable summaries beside per-task issues. **Why:** Callers should not depend on private paths or lose every task because one entry is damaged.
- **What:** An explicit `packageTaskId` is authoritative; otherwise the facade recommends the newest valid non-imported task, then the newest valid task. **Why:** Operators need a useful default without losing the ability to reopen an earlier authored handoff.
- **What:** Selection is stored as a project/task pair and mirrored in the `packageTaskId` URL query parameter. **Why:** The choice must survive remounts and reloads without leaking between projects.
- **What:** Domain-level `invalid` and `recovery-required` import responses remain successful HTTP responses but are interpreted before refresh. **Why:** Existing route contracts stay compatible while the UI preserves actionable evidence and requests rerun guidance for the exact task.

## What This Slice Does NOT Own

- Does not repair existing Path of Exile package metadata or delete `local-shell-3`.
- Does not change render-package member or upstream validation, or define a canonical producer snapshot.
- Does not launch or supervise Codex; external authoring remains an operator-run workflow.
- Does not add generic handoff deletion, archival, pagination, multi-user coordination, or remote synchronization.
- Does not implement the deferred research/script/storyboard local-shell handoff workflow tracked separately by PIL-6.
- Does not turn domain-invalid mutations into transport errors or make React inspect project files.

## How to Verify

    npm test -- tests/05_agent-skill-handoff tests/18_surface-production-workflow-and-quality tests/19_fix-render-package-handoff-selection

