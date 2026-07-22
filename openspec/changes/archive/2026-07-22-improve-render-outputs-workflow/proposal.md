## Why

Playwright testing found that the Render and Outputs workflow can retain feedback for the wrong handoff, race completed quality assessments, present terminal renders as active, hide decision prerequisites, refetch frame evidence repeatedly, and offer no in-app way to consume a rendered video. Together these defects make the operator-facing state unreliable at the point where users approve, render, assess, and retrieve deliverables.

## What Changes

- Make package instructions, mutation feedback, and task-status overrides explicitly scoped to the selected handoff, and present only lifecycle-valid package actions with one clear next step.
- Refresh or reconcile the authoritative workflow after assessment completion so a new report becomes visible without a manual refresh, including delayed-publication handling.
- Derive labeled operator statuses for render attempts so terminal success/failure cannot look like an active internal stage, and give diagnostic log rows stable React identities.
- Define decision-specific publish-review eligibility: acceptance retains positive-evidence requirements, while rejection and change requests require current evidence and an explicit reason without requiring a positive checklist or accepted frame baseline.
- Display unmet prerequisites beside unavailable actions and use labeled status fields instead of unexplained raw values.
- Deduplicate representative-frame requests per assessment, batch resolved state updates, and cancel obsolete loads when the report changes.
- Make Outputs a deliverable-oriented surface with a contained backend media/download route, an HTML video player with captions where available, download and copy-path actions, labeled metadata, and output history/classification; keep render setup and assessment actions on Render.
- Add table-driven frontend, backend-route, and browser-level regressions covering handoff transitions, render states, assessment refresh races, review eligibility, frame loading, duplicate logs, and MP4/caption retrieval.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `local-frontend-backend-shell`: Strengthen Render/Outputs workflow state isolation, lifecycle action gating, truthful attempt presentation, authoritative post-action refresh, efficient evidence loading, and safe in-app output retrieval.
- `publish-candidate-quality`: Permit rejection and change-request decisions for current evidence without requiring acceptance-only confirmations, while retaining exact-identity concurrency protection and auditable reasons.

## Impact

- Frontend workflow and presentation in `src/frontend/App.tsx`, supporting API client contracts, styles, and focused React tests.
- Production-workflow read/mutation coordination and quality review validation.
- Local Fastify routes and typed DTOs for project-contained output streaming/download, backed by renderer-owned output discovery rather than arbitrary client paths.
- Existing render-package, renderer, and quality persistence formats remain compatible; no new external service, credential, environment variable, or media-analysis dependency is introduced.
