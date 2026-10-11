# Architecture: Workflow Progression and Source Curation

## What This Slice Built

The local shell now derives its seven workflow stages from current domain evidence, so approving sources and importing an editorial bundle no longer leaves a project reopening on Sources. Workflow-changing actions refresh the dashboard as well as the inspected stage. Operators can remove pending or captured sources and resolve editorial review flags with recorded notes, while retaining source evidence and review history.

## Module Map

Paths are relative to the repository root. Test paths below use `tests/22_repair-workflow-progression-and-source-curation/` unless another directory is shown.

| File | Responsibility and boundary |
| --- | --- |
| `src/backend/workflow-projection.ts` | Pure projection of domain reads into badges, readiness, and the next operator stage; does not read services or persist state. |
| `src/backend/workflow-summaries.ts` | Maps projected project summaries and stage-specific editorial concerns into shell DTOs; does not decide approval freshness. |
| `src/backend/server.ts` | Collects public service evidence for project routes and delegates flag resolution to artifact editing; isolates unavailable workflow reads. |
| `src/backend/start.ts` | Wires the default local services into the server; keeps existing producer stage IDs and persistence contracts. |
| `src/backend/index.ts` | Exports the projection through the backend public surface. |
| `src/shared/shell-contracts.ts` | Defines projection, readiness, review-flag, and resolution request/response DTOs; contains no workflow implementation. |
| `src/frontend/api-client.ts` | Calls the resolution endpoint and existing dashboard routes; transports results without deriving progression. |
| `src/frontend/App.tsx` | Coordinates dashboard/stage refresh, guarded navigation, source removal, and review-note controls; delegates domain changes to the API. |
| `src/frontend/app-state.ts` | Applies refreshed dashboard and stage data together while preserving navigation and package selection; performs no I/O. |
| `src/sources/source-discovery-capture-service.ts` | Makes removal an idempotent retained-history status transition; leaves physical evidence intact. |
| `workflow-projection.test.ts` | Covers seven-stage ordering, stale approvals, unavailable resources, and render/output evidence. |
| `project-workflow-routes.test.ts` | Checks consistent list/open/select/resume/readiness projection and isolated read failures. |
| `source-curation.test.ts` | Verifies removal before/after capture, retained evidence, approval staleness, and repeated removal. |
| `source-curation-routes.test.ts` | Exercises source curation through backend routes. |
| `source-curation.frontend.test.tsx` | Checks universal active-row removal and pending controls. |
| `review-flag-summary.test.ts` | Checks stage placement and preserved concern identity/history. |
| `review-flag-routes.test.ts` | Checks note validation, flag lookup, delegated editing, and refreshed resolution responses. |
| `review-flag.frontend.test.tsx` | Checks concern presentation, required notes, pending state, and recoverable failures. |
| `workflow-reconciliation.frontend.test.tsx` | Checks import/approval advancement, preserved inspection, stale responses, and project switches. |
| `persisted-workflow-integration.test.ts` | Exercises default services and the production API client through persisted source/editorial approval, reload, resolution, and narration-to-Render progression. |
| `tests/08_local-frontend-backend-shell/server.test.ts` | Updates existing route expectations to consume domain-derived progression. |
| `tests/08_local-frontend-backend-shell/workflow-summaries.test.ts` | Updates summary expectations for the required projection input. |
| `tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx` | Verifies import advancement before explicitly inspecting Script. |
| `tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx` | Waits for import controls to finish workflow refresh before the next package action. |

## How It Fits Together

Project list, create, open, select, resume, and readiness routes collect source, artifact, approval, narration, production, and renderer evidence. Source initialization finishes first; independent downstream reads can run concurrently, while editorial approval reads run sequentially because initialization shares a state file. `projectShellWorkflow` orders Sources → Research Brief → Script → Storyboard → Narration/Subtitles → Render → Outputs and supplies one consistent set of badges, readiness, and guidance. After a mutation, the frontend fetches the dashboard and selected stage and applies them together. Import advances to Research Brief; approval advances when the operator is still following the recommended stage. Explicit inspection survives other refreshes and navigation during pending work. Removal and flag resolution use existing domain mutation services, then refresh the same evidence.

Missing or throwing workflow dependencies become typed `unavailable` resources with actionable diagnostics, preserving earlier readable stages; domain blocked, stale, or failed evidence prevents false advancement. Flag resolution refuses blank notes with HTTP 400 (`resolution-notes-required`), missing flags with 404, and unavailable service wiring with 501; unsuccessful domain edits or refreshes return non-success responses. If stage refresh fails after a successful dashboard read, the frontend keeps readable stage content and displays the error.

## Entry Points

- `src/backend/workflow-projection.ts :: projectShellWorkflow` — inspect progression policy and its public input/output contracts.
- `src/backend/server.ts :: createLocalShellServer` — follow project routes and `POST /api/projects/:projectId/artifacts/review-flags/:flagId/resolve` into domain services.
- `src/frontend/App.tsx :: App` — follow mutation completion into `refreshWorkflow` and source/editorial controls.

## Key Decisions in Plain Language

- **What:** Use one pure shell projection. **Why:** Producer manifest keys such as `source` and `artifacts` cannot describe the seven operator stages or replace current approvals.
- **What:** Keep `lastValidStage` as the compatible field name for the earliest stage needing operator work, returning `outputs` when complete. **Why:** Existing consumers can adopt corrected resume guidance without a persistence migration.
- **What:** Keep validation, hashes, versions, and approval currency in domain services. **Why:** UI guidance must reflect their evidence rather than create another approval policy; negative persisted stage evidence still supplements the projection.
- **What:** Refresh dashboard and inspected content together, guarding project identity and obsolete reads. **Why:** Mutations must update progression without late responses overriding deliberate navigation.
- **What:** Preserve removal and resolution history. **Why:** Source removal changes active readiness without deleting evidence, and resolution notes record a versioned review decision without repairing source grounding automatically.

The implementation follows the design's ownership boundaries. Optional review-flag DTO/client fields preserve compatibility with older shell integrations; the default backend emits flags and the production client implements resolution.

## What This Slice Does NOT Own

- Editorial agent generation and automatic handoff execution; `wire-agent-handoff-local-shell` remains the named follow-up owner. Manual artifact JSON import is supported.
- New artifact validation, source-hash, or approval-freshness rules. Grounding corrections still require source updates, source reapproval, and editorial regeneration; resolution notes alone do not change evidence.
- Physical source deletion, undo, bulk curation, ranking, or provider-side deletion.
- Narration generation policy, timeline allocation, rendering, quality assessment, or publishing implementation. The projection consumes their public results.
- The existing mismatch where narration speaks an absent section's `absenceReason` but timeline allocation omits it. The [recorded issue](../../../../planning/issues/2026-10-11-narration-absence-reason-timeline-mismatch.md) remains open; the integration regression uses a fully spoken script and matching storyboard.
- New runtime dependencies, credentials, environment variables, or persistence migrations.

## How to Verify

From the repository root:

```sh
npm test -- tests/22_repair-workflow-progression-and-source-curation/
npm run build
```

The persisted regression uses the default service factory and production API client against Fastify routes, with deterministic external search, speech, and alignment boundaries. The completed implementation gate also passed the full suite: 257 files, 940 tests passed, and two opt-in tests skipped.
