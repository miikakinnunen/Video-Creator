# Architecture of Workflow Blocker Ownership

## What This Slice Built

The project shell shows which workflow tabs can resolve a blocker and which tabs are waiting. It covers blocking editorial review flags, stale source approval, and Script or Storyboard approvals needed by Narration. An operator can open the relevant review section from the affected stage’s guidance, and the collapsed workflow selector shows where attention is needed while render tracking continues.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/shared/shell-contracts.ts` | Defines optional `recoveryDestinations` on `ShellStageReadinessDto`. Each destination names an `ownerStageId` and can specify `review-flags`, `source-approval`, or `editorial-approval`. |
| `src/backend/workflow-projection.ts` | Maps current flags, source approval, and Narration prerequisites to destinations on affected readiness cards. |
| `src/backend/server.ts` | Serves the same projected readiness through the existing project dashboard and readiness routes. |
| `src/frontend/workflow-presentation.ts` | Turns dashboard destinations into owner and waiting labels, a collapsed selector cue, and distinct actions for the selected stage. |
| `src/frontend/presentation-components.tsx` | Renders visible and accessible tab labels, recovery actions in stage guidance, and focusable action groups. |
| `src/frontend/App.tsx` | Wires recovery buttons into stage navigation and moves focus to the matching review section or owner panel. |
| `tests/40_show-workflow-blocker-owners/workflow-recovery-projection.test.ts` | Checks destination rules, ordering, deduplication, and omission when evidence is insufficient. |
| `tests/40_show-workflow-blocker-owners/workflow-recovery-routes.test.ts` | Checks that the registered dashboard and readiness routes agree and preserve the existing resume target. |
| `tests/40_show-workflow-blocker-owners/workflow-recovery.frontend.test.tsx` | Checks mounted labels, collapsed cues alongside render tracking, section focus, fallback, and cancellation. |
| `tests/22_repair-workflow-progression-and-source-curation/persisted-workflow-integration.test.ts` | Checks that stale pacing from persisted project state points back to Storyboard approval. |
| `tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx` | Checks that dashboard refresh reveals and clears blocker guidance while preserving explicit stage selection. |

## How It Fits Together

`GET /api/projects/:projectId` and `GET /api/projects/:projectId/readiness` both use `projectShellWorkflow`. The shell reads the dashboard and passes it to `presentWorkflow`. A Script flag can produce “Review required” on Script and “Waiting for Script” on Storyboard. The collapsed selector names a single owner or gives a count of owner tabs, alongside any tracked render attempt. Activating “Review Script flags” opens Script through the normal stage navigation and focuses “Review flags” after the stage read. The action only reads project data. The next accepted dashboard refresh recomputes the guidance and clears destinations whose blockers have resolved.

Older payloads and blockers with unconfirmed owners retain their usual status and diagnostics. If the section is absent or the destination stage read fails, focus falls back to the owner panel, where any read error is shown. Choosing another tab or project cancels pending recovery focus.

## Entry Points

- `src/backend/workflow-projection.ts` → `projectShellWorkflow` for the rules that attach destinations to readiness cards.
- `src/frontend/workflow-presentation.ts` → `presentWorkflow` for how the shell derives owner labels, waiting labels, and recovery buttons.
- `src/frontend/App.tsx` → `navigateToRecovery` for section targeting and the connection to stage navigation.

## Key Decisions in Plain Language

- The dashboard and readiness routes share the optional destination field, so the shell can show ownership while the existing fields continue to govern status, allowed actions, and resume.
- The projection uses current service reads to establish ownership and deduplicates by stage and section, so several flags can share one action while keeping their individual diagnostics.
- Runtime verification clarified two Narration cases. Initial audio generation can use a readable editorial bundle and a current Script approval read when Narration reports missing audio. Stale pacing can point to Storyboard approval during timeline generation when a pacing issue names that prerequisite and the approval read confirms it.
- Recovery uses the existing stage navigation and moves focus only on explicit activation, so discovering a blocker during refresh leaves the operator’s current selection in place.

## Related Responsibilities

- Source and editorial services own approval eligibility and flag resolution. Recovery buttons take the operator to those controls.
- The existing workflow projection owns resume and the render observer owns render tracking and last-checked details.
- Mutation acknowledgments and ordinary read deadlines are tracked in [workflow feedback issues 6 and 7](../../../../planning/issues/2026-12-11-workflow-feedback-issues.md).

## How to Verify

```bash
npm test -- tests/40_show-workflow-blocker-owners tests/22_repair-workflow-progression-and-source-curation tests/39_recover-render-tracking-across-tabs
npm run build
```
