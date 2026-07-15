<!-- PHASE-PLAN sections=7 tasks=29 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Structured storyboard visual contract (Section 1 · heavy · 4 tasks)
  · Section 1: Structured Storyboard Visual Contract (4 tasks, heavy)

Phase 2 — Verifiable frozen asset registry (Section 2 · heavy · 4 tasks)
  · Section 2: Verifiable Frozen Asset Registry (4 tasks, heavy)

Phase 3 — Visual materialization domain (Section 3 · heavy · 6 tasks)
  · Section 3: Visual Materialization Domain (6 tasks, heavy)

Phase 4 — Safe media candidate intake (Section 4 · heavy · 4 tasks)
  · Section 4: Safe Media Candidate Intake (4 tasks, heavy)

Phase 5 — Renderer integration (Section 5 · medium · 4 tasks)
  · Section 5: Renderer Integration (4 tasks, medium)

Phase 6 — Producer, sample, and final closure (Sections 6–7 · heavy · 7 tasks)
  · Section 6: Producer Contract and Sample Materialization (4 tasks, heavy)
  · Section 7: Documentation and Verification (3 tasks, light)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate dependency; stable visual requirement IDs and kind-specific rules form a tested handoff before the asset registry adopts intended scene/requirement usage.
- Phase 2 → Phase 3: Moderate dependency; both upstream schemas and migration behavior are stable before the ledger binds them into one current state.
- Phase 3 → Phase 4: Strong dependency, deliberately split for quality; ledger validation, persistence, and readiness are independently testable before file intake adds transactional registry/media coordination.
- Phase 4 → Phase 5: Moderate consumer dependency; safe intake and atomic state activation are complete before renderer preflight consumes the new authority.
- Phase 5 → Phase 6: Weak integration boundary; renderer behavior stabilizes before the canonical producer and real sample are migrated and the final verification gate runs.

Why this is intentionally more split:
- Each schema migration, stateful domain, transactional intake boundary, and renderer consumer gets a focused implementation context; the additional handoffs trade speed for clearer tests, decisions, and agent-to-agent continuation quality.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Track this change's runtime wiring, external dependencies, configuration
> obligations, and links to project-level PIL records.

#### ICL-1: Storyboard, registry, materialization, workspace, and renderer must expose one current visual state

Status: Closed
Project row: PIL-12
Source: Proposal capabilities and design decisions 1–7
Needed by: —
Required closure:
- Wire version/hash changes, registry/file identity, workspace registration, readiness, renderer diagnostics, root exports, and the scriptable command so no layer reports stale or partial media as current.
- Verify atomic failure preservation and sample reload through the public boundaries.
Verification:
- Focused cross-capability and sample-project tests plus `npm run build` and `npm test`
- Phase 1 boundary evidence: schema-3 visual requirement validation/migration, public edit/import, previous-valid preservation, and storyboard approval staleness passed the 64-file/209-test focused suite, the 142-file/397-test full suite, and `npm run build`; later phases own registry-to-renderer closure.
- Phase 2 registry-boundary evidence: schema-2 frozen identity, intended usage, deterministic serialization/hash, registration/update commands, exports, and prior registry behavior passed `npm test -- tests/04_asset-rights-registry tests/14_structured-visual-asset-materialization` (18 files, 47 tests) and `npm run build`; Phase 4 owns concrete inspection/intake wiring.
- Phase 2 migration evidence: public schema-1 inspection and injected upgrade preserve rights/approval metadata, report missing/unsafe files, reject invalid usages, and restore the prior registry/manifest on activation failure; the expanded focused suite passed 19 files/53 tests and `npm run build`.
- Phase 2 gate evidence: `npm test` passed 144 files/410 tests and `npm run build` passed; the public-surface, dependency, configuration, and completion-level audits found no unrecorded obligation or design divergence.
- Phase 3 schema-boundary evidence: schema-1 visual-materialization contracts, exact storyboard/approval and scene/requirement identities, both fulfillment forms, unresolved/failed states, deterministic serialization/meaningful hashing, stable paths, issue/recovery vocabulary, and root exports passed the focused schema suite (1 file, 9 tests) and `npm run build`; readiness/persistence and later intake/renderer/sample owners remain explicit.
- Phase 3 readiness-boundary evidence: injected layout-free readers and pure readiness reconcile exact storyboard approval, scene requirements, registry assets, frozen file identity, composition hashes, unresolved state, and non-blocking rights warnings while excluding the production timeline; the schema/readiness subset passed 2 files/21 tests and `npm run build`.
- Phase 3 persistence/service evidence: atomic active/version persistence, monotonic/idempotent saves, registration rollback, failed-attempt preservation, external tamper recovery, and public state/declaration/unresolved/failure/validation operations passed the Phase 3 subset (4 files, 29 tests) and `npm run build`; Phase 4 owns concrete inspection/intake and coordinated activation.
- Phase 3 gate evidence: after the public-surface sweep added mandated generator/service identity plus attribution, rights-warning, and assumption references, the focused suite passed 4 files/30 tests, the full suite passed 148 files/440 tests, `npm run build` passed, and `git diff --check` passed; dependency/configuration and completion-level audits found no unrecorded obligation.
- Phase 4 media-store boundary evidence: canonical project/temporary-root containment, byte-signature image/video inspection, SHA-256 and byte-size identity, deterministic content-addressed project references, staged atomic promotion, existing-content reuse, and partial cleanup passed the focused store subset (1 file, 4 tests); task 4.3 owns coordinated registry/materialization activation.
- Phase 4 intake-coordination evidence: the public service validates complete next registry/materialization documents before activation, preserves exact intended usage and warning context, reuses identical meaningful state, assigns new identities to replacement bytes, rejects remote-only input, and rolls back newly promoted media on injected activation failure; the candidate suite passed 1 file/14 tests and `npm run build`. Task 4.4 owns command exposure; Phase 6 owns real sample repository activation/reload.
- Phase 4 command-boundary evidence: the root-exported scriptable command dispatches candidate intake, state reads, composition declarations, unresolved/failure recording, and validation; it returns structured recovery results and strips private ledger/version/media storage references. The Phase 4 command/intake subset passed 2 files/22 tests and `npm run build`; Phase 6 owns real sample execution through the boundary.
- Phase 4 gate evidence: `npm test` passed 150 files/462 tests, `npm run build` passed, and `git diff --check` passed. Public-surface, dependency, configuration, and completion-level audits found no unrecorded obligation or design divergence; the injected activation repository remains boundary-only with Phase 6 as the exact real sample execution owner.
- Phase 5 renderer-readiness evidence: the injected public materialization reader replaces prose/evidence-prefix readiness, maps exact scene/requirement/asset/declaration and hash diagnostics plus non-legal rights warnings, derives required assets from current fulfillment, and keeps timeline validation clock-only; `npm test -- tests/10_storyboard-renderer-output` passed 11 files/47 tests and `npm run build` passed. Task 5.3 owns exact render-plan fulfillment identities; Phase 6 remains the real sample reload owner.
- Phase 5 render-plan evidence: preflight exposes the current materialization artifact/version/hash and portable fulfillment identities; deterministic media/composition layers carry exact requirement, asset/content-hash or declaration/hash, source-label, and attribution references while all start/end times remain production-timeline-derived. The renderer suite passed 11 files/47 tests and `npm run build` passed; Phase 6 remains the sample runtime owner and the named future render-package change consumes the portable boundary.
- Phase 5 integration evidence: real readiness derivation composed with public renderer preflight blocks missing legacy-ledger state, remote-only unresolved candidates, and footage placeholders, while complete current asset/composition fulfillment returns no missing-media blockers. `npm test -- tests/14_structured-visual-asset-materialization/renderer-materialization-integration.test.ts` passed 1 file/4 tests and `npm run build` passed.
- Phase 5 gate evidence: `npm test` passed 151 files/473 tests, `npm run build` passed, and `git diff --check` passed. The public-surface, dependency-surface, external dependency/configuration, and completion-level audits found no unrecorded obligation or design divergence; Phase 6 owns real sample activation/reload and the producer/documented future-package closures.
- Phase 6 editorial-sample evidence: the production local dependency graph imported the Path of Exile bundle through public artifact operations as schema/version 3/4 with 12 stable `generated-graphic` requirements and bundle hash `sha256:c403488ed53057a4bf655cf25bf7e24aad0eda426de7f0f7e646614d8ed933ba`; public approval operations recorded current research-brief, script, and storyboard approvals, with storyboard hash `sha256:04e490abf59a0db3f44d6fbd6ccca0a2e368b4555399f749bf343fe27c9735c7`. The focused migration/validator suite passed 3 files/10 tests, `npm run build` passed, and active/v4 bytes matched; tasks 6.3–6.4 retain fulfillment and disk-reload closure.
- Phase 6 materialization evidence: all 12 sample requirements were recorded through `record-composition` public command operations with explicit declaration identity plus attribution, rights-warning, and assumption context. The active schema-1 ledger reached version 12/hash `sha256:ff1aed43097fe2587cf7a53aa3a7b658f1cfa8a8df18d01f6faa7303928522e0`; the focused command/service/sample suite passed 3 files/14 tests. Task 6.4 retains fresh disk-reload and renderer-preflight closure.
- Phase 6 disk-reload evidence: fresh application services reloaded the empty schema-2 registry and schema-1 ledger from disk, matched storyboard version 4/current approval `structured-visual-1`, derived 12/12 ready composition entries and 12 non-legal review warnings, and returned renderer preflight ready with zero required registered assets or missing-media blockers. The sample reload file passed 2 tests.
- Final closure evidence: the last renderer diagnostic lookup now derives scene identity from exact materialization entries rather than storyboard evidence text. The focused gate passed 49 files/188 tests, the full suite passed 152 files/478 tests, `npm run build` passed, strict OpenSpec validation passed, and `git diff --check` passed.

#### ICL-2: The canonical video-script producer must emit structured visual requirements

Status: Closed
Project row: PIL-13
Source: Proposal impact, design decision 6, and task 6.1
Needed by: Newly authored editorial bundles after `structured-visual-asset-materialization`
Required closure:
- Update the canonical `video-script` skill/output guidance and application-owned fixtures to the new storyboard schema while leaving task invocation and shell handoff to Issue 7.
- Validate one documented generated bundle through the public artifact validator.
Verification:
- Canonical skill contract audit plus artifact-schema fixture/import test
- Closure evidence: the canonical `video-script` skill and application README now specify schema 3 with stable kind-specific visual requirements while leaving invocation/handoff to Issue 7; skill validation passed, the documented application fixture passed `validateArtifactSet` (1 file / 5 tests), and `npm run build` passed.

#### ICL-3: Future render-package work must consume the materialization ledger without entering this change

Status: Deferred
Project row: PIL-11
Source: Revised production pipeline issue order and `production-narration-timeline` dependency-surface audit
Needed by: `render-package-handoff-lifecycle` and the repo-versioned `video-render-package` skill
Required closure:
- Publish exact ledger/readiness identities and document the boundary for the named future owners.
- Keep render-package/package-skill absence explicit and graceful; during apply convert this planned deferral only after existing unavailable behavior and documentation are verified.
Verification:
- Public export/readiness contract tests, existing typed renderer-unavailable test, and boundary documentation audit
- Deferral evidence: root exports publish portable `RenderMaterializationEntryIdentity` and `RenderPlanItem` inputs; `README.md` names `render-package-handoff-lifecycle` and the repo-versioned `video-render-package` skill as the owners; `tests/08_local-frontend-backend-shell/server.test.ts` retains typed HTTP 503 `renderer-unavailable` behavior. No package schema, skill, or production adapter was pulled into this change.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Structured Storyboard Visual Contract

- [x] 1.1 Add failing artifact-schema tests for each visual requirement kind, stable/unique requirement IDs, kind-specific source or asset identities, and rejection of prose-only current-schema scenes.
- [x] 1.2 Add the versioned visual requirement types, validators, deterministic artifact hashing, exports, and supported edit/import paths without using `visualDescription` keyword inference.
- [x] 1.3 Add failing legacy-fixture tests for per-scene migration diagnostics, invalid proposed values, previous-version preservation, and storyboard approval becoming non-current after accepted visual-requirement migration.
- [x] 1.4 Implement guided schema-2 storyboard migration/proposal behavior, advance the sample/editorial schema through normal persistence, and preserve explicit review/re-approval requirements.

<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–1 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 397 tests passing · build clean · branch: structured-visual-asset-materialization
**Build check:** `npm run build`
**Test directory:** tests/14_structured-visual-asset-materialization/

**Decisions carried forward:**
- `src/artifacts/index.ts`: `artifactSetSchemaVersion` is `3`; every current `StoryboardScene` has one `visualRequirement` with stable `requirementId`, non-empty `brief`, and kind `generated-graphic | source-capture | approved-asset | footage-placeholder | typography-only`.
- `src/artifacts/index.ts`: kind-specific fields are optional `sourceRefs` for `generated-graphic`, required non-empty `sourceRefs` for `source-capture`, required `assetId` for `approved-asset`, no false fulfillment identity for `footage-placeholder`, and required `text` for `typography-only`.
- `src/artifacts/index.ts`: the atomic structured edit key is exactly `storyboard_scene_visual_requirement`; visual issue codes are `missing-visual-requirement`, `malformed-visual-requirement`, `duplicate-visual-requirement-id`, `unknown-visual-source`, and `legacy-visual-requirement-required`; recovery is `add-visual-requirements-and-reapprove-storyboard`.
- `src/artifacts/artifact-set.ts`: `proposeLegacyVisualRequirements` is pure and non-activating; schema-2 scenes with structured `sourceRefs` propose `source-capture`, otherwise `footage-placeholder`, without parsing `visualDescription` keywords.
- `src/artifacts/research-script-storyboard-artifact-service.ts`: accepted structured edits use normal import/version/hash persistence and stale prior storyboard approval; rejected values preserve the previous active version.

**Patterns established:**
- Keep prose `visualDescription` as creative direction only; all readiness and downstream identity must branch on the discriminated `visualRequirement` contract.
- Validate source identity at the editorial boundary, but leave asset existence/content verification and fulfillment readiness to the registry/materialization phases.
- Migrations produce reviewable candidates only; activation must use normal artifact operations and requires fresh approval after meaningful identity changes.

**Approved contract sketches used by later phases:**
- `VisualRequirement` and `VisualRequirementKind` are exported from `src/index.ts`; Phase 2 intended usages must preserve exact `sceneId` + `requirementId` identity.
- `validateArtifactSet`, `proposeLegacyVisualRequirements`, and `storyboard_scene_visual_requirement` are the public validation, migration-proposal, and mutation boundaries.

**Focused checks for next phase:**
- `npm test -- tests/04_asset-rights-registry tests/14_structured-visual-asset-materialization`
- `npm run build`

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 2–2 — Verifiable Frozen Asset Registry
**Integration closure status:** Project ledger: 9 Closed, 1 Open, 1 In progress, 2 Deferred; change ledger: 2 Open, 1 In progress, 0 Deferred, 0 Closed. PIL-12/ICL-1 remains In progress with Phases 2–6 as exact closure owners; PIL-13/ICL-2 remains Open for Phase 6; PIL-11 remains Deferred while ICL-3 stays Open until graceful render-package deferral is verified in later closure work.
**Resume:** Clear context → `/opsx:apply structured-visual-asset-materialization`
<!-- END-PHASE-HANDOFF:1 -->

## 2. Verifiable Frozen Asset Registry

- [x] 2.1 Add failing registry tests for content hash, byte size, media type, multiple scene/requirement usages, invalid identity, and deterministic schema serialization/hash behavior.
- [x] 2.2 Evolve asset registry types, validation, registration/update commands, and exports to store verified frozen-file identity and intended usage while preserving rights, attribution, and approval fields.
- [x] 2.3 Add failing schema-1 registry migration tests covering readable legacy metadata, inspection-required state, successful upgrade without invented rights decisions, and missing/unsafe files.
- [x] 2.4 Implement legacy registry inspection/upgrade behavior and ensure failed validation or upgrade preserves the previous valid registry and manifest registration.

<!-- PHASE-HANDOFF:2 -->
### ↳ Phase 2 Handoff — Sections 2–2 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 410 tests passing · build clean · branch: structured-visual-asset-materialization
**Build check:** `npm run build`
**Test directory:** tests/14_structured-visual-asset-materialization/

**Decisions carried forward:**
- `src/assets/index.ts`: `assetRegistrySchemaVersion` is `2`; every current `AssetRecord` has `contentHash`, `byteSize`, and non-empty distinct `intendedUsages` keyed by exact `sceneId` + `requirementId`, with optional supported image/video `mediaType`.
- `src/assets/asset-registry.ts`: `inspectAssetRegistry` reports `current | inspection-required | invalid`; schema-1 records remain readable but never acquire or imply verified identity until upgrade.
- `src/assets/asset-rights-registry-service.ts`: `AssetFileIdentityInspectionResult` is `verified | missing | unsafe | unsupported`; `upgradeLegacyAssetRegistry` preserves rights/attribution/approval fields and atomically restores the prior registry when validation or workspace registration fails.
- `src/entrypoint/asset-command.ts`: `upgrade-registry` is the public scriptable upgrade command; structured failures remain inside the command result data using the existing command convention.
- `src/assets/asset-rights-registry-service.ts`: the registry path is exactly `assets/asset-registry.json`, registered with stage `assets`, artifact ID `asset-registry`, and type `asset-registry`.

**Patterns established:**
- Frozen identity is caller-supplied but schema-validated at the Phase 2 boundary; Phase 4 must supply concrete byte/media inspection before production intake claims runtime capability.
- Registry serialization canonically orders intended usages by scene and requirement identity, while registration/update and migration preserve rights, attribution, approval, and warnings as independent dimensions.
- Legacy state is inspectable without being current; activation stages a fully validated schema-2 candidate and restores the previous readable file if manifest registration fails.

**Approved contract sketches used by later phases:**
- Phase 3 registered-asset fulfillment must bind `assetId` plus the exact schema-2 `contentHash` and exact `sceneId`/`requirementId` intended usage exposed through `src/index.ts`.
- Phase 4 concrete inspection implements the optional `fileReferences.inspectIdentity` boundary and must return the exported `AssetFileIdentityInspectionResult` discriminants without adding an application dependency on an installed agent skill.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 3–3 — Visual Materialization Domain
**Focused checks for next phase:**
- `npm test -- tests/04_asset-rights-registry tests/14_structured-visual-asset-materialization` — verifies the registry identity/migration authority and materialization-focused tests.
- `npm run build` — verifies public schema, service, command, route, and root-export compatibility.
**Integration closure status:** Project ledger: 9 Closed, 1 Open, 1 In progress, 2 Deferred; change ledger: 2 Open, 1 In progress, 0 Deferred, 0 Closed. PIL-12/ICL-1 remains In progress with Phase 3 owning ledger/readiness boundaries, Phase 4 owning concrete inspection/intake, Phase 5 renderer consumption, and Phase 6 sample closure. PIL-13/ICL-2 remains Open for Phase 6. PIL-11 remains Deferred while ICL-3 stays Open until later graceful render-package boundary verification.
**Resume:** Clear context → `/opsx:apply structured-visual-asset-materialization`
<!-- END-PHASE-HANDOFF:2 -->

## 3. Visual Materialization Domain

- [x] 3.1 Add failing schema tests for deterministic ledger serialization/hash, complete scene coverage, unique scene/requirement identity, registered-asset and composition-generated fulfillment, and unresolved/failed entries.
- [x] 3.2 Define the public materialization contracts, issue/recovery vocabulary, schema validator, serializer, meaningful hash, active/version paths, and package exports.
- [x] 3.3 Add failing readiness tests for current storyboard/approval binding, exact asset and declaration hashes, incomplete fulfillment, changed storyboard requirements, missing/tampered files, rights warnings, and stale previous ledgers.
- [x] 3.4 Implement current-input readers and pure readiness derivation while keeping the canonical production timeline outside visual identity and staleness calculations.
- [x] 3.5 Add failing persistence tests for atomic active/version writes, monotonic versions, idempotent unchanged saves, failed-update preservation, workspace registration, and external-change recovery.
- [x] 3.6 Implement materialization persistence and the service operations for state reads, composition declarations, unresolved/failure recording, validation, and previous-valid preservation.

<!-- PHASE-HANDOFF:3 -->
### ↳ Phase 3 Handoff — Sections 3–3 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 440 tests passing · build clean · branch: structured-visual-asset-materialization
**Build check:** `npm run build`
**Test directory:** tests/14_structured-visual-asset-materialization/

**Decisions carried forward:**
- `src/visual-materialization/index.ts`: schema version is `1`; entry statuses are exactly `fulfilled | unresolved | failed`, fulfillment kinds are exactly `registered-asset | composition-generated`, and composition kinds are `typography | layout | diagram | chart | timeline | map`.
- `src/visual-materialization/index.ts`: active state is `artifacts/visual-materialization/active.json`, versions are under `artifacts/visual-materialization/versions`, failed attempts are under `artifacts/visual-materialization/failed-attempts`, and workspace artifact ID/type are both `visual-materialization`.
- `src/visual-materialization/visual-materialization.ts`: serialization orders scene/requirement entries and declaration identities deterministically; meaningful hashing excludes timestamps and persistence metadata while retaining generator, storyboard/approval, fulfillment, review-context, failure, and recovery identity.
- `src/visual-materialization/materialization-input-reader.ts`: current inputs are injected storyboard/approval requirements, schema-2 registry state, and verified file identities; the canonical production timeline is not an input.
- `src/visual-materialization/materialization-readiness.ts`: exact storyboard/approval, registry usage/hash, current file hash, and composition declaration hash determine ready/blocked/stale state; rights uncertainty remains a separate non-blocking warning.
- `src/visual-materialization/materialization-persistence.ts`: meaningful duplicate saves are idempotent; changed saves advance monotonically; registration failures restore previous-valid active state and remove the unactivated version; external active tampering recovers from the latest valid version history.
- `src/visual-materialization/visual-materialization-service.ts`: state reads, composition declarations, unresolved/failure recording, and validation operate through injected boundaries and never expose project storage paths.

**Patterns established:**
- Preserve every current scene requirement explicitly, including unresolved and failed state; never infer fulfillment from prose, remote URLs, placeholders, or stored hashes alone.
- Keep file inspection and registry mutation outside the pure readiness module; Phase 4 must inject verified bytes/media identity and stage all next-state documents before activation.
- Extend structured issue/recovery results and previous-valid preservation rather than throwing caller-facing storage or validation details.

**Approved contract sketches used by later phases:**
- `VisualMaterializationFile`, `VisualMaterializationEntry`, `VisualCompositionDeclaration`, and `VisualMaterializationEntryContext` are the persisted schema consumed by candidate intake and renderer phases through `src/index.ts`.
- `VisualMaterializationAssetFileInput` is Phase 4's concrete inspection target: `verified` carries exact hash/size/media type; `missing | unsafe | unsupported` cannot satisfy readiness.
- `createVisualMaterializationPersistence`, `createVisualMaterializationInputReader`, `deriveVisualMaterializationReadiness`, and `createVisualMaterializationService` are the public construction/consumption seams for later command and renderer wiring.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 4–4 — Safe Media Candidate Intake
**Focused checks for next phase:**
- `npm test -- tests/04_asset-rights-registry tests/14_structured-visual-asset-materialization` — verifies registry identity/migration plus the complete materialization boundary efficiently.
- `npm run build` — verifies root exports and injected service/persistence compatibility.
**Integration closure status:** Project ledger: 9 Closed, 1 Open, 1 In progress, 2 Deferred; change ledger: 2 Open, 1 In progress, 0 Deferred, 0 Closed. PIL-12/ICL-1 remains In progress with Phase 4 owning concrete inspection, freezing, registry/media/ledger staging, and command-boundary preparation; PIL-13/ICL-2 remains Open for Phase 6; PIL-11 remains Deferred while ICL-3 stays Open until later graceful render-package boundary verification.
**Resume:** Clear context → `/opsx:apply structured-visual-asset-materialization`
<!-- END-PHASE-HANDOFF:3 -->

## 4. Safe Media Candidate Intake

- [x] 4.1 Add failing candidate-intake tests for contained project files, allowed supplied temporary files, missing/unsafe paths, unsupported media, remote-URL-only input, identical reruns, and conflicting replacement bytes.
- [x] 4.2 Implement injected file/media inspection, SHA-256 and byte-size calculation, deterministic project-owned `assets/media/` freezing, and atomic promotion without a network or installed-skill dependency.
- [x] 4.3 Coordinate frozen file, registry, intended usage, and materialization ledger updates so staged validation happens before activation and injected failures do not expose partial current state.
- [x] 4.4 Add the scriptable visual-materialization command/entrypoint, root exports, structured recovery results, and fake-boundary integration tests that hide internal storage paths.

<!-- PHASE-HANDOFF:4 -->
### ↳ Phase 4 Handoff — Sections 4–4 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 462 tests passing · build clean · branch: structured-visual-asset-materialization
**Build check:** `npm run build`
**Test directory:** tests/14_structured-visual-asset-materialization/

**Decisions carried forward:**
- `src/visual-materialization/media-candidate-store.ts`: local candidate kinds are exactly `project-file | supplied-file`; intake rejection reasons are `missing | unsafe | unsupported | remote-only | inspection-failed | promotion-failed`; supported byte signatures map to PNG, JPEG, GIF, WebP, MP4, or WebM.
- `src/visual-materialization/media-candidate-store.ts`: accepted bytes stage on the project filesystem and promote to exactly `assets/media/<sha256-digest>.<canonical-extension>`; prepared media owns `promote`, `discard`, and `rollback`, and a matching content-addressed destination returns `existing`.
- `src/visual-materialization/visual-media-candidate-intake-service.ts`: caller candidates add `remote-url`, but remote-only input is metadata and always rejected for fulfillment; result statuses are `materialized | unchanged | rejected | blocked | invalid | failed`.
- `src/visual-materialization/visual-media-candidate-intake-service.ts`: `VisualMaterializationIntakeRepository` is the injected cross-document transaction seam; registry and complete ledger candidates validate before `activate`, and a failed activation triggers prepared-media rollback. Phase 6 owns real sample repository execution/reload through this boundary.
- `src/entrypoint/visual-materialization-command.ts`: command names are exactly `resolve-candidate | read-state | record-composition | record-unresolved | record-failure | validate`; candidate command failures return `ok: false` with structured recovery, and all command data removes private visual-materialization/media storage references.

**Patterns established:**
- Verify candidate containment canonically, including symlink resolution, and derive render identity from inspected bytes rather than extensions, URLs, or caller-supplied hashes.
- Preserve prior asset identities when replacement bytes differ; do not silently mutate the meaning of an asset ID or current ledger fulfillment.
- Keep filesystem staging, transaction activation, and command presentation as separate injected boundaries; later consumers use portable IDs/hashes and never internal storage paths.

**Approved contract sketches used by later phases:**
- `PreparedVisualMedia`, `VisualMediaCandidateStore`, `VisualMaterializationCandidateIntakeService`, and `VisualMaterializationIntakeRepository` are root-exported Phase 4 seams for real sample activation and recovery testing.
- `runVisualMaterializationCommand` is the root-exported scriptable boundary; Phase 6 should exercise it rather than reaching into registry, ledger, or frozen-media filenames.
- Renderer integration consumes the existing `VisualMaterializationAssetFileInput`, readiness result, registered asset/content hash, and entry context identities; it does not inspect candidate input or the production timeline for visual identity.

**Design divergence (if any):**
- None. The design's open media-inspection choice was resolved with an injected store whose concrete adapter uses a network-free byte-signature allowlist.

**Next phase covers:** Sections 5–5 — Renderer Integration
**Focused checks for next phase:**
- `npm test -- tests/10_storyboard-renderer-output tests/14_structured-visual-asset-materialization` — verifies renderer preflight/plan behavior against the complete materialization authority.
- `npm run build` — verifies renderer DI, command, and root-export compatibility.
**Integration closure status:** Project ledger: 9 Closed, 1 Open, 1 In progress, 2 Deferred; change ledger: 2 Open, 1 In progress, 0 Deferred, 0 Closed. PIL-12/ICL-1 remains In progress with Phase 5 owning renderer consumption and Phase 6 owning real sample activation/reload; PIL-13/ICL-2 remains Open for Phase 6. PIL-11 remains Deferred while ICL-3 stays Open until graceful render-package deferral is verified during final closure work.
**Resume:** Clear context → `/opsx:apply structured-visual-asset-materialization`
<!-- END-PHASE-HANDOFF:4 -->

## 5. Renderer Integration

- [x] 5.1 Add failing renderer tests proving preflight blocks missing/stale/incomplete materialization and changed asset bytes while accepting current composition-generated declarations without external assets.
- [x] 5.2 Replace visual-description and evidence-prefix heuristics with an injected materialization readiness reader and map scene/requirement failures plus rights warnings into renderer diagnostics.
- [x] 5.3 Update deterministic render-plan items to carry exact materialized asset or composition declaration identities, source labels, and attribution references while retaining the production timeline as the only clock.
- [x] 5.4 Add integration tests proving legacy prose, remote URLs, and footage placeholders cannot pass preflight, and that a fully fulfilled project returns no missing-media blockers.

<!-- PHASE-HANDOFF:5 -->
### ↳ Phase 5 Handoff — Sections 5–5 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 473 tests passing · build clean · branch: structured-visual-asset-materialization
**Build check:** `npm run build`
**Test directory:** tests/14_structured-visual-asset-materialization/

**Decisions carried forward:**
- `src/render/storyboard-renderer-service.ts`: `RenderVisualMaterializationReader.readReadiness` is the required injected visual authority; renderer timeline validation no longer parses `visualDescription`, `generated:`, asset evidence prefixes, or remote references.
- `src/render/index.ts`: renderer materialization issue codes are `missing-visual-materialization | stale-visual-materialization | invalid-visual-materialization`, with exact `requirementId`, `declarationId`, `expectedHash`, and `actualHash` diagnostic fields alongside scene/asset identity.
- `src/render/index.ts`: `RenderMaterializationEntryIdentity` is exactly `registered-asset` with asset/content hash or `composition-generated` with declaration/hash; `RenderPreflightResult.materialization` carries active artifact/version/hash plus those portable identities.
- `src/render/index.ts`: materialized plan layers carry `requirementId`, `sourceLabels`, `attributionRefs`, and exact `assetId`/`contentHash` or `declarationId`/`declarationHash`; production-timeline spans remain the only source of start/end times.
- `src/index.ts`: renderer materialization summaries, entry identities, and `RenderVisualMaterializationReader` are root-exported; `runRenderCommand` receives the reader through the required `StoryboardRendererServiceDependencies` bundle.

**Patterns established:**
- Treat injected materialization readiness as the complete visual acceptance boundary; renderer code maps its issues/warnings and never reconstructs readiness from editorial prose, URLs, registry guesses, or stored hashes alone.
- Keep the production timeline as the clock, materialization as visual identity, and rights uncertainty as non-blocking warning context with no legal judgment.
- Expose portable IDs/hashes and attribution context to composition/package consumers without exposing materialization, registry, or frozen-media storage layout.

**Approved contract sketches used by later phases:**
- Phase 6 sample reload should inject real current materialization readiness into `createStoryboardRendererService`/`runRenderCommand` and assert the returned `RenderMaterializationSummary` plus exact plan-layer identities.
- The future `render-package-handoff-lifecycle` owner consumes `RenderMaterializationEntryIdentity` and `RenderPlanItem` rather than visual prose, evidence prefixes, remote URLs, or machine-local paths.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 6–7 — Producer Contract and Sample Materialization; Documentation and Verification
**Focused checks for next phase:**
- `npm test -- tests/06_research-script-storyboard-artifacts tests/10_storyboard-renderer-output tests/14_structured-visual-asset-materialization` — verifies producer/artifact schema, renderer consumption, and materialization/sample boundaries efficiently.
- `npm run build` — verifies root exports, renderer DI, command, fixture, and documentation-linked TypeScript contracts.
**Integration closure status:** Project ledger: 9 Closed, 1 Open, 1 In progress, 2 Deferred; change ledger: 2 Open, 1 In progress, 0 Deferred, 0 Closed. PIL-12/ICL-1 remains In progress for Phase 6 real sample activation/reload; PIL-13/ICL-2 remains Open for the canonical producer contract; PIL-11 remains Deferred to the named future render-package change while ICL-3 stays Open until Phase 6 verifies and documents graceful unavailability and ownership.
**Resume:** Clear context → `/opsx:apply structured-visual-asset-materialization`
<!-- END-PHASE-HANDOFF:5 -->

## 6. Producer Contract and Sample Materialization

- [x] 6.1 Update the canonical `video-script` skill/output schema guidance plus application-owned documentation and fixtures to describe structured visual requirements, while leaving skill invocation/handoff integration deferred to Issue 7.
- [x] 6.2 Migrate the Path of Exile storyboard through normal artifact operations, record the resulting version/hash change, and create a current storyboard approval for the reviewed structured requirements.
- [x] 6.3 Resolve every sample scene through public materialization operations into frozen registered media or explicit composition-generated declarations with visible attribution/rights state.
- [x] 6.4 Reload the sample from disk and verify complete ledger coverage, registered file hashes, current approval/input binding, zero missing-media preflight blockers, and retained non-legal warnings.

## 7. Documentation and Verification

- [x] 7.1 Document visual requirement authoring, candidate intake, project-local paths, readiness/staleness recovery, rights-warning semantics, and the boundary to later render-package work.
- [x] 7.2 Run focused artifact, registry, materialization, renderer, entrypoint, and sample-project tests; run the full TypeScript build and test suite; record any intentionally deferred environment-dependent checks.
- [x] 7.3 Audit public exports and downstream fixtures for removed keyword assumptions, confirm no remote or machine-absolute render references, and validate the OpenSpec change strictly before handoff.

<!-- PHASE-HANDOFF:6 -->
### ↳ Phase 6 Handoff — Sections 6–7 complete
> Read this block before archiving the change. Do not edit manually.

**Gate:** ✓ 478 tests passing · build clean · strict OpenSpec valid · branch: structured-visual-asset-materialization
**Build check:** `npm run build`
**Test directory:** tests/14_structured-visual-asset-materialization/

**Decisions carried forward:**
- The canonical `video-script` producer and application import documentation emit schema-3 storyboard scenes with stable structured visual requirements; prose remains creative direction only.
- The Path of Exile sample is storyboard version 4 with current approval `structured-visual-1` and a schema-1 materialization ledger at version 12/hash `sha256:ff1aed43097fe2587cf7a53aa3a7b658f1cfa8a8df18d01f6faa7303928522e0`.
- All 12 sample scenes use explicit composition-generated declarations. The schema-2 registry is intentionally empty, so renderer preflight requires zero registered assets while retaining 12 non-blocking review warnings.
- Composition entry review context is accepted through the public service/command and rights-warning references propagate as non-legal readiness and renderer warnings.
- Renderer asset diagnostics derive exact scene identity from the materialization ledger, not storyboard prose or evidence-reference prefixes.

**Verification:**
- Focused artifact/registry/materialization/renderer/sample gate: 49 files / 188 tests passed.
- Full gate: 152 files / 478 tests passed; `npm run build`, `git diff --check`, and `openspec validate structured-visual-asset-materialization --strict` passed.
- Canonical `video-script` skill validation passed through the system skill validator.
- No environment-dependent check is deferred for this slice; render-package authoring/execution is an explicitly scoped future capability, not an unrun verification obligation.

**Design divergence (if any):**
- None. The sample selected the approved all-composition fulfillment path, so registered-file verification is an explicit zero-asset case.

**Integration closure status:** Project ledger: 11 Closed, 0 Open, 0 In progress, 2 Deferred; change ledger: 2 Closed, 0 Open, 0 In progress, 1 Deferred. PIL-12/ICL-1 and PIL-13/ICL-2 are Closed. ICL-3 is Deferred with PIL-11 to `render-package-handoff-lifecycle` and the repo-versioned `video-render-package` skill; typed renderer-unavailable behavior remains verified.
**Next:** Archive `structured-visual-asset-materialization` when ready.
<!-- END-PHASE-HANDOFF:6 -->
