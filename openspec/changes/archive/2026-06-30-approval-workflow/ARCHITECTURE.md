# Architecture: Approval Workflow

## What This Slice Built

This slice adds explicit human approval gates for research briefs, scripts, and storyboards. Approvals are stored per project, tied to the exact artifact version and content hash a reviewer saw, and rechecked whenever callers ask whether downstream work can continue. The rest of the system can now ask one approval service whether script generation, storyboard work, narration, subtitles, or render preparation are unlocked.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/approvals/index.ts` | Defines the public approval vocabulary and data contracts. It does not read files, mutate manifests, or decide editorial quality. |
| `src/approvals/approval-workflow-service.ts` | Owns approval persistence, approval creation, freshness reads, invalidation, regenerate supersession, stale warnings, and unlock decisions. It depends on injected workspace and artifact readers instead of constructing them. |
| `src/entrypoint/approval-command.ts` | Provides a scriptable command wrapper for approval operations. It does not parse CLI arguments or know approval file paths. |
| `src/index.ts` | Re-exports approval constants, types, the service factory, and the command entrypoint for package consumers. |
| `src/artifacts/index.ts` | Adds approval-stage artifact metadata and artifact change contracts used by approval freshness checks. It does not own approval state. |
| `src/artifacts/research-script-storyboard-artifact-service.ts` | Exposes current approval metadata and accepted artifact change signals. It reads artifact state and computes stage-specific hashes, but does not invalidate approvals itself. |
| `src/workspace/workspace-service.ts` | Registers approval references in the workspace manifest and marks downstream workspace stages stale. It does not own approval lifecycle rules. |
| `tests/07_approval-workflow/fixtures/approval-fixtures.ts` | Provides deterministic approval and artifact metadata fixtures shared by the focused approval tests. |
| `tests/07_approval-workflow/` | Verifies the approval model, artifact bridge, service behavior, command surface, unlock decisions, invalidation, regenerate flows, and integration behavior. |

## How It Fits Together

    caller -> createApprovalWorkflowService(deps)
              -> approve(project, stage, reviewed version/hash)
              -> artifact reader supplies current metadata and readiness
              -> workspace registers a manifest approval reference
              -> approvals/approval-workflow/state.json stores the active record

Reads follow the same service boundary but recompute freshness from current artifact metadata before returning `current`, `missing`, `stale`, `invalidated`, or `superseded`. Accepted artifact edits surface `approvalChanges`; callers pass those into approval invalidation, which moves active approvals into history and marks downstream workspace stages stale. Regenerate requests supersede the affected approvals and lock dependent work until new current approvals are recorded.

Approval creation returns `invalid` with validation issues for unsupported stages, missing fields, blocked or stale artifact readiness, stale artifact versions, and hash mismatches. Missing projects and missing injected dependencies return structured `not-found`, `dependency-missing`, or `dependency-failed` results instead of throwing.

## Entry Points

- `src/approvals/approval-workflow-service.ts :: createApprovalWorkflowService` — start here for the approval lifecycle, persistence, stale reads, invalidation, regenerate behavior, and unlock decisions.
- `src/entrypoint/approval-command.ts :: runApprovalCommand` — start here for the scriptable command surface that callers can invoke.
- `src/artifacts/research-script-storyboard-artifact-service.ts :: readApprovalMetadata` — start here for the artifact version/hash bridge consumed by approval checks.

## Key Decisions in Plain Language

- **What:** Approval state is stored in `approvals/approval-workflow/state.json` with active records and append-only history. **Why:** The manifest can reference approvals, but approval warnings and lifecycle history need their own readable project-local state.
- **What:** Approvals bind to the active artifact-set version and a stage-specific artifact hash. **Why:** A reviewer's approval should stop unlocking work after the reviewed research brief, script, or storyboard content changes.
- **What:** Reads recompute freshness against current artifact metadata every time. **Why:** Approval records can become stale through artifact changes the approval service did not initiate.
- **What:** Explicit invalidation and regenerate requests preserve prior approvals in history, then mark downstream workspace stages stale. **Why:** Later callers need both an audit trail and a consistent project-stage status.
- **What:** Design divergence: `artifactVersion` is optional when registering manifest approval references. **Why:** Approval-stage hashes can refer to stage-specific artifact metadata even when the approved artifact ID is not a standalone manifest artifact entry.

## What This Slice Does NOT Own

- Does not build the frontend approval UI.
- Does not generate new research, script, storyboard, narration, subtitle, or render outputs.
- Does not decide whether content is legally or editorially acceptable; it records human decisions and workflow consequences.
- Does not directly read artifact files from approval callers; callers go through the artifact metadata reader.
- Does not make later modules reimplement dependency rules; they consume unlock decisions from the approval service.

## How to Verify

    npm run build
    npm test -- tests/07_approval-workflow/
