<!-- PHASE-PLAN sections=4 tasks=16 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Domain preparation and request creation (Sections 1–2 · heavy · 8 tasks)
  · Section 1: Domain preparation and authoring eligibility (4 tasks, medium)
  · Section 2: Canonical request creation and shell wiring (4 tasks, heavy)

Phase 2 — Producer bridge and persisted closure (Sections 3–4 · heavy · 8 tasks)
  · Section 3: Runnable producer composition boundary (4 tasks, heavy)
  · Section 4: Persisted closure and completion gate (4 tasks, heavy)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion; a tested preparation/request policy becomes the stable input for the independently runnable producer command. Phase 1 must record API/authorization/identity decisions; Phase 2 owns end-to-end fulfillment/finalizer/import proof, so the whole fix is not usable or complete at the Phase 1 gate.

Why not an even split:
- Task counts happen to be equal, but grouping follows domain/request cohesion and the separate CLI plus cross-process integration burden; a single run would combine too many persistence, authorization, UI, and runtime decisions.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Track this change's runtime wiring, external dependencies, configuration obligations, and links to project-level PIL records.

#### ICL-1: Explicit package creation must prepare complete current authoring inputs

Status: In progress
Project row: PIL-27
Source: Request builder/facade currently require only a registered timeline; inspected graphics-only project has neither ledger nor registry.
Needed by: `repair-render-package-input-preparation`
Required closure:
- Connect nonmutating inspection and explicit preparation to current editorial/approval/timeline reads, registry initialization, materialization initialization, fresh complete declarations, and facade creation-time revalidation.
- Wire default startup, route/client/UI resources and preserve exact task selection, valid visual entries, prior packages, and recovery on failure.
Verification:
- Planned proof: tasks 1.1–2.4 and 4.1–4.2; focused request-preparation/default-startup/API/client/UI tests and persisted first-run/import regression. Not executed during proposal.
- Tasks 1.1–1.2 boundary proof: public `prepareForAuthoring` and `prepare-for-authoring` command passed first-run unresolved initialization/registration, unchanged bytes/versions/registrations, fulfilled/failed/context preservation, changed storyboard/approval/coverage rejection, corrupt/tampered recovery, and missing approval. `npm test -- tests/23_repair-render-package-input-preparation/materialization-preparation.test.ts tests/14_structured-visual-asset-materialization/visual-materialization-command.test.ts tests/14_structured-visual-asset-materialization/visual-materialization-service.test.ts` passed 3 files / 22 tests; `npm run build` passed. Application wiring remains tasks 2.2–2.3; persisted final closure remains tasks 4.1–4.2.
- Task 1.3 boundary proof: root-public `createProductionPackagePreparationInspector` and public `assets.inspectAssetRegistry` distinguish authorability/preparation from fulfilled visual readiness without writes; block unsupported/failed/tampered/stale evidence and missing registered records with exact recovery. `npm test -- tests/23_repair-render-package-input-preparation tests/04_asset-rights-registry tests/14_structured-visual-asset-materialization` passed 29 files / 139 tests; `npm run build` passed. Task 2.3 owns production construction from current editorial/approval services and route/client/UI reachability.
- Task 1.4 boundary proof: registry dependency/failure rollback, ledger registration failure and retry without redundant versions, prior fulfillment/output-byte preservation, mid-operation storyboard/approval/coverage changes, intervening fulfillment, input-reader failure, overlapping preparation, foreign-project ledger rejection, and frozen byte-size mismatch are verified. `npm test -- tests/23_repair-render-package-input-preparation tests/04_asset-rights-registry tests/13_production-narration-timeline tests/14_structured-visual-asset-materialization` passed 57 files / 230 tests; `npm run build` passed. After isolating the byte-size fixture's current registration, `npm test -- tests/23_repair-render-package-input-preparation/preparation-inspection.test.ts` passed 1 file / 19 tests. Per-service preparation rejects overlap and rereads upstream/ledger evidence before save/unchanged; this is not a cross-process transaction. Tasks 2.2–2.3 own facade revalidation/startup and task 3.2 owns producer process serialization. No new external/configuration dependency was introduced.

#### ICL-2: External producer needs a runnable authorized composition-recording boundary

Status: Open
Project row: PIL-28
Source: Public injected visual command exists, but current startup does not provide a ready-to-run production producer bridge.
Needed by: `repair-render-package-input-preparation`
Required closure:
- Construct narrow real production materialization/asset dependencies with an explicit project root and expose a repository CLI through public commands/exports.
- Validate request/project/approval/requirement authorization and path safety; return refreshed identities and prove idempotency/conflict handling without editing task status, importing, approving, or rendering.
Verification:
- Planned proof: tasks 3.1–3.3 and 4.2; subprocess CLI tests and restart integration through real persistence/finalizer/import. Not executed during proposal.

#### ICL-3: Producer guidance and local setup must match prepared graphics authoring

Status: Open
Project row: PIL-29
Source: Skill stops on missing preparation and requires a public recording boundary; new bounded path needs exact usable instructions and recovery.
Needed by: `repair-render-package-input-preparation`
Required closure:
- Update producer skill/references/evaluation fixtures and request/rerun guidance with actual command and post-resolution identity refresh, preserving six-field/finalizer/import validation.
- Document Node/tsx invocation, writable project root, scope, missing-runtime/path diagnostics, and legacy timeline-only request recovery in README and render-package docs.
- Run universal producer cases and realistic creative smoke with existing HyperFrames tool checks; preserve missing-media blocking rather than implying new automatic media intake.
Verification:
- Planned proof: tasks 3.4 and 4.3–4.4; producer four-case evaluation, local command setup/error tests, optional creative proof, strict spec validation/build/regression gates. Not executed during proposal.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Domain preparation and authoring eligibility

- [x] 1.1 Add focused regression tests for an approved graphics-only project with no registry/ledger, unchanged preparation, preserved fulfilled/failed entries, and stale/corrupt input recovery.
- [x] 1.2 Implement/export the explicit idempotent materialization preparation operation through domain persistence and registration, with complete unresolved coverage and no implicit fulfillment or rebinding.
- [x] 1.3 Add nonmutating preparation inspection using public current editorial/approval/timeline/registry/ledger boundaries; distinguish supported unresolved authoring from fulfilled visual readiness and block unsupported, failed, and tampered evidence.
- [x] 1.4 Verify registry initialization, missing dependencies, persistence/registration failure, retry, and upstream-change/conflict handling with prior valid state preservation.

<!-- MID-PHASE-HANDOFF:1 -->
### ↳ Phase 1 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Trigger:** Section 1 completed · recommendation: handoff after the user reported 222K of current context · user chose: handoff (`ok create the handoff`).
**Boundary assessment:** The session loaded the complete planning artifacts, public service/persistence/inspection contracts, regression fixtures, RED/GREEN evidence, and integration records. The user reports 222K of current context; no token percentage is inferred. Section 2 contains four heavy tasks spanning canonical declarations/authorization, facade revalidation, default startup, route/client/resource types, UI presentation, and integrated verification. A fresh session reduces context-quality risk. Recoverability is good: approved interfaces and limits are recorded below, current public symbols were cross-checked, focused checks were rerun successfully, and the next task is unambiguous. Reloading this evidence costs less than carrying the accumulated session into the next section.
**Progress:** 4/16 overall · Phase 1: 4/8 · schema: `spec-driven` · branch: `repair-render-package-input-preparation`.
**Completed section:** 1. Domain preparation and authoring eligibility.
**Next section:** 2. Canonical request creation and shell wiring (still Phase 1).
**Last completed task:** 1.4 Verify registry initialization, missing dependencies, persistence/registration failure, retry, and upstream-change/conflict handling with prior valid state preservation.
**Next task:** 2.1 Extend the backend builder to derive complete registered editorial/timeline/narration/caption/export/audio/visual/registry declarations and deterministic bounded scene/requirement authorization while preserving compatible operator constraints.
**Test directory:** `tests/23_repair-render-package-input-preparation/`.

**Focused verification:**
- Handoff recheck: `npm test -- tests/23_repair-render-package-input-preparation tests/14_structured-visual-asset-materialization/visual-materialization-command.test.ts` → 4 files / 49 tests passed (40 change-local scenarios plus 9 existing command scenarios).
- Handoff recheck: `npm run build` → passed (`tsc --noEmit`).
- `git diff --check` → passed before and after writing this handoff.
- Section 1 regression evidence: `npm test -- tests/23_repair-render-package-input-preparation tests/04_asset-rights-registry tests/13_production-narration-timeline tests/14_structured-visual-asset-materialization` → 57 files / 230 tests passed. The final byte-size fixture adjustment was subsequently verified by the handoff recheck above.
- `openspec instructions apply --change repair-render-package-input-preparation --json` → `ready`, 4 complete / 12 pending. The dynamic instruction remains to read context files, work through pending tasks, mark completion, and pause for blockers/clarification.
- Project index/active blocks and change-local links were reconciled; all current `PIL-27/28/29` status links resolve. The archive exists and was not loaded wholesale.
- This is focused section-boundary evidence. No full-suite, phase-completion, final integration, or creative-proof gate is claimed.

**RED/GREEN evidence since previous handoff:**
- Approved batch 1.1–1.2: RED 9 scenarios failed because public `prepareForAuthoring` was missing; GREEN complete unresolved initialization/registration, idempotent reruns, preserved entries/context, changed bindings/coverage rejection, corrupt/tampered recovery, and missing approval passed.
- Task 1.3: RED 12 scenarios failed at the missing public inspector. Later RED caught falsely authorable changed registry bytes, disappeared registered evidence, and lost ledger registration. GREEN read-only inspection distinguishes pending graphics from visual readiness and returns exact recovery for unsupported, failed, stale, tampered, or missing registered evidence.
- Task 1.4: RED preparation incorrectly saved after upstream changes/intervening fulfillment, threw input-reader errors, accepted overlapping preparation, and accepted a foreign-project ledger. Additional RED covered inspection's foreign-project and frozen byte-size checks. GREEN all failure/retry/conflict, binding, and preservation scenarios passed through real registry/workspace/materialization persistence and real timeline validation; current editorial/current-input evidence is injected at its public reader boundary.

**Changed public surfaces and carried decisions:**
- `src/visual-materialization/visual-materialization-service.ts`: public `VisualMaterializationService.prepareForAuthoring`; domain persistence/registration owns writes and versioning. A per-service preparation guard rejects overlapping preparation, and current storyboard/approval/coverage/ledger authority is reread before returning unchanged or saving. This is not global or cross-process transaction protection.
- `src/visual-materialization/index.ts`: public issue vocabulary adds `materialization-conflict` and `preparation-input-failed`; schema version remains 1.
- `src/entrypoint/visual-materialization-command.ts`: public command union/dispatch adds `prepare-for-authoring`, returning portable success or structured failure.
- `src/assets/asset-rights-registry-service.ts`: public `inspectAssetRegistry` and `InspectAssetRegistryResult` read existing evidence and its raw content identity without ensuring files or registering artifacts. This service method is distinct from the existing pure `inspectAssetRegistry(value)` schema inspector exported from `src/assets/asset-registry.ts`.
- `src/production-workflow/production-package-preparation-inspector.ts`: public inspector/types return `authorable` current evidence, pending graphics, preparation flags, visual readiness and warnings, or subject-specific `blocked` issues. It consumes public current readers, validates registration evidence, and never calls initializing registry reads.
- `src/index.ts`: exports the inspector and its public types, plus `InspectAssetRegistryResult`; the existing service/command exports expose the new preparation operation.
- `tests/14_structured-visual-asset-materialization/visual-materialization-command.test.ts`: its typed fake service now includes the added public preparation method. Existing command behavior remains verified.

- User approved the two-phase plan, Phase 1 interface approach, and bounded behavior batch 1.1–1.2. Test directory: `tests/23_repair-render-package-input-preparation/`.
- Completion level: domain/command/inspection boundary implementation. Section 2 and Phase 2 remain incomplete; no application or producer runtime closure is claimed.
- `VisualMaterializationService.prepareForAuthoring({ projectId })` returns the existing mutation result union (`saved`, `unchanged`, `blocked`, `invalid`, `failed`, `not-found`). It initializes complete unresolved coverage through domain persistence/registration, preserves current entries/versions, rejects stale binding and foreign-project ledgers, rereads authority before publishing, and rejects overlapping preparation on the same service. New issue codes: `materialization-conflict` and `preparation-input-failed`.
- Root-public `runVisualMaterializationCommand` accepts `prepare-for-authoring`; failure remains `ok: false` with portable structured diagnostics.
- `AssetRightsRegistryService.inspectAssetRegistry` reads existing registry/manifest/raw content identity without initialization or registration. Missing files return `missing`; invalid project/schema/storage or missing dependencies remain structured failures.
- Root-public `createProductionPackagePreparationInspector` consumes workspace load, an authoritative approved-storyboard reader, public timeline readiness, read-only registry inspection, public materialization persistence read, and optional frozen-file identity inspection. It returns `authorable` with current evidence, preparation flags, pending scene/requirement/kind records, visual readiness, and warnings, or `blocked` with subject-specific issues. Its ephemeral empty registry is only a read model, never persisted. File inspection is mandatory when fulfilled registered media needs verification.
- Task 2.3 must construct the storyboard reader from real editorial metadata and current approval reads; the current domain tests inject that input boundary and exercise real timeline validation, registry, workspace, and materialization persistence.
- Section 2 must consume the inspector, keep GET inspection free of preparation, compare submitted canonical evidence/constraints before mutation, ensure registry then prepare ledger, reread complete registrations, and allocate only the resulting canonical handoff. Versioned deterministic authorization remains to be implemented in `instructions` and bound to storyboard approval plus eligible scene/requirement IDs.
- Phase 2 owns the shared production visual factory, actual runnable CLI and cross-process coordination, producer guidance, finalizer/import/restart proof, and creative validation. The prior-output sentinel test proves byte preservation only; it is not final package or creative proof.
- Existing background backend watcher appended reload messages to `.dev-server/backend.log`; no app/server was launched by this apply session. Process-owned output is left untouched.

**Required artifacts and evidence:**
- `openspec/changes/repair-render-package-input-preparation/tasks.md`: read the complete phase plan, ledger, latest handoff, and Section 2 task scope before choosing the next task. Preserve checked Section 1 tasks and the previously approved Phase 1 interfaces unless a material contract change is discovered.
- `openspec/changes/repair-render-package-input-preparation/proposal.md` and `design.md`: read complete files for explicit preparation/inspection ownership, current identity derivation, bounded authoring, stale browser payload handling, and unchanged task/package ownership.
- `openspec/changes/repair-render-package-input-preparation/specs/visual-asset-materialization/spec.md`, `specs/local-frontend-backend-shell/spec.md`, and `specs/agent-skill-handoff/spec.md`: read complete capability specs; all three constrain the next request-creation section.
- `planning/integration-ledger.md`: complete index and relevant active PIL-27/28/29 blocks; `planning/integration-ledger-closed.md`: resolve only relevant archived evidence (PIL-11/12/14/15 were previously read for existing contracts). No formal blocking change is declared.
- Read each changed public file listed above and rerun the handoff focused tests/build before implementation to cross-check resume claims.
- `tests/23_repair-render-package-input-preparation/materialization-preparation.test.ts`, `preparation-inspection.test.ts`, `preparation-failure-retry.test.ts`, `helpers/materialization-project.ts`, and `helpers/current-timeline.ts`: exact scenario and fixture evidence. Fixtures use disposable `/tmp` workspaces; the authoritative approved-storyboard/current-input boundary is supplied, while domain persistence/registration/validation is real.
- Next-task starting surfaces: `src/production-workflow/production-package-request-builder.ts`, `src/production-workflow/production-workflow-service.ts`, and `src/backend/start.ts`. These are not yet repaired: the builder still requires only a registered timeline, facade `createPackageRequest` still delegates the submitted request directly, and startup still constructs the builder with only `workspace`. Existing request/startup/selection tests in `tests/18_surface-production-workflow-and-quality/` and `tests/19_fix-render-package-handoff-selection/` describe the affected public behavior. Section 2 has not been classified, tested, or implemented in this session.

**Integration ledger state:** Project `planning/integration-ledger.md` index: 25 Closed (archive), 1 Deferred (PIL-6, active, separate named editorial-handoff owner), 1 In progress (PIL-27, active), 2 Open (PIL-28/29, active), 0 Not applicable. Change-local: ICL-1/PIL-27 In progress; ICL-2/PIL-28 Open; ICL-3/PIL-29 Open. No record was closed or deferred by this session. Every change-local link resolves and active index/block status agrees.
**Unresolved obligations:**
- PIL-27/ICL-1: tasks 2.1–2.4 own complete canonical declarations, compatible constraints, deterministic versioned scoped authorization, creation-time revalidation, sequential preparation, fresh registration reads, default construction from actual editorial/approval services, route/client/UI reachability, and focused runtime proof. Tasks 4.1–4.2 still own restart/finalizer/import closure. Domain-only Section 1 completion is not a usable application fix.
- PIL-28/ICL-2: tasks 3.1–3.3 and 4.2 own the shared production visual factory, runnable local CLI, task/project/approval/path/requirement authorization, refreshed identities, and serialized/rejected producer conflicts across processes. No runnable production producer bridge has been added yet.
- PIL-29/ICL-3: tasks 3.4 and 4.3–4.4 own exact invocation/setup docs, producer skill/references/evaluations, legacy-task recovery guidance, universal cases, and opt-in creative proof. No new external/configuration dependency has been introduced; existing command/runtime/path obligations remain Open until that proof.
- `.dev-server/backend.log` contains reload output from the already running operator watcher. Preserve the user's process and its output. Implementation changes remain uncommitted; no operator project migration or new server/browser process was performed.

**Resume:** Clear context → `$openspec-apply-change repair-render-package-input-preparation` (equivalent workflow invocation: `/opsx:apply repair-render-package-input-preparation`). Resume incomplete Phase 1 at task 2.1 after cross-checking this handoff and rerunning its focused verification. Do not ask to reapprove unchanged carried interfaces or the already approved Phase 1 plan; obtain a new checkpoint only for a material uncovered seam. Stop at the Phase 1 gate after Section 2 rather than starting Phase 2.
<!-- END-MID-PHASE-HANDOFF:1 -->

## 2. Canonical request creation and shell wiring

- [ ] 2.1 Extend the backend builder to derive complete registered editorial/timeline/narration/caption/export/audio/visual/registry declarations and deterministic bounded scene/requirement authorization while preserving compatible operator constraints.
- [ ] 2.2 Make explicit facade creation revalidate the submitted request against current evidence, prepare records sequentially, reread identities, and create only the resulting canonical handoff; reject stale/conflicting input and never rewrite legacy tasks.
- [ ] 2.3 Wire default startup, route/client/resource types, root exports, and request action presentation; inspection must not perform preparation and UI must distinguish pending graphic authoring from render eligibility.
- [ ] 2.4 Add default-service API/client and focused UI tests for first creation, independent blockers, missing dependencies, retry, stale submission, existing selected-task recovery, and preserved prior package resources; run focused suites/build/diff gate.

## 3. Runnable producer composition boundary

- [ ] 3.1 Extract/reuse a narrow production visual dependency factory with an explicit project locator; expose authorized current identity inspection and composition recording without server, provider, or fixture-only dependencies.
- [ ] 3.2 Add a repository CLI/npm invocation accepting project/request/operation/declaration input; validate containment, task/project/current approval and scoped authorization before delegating to the root-public composition boundary.
- [ ] 3.3 Add subprocess tests for mounted-style project roots, missing command/runtime/path setup, unauthorized/stale/unsupported requests, sequential/idempotent/conflicting recordings, and preservation of unrelated visual/task/package state.
- [ ] 3.4 Update video-render-package skill/references/evaluations, README, and docs/render-package.md with exact invocation, refreshed identity rules, supported graphics scope, legacy-task recovery, and unchanged application ownership; run the four universal producer cases.

## 4. Persisted closure and completion gate

- [ ] 4.1 Add a temporary-project integration test beginning with approved graphics, narration/captions/timeline, and no preparation files; inspect, request through production API/client/default services, restart, and verify registered unresolved coverage plus empty registry.
- [ ] 4.2 Continue through the actual local command for every graphic, reread all identities, finalize a contained minimal package with qualityReview, and import through the selected task; assert current package readiness/approval eligibility and failure preservation without auto-approval/rendering.
- [ ] 4.3 Verify realistic graphics-only first-run and legacy-request recovery evidence with an opt-in HyperFrames creative-proof smoke using existing tool capability checks; keep structural fixtures clearly separate from creative validation and do not mutate the operator project.
- [ ] 4.4 Complete startup/route/client/UI/CLI/export, dependency-surface, configuration, and ledger audits; run focused regression suites, full npm test once, npm run build, strict OpenSpec validation, and git diff --check; record actual proof and close only verified obligations.
