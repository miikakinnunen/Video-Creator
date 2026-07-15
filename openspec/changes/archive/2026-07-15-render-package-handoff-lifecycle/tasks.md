<!-- PHASE-PLAN sections=8 tasks=28 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Manifest trust boundary (Sections 1–2 · heavy · 8 tasks)
  · Section 1: Manifest Contract and Hashing (4 tasks, heavy)
  · Section 2: Member Closure and Freshness (4 tasks, heavy)

Phase 2 — Atomic lifecycle and handoff (Sections 3–4 · heavy · 8 tasks)
  · Section 3: Versioned Persistence and Package Service (4 tasks, heavy)
  · Section 4: Agent Handoff Package Import (4 tasks, heavy)

Phase 3 — Approval and deterministic execution (Sections 5–6 · heavy · 7 tasks)
  · Section 5: Package Approval Lifecycle (3 tasks, medium)
  · Section 6: Renderer Approved-Package Execution (4 tasks, heavy)

Phase 4 — Reachability and closure (Sections 7–8 · medium · 5 tasks)
  · Section 7: Scriptable Integration and Representative Lifecycle (3 tasks, medium)
  · Section 8: Verification and Integration Closure (2 tasks, medium)

Boundary reasoning:
- Phase 1 → Phase 2: Strong contract dependency; the pure manifest/member trust boundary is a stable handoff before persistence and transactional import consume it.
- Phase 2 → Phase 3: Moderate lifecycle dependency; active package identity is complete before approvals and renderer execution are allowed to depend on it.
- Phase 3 → Phase 4: Weak cohesion; scriptable end-to-end reachability, legacy guidance, documentation, and full-suite closure verify rather than define approval/execution behavior.

Why not an even split:
- Manifest/member validation and persistence/handoff each need cohesive failure-preservation TDD passes, while approval must stay beside the renderer path it gates; the final integration phase is intentionally smaller because it proves those earlier decisions across real boundaries.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Track this change's runtime wiring, external dependencies, configuration
> obligations, and links to project-level PIL records.

#### ICL-1: One active package identity must close the deferred upstream consumption boundary

Status: Closed
Project row: PIL-11
Source: Issues 5–6 downstream dependencies and proposal/design package binding
Needed by: —
Required closure:
- Consume exact current timeline, narration/caption, visual-materialization, asset-registry, and storyboard-approval identities through public upstream boundaries.
- Prove handoff activation, approval metadata, freshness, and renderer preflight agree on the same package version/hash and preserve previous-valid state.
Verification:
- End-to-end lifecycle test plus focused upstream, handoff, approval, and renderer suites.
- Phase 2 boundary evidence: `npm test -- tests/15_render-package-handoff-lifecycle/render-package-persistence.test.ts` (5 tests) and `npm run build` prove immutable versions, active-pointer-last registration/publication, idempotency, activation-seam reinspection, and failure compensation; service/handoff/approval/renderer agreement remains pending.
- Service boundary evidence: `npm test -- tests/15_render-package-handoff-lifecycle/render-package-service.test.ts` (3 tests) proves ready/stale candidate import, current/historical/readiness reads, approval metadata, and exact approval-gated execution-input resolution; handoff/approval/renderer adapters remain pending.
- Failure-preservation evidence: `npm test -- tests/15_render-package-handoff-lifecycle/render-package-failure-preservation.test.ts` (5 tests) proves validation, promotion, registration, publication, and between-check member changes retain the prior active identity, remove uncommitted successors, and record actionable failed attempts.
- Handoff activation evidence: `npm test -- tests/05_agent-skill-handoff tests/15_render-package-handoff-lifecycle` (28 files, 82 tests) proves canonical package requests delegate activation before result publication, persist the returned package identity, retain prior handoff/package state on rejected successors, and compensate both layers when result publication fails; approval/renderer agreement remains pending.
- Handoff recovery evidence: the same focused command proves result/status validation, deterministic serialization, root-exported command reads, and rerun guidance preserve exact package identity, invalid member identities, and stale upstream identities; production command construction remains owned by PIL-6/PIL-15.
- Approval contract evidence: `npm test -- tests/07_approval-workflow tests/15_render-package-handoff-lifecycle/render-package-approval-contract.test.ts` (11 files, 38 tests) plus `npm run build` prove `render_package` and `render_package_preparation` are root-public, legacy state reads missing package approval without migration, and the approval service accepts a package metadata boundary; readiness-gated approval remains owned by task 5.2.
- Approval lifecycle evidence: `npm test -- tests/15_render-package-handoff-lifecycle/render-package-approval-lifecycle.test.ts tests/15_render-package-handoff-lifecycle/render-package-approval-contract.test.ts tests/07_approval-workflow` (12 files, 43 tests) plus `npm run build` prove only ready active package metadata can be approved, active version/hash reads current, replacement/member/upstream changes stale the approval, and explicit invalidation/supersession remain readable without migrating legacy missing state.
- Approval unlock/invalidation evidence: `npm test -- tests/15_render-package-handoff-lifecycle/render-package-approval-unlock.test.ts tests/15_render-package-handoff-lifecycle/render-package-approval-lifecycle.test.ts tests/15_render-package-handoff-lifecycle/render-package-approval-contract.test.ts tests/07_approval-workflow` (13 files, 48 tests) plus `npm run build` prove storyboard approval unlocks package preparation, render preparation additionally requires current package approval, and upstream/package invalidation stales the exact downstream package/render stages.
- Renderer boundary evidence: `npm test -- tests/15_render-package-handoff-lifecycle/renderer-package-boundary.test.ts tests/10_storyboard-renderer-output/renderer-service-foundation.test.ts` (2 files, 2 tests) plus `npm run build` prove injected package readiness, package approval, and frozen execution-input boundaries bypass legacy authoring reads while retaining canonical timeline and five local tool checks; tasks 6.2–6.4 own diagnostic/start migration and fallback removal, and PIL-15 retains production construction.
- Renderer preflight evidence: `npm test -- tests/15_render-package-handoff-lifecycle/renderer-package-preflight.test.ts tests/15_render-package-handoff-lifecycle/renderer-package-boundary.test.ts tests/10_storyboard-renderer-output/renderer-preflight.test.ts tests/10_storyboard-renderer-output/renderer-approval-preflight.test.ts tests/10_storyboard-renderer-output/renderer-service-foundation.test.ts` (5 files, 39 tests) plus `npm run build` prove precise package/member/upstream/approval diagnostics, rights-warning propagation, canonical timeline identity agreement, and actionable HyperFrames/browser/FFmpeg/FFprobe/disk failures.
- Renderer start evidence: `npm test -- tests/15_render-package-handoff-lifecycle/renderer-package-start.test.ts tests/15_render-package-handoff-lifecycle/renderer-package-preflight.test.ts tests/15_render-package-handoff-lifecycle/renderer-package-boundary.test.ts tests/10_storyboard-renderer-output/renderer-start.test.ts tests/10_storyboard-renderer-output/renderer-execution.test.ts tests/10_storyboard-renderer-output/renderer-failure-preservation.test.ts tests/10_storyboard-renderer-output/renderer-output-registration.test.ts` (7 files, 27 tests) plus `npm run build` prove command-invocation revalidation, frozen entrypoint/settings execution, exact attempt package/approval/member evidence, pre-command mutation blocking, and preserved output/log/promotion behavior.
- Renderer fallback-removal evidence: `npm test -- tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle/renderer-package-boundary.test.ts tests/15_render-package-handoff-lifecycle/renderer-package-preflight.test.ts tests/15_render-package-handoff-lifecycle/renderer-package-start.test.ts` (14 files, 53 tests) plus `npm run build` prove missing package boundaries block actionably, package-backed starts never call the legacy composition writer, same-package retries use isolated attempts without rewriting package source, failed retries preserve the prior successful output and latest failure logs, and frozen package captions flow through promotion and registration.
- Task 7.2 closure evidence: `render-package-representative-lifecycle.test.ts` proves canonical handoff import, atomic activation, explicit approval, exact upstream/member staleness, ready preflight, frozen-entrypoint start, immutable retry, failed-successor preservation, and previous-valid recovery agree on one active package identity. The focused cross-module command passed 70 files / 277 tests and `npm run build` passed; PIL-11 is archived Closed.
- Phase 4 final evidence: the broad focused gate passed 114 files / 424 tests, the full suite passed 174 files / 561 tests, `npm run build` passed, and strict OpenSpec validation passed. The final source/ledger audit confirmed the package, handoff, approval, and renderer boundaries still agree on the same identity and PIL-11 remains archived Closed.

#### ICL-2: Future producer skill must remain a named and graceful boundary

Status: Deferred
Project row: PIL-14
Source: Issue 8 and dependency-surface audit
Needed by: `video-render-package` skill from Issue 8
Required closure:
- Keep producer invocation outside product code, publish the complete request/manifest contract, and document manual/fixture production without implying the skill exists.
- Verify actionable missing-producer guidance, then convert the project record to `Deferred` if the skill remains separately owned.
Verification:
- Package documentation and missing-producer/manual-boundary test or documented command check.
- Task 7.3 deferral evidence: `docs/render-package.md` publishes the complete v1 contract, states that product code does not invoke AI, documents manual/fixture production plus missing/unsupported recovery, and names Issue 8's `video-render-package` skill as owner. The representative lifecycle test proves the fixture imports through canonical public boundaries.
- Task 8.2 final audit: `docs/render-package.md` still names the Issue 8 `video-render-package` owner and explicit manual/fixture boundary; the 7-file / 41-test command/export/unavailable-path audit passed, so producer absence remains graceful and PIL-14 remains validly Deferred.

#### ICL-3: Production runtime wiring remains owned by complete-local-render-runtime

Status: Deferred
Project row: PIL-15
Source: Issue 11 and dependency-surface audit
Needed by: `complete-local-render-runtime`
Required closure:
- Preserve typed actionable renderer/package-unavailable behavior while this change uses injected local boundaries.
- Verify the deferral and named owner without introducing test-only reachability claims, then convert the project record to `Deferred` if startup adapters remain outside scope.
Verification:
- Local-shell unavailable-path test and README setup/ownership documentation.
- Task 6.1 boundary evidence: `npm test -- tests/15_render-package-handoff-lifecycle/renderer-package-boundary.test.ts tests/10_storyboard-renderer-output/renderer-service-foundation.test.ts` plus `npm run build` proves the renderer accepts all three package boundaries without claiming production startup construction.
- Task 6.2 graceful-unavailability evidence: `renderer-package-preflight.test.ts` proves every local tool/disk dependency blocks with a stable actionable issue while package validation remains fully injectable; production adapter construction and setup documentation stay owned by PIL-15.
- Task 6.4 graceful-unavailability evidence: `renderer-package-start.test.ts` plus the full 557-test Phase 3 gate prove absent package boundaries return actionable `missing-render-package`, never invoke the legacy composition writer, and preserve the established retry/output behavior. Production startup construction and discoverable setup remain Phase 4/PIL-15 obligations.
- Task 7.3 deferral evidence: `npm test -- tests/08_local-frontend-backend-shell/server.test.ts tests/15_render-package-handoff-lifecycle/render-package-command.test.ts tests/15_render-package-handoff-lifecycle/renderer-package-start.test.ts` passed 3 files / 15 tests, proving typed `renderer-unavailable`/`missing-render-package` behavior while the root injected command remains usable. README and `docs/render-package.md` name `complete-local-render-runtime` as the startup/setup owner.
- Task 8.2 final audit: the 7-file / 41-test command/export/preflight/start/shell audit passed; HyperFrames, browser/Chrome, FFmpeg, FFprobe, and disk diagnostics remain actionable, README setup is discoverable, and PIL-15 remains validly Deferred to `complete-local-render-runtime`.

#### ICL-4: Operator workflow ownership must be decided rather than inferred

Status: Closed
Project row: PIL-16
Source: Proposal frontend non-goal and dependency-surface ownership audit
Needed by: Ownership decision among Issue 8, `complete-local-render-runtime`, and `surface-production-workflow-and-quality`
Required closure:
- Record which future change owns request creation, import/rerun recovery, preview, and package approval UI, splitting responsibilities where necessary.
- Keep current scriptable entrypoints explicit and operator UI unavailable states honest until that decision is made.
Verification:
- Planning ownership update plus scriptable reachability and unavailable-UI evidence.
- Task 7.3 closure evidence: `planning/issues/2026-07-10-production-video-pipeline-issues.md` records the approved authoring/runtime/operator split; the 3-file / 15-test command/server/unavailable suite verifies current scriptable reachability and honest shell unavailability. PIL-16 is archived Closed.
- Task 8.2 final audit: the ownership split remains explicit in the issue plan and documentation, and the 7-file / 41-test audit confirms scriptable commands remain reachable while the operator shell does not imply unavailable package/runtime/UI capabilities; PIL-16 remains archived Closed.

#### ICL-5: Render-package public entrypoint must be reachable outside tests

Status: Closed
Project row: none
Source: Render-package scriptability specification and public-surface audit
Needed by: —
Required closure:
- Export and document validate/import/state/readiness/approval-metadata/execution-input operations through the established scriptable command boundary.
- Verify callers can use the boundary without private package paths and that unsupported or missing package state returns actionable results.
Verification:
- Render-package command and root-public-export tests plus documented invocation.
- Task 7.1 evidence: `npm test -- tests/15_render-package-handoff-lifecycle/render-package-command.test.ts tests/15_render-package-handoff-lifecycle/render-package-public-contract.test.ts` passed 2 files / 3 tests and `npm run build` passed. The root-exported `runRenderPackageCommand` dispatches candidate validation/import, active/historical state, readiness, approval metadata, and approved execution-input reads through injected public service dependencies; README invocation documents the boundary and names production construction ownership without exposing private storage paths.
- Task 8.2 final audit: source inspection confirms package, approval, and renderer commands remain production source/root exports rather than test helpers; the 7-file / 41-test audit and clean TypeScript build verify those public boundaries without exposing private storage layout.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Manifest Contract and Hashing

- [x] 1.1 Add TDD fixtures for valid, unsupported-version, malformed, and cross-field-inconsistent `video-render-package.v1` manifests, including the representative hand-authored package used by later phases.
- [x] 1.2 Define public render-package manifest, member, upstream-identity, render-setting, preview, warning, validation, state, and recovery contracts in a new deep module and export them through the root entrypoint.
- [x] 1.3 Implement structural and semantic manifest validation for unique identities, ordered tracks, timeline-derived duration, references, settings, and supported schema/version behavior.
- [x] 1.4 Implement canonical semantic projection and deterministic package hashing with tests proving persistence metadata and inventory ordering do not create false successors while meaningful changes do.

## 2. Member Closure and Freshness

- [x] 2.1 Add TDD fixtures for contained packages, traversal/absolute/symlink escapes, missing or changed members, undeclared package files, and external composition/media references.
- [x] 2.2 Implement injected streaming file inspection, normalized package-root containment, member size/hash verification, and declared-reference closure for composition, audio, captions, previews, generated visuals, and frozen media.
- [x] 2.3 Implement the upstream input reader and pure readiness derivation across storyboard approval, production timeline, narration/audio, captions, visual materialization, asset registry, and current member bytes.
- [x] 2.4 Verify readiness distinguishes ready, stale, and blocked states, reports exact bound/current or member identities, preserves rights/attribution warnings, and never mutates immutable package content.

<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–2 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 513 tests passing · build clean · branch: render-package-handoff-lifecycle
**Build check:** `npm run build`
**Test directory:** tests/15_render-package-handoff-lifecycle/

**Decisions carried forward:**
- `src/render-package/index.ts`: `video-render-package.v1` is the sole supported schema; its manifest binds exact storyboard approval, timeline, narration/caption, visual-materialization, and asset-registry identities, deterministic settings, ordered tracks, previews/warnings, and exhaustive member identities.
- `createRenderPackageSemanticProjection` / `hashRenderPackageManifest`: package version/hash and persistence timestamps are excluded, member inventory is path-canonicalized, and semantically ordered collections retain order.
- `createNodeRenderPackageFileInspector` / `createRenderPackageMemberValidator`: current bytes are streamed into SHA-256 identities, lexical and real-path containment are both required, undeclared package files are rejected, and render references must resolve to declared members.
- `createRenderPackageInputReader` / `deriveRenderPackageReadiness`: injected current reads are separated from pure ready/stale/blocked derivation; bound/current identity evidence and warnings remain immutable and inspectable.

**Patterns established:**
- Keep filesystem, reference, upstream, persistence, registration, approval, and execution effects behind injected boundaries; return structured issue/recovery results at the domain boundary and never mutate immutable package content.

**Approved contract sketches used by later phases:**
- `src/render-package/index.ts`: stable manifest, state, recovery, file/reference inspection, member validation, upstream read, readiness, approval-metadata, and execution-input contracts exported through `src/index.ts`.
- `tests/15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.ts`: representative hand-authored package and fault variants reused by persistence, handoff, approval, and renderer lifecycle tests.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 3–4 — Versioned Persistence and Package Service; Agent Handoff Package Import
**Focused checks for next phase:**
- `npm test -- tests/15_render-package-handoff-lifecycle` — verifies the complete manifest/member/readiness trust boundary before persistence or handoff changes.
- `npm run build` — verifies root exports and injected boundary contracts remain type-safe.
**Integration closure status:** Project index: 3 Open, 1 In progress, 1 Deferred, 11 Closed; change-local: 4 Open, 1 In progress. PIL-11/ICL-1 remains In progress for Phase 2 activation/handoff and Phase 3 approval/renderer agreement. PIL-14/ICL-2 (future producer skill), PIL-15/ICL-3 (future startup wiring), PIL-16/ICL-4 (operator ownership), and ICL-5 (Phase 4 scriptable command reachability) remain Open. PIL-6 remains Deferred to the named `wire-agent-handoff-local-shell` change and is not claimed by Phase 2.
**Resume:** Clear context → `/opsx:apply render-package-handoff-lifecycle`
<!-- END-PHASE-HANDOFF:1 -->

## 3. Versioned Persistence and Package Service

- [x] 3.1 Add persistence contract tests for immutable versions, active-pointer-last publication, workspace artifact registration, idempotent reimport, changed successors, and historical reads.
- [x] 3.2 Implement staged candidate storage and atomic package activation that reuses safe in-project bytes, reinspects at the activation seam, and compensates newly promoted paths on failures.
- [x] 3.3 Implement the render-package service operations for candidate validation/import, active and historical state reads, readiness, approval metadata, and approved execution-input resolution.
- [x] 3.4 Add fault-injection and external-change tests proving validation, persistence, registration, and publication failures retain the prior active version and record actionable failed-attempt evidence.

<!-- MID-PHASE-HANDOFF:2 -->
### ↳ Phase 2 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Trigger:** Section 3 completed · recommendation: handoff because Section 4 is another heavy cross-module behavior section and the completed persistence/service decisions are fully recoverable from code and tests · user chose: handoff
**Boundary assessment:** No platform context meter was available; the session loaded the apply protocols, proposal/design/specs, ledger state, existing persistence/handoff seams, and implemented three public behavior cycles. Section 4 has four tasks spanning handoff contracts, request validation, transactional package activation, serialization, commands, and recovery. Handoff recoverability is high because the public surfaces, focused tests, ledger evidence, next task, and relevant artifacts are explicit; targeted resume avoids reloading unrelated approval/renderer specs unless a discrepancy appears.
**Progress:** 12/28 overall · Phase 2: 4/8
**Completed section:** 3. Versioned Persistence and Package Service
**Next section:** 4. Agent Handoff Package Import
**Last completed task:** 3.4 Add fault-injection and external-change tests proving previous-active preservation and actionable failed-attempt evidence.
**Next task:** 4.1 Extend handoff contracts and validation with the `render-package` task kind, required `video-render-package.v1` primary output, stable package issue codes, and optional Markdown report without adding a generic directory output.
**Test directory:** tests/15_render-package-handoff-lifecycle/

**Focused verification:**
- `npm test -- tests/15_render-package-handoff-lifecycle` → 10 files, 48 tests passed.
- `npm run build` → TypeScript build passed.
- `openspec validate render-package-handoff-lifecycle --type change --strict --no-interactive` → change valid.
- `git diff --check` → passed.

**RED/GREEN evidence since previous handoff:**
- 3.1–3.2 bounded batch: RED `render-package-persistence.test.ts` failed 5/5 because `createRenderPackagePersistence` was absent; GREEN 5/5 passed with immutable versions, registration-before-publication, idempotency, history, seam reinspection, safe-byte reuse, and compensation.
- 3.3: RED `render-package-service.test.ts` failed 3/3 because `createRenderPackageService` was absent; GREEN 3/3 passed for ready/stale import, state/history/readiness, approval metadata, and exact approval-gated execution input.
- 3.4: RED `render-package-failure-preservation.test.ts` exposed promotion and publication failures activating the successor (2/5 failed); GREEN 5/5 passed for validation, promotion, registration, publication, and between-check external member changes.

**Changed public surfaces and carried decisions:**
- `src/render-package/index.ts`: owns stable package artifact IDs, persistence/service results, injected project/registry/approval boundaries, package lifecycle issue codes, and optional `stage`/`promote`/`publish` activation checkpoints.
- `src/render-package/render-package-persistence.ts`: stages only immutable manifest metadata, reuses already-inspected project-local package bytes, reinspects members at activation, promotes an immutable version, registers the workspace artifact, publishes the active pointer last, and compensates newly promoted metadata plus registration on failure; private paths do not escape public results.
- `src/render-package/render-package-service.ts`: coordinates candidate validation/import, active and historical reads, current readiness, approvable metadata, and exact approved execution input over injected boundaries.
- `src/index.ts`: root-exports the persistence and service factories, constants, contracts, and result types that Section 4 must consume rather than importing private storage layout.
- `tests/15_render-package-handoff-lifecycle/render-package-{persistence,service,failure-preservation}.test.ts`: public contract and fault evidence for all Section 3 decisions.

**Required artifacts and evidence:**
- `openspec/changes/render-package-handoff-lifecycle/specs/agent-skill-handoff/spec.md`: complete Section 4 acceptance scenarios.
- `openspec/changes/render-package-handoff-lifecycle/specs/render-package-lifecycle/spec.md`: atomic activation and previous-valid preservation contract consumed by handoff.
- `src/agent-handoff/index.ts`, `src/agent-handoff/agent-handoff-artifact.ts`, and `src/agent-handoff/agent-skill-handoff-service.ts`: existing public contract, serialization validation, import/publication ordering, and recovery surfaces to extend.
- `src/render-package/index.ts`, `src/render-package/render-package-persistence.ts`, and `src/render-package/render-package-service.ts`: verified package activation boundary Section 4 must inject and call.
- `tests/05_agent-skill-handoff/` and `tests/15_render-package-handoff-lifecycle/`: existing compatibility suite and change-local public proof directory.

**Integration ledger state:** Project index: 3 Open, 1 In progress, 1 Deferred, 11 Closed; change-local: 4 Open, 1 In progress. PIL-11/ICL-1 remains In progress: Section 3 proves one immutable active package identity, while Section 4 must make handoff activation/result publication agree and Phase 3 must add approval/renderer agreement. PIL-14/ICL-2 (future producer skill), PIL-15/ICL-3 (future production startup adapters), PIL-16/ICL-4 (operator ownership decision), and ICL-5 (Phase 4 command reachability) remain Open. PIL-6 remains Deferred to `wire-agent-handoff-local-shell` and is not claimed by this phase.
**Unresolved obligations:**
- Section 4 must add the specialized handoff contract without a generic directory output, activate through `RenderPackageService`, publish the handoff result only after activation, preserve previous valid result/package state on every failure, and expose exact package/upstream/member recovery evidence through status/result/command serialization.
- No external env var, credential, provider, port, or binary was introduced by Section 3; the phase-gate external dependency resweep remains pending after Section 4.

**Resume:** Clear context → `/opsx:apply render-package-handoff-lifecycle`
<!-- END-MID-PHASE-HANDOFF:2 -->

## 4. Agent Handoff Package Import

- [x] 4.1 Extend handoff contracts and validation with the `render-package` task kind, required `video-render-package.v1` primary output, stable package issue codes, and optional Markdown report without adding a generic directory output.
- [x] 4.2 Add request tests for accepted canonical package declarations and rejected missing-manifest, wrong-schema, opaque-directory, unsafe-input, and incompatible-output contracts.
- [x] 4.3 Integrate the package validator/activation coordinator with handoff import so result publication occurs only after complete package activation and previous valid results/packages survive every failed successor.
- [x] 4.4 Extend status, result, serialization, command, and rerun/recovery tests so package identity, exact invalid members, and stale upstream identities remain readable and scriptable.

<!-- PHASE-HANDOFF:2 -->
### ↳ Phase 2 Handoff — Sections 3–4 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 539 tests passing · build clean · branch: render-package-handoff-lifecycle
**Build check:** `npm run build`
**Test directory:** tests/15_render-package-handoff-lifecycle/

**Decisions carried forward:**
- `src/agent-handoff/index.ts`: `render-package` is a specialized handoff task kind; its primary structured output is `render-package/manifest.json` with schema ID `video-render-package.v1`, it may carry one ordinary Markdown companion, and successful results persist `renderPackage.manifestOutputId` plus the exact active package identity.
- `src/agent-handoff/agent-handoff-artifact.ts`: render-package request validation rejects missing/mismatched manifests, extra or opaque outputs, and unsafe input paths while delegated package issues retain exact member, upstream, expected-identity, and actual-identity fields.
- `src/agent-handoff/agent-skill-handoff-service.ts`: injected `RenderPackageService.importCandidate` completes before handoff result publication; `rollbackImport` compensates an activated successor when publication fails, prior result/status remain readable, and rerun text plus structured validation identify exact recovery inputs.
- `src/render-package/index.ts` / `src/render-package/render-package-persistence.ts`: activated successors return their prior identity and `rollbackActivation` restores the prior registry/pointer, removes the successor version, and records `package-publication-failed` evidence.
- `src/index.ts`: the package lifecycle, specialized handoff contracts, validators, service factory, and scriptable handoff command remain root-exported; private package persistence paths are not public.

**Patterns established:**
- Keep editorial handoff behavior generic; branch only on the explicit `render-package` task kind, delegate package semantics to the injected package lifecycle, publish active state last, and compensate both package and handoff state on coordinated failure.
- Preserve package/member/upstream diagnostics as structured fields for commands while adding deterministic human rerun summaries; do not collapse them into prose-only errors.

**Approved contract sketches used by later phases:**
- `AgentHandoffRequest` + `AgentHandoffResult.renderPackage`: canonical manifest declaration and active package identity consumed by approval and renderer lifecycle tests.
- `RenderPackageService`: validate/import/read/readiness/approval/execution operations plus coordinated `rollbackImport`, all over injected project, persistence, upstream, member, approval, and registry boundaries.
- `RenderPackageIssue` / `AgentHandoffValidationIssue`: shared stable package issue codes with exact `memberPath`, `upstream`, `expectedIdentity`, and `actualIdentity` recovery evidence.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 5–6 — Package Approval Lifecycle; Renderer Approved-Package Execution
**Focused checks for next phase:**
- `npm test -- tests/05_agent-skill-handoff tests/07_approval-workflow tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle` — verifies the handoff/package identity boundary before approval and renderer consumers change.
- `npm run build` — verifies root exports and injected lifecycle contracts remain type-safe.
**Integration closure status:** Project index: 3 Open, 1 In progress, 1 Deferred, 11 Closed; change-local: 4 Open, 1 In progress. PIL-11/ICL-1 remains In progress: Phase 2 proves persistence/service/handoff identity agreement and coordinated rollback, while Phase 3 owns approval and renderer agreement. PIL-14/ICL-2 (future producer skill), PIL-15/ICL-3 (future production startup adapters), PIL-16/ICL-4 (operator ownership), and ICL-5 (Phase 4 render-package command reachability) remain Open. PIL-6 remains Deferred to `wire-agent-handoff-local-shell`; no external dependency or configuration obligation was introduced in Phase 2.
**Resume:** Clear context → `/opsx:apply render-package-handoff-lifecycle`
<!-- END-PHASE-HANDOFF:2 -->

## 5. Package Approval Lifecycle

- [x] 5.1 Extend approval contracts, serialization compatibility, artifact metadata readers, and exhaustive consumers with the `render_package` stage and the render-package-preparation unlock target.
- [x] 5.2 Add TDD coverage and implementation for approving only a ready active package, reading current/missing/stale/invalidated/superseded states, and staling approval after package replacement, member mutation, or bound upstream change.
- [x] 5.3 Update downstream invalidation and unlock decisions so storyboard approval unlocks package preparation while render preparation requires current upstream and render-package approvals.

## 6. Renderer Approved-Package Execution

- [x] 6.1 Replace renderer package-authoring dependencies with injected package-readiness, package-approval, and approved-execution-input boundaries while preserving timeline validation, tool/disk checks, warnings, attempts, logs, and output promotion.
- [x] 6.2 Add preflight tests for current approved packages and precise missing, stale, unapproved, member-identity, upstream-identity, rights-warning, tool, and disk diagnostics.
- [x] 6.3 Change Start render to revalidate at command invocation, execute the frozen package entrypoint/settings read-only, and record package/version/hash/approval/member-validation metadata on each isolated attempt.
- [x] 6.4 Remove the active just-in-time composition workspace generation path and verify retries never rewrite package source while failures and previous successful outputs remain preserved.

<!-- PHASE-HANDOFF:3 -->
### ↳ Phase 3 Handoff — Sections 5–6 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 557 tests passing · build clean · branch: render-package-handoff-lifecycle
**Build check:** `npm run build`
**Test directory:** tests/15_render-package-handoff-lifecycle/

**Decisions carried forward:**
- `src/approvals/index.ts` / `src/approvals/approval-workflow-service.ts`: `render_package` is a complete approval stage, `render_package_preparation` is unlocked by current research/script/storyboard approvals, and `render_preparation` additionally requires the current package approval; package approval metadata is accepted only through the injected readiness-aware package boundary.
- `src/render/index.ts`: preflight exposes the exact approved `RenderPackageExecutionInput`, previews, package warnings, and structured package/member/upstream/approval diagnostics; every attempt may carry immutable package/version/hash/approval/settings/member-validation evidence.
- `src/render/storyboard-renderer-service.ts`: package-aware preflight agrees with the canonical timeline and five tool/disk checks; Start render re-resolves execution input immediately before invoking HyperFrames, uses the frozen entrypoint/settings under the package root, and never reaches the legacy composition writer.
- Missing package boundaries are an explicit compatibility state: preflight/start return actionable `missing-render-package` rather than inferring a synthetic package or falling back to storyboard-driven composition generation.

**Patterns established:**
- Keep approval, readiness, execution-input, command, inspection, promotion, registration, and attempt-storage effects injected; carry exact identities across boundaries and revalidate at the last safe seam before execution.
- Treat immutable package source as read-only across retries; isolate only attempt outputs/logs, preserve the last successful promoted output after a failed retry, and source captions/warnings from the approved package.

**Approved contract sketches used by later phases:**
- `ApprovalStage`, `UnlockTarget`, `RenderPackageApprovalMetadataReader`, and approval read/invalidation results exported through `src/index.ts` are the Phase 4 lifecycle and command surfaces.
- `RendererPackageReadinessReader`, `RendererPackageApprovalReader`, `RendererApprovedExecutionInputReader`, `RenderPackagePreflightSummary`, and `RenderAttemptPackageMetadata` in `src/render/index.ts` and `src/render/storyboard-renderer-service.ts` fix the representative-lifecycle execution boundary.
- `tests/15_render-package-handoff-lifecycle/render-package-approval-*.test.ts` and `renderer-package-*.test.ts` fix current/missing/stale/invalidated/superseded approval behavior, precise preflight diagnostics, frozen command construction, last-seam mutation blocking, and retry evidence.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 7–8 — Scriptable Integration and Representative Lifecycle; Verification and Integration Closure
**Focused checks for next phase:**
- `npm test -- tests/05_agent-skill-handoff tests/07_approval-workflow tests/10_storyboard-renderer-output tests/14_structured-visual-asset-materialization tests/15_render-package-handoff-lifecycle` — verifies the complete package/handoff/approval/visual/renderer identity boundary before adding command reachability and representative lifecycle coverage.
- `npm run build` — verifies root exports and injected lifecycle contracts remain type-safe.
**Integration closure status:** Project index: 3 Open, 1 In progress, 1 Deferred, 11 Closed; change-local: 4 Open, 1 In progress. PIL-11/ICL-1 remains In progress until the Phase 4 representative end-to-end lifecycle closes its required proof. PIL-14/ICL-2 (producer skill/manual guidance), PIL-15/ICL-3 (production startup adapters/setup ownership), PIL-16/ICL-4 (operator workflow ownership), and ICL-5 (scriptable render-package command reachability) remain Open; PIL-6 remains Deferred to `wire-agent-handoff-local-shell`.
**Resume:** Clear context → `/opsx:apply render-package-handoff-lifecycle`
<!-- END-PHASE-HANDOFF:3 -->

## 7. Scriptable Integration and Representative Lifecycle

- [x] 7.1 Add the render-package command and public exports for validate/import/state/readiness/approval-metadata/execution-input operations without exposing private storage layout.
- [x] 7.2 Exercise the representative package end to end through handoff request, atomic import, explicit approval, upstream and member staleness, preflight, frozen-entrypoint start, retry, and previous-valid recovery using injected local boundaries.
- [x] 7.3 Add legacy missing-package and unsupported-schema recovery fixtures, document the package contract and issue 8 producer boundary, and update the sample project only if a deterministic valid package fixture can be kept reviewable and repository-safe.

<!-- MID-PHASE-HANDOFF:4 -->
### ↳ Phase 4 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Trigger:** Section 7 completed · recommendation: handoff because current context usage is 72% and Section 8 is the broad full-suite/final-ledger audit, while all Section 7 decisions and evidence are durably recoverable · user chose: handoff
**Boundary assessment:** No automatic-compaction state was observable; the user reported 72% active context usage, 9.03M cumulative input tokens, and 36.4K output tokens. This session loaded all apply protocols, proposal/design/specs, public package/handoff/approval/renderer surfaces, ledger records, and extensive test evidence. Section 8 has two verification/closure tasks spanning focused and full suites, build/typecheck, strict OpenSpec validation, dependency/configuration/public-surface resweeps, and final project/change ledger reconciliation. Handoff recoverability is high because exact commands, public surfaces, ownership decisions, ledger states, the next task, and all implementation changes are durable; a fresh context lowers final-audit omission risk with little tacit-information loss.
**Progress:** 26/28 overall · Phase 4: 3/5
**Completed section:** 7. Scriptable Integration and Representative Lifecycle
**Next section:** 8. Verification and Integration Closure
**Last completed task:** 7.3 Add legacy recovery fixtures, document the package/producer boundary, and make the repository-safe sample decision.
**Next task:** 8.1 Run focused package/downstream suites, full test/build/typecheck, and strict OpenSpec validation; resolve regressions without weakening package checks.
**Test directory:** tests/15_render-package-handoff-lifecycle/

**Focused verification:**
- `npm test -- tests/08_local-frontend-backend-shell/server.test.ts tests/15_render-package-handoff-lifecycle/render-package-command.test.ts tests/15_render-package-handoff-lifecycle/render-package-representative-lifecycle.test.ts tests/15_render-package-handoff-lifecycle/render-package-test-fixtures.test.ts tests/15_render-package-handoff-lifecycle/render-package-manifest-validation.test.ts tests/15_render-package-handoff-lifecycle/renderer-package-start.test.ts tests/15_render-package-handoff-lifecycle/renderer-package-preflight.test.ts` → 7 files / 42 tests passed.
- `npm run build` → TypeScript clean.
- `git diff --check` → clean; the server test's incidental Path of Exile manifest version/timestamp mutation was restored, so the sample project remains intentionally unchanged.

**RED/GREEN evidence since previous handoff:**
- 7.1: RED root call failed because `runRenderPackageCommand` was not a function; GREEN command/public-contract checks passed 2 files / 3 tests and build passed.
- 7.2: RED canonical handoff import returned `undeclared-package-file` for the root-of-trust `render-package/manifest.json`; GREEN exempts only `<packageRoot>/manifest.json` from undeclared-member detection while retaining reference closure, and the focused cross-module suite passed 70 files / 277 tests plus build.
- 7.3: non-RED mechanical/docs work; explicit legacy missing/unsupported recovery fixtures, contract/ownership documentation, honest unavailable-state proof, and the sample non-update decision passed the 7-file / 42-test focused handoff check plus build.

**Changed public surfaces and carried decisions:**
- `src/entrypoint/render-package-command.ts` / `src/index.ts`: root-exported injected command dispatches validate/import/state/version/readiness/approval-metadata/execution-input operations and never exposes private persistence layout.
- `src/render-package/render-package-members.ts`: the canonical package-root `manifest.json` is a root-of-trust document, not a self-hashed member; render references still require declared-member closure.
- `tests/15_render-package-handoff-lifecycle/render-package-representative-lifecycle.test.ts`: one public lifecycle proves handoff import, activation, approval, upstream/member staleness, preflight, frozen start, immutable retry, rejected successor, and previous-valid recovery.
- `docs/render-package.md` / `README.md`: v1 contract, command use, manual/fixture production, legacy recovery, sample non-update rationale, and named producer/runtime/operator owners are discoverable.
- `planning/issues/2026-07-10-production-video-pipeline-issues.md`: Issues 9–10 are solved; Issue 8 owns producer authoring, Issues 11–13 own production startup/runtime, and Issue 14 owns operator workflow/quality surfaces.

**Required artifacts and evidence:**
- `openspec/changes/render-package-handoff-lifecycle/{proposal.md,design.md,specs/**/*.md,tasks.md}`: complete acceptance scope, current handoff, and final task/ledger source.
- `planning/integration-ledger.md` and `planning/integration-ledger-closed.md`: authoritative index, active Deferred records, and archived PIL-11/PIL-16 closure evidence.
- `src/{render-package,agent-handoff,approvals,render,entrypoint}/` plus `src/index.ts`, `src/backend/server.ts`, and startup construction surfaces: Task 8.2 must prove no authoring/approval/execution claim is reachable only in tests and that intentional unavailability remains honest.
- `docs/render-package.md`, `README.md`, and `planning/issues/2026-07-10-production-video-pipeline-issues.md`: configuration/recovery guidance and named ownership to audit at final closure.

**Integration ledger state:** Project index: 13 Closed, 3 Deferred, 0 Open, 0 In progress; change-local: 3 Closed, 2 Deferred, 0 Open, 0 In progress. PIL-11/ICL-1 and PIL-16/ICL-4 are Closed; ICL-5 is Closed. PIL-14/ICL-2 is Deferred to the named Issue 8 `video-render-package` skill with documented manual/fixture production and successful representative import. PIL-15/ICL-3 is Deferred to `complete-local-render-runtime` with verified `renderer-unavailable`/`missing-render-package` behavior and documented setup/ownership. PIL-6 remains an unrelated valid Deferred record for `wire-agent-handoff-local-shell`.
**Unresolved obligations:**
- Task 8.1 must run the exact broad focused suites, full suite/build/typecheck, strict OpenSpec validation, and regression resolution required by the task.
- Task 8.2 must perform the final dependency/configuration/public-surface and ledger resweeps, verify index/archive/local-record consistency, confirm all Deferred records still meet graceful-behavior and named-owner rules, and ensure no package authoring, approval, or execution path is falsely claimed through test-only wiring.

**Resume:** Clear context → `/opsx:apply render-package-handoff-lifecycle`
<!-- END-MID-PHASE-HANDOFF:4 -->

## 8. Verification and Integration Closure

- [x] 8.1 Run focused render-package, handoff, approval, renderer, timeline, visual-materialization, workspace, shell-contract, and public-export suites plus the full test/build/typecheck and strict OpenSpec validation; resolve regressions without weakening package checks.
- [x] 8.2 Reconcile every change-local and project integration-ledger record with implementation evidence, retain actionable diagnostics/documentation for package/tool setup, and leave no package authoring, approval, or execution path reachable only through test wiring.
