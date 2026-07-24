## Why

The local Video Creator frontend exposes a capable production pipeline as a flat collection of minimally styled controls and stage tabs, so operators must already understand the workflow, dependencies, and recovery model before they can use it confidently. The application needs a coherent professional design and a guided workflow that explains the current step, prerequisite state, recommended action, and completion condition without changing the underlying production behavior.

## What Changes

- Create the frontend's visual source of truth in a dedicated Open Design project before implementation, covering the project browser, a representative mid-pipeline stage, and the review/output experience across normal, blocked, and completed states.
- Replace the flat stage-tab presentation with an accessible numbered workflow navigator that distinguishes completed, current, needs-attention, blocked, stale, and upcoming stages while keeping every stage inspectable.
- Present one prominent, lifecycle-valid recommended next action with its purpose, prerequisites, blockers, and completion condition using existing backend dashboard and stage responses.
- Redesign the project browser into structured project rows/cards with current progress, status, last update, and one unambiguous resume action.
- Establish a calm production-studio visual system with reusable tokens and components for hierarchy, navigation, actions, statuses, guidance, recovery, diagnostics, and media evidence.
- Apply a consistent stage layout across Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs, presenting Outputs to operators as the deliverable-oriented Review & Publish step while preserving its existing route and stage identifier.
- Separate routine content, actionable blockers, recovery guidance, and optional technical diagnostics so raw transport or diagnostic detail is not the primary operator message.
- Preserve responsive behavior, keyboard navigation, accessible names, focus visibility, semantic status announcements, existing workflow mutations, and existing backend contracts.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `local-frontend-backend-shell`: Replace the minimally styled project browser and flat stage tabs with an Open Design-authored, professionally styled, guided production workspace that uses existing shell state and remains behaviorally compatible with current route-backed workflows.

## Impact

- Primary implementation impact is limited to `src/frontend/`, frontend presentation helpers, CSS, and frontend-focused tests.
- Existing `ShellDashboardDto`, project stage badges, readiness summaries, recovery responses, and stage-specific next-action data remain the source inputs; no backend or domain-service change is planned.
- Open Design becomes a required design dependency during development and review, but not a runtime dependency of the local application.
- Existing backend routes, persisted project data, stage identifiers, workflow mutations, and local runtime configuration remain unchanged.
