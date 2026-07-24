# Architecture: Guided Frontend Workflow

## What This Slice Built

The local operator shell now presents the existing video-production pipeline as a guided, responsive workspace. Projects have a clear resume point, every production step is inspectable, and each stage explains its state, next action, prerequisites, completion condition, and optional technical detail without changing the backend workflow that makes those actions valid.

## Module Map

| File | Responsibility |
|------|----------------|
| `openspec/changes/redesign-guided-frontend-workflow/open-design-handoff.md` | Records the Open Design project, artifact retrieval procedure, and development-only setup needed to revisit the accepted visual source of truth. It is not used by the shipped application. |
| `src/frontend/index.ts` | Exposes the local shell's API, app, workflow-presentation, and presentation-component boundaries to frontend callers. |
| `src/frontend/workflow-presentation.ts` | Converts existing dashboard stage badges, readiness, selection, and already-valid actions into ordered display steps and guidance. It never performs mutations or decides route validity. |
| `src/frontend/presentation-components.tsx` | Provides semantic, display-only building blocks for project cards, workflow tabs, status, guidance, recovery, evidence, selected-stage layout, and workspace layout. |
| `src/frontend/App.tsx` | Keeps project selection, route loading, recovery, URL-backed render-package selection, polling, and stage mutation handlers together while composing the guided UI around them. |
| `src/frontend/styles.css` | Defines the `--vc-*` visual tokens and the responsive, accessible production-workspace layout. It does not contain workflow policy. |

## How It Fits Together

`App` loads the same project dashboard and stage data as before, then passes the dashboard and route-provided actions to `presentWorkflow`.

```
backend dashboard + stage data
            ↓
presentWorkflow → numbered steps + selected-stage guidance
            ↓
App → WorkspaceShell → WorkflowStep / SelectedStageComposition
            ↓
existing stage controls and route handlers perform mutations
```

The presentation layer can point to a valid stage-owned control, but it cannot enable or call an action itself. If a dashboard or stage read fails, `App` keeps readable content where possible and shows recovery guidance; detailed transport information is kept behind an expandable technical-details region. Blocked, stale, and upcoming steps remain open for inspection, but their unavailable operations stay unavailable.

## Entry Points

- `src/frontend/App.tsx :: App` — start here for project loading, selection, recovery, and the composition of all seven route-backed stages.
- `src/frontend/workflow-presentation.ts :: presentWorkflow` — start here for the display-state rules and recommendation selection.
- `src/frontend/presentation-components.tsx :: SelectedStageComposition` — start here for the shared stage hierarchy and accessibility-facing components.

## Key Decisions in Plain Language

- **What:** The browser derives labels and guidance from existing shell responses. **Why:** Backend routes remain the authority for workflow rules and mutation validity.
- **What:** All seven stages stay selectable, including blocked and future stages. **Why:** Operators need to inspect prerequisites and durable history instead of being trapped in a locked wizard.
- **What:** `outputs` is shown as **Review & Publish** while keeping its internal identifier. **Why:** The operator-facing label is clearer without breaking existing routes or stored workflow state.
- **What:** Shared components only display supplied data and callbacks. **Why:** Stage owners continue to own their mutations, loaders, polling, and recovery behavior.
- **What:** Visible activity times are conversational while the underlying `<time>` value remains exact. **Why:** This resolved the Open Design review's readability concern without losing machine-readable evidence.

## What This Slice Does NOT Own

- Does not add or change backend routes, domain services, persistence formats, stage identifiers, or approval policy.
- Does not create a universal backend "next action" API; the frontend only selects from actions the current stage already exposes as enabled.
- Does not make Open Design a runtime dependency; it is a documented development and review prerequisite only.
- Does not replace stage-specific business logic, render-package selection, polling, recovery handling, media delivery, or quality-review workflows.
- Does not add authentication, collaboration, publishing destinations, a timeline editor, or a dark-mode switch.

## How to Verify

```bash
npm test -- tests/21_redesign-guided-frontend-workflow
npm run build
npx playwright test
```
