# Architecture: Surface Actionable Quality Review

## What This Slice Built

Quality review now shows a concise outcome, measured values and recorded thresholds, with expandable evidence for every finding. Operators can prepare a correction brief tied to the exact selected task, package, output and report, follow caption recovery upstream, and inspect representative frames against a reviewed baseline. Workflow guidance and project health recognize unfinished quality work while keeping the technical output available. Render owns assessment and review controls; Review & Publish directs operators back to the relevant Render section.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/production-workflow/quality-report-presentation.ts` | Formats report outcomes, measurements and finding groups while retaining every original finding and diagnostic; does not change recorded evidence. |
| `src/production-workflow/quality-output-presentation.ts` | Derives the next quality action from current output, assessment, report and review evidence; does not authorize mutations. |
| `src/production-workflow/correction-guidance.ts` | Defines `production-correction-guidance.v1`, exact selection scope, recovery actions and sanitized brief formatting; does not validate evidence freshness itself. |
| `src/production-workflow/production-workflow-service.ts` | Revalidates correction scope and composes independently readable assessment and frame-comparison resources; delegates persistence and mutations to existing domain services. |
| `src/shared/correction-guidance-contracts.ts` | Defines HTTP request/response types and validates shapes and returned selection identity; does not replace facade freshness checks. |
| `src/shared/shell-contracts.ts` | Adds optional quality display metadata to stage readiness; does not persist quality state. |
| `src/shared/index.ts` | Exports shared guidance contracts and validators. |
| `src/index.ts` | Exports the guidance schema and contract types for library callers. |
| `src/backend/server.ts` | Registers the read-only correction-guidance POST route and returns typed request failures. |
| `src/backend/start.ts` | Supplies the existing handoff, package, renderer, quality service and evidence repository to the facade; requires no new configuration. |
| `src/backend/workflow-projection.ts` | Returns unresolved quality work to Render in canonical stage guidance while preserving output access. |
| `src/frontend/api-client.ts` | Freezes guidance request scope, forwards cancellation and validates responses against that scope. |
| `src/frontend/production-workflow-presentation.ts` | Reexports the shared report and output presenters for the UI. |
| `src/frontend/quality-report-panel.tsx` | Renders measurements, exact findings, diagnostics and copyable recovery guidance; cancels obsolete reads and supports manual copying. |
| `src/frontend/App.tsx` | Connects quality health, assessment resume, Render-section navigation, exact-output playback, baseline comparison and existing review submissions. |
| `src/frontend/styles.css` | Contains wide measurement tables and wraps evidence and frame layouts on narrow screens. |
| `docs/production-workflow-quality.md` | Explains the operator workflow, recovery steps and existing runtime setup. |

The focused regression coverage and fixtures live in `tests/25_surface-actionable-quality-review/`. Existing workflow, output, projection and assessment-tracking tests were updated for the new guidance, and browser report fixtures now supply complete recorded policy data.

## How It Fits Together

Default backend startup supplies existing domain services to `createProductionWorkflowService`. Its aggregate read returns output, report, current assessment, frames, baseline comparison and review evidence as separate resources. Shared presenters turn these into report details and the next quality action; backend projection and the UI use the same output model. Project health counts unresolved quality once.

In Render, the report panel sends the displayed selection to `POST /api/projects/:projectId/production-workflow/quality/correction-guidance`. The facade checks the imported task result, package, output and current report/classification, obtains existing rerun instructions, then rereads evidence before returning guidance. The client checks the response identity; the panel discards canceled or obsolete reads. Frame playback uses the displayed output's identity-based media URL. Review submissions retain exact output, report and frame hashes.

Invalid request shapes receive HTTP 400 with a typed `blocked` result; stale evidence, unreadable evidence or a mismatched task receive HTTP 200 with typed `blocked` issues and refresh/select-task recovery. Missing dependencies receive `unavailable`, while malformed client requests or responses reject with an error. Failed guidance or comparison reads preserve other readable evidence, and unavailable clipboard access leaves the brief available for manual copying.

## Entry Points

- `src/production-workflow/production-workflow-service.ts :: createProductionWorkflowService` — start here for aggregate reads and exact-scope correction guidance.
- `src/production-workflow/quality-output-presentation.ts :: presentQualityOutput` — start here for quality states and the canonical next action.
- `src/frontend/App.tsx :: ProductionQualityWorkflow` — start here for Render controls, report-panel wiring and frame review.

## Key Decisions in Plain Language

- **What:** Count failed measured checks separately from repeated findings, and retain every individual row within compound groups. **Why:** Hundreds of cue messages should remain inspectable without obscuring the number of failed checks or mixing aggregate and identified evidence.
- **What:** Bind guidance to the complete task/package/output/report/assessment/policy selection, revalidate on the backend twice and clear obsolete browser results. **Why:** A readable old report must not produce a copyable brief for the wrong task or successor output.
- **What:** Share one quality output presenter across stage guidance and the UI, preserving technical success and counting quality attention once. **Why:** Operators need one consistent next action even when rendering succeeded but review remains unfinished.
- **What:** Keep assessment, baseline and publication decisions in Render, with Review & Publish linking back to the owning section. **Why:** Delivery access and quality approval remain separate responsibilities.
- **What:** Give captions, package correction, rerendering, warnings and mastering explicit recovery paths, with manual handling for unknown codes. **Why:** Guidance must describe supported operations; changed caption inputs require regenerated exports, timeline and a newly prepared request. No design divergence was recorded.

## What This Slice Does NOT Own

- Does not run quality tools, define assessment policy or store immutable reports — existing quality services retain those responsibilities.
- Does not author or launch external AI, import corrections automatically, approve packages or accept publication automatically — existing handoff, package and review workflows require explicit operations.
- Does not treat a frame baseline as publication approval or automatically accept successor frames — baseline and publish decisions remain separate.
- Does not repair caption publication contracts — `align-caption-quality-contracts` owns PIL-31.
- Does not automate editorial handoffs — PIL-6 remains deferred to `wire-agent-handoff-local-shell`, with manual import and empty-handoff handling.
- Does not add a persisted schema, migration, tool, credential or production configuration requirement, or replace the overall visual design.

## How to Verify

From the repository root, run the focused regression suite. It covers persisted facade reads through registered routes and the validated HTTP client, shared projection, mounted operator controls, stale selections and frame comparisons:

```sh
npm test -- tests/25_surface-actionable-quality-review tests/20_improve-render-outputs-workflow tests/24_repair-quality-assessment-tracking
```

For the actual browser path, run `npm run test:e2e`. The completed slice's final evidence is recorded in `phase-2-final-verification.md`: desktop and narrow default-startup smoke, four passing Chrome scenarios, a passing build and strict OpenSpec validation, and a final one-worker whole-suite run with 1,166 passing tests and four opt-in tests skipped. These are recorded implementation checks, not fresh test runs for this documentation change.
