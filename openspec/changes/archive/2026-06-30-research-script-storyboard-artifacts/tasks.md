<!-- PHASE-PLAN sections=6 tasks=26 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Artifact Contracts And Validation (Sections 1–2 · heavy · 10 tasks)
  · Section 1: Artifact Model Foundation (5 tasks, medium)
  · Section 2: Runtime Validation And Hashing (5 tasks, heavy)

Phase 2 — Persistence, Imports, And Edits (Sections 3–4 · heavy · 10 tasks)
  · Section 3: Artifact Service Persistence (5 tasks, heavy)
  · Section 4: Edits, Claim Mapping, And Readiness (5 tasks, heavy)

Phase 3 — Entrypoint And Verification (Sections 5–6 · medium · 6 tasks)
  · Section 5: Command Surface And Exports (3 tasks, medium)
  · Section 6: Integration Verification (3 tasks, light)

Boundary reasoning:
- Phase 1 → Phase 2: Strong cohesion, but validation creates the contract that persistence and edit behavior can consume through a clean handoff.
- Phase 2 → Phase 3: Weak cohesion because command wiring and final verification exercise the completed service surface without changing the model decisions.

Why not an even split:
- Validation and service behavior are the risky centers of the slice, so the phases keep those decisions together instead of dividing by task count alone.
<!-- END-PHASE-PLAN -->

## 1. Artifact Model Foundation

- [x] 1.1 Add `src/artifacts` module with exported schema version, artifact kind constants, review flag constants, editable field identifiers, and readiness status constants.
- [x] 1.2 Define TypeScript contracts for research brief, factual explainer script, storyboard, source-claims-map, review flags, artifact metadata, version history, validation issues, edit operations, and readiness results.
- [x] 1.3 Add deterministic fixture builders under `tests/06_research-script-storyboard-artifacts/fixtures` for complete valid artifact sets, malformed artifact sets, and source-grounded claim maps.
- [x] 1.4 Add foundation tests that assert public artifact constants, type-facing helpers, and fixture builders match the required artifact set.
- [x] 1.5 Export the artifact model through `src/artifacts/index.ts` without leaking internal file layout details.

## 2. Runtime Validation And Hashing

- [x] 2.1 Implement deterministic artifact serialization and content hashing that excludes transient timestamps from meaningful content hashes.
- [x] 2.2 Implement artifact-set validation for required artifact kinds, supported schema version, unknown artifact kinds, malformed fields, and previous-valid preservation result shapes.
- [x] 2.3 Implement script validation for hook, context, timeline, why-it-matters, competing-interpretations handling, and grounded conclusion requirements.
- [x] 2.4 Implement source-claims-map validation for important claim coverage, source ID references, evidence references, and ungrounded-claim issues.
- [x] 2.5 Implement review flag validation for unsupported claims, hype, sensational phrasing, political dunking, fake certainty, resolution state, and affected artifact paths.
<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–2 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 127 tests passing · build clean · branch: 06-research-script-storyboard-artifacts
**Build check:** npm run build
**Test directory:** tests/06_research-script-storyboard-artifacts/

**Decisions carried forward:**
- src/artifacts/index.ts: `artifactSetSchemaVersion` is `1` — line 8.
- src/artifacts/index.ts: `artifactKinds` full value set is `"research_brief"`, `"script"`, `"storyboard"`, `"source_claims_map"` — line 11.
- src/artifacts/index.ts: `scriptSectionKinds` full value set is `"hook"`, `"context"`, `"timeline"`, `"why_it_matters"`, `"competing_interpretations"`, `"grounded_conclusion"` — lines 14–21.
- src/artifacts/index.ts: `reviewFlagKinds` full value set is `"unsupported_claim"`, `"hype"`, `"sensational_phrasing"`, `"political_dunking"`, `"fake_certainty"`, `"ungrounded_claim"`, `"tone_concern"` — lines 24–32.
- src/artifacts/index.ts: `reviewFlagResolutionStatuses` full value set is `"unresolved"`, `"resolved"`, `"accepted_risk"` — line 35.
- src/artifacts/index.ts: `editableFieldKinds` full value set is `"research_summary"`, `"script_section_text"`, `"storyboard_scene_field"`, `"claim_text"`, `"claim_notes"`, `"review_flag_resolution_notes"` — lines 38–45.
- src/artifacts/index.ts: `editableStoryboardSceneFields` full value set is `"visualDescription"`, `"narration"`, `"onScreenText"`, `"notes"` — line 48.
- src/artifacts/index.ts: `artifactReadinessStatuses` full value set is `"ready"`, `"blocked"`, `"stale"` — line 51.
- src/artifacts/index.ts: `artifactValidationIssueCodes` full value set is `"missing-artifact"`, `"unsupported-artifact-kind"`, `"unsupported-schema-version"`, `"malformed-field"`, `"missing-script-section"`, `"unknown-source"`, `"missing-evidence"`, `"ungrounded-claim"`, `"invalid-review-flag"`, `"unsupported-edit-path"`, `"stale-source-readiness"` — lines 54–66.
- src/artifacts/artifact-set.ts: `ValidateArtifactSetOptions` accepts `previousValidVersion` and `knownSourceIds` — lines 24–30.
- src/artifacts/artifact-set.ts: meaningful hashes exclude `version`, `versionHistory`, and every key ending in `At` — lines 167–169.
- tests/06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.ts: shared fixture source IDs are `"source-1"`, `"source-2"`, and `"source-3"` — lines 56–58, 183–185, and 195–197.

**Patterns established:**
- Public domain constants and TypeScript contracts live in `src/artifacts/index.ts`; runtime serialization, hashing, and validation live in `src/artifacts/artifact-set.ts`.
- Runtime validation returns structured result objects with `valid: true` or `valid: false`; it does not throw for schema failures.
- Callers that want unknown-source validation must inject `knownSourceIds` into `validateArtifactSet`; Phase 1 does not read source collections directly.
- Meaningful content hashing is deterministic and excludes transient timestamp/version metadata; later versioning should update metadata around this hash rather than include persisted version fields inside it.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 3–4 — Artifact Service Persistence; Edits, Claim Mapping, And Readiness
**Resume:** Clear context → `/opsx:apply research-script-storyboard-artifacts`
<!-- END-PHASE-HANDOFF:1 -->

## 3. Artifact Service Persistence

- [x] 3.1 Add `research-script-storyboard-artifact-service` with injected clock, ID generation, workspace service, source collection reader, and handoff result reader dependencies.
- [x] 3.2 Implement project-local artifact workspace preparation for active artifact bundle, previous valid versions, failed attempts, and generated project-relative references.
- [x] 3.3 Implement import/save behavior that validates a complete artifact set before writing active state and registers the artifact bundle with the workspace manifest.
- [x] 3.4 Implement failed import/save handling that records structured validation issues while keeping the latest valid artifact set readable.
- [x] 3.5 Implement active artifact load behavior that rejects malformed persisted active files and falls back to previous valid metadata when available.

## 4. Edits, Claim Mapping, And Readiness

- [x] 4.1 Implement supported inline edit operations for research summaries, script section text, storyboard scene fields, claim text or notes, and review flag resolution notes.
- [x] 4.2 Ensure accepted edits revalidate the artifact set, advance version/hash metadata, persist updated active state, and register the changed artifact reference.
- [x] 4.3 Ensure rejected edits return structured issues and leave active artifact files, version metadata, manifest registration, and downstream stage state unchanged.
- [x] 4.4 Implement claim-source lookup results that resolve important claims to source records and captured evidence references.
- [x] 4.5 Implement readiness computation and downstream stale-stage triggering for accepted artifact changes that invalidate configured later stages.
<!-- PHASE-HANDOFF:2 -->
### ↳ Phase 2 Handoff — Sections 3–4 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 137 tests passing · build clean · branch: 06-research-script-storyboard-artifacts
**Build check:** npm run build
**Test directory:** tests/06_research-script-storyboard-artifacts/

**Decisions carried forward:**
- src/artifacts/research-script-storyboard-artifact-service.ts: service capability is `"research-script-storyboard-artifacts"` and public methods are `ensureArtifactWorkspace`, `importArtifactSet`, `importFromHandoff`, `loadActiveArtifactSet`, `editArtifact`, `lookupClaimSources`, and `readReadiness` — lines 372–393.
- src/artifacts/research-script-storyboard-artifact-service.ts: `ReadArtifactSourceCollectionResult.status` full value set is `"read"`, `"not-found"`, `"invalid"` — lines 90–116.
- src/artifacts/research-script-storyboard-artifact-service.ts: `ReadArtifactHandoffResult.status` full value set is `"read"`, `"not-found"`, `"invalid"` — lines 119–137.
- src/artifacts/research-script-storyboard-artifact-service.ts: `EnsureArtifactWorkspaceResult.status` full value set is `"ready"`, `"not-found"`, `"dependency-missing"`, `"dependency-failed"` — lines 147–169.
- src/artifacts/research-script-storyboard-artifact-service.ts: `ImportArtifactSetResult.status` full value set is `"imported"`, `"invalid"`, `"not-found"`, `"dependency-missing"`, `"dependency-failed"` — lines 207–239.
- src/artifacts/research-script-storyboard-artifact-service.ts: `LoadActiveArtifactSetResult.status` full value set is `"loaded"`, `"not-found"`, `"invalid"`, `"dependency-missing"`, `"dependency-failed"` — lines 241–263.
- src/artifacts/research-script-storyboard-artifact-service.ts: `EditArtifactResult.status` full value set is `"edited"`, `"invalid"`, `"not-found"`, `"dependency-missing"`, `"dependency-failed"` — lines 265–284.
- src/artifacts/research-script-storyboard-artifact-service.ts: `LookupClaimSourcesResult.status` full value set is `"resolved"`, `"invalid"`, `"not-found"`, `"dependency-missing"`, `"dependency-failed"` — lines 286–300.
- src/artifacts/research-script-storyboard-artifact-service.ts: artifact workspace literals are root `"artifacts/research-script-storyboard"`, active path `"artifacts/research-script-storyboard/active.json"`, versions directory `"artifacts/research-script-storyboard/versions"`, failed-attempts directory `"artifacts/research-script-storyboard/failed-attempts"`, artifact ID `"research-script-storyboard-artifacts"`, stage ID `"artifacts"`, artifact type `"research-script-storyboard-artifact-set"` — lines 398–417.
- src/artifacts/research-script-storyboard-artifact-service.ts: imports validate with `knownSourceIds`, write active JSON plus `versions/v<N>.json`, then call `workspace.registerArtifact` with stage/artifact/path/type from the workspace literals — lines 488–540.
- src/artifacts/research-script-storyboard-artifact-service.ts: supported edit path conventions are summary ID for `research_summary`, script section kind for `script_section_text`, `sceneId.fieldName` for `storyboard_scene_field`, claim ID for `claim_text` and `claim_notes`, and flag ID for `review_flag_resolution_notes`; review flag note edits set resolution status to `"resolved"` — lines 827–870.
- src/artifacts/research-script-storyboard-artifact-service.ts: readiness returns `"stale"` for source hash/readability issues, `"blocked"` for unresolved blocking review flags or missing/invalid active artifacts, and `"ready"` only when no issues remain — lines 743–804.
- src/artifacts/index.ts: `ClaimSourceLookupResult` includes `sourceRecords` alongside `claimId`, `claimText`, `sourceRefs`, and `issues` — lines 344–355.

**Patterns established:**
- Artifact service operations use injected workspace/source/handoff boundaries and return structured result objects instead of throwing for schema, dependency, missing-project, unsupported-edit, or readiness failures.
- Active artifact content is persisted atomically as one JSON bundle; previous valid metadata is preserved inline in `versionHistory` and versioned bundle copies are stored under `versions/v<N>.json`.
- Accepted edits clone before mutation, revalidate through `importArtifactSet`, and rely on `workspace.registerArtifact` to advance manifest artifact versions and trigger configured downstream stale stages.
- Rejected imports/edits do not overwrite active state; rejected imports write diagnostics under `failed-attempts/<attemptId>.json`.

**Design divergence (if any):**
- design.md left previous-valid storage open as inline metadata or a history directory; implemented both inline `versionHistory` and versioned files under `artifacts/research-script-storyboard/versions` so loaders can recover metadata even when active JSON is malformed.

**Next phase covers:** Sections 5–6 — Command Surface And Exports; Integration Verification
**Resume:** Clear context → `/opsx:apply research-script-storyboard-artifacts`
<!-- END-PHASE-HANDOFF:2 -->

## 5. Command Surface And Exports

- [x] 5.1 Add `src/entrypoint/artifact-command.ts` with scriptable commands for import, load, edit, validate, claim-source lookup, readiness, and review-flag updates.
- [x] 5.2 Add public exports from `src/index.ts` and module-level export tests for the artifact service, validators, types, and command entrypoint.
- [x] 5.3 Add command tests covering recognized operations, missing command handling, invalid input handling, and structured command result codes.

## 6. Integration Verification

- [x] 6.1 Add integration tests that import handoff-style artifact outputs, validate source grounding against source fixtures, and compute ready or blocked readiness states.
- [x] 6.2 Add integration tests that accepted artifact edits mark configured downstream stages stale while rejected edits do not.
- [x] 6.3 Run `npm run build` and the focused `tests/06_research-script-storyboard-artifacts` test suite, then run the full test suite if focused tests pass.
