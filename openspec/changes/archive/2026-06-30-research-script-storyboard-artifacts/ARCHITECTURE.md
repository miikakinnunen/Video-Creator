# Architecture: Research Script Storyboard Artifacts

## What This Slice Built

This slice adds a first-class artifact bundle for research briefs, factual explainer scripts, storyboards, and source-claims maps. The rest of the system can now import those handoff outputs, validate them together, save them as a versioned project artifact, edit safe fields, resolve important claims back to captured sources, and ask whether the bundle is ready for approval or later rendering work.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/artifacts/index.ts` | Owns the public artifact data contract: constants, TypeScript types, editable field names, review flag names, readiness statuses, validation issue codes, and result shapes. It does not validate, persist, edit, or resolve sources. |
| `src/artifacts/artifact-set.ts` | Owns deterministic serialization, meaningful content hashing, and runtime validation for complete artifact sets. It does not read files, write files, register manifest artifacts, or call source services. |
| `src/artifacts/research-script-storyboard-artifact-service.ts` | Owns project-local workspace preparation, import, active loading, edit application, claim-source lookup, readiness calculation, version files, failed-attempt records, and workspace manifest registration. It depends on injected workspace, source, clock, ID, and handoff boundaries. |
| `src/entrypoint/artifact-command.ts` | Owns the small scriptable command surface for validate, import/save, import-from-handoff, load, edit, resolve-review-flag, lookup-claim-sources, and readiness. It does not parse process arguments or construct service dependencies. |
| `src/index.ts` | Re-exports the artifact constants, validators, service factory, command entry point, and public types for package callers. |
| `tests/06_research-script-storyboard-artifacts/` | Focused coverage for the artifact contract, validation, serialization, service persistence, edit behavior, command routing, claim lookup, readiness, and integration behavior. |

## How It Fits Together

    caller or command
        -> runArtifactCommand(...) or createResearchScriptStoryboardArtifactService(deps)
        -> importArtifactSet(...) / importFromHandoff(...)
        -> validateArtifactSet(..., knownSourceIds)
        -> active.json + versions/v<N>.json written
        -> workspace.registerArtifact(...) updates manifest and stale downstream stages

Edits load the active bundle, mutate only a supported editable field, then re-run the same import path so validation, hashing, versioning, and manifest updates stay consistent. Claim lookup loads the active bundle and joins claim source references to records from the injected source reader. Readiness returns `ready`, `blocked`, or `stale` based on active artifact validity, source collection freshness/readability, and unresolved blocking review flags.

Failures are returned as typed result objects instead of schema exceptions. Missing projects or missing dependencies return `not-found`, `dependency-missing`, or `dependency-failed`; invalid artifact content returns structured `ArtifactValidationIssue` values and keeps the previous valid active artifact readable.

## Entry Points

- `src/entrypoint/artifact-command.ts :: runArtifactCommand` — start here to understand the scriptable command API that future callers can use without knowing the service layout.
- `src/artifacts/research-script-storyboard-artifact-service.ts :: createResearchScriptStoryboardArtifactService` — start here for project-local import, edit, load, lookup, and readiness behavior.
- `src/artifacts/artifact-set.ts :: validateArtifactSet` — start here for the artifact schema checks and source-claim validation rules.

## Key Decisions in Plain Language

- **What:** The four artifact outputs are stored as one project-local JSON bundle. **Why:** The script, storyboard, research brief, and claim map need to be validated atomically before downstream stages consume them.
- **What:** Validation is hand-written TypeScript using local result objects. **Why:** The shape is bounded, the project already follows this pattern, and callers need structured recovery details instead of thrown schema errors.
- **What:** Meaningful hashes exclude version metadata, version history, and timestamp fields. **Why:** Harmless persistence churn should not make content look changed.
- **What:** Inline edits are limited to named editable fields and paths. **Why:** Review surfaces can safely change text and notes without accidentally deleting structure needed by later stages.
- **What:** Previous valid versions are preserved both inline in `versionHistory` and as files under `artifacts/research-script-storyboard/versions`. **Why:** This documented design divergence keeps recovery metadata available even if `active.json` becomes malformed.

## What This Slice Does NOT Own

- Does not generate prompts or call AI providers.
- Does not build the frontend editing, approval, narration, subtitle, storyboard rendering, or final video UI.
- Does not own source capture or source readiness; it reads source IDs, records, and hashes through an injected source collection boundary.
- Does not own agent handoff storage; it imports artifact-shaped data through an injected handoff reader.
- Does not own workspace manifest semantics beyond registering the active artifact through the existing workspace service.

## How to Verify

    npm run build
    npm test -- tests/06_research-script-storyboard-artifacts/
